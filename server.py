"""Tilt Otter local game server. Python 3.10+, no external dependencies."""
import email.utils
import html
import json
import math
import os
import re
import sys
import threading
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor, as_completed
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent / 'public'
SNAPSHOT = PUBLIC / 'snapshot.json'
INDICES = {
    '^GSPC':'S&P 500','^IXIC':'NASDAQ','^DJI':'Dow Jones','^FTSE':'FTSE 100',
    '^N225':'Nikkei 225','^NSEI':'Nifty 50','^HSI':'Hang Seng','^GDAXI':'DAX',
    '^BSESN':'Sensex','^FCHI':'CAC 40','^GSPTSE':'S&P/TSX','^STI':'STI',
    '^AXJO':'ASX 200','^RUT':'Russell 2000','^NDX':'Nasdaq 100','000001.SS':'Shanghai',
    '^KS11':'KOSPI','^STOXX50E':'Euro Stoxx 50','^BVSP':'Bovespa','^MXX':'IPC',
    '^IBEX':'IBEX 35','^TWII':'TAIEX','^SSMI':'SMI','^JKSE':'IDX Composite',
    '^KLSE':'KLCI','^TA125.TA':'TA-125','^NZ50':'NZX 50','^STOXX':'Stoxx 600',
    '^VIX':'VIX', 'BZ=F':'Brent oil'
}
NEWS = {
    'gCaptain':'https://gcaptain.com/feed/',
    'The Loadstar':'https://theloadstar.com/feed/',
    'FreightWaves':'https://www.freightwaves.com/feed',
    'BBC Business':'https://feeds.bbci.co.uk/news/business/rss.xml',
    'Supply Chain Dive':'https://www.supplychaindive.com/feeds/news/'
}
FX = 'https://api.frankfurter.dev/v1/latest?base=USD'
lock = threading.Lock()
data = json.loads(SNAPSHOT.read_text()) if SNAPSHOT.exists() else {'quotes':[], 'news':[], 'fx':None, 'updated':0}
polling = False
connected = set()

def get(url):
    request = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0 (compatible; Tilt Otter learning simulator/1.0)'})
    with urllib.request.urlopen(request, timeout=9) as response:
        return response.read(2_000_000)

def get_quote(symbol):
    url = 'https://query1.finance.yahoo.com/v8/finance/chart/' + urllib.parse.quote(symbol) + '?range=5d&interval=1d'
    obj = json.loads(get(url))['chart']['result'][0]
    meta = obj['meta']
    value = meta['regularMarketPrice']
    pct = meta.get('regularMarketChangePercent')
    if pct is None:
        closes = [p for p in obj['indicators']['quote'][0]['close'] if p is not None]
        pct = (value / closes[-2] - 1) * 100
    if not math.isfinite(pct) or not math.isfinite(value) or value <= 0:
        raise ValueError('Invalid quote')
    return dict(name=INDICES[symbol], symbol=symbol, value=value, change=round(pct,2), time=meta['regularMarketTime'])

def get_feed(source):
    items = []
    for entry in ET.fromstring(get(NEWS[source])).findall('./channel/item')[:24]:
        try:
            title = html.unescape(entry.findtext('title')).strip()
            link = entry.findtext('link').strip()
            timestamp = int(email.utils.parsedate_to_datetime(entry.findtext('pubDate')).timestamp())
            if not link.startswith('https://') or not title or timestamp > time.time()+300:
                continue
            if source not in ('The Loadstar','gCaptain') and not re.search(
                r'ship|freight|port\b|cargo|fuel|tariff|container|trade|import|export|maritime|supply chain|logistics|ocean|oil price|sea route', title, re.I):
                continue
            items.append(dict(title=title[:230], link=link, source=source, time=timestamp))
        except (ValueError,TypeError,AttributeError,OverflowError):
            continue
    if not items:
        raise ValueError('Feed empty')
    return items[:8]

def get_rates(_):
    info = json.loads(get(FX))
    if info['base'] != 'USD' or not all(info['rates'].get(c,0)>0 for c in ('AUD','CAD','SGD','INR','GBP','EUR','JPY')):
        raise ValueError('Incomplete rates')
    return dict(date=info['date'], rates={'USD':1, **info['rates']})

def refresh():
    global polling, connected
    with lock:
        polling = True
    successes = set()
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = {pool.submit(get_rates, 'fx'):'fx'}
        jobs.update({pool.submit(get_feed,k):k for k in NEWS})
        jobs.update({pool.submit(get_quote,k):k for k in INDICES})
        for task in as_completed(jobs):
            key = jobs[task]
            try:
                result = task.result()
            except Exception as error:
                print(key, str(error)[:120], flush=True)
                continue
            with lock:
                if key == 'fx':
                    if not data.get('fx') or result['date'] >= data['fx']['date']:
                        data['fx'] = result
                elif key in NEWS:
                    rest = [n for n in data['news'] if n['source'] != key]
                    data['news'] = sorted(rest + result, key=lambda n:-n['time'])
                else:
                    quotes = {q['symbol']:q for q in data['quotes']}
                    if key not in quotes or quotes[key]['time'] <= result['time']:
                        quotes[key] = result
                    data['quotes'] = [quotes[s] for s in INDICES if s in quotes]
                successes.add(key)
    with lock:
        connected = successes
        if successes:
            data['updated'] = int(time.time())
        polling = False

def loop():
    while True:
        refresh()
        time.sleep(600)

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_GET(self):
        if urllib.parse.urlsplit(self.path).path == '/api/market':
            with lock:
                body = json.dumps(dict(data, polling=polling, feeds={"quotes":len(connected.intersection(INDICES)), "news":len(connected.intersection(NEWS)), "fx":"fx" in connected}), ensure_ascii=False).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()

    def list_directory(self, path):
        self.send_error(404)

if __name__ == '__main__':
    if '--snapshot' in sys.argv:
        refresh()
        print('Quotes:',len(data['quotes']),'Stories:',len(data['news']),'FX date:',data['fx']['date'])
        SNAPSHOT.write_text(json.dumps(data, ensure_ascii=False))
    else:
        port = int(os.environ.get('PORT','3000'))
        server = ThreadingHTTPServer(('0.0.0.0', port), Handler)
        threading.Thread(target=loop, daemon=True).start()
        print(f'Tilt Otter listening on port {port}',flush=True)
        server.serve_forever()

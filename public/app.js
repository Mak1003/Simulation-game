import {betaUI} from './beta-ui.js'
import {bundledFx,latestFx,requestFx,scenario} from './beta-market.js'
import {periodAt} from './listings.js'
const beta=document.documentElement.dataset.market==='beta'
import * as P from './partners.js'
import {prospectUI} from './prospect-ui.js'
import {bankUI} from './bank.js'
import {dayLength} from './clock.js'
import * as B from './credit.js'
import {marketView,visitStall,navigateStalls,tradeTimer,countdown} from './market.js'
import {listings,openListings,syncMarket} from './listings.js'
import {sky,localDate,paintWeather,clockPanel,clockChoices} from './weather.js'
import * as C from './career.js'
import * as X from './exchange.js'
import {places, tours, signs, mountMap, stopMap, walk, navigateMap} from './city.js'
import {districtUI, destination, objective} from './district.js'
import {countries,steps,sources} from './rules.js'
import {icon,ship,city,cash,pin,flag,person} from './art.js'
import * as E from './engine.js'
import {animate} from './scene.js'

const $=id=>document.getElementById(id)
const el=$('game'), modal=$('modal')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=(n,time=false)=>localDate(player().country,n,time)
// Keep the original storage prefix so existing careers, settings and news state survive the rebrand.
const savePrefix='portbound.'
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(savePrefix+k))??fallback}catch{return fallback}}
let notice
function toast(msg){
 $('toast').textContent=msg
 $('toast').className='show'
 clearTimeout(notice)
 notice=setTimeout(()=>$('toast').className='',3600)
}
function write(key,data){
 try{localStorage.setItem(savePrefix+key,JSON.stringify(data));return true}
 catch{
   if(key==='career1')toast('Progress is in this tab only. Download a backup in Settings.')
   return false
 }
}
let prefs=read('settings',{sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,mode:'real'})
let s=read('career1',null), draft={country:'US',city:countries.US.cities[0],sex:'Male',name:'',role:'trader'}
let place='city', options={}
let page=1, modalPage='',tab='work',filter='All',offerId=0,size=1,pay=1,service=1,previewDeal,reviewIndex,feed,disconnected=false
const player=()=>s||draft
const base=()=>countries[player().country]
const num=(x,digits=2)=>x.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})
const money=(x,exact=false,currency=base().money)=>x.toLocaleString(currency===base().money?base().locale:'en-US',{style:'currency',currency,currencyDisplay:'narrowSymbol',maximumFractionDigits:exact?2:0,minimumFractionDigits:exact?2:0})
const signed=x=>(x>0?'+':'')+money(x,true)
const save=()=>write('career1',s)
if(s){C.initCareer(s);prefs.mode=s.clock.mode;C.payLivingCosts(s);C.approve(s);save()}
const external=(url,name)=>!/^https:\/\//i.test(url)?esc(name):`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}<svg class="external" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M6 1h9v9h-2V5L4 14l-2-2 9-9H6z"/></svg></a>`
const btn=(action,caption,cls='secondary',attrs='')=>`<button class="${cls}" data-act="${action}" ${attrs}>${caption}</button>`
const arrow=icon('arrow')
const primary=(id,text,disabled=false)=>btn(id,text+' '+arrow,'primary',disabled?'disabled':'')
const row=(k,v,cls='')=>`<div class="between line ${cls}"><span>${k}</span><b>${v}</b></div>`
const statusBadge=(t,c='')=>`<span class="badge ${c}">${t}</span>`
function frame(t,cls=''){
 return `<section class="shell ${cls}"><div class="frame"><div class="rim"><div class="inside">${t}</div></div></div></section>`
}
const district=districtUI({btn,row,primary,esc,money,date,num})
const lenders=bankUI({btn,primary,esc,date,money,num,row})
const prospects=prospectUI({btn,primary,esc,num,money,date,row})
const vendors=marketView({btn,money,num,primary,esc})
let review,marketId=0,marketSupplier=0,viewedStall,clockTarget,returnToQuote=false
const tools=betaUI({btn,show,esc,external,download,player:()=>s,install:installCareer})
function installCareer(next){
 C.payLivingCosts(next)
 C.approve(next)
 if(!write('career1',next))return false
 s=next
 prefs.mode=s.clock.mode
 place='city'
 tab='work'
 filter='All'
 options={}
 previewDeal=review=null
 returnToQuote=false
 close()
 render()
 setMotion()
 window.scrollTo(0,0)
 toast('Career restored.')
 return true
}
let audio
function chime(done=false){
 if(!prefs.sound)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  ;(done?[440,660,880]:[510,680]).forEach((hz,i)=>{
    const note=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+i*(done?.09:.035)
    note.type='square';note.frequency.value=hz
    vol.gain.setValueAtTime(.035,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.13)
    note.connect(vol);vol.connect(audio.destination);note.start(t);note.stop(t+.15)
  })
 }catch{}
}
function setMotion(){
 document.body.classList.toggle('still',!prefs.motion)
 animate(prefs.motion&&!s)
 if(s)paintWeather(s,prefs.motion)
 if(s&&place==='city'&&$('walker')){stopMap();mountMap(s,prefs.motion)}
}
function hud(){
 $('hud').innerHTML=`<div class="brand" role="img" aria-label="Tilt Otter"><img class="otter-mark" src="otter-pixel.svg" alt=""><span class="title">TILT <span>OTTER</span></span></div>
 <nav class="row controls">
 ${btn('guide',icon('book')+'<span>How to play</span>','hudbtn guide','aria-label="How to play"')}
 ${btn('sound',icon(prefs.sound?'speaker':'mute'),'hudbtn',`title="Turn sound ${prefs.sound?'off':'on'}" aria-label="Sound" aria-pressed="${prefs.sound}"`)}
 ${btn('settings',icon('settings'),'hudbtn','title="Settings" aria-label="Settings"')}</nav>`
 if(s){
   $('pin').innerHTML=place==='city'?`<div class="locator row">${flag(s.country)}${esc(s.city)}</div>`:''
   return
 }
 $('pin').innerHTML=`<div class="locator row">${pin}${esc(player().city)}</div>`
}
function select(id,label,value,pic,options){
 const menu=`<div class="fieldbox">${pic}<b>${esc(options[value])}</b>${icon('down')}<select aria-label="${label}" id="${id}">${Object.entries(options).map(([k,v])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`
 const view=id==='city'?btn('citymap',icon('map')+' City map','textbtn small'):''
 return `<div class="field"><div class="label between"><label for="${id}">${label}</label>${view}</div>${menu}</div>`
}
function tour(id){
 if(s)return
 const detail=`<h3 class="gold">${places[id][0]}</h3><p class="small">${tours[id]}</p>`
 if(modal.open&&modalPage==='tour'){
   modal.querySelector('.target').classList.remove('target')
   modal.querySelector('[aria-current]').removeAttribute('aria-current')
   const sign=modal.querySelector('[data-act="tour:'+id+'"]')
   sign.classList.add('target')
   sign.setAttribute('aria-current','step')
   $('tour-detail').innerHTML=detail
   return
 }
 modalPage='tour'
 show(esc(draft.city),`<div class="row small">${flag(draft.country)} ${base().label} · Select a building to look around.</div>
 <div class="tour-map">${signs(id,true)}</div>
 <div id="tour-detail" aria-live="polite">${detail}</div>
 ${btn('close','Back to setup','secondary')}`,true)
}
function intro(){
 const c=base()
 let main=''
 if(page===1){
  main=`<h1>Choose your base</h1>
   ${select('country','Country',draft.country,flag(draft.country),Object.fromEntries(Object.entries(countries).map(([k,v])=>[k,v.label])))}
   ${select('city','Home city',draft.city,city,Object.fromEntries(c.cities.map(v=>[v,v])))}
   <div class="between capital"><span class="row">${cash}Starting capital ${btn('capital',icon('info'),'info','aria-label="About starting capital"')}</span><strong>${money(c.initial)}</strong></div>`
 }else if(page===2){
  main=`<h1>Create your character</h1><div class="choices">${['Male','Female'].map(key=>btn('sex:'+key,person(key==='Female')+key,'choice '+(draft.sex===key?'active':''),`aria-pressed="${draft.sex===key}"`)).join('')}</div>
   <label class="field"><span>Character name</span><input class="entry" id="name" autocomplete="off" placeholder="Use a fictional name" maxlength="26" value="${esc(draft.name)}"></label>`
 }else{
  main=`<h1>Choose your career</h1>
  <div class="stack">${[['trader','Trader',ship,'Buy and sell goods, finance shipments and keep the profit.'],['agent','Sales agent',cash,'Connect buyers with sellers and earn commission on completed deals.']].map(([k,name,pic,t])=>btn('role:'+k,pic+`<div class="grow"><strong>${name}</strong><p>${t}</p></div>`+(draft.role===k?icon('check'):''),'choice role '+(draft.role===k?'active':''),`aria-pressed="${draft.role===k}"`)).join('')}</div>
  <div class="between speed"><span>${icon('clock')} Game clock</span>${btn('mode',prefs.mode==='real'?'Real time':'Practice','textbtn')}</div>`
 }
 return frame(`<div class="between steps"><div class="meta">Step ${page} of 3</div><div class="row segments">${[1,2,3].map(i=>`<i class="${i<=page?'done':''}"></i>`).join('')}</div></div>
 ${main}<div class="actions">${page===1?'':btn('back',icon('back'),'go-back','aria-label="Back"')}${primary('next',page===3?'Start career':'Continue',page===2&&!draft.name.trim())}</div>`,'intro')
}
function render(){
 stopMap()
 hud()
 const mapOpen=s&&place==='city',shopping=s&&place==='market'&&tab==='place'
 document.body.classList.toggle('shopping',!!shopping)
 if(!s){delete document.body.dataset.phase;delete document.body.dataset.season}
 document.body.classList.toggle('playing',!!s)
 document.body.classList.toggle('exploring',!!mapOpen)
 el.innerHTML=!s?intro():mapOpen?district.map(s):shopping?vendors.scene(s):desk()
 if(mapOpen)mountMap(s,prefs.motion)
 updateWorld()
 paintWeather(s,prefs.motion)
}
function updateWorld(){
 if(!s)return
 const clock=sky(s)
 document.body.dataset.phase=clock.phase
 document.body.dataset.season=clock.kind
 document.querySelectorAll('.local-time').forEach(t=>t.textContent=clock.time+' · '+clock.season)
 document.querySelectorAll('[data-refresh]').forEach(t=>t.textContent=countdown())
 const note=$('bank-notice')
 if(note&&s.loan){
  const l=s.loan
  note.textContent=l.level?B.stages[l.level-1].label+' · Visit bank':'Loan due '+date(l.due)
  note.parentElement.classList.toggle('late',!!l.level)
 }
}
function enter(id,requestedTab){
 $('toast').className=''
 if(!s)return
 if(id!=='city')s.at=id
 place=id
 tab=requestedTab??(id===destination(s)&&!['market','hall'].includes(id)?'work':'place')
 save()
 render()
 window.scrollTo(0,0)
}
function show(title,body,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="modal-top between"><h2 id="modalTitle">${title}</h2>${btn('close',icon('close'),'close','aria-label="Close"')}</div><div class="modal-body stack">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function close(){
 modal.close()
 modalPage=''
}
modal.addEventListener('cancel',()=>modalPage='')
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const b=modal.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) close()
})
function ticker(){
 if(!feed)return
 const quotes=feed.quotes.map(q=>`<div class="quote"><b>${esc(q.name)}</b><span>${num(q.value)}</span>${delta(q.change)}</div>`).join('')
 $('tape').innerHTML=btn('markets',icon('market')+(beta?'<span>Sim markets</span><small class="sim-tag">SIM</small>':'<span>Markets</span>'),'tapeBtn',beta?'aria-label="Simulated markets"':'aria-label="Markets"')+
 btn('markets',quotes?`<div class="strip" style="--duration:${feed.quotes.length*8}s">${quotes+quotes}</div>`:'View market data','ticker',beta?'aria-label="Open simulated port indices"':'aria-label="Open delayed market quotes"')+
 btn('news',icon('news')+'<span>News</span>'+(read('seen',0)<(feed.news[0]?.time||0)?'<i class="dot"></i>':''),'tapeBtn','aria-label="News"')
}
const delta=p=>`<span class="delta ${p<0?'negative':'positive'}">${num(Math.abs(p))}%</span>`
function newsBox(impact,detail=false){
 let change=(impact.pct>0?'+':'')+Math.round(impact.pct*100)+'%'
 const n=impact.story
 return `<div class="note"><h3>Freight adjustment <span class="gold">${change}</span></h3>
 ${n?`<p class="small">${external(n.link,n.title)}</p><div class="small muted">${esc(n.source)} · ${date(n.time*1000)}</div>`:''}
 ${detail?`<p class="small">${impact.reason}. The game uses the newest matching shipping headline from the past 7 days. Disruption keywords add 10% to freight, easing keywords cut it by 6%. These are game effects, never carrier quotes.</p>`:''}</div>`
}
function markets(which){
 modalPage=which
 const news=which==='news',fx=which==='rates'
 if(news){write('seen',feed.news[0]?.time||0);ticker()}
 const tabs=['markets','rates','news'].map((k,i)=>btn(k,['Indices','Exchange rates','News'][i],'tab '+(which===k?'active':''))).join('')
 let content=''
 if(news)content=newsBox(E.newsImpact(feed),true)+tariffBox(X.tariffEvent(feed))+feed.news.map(n=>`<article class="article"><div class="muted small">${esc(n.source)} · ${date(n.time*1000,true)}</div>${external(n.link,n.title)}</article>`).join('')||'No stories available.'
 else if(fx)content=`<p class="small">Units per US dollar using ${external('https://frankfurter.dev/','Frankfurter')} daily rates from ${esc(feed.fx.date)}. Actual bank spreads are excluded.</p><div class="list">${Object.entries(feed.fx.rates).map(([k,v])=>row(k,num(v,5))).join('')}</div>`
 else if(beta)content=`<p class="small">Fictional port indices show change since the last 12-hour trade window. Marine fuel affects freight prices. The other indices illustrate trading conditions.</p>
   <div class="list">${feed.quotes.map(q=>`<div class="quote-row"><strong>${esc(q.name)}</strong><span class="mono">${num(q.value)}</span>${delta(q.change)}</div>`).join('')}</div>`
 else content=`<p class="small">Delayed quotes from Yahoo Finance. Each row shows its provider time and change from the previous close. ${feed.quotes.length-1} indices and Brent oil are tracked.</p><div class="list">${feed.quotes.map(q=>`<div class="quote-row"><div>${external('https://finance.yahoo.com/quote/'+encodeURIComponent(q.symbol)+'/',q.name)}<div class="small muted">${date(q.time*1000,true)}</div></div><span class="mono">${num(q.value)}</span>${delta(q.change)}</div>`).join('')}</div>`
 if(beta){
   const status=fx?(feed.fx===bundledFx?'Built-in reference rates':disconnected?'Last saved rates':'Daily reference rates')+' · '+esc(feed.fx.date):
     'Simulation · '+date(feed.updated*1000,true)
   show('Market watch',`<nav class="tabs">${tabs}</nav><div class="meta gold">${status}</div>`+content,true)
   return
 }
 show('Market watch',`<nav class="tabs">${tabs}</nav><div class="small muted">${disconnected||!feed.feeds?.[news?'news':fx?'fx':'quotes']||Date.now()-feed.updated*1000>3600000?'Saved snapshot':'Feeds checked'} · ${date(feed.updated*1000,true)} · May be delayed</div>`+content,true)
}
function rotateScenario(){
 if(!beta||feed?.period===periodAt())return
 feed=scenario(feed?.fx??latestFx(read('fx',null)))
 ticker()
 if(modal.open&&['markets','news'].includes(modalPage))markets(modalPage)
}
let checkingFx=false
async function refreshRates(){
 rotateScenario()
 if(document.hidden||checkingFx)return
 const last=read('fxChecked',0)
 if(last<=Date.now()&&Date.now()-last<6*3600000&&feed.fx!==bundledFx)return
 checkingFx=true
 try{
   const fx=await requestFx()
   if(fx.date<feed.fx.date)throw Error('Older rates')
   feed.fx=fx
   disconnected=false
   write('fx',fx)
   write('fxChecked',Date.now())
   if(modal.open&&modalPage==='rates')markets('rates')
   if(s&&!modal.open&&tab==='catalog')render()
 }catch{disconnected=true}
 finally{checkingFx=false}
}
async function refresh(){
 if(beta)return refreshRates()
 try{
   let res=await fetch('/api/market',{cache:'no-store'})
   if(!res.ok)throw Error()
   const next=await res.json()
   if(!next.fx||!next.quotes.length)throw Error()
   const changed=feed?.updated!==next.updated
   feed=next
   disconnected=false
   if(changed){
     ticker()
     if(s&&!modal.open&&(tab==='catalog'||el.querySelector('[data-loading]')))render()
   }
 }catch{
   disconnected=true
   if(!feed){feed=await (await fetch('snapshot.json')).json();ticker();if(el.querySelector('[data-loading]'))render()}
 }
}
function guide(){
 modalPage='guide'
 show('How to play',`
 <div class="guide-intro"><img src="otter.svg" alt="Tilt Otter tips teal sunglasses and carries a tiny orange shipping container"><div><h3>Tilt Otter</h3><div class="small">An International Trade Simulator</div><p>Learn the trade. Build your empire.</p></div></div>
 ${s?btn('briefing','Your first shipment'):''}
 <p>Grow a trading business using virtual money. Your port, customers and contracts are fictional. Use an invented name. Nothing here files a real form or moves money.</p>
 <div class="links">${btn('backups','Career backup','textbtn')}${btn('about','Privacy, terms & feedback','textbtn')}</div>
 <h3>Explore the city</h3><p>Tap a building or select it with the arrow keys and press Enter. The gold sign marks your next stop. Use City or Escape to get back to the map. Home shows rent and personal savings. Visit the bank for financing or a transfer to your wallet.</p>
 <div class="note"><h3>1. Set up your business</h3><p>Choose a country, home port and character. Traders own goods. Sales agents introduce customers and earn a fee. Complete five applications. Check the evidence and wait for review or skip to the decision.</p></div>
 <div class="note"><h3>2. Visit the market</h3><p>Walk to an export stall for local goods or an import stall for goods from overseas. Pick a product and compare ready stock with a slower supplier. Ask for a discount, accept a counteroffer or try one last price. Find buyers through the B2B directory or trade fair. Send an introduction, review payment references and check the supplier’s registration, beneficiary and sample. Switch suppliers if a check fails. Send your final quotation for acceptance before signing. The Office saves business contacts.</p></div>
 <div class="note"><h3>3. Move the goods</h3><p>Verify documents at the warehouse, dispatch and clear goods at the port, then settle at the bank. Close each file to unlock larger orders and better commission rates.</p></div>
 <h3>Business loans</h3><p>At the Bank, explain what you need and select a supporting quote for supplier or freight costs. Check the credit decision before accepting. Pay manually within 60 days. Missed payments lower your simulated score and reputation. Long delays can lead to fees, collections and a freeze on new loans. Only your game history is used.</p>
 <h3>Time and progress</h3><p>Tap the local time to wait for dawn, noon, dusk, night or the next season. Real time follows your device clock. In Practice, a day lasts ${dayLength('training')}. Both clocks keep running while you’re away. Waiting advances bills and loan interest. Personal savings start at 5% of company capital in a separate wallet. Your career saves in this browser.</p>
 <h3>New trades every 12 hours</h3><p>New orders arrive at midnight and noon UTC, even in Practice. Skipping game time won’t refresh the board. You can sign each offer once. Unsigned quotes and negotiations expire at refresh. Signed orders keep their terms.</p>
 <h3>Real data and game estimates</h3><p>Exchange rates affect settlement. ${beta?'News, port indices and fuel moves are simulated. Frankfurter exchange rates are real daily references. The game uses the last available rates if offline.':'Shipping headlines and Brent price moves affect new freight quotes.'} Market data can be delayed or cached. Prices, transit days, duty rates, losses and tax estimates are illustrative. Recent tariff headlines may shift modeled import duty. These effects are fictional.</p>
 <p class="small muted">This scenario assumes ordinary commercial goods, registered businesses and a broker. Product, origin, tax, sanctions and licensing checks vary. Use the official links to verify actual requirements.</p>
 <div class="links">${external(sources.docs,'Trade documents')}${external(sources.terms,'Incoterms® rules')}${external(sources.pay,'Payment methods')}</div>`,true)
}
function settings(){
 modalPage='settings'
 const toggle=(label,id,on)=>`<div class="between"><strong>${label}</strong>${btn(id,on?'On':'Off','tab '+(on?'active':''),`aria-pressed="${on}"`)}</div>`
 show('Settings',toggle('Sound effects','sound',prefs.sound)+toggle('Animations & ticker','motion',prefs.motion)+`
 <strong>Game clock</strong>
 <div class="tabs">${['real','training'].map(mode=>btn('mode:'+mode,mode==='real'?'Real time':'Practice','tab '+(mode===prefs.mode?'active':''),`aria-pressed="${mode===prefs.mode}"`)).join('')}</div>
 <p class="small muted">One game day takes ${dayLength(prefs.mode)}. ${prefs.mode==='training'?'One real minute equals one game hour. Switch to Real time before a long break.':'The clock moves at normal speed.'} Rent and interest continue while you’re away.</p>
 ${s?btn('almanac',icon('clock')+' City clock & seasons'):''}
 <div class="note"><h3>Career backup</h3><p class="small">Progress stays in this browser. Take a copy with you to play on another device.</p>
 <div class="backup-actions">${s?btn('exportcareer','Download save'):''}${btn('backups','Restore save')}</div></div>
 ${btn('about','Privacy, terms & feedback','textbtn')}
 ${s?btn('reset','Start a new career','secondary negative'):''}`)
}
function commonAction(id,value){
 switch(id){
 case 'sound':prefs.sound=!prefs.sound;write('settings',prefs);hud();if(modalPage==='settings')settings();else $('hud').querySelector('[data-act=sound]').focus({preventScroll:true});break
 case 'motion':prefs.motion=!prefs.motion;setMotion();write('settings',prefs);settings();break
 case 'settings':settings();break
 case 'backups':modalPage='backups';tools.backups();break
 case 'exportcareer':if(s)tools.saveFile();break
 case 'pickcareer':$('career-file').click();break
 case 'restorecareer':tools.restore();break
 case 'briefing':modalPage='briefing';tools.briefing();break
 case 'tutorialgo':close();enter(destination(s));break
 case 'about':modalPage='about';tools.info();break
 case 'mode':
   if(value===prefs.mode)break
   prefs.mode=value??(prefs.mode==='real'?'training':'real')
   if(s){E.setSpeed(s,prefs.mode);save()}
   write('settings',prefs);render()
   if(modalPage==='settings')settings()
   else if(modalPage==='clock')show('City clock',clockPanel(s,btn))
   else toast('One game day takes '+dayLength(prefs.mode)+'.')
   break
 case 'reset':show('Start over?',`<p>This will erase ${esc(s.name)}’s career, including all shipments and earnings in this browser.</p>${btn('settings','Keep playing')}${btn('erase','Erase career','secondary negative')}`);break
 case 'erase':s=null;save();place='city';setMotion();tab='work';page=1;draft={...draft,name:''};close();render();break
 case 'guide':guide();break
 case 'citymap':tour('hall');break
 case 'tour':tour(value);break
 case 'capital':show('Starting capital',`<p>You start with ${money(base().initial)} ${base().money} in virtual funds. The amount is fixed for each country.</p><p>Traders use it to pay suppliers and freight. Agents earn a commission without buying cargo. No real payment is required.</p>${btn('close','Got it','primary')}`);break
 case 'markets':case 'news':case 'rates':if(feed)markets(id);else toast('Loading market data…');break
 case 'close':close();break
 case 'next':
  if(page===2&&!draft.name.trim())return
  if(page<3)page++
  else {draft.name=draft.name.trim();s=E.newGame(draft,prefs.mode);place='city';setMotion();save();window.scrollTo(0,0)}
  render()
  if(s){modalPage='briefing';tools.briefing()}
  if(page===2)$('name').focus({preventScroll:true})
  break
 case 'back':page--;render();break
 case 'sex':draft.sex=value;render();break
 case 'role':draft.role=value;render();break
 default:if(s)playAction(id,value)
 }
}
document.addEventListener('change',e=>{
 if(['purpose','support'].includes(e.target.id))updateBudget()
 if(e.target.id==='country'){
  draft.country=e.target.value;draft.city=base().cities[0];render()
  $('country').focus({preventScroll:true})
 }else if(e.target.id==='city'){draft.city=e.target.value;render();$('city').focus({preventScroll:true})}
})
document.addEventListener('input',e=>{
 if(e.target.id==='name'){draft.name=e.target.value;document.querySelector('[data-act=next]').disabled=!draft.name.trim()}
 if(e.target.id==='company')modal.querySelector('[data-act=file]').disabled=e.target.value.trim().length<2
})
document.addEventListener('keydown',e=>{
 if(s&&place==='city'&&!modal.open)navigateMap(e)
 if(s&&$('bazaar')&&!modal.open)navigateStalls(e)
 if(e.key==='Escape'&&s&&place!=='city'&&!modal.open)enter('city')
 if(e.key==='Enter' && e.target.id==='name')document.querySelector('[data-act=next]').click()
 if(e.key==='Enter' && e.target.id==='company')modal.querySelector('[data-act=file]').click()
})
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-act]')
 if(!button||button.disabled)return
 const [id,value]=button.dataset.act.split(':')
 rotateScenario()
 if(s){
   refreshTrades()
   if(!button.isConnected)return
   const changed=B.syncCredit(s)
   if(C.payLivingCosts(s)||changed)save()
 }
 commonAction(id,value)
 chime(['file','next','sign','finish'].includes(id))
})



function desk(){
 const ready=s.docs===5
 const name=s.company||s.name
 const stats=`<div class="profile row">${person(s.sex==='Female')}
  <div class="grow"><h3>${esc(name)}</h3><p class="small">${s.role==='agent'?'Sales agent':'Trader'} · Level ${E.level(s)}</p></div>
  <div style="text-align:right"><div class="meta muted">Cash · ${base().money}</div><div class="balance">${money(s.cash)}</div></div></div>`
 const goal=destination(s)
 const tabs=[['place',places[place][0]]]
 if(place==='market')tabs.push(['catalog','Prices'])
 if(place===goal&&place!=='market'&&place!=='hall')tabs.push(['work',!ready?'Setup':'Shipment'])
 if(place!=='office'||goal==='office'||tab==='docs')tabs.push(['docs','Files'])
 tabs.push(['bank','Ledger'])
 const nav=`<nav class="tabs">${tabs.map(([k,t])=>btn('tab:'+k,t,'tab '+(k===tab?'active':''))).join('')}</nav>`
 const back=`<div class="between return">${btn('go:city',icon('back')+' City','secondary')}<span class="row">${flag(s.country)} ${esc(s.city)}</span><span class="gold">${icon('star')} ${s.life.reputation}</span></div>`
 let body
 const next=()=>btn('go:'+goal,`<span class="grow">${objective(s)} · ${places[goal][0]}</span>`+arrow,'tile current')
 const work=()=>!ready?setup():!feed?'<p data-loading>Loading market data…</p>':s.deal?activeDeal():orders()
 if(tab==='docs')body=files()
 else if(tab==='bank')body=bank()
 else if(tab==='work')body=work()
 else if(place==='home')body=district.home(s)
 else if(place==='bank')body=(goal==='bank'?next():'')+lenders.finance(s)
 else if(place==='warehouse')body=(s.deal?next():'')+district.warehouse(s)
 else if(place==='port')body=(s.deal||goal==='port'?next():'')+district.port(s)
 else if(place==='market')body=!feed?'<p data-loading>Loading market data…</p>':(ready&&!s.deal?'':next())+orders()
 else if(place==='hall')body=ready?'<h2>City Hall</h2><p>All five documents are on file.</p>'+files():setup()
 else body=next()+prospects.book(s)+files()
 return frame(back+stats+nav+'<div class="stack">'+body+`<div class="between footnote small muted">${btn('almanac',icon('clock')+'<span class="local-time"></span>','textbtn')}<span id="today">${date(E.now(s))}</span></div></div>`,'desk')
}
function setup(){
 return `<div class="between"><h2>Business setup</h2><span class="meta gold">${s.docs} / 5</span></div>

 ${s.pending?district.pending(s):''}
 ${steps(s).map((step,i)=>btn('step:'+i,`<span class="num">${i<s.docs?icon('check'):i+1}</span><span class="grow">${step.name}</span>`+icon(i>s.docs?'lock':i<s.docs?'document':'chevron'),'tile '+(s.docs===i?'current':i<s.docs?'complete':''),(i>s.docs||i===s.docs&&s.pending)?'disabled':'')).join('')}
 ${s.pending?'':primary('step:'+s.docs,s.docs?'Continue setup':'Prepare documents')}`
}
function quiz(ask,correct,wrong,key,act,hint){
 const answers=[btn('ok:'+act,correct,'secondary answer'),btn('incorrect',wrong,'secondary answer')]
 if(key%2===0)answers.reverse()
 return `<strong>${ask}</strong><div class="stack quiz">${answers.join('')}<div class="explain" role="status" hidden>${hint}</div></div>`
}
function stepDialog(i){
 if(i>s.docs||i===s.docs&&s.pending)return
 if(i===s.docs&&destination(s)!==place)return enter(destination(s))
 const c=base(),r=steps(s)[i]
 const filed=i<s.docs
 modalPage='filing'
 let body=`<div class="row small">${flag(s.country)} ${c.label} · ${filed?'On file':'Practice application'}</div>
 <p>${r.body}</p><div class="small">${external(r.link,r.source)}</div>`
 if(filed){
  body+=`<div class="list">${row('Status','On file','mint')}${row('Founder',esc(s.name))}${i===0?row('Office',esc(s.city)):row('Company',esc(s.company))}${row('Game record','SIM-'+s.country+'-00'+(i+1))}${s.filings[i]?row('Submitted',date(s.filings[i].submitted,true))+row('Approved',date(s.filings[i].due,true)):''}</div>`
 }else if(r.company){
   body+=`<label class="field company"><span>Company name</span><input class="entry" autocomplete="off" id="company" placeholder="e.g. Horizon Trade" maxlength="34"></label>
    <div class="muted small">We’ll add “${esc(c.suffix)}” for your company. Use a fictional business name.</div>${primary('file','Submit registration',true)}`
 }else{
  body+=quiz(r.ask,r.good,r.bad,i+s.country.charCodeAt(0),'file','Check the guidance above and try again.')+`<div class="file-action" hidden>${primary('file','Submit for review')}</div>`
 }
 if(!filed){
   const proof=['Proof of address','Founder documents',c.entity,c.code+' confirmation','Business bank account'][i]
   const evidence=i===0?'Office in '+esc(s.city):'SIM-'+s.country+'-00'+i
   const wrong=i===0?'Office in '+esc(c.cities.find(t=>t!==s.city)):'SIM-'+s.country+'-009'
   const choices=[`<option value="match">${evidence}</option>`,`<option value="wrong">${wrong}</option>`]
   if(i%2)choices.reverse()
   const form=`<div class="list">${row('Applicant',esc(i>1?s.company:s.name))}${row('Home office',esc(s.city))}${row(proof,evidence)}${row('Game review',C.reviewHours[i]+' hours')}</div>
   <label class="field evidence"><span>Attach the matching record</span><select id="proof" class="entry"><option value="">Select evidence</option>${choices.join('')}</select></label>
   <div role="alert" id="filing-error" class="negative" hidden></div>`
   body=form+body
 }
 body+='<div class="small muted">Training only · No real submission or official fee</div>'
 show(r.name,body)
}
function bank(){
 let result=s.history.reduce((v,d)=>v+d.net,0)+(s.deal?.net||0)
 return `<div class="between"><h2>Cash ledger</h2>${statusBadge(base().money)}</div><div class="list">
 ${row('Opening capital',money(base().initial,true))}${row('Shipment earnings',signed(result),result>=0?'mint':'negative')}${s.deal&&s.deal.stage<4?row('Open shipment cash flow',signed(E.round(s.ledger.filter(t=>t.n===s.deal.number).reduce((a,t)=>a+t.amount,0)))):''}${row('Owner draws and financing',signed(E.round(s.ledger.filter(t=>!t.n).reduce((a,t)=>a+t.amount,0))))}${row('Available cash',money(s.cash,true),'total mint')}</div>
 <div class="between"><h3>Transactions</h3>${btn('csv','Export CSV','textbtn small')}</div>
 ${s.ledger.map(t=>`<div class="between line"><div>${esc(t.what)}<div class="muted small">${t.n?'#'+t.n:'Bank'} · ${date(t.date)}</div></div><b class="${t.amount<0?'negative':'mint'}">${signed(t.amount)}</b></div>`).join('')}
 ${row('Starting capital',signed(base().initial),'mint')}`
}
function csv(){
 const rows=[['Date (UTC)','Deal','Transaction','Currency','Amount','Balance'],...s.ledger.map(t=>[new Date(t.date).toISOString(),t.n,t.what,base().money,t.amount.toFixed(2),t.balance.toFixed(2)])]
 rows.push(['','','Starting capital',base().money,base().initial,base().initial])
 download('Tilt-Otter-ledger.csv',rows.map(a=>a.join(',')).join('\r\n'),'text/csv')
}
function download(filename,body,type='text/plain'){
 const url=URL.createObjectURL(new Blob([body],{type}))
 const a=document.createElement('a')
 a.href=url;a.download=filename;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function files(){
 return `<div class="between"><h2>Business files</h2>${btn('network',icon('book')+' Contacts','textbtn small')}</div><div class="note"><h3>${esc(s.name)}</h3><p class="small">${esc(s.city)} · ${base().label} · ${s.role==='trader'?'Trading company':'Sales agency'}</p></div>
 ${s.docs?steps(s).slice(0,s.docs).map((r,i)=>btn('step:'+i,icon('document')+'<span class="grow">'+r.name+'</span>'+icon('chevron'),'tile complete')).join(''):'<p>Your documents appear here as you complete setup.</p>'}
 <h3>Shipment archive</h3>
 ${s.deal?btn('record:active','Current · '+s.deal.product+icon('chevron'),'tile current'):''}
 ${s.history.map((d,i)=>btn('record:'+i,`<span class="grow">#${d.number} · ${d.product}</span><span class="${d.net>=0?'mint':'negative'}">${signed(d.net)}</span>`+icon('chevron'),'tile')).join('')}
 ${s.deal||s.history.length?'':'<p class="small">Accepted contracts and completed shipments will be saved here.</p>'}`
}
const change=n=>(n>0?'+':'')+E.round(n*100)+'%'
function tariffBox(event){
 const story=event.story
 return `<div class="note"><h3>Model import duty <span class="gold">${event.points>0?'+':''}${event.points} pp</span></h3>
 ${story?`<p class="small">${external(story.link,story.title)}</p>`:''}
 <p class="small">A recent headline about a tariff increase adds two percentage points to simulated import duty. A cut removes one. This worldwide game scenario does not determine the actual tariff on your goods.</p></div>`
}
function price(overrides={}){
 return E.offer(s,feed,offerId,size,pay,service,{...options,...overrides})
}
function discover(){
 modalPage='discover'
 show('Find buyers',prospects.discover(s,[price({buyer:0}),price({buyer:1})]))
}
function enquiry(){
 modalPage='enquiry'
 show('Buyer enquiry',prospects.enquiry(s,price()))
}
function vet(keep=false){
 const position=keep?modal.scrollTop:0
 const d=price()
 if(!P.evidence(s,d).lead.reference)return discover()
 modalPage='verifySupplier'
 show('Supplier checks',prospects.verification(s,d,price({supplier:1-d.quote.supplier})))
 modal.scrollTop=position
}
function sourcing(d){
 const q=d.quote
 const bid=q.bid
 return `${prospects.summary(s,d)}
 ${btn('backvendor','Talk to the supplier','textbtn small')}
 <div class="note"><h3>Negotiate with ${q.buyerName}</h3>
 ${bid?`<p class="small" role="status">${bid.agreed===bid.ask?'Buyer accepted your price.':bid.agreed?'Buyer made a counteroffer.':'Buyer declined the increase.'} You asked for +${bid.ask}%. The quote now includes +${bid.agreed}%.</p>`:
 `<p class="small">Ask for a higher sale price once per buyer and product this round. Demand and reputation affect your leverage. A high ask can lead to a lower counteroffer.</p>
 <div class="row bidding">${[2,5,8].map(v=>btn('bid:'+v,'+'+v+'%','secondary grow',s.docs<5?'disabled':'')).join('')}</div>`}
 </div>`
}
function shipping(d){
 return `<div class="between"><h3>Container</h3><span class="small muted">${d.cargo.cube} m³ · ${num(d.cargo.kg,0)} kg</span></div>
 <div class="tabs boxes">${X.containers.map((t,i)=>btn('box:'+i,['LCL','20 ft FCL','40 ft FCL'][i],'tab '+(d.quote.box===i?'active':''))).join('')}</div>
 <p class="small">${d.cargo.description} · ${d.quote.box?'Dedicated capacity':'Shared load adds three days'} · ${d.quote.lead?'5 days to prepare':'Ready to ship'}</p>
 <details><summary>How many containers do I need?</summary>${district.limits()}</details>
 <h3>Choose a forwarder</h3>
 <div class="stack carriers">${X.forwarders.map((f,i)=>{
   const t=E.offer(s,feed,offerId,size,pay,i,options)
   return btn('service:'+i,`<div class="grow"><b>${f}</b><p>${t.sailing.name} · ${t.days} days</p></div><span>${money(t.freight,true)}</span>`+(service===i?icon('check'):''),'tile '+(service===i?'current':''))
 }).join('')}</div>`
}
function orders(){
 const lvl=E.level(s)
 const available=openListings(s).filter(item=>filter==='All'||item.way===filter)
 return `<div class="between"><h2>Trade board</h2>${btn('news',icon('news')+' Trade news','textbtn small')}</div>
 <div class="trade-refresh">
  ${icon('clock')}<div class="grow"><strong>New trades every 12 hours</strong><div class="small">Midnight & noon UTC</div></div>
  <div><div class="meta">Real time left</div>${tradeTimer()}</div>
 </div>
 <p class="small">${s.role==='agent'?'Estimated fees for connecting a buyer and seller.':'Estimated profit after costs.'} One lot · sight L/C · shared freight.</p>
 ${s.deal?'<p class="small gold">Close your current shipment before negotiating another order.</p>':''}
 <nav class="switcher">${['All','Import','Export'].map(k=>btn('filter:'+k,k,'tab '+(filter===k?'active':''))).join('')}</nav>
 ${!available.length?'<p class="note">All matching orders have been taken. New orders will appear when the timer ends.</p>':''}
 ${available.map(({id:i})=>{
   const d=E.offer(s,feed,i)
   return btn('meet:'+i,`<div class="row">${statusBadge(d.way,d.way.toLowerCase())}<h3>${d.product}</h3><span class="${d.profit>=0?'mint':'negative'}">${signed(d.profit)}</span></div>
    <div class="between"><p>${d.importDeal?'From':'To'} ${d.port} · ${d.days} days</p>${icon("chevron")}</div><div class="quote-trend">${num(d.qty,0)} units · Demand ${change(d.market.demand)} · Sourcing ${change(d.market.supply)}</div>`,'tile order')
 }).join('')}
 <div class="muted small">${lvl<5?`Complete ${lvl*2-1-s.history.length} more ${lvl*2-1-s.history.length===1?'deal':'deals'} to unlock ${lvl+1}× lots${s.role==='agent'?' and higher commission':''}.`:'Maximum tier · up to 5× lots'}</div>`
}
function amounts(d){
 const m=x=>money(x,true)
 return `<div class="list">${row('Overseas invoice',d.foreign+' '+num(d.inv))}
 ${row('Reference FX','1 '+d.foreign+' = '+num(d.cross,4)+' '+base().money)}
 ${row(d.importDeal?'Import cost':'Export revenue',m(d.invoice))}
 ${row(d.importDeal?'Local resale':'Local sourcing',m(d.local))}
 ${row('Ocean freight',m(d.freight))}${row('Insurance',m(d.insurance))}
 ${d.fee?row('Bank fee · 1.2%',m(d.fee)):''}
 ${d.importDeal?row('Model duty · '+num(d.dutyRate*100,1)+'%',m(d.duty))+row('Model tax · '+num(base().tax*100,0)+'%',m(d.tax)):''}
 ${d.agent?row('Commission rate',num(d.commission*100)+'%'):row('Total costs',m(d.cost))+row('Break-even per unit',base().money+' '+num(d.cost/d.qty,4))}
 ${row(d.agent?'Expected fee':'Expected profit',signed(d.profit),'total '+(d.profit<0?'negative':'mint'))}</div>`
}
function termInfo(d){
 const buyer=d.agent?'The buyer':d.importDeal?'You':'The buyer'
 const seller=d.agent?'the seller':d.importDeal?'the supplier':'you'
 return [`${buyer} pay${buyer==='You'?'':'s'} ${seller} at signing for a 3.5% discount. The buyer carries non-delivery risk.`,
 `A bank pays ${seller} against compliant documents at dispatch. The local trader pays a 1.2% bank fee${d.importDeal?' and deposits full collateral at signing':''}. Discrepancies can delay payment.`,
 `${buyer} pay${buyer==='You'?'':'s'} ${seller} 30 days after delivery. The invoice includes a 5.5% premium. Payment remains exposed to currency changes.${d.risk&&!d.importDeal?' There is a '+d.risk+'% chance of collecting only 80% of the export invoice.':''}`][d.quote.buyer&&!d.importDeal?2:pay]
}
function proposal(keep=false){
 const st=keep?modal.scrollTop:0
 const d=previewDeal=price()
 if(!P.evidence(s,d).ready)return vet()
 modalPage='proposal'
 const level=E.level(s)
 show(d.product,`
  ${prospects.progress(d,2)}
  <div class="row">${statusBadge(d.way,d.way.toLowerCase())}<strong>${d.partner}</strong></div>
  <div class="note"><h3>${d.from} → ${d.to}</h3><p>${num(d.qty,0)} units · ${d.days} days in transit</p><p class="small">${d.incoterm} · Incoterms® 2020</p></div>
  <div class="between"><strong>Order size</strong><span class="muted small">Level ${level} · up to ${level}×</span></div>
  <nav class="switcher">${Array.from({length:5},(_,i)=>btn('size:'+(i+1),(i+1)+'×','tab '+(size===i+1?'active':''),i>=level?'disabled':'')).join('')}</nav>
  ${sourcing(d)}
  ${d.importDeal&&d.quote.buyer?`<p class="small gold">This local buyer pays 30 days after delivery with a ${d.risk}% chance of paying only 80%. The overseas supplier still gets full payment on the terms below.</p>`:''}
  <strong>International payment terms</strong>
  <nav class="tabs">${E.terms.map((t,i)=>btn('pay:'+i,t.short,'tab '+(d.term.id===t.id?'active':''),d.quote.buyer&&!d.importDeal&&i!==2?'disabled':'')).join('')}</nav>
  <div class="note"><h3>${esc(d.term.name)}</h3><p class="small">${termInfo(d)}</p></div>
  ${d.agent?`<p class="small">As the seller’s agent, earn ${num(d.commission*100)}% of cross-border collections less freight, after delivery and payment. The trading parties pay all costs.</p>`:''}
  ${shipping(d)}
  <h3>Deal forecast</h3>
  ${amounts(d)}
  ${d.importDeal?`<details><summary>Model duty · base ${change(d.baseDuty)} · current ${change(d.dutyRate)}</summary>${tariffBox(d.tariff)}</details>`:''}
  ${!d.agent?row('Cash required',money(d.required,true),d.required>s.cash?'negative':'mint'):''}
  <p class="small muted">Reference rate on ${d.fxDate}. Foreign invoices use the available rate when paid. Local prices and freight lock at signing. Costs, duty and taxes are estimates. Recoverable taxes are not refunded in this exercise.</p>
  <details><summary>What set the freight quote?</summary>${newsBox(d.impact,true)}<p>${beta?'Simulated marine fuel move':'Brent daily move'} × 0.3 adds ${num(d.fuelPct*100)}% to base freight, capped at ±4%. All effects are simulated.</p></details>
  ${d.required>s.cash?'<p class="negative">Insufficient working capital. Try a smaller lot or visit the bank to borrow.</p>':''}
  ${!d.agent&&!s.loan&&s.docs===5?btn('financequote',icon('bank')+' Take this quote to the bank'):''}
  ${prospects.quotation(s,d)}`,true)
 modal.querySelector('.modal-top').insertAdjacentHTML('beforeend',`<div class="forecast">${d.agent?'Fee':'Profit'} <b class="${d.profit<0?'negative':'mint'}">${signed(d.profit)}</b></div>`)
 modal.scrollTop=st
}

function cargoSteps(d){
 const c=base(),imp=d.importDeal
 const other=listings(d.market?.period)[(d.id+2)%6]
 return [
 {title:'Prepare the shipment',body:`${d.spec} Each lot contains ${num(d.qty/d.size,0)} units. The product file suggests HS ${d.code}. Check the national tariff extension, origin, end use, restricted parties and licences before shipping.`,
 ask:'Which six-digit HS code matches the product file?',good:d.code+' · '+d.product,bad:other.code+' · '+other.product,
 hint:'Use the description and material in the product file. The first six HS digits are internationally harmonized.',
 caption:d.agent||imp?'Review draft invoice':'Prepare invoice',link:sources.hs},
 {title:imp?c.inDoc:c.outDoc,body:(imp?c.inText:c.outText)+' '+(imp?
 'Under FCA at the seller’s depot, the seller clears export and loads the buyer’s collecting vehicle. The buyer covers main freight and arranges insurance here.':
 'Under CIP the seller pays carriage and insurance to the named destination. Risk transfers when goods are handed to the first carrier. The buyer handles import.'),
 ask:imp?'Who arranges main transport under this FCA contract?':'When does the buyer take risk under CIP?',
 good:imp?'The buyer':'At handover to the first carrier',bad:imp?'The seller, all the way to destination':'Only at the destination terminal',
 hint:imp?'The buyer nominates a carrier at the FCA pickup point.':'Paying freight to destination does not mean carrying transit risk until arrival.',
 caption:d.agent?'Confirm principal’s booking':'Book freight & dispatch',link:(imp?c.inLink:c.outLink)||c.link},
 {title:'Destination clearance',body:imp?
 `Check the carrier’s bill of lading against the commercial invoice and packing list. The broker confirms ${c.release}. Allow ${money(d.duty+d.tax,true)} for simulated duty and tax before release.`:
 'The importer’s broker validates classification, customs value and origin. The buyer takes care of import formalities and duties under CIP. Confirm delivery and collect proof of receipt.',
 ask:'Which document records shipment under the sea carriage contract?',good:'Ocean bill of lading',bad:'Pro forma invoice',
 hint:'A pro forma invoice is a quotation. Look for the document issued by the carrier.',
 caption:imp?'Confirm release & deliver':'Confirm buyer delivery',link:sources.docs},
 {title:d.agent?'Commission settlement':'Payment reconciliation',body:
 (d.importDeal&&d.quote?.buyer?'Check the local customer’s Net 30 payment separately from the overseas supplier invoice.':d.term.id==='credit'?'The 30-day payment period has elapsed. Match the bank credit to the invoice and check for any shortfall.':
 d.term.id==='lc'?'The bank settled at dispatch against compliant documents. An L/C examines the documents. It does not inspect the product quality.':
 'The overseas invoice was paid at signing. Match the original bank transfer to the commercial invoice and proof of delivery.')+
 (d.agent?' The principal releases your commission only after payment and delivery.':' Reconcile local costs, foreign exchange and fees.'),
 ask:'Which evidence confirms that funds actually arrived?',good:'Credit posted to the bank account',bad:'A screenshot from the buyer',
 hint:'Check the beneficiary’s own bank record independently.',
 caption:d.agent?'Collect commission':'Reconcile payment',link:sources.pay}
 ]
}
function meter(d){
 let elapsed=E.now(s)
 let total=(d.stage===1?d.quote.lead:d.stage===2?d.days:30)*E.day
 let remaining=Math.max(0,d.due-elapsed)
 let pct=Math.min(100,Math.max(0,100*(1-remaining/total)))
 let seconds=Math.ceil(remaining/E.day*E.speed[s.clock.mode]/1000)
 let label=seconds>=86400?Math.floor(seconds/86400)+'d ':''
 label+=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,'0')).join(':')
 return `<div class="between"><strong>${d.stage===1?'Supplier preparing':d.stage===2?'At sea':'Waiting for payment'}</strong><span class="mono gold">${label}</span></div>
 ${d.stage===2?`<div class="sea-route" role="img" aria-label="${Math.floor(pct)}% of transit time elapsed"><span style="left:${pct}%">${ship}</span></div>
 <div class="between small route-labels"><span>${d.from.split(',')[0]}</span><b class="gold">${Math.floor(pct)}%</b><span>${d.to.split(',')[0]}</span></div>`:`<div class="progress"><div style="width:${pct}%"></div></div>`}
 <p class="small">${d.stage===2?'Arrival':d.stage===1?'Ready':'Due'} · ${date(d.due,true)} (game time)</p>`
}
function activeDeal(){
 const d=s.deal
 const header=`<div class="between"><div class="meta gold">Shipment #${d.number} · ${d.way}</div>${btn('record:active',icon('document')+' View file','textbtn small')}</div>
  <h2>${d.product}</h2><p class="small">${d.from} → ${d.to} · ${d.term.short}</p>${d.stage<4?district.booking(d):''}`
 if(d.stage===4){
   const next=E.level({...s,history:[d,...s.history]})
   return header+`<div class="note settlement">
    ${d.net>0&&!d.loss?'<img src="otter.svg" alt="">':''}
    <h3>Trade complete!</h3>
    <p>${d.agent?'Commission earned':'Realized profit'} <strong class="${d.net>=0?'mint':'negative'}">${signed(d.net)}</strong></p>
    ${d.loss?`<p class="negative">${d.importDeal?'The local customer paid only 80% of the resale price. The foreign supplier was paid in full.':'The foreign buyer paid only 80% of the invoice.'} The rest was written off.</p>`:''}
    <p class="small">Expected ${signed(d.profit)} · Difference ${signed(E.round(d.net-d.profit))}</p></div>
    <div class="list">${row('Starting balance',money(d.opening,true))}${row('Cash after trade',money(d.closing??s.cash,true),'mint')}${row('Actual settlement rate',num(d.paidRate,4))}</div>
    ${d.collected?`<p class="negative">Bank recovery · ${money(d.collected,true)} applied to overdue debt.</p>`:''}
    ${d.repGain?`<p class="small gold">${icon('star')} +${d.repGain} reputation · ${s.life.reputation} / 100</p>`:''}
    ${next>E.level(s)?`<p class="gold">${icon('star')} Level ${next} reached! ${next}× orders unlocked${d.agent?' with higher commission rates':''}.</p>`:''}
    ${primary('finish','Close file & find next deal')}`
 }
 if(d.due>E.now(s)){
   if(d.stage===1)return header+`<div class="meter"><div id="countdown">${meter(d)}</div>${btn('skip','Skip to cargo ready')}</div><p>${d.quote.sellerName} needs five days to prepare this discounted order. Book freight when the goods are ready.</p>`
   return header+`<div class="meter"><div id="countdown">${meter(d)}</div>${btn('skip',d.stage===2?'Skip to arrival':'Skip to due date')}</div>
   <div class="note"><h3>${d.stage===2?'Shipment in transit':'Trade credit'}</h3><p>${d.stage===2?'The carrier has issued the on-board bill of lading. '+(d.term.id==='lc'?'The documents matched the letter of credit and the bank has paid.':'Use the shipment file to check the cargo documents.'):'Payment is due 30 days after delivery. An unpaid foreign invoice uses the available exchange rate at reconciliation.'}</p></div>
   <p class="small">The clock runs while you’re away. Skipping moves your game clock forward. Market windows follow real time.</p>`
 }
 const r=cargoSteps(d)[d.stage]
 return header+`<div class="task">
  <div class="meta muted">Step ${d.stage+1} of 4 · ${d.agent?'Agent review':'Trade operations'}</div><h3>${r.title}</h3><p>${r.body}</p>
  <div class="links">${external(r.link,'Reference')}${d.stage===1?external(sources.terms,'Incoterms®'):''}</div>
  ${quiz(r.ask,r.good,r.bad,d.stage+d.number,'advance',r.hint)}
  <div class="file-action" hidden>${primary('advance',r.caption)}</div></div>`
}
function record(which){
 const d=which==='active'?s.deal:s.history[Number(which)]
 if(!d)return
 modalPage='record';reviewIndex=which
 const local=d.agent?'Local trading principal':esc(s.company)
 show('Shipment #'+d.number,`
 <h3>${d.product} · ${d.way}</h3><p>${d.from} → ${d.to}</p>
 <div class="list">
 ${row('Seller',d.importDeal?d.partner:local)}${row('Buyer',d.importDeal?local:d.partner)}
 ${row('HS reference',d.code)}${row('Order',num(d.qty,0)+' units')}${row('Term',d.incoterm)}${row('Payment',esc(d.term.name))}${row('Ocean service',esc(d.sailing.name)+' · '+d.days+' days')}
 ${row('Signed',date(d.start))}${d.depart?row('Departed',date(d.depart)):''}
 ${d.paid?row('Invoice settled',money(d.received,true)):''}
 ${d.end?row(d.agent?'Commission':'Net result',signed(d.net),d.net<0?'negative':'mint'):''}
 </div>
 ${d.quote?`<div class="list">${row('Source',d.quote.sellerName)}${row('End buyer',d.quote.buyerName)}${row('Supplier negotiation','−'+(d.quote.discountBid||0)+'%')}${row('Buyer increase','+'+(d.quote.bid?.agreed||0)+'%')}</div>${district.booking(d)}`:''}
 <h3>Document register</h3>
 <div class="stack">${d.records.map(t=>`<div class="row small"><span class="mint">${icon('check')}</span>${t}</div>`).join('')}</div>
 ${d.stage>=1?btn('download','Download sample invoice'):''}
 <details><summary>Original quote and costs</summary>${amounts(d)}${newsBox(d.impact)}</details>
 <p class="small muted">Simulation records only. The authorities and banks receive nothing.</p>`,true)
}
function checkDocument(){
 const d=s.deal
 modalPage='check'
 show('Commercial invoice',`
 <p class="small">${d.agent||d.importDeal?'Review the seller’s draft. Correct any difference':'Complete your draft'} before sending it to the broker. Quantities must agree with the packing list.</p>
 <div class="note"><div class="meta gold">Signed order #${d.number}</div>
 ${row(d.product,'HS '+d.code)}
 ${row('Packing list',num(d.qty,0)+' units · '+d.size+(d.size>1?' lots':' lot'))}
 ${row('Contract value',d.foreign+' '+num(d.inv))}
 ${row('Terms',d.incoterm.split(' · ')[0]+' · '+d.term.short)}</div>
 <label class="invoice-line">Total units<input id="units" type="text" inputmode="numeric" autocomplete="off" class="entry" value="${d.importDeal||d.agent?d.qty-10:''}" placeholder="Units"></label>
 <label class="invoice-line">Currency<select id="currency" class="entry"><option value="">Select</option><option>EUR</option><option>USD</option>${base().money!=='USD'?'<option>'+base().money+'</option>':''}</select></label>
 <label class="invoice-line">Invoice total<input id="total" type="text" inputmode="decimal" autocomplete="off" class="entry" value="${d.importDeal||d.agent?d.inv.toFixed(2):''}" placeholder="0.00"></label>
 <div id="mismatch" role="alert" class="negative small" hidden></div>
 ${primary('verify','Verify documents')}
 <p class="small muted">Real corrections require the issuer to approve a revised invoice. This exercise simulates that approval.</p>`)
}
function invoice(){
 const d=reviewIndex==='active'?s.deal:s.history[Number(reviewIndex)]
 const local=d.agent?'Local trading principal':s.company
 const data=['TILT OTTER   /   TRAINING SAMPLE ONLY','COMMERCIAL INVOICE   SIM-'+s.country+'-'+d.number,'Not valid for customs, payment or shipment','',
 'Contract date    '+date(d.start),'Seller           '+(d.importDeal?d.partner:local),'Buyer            '+(d.importDeal?local:d.partner),
 'From             '+d.from,'To               '+d.to,'Incoterms 2020   '+d.incoterm,'Terms            '+d.term.name,'',
 'Goods            '+d.product,'HS reference     '+d.code,'Specification    '+d.spec+' (per lot)',
 'Lots             '+d.size,'Total quantity   '+d.qty+' units','Unit price       '+d.foreign+' '+num(d.inv/d.qty,6)+' (rounded)',
 'Total            '+d.foreign+' '+num(d.inv),'','In a real file, confirm the legal names, addresses, tax IDs, country of origin,','marks, weights, national tariff codes and any required declarations.']
 download('Tilt-Otter-SIM-'+d.number+'.txt',data.join('\n'))
}
function expireQuote(){
 previewDeal=null
 review=null
 returnToQuote=false
 modalPage='expired'
 show('Offer expired',`<p>The market just refreshed. Your unsigned quote has expired. Choose a new order to review its price and terms.</p>${primary('catalog','View new trades')}`)
}
function refreshTrades(){
 rotateScenario()
 if(!s||!syncMarket(s))return
 save()
 el.querySelector('[data-act="resumequote"]')?.remove()
 if((place==='market'&&tab==='catalog')||(['warehouse','office'].includes(place)&&tab==='place'))render()
 if(!modal.open){
   if(place==='market')toast('New import and export orders are available.')
   return
 }
 if(modalPage==='stall')openStall(viewedStall)
 if(modalPage==='network')show('Contact book',prospects.book(s))
 if(['vendor','discover','enquiry','verifySupplier','proposal'].includes(modalPage)||modalPage==='credit'&&review?.support?.listingKey)expireQuote()
 if(modalPage==='loan'){
   const purpose=$('purpose').value,amount=Number($('amount').value)
   const key=$('support').value
   show('Loan application',lenders.application(s,{purpose,amount,id:key==='active'?'active':null}))
   updateBudget()
   if(key&&key!=='active'&&['stock','freight'].includes(purpose)){
     $('loan-error').textContent='This quote expired. Select a new order before applying.'
   }
 }
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&s){refreshTrades();updateWorld()}
})
function openStall(i){
 if(!feed)return toast('Waiting for market prices…')
 viewedStall=i
 modalPage='stall'
 const {title,body}=vendors.dialog(s,feed,i)
 show(title,body)
}
function openVendor(){
 modalPage='vendor'
 const {title,body}=vendors.bargain(s,feed,marketId,marketSupplier)
 show(title,body)
}
function updateBudget(){
 const purpose=$('purpose').value
 $('proof-order').hidden=!['stock','freight'].includes(purpose)
 const record=lenders.support(s,feed,purpose,$('support').value)
 const {cap}=B.review(s,0,purpose,record)
 $('budget').textContent=!purpose?'Choose a business use for the funds.':!$('proof-order').hidden&&!record?'Choose the quote that supports this request.':'Maximum for this use · '+money(cap,true)
}
function debtWarning(target){
 if(!s.loan||!Number.isFinite(target)||target<=s.loan.due)return ''
 const d=B.payoff(s,target)
 return `<p class="negative">Loan due ${date(s.loan.due,true)}. If unpaid, ${money(d.total,true)} will be outstanding after this wait. Overdue debt damages credit and may enter collections.</p>`
}
function playAction(id,value){
 switch(id){
 case 'quick':enter(value==='bank'?'bank':'office',value);break
 case 'loanaccount':close();enter('bank','place');break
 case 'visit':walk(s,value,prefs.motion,enter);break
 case 'go':enter(value);break
 case 'catalog':close();enter('market','catalog');break
 case 'stall':visitStall(s,Number(value),prefs.motion,()=>{save();if(!modal.open)openStall(Number(value))});break
 case 'browse':openStall(Number(value));break
 case 'meet':marketId=Number(value);marketSupplier=0;returnToQuote=false;openVendor();break
 case 'switchvendor':marketSupplier=Number(value);openVendor();break
 case 'backvendor':marketId=offerId;marketSupplier=options.supplier||0;returnToQuote=true;openVendor();break
 case 'haggle':
   if(X.haggle(s,marketId,marketSupplier,value==='accept'?value:Number(value))){save();openVendor()}
   break
 case 'reviewquote':
   if(!returnToQuote){options={};size=1;pay=1;service=1}
   options.supplier=marketSupplier;offerId=marketId
   if(returnToQuote)proposal()
   else discover()
   break
 case 'reconnect':{
   if(!feed||s.docs!==5||s.deal)return
   const [kind,slot,choice]=value.split('-')
   close();enter('market')
   marketId=offerId=Number(slot);size=pay=service=1;returnToQuote=false
   marketSupplier=kind==='supplier'?Number(choice):0
   options={supplier:marketSupplier,buyer:kind==='buyer'?Number(choice):0}
   if(kind==='buyer')enquiry()
   else openVendor()
   break
 }
 case 'network':
   modalPage='network';show('Contact book',prospects.book(s));break
 case 'discover':discover();break
 case 'prospect':
   options.buyer=Number(value)
   if(!P.evidence(s,price()).found){P.action(s,price(),'find');save()}
   enquiry()
   break
 case 'research':{
   const d=value==='quote'?previewDeal:price()
   if(!P.action(s,d,value))break
   save()
   if(value==='quote'){
     proposal(true)
     modal.scrollTop=modal.scrollHeight
   }else if(P.checks.includes(value)){
     vet(true)
     modal.querySelector('.audit-action, [data-act=termsheet], [data-act=altsource]')?.scrollIntoView({block:'nearest'})
   }else enquiry()
   break
 }
 case 'vet':vet();break
 case 'altsource':
   options.supplier=1-(options.supplier||0)
   vet()
   break
 case 'termsheet':proposal();break
 case 'move':s.life.home=Number(value);save();render();toast('Rent updated for your next bill.');break
 case 'draw':{
   if(!C.transfer(s,Number($('draw').value)))return toast('Enter an amount up to '+money(B.drawable(s),true)+' with at most two decimal places.')
   save();render();toast('Money moved to your personal wallet.');break
 }
 case 'resumequote':{
   const q=s.financeQuote
   if(!feed||!q)return toast('Waiting for market prices…')
   options={...q.options};offerId=q.id;size=q.size;pay=q.pay;service=q.service
   enter('market');proposal()
   modal.querySelector('.modal-body').insertAdjacentHTML('afterbegin','<p class="gold">Your choices are restored at current prices. Review the totals before signing.</p>')
   break
 }
 case 'financequote':
   s.financeQuote={id:offerId,key:previewDeal.market.key,size,pay,service,options:{...options}}
   close();enter('bank','place')
   // Open the application with the current order selected as evidence.
 case 'applyloan':
   show('Loan application',lenders.application(s,modalPage==='credit'?review:s.financeQuote?{id:'saved',purpose:'stock'}:undefined))
   modalPage='loan'
   updateBudget()
   break
 case 'assess':{
   const amount=Number($('amount').value),purpose=$('purpose').value
   if(!purpose||!Number.isFinite(amount)||amount<=0||amount!==E.round(amount)){
     $('loan-error').textContent='Select a purpose and enter a positive amount with up to two decimal places.'
     return
   }
   const evidence=lenders.support(s,feed,purpose,$('support').value)
   review=B.review(s,amount,purpose,evidence)
   const key=$('support').value
   review.id=['active','saved'].includes(key)?key:key===''?null:Number(key)
   modalPage='credit'
   show('Credit decision',lenders.decision(s,review))
   break
 }
 case 'borrow':{
   if(!review)break
   const support=review.id==null?null:lenders.support(s,feed,review.purpose,String(review.id))
   if(review.apr!==B.creditTerms(s).apr||review.support?.budget!==support?.budget){
    review={...B.review(s,review.amount,review.purpose,support),id:review.id}
    show('Terms changed',`<p>Check the updated rate and budget before accepting.</p>`+lenders.decision(s,review))
    break
   }
   if(!review.issues.length&&C.borrow(s,review.amount,review.purpose,review.support)){
    review=null;save();close();render();toast('Loan deposited into the business account.')
   }else{close();render();toast('Please refresh your credit application.')}
   break
 }
 case 'repay':case 'partpay':{
   const amount=id==='repay'?null:Number($('payment').value)
   if(C.repay(s,amount)){save();render();toast(s.loan?'Payment applied.':'Loan paid in full.')}
   else toast('Check your payment. Available after shipment reserves · '+money(B.availableForDebt(s),true))
   break
 }
 case 'almanac':
   modalPage='clock'
   show('City clock',clockPanel(s,btn))
   break
 case 'waituntil':
   clockTarget=clockChoices(s)[Number(value)][1]
   show('Advance game time?',`<p>Wait until ${date(clockTarget,true)}. Rent and loan charges continue. Open contracts and approvals keep their deadlines.</p>
    ${debtWarning(clockTarget)}
    ${s.clock.mode==='training'?'<p class="small">Practice mode keeps moving. If this time passes, the next occurrence will be used.</p>':''}
    ${primary('waitconfirm:'+value,'Advance time')}${btn('almanac','Go back')}`)
   break
 case 'waitconfirm':
   if(value&&s.clock.mode==='training'&&clockTarget<=E.now(s)){
    const next=clockChoices(s)[Number(value)][1]
    if(debtWarning(next)&&!debtWarning(clockTarget))return playAction('waituntil',value)
    clockTarget=next
   }
   E.advanceTo(s,clockTarget);close();C.payLivingCosts(s);B.syncCredit(s)
   if(!checkReview()){save();render()}
   break
 case 'tab':tab=value;render();break
 case 'step':stepDialog(Number(value));break
 case 'incorrect':{
   const root=modal.open?modal:el
   root.querySelector('.explain').hidden=false
   root.querySelector('[data-act=incorrect]').classList.add('wrong')
   break
 }
 case 'ok':{
   const root=modal.open?modal:el
   root.querySelector('.explain').hidden=true
   const ans=root.querySelector('[data-act="ok:'+value+'"]')
   ans.classList.add('correct')
   ans.innerHTML=icon('check')+ans.innerHTML
   ans.disabled=true
   root.querySelector('[data-act=incorrect]').hidden=true
   root.querySelector('.file-action').hidden=false
   root.querySelector('.file-action button').focus({preventScroll:true})
   root.querySelector('.file-action').scrollIntoView({block:'nearest'})
   break
 }
 case 'file':{
   const err=$('filing-error')
   if($('proof').value!=='match'){
     err.textContent='Evidence mismatch. Attach the office or record shown on the application.'
     err.hidden=false
     $('proof').focus()
     return
   }
   if(!C.apply(s,$('company')?.value||'')){
     err.textContent='Enter a fictional business name of at least two characters before the legal suffix.'
     err.hidden=false
     return
   }
   tab=place==='hall'?'place':'work';save();close();render()
   toast('Submitted for review.')
   break
 }
 case 'filter':filter=value;render();break
 case 'box':options.box=Number(value);proposal(true);break
 case 'bid':if(X.negotiate(s,offerId,options.buyer||0,Number(value))){save();proposal(true)}break
 case 'service':service=Number(value);proposal(true);break
 case 'pay':pay=Number(value);proposal(true);break
 case 'size':size=Math.min(Number(value),E.level(s));proposal(true);break
 case 'sign':
   if(previewDeal.market.key!==listings()[offerId].key)return expireQuote()
   if(previewDeal.fxDate!==feed.fx.date||previewDeal.cross!==price().cross){
    proposal(true)
    modal.querySelector('.modal-body').insertAdjacentHTML('beforeend','<p class="gold" role="alert">Quote updated. Review the new total before signing.</p>')
    modal.scrollTop=modal.scrollHeight
    break
   }
   if(!P.canSign(s,previewDeal)){proposal(true);break}
   if(E.begin(s,previewDeal)){
     close();enter(destination(s))
   }
   break
 case 'skip':{
   const due=s.pending?.due??s.deal?.due
   const warning=debtWarning(due)
   if(warning){
     clockTarget=due
     show('Advance past payment?',warning+btn('loanaccount','Review loan at bank')+primary('waitconfirm','Advance anyway'))
     break
   }
   E.skip(s);C.payLivingCosts(s);B.syncCredit(s);if(!checkReview()){save();render()}break
 }
 case 'advance':case 'finish':case 'verify':
   if(s.deal.stage===0){
     if(id==='advance')return checkDocument()
     const parse=id=>Number($(id).value.trim().replaceAll(',',''))
     const d=s.deal
     const err=$('mismatch')
     if(parse('units')!==d.qty)err.textContent='The quantity must cover every lot. Match the total units to the signed order.'
     else if($('currency').value!==d.foreign)err.textContent='Use the signed invoice currency. The converted local amount is for your own books.'
     else if(parse('total')!==d.inv)err.textContent='Check the invoice amount against the signed order, including cents. Do not add bank fees.'
     else {close();E.advance(s,feed);enter(destination(s));break}
     err.hidden=false
     err.scrollIntoView({block:'nearest'})
     return
   }
   E.advance(s,feed);enter(destination(s));break
 case 'record':record(value);break
 case 'csv':csv();break
 case 'download':invoice();break
 }
}
function checkReview(){
 if(!s.pending)return false
 const destinationBefore=destination(s)
 if(!C.approve(s))return false
 const active=place===destinationBefore&&(tab==='work'||tab==='place'&&place==='hall')
 save()
 if(active&&!modal.open)enter(destination(s))
 else render()
 toast(s.docs===5?'Approved! Visit the market.':'Record approved · '+s.docs+' of 5')
 return true
}
setInterval(()=>{
 if(document.hidden)return
 rotateScenario()
 if(!s)return
 refreshTrades()
 updateWorld()
 if(B.syncCredit(s)){save();render();toast(B.stages[s.loan.level-1].label+' · Check the bank.')}
 if(C.payLivingCosts(s)){save();if(place==='home'&&!modal.open)render()}
 if($('payoff')&&s.loan)$('payoff').innerHTML=lenders.loanSummary(s)
 if(checkReview())return
 if($('today'))$('today').textContent=date(E.now(s))
 if($('review'))$('review').innerHTML=district.review(s)
 if($('objective'))$('objective').textContent=objective(s)
 if($('countdown')){
   if(E.now(s)>=s.deal.due){render();chime(true)}
   else $('countdown').innerHTML=meter(s.deal)
 }
},500)

setMotion()
render()
refresh()
setInterval(refresh,beta?30*60000:120000)
if(beta)document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRates()})

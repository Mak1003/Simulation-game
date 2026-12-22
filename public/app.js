import {countries,steps,sources} from './rules.js'
import {icon,ship,city,cash,pin,flag,person} from './art.js'
import * as E from './engine.js'
import {animate} from './scene.js'

const $=id=>document.getElementById(id)
const el=$('game'), modal=$('modal')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=(n,time=false)=>new Date(n).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',...(time?{hour:'2-digit',minute:'2-digit'}:{})})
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
 try{localStorage.setItem(savePrefix+key,JSON.stringify(data))}catch{toast('Storage unavailable. Progress will only last in this tab.')}
}
let prefs=read('settings',{sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,mode:'real'})
let s=read('career1',null), draft={country:'US',city:countries.US.cities[0],sex:'Male',name:'',role:'trader'}
let page=1, modalPage='',tab='work',filter='All',offerId=0,size=1,pay=1,service=1,previewDeal,reviewIndex,feed,disconnected=false
const player=()=>s||draft
const base=()=>countries[player().country]
const num=(x,digits=2)=>x.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})
const money=(x,exact=false,currency=base().money)=>x.toLocaleString(currency===base().money?base().locale:'en-US',{style:'currency',currency,currencyDisplay:'narrowSymbol',maximumFractionDigits:exact?2:0,minimumFractionDigits:exact?2:0})
const signed=x=>(x>0?'+':'')+money(x,true)
const save=()=>write('career1',s)
const external=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}<svg class="external" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M6 1h9v9h-2V5L4 14l-2-2 9-9H6z"/></svg></a>`
const btn=(action,caption,cls='secondary',attrs='')=>`<button class="${cls}" data-act="${action}" ${attrs}>${caption}</button>`
const arrow=icon('arrow')
const primary=(id,text,disabled=false)=>btn(id,text+' '+arrow,'primary',disabled?'disabled':'')
const row=(k,v,cls='')=>`<div class="between line ${cls}"><span>${k}</span><b>${v}</b></div>`
const statusBadge=(t,c='')=>`<span class="badge ${c}">${t}</span>`
function frame(t,cls=''){
 return `<section class="shell ${cls}"><div class="frame"><div class="rim"><div class="inside">${t}</div></div></div></section>`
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
 animate(prefs.motion)
}
function hud(){
 $('hud').innerHTML=`<div class="brand" role="img" aria-label="Tilt Otter"><img class="otter-mark" src="otter-pixel.svg" alt=""><span class="title">TILT <span>OTTER</span></span></div>
 <nav class="row controls">
 ${btn('guide',icon('book')+'<span>How to play</span>','hudbtn guide','aria-label="How to play"')}
 ${btn('sound',icon(prefs.sound?'speaker':'mute'),'hudbtn',`title="Turn sound ${prefs.sound?'off':'on'}" aria-label="Sound" aria-pressed="${prefs.sound}"`)}
 ${btn('settings',icon('settings'),'hudbtn','title="Settings" aria-label="Settings"')}</nav>`
 $('pin').innerHTML=`<div class="locator row">${pin}${esc(player().city)}</div>`
}
function select(id,label,value,pic,options){
 return `<label class="field"><span>${label}</span><div class="fieldbox">${pic}<b>${esc(options[value])}</b>${icon('down')}<select aria-label="${label}" id="${id}">${Object.entries(options).map(([k,v])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(v)}</option>`).join('')}</select></div></label>`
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
   <label class="field"><span>Character name</span><input class="entry" id="name" autocomplete="off" placeholder="Enter a name" maxlength="26" value="${esc(draft.name)}"></label>`
 }else{
  main=`<h1>Choose your career</h1>
  <div class="stack">${[['trader','Trader',ship,'Buy and sell goods, finance shipments and keep the profit.'],['agent','Sales agent',cash,'Connect buyers with sellers and earn commission on completed deals.']].map(([k,name,pic,t])=>btn('role:'+k,pic+`<div class="grow"><strong>${name}</strong><p>${t}</p></div>`+(draft.role===k?icon('check'):''),'choice role '+(draft.role===k?'active':''),`aria-pressed="${draft.role===k}"`)).join('')}</div>
  <div class="between speed"><span>${icon('clock')} Game clock</span>${btn('mode',prefs.mode==='real'?'Real time':'Practice','textbtn')}</div>`
 }
 return frame(`<div class="between steps"><div class="meta">Step ${page} of 3</div><div class="row segments">${[1,2,3].map(i=>`<i class="${i<=page?'done':''}"></i>`).join('')}</div></div>
 ${main}<div class="actions">${page===1?'':btn('back',icon('back'),'go-back','aria-label="Back"')}${primary('next',page===3?'Start career':'Continue',page===2&&!draft.name.trim())}</div>`,'intro')
}
function render(){
 hud()
 document.body.classList.toggle('playing',!!s)
 el.innerHTML=s?desk():intro()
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
 $('tape').innerHTML=btn('markets',icon('market')+'<span>Markets</span>','tapeBtn','aria-label="Markets"')+
 btn('markets',quotes?`<div class="strip" style="--duration:${feed.quotes.length*8}s">${quotes+quotes}</div>`:'View market data','ticker','aria-label="Open delayed market quotes"')+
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
 if(news)content=newsBox(E.newsImpact(feed),true)+feed.news.map(n=>`<article class="article"><div class="muted small">${esc(n.source)} · ${date(n.time*1000,true)}</div>${external(n.link,n.title)}</article>`).join('')||'No stories available.'
 else if(fx)content=`<p class="small">Units per US dollar at the ${external('https://frankfurter.dev/','Frankfurter')} daily reference rate on ${esc(feed.fx.date)}. Actual bank spreads are excluded.</p><div class="list">${Object.entries(feed.fx.rates).map(([k,v])=>row(k,num(v,5))).join('')}</div>`
 else content=`<p class="small">Delayed quotes from Yahoo Finance. Each row shows its provider time and change from the previous close. ${feed.quotes.length-1} indices and Brent oil are tracked.</p><div class="list">${feed.quotes.map(q=>`<div class="quote-row"><div>${external('https://finance.yahoo.com/quote/'+encodeURIComponent(q.symbol)+'/',q.name)}<div class="small muted">${date(q.time*1000,true)}</div></div><span class="mono">${num(q.value)}</span>${delta(q.change)}</div>`).join('')}</div>`
 show('Market watch',`<nav class="tabs">${tabs}</nav><div class="small muted">${disconnected||!feed.feeds?.[news?'news':fx?'fx':'quotes']||Date.now()-feed.updated*1000>3600000?'Saved snapshot':'Feeds checked'} · ${date(feed.updated*1000,true)} · May be delayed</div>`+content,true)
}
async function refresh(){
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
     if(s && s.docs===5 && tab==='work' && !s.deal && !modal.open)render()
   }
 }catch{
   disconnected=true
   if(!feed){feed=await (await fetch('snapshot.json')).json();ticker()}
 }
}
function guide(){
 modalPage='guide'
 show('How to play',`
 <div class="guide-intro"><img src="otter.svg" alt="Tilt Otter tips teal sunglasses and carries a tiny orange shipping container"><div><h3>Tilt Otter</h3><div class="small">An International Trade Simulator</div><p>Learn the trade. Build your empire.</p></div></div>
 <p>Grow a trading business using virtual money. Your port, customers and contracts are fictional. Use an invented name. Nothing here files a real form or moves money.</p>
 <div class="note"><h3>1. Set up your business</h3><p>Choose a country, home port and character. Traders own goods. Sales agents introduce customers and earn a fee. Complete five guided steps before taking orders.</p></div>
 <div class="note"><h3>2. Price a deal</h3><p>Compare costs, shipment terms and the date you get paid. An import buys from an overseas supplier for a local customer. An export sources goods locally for a foreign buyer.</p></div>
 <div class="note"><h3>3. Move the goods</h3><p>Check classification, prepare documents, arrange carriage, clear customs and reconcile payment. Close each file to unlock larger orders and better commission rates.</p></div>
 <h3>Time and progress</h3><p>Real time continues while you’re away. In practice mode a day lasts 5 seconds. You can change the clock in Settings or skip a waiting period. Decisions and filings take place when you act. Your career saves in this browser.</p>
 <h3>Real data and game estimates</h3><p>Exchange rates affect settlement. Shipping headlines and Brent price moves affect new freight quotes. Market data can be delayed or cached. Prices, transit days, duty rates, losses and tax estimates are illustrative.</p>
 <p class="small muted">This scenario assumes ordinary commercial goods, registered businesses and a broker. Product, origin, tax, sanctions and licensing checks vary. Use the official links to verify actual requirements.</p>
 <div class="links">${external(sources.docs,'Trade documents')}${external(sources.terms,'Incoterms® rules')}${external(sources.pay,'Payment methods')}</div>`,true)
}
function settings(){
 modalPage='settings'
 const toggle=(label,id,on)=>`<div class="between"><strong>${label}</strong>${btn(id,on?'On':'Off','tab '+(on?'active':''),`aria-pressed="${on}"`)}</div>`
 show('Settings',toggle('Sound effects','sound',prefs.sound)+toggle('Animations & ticker','motion',prefs.motion)+`
 <div class="between"><strong>Game clock</strong>${btn('mode',prefs.mode==='real'?'Real time':'Practice','tab active')}</div>
 <p class="small muted">Real time uses your device clock. In practice mode one day takes five seconds. Switching keeps elapsed progress.</p>
 ${s?`<p class="small">Your single career is saved automatically in this browser.</p>${btn('reset','Start a new career','secondary negative')}`:''}`)
}
function commonAction(id,value){
 switch(id){
 case 'sound':prefs.sound=!prefs.sound;write('settings',prefs);hud();if(modalPage==='settings')settings();else $('hud').querySelector('[data-act=sound]').focus({preventScroll:true});break
 case 'motion':prefs.motion=!prefs.motion;setMotion();write('settings',prefs);settings();break
 case 'settings':settings();break
 case 'mode':prefs.mode=prefs.mode==='real'?'training':'real';if(s){E.setSpeed(s,prefs.mode);save()}write('settings',prefs);render();if(modalPage==='settings')settings();else toast(prefs.mode==='real'?'Real time · 1 day takes 24 hours':'Practice · 1 day takes 5 seconds');break
 case 'reset':show('Start over?',`<p>This will erase ${esc(s.name)}’s career, including all shipments and earnings in this browser.</p>${btn('settings','Keep playing')}${btn('erase','Erase career','secondary negative')}`);break
 case 'erase':s=null;save();tab='work';page=1;draft={...draft,name:''};close();render();break
 case 'guide':guide();break
 case 'capital':show('Starting capital',`<p>You start with ${money(base().initial)} ${base().money} in virtual funds. The amount is fixed for each country.</p><p>Traders use it to pay suppliers and freight. Agents earn a commission without buying cargo. No real payment is required.</p>${btn('close','Got it','primary')}`);break
 case 'markets':case 'news':case 'rates':if(feed)markets(id);else toast('Loading market data…');break
 case 'close':close();break
 case 'next':
  if(page===2&&!draft.name.trim())return
  if(page<3)page++
  else {draft.name=draft.name.trim();s=E.newGame(draft,prefs.mode);save()}
  render()
  if(page===2)$('name').focus({preventScroll:true})
  break
 case 'back':page--;render();break
 case 'sex':draft.sex=value;render();break
 case 'role':draft.role=value;render();break
 default:if(s)playAction(id,value)
 }
}
document.addEventListener('change',e=>{
 if(e.target.id==='country'){
  draft.country=e.target.value;draft.city=base().cities[0];render()
  $('country').focus({preventScroll:true})
 }else if(e.target.id==='city'){draft.city=e.target.value;render();$('city').focus({preventScroll:true})}
})
document.addEventListener('input',e=>{
 if(e.target.id==='name'){draft.name=e.target.value;document.querySelector('[data-act=next]').disabled=!draft.name.trim()}
 if(e.target.id==='company')modal.querySelector('[data-act=file]').disabled=!e.target.value.trim()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Enter' && e.target.id==='name')document.querySelector('[data-act=next]').click()
 if(e.key==='Enter' && e.target.id==='company')modal.querySelector('[data-act=file]').click()
})
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-act]')
 if(!button||button.disabled)return
 const [id,value]=button.dataset.act.split(':')
 commonAction(id,value)
 chime(['file','next','sign','finish'].includes(id))
})



function desk(){
 const ready=s.docs===5
 const name=s.company||s.name
 const stats=`<div class="profile row">${person(s.sex==='Female')}
  <div class="grow"><h3>${esc(name)}</h3><p class="small">${s.role==='agent'?'Sales agent':'Trader'} · Level ${E.level(s)}</p></div>
  <div style="text-align:right"><div class="meta muted">Cash · ${base().money}</div><div class="balance">${money(s.cash)}</div></div></div>`
 const tabs=[['work',ready?(s.deal?'Shipment':'Trade board'):'Setup'],['docs','Files'],['bank','Ledger']]
 const nav=`<nav class="tabs">${tabs.map(([k,t])=>btn('tab:'+k,t,'tab '+(k===tab?'active':''))).join('')}</nav>`
 let body=tab==='docs'?files():tab==='bank'?bank():!ready?setup():!feed?'<p>Loading market data…</p>':s.deal?activeDeal():orders()
 return frame(stats+nav+'<div class="stack">'+body+`<div class="between footnote small muted">${btn('mode',icon('clock')+(s.clock.mode==='real'?'Real time':'Practice'),'textbtn')}<span id="today">${date(E.now(s))}</span></div></div>`,'desk')
}
function setup(){
 return `<div class="between"><h2>Business setup</h2><span class="meta gold">${s.docs} / 5</span></div>
 <p class="small row">${flag(s.country)} ${esc(s.city)}, ${base().label}</p>
 ${steps(s).map((step,i)=>btn('step:'+i,`<span class="num">${i<s.docs?icon('check'):i+1}</span><span class="grow">${step.name}</span>`+icon(i>s.docs?'lock':i<s.docs?'document':'chevron'),'tile '+(s.docs===i?'current':i<s.docs?'complete':''),i>s.docs?'disabled':'')).join('')}
 ${primary('step:'+s.docs,s.docs?'Continue setup':'Prepare documents')}`
}
function quiz(ask,correct,wrong,key,act,hint){
 const answers=[btn('ok:'+act,correct,'secondary answer'),btn('incorrect',wrong,'secondary answer')]
 if(key%2===0)answers.reverse()
 return `<strong>${ask}</strong><div class="stack quiz">${answers.join('')}<div class="explain" role="status" hidden>${hint}</div></div>`
}
function stepDialog(i){
 if(i>s.docs)return
 const c=base(),r=steps(s)[i]
 const filed=i<s.docs
 modalPage='filing'
 let body=`<div class="row small">${flag(s.country)} ${c.label} · ${filed?'On file':'Practice application'}</div>
 <p>${r.body}</p><div class="small">${external(r.link,r.source)}</div>`
 if(filed){
  body+=`<div class="list">${row('Status','On file','mint')}${row('Founder',esc(s.name))}${i===0?row('Office',esc(s.city)):row('Company',esc(s.company))}${row('Game record','SIM-'+s.country+'-00'+(i+1))}</div>`
 }else if(r.company){
   body+=`<label class="field company"><span>Company name</span><input class="entry" autocomplete="off" id="company" placeholder="e.g. Horizon Trade" maxlength="34"></label>
    <div class="muted small">We’ll add “${esc(c.suffix)}” for your company. Use a fictional business name.</div>${primary('file','Register company',true)}`
 }else{
  body+=quiz(r.ask,r.good,r.bad,i+s.country.charCodeAt(0),'file','Check the guidance above and try again.')+`<div class="file-action" hidden>${primary('file',i===4?(s.role==='agent'?'Sign agreement':'Complete setup'):'File document')}</div>`
 }
 body+='<div class="small muted">Training only · No real submission or official fee</div>'
 show(r.name,body)
}
function bank(){
 let result=s.history.reduce((v,d)=>v+d.net,0)+(s.deal?.net||0)
 return `<div class="between"><h2>Cash ledger</h2>${statusBadge(base().money)}</div><div class="list">
 ${row('Opening capital',money(base().initial,true))}${row('Realized earnings',signed(result),result>=0?'mint':'negative')}${row('Available cash',money(s.cash,true),'total mint')}</div>
 <div class="between"><h3>Transactions</h3>${btn('csv','Export CSV','textbtn small')}</div>
 ${s.ledger.map(t=>`<div class="between line"><div>${esc(t.what)}<div class="muted small">#${t.n} · ${date(t.date)}</div></div><b class="${t.amount<0?'negative':'mint'}">${signed(t.amount)}</b></div>`).join('')}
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
 return `<h2>Business files</h2><div class="note"><h3>${esc(s.name)}</h3><p class="small">${esc(s.city)} · ${base().label} · ${s.role==='trader'?'Trading company':'Sales agency'}</p></div>
 ${s.docs?steps(s).slice(0,s.docs).map((r,i)=>btn('step:'+i,icon('document')+'<span class="grow">'+r.name+'</span>'+icon('chevron'),'tile complete')).join(''):'<p>Your documents appear here as you complete setup.</p>'}
 <h3>Shipment archive</h3>
 ${s.deal?btn('record:active','Current · '+s.deal.product+icon('chevron'),'tile current'):''}
 ${s.history.map((d,i)=>btn('record:'+i,`<span class="grow">#${d.number} · ${d.product}</span><span class="${d.net>=0?'mint':'negative'}">${signed(d.net)}</span>`+icon('chevron'),'tile')).join('')}
 ${s.deal||s.history.length?'':'<p class="small">Accepted contracts and completed shipments will be saved here.</p>'}`
}
function orders(){
 const lvl=E.level(s)
 return `<div class="between"><h2>Trade board</h2>${btn('news',icon('news')+' Freight news','textbtn small')}</div>
 <p class="small">${s.role==='agent'?'Estimated fees for connecting a buyer and seller.':'Estimated profit after costs.'} Quotes use one lot and a sight letter of credit.</p>
 <nav class="switcher">${['All','Import','Export'].map(k=>btn('filter:'+k,k,'tab '+(filter===k?'active':''))).join('')}</nav>
 ${E.products.map((_,i)=>{
   const d=E.offer(s,feed,i)
   if(filter!=='All'&&d.way!==filter)return ''
   return btn('offer:'+i,`<div class="row">${statusBadge(d.way,d.way.toLowerCase())}<h3>${d.product}</h3><span class="${d.profit>=0?'mint':'negative'}">${signed(d.profit)}</span></div>
    <div class="between"><p>${d.importDeal?'From':'To'} ${d.port} · ${d.days} days</p>${icon('chevron')}</div>`,'tile order')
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
 `${buyer} pay${buyer==='You'?'':'s'} ${seller} 30 days after delivery. The invoice includes a 5.5% premium.${d.risk?' This game models a '+d.risk+'% chance of collecting only 80% of the invoice.':' Payment remains exposed to currency changes.'}`][pay]
}
function proposal(keep=false){
 const st=keep?modal.scrollTop:0
 modalPage='proposal'
 const d=previewDeal=E.offer(s,feed,offerId,size,pay,service)
 const level=E.level(s)
 show(d.product,`
  <div class="row">${statusBadge(d.way,d.way.toLowerCase())}<strong>${d.partner}</strong></div>
  <div class="note"><h3>${d.from} → ${d.to}</h3><p>${num(d.qty,0)} units · ${d.days} days at sea</p><p class="small">${d.incoterm} · Incoterms® 2020</p></div>
  <div class="between"><strong>Order size</strong><span class="muted small">Level ${level} · up to ${level}×</span></div>
  <nav class="switcher">${Array.from({length:5},(_,i)=>btn('size:'+(i+1),(i+1)+'×','tab '+(size===i+1?'active':''),i>=level?'disabled':'')).join('')}</nav>
  <strong>Payment terms</strong>
  <nav class="tabs">${E.terms.map((t,i)=>btn('pay:'+i,t.short,'tab '+(pay===i?'active':''))).join('')}</nav>
  <div class="note"><h3>${d.term.name}</h3><p class="small">${termInfo(d)}</p></div>
  ${d.agent?`<p class="small">As the seller’s agent, earn ${num(d.commission*100)}% of cross-border collections less freight, after delivery and payment. The trading parties pay all costs.</p>`:''}
  <strong>Ocean service</strong>
  <nav class="tabs">${E.shippingOptions.map((t,i)=>btn('service:'+i,t.name,'tab '+(service===i?'active':''))).join('')}</nav>
  <p class="small">${d.sailing.info} <b class="gold">${d.days} days · ${money(d.freight,true)}</b></p>
  ${amounts(d)}
  <p class="small muted">Reference rate on ${d.fxDate}. Foreign invoices use the available rate when paid. Local prices and freight lock at signing. Costs, duty and taxes are estimates. Recoverable taxes are not refunded in this exercise.</p>
  <details><summary>What set the freight quote?</summary>${newsBox(d.impact,true)}<p>Brent daily move × 0.3 adds ${num(d.fuelPct*100)}% to base freight, capped at ±4%. All effects are simulated.</p></details>
  ${d.required>s.cash?'<p class="negative">Insufficient working capital. Try a smaller order or another payment option.</p>':''}
  ${primary('sign',d.agent?'Accept mandate':'Sign contract',d.required>s.cash)}`,true)
 modal.scrollTop=st
}

function cargoSteps(d){
 const c=base(),imp=d.importDeal
 return [
 {title:'Prepare the shipment',body:`${d.spec} Each lot contains ${num(d.qty/d.size,0)} units. The product file suggests HS ${d.code}. Check the national tariff extension, origin, end use, restricted parties and licences before shipping.`,
 ask:'Which six-digit HS code matches the product file?',good:d.code+' · '+d.product,bad:E.products[(d.id+2)%6][4]+' · '+E.products[(d.id+2)%6][0],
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
 (d.term.id==='credit'?'The 30-day payment period has elapsed. Match the bank credit to the invoice and check for any shortfall.':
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
 let total=(d.stage===2?d.days:30)*E.day
 let remaining=Math.max(0,d.due-elapsed)
 let pct=Math.max(0,100*(1-remaining/total))
 let seconds=Math.ceil(remaining/E.day*E.speed[s.clock.mode]/1000)
 let label=seconds>=86400?Math.floor(seconds/86400)+'d ':''
 label+=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,'0')).join(':')
 return `<div class="between"><strong>${d.stage===2?'At sea':'Waiting for payment'}</strong><span class="mono gold">${label}</span></div>
 <div class="progress"><div style="width:${pct}%"></div></div>
 <p class="small">${d.stage===2?'Arrival':'Due'} · ${date(d.due,true)} (game time)</p>`
}
function activeDeal(){
 const d=s.deal
 const header=`<div class="between"><div class="meta gold">Shipment #${d.number} · ${d.way}</div>${btn('record:active',icon('document')+' View file','textbtn small')}</div>
  <h2>${d.product}</h2><p class="small">${d.from} → ${d.to} · ${d.term.short}</p>`
 if(d.stage===4){
   const next=E.level({...s,history:[d,...s.history]})
   return header+`<div class="note settlement">
    ${d.net>0&&!d.loss?'<img src="otter.svg" alt="">':''}
    <h3>Trade complete!</h3>
    <p>${d.agent?'Commission earned':'Realized profit'} <strong class="${d.net>=0?'mint':'negative'}">${signed(d.net)}</strong></p>
    ${d.loss?'<p class="negative">The buyer only paid 80%. The remaining amount was written off in this credit-risk scenario.</p>':''}
    <p class="small">Expected ${signed(d.profit)} · Difference ${signed(E.round(d.net-d.profit))}</p></div>
    <div class="list">${row('Starting balance',money(d.opening,true))}${row('Cash after trade',money(s.cash,true),'mint')}${row('Actual settlement rate',num(d.paidRate,4))}</div>
    ${next>E.level(s)?`<p class="gold">${icon('star')} Level ${next} reached! ${next}× orders unlocked${d.agent?' with higher commission rates':''}.</p>`:''}
    ${primary('finish','Close file & find next deal')}`
 }
 if(d.due>E.now(s)){
  return header+`<div class="meter"><div id="countdown">${meter(d)}</div>${btn('skip',d.stage===2?'Skip to arrival':'Skip to due date')}</div>
   <div class="note"><h3>${d.stage===2?'Shipment in transit':'Trade credit'}</h3><p>${d.stage===2?'The carrier has issued the on-board bill of lading. '+(d.term.id==='lc'?'The documents matched the letter of credit and the bank has paid.':'Use the shipment file to check the cargo documents.'):'Payment is due 30 days after delivery. The final conversion uses the available rate at reconciliation.'}</p></div>
   <p class="small">The clock runs while you’re away. Skipping moves your game clock forward. Market feeds always use real dates.</p>`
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
 ${row('HS reference',d.code)}${row('Order',num(d.qty,0)+' units')}${row('Term',d.incoterm)}${row('Payment',d.term.name)}${row('Ocean service',d.sailing.name+' · '+d.days+' days')}
 ${row('Signed',date(d.start))}${d.depart?row('Departed',date(d.depart)):''}
 ${d.paid?row('Invoice settled',money(d.received,true)):''}
 ${d.end?row(d.agent?'Commission':'Net result',signed(d.net),d.net<0?'negative':'mint'):''}
 </div>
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
function playAction(id,value){
 switch(id){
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
   if(s.docs===1){
     const input=$('company').value.trim()
     if(!input)return
     s.company=input.toLowerCase().endsWith(' '+base().suffix.toLowerCase())?input:input+' '+base().suffix
   }
   const label=steps(s)[s.docs].name
   s.docs++
   save();close();render()
   toast(s.docs===5?'Setup complete! Your trade board is open.':label+' saved')
   break
 }
 case 'filter':filter=value;render();break
 case 'offer':offerId=Number(value);size=1;pay=1;service=1;proposal();break
 case 'service':service=Number(value);proposal(true);break
 case 'pay':pay=Number(value);proposal(true);break
 case 'size':size=Math.min(Number(value),E.level(s));proposal(true);break
 case 'sign':
   if(E.begin(s,previewDeal)){
     save();close();render();toDesk()
   }
   break
 case 'skip':E.skip(s);save();render();break
 case 'advance':case 'finish':case 'verify':
   if(s.deal.stage===0){
     if(id==='advance')return checkDocument()
     const parse=id=>Number($(id).value.trim().replaceAll(',',''))
     const d=s.deal
     const err=$('mismatch')
     if(parse('units')!==d.qty)err.textContent='The quantity must cover every lot. Match the total units to the signed order.'
     else if($('currency').value!==d.foreign)err.textContent='Use the signed invoice currency. The converted local amount is for your own books.'
     else if(parse('total')!==d.inv)err.textContent='Check the invoice amount against the signed order, including cents. Do not add bank fees.'
     else {close();E.advance(s,feed);save();render();toDesk();break}
     err.hidden=false
     err.scrollIntoView({block:'nearest'})
     return
   }
   E.advance(s,feed);save();render();toDesk();break
 case 'record':record(value);break
 case 'csv':csv();break
 case 'download':invoice();break
 }
}
function toDesk(){
 const y=el.querySelector('.desk').getBoundingClientRect().top
 if(y<0)window.scrollBy(0,y-16)
}
setInterval(()=>{
 if(!s||document.hidden)return
 if($('today'))$('today').textContent=date(E.now(s))
 if($('countdown')){
   if(E.now(s)>=s.deal.due){render();chime(true)}
   else $('countdown').innerHTML=meter(s.deal)
 }
},500)

setMotion()
render()
refresh().then(()=>{if(s?.deal && tab==='work')render()})
setInterval(refresh,120000)

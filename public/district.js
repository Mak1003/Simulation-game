import {steps,countries} from './rules.js'
import {icon,person,flag,ship} from './art.js'
import {places,mapMarkup} from './city.js'
import * as E from './engine.js'
import * as C from './career.js'
import * as X from './exchange.js'
import {openListings} from './listings.js'

export function destination(s){
 if(s.docs<5)return ['hall','hall','hall','bank',s.role==='agent'?'office':'port'][s.docs]
 return s.deal?['warehouse','port','port','bank','office'][s.deal.stage]:'market'
}
export const isWaiting=s=>!!s.pending||s.deal?.due>E.now(s)
export function objective(s){
 if(s.pending)return 'Track application'
 if(s.docs<5)return steps(s)[s.docs].name
 if(!s.deal)return 'Find a trade'
 if(isWaiting(s))return ['','Check production','Track shipment','Check payment'][s.deal.stage]
 return ['Check the invoice','Dispatch cargo','Clear customs','Settle payment','Close shipment'][s.deal.stage]
}
export function districtUI({btn,row,primary,esc,money,date,num}){
 const go=(place,label)=>btn('go:'+place,label+' '+icon('arrow'),'secondary')
 function map(s){
  const target=destination(s)
  return `${mapMarkup(s,target)}
   <div class="command">
    ${s.loan?btn('loanaccount','<span id="bank-notice"></span>','bank-notice'):''}
    ${btn('visit:home',person(s.sex==='Female')+`<div class="who"><h3>${esc(s.name)}</h3><span>${s.role==='agent'?'Agent':'Trader'} · Lv. ${E.level(s)}</span>
    <span class="gold">${icon('star')} ${s.life.reputation} rep</span></div>`,'identity')}
    ${btn('visit:'+target,`<img src="otter-pixel.svg" alt=""><div class="grow"><div class="meta">Next · ${places[target][0]}</div><strong id="objective">${objective(s)}</strong></div>`+icon('arrow'),'objective')}
    ${btn('visit:bank',`<div><span class="meta">Cash · ${countries[s.country].money}</span><strong class="mint">${money(s.cash)}</strong></div>`,'funds')}
    ${btn('almanac',`<div><div class="local-time"></div><b id="today">${date(E.now(s))}</b></div>`,'time','title="City clock · change speed or wait"')}
    <div class="shortcuts">${btn("quick:docs",icon("document")+"Files","secondary")}${btn("quick:bank",icon("book")+"Ledger","secondary")}${btn("news",icon("news")+"News","secondary")}</div>
   </div>`
 }
 function home(s){
  const life=s.life,bill=C.household(s)
  return `<div class="between"><h2>Home</h2>${flag(s.country)} ${esc(s.city)}</div>
    <div class="row">${person(s.sex==='Female')}<div class="grow"><h3>${esc(s.name)}</h3><p class="gold">${icon('star')} Reputation ${life.reputation} / 100</p></div></div>
    <p class="small">Closing deals builds trust. Buyers consider your reputation when you negotiate, and lenders review your company’s reputation separately from your credit score.</p>
    <div class="list">${row('Personal wallet',money(life.wallet,true),life.wallet<0?'negative':'mint')}
    ${row('Rent',money(bill.rent))}${row('Living expenses',money(bill.living))}
    ${row('Next bill · '+date(C.nextRent(s)),money(bill.total),'total')}</div>
    <p class="small">Rent and living costs come from your personal savings every 30 game days, including time away. A negative wallet means unpaid bills.</p>
    <h3>Choose your home</h3>
    ${C.homes.map((label,i)=>btn('move:'+i,`<span class="grow">${label}</span>${money(C.household(s,i).rent)} ${icon(i===life.home?'check':'chevron')}`,'tile '+(i===life.home?'current':''),`aria-pressed="${i===life.home}"`)).join('')}
    <p class="small muted">New rent starts with your next bill. Living costs to date total ${money(life.spent,true)}.</p>
    ${go('bank','Visit the bank')}`
 }
 function warehouse(s){
  return `<h2>Consolidation depot</h2>
   <p>Compare packing space and weight per lot. After signing, verify the packing list and commercial invoice here.</p>
   <div class="list">${openListings(s).map(item=>row(item.product,item.cube+' m³ · '+num(item.kg,0)+' kg')).join('')||'No open offers until the next market refresh.'}</div>
   <h3>Loading limits</h3>${limits()}${go('market','Source a shipment')}`
 }
 function limits(){
  return `<p class="small">Share space (LCL) for small lots or book a full container (FCL). The number of boxes depends on volume and payload. These are planning estimates.</p>
   <div class="list">${X.containers.slice(1).map(c=>row(c.name,c.cube+' m³ · '+num(c.kg,0)+' kg')).join('')}</div>`
 }
 function port(s){
   return `<div class="between"><h2>Freight terminal</h2>${ship}</div><p>Choose a forwarder and container when you price an order. Dispatch and customs clearance happen here.</p>
   ${X.forwarders.map((name,i)=>`<div class="note"><h3>${name}</h3><p class="small">${E.shippingOptions[i].info}</p></div>`).join('')}
   ${go('market','Compare freight quotes')}`
 }
 function pending(s){
  const a=s.pending
  return `<div class="meter"><h3>${esc(a.title)}</h3><p class="small">Application submitted · ${date(a.submitted,true)}</p>
    <div id="review">${review(s)}</div>${btn('skip','Skip to decision')}</div>
    <p class="small muted">Review times are simulated. You can explore the city while you wait.</p>`
 }
 function review(s){
   const {due,submitted}=s.pending
   const pct=Math.min(100,Math.max(0,100*(E.now(s)-submitted)/(due-submitted)))
   return `<div class="progress"><div style="width:${pct}%"></div></div>
    <p class="gold small">Under review until ${date(due,true)}</p>`
 }
 function booking(d){
   if(!d.cargo)return ''
   return `<div class="note"><div class="between"><h3>${d.forwarder}</h3>${ship}</div>
    <p class="small">${d.cargo.description} · ${d.cargo.cube} m³ · ${num(d.cargo.kg,0)} kg</p>
    <p class="mono small gold">SIM-BL-${String(d.number).padStart(5,'0')} · ${d.stage<2?'Planned':d.stage===2?'Dispatched':'Delivered'}</p>
    ${d.delivered?`<p class="small">Delivered ${date(d.delivered,true)}</p>`:''}
    <div class="milestones">${['Invoice','Dispatch','Customs','Payment'].map((step,i)=>`<span class="${i<d.stage?'done':i===d.stage?'current':''}">${step}</span>`).join('')}</div></div>`
 }
 return {map,home,warehouse,port,limits,pending,review,booking}
}

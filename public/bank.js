import * as B from './credit.js'
import {cash,icon} from './art.js'
import {countries} from './rules.js'
import {offer,now,round} from './engine.js'
import {listings,openListings} from './listings.js'

export function bankUI({btn,primary,esc,date,money,num,row}){
 function score(s){
  const c=B.profile(s)
  return `<div class="scorebox">
   <div class="between"><span>${s.country==='IN'?'CIBIL-style score':'Founder credit score'}</span><strong class="${c.score<600?'negative':'mint'}">${c.score} <small>/ 900</small></strong></div>
   <div class="scoretrack"><i style="left:${(c.score-300)/6}%"></i></div>
   <p class="small">${c.repaid} loans repaid · ${c.late} late · ${c.defaults} defaults</p>
   <p class="small muted">Fictional score from game history only. No credit bureau is contacted.</p>
   ${c.blockedUntil>now(s)?`<p class="negative">Credit frozen until ${date(c.blockedUntil)}.</p>`:''}
   ${c.events.length?`<details><summary>Credit history</summary>${c.events.map(e=>row(e.label+' · '+date(e.date),(e.delta>0?'+':'')+e.delta,e.delta<0?'negative':'mint')).join('')}</details>`:''}</div>`
 }
 function loanSummary(s){
  const l=s.loan,d=B.payoff(s)
  return `<div class="between"><h3>${B.purposes[l.purpose]}</h3><b class="${d.late?'negative':'mint'}">${d.late?(d.days||'&lt;1')+'d overdue':'Current'}</b></div>
   ${l.support?`<p class="small">${esc(l.support.name)}</p>`:''}
   ${row('Principal outstanding',money(l.amount,true))}
   ${row('Interest · '+num(l.apr*100+(d.late?6:0),1)+'% '+(d.late?'overdue':'annual'),money(d.interest,true))}
   ${d.fee?row('Late fee',money(d.fee,true),'negative'):''}
   ${row('Due '+date(l.due,true),money(d.total,true),d.late?'negative':'gold')}
   ${row('Total paid',money(l.paid,true))}
   ${l.level?`<p class="negative small">${B.stages[l.level-1].label} · ${B.stages[l.level-1].info}</p>`:''}`
 }
 function consequences(){
   return `<details><summary>What happens if I miss payment?</summary><p>After maturity the annual rate rises by six percentage points on outstanding principal. The game checks arrears even while you are away.</p>${B.stages.map(step=>`<p><b>${step.days?'After '+step.days+' days':'At the deadline'} · −${step.score} credit · −${step.rep} reputation</b><br>${step.info}</p>`).join('')}
    <p>Recovery cases at 60 days have a 30-day freeze after payoff. A default at 90 days extends this to 90 days. Rebuild credit by completing profitable shipments without a write-off after clearing debt.</p></details>`
 }
 function finance(s){
  const l=s.loan,t=B.creditTerms(s)
  const open=s.docs>=4
  return `<div class="between"><h2>Business bank</h2>${cash}</div>
   ${l?`<div id="payoff" class="list">${loanSummary(s)}</div>
    <div class="repayment"><label>Partial payment<input id="payment" type="number" class="entry" min="0.01" step="0.01" inputmode="decimal" placeholder="0.00"></label>${btn('partpay','Pay amount')}</div>
    ${primary('repay','Repay in full')}
    <p class="small muted">Payments cover fees first, then interest and principal. ${s.deal&&s.deal.stage<4?'Cash committed to this shipment is reserved.':''}</p>`:''}
   ${score(s)}
   ${s.financeQuote?btn('resumequote',icon('back')+' Return to '+listings()[s.financeQuote.id].product+' quote'):''}
   ${!open?'<p>Confirm your company and open the business account to apply.</p>':!l?`<div class="list">${row('Indicative limit',money(t.limit))}${row('Base annual rate',num(t.apr*100,1)+'%')}${row('Term','60 days')}</div>${primary('applyloan','Apply for a loan')}`:''}
   ${consequences()}
   <div class="list">${row('Company cash',money(s.cash,true),'mint')}${row('Personal wallet',money(s.life.wallet,true))}</div>
   <h3>Owner withdrawal</h3>
   ${!open?'<p>Open a business account first.</p>':l?.level?'<p class="negative">Withdrawals frozen while payments are overdue.</p>':s.deal?'<p>Close your shipment file to enable withdrawals.</p>':`${l?row('Available after reserving principal',money(B.drawable(s),true)):''}
    <label class="invoice-line">Amount (${countries[s.country].money})<input class="entry" id="draw" type="number" min="0.01" max="${B.drawable(s)}" step="0.01" placeholder="0.00" inputmode="decimal"></label>${btn('draw','Transfer to wallet')}`}
   ${btn('tab:bank','See cash ledger','textbtn')}`
 }
 function application(s,prefill={}){
  return `<p>Apply against your simulated business records. The bank checks the founder’s history, registration, cash flow and the amount needed.</p>
   <div class="list">${row('Founder',esc(s.name))}${row('Business',esc(s.company))}${row('Activity',s.role==='agent'?'Sales agency':'Trading company')}</div>
   <label>Purpose<select class="entry" id="purpose">
    <option value="">Choose a purpose</option>${Object.entries(B.purposes).map(([k,t])=>`<option value="${k}" ${k===prefill.purpose?'selected':''}>${t}</option>`).join('')}</select></label>
   <label id="proof-order" hidden>Supporting quote<select class="entry" id="support"><option value="">Select supporting record</option>
    ${s.financeQuote?'<option value="saved" '+(prefill.id==='saved'?'selected':'')+'>Market quote · '+listings()[s.financeQuote.id].product+' × '+s.financeQuote.size+'</option>':''}
    ${s.deal&&s.deal.stage<4?'<option value="active" '+(prefill.id==='active'?'selected':'')+'>Current contract · '+s.deal.product+'</option>':''}
    ${openListings(s).map(({product,way,id})=>`<option value="${id}" ${id===prefill.id?'selected':''}>${way} · ${product} · 1 lot</option>`).join('')}</select></label>
   <div class="note small" id="budget"></div>
   <label>Requested amount (${countries[s.country].money})<input class="entry" type="number" id="amount" inputmode="decimal" min="0.01" step="0.01" placeholder="0.00" value="${prefill.amount||''}"></label>
   <div role="alert" class="negative small" id="loan-error"></div>${primary('assess','Submit for credit review')}`
 }
 function support(s,feed,purpose,key){
  if(!['stock','freight'].includes(purpose)||!key)return null
  const q=s.financeQuote
  if(key==='saved'&&(!q||q.key!==listings()[q.id]?.key))return null
  const d=key==='active'?s.deal:key==='saved'?feed&&q&&offer(s,feed,q.id,q.size,q.pay,q.service,q.options):feed&&offer(s,feed,Number(key))
  if(!d)return null
  const detail=key==='active'?'contract #'+d.number:key==='saved'?d.quote.sellerName+' × '+d.size:'one-lot estimate'
  return {name:d.product+' · '+detail,budget:B.outstanding(d)[purpose],listingKey:key==='active'?null:d.market.key}
 }
 function decision(s,r){
  const approved=!r.issues.length,interest=round(r.amount*r.apr*60/365)
  return `<div class="note"><h3 class="${approved?'mint':'negative'}">${approved?'Approved · Review before accepting':'Application declined'}</h3>
   ${r.issues.map(t=>`<p>${t}</p>`).join('')}</div>
   <div class="list">${row('Purpose',B.purposes[r.purpose])}
   ${r.support?row('Evidence',esc(r.support.name)):''}
   ${row('Requested',money(r.amount,true))}${row('Purpose limit',money(r.cap,true))}
   ${row('Registration & bank',r.verified?'Verified':'Incomplete')}${row('Founder score',r.score+' / 900')}
   ${row('Past delinquencies',s.credit.late+' late · '+s.credit.defaults+' defaults')}
   ${row('Unpaid household bills',money(r.arrears,true),r.arrears?'negative':'')}
   ${row('Business age',r.age+' days')}${row('Cash balance',money(s.cash,true))}
   ${row('Last five trade results',money(r.earnings,true))}
   ${row('Losses or shortfalls',r.failures)}${row('Reputation',s.life.reputation+' / 100')}</div>
   ${r.arrears?'<p class="small">Unpaid personal bills add two percentage points to the annual rate. Transfer available funds to your wallet at the bank to settle those bills.</p>':''}
   ${approved?`<h3>Single payment after 60 days</h3>
     <div class="list">${row('Simple annual interest',num(r.apr*100,1)+'%')}${row('Interest for 60 days',money(interest,true))}${row('Total at maturity',money(round(interest+r.amount),true),'gold')}</div>
     <p class="small">Payment is manual. After the deadline the annual rate rises by six percentage points. Arrears damage credit, freeze withdrawals and can lead to fees and collection from future earnings.</p>
     ${consequences()}${primary('borrow','Accept loan') }`:''}
   ${btn('applyloan','Revise application')}`
 }
 return {finance,application,support,decision,loanSummary}
}

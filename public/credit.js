// Fictional lender policy. All underwriting inputs come from the saved game.
import {day,now,post,round} from './clock.js'
import {countries} from './rules.js'

export const purposes={
 stock:'Supplier purchase',
 freight:'Freight & customs',
 working:'Working capital',
 personal:'Personal expenses'
}
export const stages=[
 {days:0,label:'Missed payment',score:25,rep:5,info:'Late interest starts. Owner withdrawals are suspended until repayment.'},
 {days:30,label:'Arrears notice',score:35,rep:5,info:'The bank records a 30-day delinquency and charges a 1% fee on remaining principal.'},
 {days:60,label:'Final demand',score:45,rep:8,info:'The account moves to recovery. Your lender will require a clean period after repayment.'},
 {days:90,label:'Default · Collections',score:65,rep:12,info:'The bank collects 30% of positive shipment earnings toward this debt. New loans are frozen for at least 90 days after payoff.'}
]
const clamp=x=>Math.max(300,Math.min(900,x))
export function profile(s){
 s.credit??={score:Math.min(770,710+s.history.length*3),repaid:0,late:0,defaults:0,events:[],blockedUntil:0}
 return s.credit
}
function record(s,label,delta,date){
 const c=profile(s),before=c.score
 c.score=clamp(before+delta)
 c.events.unshift({label,delta:c.score-before,date})
 if(c.events.length>24)c.events.pop()
}
export function creditTerms(s){
 const c=profile(s),initial=countries[s.country].initial
 const recent=s.history.slice(0,5)
 const earnings=round(recent.reduce((a,d)=>a+d.net,0))
 const age=Math.max(0,Math.floor((now(s)-(s.filings?.[1]?.due||s.life.start))/day))
 const failures=recent.filter(d=>d.loss||d.net<0).length
 const ratio=.2+(s.life.reputation>=55 ? .1 : 0)+(age>=90 ? .05 : 0)+(earnings>0 ? .1 : 0)+(c.score>=750 ? .05 : 0)
 const limit=round(Math.max(0,Math.min(initial*.6,initial*ratio+s.cash*.05+Math.min(0,earnings)*.5))*(c.score<680 ? .55 : 1))
 const arrears=Math.max(0,-s.life.wallet)
 const apr=((c.score>=750?8:c.score>=680?12:16)+failures+(age<30?1:0)+(arrears?2:0)-(s.life.reputation>=55?1:0))/100
 return {limit,apr,age,earnings,failures,arrears}
}
export function review(s,amount,purpose='working',support=null){
 const {limit,apr,age,earnings,failures,arrears}=creditTerms(s)
 const c=profile(s),issues=[]
 const verified=s.docs>=4&&!!s.company
 if(!verified)issues.push('Complete company, tax and bank verification first.')
 if(s.loan)issues.push('Clear the existing loan before applying again.')
 if(!Object.hasOwn(purposes,purpose)||purpose==='personal')issues.push('This facility finances business purposes only.')
 if(['stock','freight'].includes(purpose)){
  if(s.role==='agent')issues.push('The principal pays cargo costs. Apply for agency working capital instead.')
  else if(s.docs<5||!support)issues.push('Complete trade setup and select a quoted order.')
  else if(!Number.isFinite(support.budget)||support.budget<=0)issues.push('This order has no outstanding costs for the selected purpose.')
 }
 if(c.score<600)issues.push('Score below 600. Complete profitable trades with full collection to rebuild it.')
 if(c.blockedUntil>now(s))issues.push('The post-delinquency credit freeze is still active.')
 if(s.cash<0||failures>=3&&earnings<0)issues.push('Restore positive cash and improve recent trading results.')
 const cap=purpose==='working'?limit:round(Math.min(limit,support?.budget||0))
 if(!Number.isFinite(amount)||amount<=0||round(amount)!==amount)issues.push('Enter a positive amount with up to two decimal places.')
 else if(amount>cap&&!issues.length)issues.push('The request exceeds the eligible budget. Try a smaller amount.')
 return {amount,purpose,cap,limit,apr,issues,age,earnings,failures,arrears,verified,score:c.score,support}
}
export function borrow(s,amount,purpose='working',support=null){
 const verdict=review(s,amount,purpose,support)
 if(verdict.issues.length)return false
 const issued=now(s)
 s.loan={amount,original:amount,apr:verdict.apr,issued,due:issued+60*day,purpose,support,level:0,accrued:0,fee:0,paid:0}
 post(s,'Loan proceeds',amount,false)
 record(s,'Loan opened',0,issued)
 return true
}
function dueLevel(l,t){
 return t<=l.due?0:stages.filter(step=>t>=l.due+step.days*day).length
}
export function syncCredit(s){
 const l=s.loan
 if(!l)return false
 const c=profile(s)
 let changed=false
 if(!l.original){
  Object.assign(l,{original:l.amount,purpose:'working',level:0,accrued:0,fee:0,paid:0})
  changed=true
 }
 const next=dueLevel(l,now(s))
 while(l.level<next){
   const step=stages[l.level++]
   record(s,step.label,-step.score,l.due+step.days*day)
   s.life.reputation=Math.max(0,s.life.reputation-step.rep)
   if(l.level===1)c.late++
   if(l.level===2)l.fee=round(l.amount*.01)
   if(l.level===4)c.defaults++
   changed=true
 }
 return changed
}
// Simple interest applies to principal only. Partial payments crystallize
// interest through their posting time without compounding arrears.
export function payoff(s,t=now(s)){
 const l=s.loan,start=l.lastPayment??l.issued
 const elapsed=Math.max(0,(t-start)/day),late=Math.max(0,(t-Math.max(start,l.due))/day)
 const interest=round((l.accrued||0)+l.amount*(elapsed*l.apr+late*.06)/365)
 const fee=l.fee||((l.level||0)<2&&dueLevel(l,t)>=2?round(l.amount*.01):0)
 return {interest,fee,total:round(l.amount+interest+fee),late:t>l.due,days:Math.max(0,Math.floor((t-l.due)/day))}
}
export function repay(s,payment=null,collection=false){
 if(!s.loan)return false
 syncCredit(s)
 const l=s.loan,t=now(s),debt=payoff(s,t)
 const amount=payment??debt.total
 if(!Number.isFinite(amount)||amount<=0||amount!==round(amount)||amount>debt.total||amount>s.cash)return false
 // During a live shipment, reserve the remaining modeled outflows first.
 if(!collection&&amount>availableForDebt(s))return false
 const fee=Math.min(amount,debt.fee)
 const interest=Math.min(round(amount-fee),debt.interest)
 const principal=round(amount-fee-interest)
 const prefix=collection?'Collections · ':'Loan '
 post(s,prefix+'fee',-fee,false)
 post(s,prefix+'interest',-interest,false)
 post(s,prefix+'principal',-principal,false)
 l.accrued=round(debt.interest-interest)
 l.fee=round(debt.fee-fee)
 l.amount=round(l.amount-principal)
 l.paid=round(l.paid+amount)
 l.lastPayment=t
 if(amount===debt.total){
  const c=profile(s)
  c.repaid++
  if(l.level>=3)c.blockedUntil=t+(l.level===4?90:30)*day
  record(s,debt.late?'Late loan cleared':'Repaid on time',debt.late||t-l.issued<7*day?0:15,t)
  s.loan=null
 }
 return true
}
export function onSettlement(s,d){
 syncCredit(s)
 if(s.loan?.level===4&&d.net>0&&s.cash>0){
  const taken=Math.min(s.cash,payoff(s).total,round(d.net*.30))
  if(repay(s,taken,true))d.collected=taken
 }else if(!s.loan&&d.net>0&&!d.loss&&profile(s).score<750){
  record(s,'Successful shipment',4,now(s))
 }
}

export function outstanding(d){
 if(!d||d.agent||d.stage>=4)return {stock:0,freight:0}
 const quote=d.stage==null
 const shipping=quote||d.stage<2?d.logistics:0
 const customs=d.importDeal&&(quote||d.stage<3)?d.duty+d.tax:0
 const stock=d.importDeal?(quote||!d.paid&&d.term.id!=='lc'?d.invoice:0):(quote?d.local:0)
 return {stock,freight:round(shipping+customs)}
}
export function availableForDebt(s){
 const {stock,freight}=outstanding(s.deal)
 return Math.max(0,round(s.cash-freight-stock))
}

// Owner withdrawals cannot use principal earmarked for business expenses.
export function drawable(s){
 if(s.docs<4||s.deal||s.loan?.due<now(s))return 0
 return Math.max(0,round(s.cash-(s.loan?.amount||0)))
}

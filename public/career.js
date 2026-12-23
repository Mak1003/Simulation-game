// Personal and company money are separate. A draw is never shipment income.
import {countries, steps} from './rules.js'
import {day, now, round, post} from './clock.js'

export const homes=['Shared room','Harbor studio','Waterfront loft']
export function household(s,home=s.life.home){
 const initial=countries[s.country].initial
 const rent=round(initial*[.007,.014,.028][home])
 const living=round(initial*.006)
 return {rent,living,total:round(rent+living)}
}
export function initCareer(s){
 if(s.life)return s
 const wallet=round(countries[s.country].initial*.05)
 s.life={home:0,wallet,spent:0,periods:0,start:now(s),reputation:Math.min(100,40+4*s.history.length)}
 s.filings=[]
 s.bids={}
 return s
}
export function nextRent(s){return s.life.start+(s.life.periods+1)*30*day}
export function payLivingCosts(s){
 const p=s.life
 const months=Math.floor((now(s)-p.start)/(30*day))-p.periods
 if(months<=0)return false
 const bill=round(household(s).total*months)
 p.wallet=round(p.wallet-bill)
 p.spent=round(p.spent+bill)
 p.periods+=months
 return true
}
export function transfer(s,amount){
 if(s.docs<4||s.deal||!Number.isFinite(amount)||amount<=0||amount>s.cash||amount!==round(amount))return false
 post(s,'Owner draw',-amount,false)
 s.life.wallet=round(s.life.wallet+amount)
 return true
}
export function creditTerms(s){
 const rep=s.life.reputation
 return {apr:rep>=75 ? .075 : rep>=55 ? .09 : .12,limit:round(countries[s.country].initial*(rep>=55 ? .5 : .25))}
}
export function borrow(s,amount){
 const {limit,apr}=creditTerms(s)
 if(s.docs<4||s.loan||!Number.isFinite(amount)||amount<=0||amount>limit||amount!==round(amount))return false
 const issued=now(s)
 s.loan={amount,apr,issued,due:issued+60*day}
 post(s,'Loan proceeds',amount,false)
 return true
}
export function payoff(s){
 const {amount,issued,due,apr}=s.loan
 const t=now(s)
 const elapsed=Math.max(0,(t-issued)/day),late=Math.max(0,(t-due)/day)
 const interest=round(amount*(elapsed*apr+late*.06)/365)
 return {interest,total:round(amount+interest),late:late>0}
}
export function repay(s){
 if(!s.loan||s.deal&&s.deal.stage<4)return false
 const {interest,total,late}=payoff(s)
 if(total>s.cash)return false
 post(s,'Loan principal',-s.loan.amount,false)
 post(s,'Loan interest',-interest,false)
 if(late)s.life.reputation=Math.max(0,s.life.reputation-5)
 s.loan=null
 return true
}
// These are game review times. They are not service commitments by authorities.
export const reviewHours=[4,48,24,36,12]
export function apply(s,name=''){
 if(s.pending||s.docs>=5)return false
 const i=s.docs,submitted=now(s)
 const suffix=countries[s.country].suffix
 if(i===1){
   name=name.trim()
   if(name.length<2||name.length>34||name.toLowerCase()===suffix.toLowerCase())return false
   if(!name.toLowerCase().endsWith(' '+suffix.toLowerCase()))name+=' '+suffix
 }
 s.pending={i,name,submitted,title:steps(s)[i].name,due:submitted+reviewHours[i]*day/24}
 return true
}
export function approve(s){
 const a=s.pending
 if(!a||a.i!==s.docs||a.due>now(s))return false
 if(a.i===1)s.company=a.name
 s.filings[a.i]=a
 s.docs++
 s.pending=null
 return true
}

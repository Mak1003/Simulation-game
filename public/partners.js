// Fictional counterparties. The evidence is generated locally and never sent.
import {listings,available,periodAt,openListings} from './listings.js'
import {contacts} from './exchange.js'
import {now} from './clock.js'

export const channels=['B2B directory','Harbor trade fair']
export const checks=['registration','bank','sample']

function numberFor(name){
 let n=0
 for(const letter of name)n=(n*31+letter.charCodeAt(0))%90001
 return n
}
export function relationship(s,name){
 const purchases=s.history.filter(d=>d.quote?.buyerName===name)
 const short=purchases.filter(d=>d.loss).length
 const good=purchases.length-short
 const rating=numberFor(name)%3
 return {good,short,orders:purchases.length,rating,
   adjustment:[-3,1,6][rating]+Math.min(10,short*5)-Math.min(5,good*2)}
}
export function paymentRisk(s,name,base){
 return base?Math.max(2,Math.min(55,base+relationship(s,name).adjustment)):0
}

// Only one supplier can fail per listing. Another one is always available.
function issue(d){
 const number=d.market.period+d.id*5
 if(d.quote.supplier!==(Math.floor(d.market.period/12)+Math.floor(d.id/2))%2)return null
 return ({3:'bank',5:'registration',7:'sample',9:'bank',11:'registration'})[number%12]||null
}
function current(s,d){
 const item=listings()[d.id]
 if(s.docs!==5||s.deal||s.marketPeriod!==periodAt()||!available(s,item)||d.market.key!==item.key)return false
 const q=d.quote
 if(![0,1].includes(q.supplier)||![0,1].includes(q.buyer))return false
 const actual=contacts(s,item,q,s.marketPeriod)
 return actual.buyerName===q.buyerName&&actual.sellerName===q.sellerName
}
export function evidence(s,d){
 const {buyer,supplier,buyerName,sellerName}=d.quote
 const file=s.research?.[d.market.key]
 const lead=file?.buyers[buyer]||{}
 const vendor=file?.suppliers[supplier]||{}
 const history=relationship(s,buyerName)
 const problem=issue(d)
 const required=buyer===1||!history.good||problem==='sample'
 const needed=required?checks:checks.slice(0,2)
 const failed=problem&&vendor[problem]?problem:null
 const cleared=!failed&&needed.every(k=>vendor[k])
 const known=!!s.contacts?.['buyer:'+buyerName]||history.orders>0
 const reg='SIM-'+(10000+numberFor(sellerName))
 const found=lead.found||known
 const ready=!!(lead.reply&&lead.reference&&cleared)
 return {history,lead,vendor,known,found,required,failed,cleared,ready,reg,
   years:2+numberFor(buyerName)%18,
   registryName:vendor.registration?(problem==='registration'?'East Quay Holdings':sellerName):null,
   payee:vendor.bank?(problem==='bank'?'Transit Clearing Services':sellerName):null,
   accepted:ready&&file.acceptance===signature(d)}
}
function signature(d){
 return JSON.stringify([d.market.key,d.quote.sellerName,d.quote.buyerName,d.qty,d.foreign,d.inv,
  d.local,d.term.id,d.days,d.forwarder,d.cargo.box,d.freight,d.insurance,d.duty,d.tax,d.fxDate,d.risk])
}
export function initContacts(s){
 if(s.contacts)return
 s.contacts={}
 // Recover dated contacts from pre-upgrade shipments, oldest first.
 for(const d of [...s.history].reverse()){
   if(d.quote&&d.end)settleContacts(s,d,d.end)
 }
 if(s.deal?.end)settleContacts(s,s.deal,s.deal.end)
}
function remember(s,role,name,location,status,d,at=now(s)){
 s.contacts??={}
 s.contacts[role+':'+name]={role,name,location,status,product:d.product,at}
}
export function matches(s,entry){
 if(s.deal||s.docs!==5||s.marketPeriod!==periodAt())return []
 const found=[]
 for(const item of openListings(s)){
   for(const index of [0,1]){
     const q=contacts(s,item,{buyer:index,supplier:index},s.marketPeriod)
     if((entry.role==='buyer'?q.buyerName:q.sellerName)===entry.name)found.push({item,index})
   }
 }
 return found
}
export function action(s,d,step){
 if(!current(s,d))return false
 const q=d.quote,v=evidence(s,d)
 s.research??={}
 const file=s.research[d.market.key]??={buyers:{},suppliers:{}}
 const lead=file.buyers[q.buyer]??={}
 const vendor=file.suppliers[q.supplier]??={}
 const buyer=status=>remember(s,'buyer',q.buyerName,d.to,status,d)
 if(step==='find'&&!lead.found){
   lead.found=true
   if(!v.known)buyer('Discovered')
 }else if(step==='catalogue'&&v.found&&!lead.reply&&!lead.catalogue){
   lead.catalogue=true
   buyer('More detail requested')
 }else if(step==='introduce'&&v.found&&!lead.reply){
   lead.reply=true
   buyer('Quotation requested')
 }else if(step==='reference'&&lead.reply&&!lead.reference){
   lead.reference=true
   buyer('References reviewed')
 }else if(checks.includes(step)&&lead.reference&&!vendor[step]&&!v.failed){
   if(step==='bank'&&!vendor.registration||step==='sample'&&!vendor.bank)return false
   vendor[step]=true
   const result=evidence(s,d)
   const status=result.failed?'Hold · '+result.failed:result.cleared?'Checks passed':'Under review'
   remember(s,'supplier',q.sellerName,d.from,status,d)
 }else if(step==='quote'&&v.ready&&!v.accepted){
   file.acceptance=signature(d)
   buyer('Quote accepted')
 }else return false
 return true
}
export function canSign(s,d){
 return current(s,d)&&evidence(s,d).accepted
}
export function signOff(s,d){
 const q=d.quote
 const {lead,vendor,reg}=evidence(s,d)
 d.records.push('Buyer enquiry · '+(lead.found?channels[q.buyer]:'Returning contact'),
  'Buyer trade reference reviewed','Supplier registry matched · '+reg,'Beneficiary confirmed by callback')
 if(vendor.sample)d.records.push('Pre-production sample approved')
 d.records.push('Buyer quotation accepted')
 remember(s,'buyer',q.buyerName,d.to,'Order signed',d)
 remember(s,'supplier',q.sellerName,d.from,'Order signed',d)
 delete s.research[d.market.key]
}
export function settleContacts(s,d,at=now(s)){
 if(!d.quote)return
 remember(s,'buyer',d.quote.buyerName,d.to,d.loss?'Payment shortfall':'Paid in full',d,at)
 remember(s,'supplier',d.quote.sellerName,d.from,'Order fulfilled',d,at)
}

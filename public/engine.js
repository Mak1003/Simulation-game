import {day, now, round, post, newClock} from './clock.js'
export {speed, day, now, round, skip, setSpeed, advanceTo} from './clock.js'
import {paymentRisk,canSign,signOff,settleContacts} from './partners.js'
import {onSettlement} from './credit.js'
import {initCareer} from './career.js'
import {cycle, tariffEvent, contacts, forwarders, load} from './exchange.js'
import {available,listings,periodAt} from './listings.js'
import {countries} from './rules.js'

export const terms = [
 {id:'advance', name:'Advance payment', short:'Advance', pct:-.035, fee:0},
 {id:'lc', name:'Sight letter of credit', short:'Sight L/C',pct:0,fee:.012},
 {id:'credit',name:'Open account · 30 days',short:'Net 30',pct:.055,fee:0}
]
export const shippingOptions=[
 {name:'Economy',factor:.83,days:7,info:'Transshipment adds 7 days and saves 17% on freight.'},
 {name:'Standard',factor:1,days:0,info:'A regular sailing at the quoted freight rate.'},
 {name:'Priority',factor:1.27,days:-4,info:'A priority sailing saves 4 days and adds 27% to freight.'}
]
export function newGame(profile,mode) {
 return initCareer({...profile,company:'',docs:0, cash:countries[profile.country].initial,history:[],ledger:[],deal:null,clock:newClock(mode)})
}
export function level(s){return Math.min(5,1+Math.floor((s.history.length+1)/2))}
export function newsImpact(feed) {
 for(const story of feed.news){
   if(Date.now()/1000-story.time>7*86400 || story.time>Date.now()/1000+300)continue
   const t=story.title
   if(!/ocean|freight|shipping|vessel|container|ships?\b|cargo|port\b|canal|suez|red sea|maritime|tanker/i.test(t))continue
   if(/overcapacity|rates? (?:\w+ ){0,3}(?:ease|fall|drop|decline|slip)|reopen|congestion eases/i.test(t))
     return {story,pct:-.06,reason:'Capacity or easing rates'}
   if(/disrupt|shutdown|congestion|delay|strike|closed|closur|attack|blockade|rates? (?:\w+ ){0,3}(?:jump|rise|surge|soar)/i.test(t))
     return {story,pct:.1,reason:'Possible disruption'}
 }
 return {pct:0,story:null,reason:'No recent trigger'}
}
export function offer(s,feed,id,size=1,pay=1,service=1,options={}){
 const period=periodAt(),item=listings(period)[id]
 if(!available(s,item))return null
 const {product,way,port,code,qty:baseQty,unit,shipping,duty:baseDuty,days:normalDays,spec}=item
 const sailing=shippingOptions[service]

 const c=countries[s.country], rate=feed.fx.rates[c.money], importDeal=way==='Import'
 const foreign=c.money==='USD'?'EUR':'USD', cross=rate/feed.fx.rates[foreign]
 const quote=contacts(s,item,options,period)
 const market=cycle(id,period),tariff=tariffEvent(feed)
 const dutyRate=round((baseDuty+tariff.points/100)*100)/100
 const cargo=load(id,size,quote.box,item),forwarder=forwarders[service]
 const days=normalDays+sailing.days+cargo.extraDays
 if(quote.buyer&&!importDeal)pay=2
 const term=terms[pay], impact=newsImpact(feed)
 const fuel=feed.quotes.find(q=>(q.symbol==='BZ=F'||q.symbol==='FUEL') && Date.now()/1000-q.time<7*86400)
 const fuelPct=fuel?Math.min(.04,Math.max(-.04,fuel.change*.003)):0
 const freight=round(shipping*rate*cargo.factor*sailing.factor*(1+impact.pct+fuelPct))
 const qty=baseQty*size
 const homeBase=round(qty*unit*rate)
 const buy=(1+market.supply)*(1-quote.discount),sell=(1+market.demand)*(1+quote.premium)
 const local=round(homeBase*(importDeal?1.50*sell:buy))
 const inv=round(homeBase*(importDeal?buy:1.36*sell)*(1+term.pct)/cross)
 const invoice=round(inv*cross)
 const fee=round(invoice*term.fee)
 const duty=importDeal?round(invoice*dutyRate):0
 const insurance=round(invoice*.006)
 const tax=importDeal?round((invoice+freight+insurance+duty)*c.tax):0
 const logistics=round(freight+insurance)
 const commission=.04+.0025*(level(s)-1)
 const agent=s.role==='agent'
 const cost=round((importDeal?invoice:local)+fee+logistics+duty+tax)
 const gross=importDeal?local:invoice
 const profit=agent?round((invoice-freight)*commission):round(gross-cost)
 const required=agent?0:Math.max(0,round(cost-(!importDeal && pay===0 ? invoice:0)))
 const exposure=(importDeal?quote.buyer:pay===2)?10+(id%6)*2+quote.buyer*8:0
 const risk=paymentRisk(s,quote.buyerName,exposure)
 const from=importDeal?port:s.city+', '+c.label
 const to=importDeal?s.city+', '+c.label:port
 return {id,product,way,port,partner:importDeal?quote.sellerName:quote.buyerName,quote,market,tariff,cargo,forwarder,baseDuty,code,qty,days,spec,sailing,size,importDeal,term,impact,fuelPct,freight,
   from,to,inv,foreign,cross,invoice,local,fee,insurance,duty,dutyRate,tax,logistics,gross,profit,cost,commission,agent,required,risk,
   fxDate:feed.fx.date,incoterm:importDeal?'FCA · '+quote.sellerName+' depot, '+port:'CIP · '+port+' container terminal'}
}
// In import scenarios you buy overseas for a confirmed local order. In export
// scenarios you source locally. The agent keeps no inventory or client money.
export function begin(s,d) {
 const item=d&&listings()[d.id]
 if(!available(s,item)||item.key!==d.market?.key)return false
 if(s.deal || s.docs!==5 || d.size>level(s) || s.cash<d.required || !canSign(s,d)) return false
 delete s.financeQuote
 const deal=s.deal={...d,number:s.history.length+1,stage:0,start:now(s),opening:s.cash,records:[],paid:false,received:0}
 deal.records.push(d.agent?'Signed sales mandate':'Signed sales contract','Pro forma invoice')
 signOff(s,deal)
 if(d.quote?.discountBid)deal.records.push('Supplier discount agreed · '+d.quote.discountBid+'%')
 if(d.cargo)deal.records.push(d.forwarder+' · '+d.cargo.description)
 if(!d.agent){
   if(d.term.id==='advance') settleInvoice(s,d.cross)
   if(!d.importDeal) post(s,'Domestic supplier',-d.local)
   if(d.fee) post(s,'Bank fee',-d.fee)
   if(d.term.id==='lc' && d.importDeal)post(s,'L/C cash collateral',-d.invoice)
 }
 return true
}
function settleInvoice(s,rate) {
 const d=s.deal
 if(d.paid)return
 d.paid=true
 d.received=round(d.inv*rate*(d.loss&&!d.importDeal ? .8 : 1))
 d.paidRate=rate
 if(!d.agent) post(s,d.importDeal?'Overseas supplier':'Export proceeds',d.importDeal?-d.received:d.received)
}
export function advance(s,feed) {
 const d=s.deal
 if(!d || d.due>now(s))return
 const c=countries[s.country],rate=feed.fx.rates[c.money]/feed.fx.rates[d.foreign]
 const imports=d.importDeal
 switch(d.stage){
  case 0:
   d.records.push('Commercial invoice','Packing list','Product & party screening')
   if(d.quote?.lead)d.due=now(s)+d.quote.lead*day
   break
  case 1:
   d.records.push(imports?c.inDoc+' · prepared':c.outDoc,'Cargo insurance')
   if(!d.agent)post(s,'Freight & insurance',-d.logistics)
   d.depart=now(s)
   d.due=d.depart+d.days*day
   d.records.push('On-board bill of lading')
   if(d.term.id==='lc'){
     d.records.push('Compliant L/C presentation')
     if(!d.agent && imports)post(s,'Collateral released',d.invoice)
     settleInvoice(s,rate)
   }
   if(d.term.id==='advance'&&d.agent) settleInvoice(s,d.cross)
   break
  case 2:
   d.due=null
   d.delivered=now(s)
   d.records.push(imports?c.release:'Buyer import clearance','Proof of delivery')
   if(imports&&!d.agent){
     post(s,'Model duty and tax',-round(d.duty+d.tax))
     if(!d.quote?.buyer)post(s,'Local customer payment',d.local)
   }
   if(d.term.id==='credit'||(imports&&d.quote?.buyer)) {
     d.due=now(s)+30*day
     d.loss=Math.random()*100<d.risk
   }
   break
  case 3:
   if(!d.paid)settleInvoice(s,rate)
   if(imports&&d.quote?.buyer&&!d.agent)post(s,'Local customer payment',round(d.local*(d.loss ? .8 : 1)))
   if(d.agent)post(s,'Sales commission',round(Math.max(0,d.received-d.freight)*d.commission))
   d.due=null
   d.records.push(d.agent?'Commission invoice paid':'Bank reconciliation')
   d.end=now(s)
   // Financing and owner transactions do not belong to shipment profit.
   d.net=round(s.ledger.reduce((sum,t)=>t.n===d.number?sum+t.amount:sum,0))
   settleContacts(s,d)
   onSettlement(s,d)
   d.closing=s.cash
   d.repGain=Math.min(100-s.life.reputation,d.loss?1:4)
   s.life.reputation=Math.min(100,s.life.reputation+d.repGain)
   break
  case 4:
   s.history.unshift(d)
   if(d.market?.period===s.marketPeriod){
     for(const option of [0,1]){
       delete s.bids[d.id+'-'+option]
       delete s.haggles[d.id+'-'+option]
     }
   }
   s.deal=null
   return
 }
 d.stage++
}

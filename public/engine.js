import {day, now, round, post} from './clock.js'
export {speed, day, now, round, skip, setSpeed, advanceTo} from './clock.js'
import {onSettlement} from './credit.js'
import {initCareer} from './career.js'
import {cycle, tariffEvent, contacts, forwarders, load} from './exchange.js'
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
export const products=[
 // name, direction, port, business, code, quantity, USD per unit, freight USD, model duty, ocean days, specification
 ['Cotton towels','Import','Izmir, Türkiye','Ege Home Textiles','6302.60',2400,3.2,840,.07,18,'Cotton terry bath linen, 500 gsm, packed in 120 cartons.'],
 ['Ballpoint pens','Export','Rotterdam, Netherlands','North Quay Stationery','9608.10',30000,.26,610,.05,15,'Retractable ballpoint pens, blue ink, packed in 60 cartons.'],
 ['Ceramic mugs','Import','Porto, Portugal','Lume Ceramics','6912.00',3200,3.6,1350,.09,20,'Glazed stoneware tableware, non-porcelain, packed in 160 cartons. Check food-contact compliance.'],
 ['Telescopic umbrellas','Export','Yokohama, Japan','Hoshi Retail','6601.91',2000,6.5,1060,.06,24,'Folding umbrellas with telescopic shafts, 100 cartons.'],
 ['Steel fasteners','Import','Busan, South Korea','Haedo Industrial','7318.15',50000,.34,1640,.065,21,'Threaded machine bolts, 250 cartons. Screen for trade remedies and end-use restrictions.'],
 ['Glass tumblers','Export','Hamburg, Germany','Nordlicht Kitchens','7013.37',8000,2.8,1730,.045,19,'Non-stem drinking glasses, ordinary soda-lime glass, 400 cartons. Check food-contact compliance.'],
 ['Cotton blankets','Import','Izmir, Türkiye','Ege Home Textiles','6301.30',900,10.2,975,.08,18,'Woven cotton blankets, non-electric, 90 cartons. Check fibre labels.'],
 ['Notebooks','Export','Rotterdam, Netherlands','North Quay Stationery','4820.10',9000,1.15,785,.05,15,'Casebound ruled notebooks, 120 pages, 180 cartons.'],
 ['Porcelain plates','Import','Porto, Portugal','Lume Ceramics','6911.10',3600,3.35,1290,.085,20,'Porcelain dinner plates in 180 padded cartons. Check food-contact compliance.'],
 ['Canvas duffels','Export','Yokohama, Japan','Hoshi Retail','4202.92',1300,8.8,980,.06,24,'Travel bags with a cotton canvas outer surface in 130 cartons.'],
 ['Steel nuts','Import','Busan, South Korea','Haedo Industrial','7318.16',65000,.18,1090,.065,21,'Threaded hexagonal steel nuts, 130 cartons. Verify the grade and trade remedies.'],
 ['Glass bottles','Export','Hamburg, Germany','Nordlicht Kitchens','7010.90',12500,.94,1270,.045,19,'Empty non-sterile glass packing bottles, 250 cartons. Check breakage and food-contact rules.']
]
export function newGame(profile,mode) {
 return initCareer({...profile,company:'',docs:0, cash:countries[profile.country].initial,history:[],ledger:[],deal:null,clock:{mode,start:Date.now(),stamp:Date.now()}})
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
 const [product,way,port,partner,code,baseQty,unit,shipping,baseDuty,normalDays,spec]=products[id]
 const sailing=shippingOptions[service]

 const c=countries[s.country], rate=feed.fx.rates[c.money], importDeal=way==='Import'
 const foreign=c.money==='USD'?'EUR':'USD', cross=rate/feed.fx.rates[foreign]
 const quote=contacts(s,id,partner,importDeal,options)
 const market=cycle(s,id),tariff=tariffEvent(feed)
 const dutyRate=round((baseDuty+tariff.points/100)*100)/100
 const cargo=load(id,size,quote.box),forwarder=forwarders[service]
 const days=normalDays+sailing.days+cargo.extraDays
 if(quote.buyer&&!importDeal)pay=2
 const term=terms[pay], impact=newsImpact(feed)
 const fuel=feed.quotes.find(q=>q.symbol==='BZ=F' && Date.now()/1000-q.time<7*86400)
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
 const risk=(importDeal?quote.buyer:pay===2)?10+(id%6)*2+quote.buyer*8:0
 const from=importDeal?port:s.city+', '+c.label
 const to=importDeal?s.city+', '+c.label:port
 return {id,product,way,port,partner:importDeal?quote.sellerName:quote.buyerName,quote,market,tariff,cargo,forwarder,baseDuty,code,qty,days,spec,sailing,size,importDeal,term,impact,fuelPct,freight,
   from,to,inv,foreign,cross,invoice,local,fee,insurance,duty,dutyRate,tax,logistics,gross,profit,cost,commission,agent,required,risk,
   fxDate:feed.fx.date,incoterm:importDeal?'FCA · '+quote.sellerName+' depot, '+port:'CIP · '+port+' container terminal'}
}
// In import scenarios you buy overseas for a confirmed local order. In export
// scenarios you source locally. The agent keeps no inventory or client money.
export function begin(s,d) {
 if(s.deal || s.docs!==5 || d.size>level(s) || s.cash<d.required) return false
 delete s.financeQuote
 const deal=s.deal={...d,number:s.history.length+1,stage:0,start:now(s),opening:s.cash,records:[],paid:false,received:0}
 deal.records.push(d.agent?'Signed sales mandate':'Signed sales contract','Pro forma invoice')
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
   onSettlement(s,d)
   d.closing=s.cash
   d.repGain=Math.min(100-s.life.reputation,d.loss?1:4)
   s.life.reputation=Math.min(100,s.life.reputation+d.repGain)
   break
  case 4:
   s.history.unshift(d)
   s.bids={}
   s.haggles={}
   s.deal=null
   return
 }
 d.stage++
}

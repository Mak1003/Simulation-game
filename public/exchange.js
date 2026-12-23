// Market scenarios are fictional. Feed timestamps always use wall time.
import {day,now} from './clock.js'

const localBuyers=['Sundown Hotels','Ink & Page','Cedar Cafés','Metro Outfitters','Atlas Assembly','Bayview Kitchens']
const localSuppliers=['Coral Textiles','Pier Pen Co.','Coastal Kilns','Arc Umbrella Works','Dockside Metals','Harbor Glass']
const alternates=['Ada Linen','Delta Stationery','Maré Stoneware','Rainline','Han River Tools','Beacon Glass']
const distributors=['Grand Strand Hotels','Rhine Supplies','North Star Cafés','Kumo Stores','Cobalt Engineering','Hafen Hospitality']
export const forwarders=['Tideway Consolidators','Compass Freight','Jetty Express']
export const containers=[
 {name:'Shared · LCL',cube:Infinity,kg:Infinity,days:3},
 {name:'20 ft · FCL',cube:28,kg:25000,days:0},
 {name:'40 ft · FCL',cube:58,kg:26500,days:0}
]
// Conservative usable space and payload per dry box. Cubic metres, kilograms per lot.
const packing=[[12,1650],[4,580],[10,1600],[9,1200],[8,5200],[21,3100],[11,1480],[7,2450],[16,2520],[13,1160],[6,4100],[25,3800]]
export function load(id,size,box){
 const [v,w]=packing[id],cube=v*size,kg=w*size
 const c=containers[box]
 const count=box?Math.ceil(Math.max(cube/c.cube,kg/c.kg)):0
 return {cube,kg,count,box,description:box?count+' × '+c.name:c.name,
   factor:box?count*(box===1?1.65:2.32):size,extraDays:c.days}
}
export function tariffEvent(feed){
 for(const story of feed.news){
  const age=Date.now()-story.time*1000
  if(age<0||age>7*day||!/(tariffs?|import dut(?:y|ies))\b/i.test(story.title))continue
  if(/suspend|cut|reduc|lower|remov|waiv/i.test(story.title))return {story,points:-1}
  if(/rais|hike|impos|levy|increase|new tariffs?|higher/i.test(story.title))return {story,points:2}
 }
 return {points:0}
}
export function cycle(s,id){
 const period=Math.max(0,Math.floor((now(s)-s.life.start)/(7*day)))
 const demand=[.04,-.025,.02,-.04,0,.03][(period+id)%6]
 const supply=[0,.025,-.025,.04,-.01,.015][(period*5+id)%6]
 return {period,demand,supply,ends:s.life.start+(period+1)*7*day}
}
// One response per product and customer until the next shipment is closed.
export function negotiate(s,id,buyer,ask){
 if(![2,5,8].includes(ask)||s.deal||s.docs<5)return false
 const key=id+'-'+buyer
 if(s.bids[key])return false
 const cap=Math.min(8,Math.max(0,Math.floor(s.life.reputation/12)+Math.round(cycle(s,id).demand*50)-buyer))
 const agreed=ask<=cap?ask:Math.max(0,cap-1)
 s.bids[key]={ask,agreed}
 return true
}
export function contacts(s,id,partner,imports,options){
 const {supplier=0,buyer=0,box=0}=options
 const bid=s.bids[id+'-'+buyer],type=id%6
 const discountBid=s.haggles?.[id+'-'+supplier]?.agreed||0
 return {buyer,supplier,box,bid,sellerName:supplier?alternates[type]:imports?partner:localSuppliers[type],
 buyerName:buyer?distributors[type]:imports?localBuyers[type]:partner,
 lead:supplier?5:0,discountBid,discount:1-(supplier ? .96 : 1)*(1-discountBid/100),premium:(buyer ? .035 : 0)+(bid?.agreed||0)/100}
}

// The vendor can meet the ask, counter once or hold at the list price.
// A percentage follows this product and supplier through currency and lot changes.
export function haggle(s,id,supplier,ask){
 if(s.docs!==5||s.deal||!Number.isInteger(id)||id<0||id>=packing.length||![0,1].includes(supplier))return false
 s.haggles??={}
 const key=id+'-'+supplier
 const last=s.haggles[key]
 if(last?.closed)return false
 if(ask==='accept'&&last){
  last.agreed=last.counter
  last.closed=true
  return true
 }
 if(![2,5,9].includes(ask)||last&&ask>=last.ask)return false
 const {supply}=cycle(s,id)
 const cap=last?.cap??Math.min(9,Math.max(1,Math.floor(s.life.reputation/14)+2-Math.round(supply*70)-supplier))
 const accepted=ask<=cap
 const counter=accepted?ask:Math.max(0,cap-(last?0:1))
 const closed=accepted||!!last||ask===2
 s.haggles[key]={ask,cap,counter,closed,agreed:closed?counter:0}
 return true
}

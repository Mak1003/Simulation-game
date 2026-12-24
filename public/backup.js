// This file format moves one single-player career between browsers.
// Treat even a locally selected file as untrusted. Do not import settings or HTML.
import {countries} from './rules.js'
import {initCareer} from './career.js'
import {now} from './clock.js'
export const fileLimit=8*1024*1024
const format='tilt-otter.career'
const valid=condition=>{if(!condition)throw Error('Invalid Tilt Otter save')}
const record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)
const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n
const num=x=>Number.isFinite(x)&&Math.abs(x)<8e15
const nums=(obj,fields)=>fields.split(' ').every(k=>num(obj[k]))
const label=x=>typeof x==='string'&&x.trim().length>0
const array=(list,test)=>Array.isArray(list)&&list.every(test)
const stamp=x=>num(x)&&x>0
function inspect(value,depth=0,key=''){
 valid(depth<=14)
 if(typeof value==='number')valid(num(value))
 if(typeof value==='string'){
   valid(value.length<=4096&&!/[\x00-\x1f]/.test(value))
   // User names and news titles are escaped by the UI. Do not allow markup in game fields.
   if(!['name','company','title'].includes(key))valid(!/[<>]/.test(value)&&(key==='acceptance'||!value.includes('"')))
 }
 if(value&&typeof value==='object')for(const [k,v] of Object.entries(value)){
   valid(!['__proto__','prototype','constructor','toString','valueOf'].includes(k)&&!/[<>"]/.test(k))
   inspect(v,depth+1,k)
 }
}
function shipment(d){
 return record(d)&&index(d.stage,4)&&index(d.id,11)&&label(d.product)&&
   nums(d,'number size start qty inv freight invoice local fee duty tax insurance logistics required commission cross days profit')&&
   ['USD','EUR'].includes(d.foreign)&&['advance','lc','credit'].includes(d.term?.id)&&
   label(d.from)&&label(d.to)&&label(d.term.name)&&label(d.sailing?.name)&&
   record(d.impact)&&num(d.impact.pct)&&array(d.records,label)&&(!d.due||stamp(d.due))&&
   (d.stage!==4||nums(d,'net end'))
}
export function encodeCareer(career){
 return JSON.stringify({format,version:1,savedAt:Date.now(),career})
}
export function decodeCareer(text){
 valid(typeof text==='string'&&text.length<=fileLimit)
 const file=JSON.parse(text)
 valid(file?.format===format&&file.version===1&&stamp(file.savedAt))
 const s=file.career
 inspect(s)
 valid(record(s)&&Object.hasOwn(countries,s.country)&&countries[s.country].cities.includes(s.city))
 valid(['agent','trader'].includes(s.role)&&['Male','Female'].includes(s.sex))
 valid(label(s.name)&&s.name.length<=26&&typeof s.company==='string'&&s.company.length<=64)
 valid(index(s.docs,5)&&num(s.cash)&&['real','training'].includes(s.clock?.mode))
 valid(nums(s.clock,'start stamp')&&stamp(now(s))&&record(s.life)&&index(s.life.home,2))
 valid(nums(s.life,'wallet spent periods start reputation')&&index(s.life.reputation,100))
 valid(array(s.history,d=>shipment(d)&&d.stage===4)&&(!s.deal||shipment(s.deal)))
 valid(array(s.ledger,t=>record(t)&&label(t.what)&&nums(t,'amount balance date')&&
   !/^[=+@-]/.test(t.what)&&(t.n===''||Number.isInteger(t.n))))
 valid(array(s.filings,f=>f===null||record(f)&&nums(f,'submitted due')))
 if(s.pending)valid(typeof s.pending.name==='string'&&s.pending.i===s.docs&&s.docs<5&&nums(s.pending,'submitted due')&&label(s.pending.title))
 valid(s.at==null||['hall','home','market','warehouse','bank','office','port'].includes(s.at))
 valid(s.stall==null||index(s.stall,5))
 if(s.loan)valid(index(s.loan.level,4)&&nums(s.loan,'amount original apr issued due accrued fee paid'))
 if(s.credit)valid(nums(s.credit,'score repaid late defaults blockedUntil')&&array(s.credit.events,e=>record(e)&&nums(e,'delta date')))
 s.research??={}
 valid(record(s.bids)&&record(s.haggles)&&record(s.research)&&record(s.contacts))
 valid(Object.values(s.contacts).every(c=>record(c)&&label(c.name)&&stamp(c.at)))
 if(s.financeQuote)valid(index(s.financeQuote.id,11)&&index(s.financeQuote.pay,2)&&index(s.financeQuote.service,2)&&record(s.financeQuote.options))
 for(const r of Object.values(s.research))valid(record(r?.buyers)&&record(r.suppliers))
 initCareer(s)
 return file
}

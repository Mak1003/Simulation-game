// The public release has no server, secrets, ad SDKs or per-player API budget.
// Use Frankfurter v2 blended reference rates. Never send player information.
import {periodAt,windowMs} from './listings.js'

export const bundledFx={date:'2026-12-24',rates:{
  USD:1,AUD:1.539,CAD:1.437,EUR:.9358,GBP:.78273,INR:92.73,JPY:161.86,SGD:1.3006
}}
const currencies=Object.keys(bundledFx.rates).filter(code=>code!=='USD')
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&
  Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s&&Date.parse(s)<=Date.now()+86400000
const goodRate=r=>Number.isFinite(r)&&r>0&&r<100000
export function latestFx(cache){
  if(!validDate(cache?.date)||cache.date<bundledFx.date||cache.rates?.USD!==1||
    !currencies.every(k=>goodRate(cache.rates[k])))return bundledFx
  return cache
}
export async function requestFx(){
  const response=await fetch('https://api.frankfurter.dev/v2/rates?base=USD&quotes='+currencies.join(','),{
    credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)
  })
  if(!response.ok)throw Error('Rates unavailable')
  const rows=await response.json()
  if(!Array.isArray(rows)||rows.length!==currencies.length)throw Error('Incomplete rates')
  const rates={USD:1}
  let date
  for(const {base,quote,rate,date:asOf} of rows){
    if(base!=='USD'||!currencies.includes(quote)||rates[quote]||!goodRate(rate)||!validDate(asOf))
      throw Error('Invalid rate')
    // Some markets close on different dates. Display the oldest component date.
    if(!date||asOf<date)date=asOf
    rates[quote]=rate
  }
  return {rates,date}
}

// Fictional scenarios change at the same UTC boundaries as the order book.
const shipping=[
 'Port Azure reopens its second container terminal',
 'A crane outage delays cargo at Straits End',
 'Two extra sailings help freight rates fall at Northmere Bay',
 'Dock congestion slows container loading at Port Maple',
 'A new feeder service lets ocean rates ease at Navira Bay',
 'Heavy fog disrupts vessel arrivals at Kestrel Sound'
]
const tariffs=[
 'Trade council cuts import duties for the next booking window',
 'New tariffs raise the cost of foreign goods',
 'Customs office keeps import duties unchanged',
 'Import duty reduced for incoming containers',
 'Trade council raises tariffs on manufactured goods'
]
const indices=[
 ['Marine fuel','FUEL',103],['Bulk freight','BULK',135],['Port activity','PORT',109],
 ['Container demand','BOX',94],['Warehouse costs','STORAGE',120],['Trade volume','TRADE',116]
]
export function scenario(fx=bundledFx,period=periodAt()){
  const time=period*windowMs/1000
  const news=[shipping[period%shipping.length],tariffs[period%tariffs.length]]
    .map(title=>({title,source:'Otter Gazette · Simulation',time}))
  const quotes=indices.map(([name,symbol,base],i)=>{
    const index=t=>Math.round((base+3*Math.sin((t+i*11)*.86)+2*Math.sin(t*.37+i))*100)/100
    const value=index(period)
    return {name,symbol,time,value,change:Math.round((value/index(period-1)-1)*10000)/100}
  })
  return {simulated:true,period,updated:time,fx,news,quotes}
}

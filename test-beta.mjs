import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {countries} from './public/rules.js'
import {latestFx,bundledFx,scenario,requestFx} from './public/beta-market.js'
import {encodeCareer,decodeCareer} from './public/backup.js'
import * as E from './public/engine.js'
import * as C from './public/career.js'
import * as P from './public/partners.js'
import {tariffEvent} from './public/exchange.js'
import {openListings,windowMs,periodAt} from './public/listings.js'
import {places} from './public/city.js'
import {districtUI} from './public/district.js'
import {prospectUI} from './public/prospect-ui.js'
import {bankUI} from './public/bank.js'

const built=readFileSync('dist/index.html','utf8')
assert(built.includes('data-market="beta"'))
assert(!existsSync('dist/snapshot.json'))
for(const [,file] of built.matchAll(/(?:href|src)="([^"?]+)/g))assert(existsSync('dist/'+file),file)
for(const [,file] of readFileSync('dist/app.js','utf8').matchAll(/from '([^']+)'/g))assert(existsSync('dist/'+file),file)
const realNow=Date.now, realFetch=globalThis.fetch
const start=periodAt()*windowMs+10000
const refreshRates=async rows=>{
 globalThis.fetch=async (url,opts)=>{
   assert(url.startsWith('https://api.frankfurter.dev/v2/rates?'))
   assert.equal(opts.credentials,'omit')
   return Response.json(rows)
 }
 return requestFx()
}
const rates=Object.entries(bundledFx.rates).filter(([k])=>k!=='USD').map(([quote,rate])=>({base:'USD',date:bundledFx.date,quote,rate}))
assert.deepEqual(await refreshRates(rates),bundledFx)
await assert.rejects(refreshRates([]))
await assert.rejects(refreshRates(rates.map((x,i)=>i?x:{...x,rate:-1})))
await assert.rejects(refreshRates(rates.map((x,i)=>i?x:rates[1])))
assert.equal(latestFx({}),bundledFx)
assert.equal(latestFx({...bundledFx,rates:{USD:1}}),bundledFx)
assert.deepEqual(latestFx(structuredClone(bundledFx)),bundledFx)
globalThis.fetch=realFetch
const seen=new Set()
for(let i=0;i<30;i++){
 Date.now=()=>start+i*windowMs
 const feed=scenario()
 assert.deepEqual(scenario(),feed)
 assert.equal(feed.period,periodAt())
 assert(!feed.news.some(n=>n.link))
 seen.add(tariffEvent(feed).points)
 seen.add(E.newsImpact(feed).pct)
}
assert.deepEqual([...seen].sort(),[-1,0,2,-.06,.1].sort())
console.log('Static package, FX validation, simulated freight and tariff windows passed.')
const ui={btn:(key,text)=>text,primary:()=>'',esc:String,money:String,date:String,num:String,row:()=>''}
const district=districtUI(ui),prospects=prospectUI(ui),bank=bankUI(ui)
let checks=0
function roundtrip(s){
 const backup=encodeCareer(s)
 const restored=decodeCareer(backup).career
 assert.deepEqual(restored,JSON.parse(backup).career)
 assert(district.map(restored).includes('objective'))
 assert(prospects.book(restored).includes('contacts'))
 assert(bank.finance(restored).length>0)
 checks++
 return restored
}
for(const country of Object.keys(countries))for(const role of ['trader','agent']){
 Date.now=()=>start
 const feed=scenario()
 let s=roundtrip(E.newGame({country,city:countries[country].cities[0],name:'Nia & Max',sex:'Female',role},'real'))
 for(const loc of Object.keys(places))s=roundtrip({...s,at:loc})
 for(let i=0;i<5;i++){
   assert(C.apply(s,i===1?'Blue Reef':''))
   s=roundtrip(s)
   E.skip(s)
   assert(C.approve(s))
 }
 assert(C.borrow(s,500))
 s=roundtrip(s)
 for(const id of [1,0]){
   let d=E.offer(s,feed,id,1,1,1)
   for(const action of ['find','introduce','reference'])assert(P.action(s,d,action))
   for(let supplier=0;supplier<2;supplier++){
     d=E.offer(s,feed,id,1,1,1,{supplier})
     for(const action of P.checks){
       P.action(s,d,action)
       if(P.evidence(s,d).failed)break
     }
     if(P.evidence(s,d).cleared)break
   }
   assert(P.action(s,d,'quote'))
   s=roundtrip(s)
   assert(E.begin(s,d))
   for(let stage=0;stage<5;stage++){
     s=roundtrip(s)
     assert.equal(s.deal.stage,stage)
     E.skip(s)
     E.advance(s,feed)
   }
   s=roundtrip(s)
   assert(!openListings(s).some(i=>i.key===d.market.key))
 }
 const file=encodeCareer(s)
 for(const altered of [null,{}, {...s,clock:null},{...s,docs:12},{...s,role:'captain'},{...s,history:[{}]},
   {...s,at:'constructor'},{...s,contacts:{invalid:{}}},{...s,credit:{score:100}},{...s,cash:'NaN'},
   {...s,ledger:[{what:'=SUM(1)',date:100,balance:1,amount:0,n:1}]},{...s,foo:'<script>'}]){
   assert.throws(()=>decodeCareer(encodeCareer(altered)))
 }
 assert.throws(()=>decodeCareer(file.slice(0,-3)))
 assert.throws(()=>decodeCareer(file.replace('"version":1','"version":20')))
 Date.now=()=>start+windowMs
 const next=decodeCareer(file).career
 assert.equal(openListings(next).length,12)
 assert.deepEqual(next.history,s.history)
 assert.equal(next.cash,s.cash)
}
Date.now=realNow
console.log(checks+' career round trips, reloaded trades, loans, new windows and bad file rejection passed.')

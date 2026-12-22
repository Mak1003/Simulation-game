// Run with Node 22+ using "node test.mjs".
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as E from './public/engine.js'
import { countries,steps } from './public/rules.js'
const feed=JSON.parse(readFileSync(new URL('./public/snapshot.json',import.meta.url)))
let count=0
for(const country of Object.keys(countries)){
 for (const role of ['agent','trader']){
  for (let id=0;id<E.products.length;id++)for(let payment=0;payment<E.terms.length;payment++)for(let ship=0;ship<E.shippingOptions.length;ship++){
   const s=E.newGame({country,city:countries[country].cities[0],role},'real')
   assert.equal(steps(s).length,5)
   const d=E.offer(s,feed,id,1,payment,ship)
   assert.equal(E.begin(s,d),false)
   s.docs=5
   const start=s.cash
   assert(E.begin(s,d))
   assert(!E.begin(s,d))
   E.advance(s,feed)
   E.advance(s,feed)
   assert.equal(s.deal.stage,2)
   E.advance(s,feed)
   assert.equal(s.deal.stage,2)
   E.setSpeed(s,'training')
   E.skip(s)
   E.advance(s,feed)
   assert.equal(s.deal.stage,3)
   if(payment===2){
    E.advance(s,feed)
    assert.equal(s.deal.stage,3)
    E.skip(s)
   }
   if(role==='agent')assert.equal(s.cash,start)
   E.advance(s,feed)
   const t=s.deal
   assert.equal(t.stage,4)
   assert(t.paid)
   if(!t.loss)assert.equal(t.net,d.profit)
   else assert(t.net<d.profit)
   const cash=E.round(start+s.ledger.reduce((v,item)=>v+item.amount,0))
   assert.equal(cash,s.cash)
   assert.equal(s.ledger[0].balance,s.cash)
   E.advance(s,feed)
   assert.equal(s.deal,null)
   assert.equal(s.history.length,1)
   assert.equal(E.level(s),2)
   count++
  }
 }
}
console.log(count,'complete cycles passed.')
const s=E.newGame({country:'US',city:'Port Azure',role:'trader'},'real')
s.docs=5
const d=E.offer(s,feed,0,1,2)
const jump=structuredClone(feed)
jump.fx.rates.EUR*=.9
E.begin(s,d)
E.advance(s,feed)
E.advance(s,feed)
E.skip(s)
E.advance(s,feed)
E.skip(s)
E.advance(s,jump)
assert(s.deal.net<d.profit)
const story={title:'Container shipping rates surge', time:Date.now()/1000-600}
assert(E.newsImpact({news:[story]}).pct>0)
story.title='Ocean rates likely to ease'
assert(E.newsImpact({news:[story]}).pct<0)
story.time-=604800
assert.equal(E.newsImpact({news:[story]}).pct,0)
console.log('FX sensitivity, news pricing and expiry passed.')

const old=Date.now
let current=old()
try{
 Date.now=()=>current
 const clockGame=E.newGame({country:'SG',city:'Straits End',role:'trader'},'real')
 clockGame.docs=5
 const job=E.offer(clockGame,feed,1,1,1)
 E.begin(clockGame,job)
 E.advance(clockGame,feed)
 E.advance(clockGame,feed)
 current+=24*3600*1000
 const restored=JSON.parse(JSON.stringify(clockGame))
 assert.equal(restored.deal.due-E.now(restored),(job.days-1)*E.day)
 E.setSpeed(restored,'training')
 current+=5000*(job.days-1)
 E.advance(restored,feed)
 assert.equal(restored.deal.stage,3)
}finally{Date.now=old}
console.log('Real-time persistence and clock switching passed.')

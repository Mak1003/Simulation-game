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

import * as C from './public/career.js'
import * as X from './public/exchange.js'
import {destination} from './public/district.js'

const random=Math.random
try {
 Date.now=()=>current
 for(const role of ['trader','agent'])for(const country of Object.keys(countries)){
   let player=E.newGame({role,country,city:countries[country].cities[0]},'real')
   assert(!C.borrow(player,100))
   assert(!C.transfer(player,100))
   for(let i=0;i<5;i++){
     assert.equal(destination(player),['hall','hall','hall','bank',role==='agent'?'office':'port'][i])
     if(i===1)assert(!C.apply(player,' '))
     assert(C.apply(player,i===1?'Horizon':''))
     assert(!C.apply(player,'Duplicate'))
     assert(!C.approve(player))
     player=JSON.parse(JSON.stringify(player))
     E.skip(player)
     assert(C.approve(player))
     assert(!C.approve(player))
     assert.equal(player.docs,i+1)
   }
   assert.equal(player.company,'Horizon '+countries[country].suffix)
   assert.equal(destination(player),'market')
   assert(!C.apply(player))
 }
 console.log('All 12 business application paths passed.')
 const career=()=>({...E.newGame({role:'trader',country:'US',city:'Port Azure'},'real'),docs:5})
 const active=career()
 const before=E.offer(active,feed,1)
 assert(E.begin(active,before))
 // An older saved game can still settle its original quote. New rent starts on migration.
 delete active.life
 delete active.filings
 delete active.bids
 for(const key of ['market','cargo','quote','forwarder','tariff'])delete active.deal[key]
 current+=45*E.day
 C.initCareer(active)
 assert(!C.payLivingCosts(active))
 assert(C.borrow(active,5000))
 assert(!C.repay(active))
 assert(!C.transfer(active,1))
 E.advance(active,feed)
 E.advance(active,feed)
 E.skip(active)
 E.advance(active,feed)
 E.advance(active,feed)
 assert.equal(active.deal.net,before.profit)
 assert.equal(active.cash,E.round(55000+before.profit))
 E.advance(active,feed)
 assert(!C.borrow(active,5000))
 assert(!C.transfer(active,NaN))
 assert(!C.transfer(active,1.111))
 assert(C.transfer(active,1000))
 const wallet=active.life.wallet
 const issued=active.loan.issued
 current+=issued+90*E.day-E.now(active)
 const debt=C.payoff(active)
 assert.equal(debt.interest,E.round(5000*(.12*90+.06*30)/365))
 assert(debt.late)
 assert(C.payLivingCosts(active))
 assert.equal(active.life.wallet,wallet-3*C.household(active).total)
 assert(!C.payLivingCosts(active))
 const reputation=active.life.reputation
 assert(C.repay(active))
 assert(!C.repay(active))
 assert.equal(active.life.reputation,reputation-5)
 assert.equal(active.cash,E.round(50000+before.profit-1000-debt.interest))
 assert.equal(active.cash,E.round(50000+active.ledger.reduce((n,t)=>n+t.amount,0)))
 console.log('Old save, interest, loan, wallet, reputation and cash separation passed.')

 const market=career()
 const live=structuredClone(feed)
 live.news=[{title:'New tariffs imposed on imports',time:current/1000}]
 const first=E.offer(market,live,0)
 assert.equal(first.dutyRate,.09)
 assert(X.negotiate(market,0,0,2))
 assert(!X.negotiate(market,0,0,5))
 assert(E.offer(market,live,0).gross>first.gross)
 assert(X.negotiate(market,0,1,8))
 assert(market.bids['0-1'].agreed<8)
 const week=X.cycle(market,0)
 E.advanceTo(market,week.ends)
 assert.notEqual(X.cycle(market,0).demand,week.demand)
 assert.equal(X.tariffEvent(live).points,2)
 current+=7*E.day+1
 assert.equal(X.tariffEvent(live).points,0)
 live.news=[{title:'Import duties cut by new agreement',time:current/1000}]
 assert.equal(X.tariffEvent(live).points,-1)
 assert.equal(X.load(5,3,1).count,3)
 assert.equal(X.load(5,3,2).count,2)
 assert.equal(X.load(4,5,1).count,2)
 assert.equal(X.load(0,1,0).count,0)
 console.log('Market cycles, negotiated prices, news expiry and container selection passed.')

 let settlements=0
 for(const role of ['agent','trader'])for(const id of [0,1])for(const pay of [0,1,2]){
   for(const supplier of [0,1])for(const buyer of [0,1])for(const box of [0,1,2])for(const badDebt of [true,false]){
     Math.random=()=>badDebt?0:.99
     const player={...career(),role}
     X.negotiate(player,id,buyer,2)
     const deal=E.offer(player,feed,id,1,pay,1,{supplier,buyer,box})
     assert.equal(deal.term.id,E.terms[id===1&&buyer?2:pay].id)
     assert(E.begin(player,deal))
     E.advance(player,feed)
     if(supplier){
       E.advance(player,feed)
       assert.equal(player.deal.stage,1)
       E.skip(player)
     }
     E.advance(player,feed)
     assert.equal(player.deal.stage,2)
     E.skip(player)
     E.advance(player,feed)
     if(buyer){
       assert.equal(player.deal.due,E.now(player)+30*E.day)
       assert(!player.ledger.some(t=>t.what==='Local customer payment'))
     }
     E.skip(player)
     E.advance(player,feed)
     const d=player.deal
     const loss=badDebt&&d.risk>0
     assert.equal(!!d.loss,loss)
     assert.equal(d.stage,4)
     if(loss&&id===0){
       assert.equal(d.received,d.invoice)
       if(role==='trader')assert.equal(d.net,E.round(E.round(d.local*.8)-d.cost))
       else assert.equal(d.net,d.profit)
     }else if(loss)assert(d.net<d.profit)
     else assert.equal(d.net,d.profit)
     assert.equal(player.cash,E.round(player.ledger.reduce((sum,t)=>sum+t.amount,50000)))
     E.advance(player,feed)
     assert.deepEqual(player.bids,{})
     settlements++
   }
 }
 console.log(settlements,'new contract and partial payment cases passed.')
} finally {
 Date.now=old
 Math.random=random
}

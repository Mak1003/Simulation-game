// Run with Node 22+ using "node test.mjs".
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as E from './public/engine.js'
import * as P from './public/partners.js'
import {listings,openListings,windowMs,periodAt,endsAt,syncMarket} from './public/listings.js'
import {countdown} from './public/market.js'
import { countries,steps } from './public/rules.js'
const feed=JSON.parse(readFileSync(new URL('./public/snapshot.json',import.meta.url)))
// Follow the same discovery and signing requirements as the interactive game.
function accept(s,d){
 syncMarket(s)
 assert(!E.begin(s,d))
 for(const step of ['find','introduce','reference'])assert(P.action(s,d,step))
 for(let attempt=0;attempt<2;attempt++){
  for(const step of P.checks){
   assert(P.action(s,d,step))
   if(P.evidence(s,d).failed)break
  }
  if(P.evidence(s,d).failed){
   assert(!P.action(s,d,'quote'))
   const pay=E.terms.findIndex(t=>t.id===d.term.id)
   const service=E.shippingOptions.findIndex(t=>t.name===d.sailing.name)
   d=E.offer(s,feed,d.id,d.size,pay,service,{...d.quote,supplier:1-d.quote.supplier})
   continue
  }
  assert(!E.begin(s,d))
  assert(P.action(s,d,'quote'))
  return d
 }
 throw Error('No eligible supplier')
}
let count=0
const old=Date.now
const marketStart=Date.UTC(2026,0,1)
for(let window=0;window<4;window++){
 Date.now=()=>marketStart+window*windowMs
 for(const country of Object.keys(countries)){
  for (const role of ['agent','trader']){
   for (const {id} of listings())for(let payment=0;payment<E.terms.length;payment++)for(let ship=0;ship<E.shippingOptions.length;ship++){
    const s=E.newGame({country,city:countries[country].cities[0],role},'real')
    assert.equal(steps(s).length,5)
    let d=E.offer(s,feed,id,1,payment,ship)
    assert.equal(E.begin(s,d),false)
    s.docs=5
    d=accept(s,d)
    const start=s.cash
    assert(E.begin(s,d))
    assert(!E.begin(s,d))
    E.advance(s,feed)
    if(d.quote.lead)E.skip(s)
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
    assert.equal(openListings(s).length,11)
    assert(!E.begin(s,d))
    assert.equal(E.offer(s,feed,id),null)
    assert.equal(E.level(s),2)
    count++
   }
  }
 }
}
Date.now=old
console.log(count,'complete cycles passed.')
const s=E.newGame({country:'US',city:'Port Azure',role:'trader'},'real')
s.docs=5
const d=accept(s,E.offer(s,feed,0,1,2))
const jump=structuredClone(feed)
jump.fx.rates.EUR*=.9
E.begin(s,d)
E.advance(s,feed)
E.skip(s)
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

let current=old()
try{
 Date.now=()=>current
 const clockGame=E.newGame({country:'SG',city:'Straits End',role:'trader'},'real')
 clockGame.docs=5
 const job=accept(clockGame,E.offer(clockGame,feed,1,1,1))
 E.begin(clockGame,job)
 E.advance(clockGame,feed)
 E.skip(clockGame)
 E.advance(clockGame,feed)
 current+=24*3600*1000
 const restored=JSON.parse(JSON.stringify(clockGame))
 assert.equal(restored.deal.due-E.now(restored),(job.days-1)*E.day)
 const switched=E.now(restored)
 E.setSpeed(restored,'training')
 assert.equal(E.now(restored),switched)
 current+=60000
 assert.equal(E.now(restored)-switched,E.day/24)
 current+=23*60000
 assert.equal(E.now(restored)-switched,E.day)
 current+=24*60000*(job.days-2)
 E.advance(restored,feed)
 assert.equal(restored.deal.stage,3)
 const arrived=E.now(restored)
 E.setSpeed(restored,'real')
 current+=60000
 assert.equal(E.now(restored),arrived+60000)

 // The last dispatch happened eight old Practice days after the anchor.
 // Only the ten real seconds since dispatch should use the slower clock.
 const legacy=structuredClone(clockGame)
 const departed=legacy.deal.depart
 legacy.clock={mode:'training',start:departed-8*E.day,stamp:current-50000}
 C.initCareer(legacy)
 assert.equal(E.now(legacy),departed+10*60000)
 assert.equal(legacy.deal.due,departed+job.days*E.day)
 current+=60000
 C.initCareer(legacy)
 assert.equal(E.now(legacy),departed+70*60000)
 assert.equal(legacy.life.periods,0)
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
 const career=()=>({...E.newGame({role:'trader',country:'US',city:'Port Azure'},'real'),docs:5,company:'Dock LLC'})
 const active=career()
 const before=accept(active,E.offer(active,feed,1))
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
 assert(!C.repay(active,active.cash+1))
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
 const {issued,apr}=active.loan
 current+=issued+90*E.day-E.now(active)
 const debt=C.payoff(active)
 assert.equal(debt.interest,E.round(5000*(apr*90+.06*30)/365))
 assert(debt.late)
 assert(C.payLivingCosts(active))
 assert.equal(active.life.wallet,wallet-3*C.household(active).total)
 assert(!C.payLivingCosts(active))
 const reputation=active.life.reputation
 assert(C.repay(active))
 assert(!C.repay(active))
 assert.equal(active.life.reputation,reputation-10)
 assert.equal(debt.fee,50)
 assert.equal(active.cash,E.round(50000+before.profit-1000-debt.interest-debt.fee))
 assert.equal(active.cash,E.round(50000+active.ledger.reduce((n,t)=>n+t.amount,0)))
 console.log('Old save, interest, loan, wallet, reputation and cash separation passed.')

 current=marketStart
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
 const window=X.cycle(0)
 E.advanceTo(market,window.ends+365*E.day)
 assert.deepEqual(X.cycle(0),window)
 assert.equal(X.tariffEvent(live).points,2)
 current+=7*E.day+1
 assert.equal(X.tariffEvent(live).points,0)
 live.news=[{title:'Import duties cut by new agreement',time:current/1000}]
 assert.equal(X.tariffEvent(live).points,-1)
 assert.equal(X.load(5,3,1,{cube:21,kg:3100}).count,3)
 assert.equal(X.load(5,3,2,{cube:21,kg:3100}).count,2)
 assert.equal(X.load(4,5,1,{cube:8,kg:5200}).count,2)
 assert.equal(X.load(0,1,0).count,0)
 console.log('Market cycles, negotiated prices, news expiry and container selection passed.')

 // Both supplier choices are available for products 0 and 1 in this window.
 current=marketStart+windowMs
 let settlements=0
 for(const role of ['agent','trader'])for(const id of [0,1])for(const pay of [0,1,2]){
   for(const supplier of [0,1])for(const buyer of [0,1])for(const box of [0,1,2])for(const badDebt of [true,false]){
     Math.random=()=>badDebt?0:.99
     const player={...career(),role}
     X.negotiate(player,id,buyer,2)
     const deal=accept(player,E.offer(player,feed,id,1,pay,1,{supplier,buyer,box}))
     assert.equal(deal.quote.supplier,supplier)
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

import * as B from './public/credit.js'
import {sky,clockChoices,season} from './public/weather.js'
import {bankUI} from './public/bank.js'

try{
 Date.now=()=>current
 const company=()=>({...E.newGame({role:'trader',country:'US',city:'Port Azure'},'real'),docs:5,company:'Dock LLC'})
 const settle=(p,quote)=>{
   assert(E.begin(p,accept(p,quote)))
   for(let i=0;i<4;i++){E.skip(p);E.advance(p,feed)}
   assert.equal(p.deal.stage,4)
   E.advance(p,feed)
   return p.history[0]
 }
 current=marketStart+12*windowMs
 for(const {id:i} of listings()){
   let p=company()
   const supplier=accept(structuredClone(p),E.offer(p,feed,i)).quote.supplier
   const list=E.offer(p,feed,i,1,1,1,{supplier})
   const key=i+'-'+supplier
   assert(!X.haggle(p,i,supplier,'accept'))
   assert(X.haggle(p,i,supplier,9))
   assert(!p.haggles[key].closed)
   const offered=p.haggles[key].counter
   p=JSON.parse(JSON.stringify(p))
   assert(!X.haggle(p,i,supplier,9))
   assert(X.haggle(p,i,supplier,'accept'))
   assert(!X.haggle(p,i,supplier,5))
   const quoted=E.offer(p,feed,i,1,1,1,{supplier})
   assert.equal(quoted.quote.discountBid,offered)
   assert.equal(E.offer(p,feed,i,1,1,1,{supplier:1-supplier}).quote.discountBid,0)
   if(offered){
     assert(quoted.profit>list.profit)
     assert.equal(quoted.gross,list.gross)
     assert(quoted.importDeal?quoted.inv<list.inv:quoted.local<list.local)
   }
   const result=settle(p,quoted)
   assert.equal(result.quote.discountBid,offered)
   assert.equal(result.net,quoted.profit)
   assert.deepEqual(p.haggles,{})
 }
 const firm=company()
 assert(X.haggle(firm,1,1,2))
 assert.equal(firm.haggles['1-1'].agreed,0)
 assert(X.haggle(firm,0,1,9))
 assert(X.haggle(firm,0,1,2))
 assert.equal(firm.haggles['0-1'].agreed,2)
 firm.financeQuote={id:0,key:listings()[0].key,size:1,pay:2,service:0,options:{supplier:1,box:1}}
 const contract=E.offer(firm,feed,0,1,2,0,firm.financeQuote.options)
 const evidence=bankUI({}).support(firm,feed,'stock','saved')
 assert.equal(evidence.budget,contract.invoice)
 assert(!B.borrow(firm,contract.invoice+.01,'stock',evidence))
 assert(B.borrow(firm,contract.invoice,'stock',evidence))
 assert(E.begin(firm,accept(firm,contract)))
 assert(!firm.financeQuote)
 assert(!X.haggle(firm,0,0,2))
 assert.equal(B.availableForDebt(firm),E.round(firm.cash-contract.invoice-contract.logistics-contract.duty-contract.tax))
 const reserve=company()
 assert(B.borrow(reserve,5000))
 const order=E.offer(reserve,feed,0,1,2)
 assert(C.transfer(reserve,E.round(reserve.cash-order.required)))
 assert(E.begin(reserve,accept(reserve,order)))
 assert.equal(B.availableForDebt(reserve),0)
 assert(!B.repay(reserve,1))
 console.log('Twelve vendor offers, negotiated invoices, quote evidence and reserves passed.')

 const p=company()
 assert(!B.borrow(p,1,'personal'))
 assert(!B.borrow(p,1,'freight'))
 assert(!B.borrow({...p,role:'agent'},100,'stock',{budget:500}))
 assert(!B.borrow({...p,company:''},10))
 assert(!B.borrow({...p,history:[{net:-2},{net:-1},{net:-1}]},1))
 assert(!B.borrow(p,B.creditTerms(p).limit+.01))
 const apr=B.creditTerms(p).apr
 p.life.wallet=-1
 assert.equal(B.creditTerms(p).apr,E.round(apr+.02))
 assert(C.transfer(p,1))
 assert(B.borrow(p,5000))
 assert(!C.transfer(p,50000))
 assert.equal(B.drawable(p),49999)
 current+=10*E.day
 const first=B.payoff(p)
 assert(B.repay(p,E.round(1000+first.interest)))
 assert.equal(p.loan.amount,4000)
 current+=50*E.day
 assert.equal(B.payoff(p).interest,E.round(4000*apr*50/365))
 assert(!B.syncCredit(p))
 assert(B.repay(p))
 assert.equal(p.credit.score,725)
 assert.equal(p.credit.repaid,1)
 const arrears=company()
 assert(B.borrow(arrears,5000))
 current+=60*E.day+1
 assert(B.syncCredit(arrears))
 assert.equal(arrears.credit.score,685)
 assert(!C.transfer(arrears,100))
 current+=30*E.day-1
 assert(B.syncCredit(arrears))
 assert.equal(B.payoff(arrears).fee,50)
 assert(B.repay(arrears,20))
 assert.equal(B.payoff(arrears).fee,30)
 assert(B.repay(arrears,30))
 assert.equal(B.payoff(arrears).fee,0)
 current+=30*E.day
 assert(B.syncCredit(arrears))
 assert.equal(arrears.loan.level,3)
 assert(B.repay(arrears))
 assert(!B.borrow(arrears,100))
 current+=30*E.day
 assert(B.borrow(arrears,100))
 const overdue=company()
 // A pre-upgrade loan can cross every stage in a single offline period.
 delete overdue.credit
 overdue.loan={amount:5000,apr:.12,issued:current,due:current+60*E.day}
 overdue.cash+=5000
 current+=150*E.day
 C.initCareer(overdue)
 assert.equal(overdue.loan.level,4)
 assert.equal(overdue.credit.score,540)
 assert.equal(overdue.credit.defaults,1)
 assert.equal(overdue.life.reputation,10)
 assert.equal(overdue.credit.late,1)
 const restored=C.initCareer(JSON.parse(JSON.stringify(overdue)))
 assert(!B.syncCredit(restored))
 assert.deepEqual(restored,overdue)
 const payment=settle(restored,E.offer(restored,feed,1))
 assert(payment.net>0)
 assert.equal(payment.collected,E.round(payment.net*.3))
 assert.equal(restored.cash,E.round(55000+payment.net-payment.collected))
 assert.equal(restored.loan.paid,payment.collected)
 assert(B.repay(restored))
 assert.equal(restored.credit.blockedUntil,E.now(restored)+90*E.day)
 assert(!B.borrow(restored,1))
 current+=90*E.day
 assert(!B.borrow(restored,1))
 for(let n=0;n<15;n++){
   current+=windowMs
   syncMarket(restored)
   settle(restored,E.offer(restored,feed,1))
 }
 assert.equal(restored.credit.score,600)
 assert(B.borrow(restored,100))
 console.log('Underwriting, partial repayment, arrears, collections, recovery and loan migration passed.')

 assert.equal(season('AU',1),'Summer')
 assert.equal(season('US',1),'Winter')
 assert.equal(season('IN',7),'Monsoon')
 assert.equal(season('SG',12),'NE monsoon')
 const inPort={country:'IN'}
 assert.equal(sky(inPort,Date.parse('2026-12-24T17:30Z')).time,'23:00')
 assert.equal(sky(inPort,Date.parse('2026-12-24T17:30Z')).phase,'night')
 assert.equal(sky(inPort,Date.parse('2026-05-31T18:30Z')).kind,'rain')
 for(const country of Object.keys(countries)){
  for(const start of ['2026-03-08T01:30Z','2026-10-31T23:20Z','2026-12-31T20:15Z']){
   current=Date.parse(start)
   const timed={...company(),country}
   const choices=clockChoices(timed)
   for(const [,t] of choices)assert(t>current)
   assert.deepEqual(choices.slice(0,4).map(([,t])=>sky(timed,t).phase),['dawn','day','dusk','night'])
   const next=sky(timed,choices[4][1])
   assert.equal(next.time,'12:00')
   assert.notEqual(next.season,sky(timed).season)
  }
 }
 console.log('Six port clocks, daylight saving, time jumps and seasonal transitions passed.')
}finally{Date.now=old}

try{
 const noon=Date.UTC(2026,0,1,12)
 let wall=noon-windowMs
 Date.now=()=>wall
 assert.equal(windowMs,12*60*60*1000)
 assert.equal(countdown(), '12:00:00')
 const trader=()=>({...E.newGame({country:'IN',role:'trader',city:'Navira Bay'},'training'),docs:5,company:'Otter Pvt Ltd'})
 const sample=trader()
 const before=openListings(sample)
 assert.equal(endsAt(periodAt()),noon)
 assert(X.haggle(sample,0,0,2))
 assert(X.negotiate(sample,0,0,2))
 const original=E.offer(sample,feed,0)
 sample.financeQuote={id:0,key:original.market.key,size:1,pay:1,service:1,options:{}}
 const active=trader()
 assert(E.begin(active,accept(active,E.offer(active,feed,1))))
 const signed=structuredClone(active.deal)
 E.advanceTo(sample,E.now(sample)+900*E.day)
 wall=noon-1
 assert.equal(countdown(),'00:00:01')
 assert.deepEqual(openListings(sample),before)
 assert.deepEqual(C.initCareer(JSON.parse(JSON.stringify(sample))),sample)
 assert(!syncMarket(sample))
 wall=noon
 assert.equal(countdown(),'12:00:00')
 assert.equal(endsAt(periodAt()),noon+windowMs)
 assert(!E.begin(sample,original))
 assert(!bankUI({}).support(sample,feed,'stock','saved'))
 assert(!E.offer(sample,feed,0).quote.bid)
 assert(syncMarket(sample))
 assert(!sample.financeQuote)
 assert.deepEqual(sample.haggles,{})
 assert.deepEqual(sample.bids,{})
 assert(!syncMarket(sample))
 assert(syncMarket(active))
 assert.deepEqual(active.deal,signed)
 E.advance(active,feed)
 E.skip(active)
 E.advance(active,feed)
 E.skip(active)
 E.advance(active,feed)
 E.advance(active,feed)
 E.advance(active,feed)
 assert.equal(active.history[0].market.key,signed.market.key)
 assert.equal(openListings(active).length,12)
 const all=trader()
 for(const item of openListings(all)){
  assert(E.begin(all,accept(all,E.offer(all,feed,item.id))))
  for(let stage=0;stage<5;stage++){E.skip(all);E.advance(all,feed)}
  assert(!X.negotiate(all,item.id,0,2))
  assert(!X.haggle(all,item.id,0,2))
 }
 assert.equal(openListings(C.initCareer(JSON.parse(JSON.stringify(all)))).length,0)
 wall+=windowMs
 assert.equal(openListings(C.initCareer(JSON.parse(JSON.stringify(all)))).length,12)
 console.log('Real-time boundaries, expired offers, sold-out boards and signed contract persistence passed.')
}finally{Date.now=old}

// Compare the actual order details, independently of the listing identifier.
const signatures=new Set()
const latest=new Map()
for(let period=periodAt(marketStart);period<periodAt(marketStart)+7300;period++){
 const items=listings(period)
 assert.equal(items.length,12)
 assert.equal(items.filter(item=>item.way==='Import').length,6)
 for(const item of items){
  const signature=[item.product,item.port,item.qty,item.unit].join('|')
  assert(!signatures.has(signature))
  signatures.add(signature)
  const previous=latest.get(item.product)
  if(previous){
   assert.equal(period-previous.period,4)
   assert.notEqual(item.port,previous.port)
   assert.notEqual(item.qty,previous.qty)
   assert.notEqual(item.unit,previous.unit)
  }
  latest.set(item.product,{...item,period})
 }
}
assert.equal(latest.size,48)
console.log(signatures.size,'distinct order combinations across 7,300 refreshes passed.')

try{
 let time=marketStart
 Date.now=()=>time
 const newTrader=()=>({...E.newGame({country:'IN',role:'trader',city:'Navira Bay'},'real'),docs:5,company:'Harbor Traders Pvt Ltd'})
 const p=newTrader()
 const first=E.offer(p,feed,0)
 assert(!P.action(p,first,'reference'))
 assert(!P.action(p,first,'introduce'))
 assert(P.action(p,first,'find'))
 assert(P.action(p,first,'catalogue'))
 assert(!P.action(p,first,'reference'))
 assert(P.action(p,first,'introduce'))
 assert(!P.action(p,first,'bank'))
 assert(P.action(p,first,'reference'))
 assert(!P.action(p,first,'sample'))
 assert(P.action(p,first,'registration'))
 const resumed=C.initCareer(JSON.parse(JSON.stringify(p)))
 assert(P.action(resumed,first,'bank'))
 assert(!P.action(resumed,first,'quote'))
 assert(P.action(resumed,first,'sample'))
 assert(P.action(resumed,first,'quote'))
 assert(P.canSign(resumed,first))
 assert(!P.canSign(resumed,E.offer(resumed,feed,0,1,1,1,{supplier:1})))
 assert(!P.canSign(resumed,E.offer(resumed,feed,0,1,1,1,{buyer:1})))
 const revised=E.offer(resumed,feed,0,1,1,2)
 assert(!E.begin(resumed,revised))
 assert(P.action(resumed,revised,'quote'))
 assert(!P.canSign(resumed,first))
 assert(E.begin(resumed,revised))
 assert(resumed.deal.records.includes('Buyer quotation accepted'))
 for(let i=0;i<5;i++){E.skip(resumed);E.advance(resumed,feed)}
 const name=first.quote.buyerName
 const entry=resumed.contacts['buyer:'+name]
 assert.equal(entry.status,'Paid in full')
 const oldSave=structuredClone(resumed)
 delete oldSave.contacts
 C.initCareer(oldSave)
 assert.equal(oldSave.contacts['buyer:'+name].at,oldSave.history[0].end)
 assert.equal(oldSave.contacts['buyer:'+name].status,'Paid in full')
 assert.equal(P.relationship(resumed,name).good,1)
 assert(P.paymentRisk(resumed,name,20)<P.paymentRisk(p,name,20))
 assert(!P.matches(resumed,entry).some(({item})=>item.id===first.id))
 time+=windowMs
 syncMarket(resumed)
 assert.deepEqual(resumed.research,{})
 assert(P.matches(resumed,entry).length>0)
 const repeat=E.offer(resumed,feed,0)
 const reconnect=P.evidence(resumed,repeat)
 assert(reconnect.known&&!reconnect.lead.reply&&!reconnect.cleared)
 assert(P.action(resumed,repeat,'introduce'))
 assert(!P.action(resumed,repeat,'quote'))
 assert(!P.canSign(resumed,revised))
 const issues=new Set()
 for(const item of listings()){
  for(const supplier of [0,1]){
   const s=newTrader()
   const d=E.offer(s,feed,item.id,1,1,1,{supplier,buyer:1})
   for(const step of ['find','introduce','reference'])assert(P.action(s,d,step))
   for(const step of P.checks){
    assert(P.action(s,d,step))
    const {failed}=P.evidence(s,d)
    if(failed){
     issues.add(failed)
     assert(!P.action(s,d,'quote'))
     assert(!E.begin(s,d))
     const fallback=E.offer(s,feed,item.id,1,1,1,{supplier:1-supplier,buyer:1})
     assert(!P.evidence(s,fallback).cleared)
     for(const check of P.checks)assert(P.action(s,fallback,check))
     assert(P.action(s,fallback,'quote'))
     assert(P.canSign(s,fallback))
     break
    }
   }
  }
 }
 assert.deepEqual([...issues].sort(),['bank','registration','sample'])
 const stale=newTrader()
 const q=accept(stale,E.offer(stale,feed,1))
 time+=windowMs
 assert(!E.begin(stale,q))
 assert(!P.action(stale,q,'find'))
 C.initCareer(stale)
 assert.deepEqual(stale.research,{})
 assert(Object.keys(stale.contacts).length>=2)
 console.log('Buyer outreach, references, supplier holds, quote changes, contacts and expiry passed.')
}finally{Date.now=old}

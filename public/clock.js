export const day=86400000
export const practiceMinutes=24
export const speed={real:day,training:practiceMinutes*60000}
export const dayLength=mode=>mode==='training'?practiceMinutes+' minutes':'24 hours'
export const round=n=>Math.round(n*100)/100
export const now=s=>s.clock.start+(Date.now()-s.clock.stamp)*day/speed[s.clock.mode]
export function newClock(mode){
 const stamp=Date.now()
 return {mode,start:stamp,stamp,dayMs:speed[mode]}
}
export function restoreClock(s){
 const c=s.clock
 if(c.mode!=='training'||c.dayMs===speed.training)return
 // Old saves had no timestamp for closing the tab. Keep completed events
 // on the old timeline and count the time since the last one at the new rate.
 const d=s.deal
 const last=Math.max(c.start,s.ledger[0]?.date||0,s.history[0]?.end||0,
   s.pending?.submitted||0,...Array.from(s.filings||[],f=>f?.due||0),
   d?.stage===1&&d.due&&d.quote?.lead?d.due-d.quote.lead*day:0,
   d?.start||0,d?.depart||0,d?.delivered||0,d?.end||0,
   s.loan?.issued||0,s.loan?.lastPayment||0,s.credit?.events?.[0]?.date||0,
   s.life?s.life.start+s.life.periods*30*day:0)
 const previousDayMs=c.dayMs??5000
 c.stamp=Math.min(Date.now(),c.stamp+Math.round((last-c.start)*previousDayMs/day))
 c.start=last
 c.dayMs=speed.training
}
export function setSpeed(s,mode) {
 s.clock={...newClock(mode),start:now(s)}
}
export function skip(s) {
 advanceTo(s,s.pending?.due??s.deal?.due)
}
export function advanceTo(s,due){
 if(Number.isFinite(due)&&due>now(s)) s.clock={...s.clock,start:due,stamp:Date.now()}
}
export function post(s,what,amount,shipment=true){
 if(!amount)return
 s.cash=round(s.cash+amount)
 s.ledger.unshift({what,amount:round(amount),balance:s.cash,n:shipment?s.deal.number:'',date:now(s)})
}

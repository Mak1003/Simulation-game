export const speed={real:86400000,training:5000}
export const day=86400000
export const round=n=>Math.round(n*100)/100
export const now=s=>s.clock.start+(Date.now()-s.clock.stamp)*day/speed[s.clock.mode]
export function setSpeed(s,mode) {
 s.clock={mode,start:now(s),stamp:Date.now()}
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

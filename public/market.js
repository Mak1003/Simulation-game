import {person,icon} from './art.js'
import {offer,products} from './engine.js'
import {destination,objective} from './district.js'

const stalls=[
 ['Mina','Stationery',1,'Our local print shop supplies retailers in Rotterdam. Pens or notebooks?'],
 ['Bruno','Travel',3,'I pack travel goods for Japan. Need a fast shipment or a better price?'],
 ['Zuri','Glassware',5,'My glassworks ships to Hamburg. Remember to allow for weight and packing.'],
 ['Amir','Textiles',0,'I represent mills in İzmir. You can source a lot here for local resale.'],
 ['Sofia','Ceramics',2,'Our Portuguese workshops make tableware. Check food safety rules before you buy.'],
 ['Hugo','Hardware',4,'I represent two suppliers in Busan. Check the grade and load weight on both lots.']
]
const stallOf=id=>stalls.findIndex(([, ,n])=>n===id%6)
const point=i=>[16.5+(i%3)*33.5,i<3?49:95]
const portrait=i=>`<div class="portrait" style="--px:${[10,49.5,90][i%3]}%;--py:${i<3?18:70}%" aria-hidden="true"></div>`
export function marketView({btn,money,num,primary,esc}){
 function scene(s){
  const [x,y]=s.stall==null?[33,95]:point(s.stall)
  return `<section id="bazaar" aria-label="Wholesale market">
    <div class="scenery"></div>
    ${stalls.map(([name,label],i)=>`<button data-act="stall:${i}" style="--x:${point(i)[0]}%;--y:${i<3?10:50}%" class="booth" aria-label="Visit ${name} · ${label} · ${i<3?'Export':'Import'}">
    <span><small class="${i<3?'out':'in'}">${i<3?'Export':'Import'}</small>${label}</span></button>`).join('')}
    <div id="walker" style="left:${x}%;top:${y}%" aria-hidden="true">${person(s.sex==='Female')}</div>
   </section>
   <div class="market-bar">
    ${btn('go:city',icon('back')+' City')}
    <div class="grow"><h2>Harbor market</h2><p class="small">Choose a stall to meet the vendor and negotiate.</p></div>
    <div class="market-wallet"><span class="meta">${esc(s.name)}</span><b class="mint">${money(s.cash)}</b></div>
    ${btn('catalog',icon('book')+' Trade board')}
    ${btn('almanac','<span class="local-time"></span>','secondary season-button')}
    ${s.docs<5||s.deal?btn('go:'+destination(s),objective(s)+icon('arrow'),'secondary gold'):''}
   </div>`
 }
 function dialog(s,feed,i){
   const [name,label,first,line]=stalls[i]
   const imp=i>=3
   const goods=[first,first+6].map(id=>{
     const d=offer(s,feed,id)
     const cost=imp?d.invoice:d.local
     return btn('meet:'+id,`<div class="grow"><h3>${d.product}</h3><p>${num(d.qty,0)} units · ${d.port}</p><p class="mint">${money(cost,true)} per lot</p></div>${icon('chevron')}`,'tile')
   }).join('')
   return {title:name+' · '+label,body:`<div class="vendor row">${portrait(i)}<div class="grow"><strong class="gold">${imp?'Import representative':'Local producer'}</strong><p>“${line}”</p></div></div>
     <p class="small muted">Indicative source prices for one lot, before freight and taxes.</p>${goods}
     ${s.docs<5?'<p>Complete setup to negotiate and sign.</p>':s.deal?'<p>Close your current file to negotiate a new deal.</p>':''}
     ${btn('close','Visit another vendor','textbtn')}`}
 }
 function bargain(s,feed,id,supplier){
   const i=stallOf(id),[name]=stalls[i]
   const d=offer(s,feed,id,1,1,1,{supplier})
   const cost=d.importDeal?d.invoice:d.local
   const bid=s.haggles?.[id+'-'+supplier]
   const canTrade=s.docs===5&&!s.deal
   const other=offer(s,feed,id,1,1,1,{supplier:1-supplier}).quote
   let reply='What discount are you looking for? I can quote a percentage off today’s source price.'
   if(bid){
     reply=bid.closed?(bid.agreed===bid.ask?`Agreed. You get ${bid.agreed}% off.`:bid.agreed?`My best price is ${bid.agreed}% off. That’s final.`:'I can only offer the listed price.'):
       `I can’t do ${bid.ask}%. ${bid.counter?'I can offer '+bid.counter+'% off.':'I’m holding at list price.'} You can make one last offer.`
   }
   return {title:d.product,body:`<div class="vendor row">${portrait(i)}<div class="grow"><h3>${name} · ${d.quote.sellerName}</h3><p aria-live="polite">“${reply}”</p></div></div>
     <div class="note"><div class="between"><b>${d.way} · ${num(d.qty,0)} units</b><b class="mint">${money(cost,true)}</b></div>
      <p class="small">${d.spec}</p><p class="small">${supplier?'5 days to prepare · 4% stock discount':'Ready to ship'}${bid?.agreed?' · Extra '+bid.agreed+'% agreed':''}</p></div>
     ${canTrade&&!bid?.closed?`<strong>Ask for a discount</strong><div class="row">${[2,5,9].filter(v=>!bid||v<bid.ask).map(v=>btn('haggle:'+v,v+'% off','secondary grow')).join('')}</div>
       ${bid?btn('haggle:accept',bid.counter?'Accept '+bid.counter+'% off':'Accept list price'):''}
       <p class="small muted">Supplier costs and your reputation affect the reply. Your second request settles the discount. It stays with this supplier and product until you close a shipment.</p>`:''}
     ${btn('switchvendor:'+other.supplier,(supplier?'Compare ready stock':'Compare slower stock')+' · '+other.sellerName,'textbtn small')}
     ${canTrade?primary('reviewquote','Choose buyer & shipping',!!bid&&!bid.closed):'<p class="gold">Finish setup and close any open shipment to trade.</p>'}
     ${btn('browse:'+i,icon('back')+' Other products','textbtn small')}`}
 }
 return {scene,dialog,bargain}
}

export function visitStall(s,i,motion,done){
 const walker=document.getElementById('walker')
 if(!walker||walker.classList.contains('walking'))return
 const [x,y]=s.stall==null?[33,95]:point(s.stall),[u,v]=point(i)
 const finish=()=>{
   if(!walker.isConnected)return
   walker.classList.remove('walking')
   Object.assign(walker.style,{left:u+'%',top:v+'%'})
   s.stall=i
   done()
 }
 if(!motion||i===s.stall)return finish()
 const path=[[x,y]]
 if(y!==v){
   const lane=x+u>100?67:32.5
   path.push([lane,y],[lane,v])
 }
 path.push([u,v])
 walker.classList.add('walking')
 walker.classList.toggle('left',u<x)
 walker.animate(path.map(([left,top])=>({left:left+'%',top:top+'%'})),{duration:y===v?470:850}).onfinish=finish
}
export function navigateStalls(e){
 const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
 const key=keys.indexOf(e.key)
 if(key<0)return
 const booths=[...document.querySelectorAll('.booth')]
 const i=booths.indexOf(document.activeElement)
 booths[i<0?0:(i+[-1,1,-3,3][key]+6)%6].focus()
 e.preventDefault()
}

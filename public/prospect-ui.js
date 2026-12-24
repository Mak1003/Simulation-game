import {icon} from './art.js'
import {tradeTimer} from './market.js'
import {channels,evidence,relationship,matches} from './partners.js'

export function prospectUI({btn,primary,esc,num,money,date,row}){
 const link=(id,label)=>btn(id,label,'textbtn small')
 const notice=(message,style='gold')=>`<p class="small ${style}" role="status">${message}</p>`
 const stepTitle=['Find buyers','Check supplier','Send quote']
 function progress(d,step){
   return `<div class="pipeline">${stepTitle.map((name,i)=>`<span class="${i===step?'here':i<step?'done':''}">${i<step?icon('check'):i+1} ${name}</span>`).join('')}</div>
    <div class="between small"><strong>${d.product} · ${d.way}</strong><span>${tradeTimer()} left</span></div>`
 }
 const salesTerms=d=>d.quote.buyer?'Net 30':d.importDeal?'On delivery':d.term.name
 const salesPrice=d=>d.importDeal?money(d.local,true):money(d.inv,true,d.foreign)+' '+d.foreign
 function discover(s,pair){
   const d=pair[0]
   return progress(d,0)+`<h3>${d.importDeal?'Find a local customer':'Find an overseas buyer'}</h3>
     <p class="small">${d.to} · ${num(d.qty,0)} units. Explore both channels to compare prices and credit terms.</p>`+
   pair.map(t=>{
     const v=evidence(s,t),b=t.quote.buyer
     const label=v.found?esc(t.quote.buyerName):b?'Meet a distributor':'Search buyer requests'
     const detail=v.found?`${salesTerms(t)} · ${salesPrice(t)}`:b?'Higher price · 30 days to pay':'Standard price · flexible enquiries'
     const state=v.lead.reference?'Reference reviewed':v.lead.reply?'Quotation requested':v.lead.catalogue?'Details needed':v.known?'Saved contact':'View enquiry'
     return btn('prospect:'+b,`${icon(b?'stall':'book')}<div class="grow"><div class="meta gold">${channels[b]}</div><h3>${label}</h3><p>${detail}</p>${v.found?`<p class="mint">${state}</p>`:''}</div>${icon('chevron')}`,'tile prospect')
   }).join('')+`<p class="small muted">All contacts and messages are fictional. No email leaves the game.</p>`+link('backvendor','Return to supplier')
 }
 function enquiry(s,d){
   const q=d.quote,{lead,history,required,years}=evidence(s,d)
   const {good,short,rating}=history
   const name=esc(q.buyerName)
   const profile=`<div class="note"><div class="meta gold">${channels[q.buyer]} · ${years} years trading</div><h3>${name}</h3>
    <p class="small">${d.to} · ${salesTerms(d)}</p>
    ${history.orders?`<p class="small">With you · ${good} paid in full · ${short} shortfalls</p>`:''}</div>`
   const intro=`We represent ${esc(s.company)}. We can supply ${num(d.qty,0)} units of ${d.product.toLowerCase()} to ${d.to}. Please confirm your requirements and payment terms.`
   const response=`<div class="note"><div class="meta mint">Reply · ${name}</div>
     <p>“Please quote ${d.product.toLowerCase()} in lots of ${num(d.qty/d.size,0)} units. ${q.buyer?'We pay 30 days after delivery.':d.importDeal?'We pay on delivery.':'We can discuss payment terms.'} ${required?'We need a sample before we approve the order.':'We can use the agreed specification again.'}”</p></div>`
   const report=`<div class="note"><h3>Trade reference</h3>
    <p class="small">${['All 12 recent invoices paid on time.','Two late payments in the last 12 invoices.','Four late payments and one partial payment in the last 12 invoices.'][rating]}</p>
    <p class="small">${d.risk?`At the current terms, the simulated chance of a 20% shortfall is ${d.risk}%.`:'Current terms carry no modeled buyer credit exposure.'}</p>
    ${rating===2?notice('Caution · Compare another buyer or ask for secured terms.','negative'):''}</div>`
   return progress(d,0)+profile+(lead.reply?response+(lead.reference?
     report+primary('vet','Select buyer'):btn('research:reference',icon('document')+' Check trade reference')):
    `<div class="note"><div class="meta">Introduction · simulated email</div><p class="small">${intro}</p></div>
    ${lead.catalogue?notice('Buyer reply · A catalogue alone is too general. Please confirm the product, volume and destination.'):''}
    ${primary('research:introduce','Send introduction')}
    ${lead.catalogue?'':link('research:catalogue','Send a general catalogue instead')}`)+link('discover','Compare buyers')
 }
 function verification(s,d,other){
   const q=d.quote,v=evidence(s,d)
   const {vendor,required,failed}=v
   const result=(key,title,details,label)=>{
     const done=vendor[key]
     return `<div class="note"><div class="between"><strong>${title}</strong>${done?`<b class="${failed===key?'negative':'mint'}">${failed===key?'Hold':'Match'}</b>`:''}</div>
      <p class="small">${details}</p>${done||failed?'':btn('research:'+key,label,'secondary audit-action')}</div>`
   }
   const registration=result('registration','Company registry',vendor.registration?
    `${v.reg} is registered to ${esc(v.registryName)}.`:`Search the independent register for ${v.reg} and compare the legal name to the invoice.`,'Look up company')
   const bank=vendor.registration&&failed!=='registration'?result('bank','Payment instructions',vendor.bank?
    `The bank names ${esc(v.payee)} as beneficiary. The supplier’s registered switchboard confirms only its own company account.`:
    'Call the number in the registry and check the beneficiary with the bank independently of the invoice email.','Verify beneficiary'):''
   const sample=vendor.bank&&failed!=='bank'?result('sample','Product sample',vendor.sample?
    failed==='sample'?'The sample failed the agreed specification. The buyer rejected it.':'The buyer approved the pre-production sample. Inspect the production lot separately.':
    (required?'The buyer requires a sample. ':'Repeat buyer · optional sample. ')+d.spec,'Send sample for review'):''
   const warning={registration:'The legal names differ. Hold the order until ownership and authority are independently confirmed.',
      bank:'The beneficiary differs from the supplier. Do not pay the third party. Use a different supplier.',
      sample:'Do not ship goods that failed the agreed specification. Source another sample.'}
   return progress(d,1)+`<div class="note"><div class="meta gold">Supplier invoice</div><h3>${esc(q.sellerName)}</h3>
     <p class="small">${d.from} · ${v.reg}</p><p class="small">Buyer · ${esc(q.buyerName)}</p></div>`+
    registration+bank+sample+(failed?notice(warning[failed],'negative'):v.cleared?primary('termsheet','Price this order'):'')+
    btn('altsource',`<div class="grow">Switch to ${esc(other.quote.sellerName)}<p>${other.quote.lead?'5 days to prepare':'Ready stock'} · ${money(other.importDeal?other.invoice:other.local,true)}</p></div>${icon('chevron')}`,'tile')+
    link('discover','Change buyer')+`<p class="small muted">These are simulated checks. Registry, bank and sample matches cannot guarantee delivery.</p>`
 }
 function summary(s,d){
   const v=evidence(s,d)
   return `<div class="note"><div class="between"><h3>${esc(d.quote.sellerName)}</h3>${link('vet','Review')}</div>
    <p class="small mint">${icon('check')} Registry and beneficiary matched${v.vendor.sample?' · sample approved':''}</p>
    <div class="between"><strong>${esc(d.quote.buyerName)}</strong>${link('discover','Change buyer')}</div>
    <p class="small">${salesTerms(d)} · ${salesPrice(d)}</p></div>`
 }
 function quotation(s,d){
   const accepted=evidence(s,d).accepted
   return `<div class="note"><div class="meta gold">${accepted?'Buyer acceptance':'Sales quotation'} · ${esc(d.quote.buyerName)}</div>
     <p>${num(d.qty,0)} units · ${salesPrice(d)} · ${salesTerms(d)}</p>
     <p class="small">${d.importDeal?'Local delivery · '+d.to:d.incoterm}</p>
     ${accepted?notice('“We accept the price and terms. Please send the contract.”','mint'):notice('Send this quotation in-game. Changes to the order require a fresh acceptance.')}</div>`+
     (accepted?primary('sign',d.agent?'Accept mandate':'Sign contract',d.required>s.cash):primary('research:quote','Send quotation'))
 }
 function book(s){
   const list=Object.values(s.contacts||{}).sort((a,b)=>b.at-a.at)
   return `<div class="between"><h3>Business contacts</h3><span class="gold">${list.length}</span></div>
    <p class="small">${list.length?'Contacts stay here after orders expire. Review fresh documents for every new deal.':'Meet buyers at the market and check suppliers to start your contact book.'}</p>
    ${btn('catalog',icon('stall')+' Browse trade opportunities')}
    ${list.map(entry=>{
      const buyer=entry.role==='buyer'
      const rel=relationship(s,entry.name)
      const orders=buyer?rel.orders:s.history.filter(d=>d.quote?.sellerName===entry.name).length
      return `<details class="note"><summary>${esc(entry.name)} · ${buyer?'Buyer':'Supplier'}</summary>
       <p class="small">${esc(entry.location)} · ${date(entry.at)}</p>
       <p class="small">${esc(entry.product)} · ${esc(entry.status)}</p>
       ${row('Closed shipments',orders)}${buyer?row('Payment shortfalls',rel.short,rel.short?'negative':''):''}
       ${matches(s,entry).map(({item,index})=>`<p>${link('reconnect:'+entry.role+'-'+item.id+'-'+index,'Live offer · '+item.product+' '+icon('arrow'))}</p>`).join('')}</details>`
    }).join('')}`
 }
 return {discover,enquiry,verification,summary,quotation,book,progress}
}

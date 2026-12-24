import {countries} from './rules.js'
import {places} from './city.js'
import {destination} from './district.js'
import {fileLimit,decodeCareer,encodeCareer} from './backup.js'

const helpURL='https://github.com/Mak1003/Simulation-game/issues/new'
export function betaUI({btn,show,esc,external,download,player,install}){
 let pending
 function saveFile(){
   download('Tilt-Otter-'+new Date().toISOString().slice(0,10)+'.json',encodeCareer(player()),'application/json')
 }
 function backups(){
   pending=null
   const s=player()
   show('Career backup',`
    ${s?`<div class="note"><h3>${esc(s.name)}</h3><p>${esc(s.city)} · ${s.docs} of 5 filings · ${s.history.length} trades closed</p></div>
    ${btn('exportcareer','Download save','primary')}`:''}
    <p>To switch browsers or devices, download your save and open it here on the other device. Your career and game clock travel together.</p>
    <p class="small muted">Keep your file private. It includes your fictional names, business records and finances. Only open your own backups.</p>
    <input id="career-file" type="file" accept=".json,application/json" hidden>
    ${btn('pickcareer','Open save file')}
    <p role="alert" class="negative" id="backup-error" hidden></p>
    ${btn('settings','Back to settings','textbtn')}`)
   const input=document.getElementById('career-file')
   input.onchange=async()=>{
     const file=input.files[0]
     if(!file)return
     try{
       if(file.size>fileLimit)throw Error()
       const data=decodeCareer(await file.text())
       if(!input.isConnected||!input.closest('dialog').open)return
       pending=data.career
       show('Restore career?',`<div class="note"><h3>${esc(pending.name)}</h3>
        <p>${esc(pending.city)} · ${countries[pending.country].label} · ${pending.role==='trader'?'Trader':'Sales agent'}</p>
        <p>${pending.history.length} trades closed · ${pending.docs} filings</p>
        <p class="small muted">Saved ${new Date(data.savedAt).toLocaleString()}</p></div>
        <p>Time away still counts toward bills and repayment deadlines.</p>
        ${s?`<p class="gold">Restoring will replace ${esc(s.name)}’s career in this browser.</p>${btn('exportcareer','Download current career')}`:''}
        ${btn('restorecareer',s?'Replace current career':'Restore career','primary')}${btn('backups','Cancel')}`)
     }catch{
       if(!input.isConnected)return
       input.value=''
       const error=document.getElementById('backup-error')
       error.hidden=false
       error.textContent='This file could not be opened. Choose a Tilt Otter JSON backup up to 8 MB. Your current progress is unchanged.'
     }
   }
 }
 function briefing(){
   const s=player(),target=destination(s)
   const tasks=[
     'Match your office address, register your company and finish the five filings. You can skip each review wait.',
     'Choose a stall, negotiate a price and find a buyer. Check references, supplier and invoice details before signing.',
     'Match the invoice, book freight, clear customs and reconcile payment. Close your file at the Office.'
   ]
   const step=s.history.length?3:s.docs<5?0:s.deal?2:1
   show('Your first shipment',`<div class="guide-intro"><img src="otter.svg" alt=""><div><h3>${step===3?'Deal closed!':esc(s.city)}</h3>
    <p>${s.role==='agent'?'Earn commission by bringing a buyer and a supplier together.':'Buy goods and sell them for more than your total costs.'}</p></div></div>
    <ol class="route">${tasks.map((task,i)=>`<li class="${i===step?'current':''}"><b>${i<step?'✓':i+1}</b><div><strong>${['Register','Negotiate','Ship and settle'][i]}</strong><p class="small">${task}</p></div></li>`).join('')}</ol>
    <p class="small muted">Follow the gold sign on the map. Settings lets you save a copy of your career.</p>
    ${btn('tutorialgo','Visit '+places[target][0],'primary')}
    ${btn('close','Keep exploring','textbtn')}`)
 }
 function info(){
   show('About the beta',`
    <div class="note"><h3>Free to play</h3><p>All money, applications, loans and contracts are fictional. Use made-up character and company names. The game cannot file documents, move money or affect your credit.</p></div>
    <h3>Privacy and saves</h3><p>The game stores one career, settings and cached market data in this browser. Clearing site data removes them. Download a backup before changing devices. The game has no advertising or analytics trackers.</p>
    <p>Hosting services receive normal web requests. ${document.documentElement.dataset.market==='beta'?'The game requests daily rates from '+external('https://frankfurter.dev/','Frankfurter')+'. That provider can see your IP address. Port indices, fuel and news are simulated.':'Your local server provides market data.'} No career data is sent with these requests.</p>
    <h3>Playing responsibly</h3><p>This beta is for individual practice. Rules, taxes, risks and outcomes are simplified and may change. Check official sources before making a real business decision.</p>
    <h3>Give feedback</h3><p>Use GitHub to describe the screen, what you tried and what happened. Issues are public. Leave out personal details and save files.</p>
    ${external(helpURL,'Report an issue on GitHub')}${btn('settings','Back to settings')}`)
 }
 return {backups,briefing,info,saveFile,
   restore(){if(!pending)return
     if(install(pending))pending=null
     else show('Restore failed','<p>Check browser storage. Your current career is unchanged.</p>'+btn('backups','Try again'))
   }}
}

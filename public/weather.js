import {now,day} from './clock.js'
import {icon} from './art.js'

// A representative time zone for each fictional port, with local daylight saving.
const zones={US:'America/New_York',CA:'America/Toronto',GB:'Europe/London',AU:'Australia/Sydney',IN:'Asia/Kolkata',SG:'Asia/Singapore'}
const formats=new Map()
function formatter(country,type){
 const key=country+type
 if(!formats.has(key)){
   const options={year:'numeric',month:type==='parts'?'2-digit':'short',day:'numeric',timeZone:zones[country]}
   if(type!=='date')Object.assign(options,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
   formats.set(key,new Intl.DateTimeFormat('en-GB',options))
 }
 return formats.get(key)
}
export const localDate=(country,t,time=false)=>formatter(country,time?'time':'date').format(t)
function wall(country,t){
 const fields={}
 for(const {type,value} of formatter(country,'parts').formatToParts(t))fields[type]=Number(value)
 return Date.UTC(fields.year,fields.month-1,fields.day,fields.hour,fields.minute)
}
export function season(country,m){
 if(country==='IN')return m===12||m<=2?'Winter':m<=5?'Summer':m<=9?'Monsoon':'Autumn'
 if(country==='SG')return m===12||m<=3?'NE monsoon':m>=6&&m<=9?'SW monsoon':'Inter-monsoon'
 return ['Winter','Spring','Summer','Autumn'][(Math.floor(m/3)+(country==='AU'?2:0))%4]
}
export function sky(s,t=now(s)){
 const local=new Date(wall(s.country,t))
 const m=local.getUTCMonth()+1,hour=local.getUTCHours(),min=local.getUTCMinutes()
 const time=String(hour).padStart(2,'0')+':'+String(min).padStart(2,'0')
 const name=season(s.country,m)
 const tropical=['IN','SG'].includes(s.country)
 const kind=name==='Inter-monsoon'?'spring':/monsoon/i.test(name)?'rain':name==='Winter'&&(tropical||s.country==='AU')?'cool':name.toLowerCase()
 const shift=tropical?0:name==='Winter'?1:name==='Summer'?-1:0
 const rise=6+shift,set=18-shift
 const distance=Math.min(hour+min/60-rise,set-hour-min/60)
 const darkness=Math.min(1,Math.max(0,(1-distance)/2))
 const phase=distance>=1?'day':distance<=-1?'night':hour<12?'dawn':'dusk'
 return {season:name,kind,phase,darkness,time,rise,set}
}
function zonedTime(country,target){
 let result=target
 for(let n=0;n<3;n++)result+=target-wall(country,result)
 return result
}
export function clockChoices(s){
 const t=now(s),local=wall(s.country,t),base=Math.floor(local/day)*day
 const {rise,set,season:current}=sky(s,t)
 const choices=[['Dawn',rise],['Noon',12],['Dusk',set],['Night',22]].map(([label,h])=>{
   const when=base+h*day/24
   return [label,zonedTime(s.country,when<=local?when+day:when)]
 })
 const d=new Date(local)
 for(let offset=1;offset<=12;offset++){
  const target=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset,1,12)
  const next=season(s.country,new Date(target).getUTCMonth()+1)
  if(next!==current){choices.push(['Next season · '+next,zonedTime(s.country,target)]);break}
 }
 return choices
}
export function clockPanel(s,btn){
 const c=sky(s)
 return `<div class="between"><h3 class="gold">${c.season} · ${c.phase}</h3>${btn('mode',icon('clock')+(s.clock.mode==='real'?'Real time':'Practice'),'secondary')}</div>
  <p>${localDate(s.country,now(s),true)} · ${zones[s.country].replace('_',' ')}</p>
  <p class="small">${s.clock.mode==='training'?'One game day takes five seconds.':'One game day takes 24 hours.'} Weather follows the simulated calendar. Time passes while you’re away.</p>
  <h3>Wait until</h3>
  ${clockChoices(s).map(([label,t],i)=>btn('waituntil:'+i,`<span class="grow">${label}</span><span class="small">${localDate(s.country,t,true)}</span>${icon('chevron')}`,'tile')).join('')}
  <p class="small muted">Waiting advances expenses, interest and credit deadlines. Market feeds keep real dates.</p>`
}

let timer
export function paintWeather(s,motion){
 clearInterval(timer)
 document.getElementById('sky-layer')?.remove()
 if(!s)return
 const market=document.getElementById('bazaar')
 const city=document.getElementById('district')
 const surface=market||city||document.getElementById('world')
 const canvas=document.createElement('canvas')
 canvas.id='sky-layer'
 canvas.width=768;canvas.height=512
 canvas.ariaHidden='true'
 surface.appendChild(canvas)
 const ctx=canvas.getContext('2d')
 let last,minute,clock
 function draw(){
  if(document.hidden)return
  const current=now(s),key=Math.floor(current/60000)
  if(minute!==key){minute=key;clock=sky(s,current)}
  const {phase,kind:season,darkness:level}=clock
  const c={phase,season}
  const stamp=c.phase+c.season+level
  if(!motion&&last===stamp)return
  last=stamp
  const t=motion?performance.now()/1000:1
  ctx.clearRect(0,0,768,512)
  const tint={winter:'#82b5f538',cool:'#86b9fa26',summer:'#ffd66612',rain:'#39578352',autumn:'#ff812335',spring:'#ff8ac418'}
  function box(x,y,w,h,color){
    ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  box(0,0,768,512,tint[c.season])
  if(['dawn','dusk'].includes(c.phase)){
   ctx.globalAlpha=4*level*(1-level)
   const g=ctx.createLinearGradient(0,0,0,512)
   g.addColorStop(0,c.phase==='dawn'?'#ff769d99':'#d55e70aa')
   g.addColorStop(.45,'#ff913867');g.addColorStop(1,'#7935824a')
   box(0,0,768,512,g)
   ctx.globalAlpha=1
  }
  if(level>0){
   const g=ctx.createLinearGradient(0,0,0,512)
   g.addColorStop(0,'#070f42');g.addColorStop(.72,'#101c57');g.addColorStop(1,'#052356')
   ctx.globalAlpha=level*(market ? .56 : .72)
   box(0,0,768,512,g)
   ctx.globalAlpha=level
   function light(x,y,r){
     const g=ctx.createRadialGradient(x,y,1,x,y,r)
     g.addColorStop(0,'#fff3adf5');g.addColorStop(.25,'#ffa52397');g.addColorStop(1,'#ffab3500')
     box(x-r,y-r,2*r,2*r,g)
     box(x-2,y-3,4,6,'#ffefab')
   }
   if(market){
     for(const x of [41,209,280,482,555,733]){
       light(x,116,21);light(x,323,21)
     }
     // The stall lanterns cast soft, indirect light across each counter.
     for(const x of [124,380,646])for(const y of [130,337]){
       const glow=ctx.createRadialGradient(x,y,20,x,y,93)
       glow.addColorStop(0,'#ffbc7526');glow.addColorStop(1,'#ffbc7500')
       box(x-93,y-93,186,186,glow)
     }
   }else if(city){
     for(const [x,y] of [[10,175],[226,175],[268,174],[500,175],[557,147],[757,176],[8,302],[230,296],[280,309],[499,304],[760,305],[384,70],[621,314]])light(x,y,16)
     for(const [x,y] of [[98,130],[174,129],[97,172],[336,127],[431,127],[592,143],[671,143],[330,284],[365,299],[432,285],[439,330]]){
       box(x-5,y-9,10,18,'#ffc45d90')
       box(x,y-9,1,18,'#774635')
       box(x-5,y,10,1,'#774635')
     }
     for(let j=0;j<43;j++)box(j*43%756,4+j*7%39,1,1,'#fffdc5')
     for(let j=0;j<45;j++)box(20+j*101%720,455+j*17%57+Math.sin(t+j),2+j%6,1,'#ffc663c0')
   }
   ctx.globalAlpha=1
  }
  const rain=c.season==='rain',snow=c.season==='winter',summer=c.season==='summer'
  if(c.season==='cool'||(summer&&!level))return
  const n=rain?190:snow?110:36
  for(let i=0;i<n;i++){
    const speed=rain?245+i%70:snow?20+i%15:summer?-8:33+i%24
    const x=(i*197+Math.sin(i*4+t)*9+t*(rain?-38:5)+80000000)%790
    const y=((i*83+t*speed)%530+530)%530-10
    if(rain){
      box(x,y,1,7,'#d1eeff88');box(x-1,y+7,1,3,'#aedbff88')
    }else if(snow)box(x,y,1+i%3,1+i%3,'#f6fdffde')
    else if(summer)box(x,y,2,2,'#ffeb78aa')
    else{
      const color=c.season==='spring'?'#ffbddf':i%2?'#ec7030':'#ffba29'
      box(x,y,4,2,color);box(x+2,y-1,2,1,color)
    }
  }
 }
 draw()
 timer=setInterval(draw,motion?80:350)
}

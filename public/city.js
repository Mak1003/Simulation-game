import {icon, person} from './art.js'

// Label and sidewalk coordinates in percent of the original 3:2 scene.
export const places={
 home:['Home',17.7,27,41,'home'], hall:['City Hall',50,27,41,'hall'], bank:['Bank',82.2,27,41,'bank'],
 market:['Market',16.5,58,72,'stall'], office:['Office',50,58,72,'case'], warehouse:['Warehouse',84,58,72,'box'],
 port:['Port',54,80,75,'ship']
}
export const tours={
 home:'Choose where you live. Your personal wallet covers rent and everyday expenses every 30 game days.',
 hall:'Start here. Check founder records, register a company and confirm the local business identifier.',
 bank:'Open a business account, compare loan costs and reconcile payments from buyers.',
 market:'Meet suppliers and buyers. Negotiate sale prices, compare quotes and sign a trading contract or agency mandate.',
 office:'Review your contacts and their payment records, check business files and close completed trades.',
 warehouse:'Check carton quantities against the invoice and choose how to consolidate goods for shipping.',
 port:'Compare forwarders, dispatch cargo, track the voyage and clear customs.'
}
export function signs(next,tour=false){
 return Object.entries(places).map(([id,[name,x,y,,glyph]])=>
  `<button class="destination ${next===id?'target':''}" style="--x:${x}%;--y:${y}%" data-act="${tour?'tour':'visit'}:${id}" aria-label="${tour?'Preview':'Visit'} ${name}"${next===id?' aria-current="step"':''}>
    <span class="sign">${icon(glyph)}${name}</span>
  </button>`).join('')
}
export function mapMarkup(s,next){
 return `<section id="district" aria-label="City map">
 <canvas id="traffic" width="768" height="512" aria-hidden="true"></canvas>
 ${signs(next)}
 <div id="walker" aria-hidden="true">${person(s.sex==='Female')}</div></section>`
}

let loop,travel
export function stopMap(){
 clearInterval(loop)
 if(travel)travel.cancel()
 travel=null
}
function feet(id){
 const [,x,,y]=places[id]
 return {left:x+'%',top:y+'%'}
}
export function mountMap(s,animate){
 const sprite=document.getElementById('walker')
 Object.assign(sprite.style,feet(s.at||'home'))
 if(!animate)return
 const ctx=document.getElementById('traffic').getContext('2d')
 const paint=()=>{if(!document.hidden)draw(ctx,performance.now()/1000)}
 paint()
 loop=setInterval(paint,50)
}
export function walk(s,dest,animate,enter){
 const here=s.at||'home',sprite=document.getElementById('walker')
 if(!sprite||!animate||here===dest)return enter(dest)
 if(travel)travel.cancel()
 const [,x,,y]=places[here],[,u,,v]=places[dest]
 const path=[[x,y]]
 // Use the two crosswalks between the northern and southern streets.
 if((y===41)!==(v===41)){
   const cross=x+u>100?67.7:32.2
   path.push([cross,y],[cross,v])
 }
 path.push([u,v])
 let length=0
 const frames=path.map(([a,b],i)=>{
   if(i)length+=Math.abs(a-path[i-1][0])+Math.abs(b-path[i-1][1])*.67
   return {left:a+'%',top:b+'%',offset:length}
 })
 frames.forEach(f=>f.offset/=length)
 sprite.classList.add('walking')
 sprite.classList.toggle('left',x>u)
 travel=sprite.animate(frames,{duration:Math.min(1050,180+length*12),fill:'forwards'})
 travel.onfinish=()=>enter(dest)
}
export function navigateMap(e){
 const grid={home:['bank','hall','port','market'],hall:['home','bank','port','office'],bank:['hall','home','port','warehouse'],
 market:['warehouse','office','home','port'],office:['market','warehouse','hall','port'],warehouse:['office','market','bank','port'],port:['market','warehouse','office','hall']}
 const key=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key)
 if(key<0)return
 const here=document.activeElement?.dataset.act?.split(':')[1]
 const target=grid[here]?.[key]||'hall'
 document.querySelector('[data-act="visit:'+target+'"]')?.focus()
 e.preventDefault()
}
function draw(ctx,t){
 ctx.clearRect(0,0,768,512)
 function box(x,y,w,h,c){
   ctx.fillStyle=c
   ctx.fillRect(Math.floor(x),Math.floor(y),w,h)
 }
 const dark='#101f39'
 // Two lanes of delivery trucks. Yellow lane markings are at y=227.
 function truck(x,y,dir,paint){
  ctx.save()
  ctx.translate(Math.round(x),y)
  ctx.scale(dir,1)
  box(-1,0,34,2,'#14253780')
  box(0,-14,23,13,dark);box(1,-13,21,10,paint);box(1,-13,21,1,'#fff3d9')
  for(let i=3;i<22;i+=3)box(i,-11,1,7,'#0d183044')
  box(22,-11,7,10,dark);box(29,-8,3,7,dark)
  box(23,-10,5,8,'#fff2bc');box(28,-7,3,5,'#faa234')
  box(24,-9,4,5,dark);box(25,-8,3,3,'#8de0ff');box(31,-4,2,2,'#fff')
  for(const j of [4,14,25]){
   box(j,-3,5,4,dark);box(j+1,-4,3,6,dark);box(j+1,-2,3,2,'#9dbee2')
  }
  ctx.restore()
 }
 truck(t*33%870-64,237,1,'#ea5a28')
 truck(820-(t*39+304)%920,224,-1,'#088fac')
 // A launch crosses the harbor with a wake, keel and running lights.
 const x=(t*21+131)%870-58,y=483+Math.sin(t*2)
 for(let i=0;i<50;i++){
  const k=10+(37*i)%742,glow=Math.sin(t*3+i*5)
  if(glow>0)box(k+glow*4,458+(17*i)%52,1+Math.round(glow*5),1,'#beffffcc')
 }
 for(let i=0;i<18;i++)box(x-i*2,y+4+Math.sin(t*6+i)*2,4,1,i%2?'#75ebff':'white')
 box(x,y,34,3,dark);box(x+2,y+3,29,3,dark);box(x+4,y+4,25,1,'#ff5e33')
 box(x+3,y-2,28,3,'white');box(x+9,y-7,15,6,'#fff2d1');box(x+8,y-9,17,2,'#ff4f2d')
 for(let j=0;j<3;j++)box(x+11+j*4,y-6,3,3,'#194770')
 box(x+14,y-14,1,5,dark);box(x+15,y-14,3,2,'#ff5e33')
 for(let i=0;i<5;i++){
   let a=(t*12+i*17+265)%840-35,b=22+Math.sin(i*3+t*.6)*10
   for(let j=-4;j<=4;j++)box(a+j,b+Math.abs(j)*Math.sin(4*t+i)*.6,1,2,'#fff')
 }
}

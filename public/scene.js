// Water glints, wing beats, running lights, a passing launch and a high-altitude plane.
const sheet = document.getElementById('animation')
sheet.width=836
sheet.height=470
const ctx=sheet.getContext('2d')
const dots=Array.from({length:170},()=>[Math.random()*836,Math.random()*170+299,Math.random()*6.28,1+Math.random()*2])
function box(x,y,w,h,color) {
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),w,h)
}
function draw(t) {
  ctx.clearRect(0,0,836,470)
  for(const [x,y,p,s] of dots){
    if(y<385 && x>358 && x<741 || y>457-x*.22+66 || x>757&&y>351 || y>448) continue
    let opacity=Math.sin(t*s+p)
    if(opacity<.25) continue
    ctx.globalAlpha=Math.max(0,opacity-.18)
    box(x+Math.sin(t+p)*3,y,Math.round(opacity*s*3),1,'#cbffff')
    if(opacity>.94&&s>2.65)box(x+Math.sin(t+p)*3+3,y-2,1,5,'white')
  }
  ctx.globalAlpha=1
  const route = t*7%1050
  for(const [dx,dy,phase] of [[0,0,0],[-17,-5,1],[-34,3,3],[-53,0,2],[15,9,1.8]]){
    let x=(route+dx+315)%1050-50, y=45+dy+Math.sin(t*.35+phase)*4
    let a=Math.round(Math.sin(t*4+phase)*1.45)
    box(x,y,3,1,'white')
    for(let j=1;j<4;j++){
      box(x+1+j,y+Math.round(j*a*.6),2,1,'white')
      box(x+1-j-1,y+Math.round(j*a*.6),2,1,'white')
    }
  }
  // Ferry moves across the open foreground.
  let u=(t*12+570)%920-50,v=404+Math.round(Math.sin(t*2))
  ctx.save()
  ctx.beginPath();ctx.rect(0,381,625,33);ctx.clip()
  ctx.globalAlpha=Math.min(1,(636-u)/50)>0?Math.min(1,(636-u)/50):0
  for(let j=0;j<18;j++)box(u-j*2+4,v+6+Math.round(Math.sin(j+t*4)*2),3,1,j%2?'#b6ecff':'#3ec4ef')
  box(u,v,33,5,'#142b4c');box(u+3,v+4,27,2,'#152d5c');box(u+4,v+4,25,1,'#ef583d')
  box(u+3,v-2,28,3,'#f6f8f8');box(u+8,v-7,15,6,'#d7edff');box(u+7,v-8,17,2,'#f15733')
  box(u+12,v-13,1,5,'#132843');box(u+13,v-13,3,2,'#ff7336')
  for(let i=0;i<3;i++)box(u+10+i*5,v-6,3,3,'#13446a')
  for(let i=0;i<14;i++)box(u+i*2+5,v+5+Math.sin(t*4+i),3,1,'#e3ffff')
  ctx.restore()
  if((t%2)<.55)for(let [x,y] of [[598,104],[774,106],[661,201]])box(x,y,2,2,'#ff4e2a')
  let plane=(t*10+430)%1200-160, alt=40-plane*.043
  for(let j=0;j<8;j++){
    ctx.globalAlpha=.6-j*.07
    box(plane-j*12,alt+j*.52,12,1,'white')
  }
  ctx.globalAlpha=1
  box(plane+7,alt-5,3,9,'#bdddfb');box(plane+6,alt+4,2,1,'white')
  box(plane,alt-1,17,2,'#fff');box(plane,alt-3,3,3,'#ffb036');box(plane+15,alt-2,1,1,'#fff')
}
let id
export function animate(on) {
  clearInterval(id)
  sheet.hidden=!on
  if(on){
    const frame=()=>{if(!document.hidden) draw(performance.now()/1000)}
    frame()
    id=setInterval(frame,60)
  }
}

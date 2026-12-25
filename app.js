const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const stage=$('.stage'), art=$('.art'), scenes=all('.scene')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
function show(el,a,y=0){
 el.style.opacity=a
 el.style.visibility=a>0?'visible':'hidden'
 el.style.transform='translateY('+(reduced.matches?0:y)+'px)'
}
let progress=0
function render(){
 const p=progress=clamp(scrollY/($('#story').offsetHeight-stage.offsetHeight))
 const a=ease(p/.23), b=ease((p-.54)/.29)
 const first=1-ease(p/.15), mid=ease((p-.15)/.15)*(1-ease((p-.53)/.14)), last=ease((p-.67)/.15)
 show($('.intro'),first,-55*a)
 show($('.mini'),first,160*a)
 show($('.round'),first,90*a)
 show(scenes[0],mid,55*(1-mid))
 show(scenes[1],last,55*(1-last))
 show($('.controls'),a)
 show($('.patient'),b,150*(1-b))
 art.style.opacity=1-b
 const small=stage.clientWidth/stage.clientHeight<1.2
 const z=reduced.matches?0:ease(p/.68)
 art.style.transform='translate('+z*(small?15:18)+'%,'+z*(small?14:5)+'%) scale('+(1+z*(small?.58:1.04))+')'
}
addEventListener('scroll',render,{passive:true})
addEventListener('resize',render)
render()
all('.controls button').forEach((btn,i)=>btn.onclick=()=>{
 const stop=i?(progress<.52?.45:progress<.82?.95:1.44):(progress>.61?.4:0)
 scrollTo({top:stop*($('#story').offsetHeight-stage.offsetHeight),behavior:reduced.matches?'instant':'smooth'})
})
/* Rigid cutouts in the 1586 x 992 coordinate system of the artwork.
   Each operator turns at the waist. A second pivot guides the polisher. */
const canvas=$('.art canvas'),ctx=canvas.getContext('2d'), photo=$('.art img')
const operators=[
 {hip:[911,210],grip:[974,274],pad:[1000,334],speed:2.22,phase:0,lean:.11,sweep:13,
  body:'M877 217 L875 190 L928 149 L1019 146 L1022 205 L995 206 L985 263 L962 269 L963 224 L945 227 L948 235 L937 251 L919 239 L877 236Z',
  tool:'M964 264 Q975 255 982 265 L986 282 L984 286 L1006 311 L1006 325 L993 326 L985 308 L969 289 L962 284Z',
  clear:'M853 224 L865 144 L1036 141 L1036 317 L985 315 L973 268 L960 266 L963 225 L945 227 L921 239 L879 223Z'},
 {hip:[1177,171],grip:[1177,185],pad:[1184,326],speed:1.88,phase:1.8,lean:.123,sweep:32,
  body:'M1113 142 L1120 25 L1228 21 L1233 140 L1215 161 L1218 180 L1190 196 L1171 199 L1137 176 L1138 156Z',
  tool:'M1171 181 L1184 180 L1183 198 L1189 284 L1192 310 L1199 317 L1168 317 L1178 312 L1178 291 L1173 200Z',
  clear:'M1104 155 L1104 17 L1240 17 L1240 159 L1214 166 L1139 166Z'},
 {hip:[1452,212],grip:[1379,265],pad:[1346,346],speed:2.6,phase:3.6,lean:.116,sweep:14,
  body:'M1493 220 L1490 138 L1340 129 L1341 185 L1368 194 L1374 220 L1371 254 L1396 259 L1402 205 L1419 212 L1418 226 L1413 232 L1433 238 L1457 226Z',
  tool:'M1374 250 Q1384 249 1390 257 L1380 278 L1358 316 L1351 334 L1336 337 L1343 316 L1366 279 L1364 271Z',
  clear:'M1322 122 L1501 124 L1501 214 L1466 210 L1420 215 L1401 237 L1390 279 L1361 331 L1320 331Z'}
]
const side={hip:[741,566],grip:[744,492],pad:[871,505],speed:2.15,phase:2.9,lean:.046,sweep:23,
 body:'M709 556 L702 476 L728 449 L731 404 L798 401 L805 448 L790 450 L779 476 L763 472 L783 514 L772 555 L769 569 L715 569Z',
 tool:'M727 480 Q744 468 759 486 L781 502 L807 496 L822 487 L839 480 L849 485 L851 494 L858 494 L862 512 L844 515 L839 533 L822 539 L819 548 L812 546 L812 537 L806 546 L775 551 Q750 553 727 511Z',
 clear:'M694 395 L811 395 L817 562 L774 562 L774 519 L712 519 L712 555 L694 555Z'}
function pivot(point,origin,angle){
 const x=point[0]-origin[0],y=point[1]-origin[1],c=Math.cos(angle),s=Math.sin(angle)
 return [origin[0]+x*c-y*s,origin[1]+y*c+x*s]
}
function clip(path,draw){
 ctx.save()
 ctx.clip(new Path2D(path))
 draw()
 ctx.restore()
}
function rotateAt([x,y],angle){
 ctx.translate(x,y)
 ctx.rotate(angle)
 ctx.translate(-x,-y)
}
function sky(path){
 clip(path,()=>ctx.drawImage(photo,100,0,480,700,680,0,830,700))
}
function disc(person,x,y,angle,time){
 const [px,py]=person.pad, vertical=person===side
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(angle)
 const shade=ctx.createRadialGradient(0,0,0,0,0,1)
 shade.addColorStop(0,'rgba(40,40,48,.52)')
 shade.addColorStop(1,'rgba(40,40,48,0)')
 ctx.save()
 ctx.translate(vertical?8:0,vertical?8:5)
 ctx.scale(vertical?44:43,vertical?56:13)
 ctx.fillStyle=shade
 ctx.fillRect(-1,-1,2,2)
 ctx.restore()
 ctx.translate(-px,-py)
 if(vertical){
  ctx.beginPath()
  ctx.ellipse(871,505,22,37,.05,0,Math.PI*2)
  ctx.clip()
  ctx.drawImage(photo,844,465,52,80,844,465,52,80)
 }else{
  ctx.beginPath()
  ctx.roundRect(px-33,py-14,66,23,9)
  ctx.clip()
  ctx.drawImage(photo,px-34,py-15,68,26,px-34,py-15,68,26)
 }
 ctx.restore()
 // A glint travels around the rotating head, foreshortened in perspective.
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(angle)
 if(vertical)ctx.rotate(Math.PI/2)
 ctx.scale(1,.23)
 ctx.strokeStyle='rgba(255,255,255,.7)'
 ctx.lineWidth=3
 ctx.beginPath()
 ctx.arc(0,0,24,time*19,time*19+1.7)
 ctx.stroke()
 ctx.restore()
}
function drawWorker(worker,t){
 const {hip,grip,pad,speed,phase,lean,sweep}=worker
 const sideView=worker===side
 const u=speed*t+phase+.19*Math.sin(t*1.36+phase)
 const a=lean*Math.sin(u)
 const hand=pivot(grip,hip,a)
 const d=sweep*Math.sin(u+.52)
 const axis=sideView?1:0
 const dist=Math.hypot(pad[0]-grip[0],pad[1]-grip[1])
 const delta=(pad[axis]+d-hand[axis])/dist
 const angle=sideView?Math.asin(delta)-Math.atan2(pad[1]-grip[1],pad[0]-grip[0]):
 Math.atan2(pad[0]-grip[0],pad[1]-grip[1])-Math.asin(delta)
 const tip=pivot([pad[0],pad[1]-19],grip,angle)
 const end=[tip[0]+hand[0]-grip[0],tip[1]+hand[1]-grip[1]]
 const x=sideView?pad[0]+d*.08:pad[0]+d
 const y=sideView?pad[1]+d:pad[1]+d*[.04,0,-.13][operators.indexOf(worker)]
 ctx.save()
 rotateAt(hip,a)
 clip(worker.body,()=>ctx.drawImage(photo,0,0))
 ctx.restore()
 if(sideView){
  const plug=pivot([816,543],grip,angle)
  const px=plug[0]+hand[0]-grip[0],py=plug[1]+hand[1]-grip[1]
  ctx.beginPath()
  ctx.moveTo(px,py-5)
  ctx.bezierCurveTo(px-6,py+13,810,567,804,599)
  ctx.lineWidth=5
  ctx.strokeStyle='#15202a'
  ctx.stroke()
 }else{
  const rear=worker===operators[0]?[934,242]:worker===operators[2]?[1419,230]:grip
  const start=pivot(rear,hip,a)
  const link=(from,to,width,color)=>{
   ctx.beginPath()
   ctx.moveTo(...from)
   ctx.lineTo(...to)
   ctx.strokeStyle=color
   ctx.lineCap='round'
   ctx.lineWidth=width
   ctx.stroke()
  }
  link(start,hand,9,'#576374')
  link(start,hand,6,'#b5bfcc')
  link(start,hand,2,'white')
  link(end,[x,y-8],9,'#303138')
 }
 // Keep the shaft attached to the grip, with a compliant joint at the pad.
 ctx.save()
 ctx.translate(hand[0]-grip[0],hand[1]-grip[1])
 rotateAt(grip,angle)
 clip(worker.tool,()=>ctx.drawImage(photo,0,0))
 ctx.restore()
 disc(worker,x,y,sideView?.03*Math.sin(u):0,t)
 return [x,y]
}
let backdrop
function prepare(){
 if(backdrop){
  ctx.drawImage(backdrop,680,0)
  return
 }
 for(const worker of [...operators,side]) sky(worker.clear)
 // Expose the space between the boots and behind each moving shaft.
 sky('M1172 246 L1176 201 L1186 240 L1193 287 L1193 314 L1175 314Z')
 sky('M1351 307 L1392 249 L1374 318 L1334 333Z')
 sky('M775 490 L824 478 L823 569 L775 569Z')
 sky('M775 565 L828 560 L830 597 L775 597Z')
 sky('M1391 237 L1417 220 L1394 271 L1360 303Z')
 // Restore trouser fabric behind the moving handle.
 clip('M928 240 L945 226 L952 243 L975 268 L972 289 L948 268Z',()=>{
  ctx.drawImage(photo,1135,198,12,44,925,225,55,68)
 })
 sky('M949 226 L964 225 L964 249Z')
 sky('M976 266 L994 273 L1016 321 L983 322Z')
 // Stationary enamel underneath the four buffers.
 for(const [x,y] of operators.map(o=>o.pad)){
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(x,y+2,36,14,0,0,Math.PI*2)
  ctx.clip()
  const enamel=ctx.createLinearGradient(x,y-12,x,y+16)
  enamel.addColorStop(0,'#fff')
  enamel.addColorStop(.45,'#f5f5f4')
  enamel.addColorStop(1,'#eeeef0')
  ctx.fillStyle=enamel
  ctx.fillRect(x-36,y-13,72,30)
  ctx.restore()
 }
 clip('M823 478 Q880 447 892 481 Q902 526 883 543 Q854 551 825 543Z',()=>{
  const g=ctx.createLinearGradient(825,470,888,535)
  g.addColorStop(0,'#ebebed')
  g.addColorStop(.52,'#dcdbdc')
  g.addColorStop(1,'#c3c2c5')
  ctx.fillStyle=g
  ctx.fillRect(820,450,92,115)
  for(let i=0;i<95;i++){
   const x=824+(i*53)%74,y=464+(i*37)%83
   ctx.fillStyle='rgba(255,255,255,.45)'
   ctx.beginPath()
   ctx.ellipse(x,y,.45+i%3*.25,1+i%5*.18,.12,0,7)
   ctx.fill()
  }
 })
 backdrop=document.createElement('canvas')
 backdrop.width=840
 backdrop.height=602
 backdrop.getContext('2d').drawImage(canvas,-680,0)
}
function spray(x,y,t,j){
 ctx.fillStyle='white'
 for(let i=1;i<49;i++){
 const age=(t*1.85+i*.317+j*.23)%1
 const spread=Math.sin(i*32)*age*96
 const rise=(38+i%9*16)*age-96*age*age
 ctx.globalAlpha=(1-age)*.84
 ctx.beginPath()
 ctx.arc(j===3?x+rise:x+spread,j===3?y+spread:y-rise,.55+i%4*.38,0,7)
 ctx.fill()
 }
 ctx.globalAlpha=1
}
let lastFrame=0,frame
function animate(ms){
 frame=requestAnimationFrame(animate)
 if(ms-lastFrame<1000/32)return
 lastFrame=ms
 const t=ms/1000
 ctx.clearRect(630,0,956,610)
 prepare()
 ;[...operators,side].forEach((worker,j)=>{
  const [x,y]=drawWorker(worker,t)
  spray(x,y,t,j)
 })
}
function updateMotion(){
 const play=photo.naturalWidth && !document.hidden && !reduced.matches && progress<.83
 if(play && !frame)frame=requestAnimationFrame(animate)
 if(!play && frame){
  cancelAnimationFrame(frame)
  frame=0
  ctx.clearRect(0,0,canvas.width,canvas.height)
 }
}
photo.addEventListener('load',updateMotion)
document.addEventListener('visibilitychange',updateMotion)
reduced.addEventListener('change',updateMotion)
addEventListener('scroll',updateMotion,{passive:true})
updateMotion()
const menu=$('#menu'), nav=$('nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})

const dialog=$('dialog')
all('[data-book]').forEach(btn=>btn.onclick=()=>{
 const topic=btn.closest('details')?.querySelector('summary').textContent
 $('#topic').textContent=topic||''
 $('#topic').hidden=!topic
 dialog.showModal()
})
$('.close').onclick=()=>dialog.close()

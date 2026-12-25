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
const ctx=$('canvas').getContext('2d')
const spray=[[979,327],[1184,316],[1367,341],[883,502]]
function animate(t){
 ctx.clearRect(0,0,1586,992)
 if(!reduced.matches && progress<.84 && scrollY<$('#story').offsetHeight){
 ctx.fillStyle='white'
 spray.forEach(([x,y],j)=>{
 for(let i=1;i<55;i++){
 const age=(t*.0017+i*.317+j*.23)%1
 ctx.globalAlpha=(1-age)*.88
 ctx.beginPath()
 ctx.arc(x+Math.sin(i*32)*age*108,y-(48+i%9*19)*age+118*age*age,.55+i%4*.38,0,7)
 ctx.fill()
 }
 })
 }
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
const menu=$('#menu'), nav=$('nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const dialog=$('dialog'), form=$('form'), select=$('select'), result=$('#result')
function book(index){
 form.hidden=false
 result.hidden=true
 select.selectedIndex=index
 dialog.showModal()
}
all('details').forEach((item,i)=>{
 select.add(new Option(item.querySelector('summary').textContent))
 const btn=document.createElement('button')
 btn.textContent='Записаться ↗'
 btn.onclick=()=>book(i+1)
 item.append(btn)
})
all('[data-book]').forEach(btn=>btn.onclick=()=>book(0))
$('.close').onclick=()=>dialog.close()
dialog.onclose=()=>form.reset()
form.onsubmit=e=>{
 e.preventDefault()
 form.hidden=true
 result.hidden=false
 result.textContent='«'+select.value+'» — форма заполнена. Это демонстрация, запись не создана.'
 $('.close').focus()
}

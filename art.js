import {createElement, Pause, Play} from 'lucide'

const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const {sin, cos, PI, random} = Math
const tau = 2 * PI
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const names = ['Torus knot', 'Wave field', 'Orbital shell']
const points = []

// Sweep a small circle along the trefoil, with one axis normal to its XY tangent.
function knot(t, a, r) {
  const dx = cos(t) + 4*cos(2*t), dy = -sin(t) + 4*sin(2*t), dz = -3*cos(3*t)
  const h = Math.hypot(dx,dy), len = Math.hypot(h,dz)
  return [
    sin(t)+2*sin(2*t) + r*(-dy*cos(a)-dx*dz/len*sin(a))/h,
    cos(t)-2*cos(2*t) + r*(dx*cos(a)-dy*dz/len*sin(a))/h + .37,
    -sin(3*t) + r*h/len*sin(a)
  ]
}

for (let i=0; i<500; i++) {
  for (let j=0; j<80; j++) {
    const t = tau*i/500, a = tau*j/80
    const dust = random() < .075
    const r = .88 + .09*sin(5*t+a*3) + (dust ? random()**2*1.05 : 0)
    const x = 7*(i/500-.5), z = 5*(j/80-.5)
    const radius = 2.94 + .32*cos(6*a+3*t) + (dust ? random()*.7 : 0)
    points.push({
      forms: [
        knot(t,a+.85*t,r),
        [x, .93*sin(x*1.5+z)+.49*cos(z*2-x)+z*.61, z],
        [radius*cos(t)*sin(a/2), radius*cos(a/2), radius*sin(t)*sin(a/2)]
      ],
      dust, size: dust ? random()*1.6 : .92+random()*.45,
      accent: j===14 || j===15 || (dust && random()<.22)
    })
  }
}

let shape=0, old=0, mix=1, clock=0, yaw=0, pitch=0, drag=null
let hoverX=0, hoverY=0, tiltX=0, tiltY=0
let paused=motion.matches, visible=false, frame, last=0

function paint() {
  const w=canvas.width, h=canvas.height, scale=Math.min(w/8.3,h/7.85)
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2,h/2)
  ctx.scale(scale,scale)
  ctx.rotate(shape===0 ? .42+.09*sin(clock*.46) : -.1)
  const u=yaw+tiltX+.42*sin(clock*.54), v=pitch+tiltY+.25*cos(clock*.58)
  const cu=cos(u), su=sin(u), cv=cos(v), sv=sin(v)
  const f=mix*mix*(3-2*mix)
  ctx.fillStyle='#111213'
  for (const p of points) {
    const a=p.forms[old], b=p.forms[shape]
    const x=a[0]+(b[0]-a[0])*f, y=a[1]+(b[1]-a[1])*f, z=a[2]+(b[2]-a[2])*f
    const rx=x*cu-z*su, rz=x*su+z*cu
    const ry=y*cv-rz*sv, depth=y*sv+rz*cv
    const s=p.size*(.024+depth*.004)
    ctx.globalAlpha=p.accent ? 1 : (p.dust ? .48 : .72)+depth*.105
    if(p.accent) ctx.fillStyle='#ff5015'
    ctx.fillRect(rx,ry,s,s)
    if(p.accent) ctx.fillStyle='#111213'
  }
  ctx.restore()

  // Two satellite tracks, with the rear half disappearing behind the surface.
  ctx.save()
  ctx.translate(w/2,h/2)
  ctx.scale(scale,scale)
  ctx.rotate(-.52+.08*sin(clock*.4))
  for(let i=0;i<2;i++){
    const a=4.27-i*.42, b=1.24+i*.78
    ctx.beginPath()
    ctx.ellipse(0,0,a,b,0,-.53,PI+.53)
    ctx.lineWidth=.011
    ctx.strokeStyle=i?'#37373766':'#ff5015'
    ctx.stroke()
    const t=(clock*(.32+i*.11)+.38+i*2.3)%tau
    for(const angle of [t,t+PI]){
      if(sin(angle)<-.5) continue
      ctx.beginPath()
      ctx.arc(a*cos(angle),b*sin(angle),i?.049:.078,0,tau)
      ctx.fillStyle=i?'#191919':'#ff5015'
      ctx.fill()
    }
  }
  ctx.restore()
}

function run(now){
  frame=0
  const dt=Math.min((now-last)/1000,.05)
  if(dt>=.03){
    last=now
    if(!paused && !drag) clock+=dt
    mix=Math.min(1,mix+dt*1.45)
    tiltX+=(hoverX-tiltX)*.12
    tiltY+=(hoverY-tiltY)*.12
    paint()
  }
  if(!paused || mix<1) start()
}
function start(){
  if(visible && !frame) frame=requestAnimationFrame(run)
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible) start()
}).observe(canvas)
new ResizeObserver(()=>{
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=canvas.clientWidth*ratio
  canvas.height=canvas.clientHeight*ratio
  paint()
}).observe(canvas)

canvas.onpointerdown=e=>{
  drag=[e.clientX,e.clientY]
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(drag){
    yaw+=(e.clientX-drag[0])*.009
    pitch+=(e.clientY-drag[1])*.009
    drag=[e.clientX,e.clientY]
    if(paused) paint()
  }else if(!paused){
    hoverX=(e.offsetX/canvas.clientWidth-.5)*.65
    hoverY=(e.offsetY/canvas.clientHeight-.5)*.65
  }
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointerleave=()=>hoverX=hoverY=0

function change(step){
  old=shape
  shape=(shape+step+names.length)%names.length
  mix=paused?1:0
  yaw=pitch=0
  document.querySelector('#figure-name').textContent=`Fig. 0${shape+1} — ${names[shape]}`
  if(paused) paint()
  else start()
}
document.querySelector('#next').onclick=()=>change(1)
document.querySelector('#prev').onclick=()=>change(-1)
const toggle=document.querySelector('#motion')
function setMotion(stop){
  paused=stop
  toggle.replaceChildren(createElement(paused?Play:Pause))
  toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation')
  if(!paused) start()
}
toggle.onclick=()=>setMotion(!paused)
motion.onchange=()=>setMotion(motion.matches)
setMotion(paused)

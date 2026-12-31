import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/inter'
import '@fontsource/ibm-plex-mono/500.css'
import './style.css'
import {createIcons, ArrowDown, ArrowUpRight, Download, Mail, Menu, MapPin, ArrowLeft, ArrowRight, Pause, Trophy, Plus} from 'lucide'
import './art.js'

const projects = [
  ['EleVox','Devpost winner','Separates elephant calls from background noise to reveal signals about stress, behavior, and movement.'],
  ['CursorGPT','HackHCC · Best Use of Gemini API','Point at an element and say what you want to do. I led a team of four building the browser agent with FastAPI, Cloud Run, and 65 Playwright tests.'],
  ['HeldCare','Real-time AI · Senior care','A fall detection dashboard that alerts caregivers in under three seconds. The Go and Pub/Sub pipeline achieved 94% detection accuracy across 200+ clips.'],
  ['EduTag','Rice University Hackathon winner','Matches textbook content to education standards. My Python and pandas pipeline improved the top-five hit rate from 40% to 77.7%.']
]

const devpost = {
  EleVox: {slug:'voice-izec50', cover:'elevox.jpg'},
  CursorGPT: {slug:'cursorgpt', cover:'cursorgpt.png'},
  HeldCare: {slug:'heldcare', cover:'heldcare.jpg'},
  EduTag: {slug:'edutag', cover:'edutag.png'}
}
document.querySelector('#cards').innerHTML=projects.map(([title,tag,text],i)=>`
  <article>
    <a class="graphic" href="https://devpost.com/software/${devpost[title].slug}">
      <img src="/${devpost[title].cover}" alt="View ${title} on Devpost" loading="lazy" decoding="async">
    </a>
    <div class="label">${i!==2?'<i data-lucide="trophy"></i>':''}${tag}</div>
    <h3>${title}</h3><p>${text}</p>
  </article>`).join('')

const roles=[
  ['University of Houston','Student Software Developer','Aug 2026 — Present','I build features for LAUNCH, a platform used by 10,000+ students and staff. I connected tutoring evaluations across five React interfaces to ASP.NET Core APIs and SQL, and added server-side validation for tutor profiles.'],
  ['B&W Realty Group','Software Engineer Intern','Jan 2026 — Jul 2026','I shipped a Next.js client portal used by 80+ agents for $120K+ in transactions. I also built a Cloudflare R2 image pipeline that cut p95 gallery load time from 11 seconds to 1.4.'],
  ['Houston City College','Computer Science Tutor','Mar 2024 — May 2026','I helped 60+ students review and debug Python and C++ code in more than 150 sessions. 85% of students came back for more sessions.'],
  ['Headstarter AI','Software Engineering Fellow','Jul 2024 — Sep 2024','I built keyboard-accessible React components and connected Firestore listeners to keep 50+ accounts in sync in under 250 milliseconds.']
]
document.querySelector('#jobs').innerHTML=roles.map(([company,role,date,summary],i)=>`
  <details ${i===0?'open':''}>
    <summary><strong>${company}</strong><span>${role}</span><span class="label">${date}</span><i data-lucide="plus"></i></summary>
    <p>${summary}</p>
  </details>`).join('')
createIcons({icons:{ArrowDown,ArrowUpRight,Download,Mail,Menu,MapPin,ArrowLeft,ArrowRight,Pause,Trophy,Plus}})

const menu=document.querySelector('.menu')
const nav=document.querySelector('nav')
function showMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
}
menu.onclick=()=>showMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target)) showMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape') showMenu(false)})
const links=[...nav.children]
function updateNav(){
  const current=links.findLast(a=>document.querySelector(a.hash).getBoundingClientRect().top<=innerHeight*.36)
  links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',updateNav,{passive:true})
updateNav()
const houston=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'2-digit',minute:'2-digit',second:'2-digit'})
function tick(){document.querySelector('time').textContent=houston.format(new Date())}
tick()
setInterval(tick,1000)

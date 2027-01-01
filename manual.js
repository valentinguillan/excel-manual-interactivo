'use strict';
const $=s=>document.querySelector(s);
const panels=Array.from(document.querySelectorAll('main section'));
const links=Array.from(document.querySelectorAll('nav a'));
const menu=$('#indice'), play=$('#motion');
const phone=matchMedia($('picture source').media);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,active=-1,scheduled=false;
function label(){
 const text=paused?'Reproducir animaciones':'Pausar animaciones';
 play.title=text;play.setAttribute('aria-label',text);
 play.classList.toggle('parado',paused);
}
function stop(v){
 v.pause();
 if(v.hasAttribute('src')){
  v.classList.remove('listo');
  v.removeAttribute('src');v.load();
 }
}
function visit(i){
 if(i<0||i>=panels.length)return;
 const target=panels[i];
 history.replaceState(null,'','#'+target.id);
 target.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
}
function toggle(){
 paused=!paused;
 label();update();
}
for(const [i,section] of panels.entries()){
 const vid=section.querySelector('video');
 vid.muted=true;
 vid.addEventListener('playing',()=>vid.classList.add('listo'));
 vid.addEventListener('error',()=>vid.classList.remove('listo'));
 vid.addEventListener('click',()=>{if(i===active)toggle()});
}
function update(){
 scheduled=false;
 const head=$('header').getBoundingClientRect().bottom;
 const bodyH=innerHeight-head;
 const box=panels.map(p=>p.getBoundingClientRect());
 const visible=box.map(r=>Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(head,r.top)));
 const best=visible.indexOf(Math.max(...visible));
 if(active!==best){
  active=best;
  $('#pagina').textContent=panels[active].dataset.num;
  $('#nombre').textContent=panels[active].querySelector('h2').textContent;
  $('#anterior').disabled=active===0;
  $('#siguiente').disabled=active===panels.length-1;
  $('#avance').style.transform='scaleX('+((active+1)/panels.length)+')';
  links.forEach((l,i)=>i===active?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'));
 }
 const enabled=!paused&&!document.hidden&&!menu.open;
 panels.forEach((section,i)=>{
  const vid=section.querySelector('video');
  if(Math.abs(i-active)>2){stop(vid);return}
  const shouldPlay=enabled && (i===active || visible[i]>.38*Math.min(box[i].height,bodyH));
  if(!shouldPlay){if(!vid.paused)vid.pause();return}
  const path=(phone.matches?'movil/':'escritorio/')+section.dataset.num+'.mp4';
  if(vid.getAttribute('src')!==path){vid.src=path;vid.muted=true}
  if(vid.paused)vid.play().catch(err=>{
   if(err.name==='NotAllowedError'&&i===active){paused=true;label()}
  });
 });
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
$('#anterior').onclick=()=>visit(active-1);
$('#siguiente').onclick=()=>visit(active+1);
play.onclick=toggle;
$('.abrir').onclick=()=>{
 menu.showModal();update();
 const r=links[active].getBoundingClientRect(),b=menu.getBoundingClientRect();
 if(r.bottom>b.bottom||r.top<b.top+74)menu.scrollTop+=r.top-b.top-b.height*.4;
};
$('.cab button').onclick=()=>menu.close();
menu.addEventListener('click',ev=>{
 if(ev.target!==menu)return;
 const r=menu.getBoundingClientRect();
 if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)menu.close();
});
menu.addEventListener('close',schedule);
links.forEach((a,i)=>a.onclick=ev=>{
 ev.preventDefault();menu.close();visit(i)
});
document.addEventListener('keydown',ev=>{
 if(menu.open||ev.altKey||ev.metaKey||ev.ctrlKey)return;
 if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();visit(active+(ev.key==='ArrowRight'?1:-1))}
 if(ev.code==='Space'&&ev.target===document.body){ev.preventDefault();toggle()}
});
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
addEventListener('pageshow',schedule);
document.addEventListener('visibilitychange',schedule);
reduce.addEventListener('change',()=>{paused=reduce.matches;label();schedule()});
phone.addEventListener('change',()=>{
 const index=active;panels.forEach(el=>stop(el.querySelector('video')));
 if(index>=0)panels[index].scrollIntoView({block:'start',behavior:'instant'});
 schedule();
});
label();update();

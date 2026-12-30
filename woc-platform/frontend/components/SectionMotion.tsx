'use client';

import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {useReducedMotion} from 'motion/react';

// Enhance database-driven sections without hiding server-rendered content or
// adding wrappers that would change grid layouts and sticky positioning.
const targets=[
 '.career-opportunity-card', '.campus-post-card', '.event-slide-card',
 '.student-dashboard .stat-card', '.organization-shell .stat-card',
 '.student-profile-layout>.panel', '.notification-linked-card',
 '.organization-shell .dashboard-body>.panel',
].join(',');

export default function SectionMotion(){
 const pathname=usePathname();
 const reduced=useReducedMotion();
 useEffect(()=>{
  if(reduced!==false||!('IntersectionObserver' in window))return;
  const seen=new WeakSet<Element>();
  const animations=new Set<Animation>();
  let frame=0;
  let stopped=false;
  function play(element:HTMLElement,index=0){
   if(stopped||!element.isConnected||!element.animate)return;
   // Individual translate leaves existing hover/motion transforms intact.
   const animation=element.animate([
    {opacity:.55,translate:'0 16px'}, {opacity:1,translate:'0 0'},
   ],{duration:460,delay:Math.min(index*55,220),easing:'cubic-bezier(.22,1,.36,1)'});
   animations.add(animation);
   animation.onfinish=()=>animations.delete(animation);
   animation.oncancel=()=>animations.delete(animation);
  }
  const observer=new IntersectionObserver(entries=>{
   let index=0;
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    observer.unobserve(entry.target);
    play(entry.target as HTMLElement,index++);
   }
  },{threshold:.08});
  let heading:HTMLElement|null=null;
  let title='';
  function scan(){
   frame=0;if(stopped)return;
   document.querySelectorAll<HTMLElement>(targets).forEach(element=>{
    if(seen.has(element))return;
    seen.add(element);
    // Existing MotionPrimitives already animate these on the public pages.
    if(element.closest('[data-motion-section]'))return;
    observer.observe(element);
   });
   const next=document.querySelector<HTMLElement>('.dashboard-body>h1');
   if(next&&(heading!==next||title!==next.textContent)){
    heading=next;title=next.textContent||'';play(next);
   }
  }
  const mutations=new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(scan)});
  mutations.observe(document.body,{childList:true,subtree:true});
  const pointerFine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  let pointerFrame=0;
  let pointerTarget:HTMLElement|null=null;
  let pointerX=0,pointerY=0;
  const spotlight=(event:PointerEvent)=>{
   const element=(event.target as Element)?.closest<HTMLElement>('.woc-motion-home .feature-card,.module-card,.career-opportunity-card,.campus-post-card');
   if(!element)return;
   pointerTarget=element;pointerX=event.clientX;pointerY=event.clientY;
   if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;if(!pointerTarget?.isConnected)return;const box=pointerTarget.getBoundingClientRect();pointerTarget.style.setProperty('--spotlight-x',`${pointerX-box.left}px`);pointerTarget.style.setProperty('--spotlight-y',`${pointerY-box.top}px`)});
  };
  if(pointerFine)document.addEventListener('pointermove',spotlight,{passive:true});
  scan();
  return()=>{stopped=true;document.removeEventListener('pointermove',spotlight);cancelAnimationFrame(pointerFrame);mutations.disconnect();observer.disconnect();cancelAnimationFrame(frame);animations.forEach(a=>a.cancel());animations.clear()};
 },[pathname,reduced]);
 useEffect(()=>{
  if(pathname!=='/'||reduced!==false)return;
  const records=new Map<HTMLElement,{elements:HTMLElement[];saved:string[]}>();
  const active=new Set<HTMLElement>();
  let raf=0;
  let scanFrame=0;
  let cachedHeight=window.innerHeight;
  let cachedMobile=window.matchMedia('(max-width:767px)').matches;
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{const sec=entry.target as HTMLElement;const rec=records.get(sec);if(entry.isIntersecting){active.add(sec);rec?.elements.forEach(el=>{el.style.willChange='transform, opacity'});}else{active.delete(sec);rec?.elements.forEach(el=>{el.style.willChange='auto'});}});schedule()},{rootMargin:'120px 0px'});
  function draw(){
   raf=0;
   if(active.size===0)return;
   const height=cachedHeight;
   const mobile=cachedMobile;
   active.forEach(section=>{
    const record=records.get(section);if(!record)return;
    const rect=section.getBoundingClientRect();
    const entry=Math.min(1,Math.max(0,(height-rect.top)/(height*.62)));
    const exit=Math.min(1,Math.max(0,(height*.16-rect.bottom)/(height*.3)));
    const focused=section.contains(document.activeElement);
    const y=focused?0:(1-entry)*(mobile?24:64)-exit*(mobile?8:20);
    const scale=focused?1:1-(1-entry)*(mobile?.01:.028)-exit*.006;
    const op=focused?1:Math.min(1,Math.max(0,(mobile?.65:.42)+(mobile?.35:.58)*entry-exit*.08));
    record.elements.forEach(el=>{el.style.transform=`translate3d(0,${y.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;el.style.opacity=op.toFixed(3)});
   });
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  const onResize=()=>{cachedHeight=window.innerHeight;cachedMobile=window.matchMedia('(max-width:767px)').matches;schedule()};
  const scan=()=>{
   scanFrame=0;
   document.querySelectorAll<HTMLElement>('.woc-motion-home>section').forEach(section=>{
    if(records.has(section)||section.matches('.hero,.events-rail-track,.home-careers-fit,.campus-section')||section.querySelector('.events-hscroll,[class*="sticky"]'))return;
    const elements=Array.from(section.children).filter((el):el is HTMLElement=>el instanceof HTMLElement&&!el.matches('svg,script,style'));
    records.set(section,{elements,saved:elements.map(el=>el.getAttribute('style')||'')});
    section.dataset.sectionFlow='scroll';observer.observe(section);
   });schedule();
  };
  const scheduleScan=()=>{if(!scanFrame)scanFrame=requestAnimationFrame(scan)};
  const mutations=new MutationObserver(scheduleScan);mutations.observe(document.body,{childList:true,subtree:true});
  scan();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',onResize,{passive:true});document.addEventListener('focusin',schedule);
  return()=>{observer.disconnect();mutations.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(scanFrame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',onResize);document.removeEventListener('focusin',schedule);records.forEach((record,section)=>{delete section.dataset.sectionFlow;record.elements.forEach((el,i)=>{if(record.saved[i])el.setAttribute('style',record.saved[i]);else el.removeAttribute('style')})})};
 },[pathname,reduced]);
 useEffect(()=>{
  if(pathname!=='/'||reduced!==false)return;
  const careers=document.querySelector<HTMLElement>('.home-careers-fit>.container');
  const campus=document.querySelector<HTMLElement>('.woc-motion-home>.campus-section');
  const content=campus?.querySelector<HTMLElement>('.campus-content');
  if(!careers||!campus||!content)return;
  const original=[careers,campus,content].map(el=>el.getAttribute('style'));
  let frame=0;
  let campusActive=true;
  let cachedHeight=window.innerHeight;
  let cachedMobile=window.innerWidth<768;
  campus.dataset.careerTransition='reveal';
  campus.style.willChange='transform, opacity';
  content.style.willChange='transform, opacity';
  careers.style.willChange='transform, opacity';
  const io=new IntersectionObserver(entries=>{campusActive=entries.some(e=>e.isIntersecting);if(campusActive)schedule()},{rootMargin:'120px 0px'});
  io.observe(campus);io.observe(careers);
  const draw=()=>{
   frame=0;
   if(!campusActive)return;
   const h=cachedHeight,rect=campus.getBoundingClientRect();
   const mobile=cachedMobile;
   const raw=Math.min(1,Math.max(0,(h-rect.top)/(h*.9)));
   const progress=campus.contains(document.activeElement)?1:raw*raw*(3-2*raw);
   const sCampus=0.94+progress*0.06;
   campus.style.transform=`scale(${sCampus.toFixed(4)})`;
   campus.style.borderRadius=`${Math.round((1-progress)*(mobile?18:28))}px`;
   content.style.transform=`translate3d(0,${((1-progress)*(mobile?28:72)).toFixed(1)}px,0)`;
   content.style.opacity=(.45+.55*progress).toFixed(3);
   careers.style.transform=`scale(${(1-progress*.045).toFixed(4)})`;
   careers.style.opacity=(1-progress*.2).toFixed(3);
   careers.style.transformOrigin='center bottom';
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  const onResize=()=>{cachedHeight=window.innerHeight;cachedMobile=window.innerWidth<768;schedule()};
  draw();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',onResize,{passive:true});document.addEventListener('focusin',schedule);
  return()=>{io.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',onResize);document.removeEventListener('focusin',schedule);delete campus.dataset.careerTransition;[careers,campus,content].forEach((el,i)=>{if(original[i]===null)el.removeAttribute('style');else el.setAttribute('style',original[i]!)})};
 },[pathname,reduced]);
 return null;
}

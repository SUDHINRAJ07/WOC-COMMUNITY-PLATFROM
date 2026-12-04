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
  mutations.observe(document.body,{childList:true,subtree:true,characterData:true});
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
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)active.add(entry.target as HTMLElement);else active.delete(entry.target as HTMLElement)});schedule()},{rootMargin:'120px 0px'});
  function draw(){
   raf=0;
   const height=window.innerHeight;
   const mobile=window.matchMedia('(max-width:767px)').matches;
   active.forEach(section=>{
    const record=records.get(section);if(!record)return;
    const rect=section.getBoundingClientRect();
    const entry=Math.min(1,Math.max(0,(height-rect.top)/(height*.65)));
    const exit=Math.min(1,Math.max(0,(height*.16-rect.bottom)/(height*.3)));
    const focused=section.contains(document.activeElement);
    const y=focused?0:(1-entry)*(mobile?30:78)-exit*(mobile?10:24);
    const scale=focused?1:1-(1-entry)*(mobile?.012:.035)-exit*.008;
    record.elements.forEach(el=>{el.style.translate=`0 ${y.toFixed(2)}px`;el.style.scale=String(scale);el.style.opacity=String(focused?1:(mobile?.6:.35)+(mobile?.4:.65)*entry-exit*.1)});
   });
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  const scan=()=>{
   document.querySelectorAll<HTMLElement>('.woc-motion-home>section').forEach(section=>{
    if(records.has(section)||section.matches('.hero,.events-rail-track,.home-careers-fit,.campus-section')||section.querySelector('.events-hscroll,[class*="sticky"]'))return;
    const elements=Array.from(section.children).filter((el):el is HTMLElement=>el instanceof HTMLElement&&!el.matches('svg,script,style'));
    records.set(section,{elements,saved:elements.map(el=>el.getAttribute('style')||'')});
    section.dataset.sectionFlow='scroll';observer.observe(section);
   });schedule();
  };
  const mutations=new MutationObserver(scan);mutations.observe(document.body,{childList:true,subtree:true});
  scan();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);document.addEventListener('focusin',schedule);
  return()=>{observer.disconnect();mutations.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);document.removeEventListener('focusin',schedule);records.forEach((record,section)=>{delete section.dataset.sectionFlow;record.elements.forEach((el,i)=>{if(record.saved[i])el.setAttribute('style',record.saved[i]);else el.removeAttribute('style')})})};
 },[pathname,reduced]);
 useEffect(()=>{
  if(pathname!=='/'||reduced!==false)return;
  const careers=document.querySelector<HTMLElement>('.home-careers-fit>.container');
  const campus=document.querySelector<HTMLElement>('.woc-motion-home>.campus-section');
  const content=campus?.querySelector<HTMLElement>('.campus-content');
  if(!careers||!campus||!content)return;
  const original=[careers,campus,content].map(el=>el.getAttribute('style'));
  let frame=0;
  campus.dataset.careerTransition='reveal';
  const draw=()=>{
   frame=0;
   const h=window.innerHeight,rect=campus.getBoundingClientRect();
   const mobile=window.innerWidth<768;
   const raw=Math.min(1,Math.max(0,(h-rect.top)/(h*.9)));
   const progress=campus.contains(document.activeElement)?1:raw*raw*(3-2*raw);
   const inset=(1-progress)*(mobile?12:24);
   campus.style.clipPath=`inset(${(1-progress)*5}% ${inset}% 0 round ${(1-progress)*40}px)`;
   content.style.translate=`0 ${(1-progress)*(mobile?36:90)}px`;
   content.style.opacity=String(.45+.55*progress);
   careers.style.scale=String(1-progress*.055);
   careers.style.opacity=String(1-progress*.22);
   careers.style.transformOrigin='center bottom';
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  draw();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);document.addEventListener('focusin',schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);document.removeEventListener('focusin',schedule);delete campus.dataset.careerTransition;[careers,campus,content].forEach((el,i)=>{if(original[i]===null)el.removeAttribute('style');else el.setAttribute('style',original[i]!)})};
 },[pathname,reduced]);
 return null;
}

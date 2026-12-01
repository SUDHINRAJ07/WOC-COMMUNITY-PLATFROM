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
 return null;
}

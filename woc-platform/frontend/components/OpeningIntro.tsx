'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import BrandWind from './BrandWind';
import './opening-intro.css';

export type IntroPhase='pending'|'playing'|'leaving'|'done';

// Resets automatically on every browser refresh while skipping SPA back-nav within the same load.
let playedInCurrentLoad=false;

export default function OpeningIntro({
 onComplete,
 onPhaseChange,
}:{
 onComplete:()=>void;
 onPhaseChange?:(phase:IntroPhase)=>void;
}){
 const [phase,setPhase]=useState<IntroPhase>('pending');
 const dialogRef=useRef<HTMLDialogElement>(null);
 const videoRef=useRef<HTMLVideoElement>(null);
 const finished=useRef(false);
 const notified=useRef(false);
 const active=phase==='playing'||phase==='leaving';

 const finish=useCallback((immediate=false)=>{
  if(finished.current)return;
  finished.current=true;
  playedInCurrentLoad=true;
  setPhase(immediate?'done':'leaving');
 },[]);

 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection;
  const navEntry=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  const isReload=navEntry?.type==='reload';
  if(motion.matches||connection?.saveData||playedInCurrentLoad||window.location.hash||(!isReload&&window.scrollY>24)){
   finish(true);
  }else{
   if(isReload&&window.scrollY>0){
    window.scrollTo({top:0,behavior:'auto'});
   }
   setPhase('playing');
  }
  const change=()=>{if(motion.matches)finish(true)};
  motion.addEventListener('change',change);
  return()=>motion.removeEventListener('change',change);
 },[finish]);

 useEffect(()=>{
  onPhaseChange?.(phase);
  document.documentElement.dataset.wocIntro=phase;
  if(phase==='playing'){
   document.documentElement.dataset.wocPortal='wait';
  }else if(phase==='leaving'){
   document.documentElement.dataset.wocPortal='open';
  }else if(phase==='pending'){
   delete document.documentElement.dataset.wocPortal;
  }
 },[phase,onPhaseChange]);

 useEffect(()=>{
  return()=>{
   delete document.documentElement.dataset.wocIntro;
   delete document.documentElement.dataset.wocPortal;
  };
 },[]);

 useEffect(()=>{
  if(!active)return;
  const dialog=dialogRef.current,video=videoRef.current;
  if(!dialog||!video)return;
  if(typeof dialog.showModal!=='function'){finish(true);return}
  const bodyOverflow=document.body.style.overflow;
  const rootOverflow=document.documentElement.style.overflow;
  document.body.style.overflow='hidden';
  document.documentElement.style.overflow='hidden';
  try{dialog.showModal()}catch{finish(true)}
  video.muted=true;
  try{video.currentTime=0}catch{/* Ignored if metadata is not ready yet. */}
  video.play().catch(()=>finish(true));
  const timeout=window.setTimeout(()=>finish(true),8000);
  return()=>{
   window.clearTimeout(timeout);
   video.pause();
   dialog.close();
   document.body.style.overflow=bodyOverflow;
   document.documentElement.style.overflow=rootOverflow;
  };
 },[active,finish]);

 useEffect(()=>{
  if(phase!=='leaving')return;
  // Let the compositor crossfade the intro; no per-frame full-screen mask.
  const timeout=window.setTimeout(()=>setPhase('done'),600);
  return()=>window.clearTimeout(timeout);
 },[phase]);

 useEffect(()=>{
  if(phase!=='done'||notified.current)return;
  notified.current=true;
  onComplete();
 },[phase,onComplete]);

 if(!active)return null;
 return <dialog ref={dialogRef} className={`woc-opening-intro${phase==='leaving'?' is-leaving':''}`} aria-label="Welcome to WOC" data-lenis-prevent onCancel={event=>{event.preventDefault();finish()}}>
  <div className="woc-opening-ambient" aria-hidden="true"/>
  <video ref={videoRef} className="woc-opening-film" src="/videos/woc-opening-optimized.mp4" poster="/videos/woc-opening-v2.jpg" width={1920} height={1080} autoPlay muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} aria-hidden="true" onError={()=>finish(true)} onEnded={()=>finish()} onTimeUpdate={event=>{
   if(event.currentTarget.currentTime>=3.4)finish();
  }}/>
  <div className="woc-opening-shade" aria-hidden="true"/>
  <div className="woc-opening-flare" aria-hidden="true"/>
  <div className="woc-opening-portal-glow" aria-hidden="true"/>
  <div className="woc-opening-header">
   <div className="woc-opening-brand" aria-hidden="true"><BrandWind size={34}/><span>WOC<small>STUDENT COMMUNITY</small></span></div>
  </div>
 </dialog>;
}

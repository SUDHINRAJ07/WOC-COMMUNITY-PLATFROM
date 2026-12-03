'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import BrandWind from './BrandWind';
import './opening-intro.css';

const SEEN_KEY='woc-opening-v2-seen';
type Phase='pending'|'playing'|'leaving'|'done';

export default function OpeningIntro({onComplete}:{onComplete:()=>void}){
 const [phase,setPhase]=useState<Phase>('pending');
 const dialogRef=useRef<HTMLDialogElement>(null);
 const videoRef=useRef<HTMLVideoElement>(null);
 const finished=useRef(false);
 const notified=useRef(false);
 const active=phase==='playing'||phase==='leaving';
 const finish=useCallback((immediate=false)=>{
  if(finished.current)return;
  finished.current=true;
  setPhase(immediate?'done':'leaving');
 },[]);

 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection;
  let seen=false;
  try{seen=sessionStorage.getItem(SEEN_KEY)==='1'}catch{/* Storage may be unavailable in private browsing. */}
  if(motion.matches||connection?.saveData||seen||window.location.hash||window.scrollY>24){
   finish(true);
  }else{
   setPhase('playing');
  }
  const change=()=>{if(motion.matches)finish(true)};
  motion.addEventListener('change',change);
  return()=>motion.removeEventListener('change',change);
 },[finish]);

 useEffect(()=>{
  if(!active)return;
  const dialog=dialogRef.current,video=videoRef.current;
  if(!dialog||!video)return;
  if(typeof dialog.showModal!=='function'){finish(true);return}
  try{sessionStorage.setItem(SEEN_KEY,'1')}catch{/* Playback still works without storage. */}
  const bodyOverflow=document.body.style.overflow;
  const rootOverflow=document.documentElement.style.overflow;
  document.body.style.overflow='hidden';
  document.documentElement.style.overflow='hidden';
  // The native modal keeps the background inert and traps keyboard focus.
  try{dialog.showModal()}catch{finish(true)}
  video.muted=true;
  video.play().catch(()=>finish(true));
  // Slow networks, interrupted media and unavailable codecs must never block entry.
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
  videoRef.current?.pause();
  const timer=window.setTimeout(()=>setPhase('done'),950);
  return()=>window.clearTimeout(timer);
 },[phase]);

 useEffect(()=>{
  if(phase!=='done'||notified.current)return;
  notified.current=true;
  onComplete();
 },[phase,onComplete]);

 if(!active)return null;
 return <dialog ref={dialogRef} className={`woc-opening-intro${phase==='leaving'?' is-leaving':''}`} aria-label="Welcome to WOC" aria-describedby="woc-intro-description" data-lenis-prevent onCancel={event=>{event.preventDefault();finish()}}>
  <div className="woc-opening-ambient" aria-hidden="true"/>
  <video ref={videoRef} className="woc-opening-film" src="/videos/woc-opening-v2.mp4" poster="/videos/woc-opening-v2.jpg" width={1920} height={1080} autoPlay muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} aria-hidden="true" onError={()=>finish(true)} onEnded={()=>finish()} onTimeUpdate={event=>{
   const video=event.currentTarget;
   dialogRef.current?.style.setProperty('--intro-progress',String(Math.min(1,video.currentTime/4.05)));
   if(video.currentTime>=4)finish();
  }}/>
  <div className="woc-opening-shade" aria-hidden="true"/>
  <div className="woc-opening-header">
   <div className="woc-opening-brand" aria-hidden="true"><BrandWind size={34}/><span>WOC<small>WIND OF CHANGE</small></span></div>
  </div>
  <p id="woc-intro-description" className="woc-opening-description">Follow the wind of possibility.</p>
  <div className="woc-opening-progress" aria-hidden="true"><span/></div>
 </dialog>;
}

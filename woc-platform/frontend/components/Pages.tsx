'use client';
import dynamic from 'next/dynamic';
import {PasswordInput} from './PasswordInput';
import {AccessibleModal} from './AccessibleModal';
import {CommitteePage} from './CommitteePage';
const SignupEmailOtp=dynamic(()=>import('./SignupEmailOtp').then(m=>m.SignupEmailOtp));
const JoinCommunity=dynamic(()=>import('./PortalRegistration').then(m=>m.JoinCommunity));
const OrganizationRegistration=dynamic(()=>import('./PortalRegistration').then(m=>m.OrganizationRegistration));


import {redirectAfterAuthentication} from '@/lib/api';

import {useCallback,useEffect,useId,useState,useRef,ReactNode} from 'react';

import Link from 'next/link';
import CompetitionShowcase from './CompetitionShowcase';

import {motion,AnimatePresence} from 'motion/react';
import {useReducedMotion} from '@/lib/useReducedMotion';

import {Swiper,SwiperSlide} from 'swiper/react';

import {Navigation,Pagination} from 'swiper/modules';

import 'swiper/css';import 'swiper/css/pagination';

import {Users,BookOpen,Briefcase,Rocket,Calendar,Globe,Trophy,Music,Check,MapPin,Clock,Search,ChevronLeft,ChevronRight,Pause,Play,ShieldCheck,GraduationCap,Lightbulb,HeartHandshake,CheckCircle,Layers,ArrowRight,ArrowUpRight,Mail} from 'lucide-react';

import {useQuery,useQueryClient} from '@tanstack/react-query';

import {useForm} from 'react-hook-form';

import {zodResolver} from '@hookform/resolvers/zod';

import {z} from 'zod';

import {modules,programs,Program,money,studentCampusEvents} from '@/lib/data';
import {KineticText,MagneticWrap,MaskReveal,ParallaxBox,ParallaxHero,ScrollScrubLine,AnimatedCounter,MotionCardHover,HorizontalScrollRail,PublicPageTransition,FeatureStackShowcase,HorizontalEventsStrip,EventsScrollRail} from './MotionPrimitives';
import BrandWind from './BrandWind';

import {api} from '@/lib/api';

import {programImage,moduleImage} from '@/lib/images';

import {useWoc,Registration} from './Platform';

const CompanyDashboard=dynamic(()=>import('./CompanyDashboard').then(m=>m.CompanyDashboard));

const SuperAdminDashboard=dynamic(()=>import('./SuperAdminDashboard').then(m=>m.SuperAdminDashboard));

const CollegeDashboard=dynamic(()=>import('./CollegeDashboard').then(m=>m.CollegeDashboard));

const StudentDashboard=dynamic(()=>import('./StudentDashboard').then(m=>m.StudentDashboard));

import { CareerPortal, OpportunityDetail } from './CareerPortal';
import {campusEventPath} from '@/lib/public-paths';

const OnboardingView=dynamic(()=>import('./OnboardingView').then(m=>m.OnboardingView));

const icons=[Users,BookOpen,Briefcase,Rocket,Calendar,Globe,Trophy,Music];

export function Reveal({children,className=''}:{children:ReactNode;className?:string}){const reduce=useReducedMotion();return <motion.div className={className} initial={false} whileInView={reduce?{}:{y:[16,0],opacity:[.75,1]}} viewport={{once:true,amount:.12}} transition={{duration:.55,ease:'easeOut'}}>{children}</motion.div>}

function Eyebrow({children}:{children:ReactNode}){return <p className="eyebrow">{children}</p>}

const ELEVATE_COURSES_URL='https://elevate.courses/courses';
const ELEVATE_TRACKS=[
 {title:'AI & Technology',description:'Applied AI workflows, Python, modern engineering, and practical technical skills.'},
 {title:'Product & MVP Building',description:'Turn ideas into real prototypes, build MVPs, and ship hands-on deliverables.'},
 {title:'Business, SEO & Strategy',description:'Master growth marketing, search optimization, analytics, and business fundamentals.'},
 {title:'Live Learning & Career Paths',description:'Guided role roadmaps and interactive live sessions led by industry practitioners.'},
];
const ELEVATE_SPOTLIGHTS=[
 {label:'AI & Engineering',caption:'Hands-on AI workflows & robotics',image:'/images/course-ai.webp'},
 {label:'Code & Systems',caption:'Python, APIs & software craft',image:'/images/course-python.webp'},
 {label:'Data & Strategy',caption:'Analytics, insights & decision-making',image:'/images/course-data.webp'},
 {label:'Product & MVP',caption:'Design prototypes & launch faster',image:'/images/course-mvp.webp'},
];
const ELEVATE_BRIDGE_STEPS=[
 {step:'01',title:'Explore on Elevate',text:'Open Elevate’s official catalog to discover AI, technology, and business courses.',cta:'Browse Elevate Catalog',href:ELEVATE_COURSES_URL,external:true},
 {step:'02',title:'Learn at Your Pace',text:'Study structured lessons, live learning cohorts, and real-world career paths.',cta:'Start Learning',href:ELEVATE_COURSES_URL,external:true},
 {step:'03',title:'Grow with WOC',text:'Apply your skills inside WOC Careers, Incubation, Events, and campus communities.',cta:'Explore WOC Pathways',href:'/careers/',external:false},
];
function ElevateBrandMark({size=24,tone='dark'}:{size?:number;tone?:'dark'|'light'}){
 const uid=useId().replace(/:/g,'');
 const gradId=`elv-orb-${uid}`,clipId=`elv-clip-${uid}`;
 const wordSize=Math.round(size*0.76);
 return <span className={`elevate-brand-lockup${tone==='light'?' is-light':''}`} style={{gap:`${Math.max(2,Math.round(size*0.09))}px`}}>
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
   <defs>
    <linearGradient id={gradId} x1="4" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
     <stop offset="0%" stopColor="#ff921e"/>
     <stop offset="52%" stopColor="#ff6200"/>
     <stop offset="100%" stopColor="#e63e00"/>
    </linearGradient>
    <clipPath id={clipId}><circle cx="16" cy="16" r="14.5"/></clipPath>
   </defs>
   <g clipPath={`url(#${clipId})`}>
    <circle cx="16" cy="16" r="14.5" fill={`url(#${gradId})`}/>
    <path d="M16.5 1.5C7 5.5 2.5 14 5.5 24.5L1 21C-.5 12 4.5 3.5 14 1Z" fill="#ffb347" opacity=".34"/>
    <path d="M11 29.5C3.5 24.5 2 14.5 8 5.5L2 14C1 22 4 28.5 11 29.5Z" fill="#c93200" opacity=".28"/>
    <path d="M10.8 18.0L23.5 13.7C22.9 9.5 19.3 7.2 15.2 7.8C10.6 8.5 8.5 13.3 9.2 18.2C9.9 23.0 14.3 25.4 19.1 24.4C21.6 23.8 23.3 22.3 24.2 20.6" stroke="#fff" strokeWidth="3.35" strokeLinecap="round" strokeLinejoin="round"/>
   </g>
  </svg>
  <span className="elevate-wordmark" style={{fontSize:`${wordSize}px`}}>levate</span>
 </span>;
}

function Title({label,title,description}:{label:string;title:string;description?:string}){const reduce=useReducedMotion();return <div className="section-heading"><Eyebrow>{label}</Eyebrow><KineticText text={title} as="h2"/>{description&&<p>{description}</p>}</div>}
const HERO_FIXED_LINES=['Empowering Students','Beyond the Classroom.'];
function HeroHeadline({entryDelay=0}:{entryDelay?:number}){const reduce=useReducedMotion();return <h1 aria-label={HERO_FIXED_LINES.join(' ')}>{HERO_FIXED_LINES.map((line,index)=><span className="hero-title-mask" key={line} aria-hidden="true"><motion.span initial={reduce?false:{y:'112%',rotate:1.8}} animate={{y:0,rotate:0}} transition={{duration:.78,delay:entryDelay+index*.13,ease:[0.34,1.56,0.64,1]}}>{line}</motion.span></span>)}</h1>}

const HERO_FIXED_COPY={
 sub:'FROM STUDENT PASSION TO REAL-WORLD IMPACT.',
 text:'One student community to build practical skills, connect with industry mentors, shine across campus stages and launch meaningful careers.',
 cta:'Explore WOC',
 link:'/about/',
 other:'Join Our Community',
 otherLink:'/join/',
};

type HeroPanSegment=readonly [start:number,end:number,u0:number,u1:number,ctrl?:number];

const HERO_PAN_SEGMENTS:readonly HeroPanSegment[]=[
 [0,0.88,0.5,0.5],
 [0.88,1.45,0.5,0.26],
 [1.45,2.48,0.26,0.26],
 [2.48,2.95,0.26,0.48],
 [2.95,6.4,0.48,0.5],
 [6.4,6.85,0.5,0.45],
 [6.85,7.25,0.45,0.45],
 [7.25,7.65,0.45,0.5],
 [7.65,10.95,0.5,0.5],
 [10.95,11.62,0.5,0.27],
 // Continuous single-arc person-to-person glide: Sender (0.27) -> Document (0.47) -> Receiver (0.76)
 [11.62,13.18,0.27,0.76,0.44],
 // Gentle crossfade sweep back across hallway to Handshake initiator
 [13.18,13.8,0.76,0.29],
 // Continuous single-arc glide: Left person (0.29) -> Handshake clasp (0.47) -> Receiver (0.74)
 [13.8,15.18,0.29,0.74,0.44],
 // Calm settle onto programmer centered at monitor & keyboard
 [15.18,15.72,0.74,0.67],
 [15.72,16.84,0.67,0.67],
 // Smooth return to 0.50 for seamless loop back into walking trio
 [16.84,17.34,0.67,0.5],
];

function getHeroVideoFocusX(time:number){
 for(const [t0,t1,u0,u1,ctrl] of HERO_PAN_SEGMENTS){
  if(time<=t1){
   if(t1<=t0||(u0===u1&&ctrl===undefined))return u1;
   const p=Math.max(0,Math.min(1,(time-t0)/(t1-t0)));
   const s=p*p*(3-2*p);
   if(ctrl!==undefined){
    const inv=1-s;
    return inv*inv*u0+2*inv*s*ctrl+s*s*u1;
   }
   return u0+(u1-u0)*s;
  }
 }
 return 0.5;
}

const HOME_ELEVATE_SPOTLIGHTS=ELEVATE_SPOTLIGHTS.filter(item=>item.image!=='/images/course-data.webp');

export function Home(){
 const [activePathway,setActivePathway]=useState(0);
 const [elevateSpotlight,setElevateSpotlight]=useState(0);
 const reduce=useReducedMotion();
 const heroSectionRef=useRef<HTMLElement>(null);
 const heroVideoRef=useRef<HTMLVideoElement>(null);
 const marqueeItems=['WOC Academy','Campus Chapters','Verified Employers','Student Leaders','Skill Projects','Incubation Lab','Campus Events','Sports & Culturals'];
 const campusMarqueeItems=['PSG Tech · Rhythm Fest','CIT · AI Bootcamp','Kumaraguru · CodeSprint','SSN · UI/UX Design Jam','Thiagarajar · Security Lab','Verified Pilot Mentors','Project Guilds','Demo Day 2026'];
 const activeElevate=HOME_ELEVATE_SPOTLIGHTS[elevateSpotlight%HOME_ELEVATE_SPOTLIGHTS.length];
 useEffect(()=>{
  if(reduce)return;
  const timer=setInterval(()=>setElevateSpotlight(s=>(s+1)%HOME_ELEVATE_SPOTLIGHTS.length),4200);
  return()=>clearInterval(timer);
 },[reduce]);
 useEffect(()=>{
  const v=heroVideoRef.current;
  if(!v)return;
  v.muted=true;
  v.defaultMuted=true;
  let raf=0;
  let vfc=0;
  let lastPos='';
  let vw=v.clientWidth;
  let vh=v.clientHeight;
  let inView=true;
  let introBlocking=document.documentElement.dataset.wocIntro==='playing';
  const vWithCb=v as HTMLVideoElement&{
   requestVideoFrameCallback?:(cb:()=>void)=>number;
   cancelVideoFrameCallback?:(id:number)=>void;
  };
  const stopLoop=()=>{
   if(raf){window.cancelAnimationFrame(raf);raf=0;}
   if(vfc&&vWithCb.cancelVideoFrameCallback){vWithCb.cancelVideoFrameCallback(vfc);vfc=0;}
  };
  const applyFocus=()=>{
   if(vw>0&&vh>0){
    const srcAspect=(v.videoWidth||1920)/(v.videoHeight||1080);
    const boxAspect=vw/vh;
    if(boxAspect<srcAspect-0.02){
     const visibleFrac=boxAspect/srcAspect;
     const u=getHeroVideoFocusX(v.currentTime||0);
     const pct=Math.max(0,Math.min(1,(u-visibleFrac*0.5)/(1-visibleFrac)))*100;
     const nextPos=`${pct.toFixed(2)}% 50%`;
     if(nextPos!==lastPos){v.style.objectPosition=nextPos;lastPos=nextPos;}
     return true;
    }else if(lastPos!==''){
     v.style.objectPosition='';
     lastPos='';
    }
   }
   return false;
  };
  const scheduleNext=()=>{
   stopLoop();
   if(reduce||!inView||introBlocking||document.hidden||v.paused)return;
   if(vw>0&&vh>0&&vw/vh>=(v.videoWidth||1920)/(v.videoHeight||1080)-0.02)return;
   if(typeof vWithCb.requestVideoFrameCallback==='function'){
    const onFrame=()=>{applyFocus();if(!reduce&&inView&&!introBlocking&&!document.hidden&&!v.paused)vfc=vWithCb.requestVideoFrameCallback!(onFrame);};
    vfc=vWithCb.requestVideoFrameCallback(onFrame);
   }else{
    const tick=()=>{applyFocus();if(!reduce&&inView&&!introBlocking&&!document.hidden&&!v.paused)raf=window.requestAnimationFrame(tick);};
    raf=window.requestAnimationFrame(tick);
   }
  };
  const syncPlayback=()=>{
   introBlocking=document.documentElement.dataset.wocIntro==='playing';
   if(reduce||!inView||introBlocking||document.hidden){
    stopLoop();
    v.pause();
    return;
   }
   v.play().then(()=>{applyFocus();scheduleNext();}).catch(()=>{});
  };
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{
   const rect=entries[0]?.contentRect;
   if(rect){vw=rect.width;vh=rect.height;}
   applyFocus();
   scheduleNext();
  }):null;
  ro?.observe(v);
  const target=heroSectionRef.current||v;
  const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
   inView=entries.some(e=>e.isIntersecting);
   syncPlayback();
  },{rootMargin:'80px 0px'}):null;
  io?.observe(target);
  const mo=new MutationObserver(()=>{syncPlayback();});
  mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-woc-intro']});
  const onVis=()=>syncPlayback();
  document.addEventListener('visibilitychange',onVis);
  if(reduce){v.pause();v.style.objectPosition='';}else{syncPlayback();}
  return()=>{stopLoop();ro?.disconnect();io?.disconnect();mo.disconnect();document.removeEventListener('visibilitychange',onVis);};
 },[reduce]);
 return <main id="main" className="woc-motion-home">
  <link rel="preload" as="image" href="/videos/woc-hero-poster.jpg?v=20261224e" fetchPriority="high"/>
  <section ref={heroSectionRef} className="hero">
   <ParallaxHero className="home-hero-media">
    <div className="hero-image hero-video-frame">
     <video
      ref={heroVideoRef}
      className="hero-video"
      src="/videos/woc-hero-loop.mp4?v=20261224e"
      poster="/videos/woc-hero-poster.jpg?v=20261224e"
      width={1920}
      height={1080}
      autoPlay={!reduce}
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
     />
    </div>
   </ParallaxHero>
   <div className="hero-overlay"/>
   <div className="container hero-content">
    <motion.div initial={false} animate={reduce?{}:{y:0,opacity:1}} transition={{duration:.72,delay:0,ease:[0.22,1,0.36,1]}}>
     <Eyebrow>{HERO_FIXED_COPY.sub}</Eyebrow>
     <HeroHeadline entryDelay={0}/>
     <motion.p initial={false} animate={{y:0,opacity:1}} transition={{duration:.65,delay:.38,ease:[0.22,1,0.36,1]}}>{HERO_FIXED_COPY.text}</motion.p>
     <motion.div className="actions" initial={false} animate={{y:0,scale:1,opacity:1}} transition={{duration:.68,delay:.48,ease:[0.34,1.56,0.64,1]}}>
      <MagneticWrap><Link className="button" href={HERO_FIXED_COPY.link}>{HERO_FIXED_COPY.cta}</Link></MagneticWrap>
      <MagneticWrap strength={0.14}><Link className="button ghost" href={HERO_FIXED_COPY.otherLink}>{HERO_FIXED_COPY.other}</Link></MagneticWrap>
     </motion.div>
    </motion.div>

   </div>
  </section>

  <section className="home-pathways" aria-label="Explore WOC">
   <div className="container home-pathways-hub">
    <div className="home-pathways-story">
     <div className="home-pathway-photos">
      {[{image:'pathway-connect-hcl-v2.webp',alt:'Industry mentor guiding students through a prototype'},{image:'pathway-learn-four-v2.webp',alt:'Four students building a robotics project'},{image:'pathway-career-v1.webp',alt:'Graduate discussing career opportunities with a recruiter'},{image:'pathway-community-v1.webp',alt:'Students creating a campus art installation together'}].map((photo,i)=><img key={photo.image} src={`/images/${photo.image}`} alt={photo.alt} width={1448} height={1086} loading={i===0?'eager':'lazy'} className={activePathway===i?'is-active':''} aria-hidden={activePathway!==i} decoding="async"/>)}
     </div>
     <div key={activePathway} className="home-pathway-caption"><p className="home-pathways-kicker">{['INDUSTRY CONNECTIONS','PRACTICAL LEARNING','YOUR NEXT OPPORTUNITY','CAMPUS COMMUNITY'][activePathway]}</p><h2>{[['Meet professionals.','Discover new ideas.'],['Learn by doing.','Build real skills.'],['Find opportunities.','Start your career.'],['Meet your people.','Grow together.']][activePathway].map(line=><span key={line}>{line}</span>)}</h2></div>
    </div>
    <div className="home-pathways-list">
     {[{name:'01 · Connect with Professionals',icon:Users,link:'industry-connect',description:'Connect with working professionals for industry insights and guidance.'},{name:'02 · Learn & Build Skills',icon:BookOpen,link:'academy',description:'Turn guidance into practical skills through courses, training and projects.'},{name:'03 · Explore Career Opportunities',icon:Briefcase,link:'careers',description:'Discover jobs and internships that match your growing skills.'},{name:'04 · Grow with the Community',icon:GraduationCap,link:'events',description:'Join campus activities, build connections and share your experience.'}].map((f,i)=>(
      <Link key={f.name} href={`/${f.link}/`} className={`home-pathway-link${activePathway===i?' is-active':''}`} onMouseEnter={()=>setActivePathway(i)} onFocus={()=>setActivePathway(i)}><span className="home-pathway-icon"><f.icon size={25} strokeWidth={1.4}/></span><span><h3>{f.name}</h3><p>{f.description}</p></span><span className="home-pathway-arrow"><ChevronRight size={19}/></span></Link>
     ))}
    </div>
   </div>
  </section>

  <section className="section container about-layout">
   <div className="about-collage">
    <MaskReveal variant="circle">
     <img src="/images/innovation-lab.webp" alt="Illustrative students collaborating on a prototype" loading="lazy" style={{height:'480px',width:'100%',borderRadius:'8px',objectPosition:'35% center'}}/>
    </MaskReveal>
    <ParallaxBox offset={28}>
     <div className="image-note">Ideas grow<br/><em>when we connect.</em></div>
    </ParallaxBox>
    <span className="photo-caption">Original AI-created campus imagery</span>
   </div>
   <Reveal>
    <Eyebrow>ABOUT WIND OF CHANGE</Eyebrow>
    <KineticText text="Your ambition. A world of possibilities." as="h2"/>
    <p>WOC brings campus communities, practical learning and industry pathways into one student journey. A place to find your people, build your skills and explore what comes next.</p>
    {[{Icon:ShieldCheck,title:'Purposeful learning',desc:'Practice, projects and real feedback that help you progress.'},{Icon:HeartHandshake,title:'A community around you',desc:'Peers, mentors and institutions working together towards opportunity.'},{Icon:Rocket,title:'Campus-to-career bridge',desc:'From first campus club to verified internships and founder demos.'}].map((item,idx)=>(
     <motion.div key={item.title} className="value-line" initial={reduce?false:{opacity:0,x:-16}} whileInView={reduce?undefined:{opacity:1,x:0}} viewport={{once:true,amount:.2}} transition={{duration:.45,delay:idx*0.09}}>
      <item.Icon/><div><h3>{item.title}</h3><p>{item.desc}</p></div>
     </motion.div>
    ))}
    <MagneticWrap strength={0.14}><Link href="/about/" className="text-link">Discover WOC</Link></MagneticWrap>
   </Reveal>
  </section>

  <FeatureStackShowcase
   header={<Title label="ONE PLATFORM. EIGHT POSSIBILITIES." title="Find your path with WOC." description="Start with what matters to you. Discover where it can take you."/>}
   items={modules.map(m=>({slug:m.slug,name:m.name,line:m.line,description:m.description,image:moduleImage(m.slug)}))}
   fullGrid={
    <div className="module-grid">
     {modules.map((m,i)=>(
      <motion.div key={m.slug} initial={reduce?false:{opacity:0,y:22}} whileInView={reduce?undefined:{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.48,delay:(i%4)*0.07,ease:[0.22,1,0.36,1]}}>
       <Link href={`/${m.slug}/`} className="module-card">
        <img className="module-photo" src={moduleImage(m.slug)} alt="" loading="lazy"/>
        <h3>{m.name}</h3>
        <p>{m.description}</p>
        <span>Explore {m.name}</span>
       </Link>
      </motion.div>
     ))}
    </div>
   }
  />

  <section className="section container home-academy-section">
   <div className="heading-row"><Title label="WOC ACADEMY" title="Learn something. Build something."/><Link href="/academy/" className="text-link">Explore all courses</Link></div>
   <div className="elevate-home-card">
    <div className="elevate-home-copy">
     <div className="academy-partner-crest">
      <span className="crest-woc"><BrandWind size={20}/><strong>WOC</strong></span>
      <span className="crest-times" aria-hidden="true">×</span>
      <ElevateBrandMark size={24}/>
      <span className="elevate-partner-divider" aria-hidden="true"/>
      <span className="elevate-official-badge">OFFICIAL LEARNING PARTNER</span>
     </div>
     <h3>All student courses are now delivered through Elevate.</h3>
     <p>Looking to build new skills? Learn directly on Elevate’s official learning platform with self-paced courses, live sessions, and career paths in AI, technology, and business.</p>
     <ul className="academy-hero-checks" aria-label="Learning highlights on Elevate">
      <li><CheckCircle size={15} aria-hidden="true"/><span>AI &amp; Technology</span></li>
      <li><CheckCircle size={15} aria-hidden="true"/><span>Live Learning</span></li>
      <li><CheckCircle size={15} aria-hidden="true"/><span>Career Paths</span></li>
     </ul>
     <div className="actions">
      <a href={ELEVATE_COURSES_URL} target="_blank" rel="noopener noreferrer" className="elevate-hero-primary-btn">
       <span>Start Learning on Elevate</span>
       <ArrowUpRight size={17} aria-hidden="true"/>
      </a>
      <Link href="/academy/" className="button outline">Visit WOC Academy</Link>
     </div>
    </div>
    <div className="elevate-home-bento">
     <div className="elevate-bento-tabs" role="tablist" aria-label="Featured Elevate learning areas">
      {HOME_ELEVATE_SPOTLIGHTS.map((item,idx)=>(
       <button
        key={item.label}
        type="button"
        role="tab"
        aria-selected={elevateSpotlight===idx}
        className={`elevate-bento-tab${elevateSpotlight===idx?' is-active':''}`}
        onClick={()=>setElevateSpotlight(idx)}
       >
        {item.label}
       </button>
      ))}
     </div>
     <div className="elevate-home-visual">
      <AnimatePresence initial={false}>
       <motion.div
        key={activeElevate.image}
        className="elevate-spotlight-media"
        initial={reduce?false:{opacity:0,scale:1.03}}
        animate={{opacity:1,scale:1}}
        exit={reduce?{opacity:0}:{opacity:0}}
        transition={{duration:reduce?0:.5,ease:[0.22,1,0.36,1]}}
       >
        <img src={activeElevate.image} alt={`${activeElevate.label} — ${activeElevate.caption}`}/>
       </motion.div>
      </AnimatePresence>
      <div className="elevate-spotlight-caption">
       <div>
        <span className="elevate-spotlight-tag"><span className="elevate-live-dot" aria-hidden="true"/>{activeElevate.label}</span>
        <strong>{activeElevate.caption}</strong>
       </div>
      </div>
     </div>
     <div className="elevate-home-subgrid">
      <div className="elevate-portal-dark-tile elevate-home-dark">
       <ElevateBrandMark size={24} tone="dark"/>
       <p>Courses, live sessions &amp; guided career paths</p>
       <span className="elevate-portal-dark-link"><span>Official Partner Hub</span></span>
      </div>
      <div className="elevate-home-thumb">
       <img src="/images/course-data.webp" alt="Student studying analytics and business on Elevate" loading="lazy"/>
      </div>
     </div>
    </div>
   </div>
  </section>

  <section className="why-section">
   <div className="container split">
    <Reveal>
     <Eyebrow>WHY CHOOSE WOC?</Eyebrow>
     <KineticText text="More than a moment. A journey forward." as="h2"/>
     <p>Connect learning with the things you can make, the people you can meet and the opportunities you can explore.</p>
     <ul className="checklist">
      {['Practical skill development','Campus communities and peer support','Employer verification before live listings','Mentorship, ideas and innovation'].map((x,i)=>(
       <motion.li key={x} initial={reduce?false:{opacity:0,x:-14}} whileInView={reduce?undefined:{opacity:1,x:0}} viewport={{once:true,amount:.2}} transition={{duration:.4,delay:i*0.07}}><Check size={18}/>{x}</motion.li>
      ))}
     </ul>
    </Reveal>
    <ParallaxBox offset={24} className="why-visual-wrap">
     <img src="/images/campus-hero.webp" alt="Illustrative campus community of students" loading="lazy"/>
    </ParallaxBox>
   </div>
  </section>

  <section className="home-careers-fit section pale"><div className="container"><div className="heading-row"><Title label="CAREERS & INTERNSHIPS" title="Your next chapter starts here."/><Link href="/careers/" className="text-link">Explore opportunities</Link></div><p className="sample-note">Illustrative roles only. No live vacancies or hiring guarantees.</p><div className="home-careers-grid">{programs.filter(p=>p.module==='careers').map(p=><ProgramCard key={p.slug} program={p} compact/>)}</div></div></section>

  <section className="campus-section">
   <ParallaxBox offset={28} className="campus-bg-parallax">
    <img src="/images/campus-festival.webp" alt="AI-created illustration of a student cultural festival" loading="lazy" style={{position:'absolute',inset:0,top:'-7.5%',width:'100%',height:'115%',opacity:.5,objectFit:'cover'}}/>
   </ParallaxBox>
   <div className="container campus-content">
    <Eyebrow>CAMPUS LIFE</Eyebrow>
    <KineticText text="Bring your energy. Find your stage." as="h2"/>
    <div className="campus-links">
     <Link href="/sports/"><img className="campus-card-photo" src="/images/sports-cricket.webp" alt="Student cricket" loading="lazy"/><Trophy/><h3>Play with purpose.</h3><p>Cricket, football, badminton and your campus team.</p><span>Explore Sports</span></Link>
     <Link href="/culturals/"><img className="campus-card-photo" src="/images/dance-performance.webp" alt="Student cultural stage" loading="lazy"/><Music/><h3>Make it your moment.</h3><p>Music, dance, theatre and creative expression.</p><span>Explore Culturals</span></Link>
    </div>
   </div>
  </section>

  <EventsScrollRail
   header={<div className="heading-row"><Title label="MEET. LEARN. EXPERIENCE." title="Events happening around WOC." description="Campus workshops, hackathons, cultural showcases and student meetups — scroll through to explore."/><Link href="/events/" className="text-link">View all events</Link></div>}
  >
    {studentCampusEvents.map((ev,i)=>(
     <article key={ev.id} className="event-slide-card">
      <Link href={`/events/?event=${ev.id}`} className="event-slide-media event-slide-media--poster">
       <img src={ev.image} alt={ev.title} loading="lazy"/>
       <span className="event-slide-fee">{ev.day} {ev.month}</span>
       <span className="event-slide-num">{String(i+1).padStart(2,'0')}</span>
      </Link>
      <div className="event-slide-body">
       <div className="event-slide-tags"><span>{ev.category}</span><span className="sample-pill">Open To All Colleges</span></div>
       <p className="event-slide-college">{ev.institution}</p>
       <h3>{ev.title}</h3>
       <p>{ev.description}</p>
       <div className="event-slide-meta"><span><Calendar size={14}/>{ev.dateLabel}</span><span><MapPin size={14}/>{ev.venue}</span></div>
       <Link href={`/dashboard/?tab=${encodeURIComponent('Campus Engagement')}&event=${ev.id}`} className="button small outline full">Register in Student Portal</Link>
      </div>
     </article>
    ))}
    {programs.filter(p=>p.module==='events').map((p,i)=>(
     <article key={p.slug} className="event-slide-card">
      <Link href={`/events/${p.slug}/`} className="event-slide-media">
       <img src={programImage(p)} alt={p.title} loading="lazy"/>
       <span className="event-slide-fee">{money(p.fee)}</span>
       <span className="event-slide-num">{String(studentCampusEvents.length+i+1).padStart(2,'0')}</span>
      </Link>
      <div className="event-slide-body">
       <div className="event-slide-tags"><span>{p.category}</span><span className="sample-pill">SAMPLE</span></div>
       <h3>{p.title}</h3>
       <p>{p.description}</p>
       <div className="event-slide-meta"><span><Calendar size={14}/>{p.duration}</span><span><MapPin size={14}/>{p.details.venue||'Chennai / Online'}</span></div>
       <Link href={`/events/${p.slug}/`} className="button small outline full">View details</Link>
      </div>
     </article>
    ))}
  </EventsScrollRail>

  <section className="section pale">
   <div className="container">
    <Title label="WOC INCUBATION" title="Big possibilities start with an idea." description="A scroll-driven founder journey from a real problem to a working demo."/>
    <div className="incubation-line-track">
     <ScrollScrubLine className="incubation-line-fill"/>
     <div className="steps">
      {['Idea','Validation','Prototype','Mentorship','Demo Day'].map((s,i)=>(
       <MotionCardHover key={s} delay={i*0.09}>
        <span><Lightbulb size={22}/></span>
        <h3>{s}</h3>
        <p>{['Find a problem worth solving.','Talk to potential customers.','Build and test something small.','Get constructive expert feedback.','Show what you have learned.'][i]}</p>
       </MotionCardHover>
      ))}
     </div>
    </div>
    <MagneticWrap><Link className="button" href="/incubation/">Explore Founders Lab</Link></MagneticWrap>
   </div>
  </section>

  <section className="section container partner-section">
   <Eyebrow>INSTITUTIONS &amp; INDUSTRY</Eyebrow>
   <KineticText text="Better opportunities. Built together." as="h2"/>
   <p>We welcome conversations with colleges, mentors, employers and program supporters. Partner relationships appear here only after confirmation.</p>
   <div className="partner-types">{['College pilot partners','Employer project partners','Mentors & program supporters'].map((s,i)=><motion.span key={s} initial={reduce?false:{opacity:0,y:12}} whileInView={reduce?undefined:{opacity:1,y:0}} viewport={{once:true,amount:.3}} transition={{duration:.4,delay:i*0.08}}><Globe size={20}/>{s}</motion.span>)}</div>
   <MagneticWrap><Link href="/partnerships/" className="button outline">Become a Partner</Link></MagneticWrap>
   <EcosystemLogos/>
  </section>

  <section className="impact-section">
   <div className="container">
    <Title label="OUTCOMES THAT MATTER" title="Real progress. Clearly built." description="A growing student-to-industry ecosystem connecting campuses, learners and verified career opportunities."/>
    <div className="impact-grid">
     {[{val:10000,suffix:'+',label:'Students',sub:'Active learners & campus community'},{val:100,suffix:'+',label:'Colleges',sub:'Campus chapters & partner institutions'},{val:200,suffix:'+',label:'Companies',sub:'Industry & hiring collaborations'},{val:8,suffix:'',label:'Core Modules',sub:'Student to industry pathways'},{val:100,suffix:'%',label:'Verified Review',sub:'Employer & institutional checks'}].map((stat,i)=>(
      <motion.div key={stat.label} initial={reduce?false:{opacity:0,y:20}} whileInView={reduce?undefined:{opacity:1,y:0}} viewport={{once:true,amount:.25}} transition={{duration:.45,delay:i*0.07}}>
       <span><AnimatedCounter to={stat.val} suffix={stat.suffix}/></span>
       <h3>{stat.label}</h3>
       <p>{stat.sub}</p>
      </motion.div>
     ))}
    </div>
   </div>
  </section>

  <section className="section container split">
   <Reveal>
    <Eyebrow>STUDENT VOICES</Eyebrow>
    <KineticText text="Your experience belongs in the story." as="h2"/>
    <p>Approved student testimonials will appear after our first pilots. We publish real experiences with consent.</p>
    <MagneticWrap strength={0.14}><Link href="/contact/?kind=feedback" className="text-link">Share your feedback</Link></MagneticWrap>
   </Reveal>
   <ParallaxBox offset={16}>
    <Reveal className="quote-empty"><Users size={38} strokeWidth={1}/><h3>Community stories are coming.</h3><p>Learning, belonging and new possibilities, in students’ own words.</p></Reveal>
   </ParallaxBox>
  </section>

  <section className="section pale">
   <div className="container">
    <Title label="FROM THE WOC JOURNAL" title="Ideas for your next step."/>
    <div className="three-grid">
     {['Build a portfolio that shows your work','Make the most of your campus community','Start with a problem worth solving'].map((s,i)=>(
      <MotionCardHover key={s} delay={i*0.08}>
       <Link className="journal-card" href={`/news/?story=${i}`}>
        <div className="journal-media">
         <img className="journal-photo" src={`/images/${['course-design','campus-friends-hero-v3','innovation-lab'][i]}.webp`} style={i===1?{objectPosition:'100% 22%'}:undefined} alt="" loading="lazy"/>
        </div>
        <div className="journal-card-body">
         <span>{['LEARNING','COMMUNITY','INNOVATION'][i]}</span>
         <h3>{s}</h3>
         <p>{['A practical guide to documenting projects.','Small ways to participate and contribute.','Simple questions for aspiring founders.'][i]}</p>
         <span className="text-link">Read the guide →</span>
        </div>
       </Link>
      </MotionCardHover>
     ))}
    </div>
   </div>
  </section>
  <FinalCTA/>
 </main>;
}

export function ProgramCard({program:p,compact=false}:{program:Program;compact?:boolean}){return <article className={`program-card ${compact?'compact':''}`}><Link className={`program-visual visual-${p.module}`} href={`/${p.module}/${p.slug}/`} tabIndex={-1} aria-hidden="true"><img src={programImage(p)} alt="" loading="lazy"/><span>{p.category}</span></Link><div className="program-body"><div className="label">{p.category}<span className="sample-chip">Sample</span></div><h3><Link href={`/${p.module}/${p.slug}/`}>{p.title}</Link></h3><p>{p.description}</p><div className="program-meta"><span><Clock size={14}/>{p.duration}</span>{p.module!=='academy'&&<span><MapPin size={14}/>Chennai / Online</span>}</div><Link href={`/${p.module}/${p.slug}/`} className="card-link">View details</Link></div></article>}

function EcosystemLogos(){
 const companies=[{name:'Gentize Innovations',image:'gentize.png',url:'https://www.gentizeinnovations.com/'},{name:'IBM',image:'ibm.png',url:'https://www.ibm.com/'},{name:'Accenture',image:'accenture.svg',url:'https://www.accenture.com/'},{name:'Infosys',image:'infosys.svg',url:'https://www.infosys.com/'},{name:'Google',image:'google.svg',url:'https://www.google.com/'},{name:'Cognizant',image:'cognizant.svg',url:'https://www.cognizant.com/'}];
 const colleges=[{name:'Anna University',image:'anna-university.png',url:'https://www.annauniv.edu/'},{name:'Loyola College Chennai',image:'loyola.png',url:'https://www.loyolacollege.edu/',dark:true},{name:'Hindustan Institute of Technology and Science',image:'hindustan.svg',url:'https://hindustanuniv.ac.in/'},{name:'Sathyabama Institute of Science and Technology',image:'sathyabama.svg',url:'https://www.sathyabama.ac.in/',dark:true},{name:'Vel Tech Chennai',image:'veltech.png',url:'https://www.veltech.edu.in/'},{name:'Saveetha Institute',image:'saveetha.png',url:'https://www.saveetha.com/'}];
 return <div className="ecosystem-belts"><p className="ecosystem-reference-note">Industry &amp; Chennai institution references · Logos do not imply a confirmed WOC partnership.</p>{[companies,colleges].map((logos,row)=><div className={`ecosystem-belt${row?' reverse':''}`} key={row} aria-label={row?'Chennai institutions':'Companies'}><div className="ecosystem-moving-track">{[0,1].map(copy=><div className="ecosystem-logo-group" key={copy} aria-hidden={copy===1?true:undefined}>{logos.map(item=><a className={`ecosystem-logo-tile${'dark' in item&&item.dark?' dark':''}`} key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.name} tabIndex={copy===1?-1:undefined}><img src={`/images/ecosystem/${item.image}`} alt={item.name} loading="lazy"/></a>)}</div>)}</div></div>)}</div>
}

function FinalCTA(){
 const reduce=useReducedMotion();
 const windStreams=[
  {d:'M-20 46 C96 34, 224 62, 344 42 C406 32, 452 34, 488 44',grad:'wind-grad-gold',dur:'5.4s',delay:'-0.9s',w:1.5,mote:'#FFE1A0',subtle:true},
  {d:'M-20 96 C68 88, 126 105.8, 186 105.8 L228 105.8 C306 105.8, 386 84, 444 92 C464 95, 464 70, 440 74 C422 77, 422 94, 438 94',grad:'wind-grad-gold',dur:'3.9s',delay:'0s',w:2.7,mote:'#FFE1A0',subtle:false},
  {d:'M-20 118 C82 110, 126 118, 186 118 L248 118 C326 118, 404 106, 458 116 C476 120, 476 94, 452 98 C434 101, 434 117, 450 118',grad:'wind-grad-blue',dur:'4.2s',delay:'-1.3s',w:3.0,mote:'#BDE0FF',subtle:false},
  {d:'M-20 140 C78 148, 126 130.2, 186 130.2 L234 130.2 C312 130.2, 392 150, 444 140 C464 136, 462 162, 438 158 C422 155, 424 139, 438 140',grad:'wind-grad-white',dur:'4.0s',delay:'-2.4s',w:2.5,mote:'#FFFFFF',subtle:false},
  {d:'M-20 188 C104 200, 236 174, 356 190 C414 198, 454 194, 488 184',grad:'wind-grad-blue',dur:'5.6s',delay:'-3.0s',w:1.5,mote:'#9AD0FF',subtle:true},
 ];
 return <section className="final-cta">
  <div className="container final-cta-layout">
   <div className="final-cta-copy">
    <Reveal>
     <div className="final-cta-wind-crest"><BrandWind size={22} strokeWidth={1.85}/><span>BE THE CHANGE</span></div>
     <h2>Your Journey Starts with <span className="final-cta-accent">WOC.</span></h2>
     <p className="final-cta-lead">Follow the wind of skill building, real mentors, and student opportunities taking shape across your campus.</p>
    </Reveal>
    <div className="actions">
     <MagneticWrap><Link href="/join/" className="button light final-cta-primary">Become a Member <ArrowRight size={17}/></Link></MagneticWrap>
     <MagneticWrap strength={0.14}><Link href="/careers/" className="button ghost">Explore Opportunities</Link></MagneticWrap>
    </div>
   </div>
   <div className="final-cta-wind-sculpture" aria-hidden="true">
    <svg className="final-cta-wind-svg" viewBox="-20 6 508 238" fill="none">
     <defs>
      <radialGradient id="wind-aura"><stop stopColor="#ffe1a0" stopOpacity=".14"/><stop offset=".65" stopColor="#ff4d6d" stopOpacity=".06"/><stop offset="1" stopColor="#ab0c2f" stopOpacity="0"/></radialGradient>
      <linearGradient id="wind-grad-gold" x1="-20" y1="0" x2="488" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFE1A0" stopOpacity="0"/><stop offset=".14" stopColor="#FFE1A0" stopOpacity=".95"/><stop offset=".88" stopColor="#E9B52B" stopOpacity=".95"/><stop offset="1" stopColor="#E9B52B" stopOpacity="0"/></linearGradient>
      <linearGradient id="wind-grad-blue" x1="-20" y1="0" x2="488" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8CC8FF" stopOpacity="0"/><stop offset=".14" stopColor="#8CC8FF" stopOpacity=".95"/><stop offset=".88" stopColor="#2684E8" stopOpacity=".95"/><stop offset="1" stopColor="#2684E8" stopOpacity="0"/></linearGradient>
      <linearGradient id="wind-grad-white" x1="-20" y1="0" x2="488" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0"/><stop offset=".14" stopColor="#FFFFFF" stopOpacity=".92"/><stop offset=".88" stopColor="#FFE6EB" stopOpacity=".9"/><stop offset="1" stopColor="#FFFFFF" stopOpacity="0"/></linearGradient>
      <filter id="wind-sculpt-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>
     </defs>
     <rect x="60" y="54" width="324" height="128" rx="40" fill="url(#wind-aura)"/>
     <g className={reduce?undefined:'final-cta-logo-float'}>
      <rect x="172" y="66" width="100" height="104" rx="28" fill="rgba(56,5,16,0.42)" stroke="white" strokeOpacity=".26"/>
     </g>
     {windStreams.map((s,i)=><g key={i} className={reduce?undefined:`final-cta-ribbon-float wave-${i%2}`}>
      <path d={s.d} stroke={`url(#${s.grad})`} strokeOpacity={s.subtle?.18:.24} strokeWidth={s.w-.5} strokeLinecap="round"/>
      <path d={s.d} pathLength={100} className={reduce?undefined:'final-cta-wind-ribbon'} style={{animationDuration:s.dur,animationDelay:s.delay}} stroke={`url(#${s.grad})`} strokeWidth={s.w} strokeLinecap="round" filter="url(#wind-sculpt-glow)"/>
      {!reduce&&!s.subtle&&<circle cx="0" cy="0" r={i===2?3.2:2.6} fill={s.mote} filter="url(#wind-sculpt-glow)">
       <animateMotion dur={s.dur} repeatCount="indefinite" begin={s.delay} path={s.d}/>
       <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.14;.72;.86;1" dur={s.dur} repeatCount="indefinite" begin={s.delay}/>
      </circle>}
     </g>)}
     <g className={reduce?undefined:'final-cta-logo-float'}>
      <g transform="translate(185.4 81.4) scale(3.05)" fill="none" strokeWidth="2.05" strokeLinecap="round" strokeLinejoin="round">
       <path stroke="#E9B52B" strokeOpacity=".34" d="M9.8 4.4A2 2 0 1 1 11 8H2"/>
       <path stroke="#5EAFFF" strokeOpacity=".34" d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/>
       <path stroke="#FFFFFF" strokeOpacity=".34" d="M12.8 19.6A2 2 0 1 0 14 16H2"/>
       <path stroke="#E9B52B" pathLength={100} className={reduce?undefined:'final-cta-wind-ribbon'} style={{animationDuration:'3.9s',animationDelay:'-0.9s'}} d="M9.8 4.4A2 2 0 1 1 11 8H2"/>
       <path stroke="#5EAFFF" pathLength={100} className={reduce?undefined:'final-cta-wind-ribbon'} style={{animationDuration:'4.2s',animationDelay:'-2.2s'}} d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/>
       <path stroke="#FFFFFF" pathLength={100} className={reduce?undefined:'final-cta-wind-ribbon'} style={{animationDuration:'4.0s',animationDelay:'-3.3s'}} d="M12.8 19.6A2 2 0 1 0 14 16H2"/>
      </g>
     </g>
     <text x="228" y="226" textAnchor="middle" fill="rgba(255,244,214,0.84)" fontSize="10.5" fontWeight="600" letterSpacing="4.6">LEARN • BUILD • CONNECT • GROW</text>
    </svg>
   </div>
  </div>
 </section>;
}

function PageHero({label,title,text,image,aside}:{label:string;title:string;text:string;image?:string;aside?:ReactNode}){const copy=<><Link href="/" className="breadcrumb">Home / {label}</Link><Eyebrow>{label}</Eyebrow><KineticText text={title} as="h1" immediate/><p>{text}</p></>;const right=aside||(image?<MaskReveal><img className="event-hero-photo" src={image} alt={title}/></MaskReveal>:null);return <section className={`page-hero${image?' event-detail-hero':''}${aside?' has-hero-aside':''}`}><div className="container">{right?<div className={image?'event-hero-grid':'academy-hero-grid'}><div className={image?undefined:'academy-hero-copy'}>{copy}</div>{right}</div>:copy}</div></section>}

function IndustryConnect(){return <main id="main"><PageHero label="Industry Connect" title="Learn from people doing the work." text="Connect with working professionals, explore industry ideas and build your confidence."/><section className="section container"><div className="industry-connect-intro"><img src="/images/pathway-connect-v1.webp" alt="Industry mentor discussing ideas with students"/><div><Eyebrow>CONNECT WITH PROFESSIONALS</Eyebrow><h2>Real conversations.<br/>Fresh perspectives.</h2><p>Explore how professionals solve problems, build projects and navigate their careers. Start by browsing published sessions or contacting WOC about mentorship.</p><div className="actions"><Link href="/events/" className="button">Explore Sessions & Events</Link><Link href="/contact/?kind=mentorship" className="button outline">Ask about Mentorship</Link></div></div></div><div className="industry-connect-topics">{[{title:'Industry conversations',text:'Hear practical perspectives on roles, workplaces and career journeys.'},{title:'Ideas & project guidance',text:'Discuss your interests and ask WOC about opportunities for project feedback.'},{title:'Learning together',text:'Discover workshops and community events where you can exchange ideas.'}].map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div><p className="industry-connect-note">Session availability and professional participation depend on published events. Individual mentoring is arranged through WOC; instant bookings are not available here.</p></section><FinalCTA/></main>}

export function PageView({section,slug,campusEvents}:{section:string;slug?:string;campusEvents?:typeof studentCampusEvents}){
 if(section==='login-college'||section==='login-company')return <Auth mode="login" registrationRole={section==='login-college'?'college':'company'}/>;
 if(section==='industry-connect')return <IndustryConnect/>;
 if(section==='join')return <JoinCommunity/>;
 if(section==='register-college'||section==='register-company')return <OrganizationRegistration role={section==='register-college'?'college':'company'}/>;



  if (section === 'careers') {

    if (slug === 'opportunity') return <PublicPageTransition><OpportunityDetail /></PublicPageTransition>;

    if (!slug) return <PublicPageTransition><CareerPortal /></PublicPageTransition>;

  }

  if (slug) {

    const p = programs.find(p => p.slug === slug && p.module === section);

    return p ? <PublicPageTransition><Detail program={p} /></PublicPageTransition> : <main id="main" className="section container"><h1>Program not found.</h1></main>;

  }

  if (section === 'company') return <CompanyDashboard />;

  if (section === 'super-admin') return <SuperAdminDashboard />;

  if (section === 'college') return <CollegeDashboard />;

  if (section === 'onboarding') return <OnboardingView />;

  if (modules.some(m => m.slug === section)) return <PublicPageTransition><Catalogue section={section} campusEvents={campusEvents} /></PublicPageTransition>;

  if (['login','register','verify','forgot-password','reset-password'].includes(section)) return <Auth mode={section} />;

  if (section === 'dashboard') return <Dashboard />;

  if (section === 'admin') return <Admin />;

  if (section === 'certificate') return <PublicPageTransition><VerifyCertificate /></PublicPageTransition>;

  if (section === 'committee') return <PublicPageTransition><CommitteePage /></PublicPageTransition>;
  if (section === 'contact') return <PublicPageTransition><Contact /></PublicPageTransition>;

  if (section === 'about') return <PublicPageTransition><About /></PublicPageTransition>;

  if (section === 'news') return <PublicPageTransition><Journal /></PublicPageTransition>;

  return <PublicPageTransition><Policies type={section} /></PublicPageTransition>;

}

function AcademyPartnerPage(){
 const TrackIcons=[Layers,Rocket,Briefcase,GraduationCap];
 const BridgeIcons=[Globe,BookOpen,Rocket];
 const [spotlight,setSpotlight]=useState(0);
 const [bridgeStep,setBridgeStep]=useState(0);
 const [bridgePaused,setBridgePaused]=useState(false);
 const reduce=useReducedMotion();
 useEffect(()=>{
  if(reduce)return;
  const timer=setInterval(()=>setSpotlight(s=>(s+1)%ELEVATE_SPOTLIGHTS.length),4200);
  return()=>clearInterval(timer);
 },[reduce]);
 useEffect(()=>{
  if(reduce||bridgePaused)return;
  const timer=setInterval(()=>setBridgeStep(s=>(s+1)%ELEVATE_BRIDGE_STEPS.length),3000);
  return()=>clearInterval(timer);
 },[reduce,bridgePaused]);
 const activeSpot=ELEVATE_SPOTLIGHTS[spotlight];
 return <main id="main" className="feature-catalogue academy-partner-page">
  <section className="page-hero academy-partner-hero">
   <svg className="academy-hero-wind-bg" viewBox="0 0 1200 520" fill="none" aria-hidden="true">
    <path d="M580 120 C760 40, 930 190, 1180 78" stroke="#ab0c2f" strokeWidth="1.6" opacity=".16"/>
    <path d="M540 245 C740 165, 920 315, 1190 195" stroke="#f96320" strokeWidth="1.7" opacity=".2"/>
    <path d="M610 370 C790 295, 955 430, 1195 320" stroke="#ab0c2f" strokeWidth="1.4" opacity=".13"/>
   </svg>
   <div className="container">
    <Link href="/" className="breadcrumb">Home / Academy</Link>
    <div className="academy-hero-showcase">
     <div className="academy-hero-copy-col">
      <div className="academy-partner-crest">
       <span className="crest-woc"><BrandWind size={22}/><strong>WOC</strong></span>
       <span className="crest-times" aria-hidden="true">×</span>
       <ElevateBrandMark size={26}/>
       <span className="elevate-partner-divider" aria-hidden="true"/>
       <span className="elevate-official-badge">OFFICIAL LEARNING PARTNER</span>
      </div>
      <h1>Elevate your skills.<br/>Elevate your <span className="elevate-gradient-word">future.</span></h1>
      <p className="academy-hero-lead">WOC courses have moved to Elevate — our official online learning partner. Explore practical courses, live learning sessions, and structured career paths in AI, technology, and business directly on Elevate.</p>
      <ul className="academy-hero-checks" aria-label="Official partner benefits">
       <li><CheckCircle size={15} aria-hidden="true"/><span>Self-paced courses</span></li>
       <li><CheckCircle size={15} aria-hidden="true"/><span>Live expert sessions</span></li>
       <li><CheckCircle size={15} aria-hidden="true"/><span>Guided career paths</span></li>
      </ul>
      <div className="academy-hero-actions">
       <a
        href={ELEVATE_COURSES_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="elevate-hero-primary-btn"
       >
        <span>Start Learning on Elevate</span>
        <ArrowUpRight size={18} aria-hidden="true"/>
       </a>
       <a href="#elevate-tracks" className="button outline">Explore Learning Tracks</a>
      </div>
      <p className="academy-hero-domain">Official course portal: <strong>elevate.courses/courses</strong> · Opens in a new tab</p>
     </div>

     <div className="elevate-bento-stage">
      <div className="elevate-bento-tabs" role="tablist" aria-label="Featured Elevate learning areas">
       {ELEVATE_SPOTLIGHTS.map((item,idx)=>(
        <button
         key={item.label}
         type="button"
         role="tab"
         aria-selected={spotlight===idx}
         className={`elevate-bento-tab${spotlight===idx?' is-active':''}`}
         onClick={()=>setSpotlight(idx)}
        >
         {item.label}
        </button>
       ))}
      </div>

      <div className="elevate-spotlight-card">
       <AnimatePresence initial={false}>
        <motion.div
         key={activeSpot.image}
         className="elevate-spotlight-media"
         initial={reduce?false:{opacity:0,scale:1.03}}
         animate={{opacity:1,scale:1}}
         exit={reduce?{opacity:0}:{opacity:0}}
         transition={{duration:reduce?0:.5,ease:[0.22,1,0.36,1]}}
        >
         <img src={activeSpot.image} alt={`${activeSpot.label} learning track on Elevate`}/>
        </motion.div>
       </AnimatePresence>
       <div className="elevate-spotlight-caption">
        <div>
         <span className="elevate-spotlight-tag"><span className="elevate-live-dot" aria-hidden="true"/>{activeSpot.label}</span>
         <strong>{activeSpot.caption}</strong>
        </div>
       </div>
      </div>

      <div className="elevate-bento-bottom">
       <div className="elevate-portal-dark-tile">
        <ElevateBrandMark size={28} tone="dark"/>
        <p>Official learning portal for AI, tech, business &amp; career paths</p>
        <span className="elevate-portal-dark-link"><span>elevate.courses/courses</span></span>
       </div>

       <div className="elevate-mosaic-tile">
        <div className="elevate-mosaic-imgs">
         <img src="/images/course-seo.webp" alt="Digital growth & SEO analytics track"/>
         <img src="/images/course-communication.webp" alt="Communication & collaboration workshop"/>
        </div>
        <div className="elevate-mosaic-foot">
         <span>Business, SEO &amp; Growth</span>
        </div>
       </div>
      </div>
     </div>
    </div>
   </div>
  </section>

  <section id="elevate-tracks" className="section container academy-partner-tracks">
   <div className="heading-row">
    <div className="section-heading">
     <Eyebrow>POWERED BY ELEVATE</Eyebrow>
     <h2>Everything you want to learn, now on Elevate.</h2>
     <p>WOC no longer lists separate sample courses here. Choose a track below to go straight to our official learning partner website and start learning.</p>
    </div>
    <a href={ELEVATE_COURSES_URL} target="_blank" rel="noopener noreferrer" className="text-link">Open elevate.courses/courses ↗</a>
   </div>

   <div className="elevate-tracks-grid">
    {ELEVATE_TRACKS.map((track,idx)=>{
     const Icon=TrackIcons[idx];
     return <a key={track.title} href={ELEVATE_COURSES_URL} target="_blank" rel="noopener noreferrer" className="elevate-track-card">
      <div className="elevate-track-top">
       <span className="elevate-track-icon"><Icon size={20} aria-hidden="true"/></span>
       <span className="elevate-track-arrow" aria-hidden="true"><ArrowUpRight size={16}/></span>
      </div>
      <h3>{track.title}</h3>
      <p>{track.description}</p>
      <span className="elevate-track-link">Learn on Elevate</span>
     </a>;
    })}
   </div>

   <div
    className="elevate-bridge-strip"
    aria-label="How WOC and Elevate work together"
    onMouseEnter={()=>setBridgePaused(true)}
    onMouseLeave={()=>setBridgePaused(false)}
   >
    <div className="elevate-bridge-head">
     <div>
      <span className="elevate-bridge-kicker">YOUR LEARNING FLOW</span>
      <h3>From course discovery to real campus &amp; career outcomes.</h3>
     </div>
     <span className="elevate-bridge-status" aria-hidden="true">Step 0{bridgeStep+1} / 03</span>
    </div>

    <div className="elevate-bridge-stage">
     <div className="elevate-bridge-rail" aria-hidden="true">
      <div className="elevate-bridge-rail-fill" style={{width:`${(bridgeStep+1)*33.34}%`}}/>
      <span className="elevate-bridge-rail-shimmer"/>
     </div>

     <div className="elevate-bridge-steps">
      {ELEVATE_BRIDGE_STEPS.map((item,idx)=>{
       const Icon=BridgeIcons[idx];
       const active=bridgeStep===idx;
       const cardInner=<>
        <div className="elevate-step-top">
         <span className="elevate-step-badge">{item.step}</span>
         <span className="elevate-step-icon"><Icon size={18} aria-hidden="true"/></span>
        </div>
        <h4>{item.title}</h4>
        <p>{item.text}</p>
        <span className="elevate-step-cta"><span>{item.cta}</span><ArrowUpRight size={14} aria-hidden="true"/></span>
        <span className="elevate-step-bar" aria-hidden="true"/>
       </>;
       return <motion.div
        key={item.step}
        initial={reduce?false:{opacity:0,y:20}}
        whileInView={reduce?undefined:{opacity:1,y:0}}
        viewport={{once:true,amount:.2}}
        transition={{duration:.5,delay:idx*.11,ease:[0.22,1,0.36,1]}}
       >
        {item.external?(
         <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`elevate-bridge-step${active?' is-active':''}`}
          onMouseEnter={()=>setBridgeStep(idx)}
          onFocus={()=>{setBridgePaused(true);setBridgeStep(idx)}}
          onBlur={()=>setBridgePaused(false)}
         >
          {cardInner}
         </a>
        ):(
         <Link
          href={item.href}
          className={`elevate-bridge-step${active?' is-active':''}`}
          onMouseEnter={()=>setBridgeStep(idx)}
          onFocus={()=>{setBridgePaused(true);setBridgeStep(idx)}}
          onBlur={()=>setBridgePaused(false)}
         >
          {cardInner}
         </Link>
        )}
       </motion.div>;
      })}
     </div>
    </div>
   </div>
  </section>

  <FinalCTA/>
 </main>;
}

function Catalogue({section,campusEvents=studentCampusEvents}:{section:string;campusEvents?:typeof studentCampusEvents}){
 if(section==='academy') return <AcademyPartnerPage/>;
 const m=modules.find(m=>m.slug===section)!;
 const [q,setQ]=useState(''),[category,setCategory]=useState('All');
 const {user}=useWoc();
 useEffect(()=>setQ(new URLSearchParams(window.location.search).get('q')||''),[]);
 const data=programs.filter(p=>p.module===section);
 const filtered=data.filter(p=>(category==='All'||p.category===category)&&(p.title+' '+p.description).toLowerCase().includes(q.toLowerCase()));
 const campusFiltered=section==='events'?campusEvents.filter(ev=>(category==='All'||ev.category===category)&&(ev.title+' '+ev.description+' '+ev.institution+' '+ev.venue).toLowerCase().includes(q.toLowerCase())):[];
 const cats=section==='events'?['All',...new Set([...campusEvents.map(e=>e.category),...data.map(p=>p.category)])]:['All',...new Set(data.map(p=>p.category))];
 return <main id="main" className="feature-catalogue">
  {section==='events'?<CompetitionShowcase/>:<PageHero label={m.name} title={m.line} text={m.description}/>}
 <section className={section==='events'?'section container competition-events-list':'section container'}>
  <div className="catalogue-toolbar"><label className="search-input"><Search size={18}/><input aria-label={`Search ${m.name}`} placeholder={`Search ${m.name.toLowerCase()}…`} value={q} onChange={e=>setQ(e.target.value)}/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{cats.map(c=><option key={c}>{c}</option>)}</select></label></div>{section==='events'?(
  <>
   {campusFiltered.length>0&&(
    <div style={{marginBottom:'46px'}}>
     <div className="heading-row" style={{marginBottom:'16px'}}><div><p className="eyebrow" style={{marginBottom:'6px'}}>STUDENT CAMPUS EVENTS</p><h2>Events across partner campuses</h2></div><Link href={user?'/dashboard/?tab='+encodeURIComponent('Campus Engagement'):'/login/'} className="text-link">Open Campus Engagement</Link></div>
     <div className="catalogue-events-grid">
      {campusFiltered.map((ev,i)=>(
       <article key={ev.id} className="event-slide-card">
        <Link href={campusEventPath(ev)} className="event-slide-media">
         <img src={ev.image} alt={ev.title} loading="lazy"/>
         <span className="event-slide-fee">{ev.day} {ev.month}</span>
         <span className="event-slide-num">{String(i+1).padStart(2,'0')}</span>
        </Link>
        <div className="event-slide-body">
         <div className="event-slide-tags"><span>{ev.category}</span><span className="sample-pill">Open To All Colleges</span></div>
         <p className="event-slide-college">{ev.institution}</p>
         <h3>{ev.title}</h3>
         <p>{ev.description}</p>
         <div className="event-slide-meta"><span><Calendar size={14}/>{ev.dateLabel}</span><span><MapPin size={14}/>{ev.venue}</span></div>
         <Link href={user?`/dashboard/?tab=${encodeURIComponent('Campus Engagement')}&event=${ev.id}`:'/login/'} className="button small outline full">{user?'Register in Student Portal':'Sign in to Register'}</Link>
        </div>
       </article>
      ))}
     </div>
    </div>
   )}
   {filtered.length>0&&(
    <div>
     <p className="eyebrow" style={{marginBottom:'6px'}}>FEATURED WOC EVENTS</p>
     <h2 style={{marginBottom:'18px'}}>Sample flagship events</h2>
     <div className="catalogue-events-grid">
      {filtered.map((p,i)=>(
       <article key={p.slug} className="event-slide-card">
        <Link href={`/${p.module}/${p.slug}/`} className="event-slide-media">
         <img src={programImage(p)} alt={p.title} loading="lazy"/>
         <span className="event-slide-fee">{money(p.fee)}</span>
         <span className="event-slide-num">{String(i+1).padStart(2,'0')}</span>
        </Link>
        <div className="event-slide-body">
         <div className="event-slide-tags"><span>{p.category}</span><span className="sample-pill">SAMPLE</span></div>
         <h3>{p.title}</h3>
         <p>{p.description}</p>
         <div className="event-slide-meta"><span><Calendar size={14}/>{p.duration}</span><span><MapPin size={14}/>{p.details.venue||'Chennai / Online'}</span></div>
         <Link href={`/${p.module}/${p.slug}/`} className="button small outline full">View details</Link>
        </div>
       </article>
      ))}
     </div>
    </div>
   )}
  </>
 ):<div className={`three-grid ${section==='association'?'association-cards':''}`}>{filtered.map(p=><ProgramCard key={p.slug} program={p}/>)}</div>}{!(filtered.length||campusFiltered.length)&&<div className="empty-state"><Search/><h2>No matches yet.</h2><p>Try another keyword or category.</p><button className="button outline" onClick={()=>{setQ('');setCategory('All')}}>Clear search</button></div>}{section==='sports'&&<div className="section"><h2>Fixtures & results</h2><p>Fixtures and approved results will appear after teams and schedules are confirmed.</p></div>}{section==='culturals'&&<div className="section"><h2>Auditions, schedules & results</h2><p>Participant schedules and approved results will appear after competition confirmation.</p></div>}{section==='partnerships'&&<Link href="/contact/?kind=partnership" className="button partnership-contact-button">Discuss a partnership</Link>}</section><FinalCTA/></main>;
}

export function Detail({program:p}:{program:Program}){const {user,records,registerProgram,toast,demo}=useWoc();const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');const record=records.find(r=>r.program.slug===p.slug);async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');const data=Object.fromEntries(new FormData(e.currentTarget));try{await registerProgram(p.slug,data);setOpen(false)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}return <main id="main"><PageHero label={modules.find(m=>m.slug===p.module)!.name} title={p.title} text={p.description} image={p.module==='events'?programImage(p):undefined}/><div className="container section detail-layout"><article><p className="sample-note">{p.details.self_paced?'Self-paced reading and practice course.':<>Sample {p.module==='careers'?'role, not a live vacancy':'program'} · Dates and delivery pending confirmation.</>}</p><Eyebrow>{p.category}</Eyebrow><h2>Make your next step meaningful.</h2><p>{p.description}</p><h3 className="subheading">{p.module==='careers'?'What this sample role explores':'What you’ll explore'}</h3><ul className="checklist">{(p.details.outcomes||p.details.skills||['A supportive student community','Practical participation and feedback','A documented next step']).map(o=><li key={o}><Check/>{o}</li>)}</ul>{p.module==='academy'&&<><h3 className="subheading">Learning pathway</h3>{(p.details.lessons||[{title:'Understand the problem',content:'Identify your audience and define a useful learning goal.',practice:'Write down a clear outcome.'},{title:'Practice with a small task',content:'Try one focused exercise and record your observations.',practice:'Explain what worked and what you would change.'},{title:'Build and present your project',content:'Create a small deliverable and describe the evidence.',practice:'Present your approach and next step.'}]).map((lesson,i)=><details className="curriculum" key={lesson.title}><summary>Lesson {i+1}: {lesson.title}</summary><p>{lesson.content}</p><p><strong>Practice task: </strong>{lesson.practice}</p></details>)}<p className="muted">This is a sample learning outline. A WOC completion certificate is not an accredited degree or a job guarantee.</p></>}{p.module==='incubation'&&<div className="notice">No funding, equity investment or investor access is guaranteed. Applications require review.</div>}{p.module==='association'&&p.slug==='school-chapter'&&<div className="notice">Under-18 participation needs school and guardian permission. School partnerships require a separate safeguarding process before live activities.</div>}{p.module==='sports'&&<div className="notice">Team size: {p.details.min_players}–{p.details.max_players} players. Eligibility and final tournament rules require organiser confirmation.</div>}<h3 className="subheading">Questions before joining?</h3><p>Ask about eligibility, accessibility or the proposed delivery format.</p><Link href={`/contact/?kind=${p.module}`} className="text-link">Contact the WOC team</Link></article><aside className="detail-sidebar">{p.module!=='events'&&<div className="detail-visual"><img src={programImage(p)} alt={p.title}/></div>}<div className="sidebar-content">{p.module==='academy'?<span className="label">COURSE DETAILS</span>:<><span className="label">SAMPLE PROGRAM</span><h2>{money(p.fee)}</h2></>}<dl><div><dt>Duration</dt><dd>{p.duration}</dd></div><div><dt>Location</dt><dd>{p.details.venue||'Chennai / Online'}</dd></div><div><dt>Date</dt><dd>{p.details.date||'To be announced'}</dd></div><div><dt>Level</dt><dd>{p.level||'Open to eligible students'}</dd></div></dl>{record?<><div className="success-box"><CheckCircle size={18}/> {record.status}</div><Link className="button full" href="/dashboard/">View dashboard</Link></>:!user?<Link className="button full" href="/login/">Sign in to participate</Link>:<button className="button full" onClick={()=>setOpen(true)}>{p.module==='careers'?'Save sample application':p.module==='incubation'?'Submit your idea':p.module==='sports'?'Register your team':'Register interest'}</button>}<p className="muted small-copy">{p.module==='academy'?'Register your interest to learn more about this course.':Number(p.fee)>0?'Payment integration is pending. This records an enquiry; no money is collected.':'Sample registrations help demonstrate the workflow.'}</p></div></aside></div><AccessibleModal open={open} onClose={()=>setOpen(false)} ariaLabelledBy="registration-title"><h2 id="registration-title">{p.title}</h2><p>Registering as {user?.name}. {demo?'Saved only in this browser.':'Saved in your WOC account.'}</p><form onSubmit={submit}>{p.module==='sports'&&<><label>Team name<input name="team" required maxLength={100}/></label><label>Players, one per line<textarea name="players" required rows={5}/></label></>}{p.module==='culturals'&&<><label>Participation format<select name="format"><option>Solo</option><option>Group</option></select></label><label>Group / performance name<input name="team"/></label></>}{p.module==='incubation'&&<label>Your problem, idea and intended customer<textarea name="idea" required minLength={30} rows={5}/></label>}{p.module==='association'&&<label>Institution name<input name="institution" required/></label>}{p.module==='careers'&&<label>Why are you interested in this sample role?<textarea name="motivation" minLength={20} required/></label>}<label>Anything we should know?<textarea name="notes" maxLength={1500}/></label><label className="checkbox"><input type="checkbox" required/>I understand this is a sample program and agree to the privacy notice.</label>{error&&<p className="form-error" role="alert">{error}</p>}<div className="actions"><button className="button" disabled={busy}>{busy?'Saving…':'Submit registration'}</button><button type="button" className="button outline" onClick={()=>setOpen(false)}>Cancel</button></div></form></AccessibleModal></main>}

const authSchema=z.object({email:z.email('Enter a valid email.'),password:z.string().min(8,'Use at least 8 characters.')});

function GoogleIcon(){

 return <svg width="18" height="18" viewBox="0 0 24 24" style={{marginRight:'10px',flexShrink:0}}>

  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>

  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>

  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>

  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>

 </svg>;

}



export function Auth({mode,registrationRole}:{mode:string;registrationRole?:'college'|'company'}){
 const [requiresStaffMfa,setRequiresStaffMfa]=useState(false);
 useEffect(()=>{if(registrationRole)sessionStorage.setItem('woc-registration-role',registrationRole);else if(['/register/','/login/'].includes(window.location.pathname))sessionStorage.removeItem('woc-registration-role')},[registrationRole]);

 const {demo,user,setUser,toast}=useWoc();

 const [googleAvailable,setGoogleAvailable]=useState(false);

 useEffect(()=>{if(demo){setGoogleAvailable(true);return}if(['login','register'].includes(mode))api('/auth/google/url/').then(d=>setGoogleAvailable(!!d.configured)).catch(()=>setGoogleAvailable(false))},[demo,mode]);

 const [error,setError]=useState(''),[success,setSuccess]=useState(''),[verification,setVerification]=useState(''),[busy,setBusy]=useState(false);

 const [requiresVerification,setRequiresVerification]=useState(true);
 const [signupOtp,setSignupOtp]=useState<{email:string;password:string;challenge:string;failed:boolean;cooldown?:number}|null>(null);

 const [resendEmail,setResendEmail]=useState(''),[resendMsg,setResendMsg]=useState(''),[resendError,setResendError]=useState(''),[resendCooldown,setResendCooldown]=useState(0),[resendBusy,setResendBusy]=useState(false);

 const [linkTicket,setLinkTicket]=useState('');

 const [googleCode,setGoogleCode]=useState(''),[showLinkPassword,setShowLinkPassword]=useState(false),[linkEmail,setLinkEmail]=useState(''),[linkPassword,setLinkPassword]=useState('');

 const [forgotEmail,setForgotEmail]=useState(''),[forgotCooldown,setForgotCooldown]=useState(0);

 const [newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[resetToken,setResetToken]=useState('');

 const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof authSchema>>({resolver:zodResolver(mode==='register'?authSchema:authSchema.extend({email:z.string().trim().min(1,'Enter your username or email.')}))});



 useEffect(()=>{

  if(resendCooldown<=0)return;

  const timer=setInterval(()=>setResendCooldown(c=>Math.max(0,c-1)),1000);

  return()=>clearInterval(timer);

 },[resendCooldown]);



 useEffect(()=>{

  if(forgotCooldown<=0)return;

  const timer=setInterval(()=>setForgotCooldown(c=>Math.max(0,c-1)),1000);

  return()=>clearInterval(timer);

 },[forgotCooldown]);



 useEffect(()=>{

  if(mode==='reset-password'&&typeof window!=='undefined'){

   const params=new URLSearchParams(window.location.search);

   const t=params.get('token');

   if(t) setResetToken(t);

  }

 },[mode]);



 useEffect(()=>{

  if(mode==='verify'&&typeof window!=='undefined'){

   const params=new URLSearchParams(window.location.search);

   if(params.get('google_callback')==='true'){

    const code=params.get('code');

    const err=params.get('error');

    if(err){setError(err==='access_denied'?'Google sign-in was cancelled.':`Google sign-in error: ${err}`);return}

    if(code){setGoogleCode(code);processGoogleCode(code)}

    return;

   }

   const token=params.get('token');

   if(token&&!success&&!error&&!busy){verify(token)}

  }

 },[mode]);



 async function processGoogleCode(code:string,linkPwd?:string){

  setBusy(true);setError('');setSuccess('');

  try{

   const redirect_uri=window.location.origin+'/verify/?google_callback=true';

   const payload:Record<string,string>=linkPwd&&linkTicket?{link_token:linkTicket}:{code,redirect_uri,state:new URLSearchParams(window.location.search).get('state')||''};

   if(linkPwd)payload.link_password=linkPwd;

   const d=await api('/auth/google/','POST',payload);

   setUser(d.user);

   toast(d.action==='created'?'Welcome to WOC! Account created with Google.':'Signed in with Google.');

   await redirectAfterAuthentication(d.action==='created');

  }catch(err:any){

   if(err.data?.action==='require_link_password'){

    setLinkTicket(err.data.link_token);setLinkEmail(err.data.email);

    setShowLinkPassword(true);

   }

   setError(err.message||'Google authentication failed.');

  }finally{setBusy(false)}

 }



 async function handleGoogleLogin(){

  setBusy(true);setError('');

  try{

   if(demo){

    setUser({id:2,name:'Google Student',email:'student.google@example.com',institution:'Campus University',age:20,bio:'Signed in via Google account.',roles:['student'],is_staff:false,email_verified:true,auth_provider:'google'});

    toast('Demo session started via Google.');

    await redirectAfterAuthentication();

    return;

   }

   const d=await api('/auth/google/url/');

   if(d.url){

    window.location.href=d.url;

   }else{

    setError(d.error||'Google sign-in is not configured yet. Please sign in with email and password.');

   }

  }catch(err:any){

   setError(err.message||'Failed to initialize Google login.');

  }finally{setBusy(false)}

 }



 async function submit(data:z.infer<typeof authSchema>,e?:React.BaseSyntheticEvent){

  setBusy(true);setError('');setSuccess('');setResendMsg('');setResendError('');setSignupOtp(null);

  try{

   if(demo){

    setUser({id:1,name:mode==='register'?new FormData(e?.target).get('name') as string:'Demo Student',email:data.email,institution:'',age:18,bio:'',roles:['student'],is_staff:false,email_verified:true});

    toast('Demo session started. No account was created on a server.');

    await redirectAfterAuthentication();

    return;

   }

   if(mode==='register'){

    const emailDomain=data.email.split('@')[1]?.toLowerCase();
    if(['gmial.com','gamil.com','gmai.com','gmail.con'].includes(emailDomain)){setError('Please check your email address. Did you mean gmail.com?');setBusy(false);return;}
    const f=Object.fromEntries(new FormData(e?.target));

    if(registrationRole==='company' && f.confirm_password!==data.password){setError('Passwords do not match.');setBusy(false);return;}
    const organization=registrationRole?{name:f.organization_name,city:f.organization_city,website:f.organization_website||'',contact_email:registrationRole==='company'?data.email:f.organization_email,contact_phone:f.organization_phone,state:f.organization_state,registration_reference:f.organization_reference,...(registrationRole==='college'?{address:f.organization_address}:{industry:f.organization_industry,company_size:f.organization_size,contact_person:f.name,company_type:f.organization_type,cin:f.organization_cin||'',address:f.organization_address,pin_code:f.organization_pin,designation:f.designation,description:''})}:undefined;
    const d=await api('/register/','POST',{...f,...data,...(registrationRole==='company'?{}:{age:Number(f.age)}),terms:!!f.terms,guardian_consent:!!f.guardian_consent,...(registrationRole?{organization_kind:registrationRole,organization}:{} )});

    if(!registrationRole && d.requires_email_verification===false){
     const signedIn=await api('/login/','POST',{email:data.email,password:data.password});
     setUser(signedIn.user);window.location.href='/dashboard/?tab=profile';return;
    }
    if(d.requires_email_verification && d.verification_method==='otp')setSignupOtp({email:data.email,password:data.password,challenge:d.challenge_id||'',failed:d.delivery_status==='failed',cooldown:typeof d.cooldown_seconds==='number'?d.cooldown_seconds:undefined});
    setSuccess(d.message);

    setRequiresVerification(d.requires_email_verification!==false);

    if(d.user){setUser(d.user);await redirectAfterAuthentication();}

    if(d.delivery_status==='failed')setError(d.delivery_error);

    setResendEmail(data.email);

    setVerification(d.development_verification_url||'');

   }else{

    const d=await api('/login/','POST',{...data,otp:new FormData(e?.target).get('otp')});

    setUser(d.user);

    await redirectAfterAuthentication();

   }

  }catch(e){const err=e as any;if(err.data?.requires_staff_mfa)setRequiresStaffMfa(true);if(err.data?.requires_email_verification&&err.data?.verification_method==='otp'&&mode==='login'){setSignupOtp({email:err.data.email||data.email,password:data.password,challenge:'',failed:true});}setError(err.message)}finally{setBusy(false)}

 }



 async function handleForgotSubmit(e:React.FormEvent){

  e.preventDefault();

  if(!forgotEmail||forgotCooldown>0)return;

  setBusy(true);setError('');setSuccess('');setVerification('');

  try{

   if(demo){

    setSuccess('If an account exists with this email address, a password reset link has been sent.');

    setVerification('/reset-password/?token=demo-token-12345');

    setForgotCooldown(60);

    toast('Demo reset link prepared.');

    return;

   }

   const d=await api('/password-reset/request/','POST',{email:forgotEmail});

   setSuccess(d.message);

   setForgotCooldown(60);

   if(d.development_reset_url)setVerification(d.development_reset_url);

  }catch(err:any){

   setError(err.message||'Failed to send password reset email.');

  }finally{setBusy(false)}

 }



 async function handleResetSubmit(e:React.FormEvent){

  e.preventDefault();

  if(!resetToken){setError('A password reset token is required.');return}

  if(newPassword.length<8){setError('Password must be at least 8 characters long.');return}

  if(newPassword!==confirmPassword){setError('Passwords do not match.');return}

  setBusy(true);setError('');setSuccess('');

  try{

   if(demo){

    setSuccess('Your password has been successfully reset. You can now sign in with your new password.');

    toast('Demo password reset successful.');

    return;

   }

   const d=await api('/password-reset/confirm/','POST',{

    token:resetToken,

    password:newPassword,

    confirm_password:confirmPassword

   });

   setSuccess(d.message);

   toast('Password updated successfully.');

  }catch(err:any){

   setError(err.message||'Failed to reset password.');

  }finally{setBusy(false)}

 }



 async function verify(tokenOverride?:string){

  const token=tokenOverride||new URLSearchParams(window.location.search).get('token');

  if(!token){setError('No verification token provided. Request a fresh verification link below.');return}

  setBusy(true);setError('');

  try{

   const d=await api('/verify/','POST',{token});

   setSuccess(d.message);

   if(d.email)setResendEmail(d.email);

  }catch(e){setError((e as Error).message)}finally{setBusy(false)}

 }



 async function handleResend(e:React.FormEvent){

  e.preventDefault();

  if(!resendEmail||resendCooldown>0)return;

  setResendBusy(true);setResendError('');setResendMsg('');

  try{

   const d=await api('/resend-verification/','POST',{email:resendEmail});

   setResendMsg(d.message);

   setResendCooldown(60);

   if(d.development_verification_url)setVerification(d.development_verification_url);

  }catch(e){setResendError((e as Error).message)}finally{setResendBusy(false)}

 }



 return <main id="main" className={`auth-page auth-refresh ${registrationRole?'portal-auth':''} ${mode==='register'?'register-page':''}`}>

  <div className="auth-image">

   {registrationRole?<><img className="organization-auth-photo" src={registrationRole==='college'?'/images/college-chapter.webp':'/images/company-office-team-v2.png'} alt={registrationRole==='college'?'College students collaborating on campus':'Professionals collaborating in a modern office'}/><div className="portal-auth-story"><Eyebrow>{registrationRole==='college'?'EMPOWER YOUR CAMPUS':'CONNECT WITH EMERGING TALENT'}</Eyebrow><h2>{registrationRole==='college'?<>Your campus.<br/>New possibilities.</>:<>Build your<br/>next team.</>}</h2><p>{registrationRole==='college'?'Bring students, training and industry together.':'Create opportunities for the next generation.'}</p><ol><li>Create your administrator account</li><li>Submit official organization details</li><li>Get verified by WOC Super Admin</li></ol><Link className="text-link" href="/join/">Explore other portals →</Link></div></>:<img src="/images/campus-hero.webp" alt="Illustrative WOC student community"/>}

   {!registrationRole&&<div><Eyebrow>BE THE CHANGE.</Eyebrow><h2>Your next chapter<br/>starts with you.</h2></div>}

  </div>

  <section className="auth-form"><div className="auth-panel">

   <Eyebrow>{registrationRole?`${registrationRole.toUpperCase()} PORTAL`:"WELCOME TO THE WOC"}</Eyebrow>

   <h1>{mode==='register'?(registrationRole?`Join as ${registrationRole==='college'?'College':'Company'}.`:'Find your place.'):mode==='verify'?'Email verification.':mode==='forgot-password'?'Reset your password.':mode==='reset-password'?'Set new password.':(registrationRole?`${registrationRole==='college'?'College':'Company'} sign in.`:'Good to see you.')}</h1>

   <p>{demo?'Showcase mode: use any email and an 8-character password to explore. Do not enter a real password.':mode==='register'?(registrationRole?`Create your ${registrationRole} administrator account and submit official organization details for verification.`:'Create your student account. Complete your profile after signing in.'):mode==='verify'?'Confirming your student credentials.':mode==='forgot-password'?'Enter your registered email address and we will send you a secure link to reset your password.':mode==='reset-password'?'Choose a strong, secure password for your WOC student account.':'Sign in to your WOC account.'}</p>

   {user&&<Link href={user.authorization?.dashboard_url||'/dashboard/'} className="text-link">Continue to your portal</Link>}

   {mode==='verify'?(

    <div>

     {busy&&<p className="notice">Verifying credentials…</p>}

     {showLinkPassword?(

      <div className="panel" style={{marginTop:'16px'}}>

       <h3>Link Your WOC Account</h3>

       <p style={{fontSize:'13px',color:'var(--muted)'}}>

        An account with this email already exists on THE WOC. Please enter your existing password to verify ownership and securely link your Google account.

       </p>

       <form onSubmit={e=>{e.preventDefault();processGoogleCode(googleCode,linkPassword)}}>

        <label>WOC Account Password

         <PasswordInput required value={linkPassword} onChange={e=>setLinkPassword(e.target.value)} autoFocus placeholder="Enter existing password"/>

        </label>

        {error&&<p className="form-error" role="alert">{error}</p>}

        <button className="button full" disabled={busy||!linkPassword}>

         {busy?'Linking…':'Verify & Link Google Account'}

        </button>

       </form>

      </div>

     ):success?(

      <div className="success-box" role="status">

       <CheckCircle size={20}/>

       <div>

        <strong>{success}</strong>

        <p style={{margin:'6px 0 0'}}>Your account is active. You can now access all learning programs, campus events, and student resources.</p>

        <div style={{marginTop:'14px'}}><Link href="/login/" className="button small">Sign in to your account</Link></div>

       </div>

      </div>

     ):(

      <>

       {error&&<p className="form-error" role="alert">{error}</p>}

       {!busy&&<div className="panel" style={{marginTop:'16px'}}>

        <h3>Request fresh verification link</h3>

        <p style={{fontSize:'13px',color:'var(--muted)'}}>Verification links expire after 24 hours and can only be used once.</p>

        <form onSubmit={handleResend}>

         <label>Email address<input type="email" required value={resendEmail} onChange={e=>setResendEmail(e.target.value)} placeholder="student@example.com"/></label>

         <button className="button" disabled={resendBusy||resendCooldown>0}>

          {resendBusy?'Sending…':resendCooldown>0?`Resend in ${resendCooldown}s`:'Send verification email'}

         </button>

        </form>

        {resendMsg&&<p className="success-box" style={{marginTop:'12px'}} role="status">{resendMsg}</p>}

        {resendError&&<p className="form-error" style={{marginTop:'12px'}} role="alert">{resendError}</p>}

        {verification&&<p style={{marginTop:'10px'}}><a className="text-link" href={verification}>Local development: open verification link</a></p>}

       </div>}

      </>

     )}

    </div>

   ):mode==='forgot-password'?(

    <div>

     {success?(

      <div className="success-box" role="status">

       <CheckCircle size={20}/>

       <div>

        <strong>Check your email</strong>

        <p style={{margin:'6px 0 0',fontSize:'13px'}}>{success}</p>

        {verification&&<p style={{marginTop:'8px'}}><a className="text-link" href={verification}>Local development: open reset link</a></p>}

        <div style={{marginTop:'14px'}}>

         <Link href="/login/" className="button small">Back to sign in</Link>

        </div>

       </div>

      </div>

     ):(

      <form onSubmit={handleForgotSubmit}>

       <label>Email address

        <input type="email" required value={forgotEmail} onChange={e=>setForgotEmail(e.target.value)} placeholder="student@example.com" autoFocus/>

       </label>

       {error&&<p className="form-error" role="alert">{error}</p>}

       <button className="button full" disabled={busy||forgotCooldown>0}>

        {busy?'Sending…':forgotCooldown>0?`Resend in ${forgotCooldown}s`:'Send password reset link'}

       </button>

      </form>

     )}

    </div>

   ):mode==='reset-password'?(

    <div>

     {success?(

      <div className="success-box" role="status">

       <CheckCircle size={20}/>

       <div>

        <strong>Password Reset Complete</strong>

        <p style={{margin:'6px 0 0',fontSize:'13px'}}>{success}</p>

        <div style={{marginTop:'14px'}}>

         <Link href="/login/" className="button small">Sign in to your account</Link>

        </div>

       </div>

      </div>

     ):(

      <form onSubmit={handleResetSubmit}>

       {!resetToken&&(

        <label>Reset token

         <input type="text" required value={resetToken} onChange={e=>setResetToken(e.target.value)} placeholder="Paste your reset token"/>

        </label>

       )}

       <label>New password

        <PasswordInput required minLength={8} value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password"/>

       </label>

       <label>Confirm new password

        <PasswordInput required minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Confirm new password" autoComplete="new-password"/>

       </label>

       {newPassword&&confirmPassword&&newPassword!==confirmPassword&&(

        <p className="form-error" style={{fontSize:'12px',marginTop:'-6px'}}>Passwords do not match.</p>

       )}

       {error&&<p className="form-error" role="alert">{error}</p>}

       <button className="button full" disabled={busy||!newPassword||!confirmPassword||newPassword!==confirmPassword}>

        {busy?'Updating…':'Reset password'}

       </button>

      </form>

     )}

    </div>

   ):(

    <div className="auth-methods">

     {googleAvailable&&<><button type="button" className="google-btn" disabled={busy} onClick={handleGoogleLogin}>

      <GoogleIcon/> Continue with Google

     </button>

     <div className="auth-divider"><span>or continue with email</span></div></>}

     <form className={`auth-email-form ${mode==='register'?'auth-register-form':''}`} onSubmit={handleSubmit(submit)}>

      {mode==='register'&&(registrationRole==='company'?<>
       <label>Registered Company Name<input name="organization_name" required maxLength={200}/></label>
       <div className="two-grid"><label>Company Type<select name="organization_type" required><option value="">Select company type</option><option>Private Limited</option><option>Public Limited</option><option>LLP</option><option>Partnership</option><option>Sole Proprietorship</option><option>Other</option></select></label><label>Industry<input name="organization_industry" required maxLength={100}/></label></div>
       <label>Company Size<select name="organization_size" required><option value="">Select company size</option><option>1–10</option><option>11–50</option><option>51–200</option><option>201–500</option><option>500+</option></select></label>
       <label>GSTIN / Business Registration Number (as applicable)<input name="organization_reference" maxLength={200}/></label>
       <label>CIN (if applicable)<input name="organization_cin" minLength={21} maxLength={21} pattern="[A-Za-z0-9]{21}"/></label>
       <label>Company Address<textarea name="organization_address" required maxLength={2000} rows={2}/></label>
       <div className="two-grid"><label>State<input name="organization_state" required maxLength={100}/></label><label>City<input name="organization_city" required maxLength={100}/></label></div>
       <label>PIN Code<input name="organization_pin" required inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6}/></label>
       <div className="two-grid"><label>HR / Recruiter Name<input name="name" required autoComplete="name" maxLength={150}/></label><label>Designation<input name="designation" required maxLength={150}/></label></div>
      </>:registrationRole?<>

      <h2 className="org-form-heading">Administrator details</h2><div className="two-grid"><label>Administrator full name<input name="name" required autoComplete="name"/></label><label>Age (18+)<input name="age" type="number" min={18} max={100} required/></label></div>
      <h2 className="org-form-heading">{registrationRole==='college'?'Institution':'Company'} details</h2>
      <div className="two-grid"><label>{registrationRole==='college'?'Institution name':'Legal company name'}<input name="organization_name" required/></label><label>Official website<input type="url" name="organization_website" required placeholder="https://" pattern="https://.*"/></label></div>
      <div className="two-grid"><label>Official contact email<input type="email" name="organization_email" required/></label><label>Official contact phone<input type="tel" name="organization_phone" required/></label></div>
      <div className="two-grid"><label>City<input name="organization_city" required/></label><label>State / region<input name="organization_state" required/></label></div>
      <label>{registrationRole==='college'?'Affiliation / institution code':'Official registration reference'}<input name="organization_reference" required/></label>
      {registrationRole==='college'?<label>Institution address<textarea name="organization_address" required rows={2}/></label>:<><div className="two-grid"><label>Industry<input name="organization_industry" required/></label><label>Company size<select name="organization_size"><option>1–10</option><option>11–50</option><option>51–200</option><option>201–500</option><option>500+</option></select></label></div><label>Company description<textarea name="organization_description" required rows={2}/></label><label>Recruitment email<input name="recruitment_email" type="email"/></label></>}
      <h2 className="org-form-heading">Account credentials</h2>
     </>:<><label>Full name<input name="name" required autoComplete="name"/></label><div className="two-grid"><label>Age<input name="age" type="number" min={13} max={100} required/></label><label>Institution (optional)<input name="institution"/></label></div></>)}

      <label>{mode==='register'?(registrationRole==='company'?'Official Work Email':'Email address'):'Username or email'}<input {...register('email')} type={mode==='register'?'email':'text'} autoComplete={mode==='register'?'email':'username'}/>{errors.email&&<span className="form-error">{errors.email.message}</span>}</label>

      {mode==='register'&&registrationRole==='company'&&<label>Mobile Number<input name="organization_phone" type="tel" required autoComplete="tel" pattern="[+0-9 ()-]{7,20}" maxLength={20}/></label>}
      <div className={`auth-password-field ${mode==='login'?'has-forgot':''}`} style={{marginBottom:'16px'}}>

       <label htmlFor="auth-password" className="auth-password-label">Password</label>

       <PasswordInput id="auth-password" {...register('password')}  autoComplete={mode==='register'?'new-password':'current-password'}/>

       {mode==='login'&&<Link href="/forgot-password/" className="text-link auth-forgot-link" style={{fontSize:'12px'}}>Forgot password?</Link>}

       {errors.password&&<span className="form-error">{errors.password.message}</span>}

      </div>

      {mode==='register'&&registrationRole==='company'&&<label>Confirm Password<PasswordInput name="confirm_password"  required minLength={8} autoComplete="new-password"/></label>}
      {mode==='login'&&requiresStaffMfa&&<label>Authenticator code<input name="otp" inputMode="numeric" autoComplete="one-time-code" required placeholder="6-digit authenticator code"/></label>}

      {mode==='register'&&<>{!registrationRole&&<label className="checkbox"><input name="guardian_consent" type="checkbox"/>For under-18 participation, I confirm school and guardian permission. Live participation requires separate verification.</label>}{registrationRole&&<p className="notice">Your organization will be pending Super Admin approval. After signing in, upload PDF authorization evidence from Registration Status.</p>}<label className="checkbox"><input name="terms" type="checkbox" required/>I agree to the <Link href="/terms/">Terms</Link> and <Link href="/privacy/">Privacy Notice</Link>.</label></>}

      <button className="button full" disabled={busy}>{busy?'Please wait…':demo?'Enter demo account':mode==='register'?(registrationRole?'Submit for verification':'Create account'):'Sign in'}</button>

     </form>

    </div>

   )}

   {error&&mode!=='verify'&&mode!=='forgot-password'&&mode!=='reset-password'&&<p className="form-error" role="alert">{error}</p>}

   {signupOtp&&(mode==='register'||mode==='login')&&<SignupEmailOtp key={`${signupOtp.email}:${signupOtp.challenge}`} email={signupOtp.email} initialChallenge={signupOtp.challenge} deliveryFailed={signupOtp.failed} initialCooldown={signupOtp.cooldown} onVerified={async()=>{const signedIn=await api('/login/','POST',{email:signupOtp.email,password:signupOtp.password});setUser(signedIn.user);setSignupOtp(null);if(!registrationRole&&mode==='register')window.location.href='/dashboard/?tab=profile';else await redirectAfterAuthentication()}}/>}
   {success&&mode==='register'&&!signupOtp&&(

    <div className="success-box" role="status" style={{marginTop:'16px'}}>

     <CheckCircle size={20}/>

     <div>

      <strong>{success}</strong>

      <p style={{margin:'6px 0 0',fontSize:'13px'}}>{requiresVerification?'Please check your inbox and click the verification link to activate your account.':'Your account is saved. Use Sign in below with the same email and password.'}</p>

      {verification&&<p style={{marginTop:'8px'}}><a className="text-link" href={verification}>Local development: open verification link</a></p>}

      {requiresVerification&&<div style={{marginTop:'12px',borderTop:'1px solid rgba(0,0,0,0.08)',paddingTop:'10px'}}>

       <p style={{fontSize:'12px',color:'var(--muted)',margin:'0 0 6px'}}>Didn't receive the email?</p>

       <button type="button" className="button outline small" disabled={resendBusy||resendCooldown>0} onClick={handleResend}>

        {resendBusy?'Sending…':resendCooldown>0?`Wait ${resendCooldown}s`:'Resend verification email'}

       </button>

       {resendMsg&&<p style={{fontSize:'12px',color:'var(--crimson)',margin:'6px 0 0'}}>{resendMsg}</p>}

      </div>}

     </div>

    </div>

   )}

   <p>{mode==='forgot-password'||mode==='reset-password'?<>Remember your password? <Link className="text-link" href="/login/">Sign in</Link></>:mode==='register'?'Already a member? ':'New to WOC? '} {mode!=='forgot-password'&&mode!=='reset-password'&&<Link className="text-link" href={mode==='register'?(registrationRole?`/login-${registrationRole}/`:'/login/'):(registrationRole?`/register-${registrationRole}/`:'/join/')}>{mode==='register'?'Sign in':'Join the community'}</Link>}</p>

  </div></section>

 </main>;

}

function NotificationsView({notifications,refetch}:{notifications:any;refetch:()=>void}){
 const {demo,user}=useWoc();const qc=useQueryClient();const seen=useRef('');const taps=useRef({id:0,time:0});const [error,setError]=useState('');
 const items=notifications?.results||[];const signature=items.filter((n:any)=>!n.read).map((n:any)=>n.id).join(',');
 useEffect(()=>{if(demo||!signature||seen.current===signature)return;seen.current=signature;
  const ids=signature.split(',').map(Number);
  api('/notifications/','PATCH',{ids}).then(()=>{qc.setQueryData(['notifications',user?.id],(old:any)=>old?{...old,unread_count:Math.max(0,old.unread_count-ids.length),results:old.results.map((n:any)=>ids.includes(n.id)?{...n,read:true}:n)}:old);refetch()}).catch(()=>setError('Could not update read status. Reopen notifications to retry.'));
 },[signature,demo,user?.id]);
 function open(n:any){const path=n.target_url||'/dashboard/?tab=profile';if(path.startsWith('/')&&!path.startsWith('//')&&!path.includes('\\'))window.location.href=path}
 return <div className="notifications-container"><h2 style={{fontSize:22,marginBottom:8}}>All Notifications</h2><p style={{fontSize:13,marginBottom:20}}>Double-click or double-tap an update to open its related page.</p>{error&&<p role="alert" className="form-error">{error}</p>}
 {items.length?<div className="record-list">{items.map((n:any)=><div key={n.id} role="link" tabIndex={0} aria-label={`${n.message}. Open related update`} className="notification-linked-card" onDoubleClick={()=>open(n)} onPointerUp={e=>{if(e.pointerType!=='touch')return;const now=Date.now();if(taps.current.id===n.id&&now-taps.current.time<450){taps.current={id:0,time:0};open(n)}else taps.current={id:n.id,time:now}}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();open(n)}}}><strong>{n.message}</strong><time dateTime={n.created_at}>{new Date(n.created_at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</time><span className="notification-open-label">Open update →</span></div>)}</div>:<Empty title="You’re all caught up." text="Updates about your learning, events and account will appear here."/>}</div>;
}

function Dashboard(){

  return (

    <StudentDashboard

      renderLearning={(r, close) => <Learning record={r} close={close} />}

      renderNotifications={(notifications, refetch) => <NotificationsView notifications={notifications} refetch={refetch} />}

      renderPhoneVerification={() => <><EmailVerification /><PhoneVerification /></>}

    />

  );

}

function Empty({title,text}:{title:string;text:string}){return <div className="empty-state"><BookOpen size={32}/><h2>{title}</h2><p>{text}</p></div>}

function ProfileForm(){

 const {user,setUser,demo,toast}=useWoc();

 return <div>

  <form className="panel form-stack" onSubmit={async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));try{if(demo)setUser({...user!,...data} as typeof user);else setUser((await api('/me/','PATCH',data)).user);toast('Profile updated.')}catch(e){toast((e as Error).message)}}}><label>Name<input name="name" defaultValue={user?.name} required/></label><label>Institution<input name="institution" defaultValue={user?.institution}/></label><label>About you<textarea name="bio" defaultValue={user?.bio} maxLength={2000}/></label><button className="button">Save profile</button></form>

  <PhoneVerification/>

 </div>;

}



function EmailVerification(){

 const {user,setUser,demo,toast}=useWoc();

 const [challengeId,setChallengeId]=useState('');

 const [otp,setOtp]=useState('');

 const [step,setStep]=useState<'idle'|'otp_sent'|'verified'>(user?.email_verified?'verified':'idle');

 const [cooldown,setCooldown]=useState(0);

 const [expiresIn,setExpiresIn]=useState(300);

 const [busy,setBusy]=useState(false);

 const [error,setError]=useState('');

 const [msg,setMsg]=useState('');



 useEffect(()=>{if(user?.email_verified)setStep('verified')},[user?.email_verified]);

 useEffect(()=>{if(cooldown<=0)return;const t=setInterval(()=>setCooldown(c=>Math.max(0,c-1)),1000);return()=>clearInterval(t)},[cooldown]);

 useEffect(()=>{if(step!=='otp_sent'||expiresIn<=0)return;const t=setInterval(()=>setExpiresIn(c=>Math.max(0,c-1)),1000);return()=>clearInterval(t)},[step,expiresIn]);



 async function sendEmailOtp(){

  if(busy||cooldown>0)return;

  setBusy(true);setError('');setMsg('');

  try{

   if(demo){setStep('otp_sent');setCooldown(60);setExpiresIn(300);setMsg('Demo preview only. Use 123456.');return}

   const d=await api('/email/send-otp/','POST',{});

   setChallengeId(d.challenge_id||'');setOtp('');setStep('otp_sent');setCooldown(60);setExpiresIn(d.expires_in||300);

   setMsg(d.message||'A 6-digit verification code has been sent to your email.');

  }catch(e){setError((e as Error).message)}finally{setBusy(false)}

 }



 async function verifyEmailOtp(e:React.FormEvent){

  e.preventDefault();

  if(busy||otp.length!==6||expiresIn<=0)return;

  setBusy(true);setError('');setMsg('');

  try{

   if(demo){

    if(otp!=='123456')throw new Error('Incorrect demo OTP. Enter 123456.');

    setUser({...user!,email_verified:true});setStep('verified');toast('Email verified (Demo mode).');return;

   }

   await api('/email/verify-otp/','POST',{challenge_id:challengeId,otp});

   setUser({...user!,email_verified:true});setStep('verified');toast('Email verified successfully.');

  }catch(e){setError((e as Error).message)}finally{setBusy(false)}

 }



 if(!user?.email)return null;



 return <div className="panel" style={{marginTop:'24px'}}>

  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'14px'}}>

   <h3 style={{margin:0}}>Email Verification</h3>

   {step==='verified'?<span className="badge-verified"><CheckCircle size={14}/> Verified</span>:<span className="badge-unverified">Unverified</span>}

  </div>

  {step==='verified'?(

   <div className="success-box">

    <CheckCircle size={18}/>

    <div>

     <strong>Verified email: {user.email}</strong>

     <p style={{fontSize:'12px',margin:'4px 0 0'}}>Your email address is verified for account recovery and notifications.</p>

    </div>

   </div>

  ):step==='idle'?(

   <div>

    <p style={{fontSize:'13px',color:'var(--muted)',marginTop:0}}>Verify <strong>{user.email}</strong> using a 6-digit OTP sent to your inbox.</p>

    {error&&<p className="form-error" role="alert">{error}</p>}

    <button type="button" className="button" disabled={busy||cooldown>0} onClick={sendEmailOtp}>{busy?'Sending OTP…':'Send Email OTP'}</button>

   </div>

  ):(

   <div className="otp-card">

    <h4>Enter 6-Digit Email OTP</h4>

    {msg&&<p className="notice" style={{fontSize:'13px'}}>{msg}</p>}

    <form onSubmit={verifyEmailOtp} className="form-stack">

     <label>6-Digit OTP

      <input type="text" inputMode="numeric" required maxLength={6} pattern="[0-9]{6}" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))} placeholder="123456" autoFocus style={{fontSize:'20px',letterSpacing:'6px',textAlign:'center',maxWidth:'240px'}}/>

     </label>

     <div className="otp-timer"><Clock size={15}/> <span>{expiresIn>0?`Expires in ${Math.floor(expiresIn/60)}:${String(expiresIn%60).padStart(2,'0')}`:'OTP expired'}</span></div>

     {error&&<p className="form-error" role="alert">{error}</p>}

     <div style={{display:'flex',gap:'10px',flexWrap:'wrap'}}>

      <button className="button" disabled={busy||otp.length!==6||expiresIn<=0}>{busy?'Verifying…':'Verify Email OTP'}</button>

      <button type="button" className="button outline" disabled={busy||cooldown>0} onClick={sendEmailOtp}>{cooldown>0?`Resend in ${cooldown}s`:'Resend OTP'}</button>

     </div>

    </form>

   </div>

  )}

 </div>;

}



function PhoneVerification(){

 const {user,setUser,demo,toast}=useWoc();

 const [phone,setPhone]=useState(user?.phone_number||'');

 const [countryCode,setCountryCode]=useState('+91');

 const [challengeId,setChallengeId]=useState('');

 const [otp,setOtp]=useState('');

 const [step,setStep]=useState<'idle'|'otp_sent'|'verified'>(user?.phone_verified?'verified':'idle');

 const [cooldown,setCooldown]=useState(0);

 const [expiresIn,setExpiresIn]=useState(300);

 const [busy,setBusy]=useState(false);

 const [error,setError]=useState('');

 const [msg,setMsg]=useState('');

 const [devOtp,setDevOtp]=useState('');



 useEffect(()=>{

  if(user?.phone_verified){setStep('verified')}

 },[user?.phone_verified]);



 useEffect(()=>{

  if(cooldown<=0)return;

  const t=setInterval(()=>setCooldown(c=>Math.max(0,c-1)),1000);

  return()=>clearInterval(t);

 },[cooldown]);



 useEffect(()=>{

  if(step!=='otp_sent'||expiresIn<=0)return;

  const t=setInterval(()=>setExpiresIn(c=>Math.max(0,c-1)),1000);

  return()=>clearInterval(t);

 },[step,expiresIn]);



 async function sendOtp(e?:React.FormEvent){

  if(e)e.preventDefault();

  if(busy||!phone||cooldown>0)return;

  setBusy(true);setError('');setMsg('');setDevOtp('');

  try{

   if(demo){

    setStep('otp_sent');

    setCooldown(60);

    setExpiresIn(300);

    setMsg('Demo preview only. No SMS was sent. Use 123456.');

    setDevOtp('123456');

    return;

   }

   const d=await api('/phone/send-otp/','POST',{phone,country_code:countryCode,purpose:'verification'});

   setChallengeId(d.challenge_id);setPhone(d.phone);setOtp('');setDevOtp(d.development_otp||'');

   setStep('otp_sent');

   setCooldown(60);

   setExpiresIn(300);

   setMsg('Verification requested. Enter the code for your number.');

  }catch(e){setError((e as Error).message)}finally{setBusy(false)}

 }



 async function verifyOtp(e:React.FormEvent){

  e.preventDefault();

  if(busy||!otp||otp.length!==6||expiresIn<=0)return;

  setBusy(true);setError('');setMsg('');

  try{

   if(demo){

    if(otp==='123456'){

     setUser({...user!,phone_number:phone,phone_verified:true});

     setStep('verified');

     toast('Phone verified (Demo mode).');

     return;

    }else{throw new Error('Incorrect demo OTP. Enter 123456.')}

   }

   const d=await api('/phone/verify-otp/','POST',{challenge_id:challengeId,otp});

   setUser({...user!,phone_number:d.phone,phone_verified:true});

   setStep('verified');

   toast('Mobile number verified successfully.');

  }catch(e){setError((e as Error).message)}finally{setBusy(false)}

 }



 return <div className="panel" style={{marginTop:'24px'}}>

  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'14px'}}>

   <h3 style={{margin:0}}>Mobile Number Verification</h3>

   {step==='verified'?(

    <span className="badge-verified"><CheckCircle size={14}/> Verified</span>

   ):(

    <span className="badge-unverified">Unverified</span>

   )}

  </div>

  <p style={{fontSize:'13px',color:'var(--muted)',marginTop:0}}>

   Verify your mobile number with a 6-digit SMS OTP for account security and updates.

  </p>

  {step==='verified'?(

   <div className="success-box">

    <CheckCircle size={18}/>

    <div>

     <strong>Verified mobile number: {user?.phone_number}</strong>

     <p style={{fontSize:'12px',margin:'4px 0 0'}}>Your mobile is securely linked to your WOC account.</p>

     <button type="button" className="text-link" style={{marginTop:'8px',fontSize:'12px'}} onClick={()=>{setStep('idle');setCooldown(0);setOtp('');setError('');setMsg('')}}>Change mobile number</button>

    </div>

   </div>

  ):step==='idle'?(

   <form onSubmit={sendOtp} className="form-stack">

    <label>Mobile Number

     <div className="phone-input-row">

      <select value={countryCode} onChange={e=>setCountryCode(e.target.value)}>

       <option value="+91">+91 (IN)</option>

       <option value="+1">+1 (US)</option>

       <option value="+44">+44 (UK)</option>

       <option value="+971">+971 (UAE)</option>

       <option value="+65">+65 (SG)</option>

      </select>

      <input type="tel" required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Enter 10-digit mobile number" maxLength={15}/>

     </div>

    </label>

    {error&&<p className="form-error" role="alert">{error}</p>}

    <button className="button" disabled={busy||!phone||cooldown>0}>

     {busy?'Sending OTP…':'Send Verification OTP'}

    </button>

   </form>

  ):(

   <div className="otp-card">

    <h4>Enter 6-Digit Verification Code</h4>

    <p style={{fontSize:'13px',color:'var(--muted)'}}>

     We sent a 6-digit OTP to <strong>{phone}</strong>.

    </p>

    {msg&&<p className="notice" style={{fontSize:'13px'}}>{msg}</p>}

    {devOtp&&<p className="notice" style={{fontSize:'13px',color:'#0066cc'}}>Test mode OTP: <strong>{devOtp}</strong></p>}

    <form onSubmit={verifyOtp} className="form-stack">

     <label>6-Digit OTP

      <input type="text" inputMode="numeric" required maxLength={6} pattern="[0-9]{6}" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,''))} placeholder="123456" autoFocus style={{fontSize:'20px',letterSpacing:'6px',textAlign:'center',maxWidth:'240px'}}/>

     </label>

     <div className="otp-timer">

      <Clock size={15}/>

      {expiresIn>0?(

       <span>OTP expires in: {Math.floor(expiresIn/60)}:{(expiresIn%60).toString().padStart(2,'0')}</span>

      ):(

       <span style={{color:'var(--crimson)'}}>OTP has expired. Please resend code.</span>

      )}

     </div>

     {error&&<p className="form-error" role="alert">{error}</p>}

     <div style={{display:'flex',gap:'12px',alignItems:'center'}}>

      <button className="button" disabled={busy||otp.length!==6||expiresIn<=0}>

       {busy?'Verifying…':'Verify OTP'}

      </button>

      <button type="button" className="button outline small" disabled={busy||cooldown>0} onClick={sendOtp}>

       {cooldown>0?`Resend in ${cooldown}s`:'Resend OTP'}

      </button>

      <button type="button" className="text-link" style={{fontSize:'13px',marginLeft:'auto'}} disabled={busy} onClick={()=>{setStep('idle');setOtp('');setError('')}}>Cancel</button>

     </div>

    </form>

   </div>

  )}

 </div>;

}

function Learning({record:r,close}:{record:Registration;close:()=>void}){const {demo,refresh,toast}=useWoc();const [lessons,setLessons]=useState<number[]>((r.data.lessons as number[])||[]);const [active,setActive]=useState(0);const courseLesson=r.program.details.lessons?.[active];const questions=[{q:'What makes a project goal useful?',a:['It is broad and vague.','It names a clear outcome.','It uses many buzzwords.']},{q:'How should you handle feedback?',a:['Consider it and test improvements.','Ignore it.','Hide the project.']},{q:'What belongs in a project presentation?',a:['Only a title.','Only a certificate.','The problem, approach and evidence.']}];return <section className="panel learning"><button className="text-link" onClick={close}>Back to dashboard</button><h2>{r.program.title}</h2>{demo&&<p className="notice">Preview lesson viewer. Progress and assessment submission require the local Django backend.</p>}<div className="lesson-tabs">{['Understand','Practice','Build'].map((t,i)=><button key={t} aria-pressed={active===i} onClick={()=>setActive(i)}>{lessons.includes(i)?'✓ ':''}{t}</button>)}</div><h3>{courseLesson?.title||['Start with a clear problem','Practice deliberately','Show what you built'][active]}</h3><p>{courseLesson?.content||['Choose one person you want to help. Write down their problem, the context and a measurable goal. Avoid jumping to a solution before understanding the need.','Create a small exercise related to your goal. Record your assumptions, try one approach and ask a peer for feedback. Explain what worked and what you would improve.','Turn your practice into a small deliverable. Describe the problem, the approach, your evidence and one next step. This demonstration curriculum is intended to exercise the platform workflow.'][active]}</p>{courseLesson&&<p><strong>Practice task: </strong>{courseLesson.practice}</p>}<button className="button outline" disabled={demo} onClick={async()=>{try{const d=await api(`/learning/${r.id}/`,'POST',{action:'lesson',lesson:active});setLessons(d.data.lessons);await refresh();toast('Lesson completed.')}catch(e){toast((e as Error).message)}}}>{lessons.includes(active)?'Lesson completed':'Mark lesson complete'}</button><h3 className="subheading">Assessment & project</h3><form onSubmit={async e=>{e.preventDefault();const d=new FormData(e.currentTarget);try{await api(`/learning/${r.id}/`,'POST',{action:'assessment',answers:questions.map((_,i)=>Number(d.get('q'+i))),project:d.get('project')});await refresh();toast('Assessment saved. Passing submissions go to staff review.');close()}catch(e){toast((e as Error).message)}}}>{questions.map((q,i)=><fieldset key={q.q}><legend>{q.q}</legend>{q.a.map((a,n)=><label className="checkbox" key={a}><input type="radio" name={'q'+i} value={n} required/>{a}</label>)}</fieldset>)}<label>Project description<textarea name="project" minLength={30} required placeholder="Describe your problem, approach and result…"/></label><button className="button" disabled={demo||lessons.length<3}>Submit assessment for review</button></form></section>}

function Admin(){const {user,demo,toast}=useWoc();const {data,refetch,isLoading}=useQuery({queryKey:['admin-records'],queryFn:()=>api('/admin/records/'),enabled:!!user?.is_staff&&!demo});if(!user?.is_staff)return <main id="main" className="section container"><h1>Administration</h1><p>This area requires an authorised staff account. Roles are enforced by the backend.</p><Link href="/login/" className="button">Sign in</Link></main>;return <main id="main" className="section container"><Eyebrow>AUTHORISED STAFF</Eyebrow><h1>Applications & approvals</h1><p>Every status change is recorded in the audit log.</p>{isLoading&&<p>Loading applications…</p>}{data?.results?.map((r:Registration)=><div className="record" key={r.id}><div><h3>{r.program.title}</h3><p>{r.student} · {r.email} · {r.status}</p><details><summary>Submitted details</summary><pre>{JSON.stringify(r.data,null,2)}</pre></details></div><select aria-label={`Update ${r.student} application`} value="" onChange={async e=>{try{await api('/admin/records/','PATCH',{id:r.id,status:e.target.value});refetch();toast('Status updated.')}catch(e){toast((e as Error).message)}}}><option value="">Update status</option>{['approved','rejected','enrolled','shortlisted','completed'].map(s=><option key={s}>{s}</option>)}</select></div>)}<h2 className="subheading">Enquiries</h2>{data?.enquiries?.map((d:{id:number;name:string;email:string;message:string})=><div className="record" key={d.id}><div><h3>{d.name}</h3><p>{d.email}</p><p>{d.message}</p></div></div>)}<a href="http://localhost:8317/admin/" className="text-link">Open Django content administration</a></main>}

function Contact(){const {demo,toast}=useWoc();const [sent,setSent]=useState(false);return <main id="main"><PageHero label="Contact WOC" title="Let’s start a conversation." text="A college pilot, a student question or an industry collaboration. Tell us what you have in mind."/><section className="container section split contact-content"><Reveal><Eyebrow>BUILD WITH US</Eyebrow><KineticText text="A clear first step. A meaningful connection." as="h2"/><p>Share your context and the outcome you would like to explore, or write directly to <a className="text-link" style={{marginBlock:0}} href="mailto:thewoccommunity@gmail.com">thewoccommunity@gmail.com</a>.</p><div className="value-line"><Mail/><div><h3>Official email</h3><p><a className="text-link" style={{marginBlock:0}} href="mailto:thewoccommunity@gmail.com">thewoccommunity@gmail.com</a></p></div></div><div className="value-line"><HeartHandshake/><div><h3>Colleges & institutions</h3><p>Discuss a defined campus pilot.</p></div></div><div className="value-line"><Briefcase/><div><h3>Employers & partners</h3><p>Explore student projects, mentoring or program support.</p></div></div></Reveal><Reveal><form className="panel" onSubmit={async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));try{if(demo){const saved=JSON.parse(localStorage.getItem('woc-demo-enquiries')||'[]');localStorage.setItem('woc-demo-enquiries',JSON.stringify([...saved,data]));toast('Sample enquiry saved in this browser; it has not been sent.')}else{await api('/enquiries/','POST',data);toast('Enquiry saved for the WOC team.')}setSent(true)}catch(e){toast((e as Error).message)}}}>{sent?<div className="success-box"><CheckCircle/>Thank you. {demo?'Your sample enquiry is stored locally.':'Your enquiry has been recorded.'}</div>:<><label>Your name<input name="name" required/></label><label>Email address<input name="email" type="email" required/></label><label>I’m interested in<select name="kind"><option>College partnership</option><option>Student membership</option><option>Employer collaboration</option><option>Mentorship</option><option>Events & campus life</option><option>Other enquiry</option></select></label><label>Your message<textarea name="message" required minLength={10} rows={5}/></label><label className="checkbox"><input type="checkbox" required/>I agree to the privacy notice and being contacted about this enquiry.</label><MagneticWrap><button className="button">{demo?'Save sample enquiry':'Send enquiry'}</button></MagneticWrap></>}</form></Reveal></section></main>}

function About(){return <main id="main" className="feature-reference"><PageHero label="About WOC" title="Be the Change." text="A student-to-industry ecosystem built around knowledge, networks and the courage to begin."/><section className="section container split about-purpose"><MaskReveal variant="circle"><img className="rounded-image" src="/images/innovation-lab.webp" alt="Illustrative students developing an idea"/></MaskReveal><Reveal><Eyebrow>OUR PURPOSE</Eyebrow><KineticText text="Connect ambition with possibility." as="h2"/><p>WOC’s proposed model brings practical learning, campus communities, career pathways and innovation into a coordinated student experience.</p><p>We are beginning with a Chennai-focused pilot approach. Institutions, employers and program partners will be represented as confirmed partners only after agreement.</p><ul className="checklist"><li><Check/>Student participation with clear expectations.</li><li><Check/>Learning backed by projects and feedback.</li><li><Check/>Truthful opportunity and outcome reporting.</li></ul></Reveal></section><section className="section pale"><div className="container"><Title label="OUR APPROACH" title="One community. Different pathways."/><div className="three-grid about-audience"><MotionCardHover delay={0}><div className="panel"><img className="panel-photo" src="/images/school-discovery.webp" alt="Learning community" loading="lazy"/><Users/><h3>School students</h3><p>Discovery and creativity, with school involvement, guardian permission and separate safeguarding.</p></div></MotionCardHover><MotionCardHover delay={0.08}><div className="panel"><img className="panel-photo" src="/images/course-python.webp" alt="Students building practical skills" loading="lazy"/><BookOpen/><h3>College students</h3><p>Practical learning, projects, campus experiences and career exploration.</p></div></MotionCardHover><MotionCardHover delay={0.16}><div className="panel"><img className="panel-photo" src="/images/industry-partners.webp" alt="Industry collaboration" loading="lazy"/><Globe/><h3>Institutions & industry</h3><p>Defined pilots, clear responsibilities and measurable delivery.</p></div></MotionCardHover></div></div></section><FinalCTA/></main>}

const stories=[{title:'Build a portfolio that shows your work',paragraphs:['Choose a project with a clear problem and a specific user. A small, complete project is easier to discuss than a large unfinished one.','Show your process: the goal, the decisions you made, your evidence and what you would improve. Give credit for any tools, templates and team contributions.','Include a short demonstration and a readable project description. Ask someone unfamiliar with the project to test whether they can understand it.']},{title:'Make the most of your campus community',paragraphs:['Join an activity that matches your curiosity. Start by participating consistently and understanding what the group needs.','Contribute in a specific way, such as documenting an event, helping a peer or organising a small discussion. Ask for feedback and respect others’ time.','Keep a record of what you learned. Leadership grows through dependable contributions, not just titles.']},{title:'Start with a problem worth solving',paragraphs:['Describe the person facing the problem and when it happens. Interview potential users before building a solution.','Test the smallest useful assumption. A conversation, sketch or simple prototype can reveal whether the need is real.','Record what changed your mind. Clear learning and honest evidence are useful outcomes, even when the first idea changes.']}];

function Journal(){const [i,setI]=useState(0);const reduce=useReducedMotion();useEffect(()=>{const n=Number(new URLSearchParams(window.location.search).get('story')||0);if(n>=0&&n<3)setI(n)},[]);return <main id="main"><PageHero label="WOC Journal" title="Ideas for your next step." text="Practical editorial guides for learning, community and student innovation."/><section className="section container journal-layout"><nav aria-label="Journal articles">{stories.map((s,n)=><button key={s.title} aria-pressed={n===i} onClick={()=>setI(n)}>{s.title}</button>)}</nav><AnimatePresence mode="wait"><motion.article key={i} initial={reduce?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={reduce?undefined:{opacity:0,y:-10}} transition={{duration:.32,ease:[0.22,1,0.36,1]}}><Eyebrow>WOC EDITORIAL GUIDE</Eyebrow><h2>{stories[i].title}</h2>{stories[i].paragraphs.map(p=><p key={p}>{p}</p>)}</motion.article></AnimatePresence></section></main>}

function VerifyCertificate(){const {demo}=useWoc();const [id,setId]=useState(''),[result,setResult]=useState<{id:string;name:string;program:string;issued_at:string;sample:boolean}|null>(null),[error,setError]=useState('');useEffect(()=>setId(new URLSearchParams(window.location.search).get('id')||''),[]);return <main id="main" className="section container narrow"><Eyebrow>CERTIFICATE VERIFICATION</Eyebrow><h1>Check a WOC credential.</h1><p>Enter the certificate reference exactly as shown on the issued credential.</p><form onSubmit={async e=>{e.preventDefault();setError('');setResult(null);try{if(demo)throw new Error('Verification requires the local Django backend. Demo registrations do not issue credentials.');setResult(await api('/certificates/'+encodeURIComponent(id)+'/'))}catch(e){setError((e as Error).message)}}}><label>Certificate reference<input required value={id} onChange={e=>setId(e.target.value)}/></label><button className="button">Verify certificate</button></form>{error&&<p role="alert" className="form-error">{error}</p>}{result&&<div className="certificate"><ShieldCheck size={38}/><Eyebrow>{result.sample?'SAMPLE PROGRAM COMPLETION':'VERIFIED COMPLETION RECORD'}</Eyebrow><h2>{result.name}</h2><p>{result.program}</p><p>Issued {new Date(result.issued_at).toLocaleDateString('en-IN')}</p><small>{result.id}</small><p>This is a program completion record, not an accredited qualification.</p><button className="button outline" onClick={()=>window.print()}>Print record</button></div>}</main>}

function Policies({type}:{type:string}){const privacy=type==='privacy';return <main id="main" className="section container narrow"><Eyebrow>WOC PLATFORM</Eyebrow><h1>{privacy?'Privacy notice':'Participation terms'}</h1><p className="notice">Pilot policy draft · Official contact: <a className="text-link" style={{marginBlock:0}} href="mailto:thewoccommunity@gmail.com">thewoccommunity@gmail.com</a>. Final policies must be approved by the operating organisation before public enrolment.</p>{(privacy?[['What is collected','Account name, email, age, institution, program registrations and information you choose to submit. This pilot does not request government identity documents.'],['How information is used','To operate your account, record participation, review applications and provide program updates. Data sharing with employers requires a defined purpose and appropriate permission.'],['Children and school participation','Users under 18 require separate guardian and school permissions. An account checkbox does not replace verified consent or a safeguarding process.'],['Retention and requests','Contact the WOC team at thewoccommunity@gmail.com or using the enquiry form to request access, correction or deletion. A formal retention schedule and response process must be approved before production launch.'],['Demo storage','In the hosted showcase, demo account details and registrations stay in your browser. Clear site storage to remove those records. No analytics or advertising trackers are installed.']]:[['Sample programs','The catalogue is illustrative. Dates, prices, venues and availability require confirmation before live delivery. Sample jobs are not live vacancies.'],['Participation','Provide accurate information, respect fellow participants and follow institution and organiser rules. School users need appropriate permissions.'],['Fees and refunds','No online payments are collected in this release. A payment provider and approved cancellation/refund policy are needed before paid checkout can launch.'],['Learning and opportunities','Courses, certificates and community participation do not guarantee employment, accredited qualifications, funding or investment. Employers make independent hiring decisions.'],['Conduct and safety','Report concerns to thewoccommunity@gmail.com or through the contact form. Live school, sports and cultural activities require approved safeguarding, eligibility and incident procedures.']]).map(([h,p])=><section key={h}><h2>{h}</h2><p>{p}</p></section>)}<Link href="/contact/" className="text-link">Contact the WOC team</Link></main>}


'use client';
import {useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react';
import Link from 'next/link';
import {motion,useMotionValue,useScroll,useSpring,useTransform} from 'motion/react';
import {ArrowUpRight,Quote} from 'lucide-react';
import BrandWind from './BrandWind';
import {useReducedMotion} from '@/lib/useReducedMotion';

const EASE=[.22,1,.36,1] as const;

const leaders=[{
 id:'founder',
 badge:'01 · FOUNDER & CHAIRMAN',
 name:'Ganesh Kothandan',
 qualifications:'MA.JMC., MMSE',
 scholar:'',
 role:'Founder and Chairman (WOC)',
 image:'/images/committee/ganesh-kothandan-framed.jpg',
 width:1122,
 height:1402,
 objectPosition:'var(--founder-photo-position, center min(0px, calc(50% + 10mm / 1.1)))',
 label:'A MESSAGE FROM OUR FOUNDER',
 heading:'A shared vision.',
 accent:'A world of possibility.',
 paragraphs:[
  'Every student deserves the opportunity to discover their strengths, learn from people with experience, and turn ideas into meaningful action.',
  'My vision for WOC is to bring students, educators and industry professionals together—a community where curiosity is encouraged, skills are built through practice, and every connection opens a new possibility.',
  'Let us learn together, support one another, and be the change we wish to see.'
 ]
},{
 id:'cofounder',
 badge:'02 · CO-FOUNDER',
 name:'Dr Lakshmi Mohan M',
 qualifications:'MBA, MPhil, PhD',
 scholar:'(Industrial Sociology Scholar)',
 role:'Co-founder (WOC)',
 image:'/images/committee/dr-lakshmi-mohan.jpg',
 width:636,
 height:952,
 objectPosition:'center 68%',
 label:'A MESSAGE FROM OUR CO-FOUNDER',
 heading:'Learning with purpose.',
 accent:'Growing together.',
 paragraphs:[
  'Education becomes meaningful when it helps us understand people, participate in our communities, and contribute with confidence.',
  'Through WOC, I want to encourage students to look beyond the classroom—to ask thoughtful questions, learn from different experiences, and connect their knowledge with the needs of society and industry.',
  'Let us build a community where learning is shared, every voice is valued, and growth creates opportunities for others.'
 ]
}];

export function CommitteePage(){
 return (
  <main id="main" className="committee-page committee-full-portraits">
   {leaders.map((leader,index)=>(
    <div key={leader.id}>
     {index>0&&<SectionBridge/>}
     <LeaderSection leader={leader} index={index}/>
    </div>
   ))}
  </main>
 );
}

function SectionBridge(){
 const reduce=useReducedMotion();
 return (
  <div className="committee-section-bridge" aria-hidden="true">
   <motion.div
    className="container committee-bridge-inner"
    initial={reduce?false:{opacity:0,scaleX:.4}}
    whileInView={{opacity:1,scaleX:1}}
    viewport={{once:true,amount:.5}}
    transition={{duration:reduce?0:.85,ease:EASE}}
   >
    <span className="committee-bridge-line"/>
    <span className="committee-bridge-emblem"><BrandWind size={22} strokeWidth={1.6}/></span>
    <span className="committee-bridge-line"/>
   </motion.div>
  </div>
 );
}

function CommitteeWindBackdrop({mirrored}:{mirrored:boolean}){
 return (
  <svg
   aria-hidden="true"
   className={`committee-wind-backdrop${mirrored?' is-mirrored':''}`}
   viewBox="0 0 460 500"
   fill="none"
  >
   <path className="committee-wind-line cw1" d="M 14 96 C 122 52, 232 134, 344 74 C 402 42, 434 94, 412 108 C 394 118, 388 88, 404 82" stroke="#ab0c2f" strokeWidth="1.6" strokeLinecap="round"/>
   <path className="committee-wind-line cw2" d="M 22 252 C 148 214, 248 294, 366 238 C 414 214, 438 258, 418 272 C 400 284, 396 254, 410 248" stroke="#d49b27" strokeWidth="1.5" strokeLinecap="round"/>
   <path className="committee-wind-line cw3" d="M 18 398 C 140 434, 258 358, 368 410 C 418 434, 436 392, 414 380 C 398 370, 396 398, 410 404" stroke="#3f72af" strokeWidth="1.55" strokeLinecap="round"/>
  </svg>
 );
}

 function LeaderSection({leader,index}:{leader:typeof leaders[number];index:number}){
 const reduce=useReducedMotion();
 const sectionRef=useRef<HTMLElement>(null);
 const stageRef=useRef<HTMLDivElement>(null);
 const [captionFocused,setCaptionFocused]=useState(false);

 const {scrollYProgress}=useScroll({target:sectionRef,offset:['start end','end start']});
 const photoY=useTransform(scrollYProgress,[0,1],[16,-16]);

 const rawRx=useMotionValue(0);
 const rawRy=useMotionValue(0);
 const rotateX=useSpring(rawRx,{stiffness:180,damping:24,mass:.6});
 const rotateY=useSpring(rawRy,{stiffness:180,damping:24,mass:.6});

 const handlePointerMove=(e:ReactPointerEvent<HTMLDivElement>)=>{
  if(reduce||!stageRef.current)return;
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return;
  const r=e.currentTarget.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const nx=(e.clientX-r.left)/r.width;
  const ny=(e.clientY-r.top)/r.height;
  rawRx.set((.5-ny)*6.5);
  rawRy.set((nx-.5)*8);
  stageRef.current.style.setProperty('--sheen-x',`${(nx*100).toFixed(1)}%`);
  stageRef.current.style.setProperty('--sheen-y',`${(ny*100).toFixed(1)}%`);
 };

 const handlePointerLeave=()=>{
  rawRx.set(0);
  rawRy.set(0);
  if(stageRef.current){
   stageRef.current.style.setProperty('--sheen-x','50%');
   stageRef.current.style.setProperty('--sheen-y','28%');
  }
 };

 const mountOrScroll=index===0
  ?{initial:reduce?false:'waiting',animate:'shown'}
  :{initial:reduce?false:'waiting',whileInView:'shown',viewport:{once:true,amount:.15}};

 const Heading=index===0?'h1':'h2';

 return (
  <section
   ref={sectionRef}
   className={`committee-leader-section ${index?'is-cofounder':''}`}
   aria-labelledby={`${leader.id}-title`}
  >
   <div className="container committee-leader-layout">
    <motion.div className="committee-message" {...mountOrScroll}>
     <motion.p
      className="eyebrow"
      variants={{waiting:{opacity:0,y:14},shown:{opacity:1,y:0}}}
      transition={{duration:reduce?0:.65,ease:EASE}}
     >
      {index?'OUR CO-FOUNDER':'THE WOC COMMITTEE'}
     </motion.p>

     <Heading id={`${leader.id}-title`} className="committee-leader-title">
      <span className="committee-line-mask">
       <motion.span
        className="committee-line-inner"
        variants={{waiting:{y:'108%',opacity:0},shown:{y:'0%',opacity:1}}}
        transition={{duration:reduce?0:.8,delay:reduce?0:.06,ease:EASE}}
       >
        {leader.heading}
       </motion.span>
      </span>
      <span className="committee-line-mask">
       <motion.em
        className="committee-line-inner"
        variants={{waiting:{y:'108%',opacity:0},shown:{y:'0%',opacity:1}}}
        transition={{duration:reduce?0:.85,delay:reduce?0:.14,ease:EASE}}
       >
        {leader.accent}
       </motion.em>
      </span>
     </Heading>

     <motion.div
      className="committee-message-rule"
      variants={{waiting:{scaleX:0,opacity:0},shown:{scaleX:1,opacity:1}}}
      transition={{duration:reduce?0:.85,delay:reduce?0:.22,ease:EASE}}
     />

     <motion.p
      className="committee-message-label"
      variants={{waiting:{opacity:0,y:10},shown:{opacity:1,y:0}}}
      transition={{duration:reduce?0:.6,delay:reduce?0:.26,ease:EASE}}
     >
      {leader.label}
     </motion.p>

     <motion.div
      variants={{waiting:{opacity:0,scale:.85,rotate:-8},shown:{opacity:1,scale:1,rotate:0}}}
      transition={{duration:reduce?0:.6,delay:reduce?0:.3,ease:EASE}}
      style={{display:'inline-block'}}
     >
      <Quote className="committee-quote-icon" size={26} aria-hidden="true"/>
     </motion.div>

     <blockquote>
      {leader.paragraphs.map((text,i)=>(
       <motion.p
        key={text}
        variants={{waiting:{opacity:0,y:16},shown:{opacity:1,y:0}}}
        transition={{duration:reduce?0:.75,delay:reduce?0:.34+i*.1,ease:EASE}}
       >
        {text}
       </motion.p>
      ))}
     </blockquote>

     <motion.div
      className="committee-signoff"
      variants={{waiting:{opacity:0,x:-12},shown:{opacity:1,x:0}}}
      transition={{duration:reduce?0:.7,delay:reduce?0:.64,ease:EASE}}
     >
      <strong>{leader.name}</strong>
      <span>{leader.role}</span>
     </motion.div>
    </motion.div>

    <motion.figure
     className="committee-full-profile"
     {...mountOrScroll}
    >
     <div
      className="committee-full-photo"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
     >
      <CommitteeWindBackdrop mirrored={index%2===1}/>
      <motion.div
       ref={stageRef}
       className="committee-photo-stage"
       style={reduce?undefined:{y:photoY,rotateX,rotateY}}
       variants={{
        waiting:{opacity:0,y:28,clipPath:'inset(100% 0 0 0)'},
        shown:{opacity:1,y:0,clipPath:'inset(0% 0 0 0)'}
       }}
       transition={{duration:reduce?0:1.05,delay:reduce?0:.12,ease:EASE}}
      >
       <span className="committee-photo-sheen" aria-hidden="true"/>
       <motion.img
        className={index === 0 ? 'committee-founder-portrait' : undefined}
        src={leader.image}
        alt={`${leader.name}, ${leader.role}`}
        width={leader.width}
        height={leader.height}
        loading={index?'lazy':'eager'}
        fetchPriority={index?'auto':'high'}
        style={{objectPosition:leader.objectPosition} as CSSProperties}
        variants={{waiting:{scale:1.08},shown:{scale:1}}}
        transition={{duration:reduce?0:1.35,delay:reduce?0:.12,ease:EASE}}
       />
       <motion.span
        className="committee-photo-badge"
        aria-hidden="true"
        variants={{waiting:{opacity:0,y:8},shown:{opacity:1,y:0}}}
        transition={{duration:reduce?0:.6,delay:reduce?0:.62,ease:EASE}}
       >
        {leader.badge}
       </motion.span>
      </motion.div>
     </div>

     <motion.figcaption
      className="committee-figcaption"
      animate={captionFocused?'shown':undefined}
      onFocusCapture={(e)=>{setCaptionFocused(true);(e.target as HTMLElement).scrollIntoView({block:'center',behavior:'instant'})}}
      variants={{waiting:{opacity:0,x:index?-18:18},shown:{opacity:1,x:0}}}
      transition={{duration:reduce?0:.75,delay:reduce?0:.48,ease:EASE}}
     >
      <span className="committee-founder-label">{index?'CO-FOUNDER':'FOUNDER & CHAIRMAN'}</span>
      <h2>{leader.name}</h2>
      <p className="committee-qualifications">{leader.qualifications}</p>
      {leader.scholar&&<p className="committee-scholar">{leader.scholar}</p>}
      <p className="committee-founder-role">{leader.role}</p>
      {index===leaders.length-1&&(
       <Link className="text-link committee-cta" href="/about/">
        Discover the WOC vision<ArrowUpRight size={17}/>
       </Link>
      )}
     </motion.figcaption>
    </motion.figure>
   </div>
  </section>
 );
}

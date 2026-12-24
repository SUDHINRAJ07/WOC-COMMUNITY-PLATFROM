'use client';
import {createContext,useContext,useState,useEffect,useRef,ReactNode} from 'react';
import Link from 'next/link';
import BrandWind from './BrandWind';
import {usePathname} from 'next/navigation';
import {QueryClient,QueryClientProvider,useQuery,useQueryClient} from '@tanstack/react-query';
import {Menu,X,Search,Instagram,Linkedin,Mail,ChevronDown,ArrowUp,CheckCircle,Bell} from 'lucide-react';
import {api,isDemoMode,getApiBase,privateFileUrl} from '@/lib/api';
import {modules} from '@/lib/data';
import {SmoothScroll,ScrollProgressBar,MagneticWrap} from './MotionPrimitives';
export type User={id:number;name:string;email:string;institution:string;age:number|null;bio:string;professional_headline?:string;address?:string;pin_code?:string;languages?:string[];current_status?:string;city?:string;state?:string;qualification?:string;skills?:string[];interests?:string[];career_goals?:string;resume_url?:string;graduation_year?:number|null;education_start_year?:number|null;department?:string;has_photo?:boolean;has_resume?:boolean;has_supporting_document?:boolean;linkedin_url?:string;github_url?:string;roles:string[];is_staff:boolean;is_superuser?:boolean;email_verified?:boolean;email_verified_at?:string|null;phone_number?:string;phone_verified?:boolean;phone_verified_at?:string|null;auth_provider?:string;notification_preferences?:Record<string,boolean>;authorization?:{roles:string[];dashboard_url:string;colleges?:any[];companies?:any[];college_memberships?:any[];company_memberships?:any[];permissions?:string[]}};
export type Registration={id:string;program:import('@/lib/data').Program;status:string;data:Record<string,unknown>;created_at:string;certificate?:string;student?:string;email?:string};
type Context={user:User|null;setUser:(u:User|null)=>void;demo:boolean;toast:(s:string)=>void;records:Registration[];refresh:()=>Promise<void>;registerProgram:(slug:string,data:Record<string,unknown>)=>Promise<void>};
const Ctx=createContext<Context>(null!);export const useWoc=()=>useContext(Ctx);
function AccountIdentity({onSignOut,signingOut}:{onSignOut:()=>void;signingOut:boolean}){
 const {user}=useWoc();const [photo,setPhoto]=useState('');const [open,setOpen]=useState(false);const menuRef=useRef<HTMLDivElement>(null);const toggleRef=useRef<HTMLButtonElement>(null);const openRef=useRef(false);openRef.current=open;
 useEffect(()=>{const close=(event:PointerEvent)=>{if(!menuRef.current?.contains(event.target as Node))setOpen(false)};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&openRef.current){const inside=!!menuRef.current?.contains(document.activeElement);setOpen(false);if(inside)toggleRef.current?.focus()}};document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape)}},[]);
 useEffect(()=>{let active=true,url='';setPhoto('');if(user?.has_photo)privateFileUrl('/student/profile/files/photo/').then(value=>{url=value;if(active)setPhoto(value);else URL.revokeObjectURL(value)}).catch(()=>{});return()=>{active=false;if(url)URL.revokeObjectURL(url)}},[user]);
 if(!user)return null;
 const name=user.name||user.email||'My account';const initials=name.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
 const destination=user.authorization?.dashboard_url||'/dashboard/';
 return <div className="account-menu" ref={menuRef}><button ref={toggleRef} type="button" className="account-identity" aria-expanded={open} aria-label={`${name} — account options`} onClick={()=>setOpen(!open)}>{photo?<img src={photo} alt=""/>:<span>{initials}</span>}<strong>{name}</strong><ChevronDown size={14}/></button>{open&&<div className="account-dropdown"><a href={destination==='/dashboard/'?'/dashboard/?tab=profile':destination} onClick={()=>setOpen(false)}>{destination==='/dashboard/'?'My profile':'My portal'}</a><button type="button" disabled={signingOut} onClick={onSignOut}>{signingOut?'Signing out…':'Sign out'}</button></div>}</div>;

}
function NotificationBell(){
 const {user,demo,toast}=useWoc();
 const [open,setOpen]=useState(false);
 const popoverRef=useRef<HTMLDivElement>(null);
 const bellBtnRef=useRef<HTMLButtonElement>(null);
 const openRef=useRef(false);
 openRef.current=open;
 const qc=useQueryClient();
 const {data}=useQuery({
  queryKey:['notifications',user?.id],
  queryFn:()=>api('/notifications/'),
  enabled:!!user&&!demo,
  refetchInterval:20000
 });
 const unreadCount=demo?1:(data?.unread_count||0);
 const list=demo?[{id:1,message:'Welcome to THE WOC student community!',read:false,created_at:new Date().toISOString()}]:(data?.results||[]).slice(0,5);

 useEffect(()=>{
  const outside=(e:PointerEvent)=>{if(!popoverRef.current?.contains(e.target as Node))setOpen(false)};
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&openRef.current){const inside=!!popoverRef.current?.contains(document.activeElement);setOpen(false);if(inside)bellBtnRef.current?.focus()}};
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
 },[]);

 const tap=useRef({id:0,time:0});
 const marking=useRef(false);
 useEffect(()=>{const ids=list.filter((n:any)=>!n.read).map((n:any)=>n.id);if(!open||demo||!ids.length||marking.current)return;marking.current=true;api('/notifications/','PATCH',{ids}).then(()=>qc.invalidateQueries({queryKey:['notifications']})).catch(()=>{}).finally(()=>{marking.current=false})},[open,data,demo]);
 function openNotification(n:any){const path=n.target_url||'/dashboard/?tab=notifications';if(path.startsWith('/')&&!path.startsWith('//')&&!path.includes('\\'))window.location.href=path}
 return <div className="bell-container" ref={popoverRef}>
  <button ref={bellBtnRef} type="button" className="bell-btn" aria-expanded={open} aria-haspopup="true" aria-label={`Notifications ${unreadCount>0?`(${unreadCount} unread)`:''}`} onClick={()=>setOpen(!open)}>
   <Bell size={20}/>
   {unreadCount>0&&<span className="bell-badge">{unreadCount>9?'9+':unreadCount}</span>}
  </button>
  {open&&(
   <div className="notification-popover" role="region" aria-label="Notifications list">
    <div className="popover-header">
     <strong>Notifications</strong>

    </div>
    <div className="popover-body">
     {list.length>0?(
      list.map((n:{id:number;message:string;read:boolean;created_at?:string;target_url?:string})=>(
       <div key={n.id} className={`popover-item ${!n.read?'unread':''}`} role="link" tabIndex={0} onDoubleClick={()=>openNotification(n)} onKeyDown={e=>{if(e.key==='Enter')openNotification(n)}} onPointerUp={e=>{if(e.pointerType!=='touch')return;const now=Date.now();if(tap.current.id===n.id&&now-tap.current.time<450){tap.current={id:0,time:0};openNotification(n)}else tap.current={id:n.id,time:now}}} style={{cursor:'pointer'}}>
        <span style={{fontWeight:!n.read?600:400}}>{n.message}</span>
        {n.created_at&&<span className="time">{new Date(n.created_at).toLocaleDateString('en-IN',{month:'short',day:'numeric'})}</span>}
       </div>
      ))
     ):(
      <p style={{padding:'20px 16px',textAlign:'center',color:'var(--muted)',fontSize:'13px',margin:0}}>No notifications yet</p>
     )}
    </div>
    <div className="popover-footer">
     <Link href={user?.authorization?.dashboard_url==='/dashboard/'?'/dashboard/?tab=notifications':user?.authorization?.dashboard_url||'/dashboard/?tab=notifications'} onClick={()=>setOpen(false)} className="text-link" style={{fontSize:'12px',fontWeight:600}}>
      View all notifications →
     </Link>
    </div>
   </div>
  )}
 </div>;
}

function Shell({children}:{children:ReactNode}){
 const [user,setUserState]=useState<User|null>(null),[demo,setDemo]=useState(false),[records,setRecords]=useState<Registration[]>([]),[message,setMessage]=useState(''),[apiError,setApiError]=useState(''),[mobile,setMobile]=useState(false),[search,setSearch]=useState(false),[term,setTerm]=useState(''),[sticky,setSticky]=useState(false),[openMenu,setOpenMenu]=useState<string|null>(null);const path=usePathname();const navRef=useRef<HTMLElement>(null),headerRef=useRef<HTMLElement>(null),searchToggleRef=useRef<HTMLButtonElement>(null),searchInputRef=useRef<HTMLInputElement>(null),searchOpenedAtRef=useRef(0),dropdownBtnRefs=useRef<Record<string,HTMLButtonElement|null>>({}),openMenuRef=useRef<string|null>(null),searchRef=useRef(false);openMenuRef.current=openMenu;searchRef.current=search;
 const toast=(s:string)=>setMessage(s);
 const setUser=(u:User|null)=>{setUserState(u);if(demo){if(u)sessionStorage.setItem('woc-demo-user',JSON.stringify(u));else sessionStorage.removeItem('woc-demo-user')}};
 const refresh=async()=>{
  if(demo){
   setRecords(JSON.parse(localStorage.getItem('woc-demo-records')||'[]'));
  }else{
   try{
    const d=await api('/records/');
    setRecords(d.results||[]);
    setApiError('');
   }catch(err:any){
    if(err.message&&err.message.includes('Cannot connect')){
     setApiError(err.message);
    }
   }
  }
 };
 useEffect(()=>{
  const isDemo=isDemoMode();
  setDemo(isDemo);
  if(isDemo){
   const saved=sessionStorage.getItem('woc-demo-user');
   if(saved)setUserState(JSON.parse(saved));
   setRecords(JSON.parse(localStorage.getItem('woc-demo-records')||'[]'));
  }else{
   api('/me/')
    .then(d=>{
     setUserState(d.user);
     refresh();
     setApiError('');
    })
    .catch((err:any)=>{
     if(err.message&&err.message.includes('Cannot connect')){
      setApiError(err.message);
     }
    });
  }
  const scroll=()=>setSticky(window.scrollY>30);
  scroll();
  window.addEventListener('scroll',scroll,{passive:true});
  return()=>window.removeEventListener('scroll',scroll);
 },[]);
 useEffect(()=>{setMobile(false);setSearch(false);setOpenMenu(null)},[path]);useEffect(()=>{if(!search)return;searchOpenedAtRef.current=performance.now();const raf=window.requestAnimationFrame(()=>searchInputRef.current?.focus());return()=>window.cancelAnimationFrame(raf)},[search]);useEffect(()=>{if(!message)return;const t=setTimeout(()=>setMessage(''),6500);return()=>clearTimeout(t)},[message]);
 useEffect(()=>{
  const outside=(event:PointerEvent)=>{
   const target=event.target as Node;
   if(!navRef.current?.contains(target))setOpenMenu(null);
   if(!headerRef.current?.contains(target))setSearch(false);
  };
  const escape=(event:KeyboardEvent)=>{
   if(event.key!=='Escape')return;
   if(searchRef.current){
    const inSearch=!!headerRef.current?.querySelector('.searchbar')?.contains(document.activeElement);
    setSearch(false);
    if(inSearch)searchToggleRef.current?.focus();
   }
   if(openMenuRef.current){
    const activeMenu=openMenuRef.current;
    const inNav=!!navRef.current?.contains(document.activeElement);
    setOpenMenu(null);
    if(inNav)dropdownBtnRefs.current[activeMenu]?.focus();
   }
   setMobile(false);
  };
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
 },[]);
 async function registerProgram(slug:string,data:Record<string,unknown>){if(!user)throw new Error('Please sign in before registering.');if(demo){const p=(await import('@/lib/data')).programs.find(p=>p.slug===slug)!;if(records.some(r=>r.program.slug===slug))throw new Error('You already registered for this sample program.');const r={id:crypto.randomUUID(),program:p,status:'sample registration',data,created_at:new Date().toISOString()};const next=[r,...records];setRecords(next);localStorage.setItem('woc-demo-records',JSON.stringify(next));toast('Sample registration saved in this browser.')}else{await api('/records/','POST',{program:slug,data});await refresh();toast('Registration saved. View its status in your dashboard.')}}
 const [signingOut,setSigningOut]=useState(false);
 const queryClient=useQueryClient();
 async function signOut(){
  if(signingOut)return;
  setSigningOut(true);
  try{
   if(!demo)await api('/logout/','POST');
   await queryClient.cancelQueries();queryClient.clear();setUser(null);setRecords([]);
   sessionStorage.removeItem('woc-registration-role');
   window.location.href='/login/';
  }catch(error:any){toast(error.message||'Unable to sign out. Please retry.');setSigningOut(false)}
 }
 const dashboardLink = user?.authorization?.dashboard_url || '/dashboard/';
 const signedInRoles=user?.authorization?.roles||[];
 const pendingRole=dashboardLink==='/onboarding/'?(user?.authorization?.company_memberships?.length?'Company':user?.authorization?.college_memberships?.some(m=>m.role==='college_admin')?'College':''):'';
 const accountRole=signedInRoles.includes('super_admin')?'Super Admin':signedInRoles.includes('company_admin')?'Company':signedInRoles.includes('college_admin')?'College':pendingRole;
 useEffect(()=>{
  if(accountRole&&['/','/dashboard/','/dashboard'].includes(path)&&dashboardLink!=='/dashboard/')window.location.replace(dashboardLink);
 },[accountRole,path,dashboardLink]);
 const dashboardText = user?.authorization?.roles?.includes('super_admin')
  ? 'Super Admin'
  : user?.authorization?.roles?.includes('company_admin')
  ? 'Company Hub'
  : user?.authorization?.roles?.includes('college_admin')
  ? 'College Portal'
  : 'Dashboard';
 const routeRole=['/register-college/','/login-college/','/register-college','/login-college'].includes(path)?'College':['/register-company/','/login-company/','/register-company','/login-company'].includes(path)?'Company':'';
 const portalRole = accountRole || routeRole || (path.startsWith('/college') ? 'College' : path.startsWith('/company') ? 'Company' : path.startsWith('/super-admin') ? 'Super Admin' : '');
 const portalHeaderRef=useRef<HTMLElement>(null);
 useEffect(()=>{
  const header=portalHeaderRef.current;if(!header)return;
  const measure=()=>header.parentElement?.style.setProperty('--portal-header-height',`${header.offsetHeight}px`);
  measure();const observer=new ResizeObserver(measure);observer.observe(header);return()=>observer.disconnect();
 },[portalRole,path]);
 if(portalRole) return <Ctx.Provider value={{user,setUser,demo,toast,records,refresh,registerProgram}}><div className="organization-shell"><div className="organization-ribbon">BE THE CHANGE. BUILD YOUR FUTURE.</div><header ref={portalHeaderRef} className="portal-header"><Link href={dashboardLink} className="brand"><BrandWind size={30}/><span>WOC<small>STUDENT COMMUNITY</small></span></Link><strong>{portalRole==='College'?'Institution workspace':portalRole==='Company'?'Employer workspace':'Platform administration'}</strong><div className="actions">{user&&<NotificationBell/>}{user&&<AccountIdentity onSignOut={signOut} signingOut={signingOut}/>}{!user&&<><Link href="/join/">Choose your portal ↗</Link><Link className="button small outline" href={portalRole==='College'?'/login-college/':portalRole==='Company'?'/login-company/':'/login/'}>Sign in</Link></>}</div></header>{apiError&&<p role="alert" className="notice">{apiError}</p>}{children}{message&&<div className="toast" role="status">{message}</div>}</div></Ctx.Provider>;
 return <Ctx.Provider value={{user,setUser,demo,toast,records,refresh,registerProgram}}><SmoothScroll/><ScrollProgressBar/><a className="skip-link" href="#main">Skip to content</a>{demo&&<div className="demo-banner">Interactive showcase · Sample programs · Browser-only demo account · No payments collected</div>}{apiError&&<div className="connection-error-banner" role="alert"><span>⚠️ {apiError}</span><button type="button" onClick={()=>{setApiError('');refresh()}} className="button small outline" style={{marginLeft:'12px',padding:'4px 10px',fontSize:'12px'}}>Retry</button></div>}<div className="topbar"><div className="container"><span>BE THE CHANGE. &nbsp; BUILD YOUR FUTURE.</span><div><Link href="/contact/">Help & enquiries</Link><Link href={user?dashboardLink:'/login/'}>{user?(user.name||'My account'):'Login / Register'}</Link></div></div></div><header ref={headerRef} className={`header ${sticky?'scrolled':''} ${path==='/'?'home-header':''}`}><div className="container header-inner"><Link href="/" className="brand" aria-label="WOC home"><BrandWind size={33} strokeWidth={1.4}/><span>WOC<small>STUDENT COMMUNITY</small></span></Link><nav ref={navRef} aria-label="Main navigation" onClick={e=>{if((e.target as HTMLElement).closest('a'))setOpenMenu(null)}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpenMenu(null)}} className={mobile?'open':''}><Link href="/" onMouseEnter={()=>setOpenMenu(null)} onFocus={()=>setOpenMenu(null)} aria-current={path==='/'?'page':undefined}>Home</Link>{[{name:'Discover',items:['about','association','partnerships']},{name:'Opportunities',items:['academy','careers','incubation']},{name:'Campus Life',items:['events','sports','culturals']}].map(group=><div key={group.name} className="nav-group" onMouseEnter={()=>{if(window.matchMedia('(hover: hover)').matches)setOpenMenu(current=>current===group.name?current:null)}}><button ref={el=>{dropdownBtnRefs.current[group.name]=el}} type="button" className="nav-summary" aria-expanded={openMenu===group.name} onClick={e=>{e.preventDefault();setOpenMenu(openMenu===group.name?null:group.name)}}>{group.name}<ChevronDown size={13}/></button><div className="dropdown" hidden={openMenu!==group.name}>{group.items.map(slug=><Link key={slug} href={`/${slug}/`}>{modules.find(m=>m.slug===slug)?.name||'About WOC'}<small>{modules.find(m=>m.slug===slug)?.line||'Our mission and approach'}</small></Link>)}</div></div>)}<Link href="/committee/" aria-current={path==='/committee/'?'page':undefined} onMouseEnter={()=>setOpenMenu(null)} onFocus={()=>setOpenMenu(null)}>Committee</Link><Link href="/contact/" onMouseEnter={()=>setOpenMenu(null)} onFocus={()=>setOpenMenu(null)}>Contact</Link></nav><div className="header-actions"><button ref={searchToggleRef} type="button" className="icon-button search-toggle" aria-label="Search WOC" aria-expanded={search} aria-controls="site-search-form" onClick={()=>setSearch(prev=>!prev)}><Search size={20}/></button>{user&&<NotificationBell/>}{user?<><AccountIdentity onSignOut={signOut} signingOut={signingOut}/></>:<MagneticWrap><Link href="/join/" className="button small">Join WOC</Link></MagneticWrap>}<button type="button" className="icon-button mobile-toggle" aria-label={mobile?'Close navigation':'Open navigation'} aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button></div></div>{search&&<form id="site-search-form" className="searchbar container" onSubmit={e=>{e.preventDefault();if(performance.now()-searchOpenedAtRef.current<80)return;window.location.href='/academy/?q='+encodeURIComponent(term)}}><label htmlFor="site-search">Find a course</label><input ref={searchInputRef} id="site-search" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Try Python, design, communication…"/><button type="submit" className="button small">Search</button></form>}</header>{children}<footer className="footer"><div className="container footer-grid"><div><Link href="/" className="brand"><BrandWind size={30}/><span>WOC<small>STUDENT COMMUNITY</small></span></Link><p>Connecting student ambition with learning, community and real-world possibilities.</p><Link className="footer-contact" href="/contact/"><Mail size={17}/>Get in touch</Link><a className="footer-contact" href="mailto:thewoccommunity@gmail.com"><Mail size={17}/>thewoccommunity@gmail.com</a></div><div><h3>Discover WOC</h3>{['about','committee','association','partnerships','onboarding','news'].map(x=><Link key={x} href={`/${x}/`}>{x==='partnerships'?'Partnerships':x==='onboarding'?'Employers & Colleges':x==='news'?'News & stories':x[0].toUpperCase()+x.slice(1)}</Link>)}</div><div><h3>Explore</h3>{['academy','careers','incubation','events','sports','culturals'].map(x=><Link key={x} href={`/${x}/`}>{x[0].toUpperCase()+x.slice(1)}</Link>)}</div><div><h3>Stay connected</h3><p>Hear about programs and campus opportunities.</p><Newsletter/><div className="social-links"><a href="/contact/" className="text-link">Contact us</a></div></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} THE WOC — Wind of Change.</span><div><Link href="/privacy/">Privacy</Link><Link href="/terms/">Terms</Link><Link href="/certificate/">Verify certificate</Link></div></div></footer>{message&&<div className="toast" role="status"><CheckCircle size={20}/><span>{message}</span><button onClick={()=>setMessage('')} className="icon-button" aria-label="Dismiss notification"><X size={18}/></button></div>}{sticky&&<button className="back-top" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})} aria-label="Back to top"><ArrowUp size={19}/></button>}</Ctx.Provider>
}
function FooterWindMark(){
 const [active,setActive]=useState(false);
 return(
  <div
   className={`footer-woc-emblem${active?' is-active':''}`}
   aria-hidden="true"
   onMouseLeave={()=>setActive(false)}
   onClick={()=>setActive(v=>!v)}
  >
   <div className="footer-woc-wind-wrap">
    <svg className="footer-woc-wind-svg" viewBox="0 0 1220 128" fill="none" preserveAspectRatio="none">
     <defs>
      <linearGradient id="woc-footer-crimson" x1="0%" y1="0%" x2="100%" y2="0%">
       <stop offset="0%" stopColor="#ab0c2f" stopOpacity="0"/>
       <stop offset="8%" stopColor="#ab0c2f"/>
       <stop offset="88%" stopColor="#d93256"/>
       <stop offset="100%" stopColor="#ab0c2f" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="woc-footer-gold" x1="0%" y1="0%" x2="100%" y2="0%">
       <stop offset="0%" stopColor="#d49b27" stopOpacity="0"/>
       <stop offset="8%" stopColor="#d49b27"/>
       <stop offset="88%" stopColor="#ebb844"/>
       <stop offset="100%" stopColor="#d49b27" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="woc-footer-blue" x1="0%" y1="0%" x2="100%" y2="0%">
       <stop offset="0%" stopColor="#3f72af" stopOpacity="0"/>
       <stop offset="8%" stopColor="#3f72af"/>
       <stop offset="88%" stopColor="#689ee0"/>
       <stop offset="100%" stopColor="#3f72af" stopOpacity="0"/>
      </linearGradient>
     </defs>
     <path className="footer-woc-ribbon" d="M 16 34 C 180 12, 340 56, 540 28 C 740 4, 920 52, 1140 26 C 1178 21, 1188 44, 1162 46 C 1144 48, 1142 30, 1158 29" stroke="url(#woc-footer-crimson)" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.24"/>
     <path className="footer-woc-ribbon" d="M 24 62 C 210 38, 390 82, 600 54 C 810 28, 970 74, 1164 48 C 1192 44, 1196 22, 1170 24 C 1150 26, 1152 46, 1168 44" stroke="url(#woc-footer-gold)" strokeWidth="2.3" strokeLinecap="round" strokeOpacity="0.24"/>
     <path className="footer-woc-ribbon" d="M 14 82 C 200 106, 400 52, 620 80 C 840 108, 1000 62, 1160 82 C 1190 86, 1188 110, 1162 104 C 1144 100, 1148 82, 1164 84" stroke="url(#woc-footer-blue)" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.24"/>
     <path className="footer-woc-ribbon" d="M 64 48 C 260 68, 460 28, 690 50 C 900 70, 1040 36, 1138 56" stroke="url(#woc-footer-crimson)" strokeWidth="1.9" strokeLinecap="round" strokeOpacity="0.18"/>
     <path className="footer-woc-ribbon" d="M 88 100 C 310 80, 520 116, 760 94 C 960 76, 1070 108, 1152 96" stroke="url(#woc-footer-gold)" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.18"/>
     <path className="footer-woc-gust g1" d="M 16 34 C 180 12, 340 56, 540 28 C 740 4, 920 52, 1140 26 C 1178 21, 1188 44, 1162 46 C 1144 48, 1142 30, 1158 29" stroke="url(#woc-footer-crimson)" strokeWidth="3.6" strokeLinecap="round"/>
     <path className="footer-woc-gust g2" d="M 24 62 C 210 38, 390 82, 600 54 C 810 28, 970 74, 1164 48 C 1192 44, 1196 22, 1170 24 C 1150 26, 1152 46, 1168 44" stroke="url(#woc-footer-gold)" strokeWidth="3.4" strokeLinecap="round"/>
     <path className="footer-woc-gust g3" d="M 14 82 C 200 106, 400 52, 620 80 C 840 108, 1000 62, 1160 82 C 1190 86, 1188 110, 1162 104 C 1144 100, 1148 82, 1164 84" stroke="url(#woc-footer-blue)" strokeWidth="3.5" strokeLinecap="round"/>
     <path className="footer-woc-gust g4" d="M 64 48 C 260 68, 460 28, 690 50 C 900 70, 1040 36, 1138 56" stroke="url(#woc-footer-crimson)" strokeWidth="2.9" strokeLinecap="round"/>
     <path className="footer-woc-gust g5" d="M 88 100 C 310 80, 520 116, 760 94 C 960 76, 1070 108, 1152 96" stroke="url(#woc-footer-gold)" strokeWidth="2.8" strokeLinecap="round"/>
    </svg>
   </div>
   <svg className="footer-woc-text-svg" viewBox="0 0 1220 128" fill="none">
    <line className="footer-woc-rule" x1="0" y1="6" x2="1220" y2="6"/>
    <text className="footer-woc-wordmark" x="610" y="65" textAnchor="middle" dominantBaseline="central" fontFamily="Outfit, Arial, sans-serif" fontSize="106" fontWeight="700" textLength="1194" lengthAdjust="spacing">WIND OF CHANGE</text>
    <line className="footer-woc-rule" x1="0" y1="122" x2="1220" y2="122"/>
   </svg>
  </div>
 );
}
function Newsletter(){const {demo,toast}=useWoc();const [email,setEmail]=useState('');return <form onSubmit={async e=>{e.preventDefault();try{if(demo){localStorage.setItem('woc-newsletter',email);toast('Sample newsletter preference saved in this browser.')}else{await api('/enquiries/','POST',{name:'Newsletter subscriber',email,kind:'newsletter',message:'Please send me WOC program updates.'});toast('Newsletter request saved.')}setEmail('')}catch(e){toast((e as Error).message)}}}><label className="sr-only" htmlFor="newsletter">Your email</label><input id="newsletter" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Your email address"/><button className="button small" type="submit">Subscribe</button></form>}
export default function Platform({children}:{children:ReactNode}){const [client]=useState(()=>new QueryClient());return <QueryClientProvider client={client}><Shell>{children}</Shell></QueryClientProvider>}

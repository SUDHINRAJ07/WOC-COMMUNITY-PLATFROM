import {notFound,permanentRedirect} from 'next/navigation';
import {modules,extraPages,studentCampusEvents} from '@/lib/data';
import {PageView,Detail} from '@/components/Pages';
import {CareerPortal} from '@/components/CareerPortal';
import StructuredData from '@/components/StructuredData';
import {publicData,publicPrograms} from '@/lib/public-data';
import {pageMetadata,pageCopy,privatePages,breadcrumb,courseSchema} from '@/lib/seo';
import {opportunityPath,publicId} from '@/lib/public-paths';
export const dynamic='force-dynamic';
type Props={params:Promise<{section:string;slug?:string[]}>;searchParams:Promise<Record<string,string|string[]|undefined>>};
async function content({params,searchParams}:Props){const {section,slug=[]}=await params;
 if(section==='careers'&&slug[0]==='opportunity'&&slug.length===1){const {id}=await searchParams;if(typeof id!=='string'||!publicId(id))notFound();const item=await publicData(`/opportunities/${id}/`);if(!item)notFound();permanentRedirect(opportunityPath(item));}
 if(slug.length){if(slug.length!==1||!modules.some(m=>m.slug===section))notFound();const program=(await publicPrograms()).find(p=>p.module===section&&p.slug===slug[0]);if(!program)notFound();return {section,program,path:`/${section}/${program.slug}/`}}
 if(!modules.some(m=>m.slug===section)&&!extraPages.includes(section))notFound();
 return {section,program:null,path:`/${section}/`};}
export async function generateMetadata(props:Props){const c=await content(props);if(c.program)return pageMetadata(c.path,c.program.title,c.program.description,{private:c.program.module==='careers'});const copy=pageCopy[c.section]||[c.section.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' '),'Securely access your THE WOC account and role-based portal.'];return pageMetadata(c.path,copy[0],copy[1],{private:privatePages.has(c.section)});}
export default async function Page(props:Props){const c=await content(props);
 if(c.program)return <><StructuredData data={c.program.module==='academy'?courseSchema(c.program):null}/><StructuredData data={breadcrumb([{name:'Home',path:'/'},{name:modules.find(m=>m.slug===c.section)!.name,path:`/${c.section}/`},{name:c.program.title,path:c.path}])}/><Detail program={c.program}/></>;
 if(c.section==='careers')return <><StructuredData data={breadcrumb([{name:'Home',path:'/'},{name:'Careers',path:c.path}])}/><CareerPortal initialData={await publicData('/opportunities/?page=1')}/></>;
 let campusEvents:typeof studentCampusEvents|undefined;
 if(c.section==='events'){
  const dbRows:typeof studentCampusEvents=await publicData('/public/events/').then(r=>(r?.results||[]).map((e:any)=>{
   const d=new Date(e.event_date);
   const rawCat=String(e.event_type||'Workshop');
   const cat=rawCat.charAt(0).toUpperCase()+rawCat.slice(1).toLowerCase();
   return {id:e.id,title:e.title,category:cat,institution:e.institution_name,venue:e.venue,day:new Intl.DateTimeFormat('en-IN',{day:'numeric',timeZone:'Asia/Kolkata'}).format(d),month:new Intl.DateTimeFormat('en-IN',{month:'short',timeZone:'Asia/Kolkata'}).format(d).toUpperCase(),year:new Intl.DateTimeFormat('en-IN',{year:'numeric',timeZone:'Asia/Kolkata'}).format(d),dateLabel:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(d),description:e.description,image:studentCampusEvents.find(p=>p.id===e.id)?.image||'/images/campus-festival.webp?v=20261230c',fee:'0'};
  })).catch(()=>[]);
  const dbIds=new Set(dbRows.map(ev=>ev.id));
  campusEvents=[...dbRows,...studentCampusEvents.filter(ev=>!dbIds.has(ev.id))];
 }
 return <><StructuredData data={privatePages.has(c.section)?null:breadcrumb([{name:'Home',path:'/'},{name:pageCopy[c.section]?.[0]||c.section,path:c.path}])}/><PageView section={c.section} campusEvents={campusEvents}/></>;
}

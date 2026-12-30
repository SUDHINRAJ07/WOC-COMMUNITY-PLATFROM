import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import StructuredData from '@/components/StructuredData';
import {studentCampusEvents} from '@/lib/data';
import {publicData} from '@/lib/public-data';
import {campusEventPath,publicId} from '@/lib/public-paths';
import {pageMetadata,eventSchema,breadcrumb} from '@/lib/seo';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
async function resolve({params}:Props){
 const {slug}=await params,id=publicId(slug);
 if(!id)notFound();
 const dbItem=await publicData(`/public/events/${id}/`).catch(()=>null);
 const fallback=studentCampusEvents.find(ev=>ev.id===id);
 const item=dbItem||(fallback?{
  id:fallback.id,
  title:fallback.title,
  description:fallback.description,
  institution_name:fallback.institution,
  venue:fallback.venue,
  event_date:fallback.dateLabel,
  organizer_name:fallback.institution,
  eligibility:'Open to all eligible college students',
  status:'Upcoming',
  sample:true,
  image:fallback.image,
 }:null);
 if(!item)notFound();
 const path=campusEventPath(item);
 if(path!==`/events/campus/${slug}/`)permanentRedirect(path);
 return {item,path,isIsoDate:/^\d{4}-\d{2}-\d{2}/.test(String(item.event_date||''))};
}
export async function generateMetadata(props:Props){const {item,path}=await resolve(props);return pageMetadata(path,`${item.title} | ${item.institution_name}`,item.description,{private:item.sample});}
export default async function Page(props:Props){
 const {item:e,path,isIsoDate}=await resolve(props);
 const banner=studentCampusEvents.find(ev=>ev.id===e.id)?.image||e.image;
 return <>
  {isIsoDate&&<StructuredData data={eventSchema(e,path)}/>}
  <StructuredData data={breadcrumb([{name:'Home',path:'/'},{name:'Campus Events',path:'/events/'},{name:e.title,path}])}/>
  <main id="main" className="container section">
   <Link className="breadcrumb" href="/events/">Events / {e.institution_name}</Link>
   <p className="eyebrow">CAMPUS EVENT</p>
   <h1>{e.title}</h1>
   {banner&&<img src={banner} alt={e.title} className="campus-event-poster" style={{marginTop:20}} decoding="async"/>}
   <div className="detail-layout" style={{marginTop:32}}>
    <article>
     <h2>About the event</h2>
     <p style={{whiteSpace:'pre-line',marginTop:18}}>{e.description}</p>
     {e.eligibility&&<><h3 style={{marginTop:28}}>Who can participate</h3><p>{e.eligibility}</p></>}
     <Link className="button" style={{marginTop:28}} href={`/dashboard/?tab=Campus%20Engagement&event=${e.id}`}>Open in Student Portal</Link>
    </article>
    <aside className="panel">
     <h2 style={{fontSize:26}}>Event details</h2>
     <dl>
      <dt>Institution</dt><dd>{e.institution_name}</dd>
      <dt>Location</dt><dd>{e.venue}</dd>
      <dt>Date &amp; time</dt><dd>{isIsoDate?<time dateTime={e.event_date}>{new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(e.event_date))} IST</time>:<span>{e.event_date}</span>}</dd>
      <dt>Organized by</dt><dd>{e.organizer_name||e.institution_name}</dd>
      <dt>Status</dt><dd>{e.status}</dd>
     </dl>
    </aside>
   </div>
  </main>
 </>;
}

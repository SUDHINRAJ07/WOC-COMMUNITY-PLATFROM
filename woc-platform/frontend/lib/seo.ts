import type {Metadata} from 'next';
export const brand='THE WOC – Wind of Change';
export function siteOrigin(){const value=process.env.SITE_URL||process.env.NEXT_PUBLIC_SITE_URL;if(!value)return undefined;try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol)||u.username||u.password||['localhost','127.0.0.1','0.0.0.0','::1','[::1]'].includes(u.hostname))return undefined;return u.origin}catch{return undefined}}
export const indexingEnabled=()=>process.env.NODE_ENV==='production'&&process.env.SEO_INDEXING_ENABLED==='true'&&siteOrigin()?.startsWith('https://')===true;
export const absoluteUrl=(path:string)=>siteOrigin()?new URL(path,siteOrigin()).href:undefined;
export const plainText=(value:string)=>value.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
export const excerpt=(value:string)=>{const text=plainText(value);return text.length>157?text.slice(0,154).trimEnd()+'…':text};
export const privatePages=new Set(['login','login-college','login-company','register','register-college','register-company','join','verify','forgot-password','reset-password','dashboard','admin','college','company','super-admin','onboarding','certificate']);
export const pageCopy:Record<string,[string,string]>={
 committee:['Committee | THE WOC','Meet THE WOC leadership: Ganesh Kothandan, Founder and Chairman, and Dr Lakshmi Mohan M, Co-founder. Discover their vision for our student community.'],
 home:['Student Community, Skills & Career Development','THE WOC – Wind of Change connects students with skill development, internship opportunities, industry guidance and campus communities.'],
 about:['About THE WOC – Wind of Change','Discover THE WOC student community platform connecting higher education, practical learning, career development and college communities.'],
 'industry-connect':['Industry Connect & Mentorship','Explore industry conversations, practical guidance and learning opportunities connecting students with working professionals.'],
 association:['Student & College Community','Find student chapters, campus leadership and a college community where you can connect, share ideas and grow.'],
 academy:['Courses & Skill Development','Explore WOC courses, practical training and project-based skill development for your student-to-career journey.'],
 careers:['Jobs & Internship Opportunities for Students','Explore published jobs and internship opportunities from approved companies. Discover roles, skills and official recruitment channels.'],
 events:['Campus Events & Workshops','Discover campus events, workshops, technical sessions and student activities across the WOC community.'],
 incubation:['Student Innovation & Incubation','Explore mentoring, prototype development and founder learning opportunities for student ideas and early-stage ventures.'],
 partnerships:['College & Industry Partnerships','Explore how institutions, companies and mentors can connect learning, campus communities and career opportunities with WOC.'],
 sports:['Campus Sports & Student Activities','Discover campus sports, team activities and student competitions in the WOC college community.'],
 culturals:['Campus Cultural Events','Explore music, dance, creative arts and cultural activities across the WOC student community.'],
 news:['Student Learning & Career Insights','Read ideas about skill development, campus communities, projects and student career development.'],
 contact:['Contact THE WOC','Contact THE WOC about student learning, industry connections, college participation and partnership enquiries.'],
 privacy:['Privacy Notice','Read how THE WOC handles personal information, account data and student privacy.'],
 terms:['Terms & Conditions','Read the terms for using THE WOC student community, learning and career development platform.'],
};
export function pageMetadata(path:string,title:string,description:string,options:{private?:boolean;image?:string}={}):Metadata{
 const url=absoluteUrl(path),image=absoluteUrl(options.image||'/images/seo-share.jpg');const allow=indexingEnabled()&&!options.private;
 return {title,description:excerpt(description),alternates:url?{canonical:url}:undefined,robots:{index:allow,follow:allow,googleBot:{index:allow,follow:allow}},openGraph:{type:'website',siteName:brand,title,description:excerpt(description),...(url?{url}:{}),...(image?{images:[{url:image,width:1200,height:630,alt:brand}]}:{})},twitter:{card:'summary_large_image',title,description:excerpt(description),...(image?{images:[image]}:{})}};
}
export function breadcrumb(items:{name:string;path:string}[]){if(!siteOrigin())return null;return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:absoluteUrl(item.path)}))}}
export function organizationSchema(){const url=siteOrigin();return url?{'@context':'https://schema.org','@type':'Organization',name:brand,url,email:'thewoccommunity@gmail.com',contactPoint:{'@type':'ContactPoint',email:'thewoccommunity@gmail.com',contactType:'customer support'},description:pageCopy.home[1]}:null}
export function courseSchema(p:import('./data').Program){if(p.sample||!p.verified||!siteOrigin())return null;return {'@context':'https://schema.org','@type':'Course',name:p.title,description:plainText(p.description),url:absoluteUrl(`/${p.module}/${p.slug}/`),provider:{'@type':'Organization',name:brand,url:siteOrigin()}}}
export function jobSchema(p:any,path:string){if(p.sample_listing||p.status!=='approved'||!p.created_at||!p.deadline||!p.location||!siteOrigin())return null;return {'@context':'https://schema.org','@type':'JobPosting',title:p.title,description:plainText(p.description),datePosted:p.created_at,validThrough:p.deadline,url:absoluteUrl(path),hiringOrganization:{'@type':'Organization',name:p.company_name,...(p.company_website?{sameAs:p.company_website}:{})},...(p.work_mode==='remote'?{jobLocationType:'TELECOMMUTE',applicantLocationRequirements:{'@type':'Country',name:'India'}}:{jobLocation:{'@type':'Place',address:{'@type':'PostalAddress',addressLocality:p.location,addressCountry:'IN'}}})}}
export function eventSchema(e:any,path:string){if(e.sample||!e.event_date||!e.venue||!siteOrigin())return null;return {'@context':'https://schema.org','@type':'Event',name:e.title,description:plainText(e.description),url:absoluteUrl(path),startDate:e.event_date,...(e.end_date?{endDate:e.end_date}:{}),eventStatus:e.status==='cancelled'?'https://schema.org/EventCancelled':'https://schema.org/EventScheduled',location:{'@type':'Place',name:e.venue,address:{'@type':'PostalAddress',addressLocality:e.city||e.venue,addressCountry:'IN'}},organizer:{'@type':'Organization',name:e.organizer_name||e.institution_name}}}

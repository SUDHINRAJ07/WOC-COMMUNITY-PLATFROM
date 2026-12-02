import {notFound,permanentRedirect} from 'next/navigation';
import {OpportunityDetail} from '@/components/CareerPortal';
import StructuredData from '@/components/StructuredData';
import {publicData} from '@/lib/public-data';
import {publicId,opportunityPath} from '@/lib/public-paths';
import {pageMetadata,jobSchema,breadcrumb} from '@/lib/seo';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
async function resolve({params}:Props){const {slug}=await params,id=publicId(slug);if(!id)notFound();const item=await publicData(`/opportunities/${id}/`);if(!item)notFound();const path=opportunityPath(item);if(path!==`/careers/opportunities/${slug}/`)permanentRedirect(path);return {item,path};}
export async function generateMetadata(props:Props){const {item,path}=await resolve(props);return pageMetadata(path,`${item.title} at ${item.company_name}`,item.description,{private:item.sample_listing});}
export default async function Page(props:Props){const {item,path}=await resolve(props);return <><StructuredData data={jobSchema(item,path)}/><StructuredData data={breadcrumb([{name:'Home',path:'/'},{name:'Careers',path:'/careers/'},{name:item.title,path}])}/><OpportunityDetail initialOpportunity={item}/></>}

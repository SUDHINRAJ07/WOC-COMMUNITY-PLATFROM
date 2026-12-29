import {featuredCompetitions} from '@/lib/competition';
import type {MetadataRoute} from 'next';
import {modules,extraPages} from '@/lib/data';
import {siteOrigin,privatePages,absoluteUrl} from '@/lib/seo';
import {publicPrograms,allPublicItems} from '@/lib/public-data';
import {opportunityPath,campusEventPath} from '@/lib/public-paths';
export const dynamic='force-dynamic';
const highPriorityPaths=new Set(['/about/','/committee/','/academy/','/careers/','/events/','/association/','/industry-connect/']);
export default async function sitemap():Promise<MetadataRoute.Sitemap>{if(!siteOrigin())return [];const [programs,opportunities,events]=await Promise.all([publicPrograms(),allPublicItems('/opportunities/'),allPublicItems('/public/events/')]);const paths=new Map<string,Date|undefined>();['/',...featuredCompetitions.map(item=>item.path),...modules.map(m=>`/${m.slug}/`),...extraPages.filter(p=>!privatePages.has(p)).map(p=>`/${p}/`)].forEach(p=>paths.set(p,undefined));programs.filter(p=>p.module!=='careers').forEach(p=>paths.set(`/${p.module}/${p.slug}/`,undefined));opportunities.filter(p=>!p.sample_listing).forEach(p=>paths.set(opportunityPath(p),p.updated_at?new Date(p.updated_at):undefined));events.filter(p=>!p.sample).forEach(p=>paths.set(campusEventPath(p),p.updated_at?new Date(p.updated_at):undefined));return [...paths].map(([path,lastModified])=>({url:absoluteUrl(path)!,changeFrequency:path==='/'?'daily':'weekly',priority:path==='/'?1:highPriorityPaths.has(path)?0.9:0.7,...(lastModified?{lastModified}:{})}));}

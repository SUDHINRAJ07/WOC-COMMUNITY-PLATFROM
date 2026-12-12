import CompetitionAd from '@/components/CompetitionAd';
import {Home} from '@/components/Pages';
import StructuredData from '@/components/StructuredData';
import {pageMetadata,pageCopy,organizationSchema,siteOrigin} from '@/lib/seo';
export const metadata=pageMetadata('/',pageCopy.home[0],pageCopy.home[1]);
export default function Page(){return <><StructuredData data={organizationSchema()}/><StructuredData data={siteOrigin()?{'@context':'https://schema.org','@type':'WebSite',name:'THE WOC – Wind of Change',url:siteOrigin()}:null}/><Home/><CompetitionAd/></>}

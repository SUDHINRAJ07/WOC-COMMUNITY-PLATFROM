import CompetitionAd from '@/components/CompetitionAd';
import {Home} from '@/components/Pages';
import StructuredData from '@/components/StructuredData';
import {pageMetadata,pageCopy,organizationSchema,websiteSchema} from '@/lib/seo';
export const metadata=pageMetadata('/',pageCopy.home[0],pageCopy.home[1]);
export default function Page(){return <><StructuredData data={organizationSchema()}/><StructuredData data={websiteSchema()}/><Home/><CompetitionAd/></>}

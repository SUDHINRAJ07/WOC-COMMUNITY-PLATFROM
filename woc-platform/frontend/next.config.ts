import type { NextConfig } from 'next';
import {indexingEnabled} from './lib/seo';
const config: NextConfig = {
 trailingSlash:true, htmlLimitedBots:/.*/, allowedDevOrigins:['127.0.0.1','localhost'],
 images:{unoptimized:true},
 // SSR is required for newly published public opportunities and events.
 // Authenticated data remains in the existing browser/session API flow.
 async redirects(){return [{source:'/freedom%20competition',destination:'/freedom-competition/',permanent:false}]},
 async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},...(!indexingEnabled()?[{key:'X-Robots-Tag',value:'noindex, nofollow'}]:[])]}]},
};
export default config;

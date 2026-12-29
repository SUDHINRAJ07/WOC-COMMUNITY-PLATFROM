import type {Metadata} from 'next';
import {siteOrigin,pageMetadata,pageCopy,defaultSeoKeywords} from '@/lib/seo';
import './globals.css';
import './portal-update.css';
import './visual-update.css';
import './auth-update.css';
import './section-motion.css';
import './motion-design.css';
import SectionMotion from '@/components/SectionMotion';
import Platform from '@/components/Platform';
export const metadata:Metadata={...pageMetadata('/',pageCopy.home[0],pageCopy.home[1]),metadataBase:siteOrigin()?new URL(siteOrigin()!):undefined,applicationName:'WOC – THE WOC',authors:[{name:'WOC – THE WOC Community'}],creator:'THE WOC – Wind of Change',publisher:'THE WOC – Wind of Change',keywords:defaultSeoKeywords,title:{default:'WOC (THE WOC) – Student Community, Skills & Career Development',template:'%s | THE WOC'},icons:{icon:[{url:'/icon.svg?v=woc2',type:'image/svg+xml'},{url:'/icon-48.png',sizes:'48x48',type:'image/png'},{url:'/icon-192.png',sizes:'192x192',type:'image/png'},{url:'/favicon.ico?v=woc2',sizes:'any'}],shortcut:[{url:'/favicon.ico?v=woc2'}],apple:[{url:'/apple-touch-icon.png',sizes:'180x180',type:'image/png'}]},manifest:'/manifest.webmanifest'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Platform><SectionMotion/>{children}</Platform></body></html>}

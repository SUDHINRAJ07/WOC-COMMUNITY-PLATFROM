import type {Metadata} from 'next';
import {siteOrigin,pageMetadata,pageCopy} from '@/lib/seo';
import './globals.css';
import './portal-update.css';
import './visual-update.css';
import './auth-update.css';
import './section-motion.css';
import './motion-design.css';
import SectionMotion from '@/components/SectionMotion';
import Platform from '@/components/Platform';
export const metadata:Metadata={...pageMetadata('/',pageCopy.home[0],pageCopy.home[1]),metadataBase:siteOrigin()?new URL(siteOrigin()!):undefined,title:{default:'THE WOC – Wind of Change',template:'%s | THE WOC'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Platform><SectionMotion/>{children}</Platform></body></html>}

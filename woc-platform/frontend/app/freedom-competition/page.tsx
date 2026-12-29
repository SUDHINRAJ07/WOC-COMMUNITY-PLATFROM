import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { competitionPath, competitionPoster, competitionTitle } from '@/lib/competition';
import CompetitionForm from './CompetitionForm';
import '@/components/competition.css';

export const metadata = pageMetadata(
  competitionPath,
  `${competitionTitle} – WOC`,
  "Register your college team for WOC (THE WOC)'s International Women's Day group dance competition in March 2027.",
  { keywords: ['WOC dance competition', 'THE WOC competition', 'Freedom group dance competition'] },
);

export default function FreedomCompetitionPage() {
  return (
    <main id="main" className="competition-page">
      <div className="competition-layout">
        <div className="competition-art">
          <img src={competitionPoster} width={1199} height={1312} fetchPriority="high"
            alt="Competition poster featuring Horror, Romantic, Historical and Freedom group dance themes." />
        </div>
        <section className="competition-registration" id="registration" aria-labelledby="competition-title">
          <p className="competition-date">International Women’s Day · March 2027</p>
          <h1 id="competition-title">{competitionTitle}</h1>
          <CompetitionForm />
          <p className="competition-privacy">
            THE WOC uses your contact details to follow up about this competition. <Link href="/privacy/">Privacy notice</Link>
          </p>
        </section>
      </div>
    </main>
  );
}

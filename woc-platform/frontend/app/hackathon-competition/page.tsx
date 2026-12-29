import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { hackathon } from '@/lib/competition';
import { pageMetadata } from '@/lib/seo';
import CompetitionForm from '../freedom-competition/CompetitionForm';
import '@/components/competition.css';

export const metadata = pageMetadata(
  hackathon.path,
  `${hackathon.title} – WOC`,
  'Register with WOC (THE WOC) for the February 11–12, 2027 Inter-College Hackathon and choose one of five innovation themes.',
  { keywords: ['WOC hackathon', 'THE WOC hackathon', 'inter-college hackathon'] },
);

export default function HackathonCompetitionPage() {
  return (
    <main id="main" className="competition-page">
      <div className="competition-layout">
        <div className="competition-art">
          <img src={hackathon.poster} width={1199} height={1312} fetchPriority="high"
            alt="Inter-College Hackathon poster showing students collaborating on a project." />
        </div>
        <section className="competition-registration hackathon-details" aria-labelledby="hackathon-title">
          <p className="competition-date"><CalendarDays size={18} aria-hidden="true" /> {hackathon.date}</p>
          <h1 id="hackathon-title">{hackathon.title}</h1>
          <CompetitionForm hackathon />
          <p className="competition-privacy">
            THE WOC uses your contact details to follow up about this competition. <Link href="/privacy/">Privacy notice</Link>
          </p>
        </section>
      </div>
    </main>
  );
}

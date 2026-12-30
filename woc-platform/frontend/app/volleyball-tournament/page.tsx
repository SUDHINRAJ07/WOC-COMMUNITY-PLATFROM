import Link from 'next/link';
import { CalendarDays, Trophy, Users, Award } from 'lucide-react';
import { volleyball } from '@/lib/competition';
import { pageMetadata } from '@/lib/seo';
import '@/components/competition.css';

export const metadata = pageMetadata(
  volleyball.path,
  `${volleyball.title} – WOC`,
  'Inter-College Volleyball Tournament by THE WOC: Men’s and Women’s categories, knockout matches, league format, cash prizes, trophies and medals. Coming soon.',
  { keywords: ['WOC volleyball tournament', 'inter-college volleyball', 'THE WOC sports'] },
);

export default function VolleyballTournamentPage() {
  return (
    <main id="main" className="competition-page">
      <div className="competition-layout">
        <div className="competition-art">
          <img
            src={volleyball.poster}
            width={volleyball.width}
            height={volleyball.height}
            fetchPriority="high"
            alt="Inter-College Volleyball Tournament poster showing student teams competing in a campus stadium."
          />
        </div>
        <section className="competition-registration hackathon-details" aria-labelledby="volleyball-title">
          <p className="competition-date"><CalendarDays size={18} aria-hidden="true" /> {volleyball.date}</p>
          <h1 id="volleyball-title">{volleyball.title}</h1>
          <p>
            The ultimate clash of campus champions is coming soon to THE WOC Sports Championship. Registration dates and venue fixtures will be announced shortly.
          </p>

          <div className="competition-form" style={{ display: 'grid', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Users size={18} color="var(--red)" aria-hidden="true" />
              <span><strong>Categories:</strong> Men’s Category &amp; Women’s Category</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Trophy size={18} color="var(--red)" aria-hidden="true" />
              <span><strong>Tournament Format:</strong> League Format &amp; Knockout Matches</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Award size={18} color="var(--red)" aria-hidden="true" />
              <span><strong>Rewards:</strong> Exciting Cash Prizes, Trophies &amp; Medals</span>
            </div>
          </div>

          <div className="actions" style={{ marginTop: '24px' }}>
            <Link href="/contact/?kind=sports" className="competition-button">
              Enquire for Team Updates
            </Link>
            <Link href="/sports/" className="button outline">
              Explore WOC Sports
            </Link>
          </div>

          <p className="competition-privacy">
            Want to host or enter a college volleyball squad? Reach out via <Link href="/contact/?kind=sports">WOC Sports Enquiries</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}

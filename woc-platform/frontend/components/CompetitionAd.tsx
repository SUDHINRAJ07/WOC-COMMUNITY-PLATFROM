'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { featuredCompetitions } from '@/lib/competition';
import './competition.css';

// Keep the dismissal across client navigation. A full reload starts a new document.
let shownInDocument = false;

export default function CompetitionAd() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeAd, setActiveAd] = useState(0);
  const announcement = featuredCompetitions[activeAd];

  function dismissAnnouncement() {
    if (activeAd < featuredCompetitions.length - 1) {
      setActiveAd(activeAd + 1);
      return;
    }
    dialog.current?.close();
  }

  useEffect(() => {
    if (shownInDocument) return;

    const openingTimer = window.setTimeout(() => {
      const element = dialog.current;
      if (shownInDocument || !element || element.open || document.querySelector('[role="dialog"], dialog[open]')) return;
      element.showModal();
      shownInDocument = true;
    }, 650);
    return () => window.clearTimeout(openingTimer);
  }, []);

  return (
    <dialog ref={dialog} className="competition-ad" aria-label={announcement.title}
      onCancel={event => {
        event.preventDefault();
        dismissAnnouncement();
      }}>
      <button className="competition-ad-close" type="button" aria-label="Close competition announcement"
        onClick={dismissAnnouncement} autoFocus><X size={21} /></button>
      <div className="sr-only" aria-live="polite">{activeAd > 0 ? announcement.title : ''}</div>
      <div key={announcement.path} className={activeAd > 0 ? 'competition-ad-follow-up' : undefined}>
        <Link className="competition-ad-poster" href={announcement.path}
          onClick={() => dialog.current?.close()}>
          <img src={announcement.poster} width={1199} height={1312}
            alt={`Register for the ${announcement.title}. ${announcement.date}.`} />
        </Link>
        <Link className="competition-button" href={announcement.path}
          onClick={() => dialog.current?.close()}>{announcement.action}</Link>
      </div>
    </dialog>
  );
}

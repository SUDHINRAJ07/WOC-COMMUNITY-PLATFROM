'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { competitionPath, competitionPoster, competitionTitle } from '@/lib/competition';
import './competition.css';

const adDurationMs = 4000;
// Keep the dismissal across client navigation. A full reload starts a new document.
let shownInDocument = false;

export default function CompetitionAd() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (shownInDocument) return;

    let dismissTimer: number | undefined;
    const openingTimer = window.setTimeout(() => {
      const element = dialog.current;
      if (shownInDocument || !element || element.open || document.querySelector('[role="dialog"], dialog[open]')) return;
      element.showModal();
      shownInDocument = true;
      dismissTimer = window.setTimeout(() => element.close(), adDurationMs);
    }, 650);
    return () => {
      window.clearTimeout(openingTimer);
      window.clearTimeout(dismissTimer);
    };
  }, []);

  return (
    <dialog ref={dialog} className="competition-ad" aria-label={competitionTitle}>
      <button className="competition-ad-close" type="button" aria-label="Close competition announcement"
        onClick={() => dialog.current?.close()} autoFocus><X size={21} /></button>
      <img src={competitionPoster} width={1199} height={1312}
        alt="International Women's Day, March 2027. Inter-college group dance competition." />
      <Link className="competition-button" href={competitionPath}
        onClick={() => dialog.current?.close()}>Register now</Link>
    </dialog>
  );
}

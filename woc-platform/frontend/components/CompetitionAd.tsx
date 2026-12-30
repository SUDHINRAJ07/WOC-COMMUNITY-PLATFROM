'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { featuredCompetitions } from '@/lib/competition';
import { useReducedMotion } from '@/lib/useReducedMotion';
import './competition.css';

const adSwapIntervalMs = 5000;
// Keep the dismissal across client navigation. A full reload starts a new document.
let shownInDocument = false;

export default function CompetitionAd() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [activeAd, setActiveAd] = useState(0);
  const [hasSwapped, setHasSwapped] = useState(false);
  const [manualAdvance, setManualAdvance] = useState(false);
  const reduceMotion = useReducedMotion();
  const announcement = featuredCompetitions[activeAd];

  function dismissAnnouncement() {
    if (activeAd < featuredCompetitions.length - 1) {
      setHasSwapped(true);
      setManualAdvance(true);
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
      setOpen(true);
    }, 650);
    return () => window.clearTimeout(openingTimer);
  }, []);

  useEffect(() => {
    if (!open || reduceMotion || featuredCompetitions.length < 2) return;

    const swapTimer = window.setTimeout(() => {
      setHasSwapped(true);
      setManualAdvance(false);
      setActiveAd(index => (index + 1) % featuredCompetitions.length);
    }, adSwapIntervalMs);
    return () => window.clearTimeout(swapTimer);
  }, [open, activeAd, reduceMotion]);

  return (
    <dialog ref={dialog} className="competition-ad" aria-label={announcement.title}
      onClose={() => setOpen(false)}
      onCancel={event => {
        event.preventDefault();
        dismissAnnouncement();
      }}>
      <button className="competition-ad-close" type="button" aria-label="Close competition announcement"
        onClick={dismissAnnouncement} autoFocus><X size={21} /></button>
      <div className="sr-only" aria-live="polite">{manualAdvance ? announcement.title : ''}</div>
      <div key={announcement.path} className={hasSwapped ? 'competition-ad-follow-up' : undefined}>
        <Link className="competition-ad-poster" href={announcement.path}
          onClick={() => dialog.current?.close()}>
          <img src={announcement.poster} width={announcement.width ?? 1199} height={announcement.height ?? 1312}
            decoding="async" alt={`${announcement.title}. ${announcement.date}.`} />
        </Link>
        <Link className="competition-button" href={announcement.path}
          onClick={() => dialog.current?.close()}>{announcement.action}</Link>
      </div>
    </dialog>
  );
}

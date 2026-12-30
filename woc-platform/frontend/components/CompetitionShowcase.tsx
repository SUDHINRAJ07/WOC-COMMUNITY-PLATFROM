'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { featuredCompetitions } from '@/lib/competition';
import { useReducedMotion } from '@/lib/useReducedMotion';
import './competition.css';

const rotationInterval = 4000;

export default function CompetitionShowcase() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide(index => (index + 1) % featuredCompetitions.length);
    }, rotationInterval);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  return (
    <section className="competition-events-hero" aria-labelledby="competition-events-title">
      <div className="container">
        <Link href="/" className="breadcrumb">Home / Events</Link>
        <h1 id="competition-events-title" className="sr-only">Events</h1>
        <div className="competition-showcase-stage"
          onFocus={() => setPaused(true)} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
          }}>
          {featuredCompetitions.map((competition, index) => {
            const active = reduceMotion || activeSlide === index;
            return (
              <article key={competition.path} className="competition-showcase"
                data-active={active} inert={!active} aria-hidden={!active}>
                <img src={competition.poster} width={competition.width ?? 1199} height={competition.height ?? 1312}
                  alt="" fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" />
                <div className="competition-showcase-content">
                  <p>{competition.date}</p>
                  <h2>{competition.title}</h2>
                  <Link className="button" href={competition.path}>
                    {competition.action} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

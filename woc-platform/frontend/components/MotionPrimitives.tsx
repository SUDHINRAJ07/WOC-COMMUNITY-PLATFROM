'use client';

import React, { useEffect, useRef, useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Lenis from 'lenis';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  motion,
  animate,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
  MotionValue,
} from 'motion/react';
import {useReducedMotion} from '@/lib/useReducedMotion';

const DASHBOARD_PREFIXES = ['/dashboard', '/college', '/company', '/super-admin', '/admin'];

export function SmoothScroll() {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  useEffect(() => {
    const isDashboard = DASHBOARD_PREFIXES.some((p) => pathname?.startsWith(p));
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reduce || isDashboard || isCoarsePointer) return;

    const lenis = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.15,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [pathname, reduce]);

  return null;
}

export function ScrollProgressBar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const isDashboard = DASHBOARD_PREFIXES.some((p) => pathname?.startsWith(p));

  if (reduce || isDashboard) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="scroll-progress-bar"
      style={{ scaleX }}
    />
  );
}

export function KineticText({
  text,
  as = 'h2',
  className = '',
  immediate = false,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (reduce) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="kinetic-word"
          initial={{ opacity: 0, y: 26 }}
          animate={immediate ? { opacity: 1, y: 0 } : undefined}
          whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
          viewport={immediate ? undefined : { once: true, amount: 0.35 }}
          transition={{
            duration: 0.6,
            delay: Math.min(idx * 0.075, 0.5),
            ease: [0.34, 1.56, 0.64, 1],
          }}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </Tag>
  );
}

export function MagneticWrap({
  children,
  className = '',
  strength = 0.2,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const finePointer = useRef(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 20, mass: 0.5 });
  const y = useSpring(my, { stiffness: 260, damping: 20, mass: 0.5 });

  useEffect(() => {
    finePointer.current = !window.matchMedia('(pointer: coarse)').matches;
  }, []);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce || !ref.current || !finePointer.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    my.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduce ? { display: 'inline-block' } : { display: 'inline-block', x, y }}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

export function MaskReveal({
  children,
  className = '',
  variant = 'rounded',
}: {
  children: ReactNode;
  className?: string;
  variant?: 'rounded' | 'circle';
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  const startClip =
    variant === 'circle'
      ? 'circle(24% at 54% 48%)'
      : 'inset(12% 0% 0% 0% round 8px)';
  const endClip =
    variant === 'circle'
      ? 'circle(120% at 54% 48%)'
      : 'inset(0% 0% 0% 0% round 8px)';

  return (
    <motion.div
      className={className}
      initial={{ clipPath: startClip, opacity: variant === 'circle' ? 1 : 0.35, scale: variant === 'circle' ? 0.94 : 1 }}
      whileInView={{ clipPath: endClip, opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxHero({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [compact, setCompact] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);

  useEffect(() => {
    const check = () => setCompact(window.innerWidth <= 600);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const staticHero = reduce || compact;

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ y: staticHero ? 0 : y, scale: staticHero ? 1 : scale, willChange: staticHero ? undefined : 'transform', position: 'absolute', inset: 0, zIndex: -2 }}
    >
      {children}
    </motion.div>
  );
}

export function ScrollScrubLine({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 82%', 'end 42%'],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  return (
    <div ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <motion.div
        className={className}
        style={reduce ? { scaleX: 1 } : { scaleX }}
      />
    </div>
  );
}

export function AnimatedCounter({
  to,
  suffix = '',
  prefix = '',
}: {
  to: number;
  suffix?: string;
  prefix?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [val, setVal] = useState(reduce ? to : 0);

  useEffect(() => {
    if (reduce) {
      setVal(to);
      return;
    }
    if (!inView) return;
    const ctrl = animate(0, to, {
      duration: 1.75,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setVal(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [inView, to, reduce]);

  return (
    <span ref={ref} className="impact-counter">
      {prefix}
      {val}
      {suffix}
    </span>
  );
}

export function MotionCardHover({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div data-motion-section="card"
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, scale: 1.015 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxBox({
  children,
  className = '',
  offset = 36,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, width: '100%', height: '100%' }}>{children}</motion.div>
    </div>
  );
}

function useStickyRailProgress(
  trackRef: React.RefObject<HTMLElement | null>,
  stickyRef: React.RefObject<HTMLDivElement | null>,
  measureRef?: React.RefObject<HTMLElement | null>,
  onMeasure?: () => void
) {
  const { scrollY } = useScroll();
  const pinnedProgress = useMotionValue(0);

  useEffect(() => {
    const sync = () => {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!track || !sticky) return;
      const tRect = track.getBoundingClientRect();
      const sRect = sticky.getBoundingClientRect();
      const span = Math.max(1, tRect.height - sRect.height);
      const raw = (sRect.top - tRect.top) / span;
      pinnedProgress.set(Math.min(1, Math.max(0, raw)));
    };
    const update = () => {
      onMeasure?.();
      sync();
    };
    update();
    const unsub = scrollY.on('change', sync);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && stickyRef.current) ro.observe(stickyRef.current);
    if (ro && trackRef.current) ro.observe(trackRef.current);
    if (ro && measureRef?.current) ro.observe(measureRef.current);
    window.addEventListener('resize', update);
    return () => {
      unsub();
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [scrollY, pinnedProgress]);

  return pinnedProgress;
}

function useHorizontalRailFocusSync(
  trackRef: React.RefObject<HTMLElement | null>,
  stickyRef: React.RefObject<HTMLDivElement | null>,
  railRef: React.RefObject<HTMLDivElement | null>,
  pinnedProgress: MotionValue<number>,
  maxShift: number,
  cardSelector: string
) {
  const timerRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (event: React.FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const rail = railRef.current;
    if (!target || !track || !sticky || !rail) return;

    const card = (target.closest(cardSelector) as HTMLElement | null) || target;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }

    const syncScrollToCard = () => {
      const tRect = track.getBoundingClientRect();
      const sRect = sticky.getBoundingClientRect();
      const viewportW = document.documentElement.clientWidth;
      const span = Math.max(1, tRect.height - sRect.height);
      const scale = tRect.height / Math.max(1, track.offsetHeight);
      const pinTop = (parseFloat(getComputedStyle(sticky).top) || 0) * scale;

      const currentP = pinnedProgress.get();
      const currentShift = maxShift > 0 ? Math.min(1, Math.max(0, currentP / 0.94)) * maxShift : 0;
      const leftInRail = card.offsetLeft;
      const rightInRail = leftInRail + card.offsetWidth;
      const visibleLeft = leftInRail - currentShift;
      const visibleRight = rightInRail - currentShift;
      const margin = 32;
      const verticallyPinned = tRect.top <= pinTop + 4 && tRect.bottom >= sRect.height + pinTop - 4;

      if (verticallyPinned && visibleLeft >= margin && visibleRight <= viewportW - margin) {
        return;
      }

      const cardCenter = leftInRail + card.offsetWidth / 2;
      const targetShift = maxShift > 0 ? Math.min(maxShift, Math.max(0, cardCenter - viewportW / 2)) : 0;
      const targetP = maxShift > 0 ? Math.min(0.94, Math.max(0, (targetShift / maxShift) * 0.94)) : 0;
      const desiredTrackTop = pinTop - targetP * span;
      const deltaVisualY = tRect.top - desiredTrackTop;

      pinnedProgress.set(targetP);
      if (Math.abs(deltaVisualY) >= 2) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + deltaVisualY),
          behavior: 'instant',
        });
      }
    };

    syncScrollToCard();
    timerRef.current = window.setTimeout(syncScrollToCard, 0);
  };
}

function HorizontalRailDesktop({
  children,
  header,
  endCta,
}: {
  children: ReactNode;
  header: ReactNode;
  endCta?: ReactNode;
}) {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [maxShift, setMaxShift] = useState(0);

  const pinnedProgress = useStickyRailProgress(trackRef, stickyRef, railRef, () => {
    if (!railRef.current) return;
    setMaxShift(Math.max(0, railRef.current.scrollWidth - document.documentElement.clientWidth + 60));
  });
  const x = useTransform(pinnedProgress, [0, 0.94], [0, -maxShift]);
  const handleRailFocus = useHorizontalRailFocusSync(
    trackRef,
    stickyRef,
    railRef,
    pinnedProgress,
    maxShift,
    '.program-card, .horizontal-rail-end'
  );

  return (
    <section ref={trackRef} className="horizontal-rail-track">
      <div ref={stickyRef} className="horizontal-rail-sticky">
        <div className="container">{header}</div>
        <motion.div ref={railRef} className="horizontal-rail-row" style={{ x }} onFocusCapture={handleRailFocus}>
          {children}
          {endCta && <div className="horizontal-rail-end">{endCta}</div>}
        </motion.div>
      </div>
    </section>
  );
}

export function HorizontalScrollRail({
  children,
  header,
  endCta,
}: {
  children: ReactNode;
  header: ReactNode;
  endCta?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const check = () => setDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (reduce || !desktop) {
    return (
      <section className="section container">
        {header}
        <div className="three-grid">{children}</div>
        {endCta && <div style={{ marginTop: '28px' }}>{endCta}</div>}
      </section>
    );
  }

  return <HorizontalRailDesktop header={header} endCta={endCta}>{children}</HorizontalRailDesktop>;
}

export function PublicPageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export interface FeatureStackItem {
  slug: string;
  name: string;
  line: string;
  description: string;
  image: string;
}

function FeatureDeckCard({
  item,
  index,
  total,
  progress,
  stageW,
  stageH,
  isFocused,
  onFocusCard,
  onBlurCard,
}: {
  item: FeatureStackItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stageW: number;
  stageH: number;
  isFocused: boolean;
  onFocusCard: (index: number) => void;
  onBlurCard: (index: number) => void;
}) {
  const gap = 20;
  const cardW = Math.min(324, Math.max(230, Math.floor((stageW - gap * 3) / 4)));
  const cardH = Math.min(336, Math.max(200, Math.floor((stageH - gap) / 2)));
  const col = index % 4;
  const row = Math.floor(index / 4);
  const gridX = (col - 1.5) * (cardW + gap);
  const gridY = (row - 0.5) * (cardH + gap);
  const rx = Math.min(440, Math.max(240, stageW * 0.36));

  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const maxFrontScale = Math.min(1.68, Math.max(1.42, (stageH * 0.84) / Math.max(1, cardH)));
  const minBackScale = 0.66;

  const computePose = (p: number) => {
    const chainP = clamp01(p / 0.66);
    const u = chainP * (total - 1);
    const appear = index === 0 ? 1 : smooth(clamp01((u - (index - 0.78)) / 0.65));
    const theta = (index - u) * 0.72;
    const depth = Math.cos(theta);
    const chainScale = minBackScale + (maxFrontScale - minBackScale) * ((depth + 1) / 2);
    const chainX = lerp(rx * 0.82, Math.sin(theta) * rx, appear);
    const chainY = depth * 64 - 64 + (1 - appear) * -26;
    const chainRotateY = -Math.sin(theta) * 42;
    const chainRotateZ = Math.sin(theta) * 14;
    const chainRotateX = (1 - (depth + 1) / 2) * 18;

    const m = smooth(clamp01((p - 0.66) / 0.22));
    const arc = Math.sin(m * Math.PI);
    const morphRotateY = arc * ((index % 2 === 0 ? -1 : 1) * 32);
    const morphRotateX = arc * (index < 4 ? -14 : 14);

    return {
      x: lerp(chainX, gridX, m),
      y: lerp(chainY, gridY, m),
      scale: lerp(chainScale, 1, m),
      rotateY: lerp(chainRotateY, 0, m) + morphRotateY,
      rotateX: lerp(chainRotateX, 0, m) + morphRotateX,
      rotateZ: lerp(chainRotateZ, 0, m),
      opacity: lerp(appear, 1, m),
      zIndex: m > 0.65 ? 10 + index : Math.round(28 + depth * 22),
      depth,
      appear,
      m,
    };
  };

  const x = useTransform(progress, (p) => computePose(p).x);
  const y = useTransform(progress, (p) => computePose(p).y);
  const scale = useTransform(progress, (p) => computePose(p).scale);
  const rotateY = useTransform(progress, (p) => computePose(p).rotateY);
  const rotateX = useTransform(progress, (p) => computePose(p).rotateX);
  const rotateZ = useTransform(progress, (p) => computePose(p).rotateZ);
  const opacity = useTransform(progress, (p) => computePose(p).opacity);
  const zIndex = useTransform(progress, (p) => computePose(p).zIndex);
  const pointerEvents = useTransform(progress, (p) => {
    const pose = computePose(p);
    return pose.m > 0.6 || (pose.appear > 0.8 && pose.depth > 0.4) ? 'auto' : 'none';
  });

  return (
    <motion.div
      className={isFocused ? 'feature-morph-card is-focused' : 'feature-morph-card'}
      style={{
        width: cardW,
        height: cardH,
        marginLeft: -cardW / 2,
        marginTop: -cardH / 2,
        x,
        y,
        scale,
        rotateY,
        rotateX,
        rotateZ,
        opacity,
        zIndex,
        pointerEvents,
      }}
    >
      <Link
        href={`/${item.slug}/`}
        className="module-card"
        onFocus={() => onFocusCard(index)}
        onBlur={() => onBlurCard(index)}
      >
        <img className="module-photo" src={item.image} alt="" loading="lazy" decoding="async" />
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <span>Explore {item.name}</span>
      </Link>
    </motion.div>
  );
}

function FeatureStackDesktop({
  items,
  header,
}: {
  items: FeatureStackItem[];
  header: ReactNode;
  fullGrid: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const focusTimerRef = useRef<number>(0);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [stageSize, setStageSize] = useState({ w: 1320, h: 560 });

  const pinnedProgress = useStickyRailProgress(trackRef, stickyRef, stageRef, () => {
    if (!stageRef.current) return;
    setStageSize({
      w: stageRef.current.clientWidth || 1320,
      h: stageRef.current.clientHeight || 560,
    });
  });

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) window.clearTimeout(focusTimerRef.current);
    };
  }, []);

  const handleCardFocus = (index: number) => {
    setFocusedIndex(index);
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    if (!track || !sticky) return;

    if (focusTimerRef.current) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = 0;
    }

    const syncScrollToCard = () => {
      const tRect = track.getBoundingClientRect();
      const sRect = sticky.getBoundingClientRect();
      const stRect = stage?.getBoundingClientRect();
      const span = Math.max(1, tRect.height - sRect.height);
      const scale = tRect.height / Math.max(1, track.offsetHeight);
      const pinTop = (parseFloat(getComputedStyle(sticky).top) || 0) * scale;
      const currentProgress = pinnedProgress.get();

      // Keep the 2x4 grid in place once fanned out, only scrolling if off-screen.
      let targetP: number;
      if (currentProgress >= 0.82) {
        const visibleInView = stRect ? stRect.top >= pinTop - 30 && stRect.bottom <= window.innerHeight + 30 : true;
        if (visibleInView) return;
        targetP = 0.94;
      } else {
        targetP = (index / Math.max(1, items.length - 1)) * 0.66;
      }

      const desiredTrackTop = pinTop - targetP * span;
      const deltaVisualY = tRect.top - desiredTrackTop;
      pinnedProgress.set(targetP);
      if (Math.abs(deltaVisualY) >= 2) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + deltaVisualY),
          behavior: 'instant',
        });
      }
    };

    syncScrollToCard();
    focusTimerRef.current = window.setTimeout(syncScrollToCard, 0);
  };

  const handleCardBlur = (index: number) => {
    setFocusedIndex((prev) => (prev === index ? null : prev));
  };

  return (
    <section className="section pale feature-showcase-section">
      <div ref={trackRef} className="feature-stack-track">
        <div ref={stickyRef} className="feature-stack-sticky">
          <div className="container feature-wheel-inner">
            <div className="feature-wheel-header">{header}</div>
            <div ref={stageRef} className="feature-morph-stage">
              {items.map((item, idx) => (
                <FeatureDeckCard
                  key={item.slug}
                  item={item}
                  index={idx}
                  total={items.length}
                  progress={pinnedProgress}
                  stageW={stageSize.w}
                  stageH={stageSize.h}
                  isFocused={focusedIndex === idx}
                  onFocusCard={handleCardFocus}
                  onBlurCard={handleCardBlur}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeatureStackShowcase({
  items,
  header,
  fullGrid,
}: {
  items: FeatureStackItem[];
  header: ReactNode;
  fullGrid: ReactNode;
}) {
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const check = () => setDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (reduce || !desktop) {
    return (
      <section className="section pale">
        <div className="container">
          {header}
          {fullGrid}
        </div>
      </section>
    );
  }

  return <FeatureStackDesktop items={items} header={header} fullGrid={fullGrid} />;
}

export function HorizontalEventsStrip({ children }: { children: ReactNode }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const slide = (dir: -1 | 1) => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: dir * 385,
      behavior: 'smooth',
    });
  };

  return (
    <div className="events-strip-wrap">
      <div className="events-strip-controls">
        <button type="button" className="events-nav-btn" onClick={() => slide(-1)} aria-label="Scroll events left">
          <ChevronLeft size={18} />
        </button>
        <button type="button" className="events-nav-btn" onClick={() => slide(1)} aria-label="Scroll events right">
          <ChevronRight size={18} />
        </button>
      </div>
      <div ref={scrollerRef} className="events-hscroll" tabIndex={0} aria-label="Events horizontal list">
        {children}
      </div>
    </div>
  );
}

function EventsRailDesktop({
  children,
  header,
}: {
  children: ReactNode;
  header: ReactNode;
}) {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [maxShift, setMaxShift] = useState(0);

  const pinnedProgress = useStickyRailProgress(trackRef, stickyRef, railRef, () => {
    if (!railRef.current) return;
    setMaxShift(Math.max(0, railRef.current.scrollWidth - document.documentElement.clientWidth + 60));
  });

  const x = useTransform(pinnedProgress, [0, 0.94], [0, -maxShift]);
  const handleRailFocus = useHorizontalRailFocusSync(
    trackRef,
    stickyRef,
    railRef,
    pinnedProgress,
    maxShift,
    '.event-slide-card'
  );

  return (
    <section ref={trackRef} className="events-rail-track">
      <div ref={stickyRef} className="events-rail-sticky">
        <div className="container">{header}</div>
        <motion.div ref={railRef} className="events-rail-row" style={{ x }} onFocusCapture={handleRailFocus}>
          {children}
        </motion.div>
      </div>
    </section>
  );
}

export function EventsScrollRail({
  children,
  header,
}: {
  children: ReactNode;
  header: ReactNode;
}) {
  const reduce = useReducedMotion();
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const check = () => setDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (reduce || !desktop) {
    return (
      <section className="section container">
        {header}
        <div className="events-hscroll" tabIndex={0} aria-label="Events horizontal list">
          {children}
        </div>
      </section>
    );
  }

  return <EventsRailDesktop header={header}>{children}</EventsRailDesktop>;
}

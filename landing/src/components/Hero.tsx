import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import Button from './Button';
import BookDemoButton from './BookDemoButton';
import Navbar from './Navbar';
import HeroPattern, { type IntroCue } from './HeroPattern';
import { links } from '../config';
import { measureLines, waitForFont } from '../motion/splitLines';
import { LiquidShape, roundedRectPath } from '../motion/liquid';
import './Hero.css';

// Entrance: 'waiting' (hidden, measuring) -> 'playing' (one-shot sequence) -> 'done' (plain, static).
// The visual group (cards, shapes, pattern) has its own phase so on phones, where it sits below
// the fold, it plays when scrolled into view instead of animating off-screen.
type Phase = 'waiting' | 'playing' | 'done';
const TEXT_SEQUENCE_MS = 1700; // fallback (no typing): headline -> tags, incl. small buffer
const VISUAL_SEQUENCE_MS = 1900; // cards, shapes, avatars, pattern
const VISUAL_DEFERRED_SHIFT_MS = -300; // when played on scroll, start without the initial lead-in
const FONT_TIMEOUT_MS = 1500;
const HEADLINE = 'From question to insight in minutes.';
const HEADLINE_PARTS = [
  { text: 'From question to insight ', accent: false },
  { text: 'in minutes.', accent: true },
];

// Typewriter rhythm (≈1.7s in total): a short caret blink first, then ~34ms per character with a
// little deterministic variation, a pause between words and a beat before the final period.
const TYPE_START_MS = 200;
const TYPE_CHAR_MS = 34;
const TYPE_WORD_PAUSE_MS = 35;
const TYPE_PERIOD_PAUSE_MS = 60;
const TYPE_TAIL_MS = 1700; // after the last character: caret blinks out, description/CTAs/tags settle

interface TypedChar {
  ch: string;
  accent: boolean;
  t: number; // ms (from sequence start) when the character appears
  d: number; // ms until the next character (how long the caret sits after it)
}

function buildTyping(): { chars: TypedChar[]; end: number } {
  const chars: TypedChar[] = [];
  let t = TYPE_START_MS;
  let wordStart = true;
  let i = 0;
  for (const part of HEADLINE_PARTS) {
    for (const raw of part.text) {
      if (raw === '.') t += TYPE_PERIOD_PAUSE_MS;
      // Pre-capitalised exactly like the CSS `text-transform: capitalize` it replaces while typing
      chars.push({ ch: wordStart && raw !== ' ' ? raw.toUpperCase() : raw, accent: part.accent, t: Math.round(t), d: 0 });
      wordStart = raw === ' ';
      t += TYPE_CHAR_MS + ((((i * 37) % 7) - 3) * 6) + (raw === ' ' ? TYPE_WORD_PAUSE_MS : 0);
      i++;
    }
  }
  chars.forEach((c, k) => (c.d = k < chars.length - 1 ? chars[k + 1].t - c.t : 0));
  return { chars, end: chars[chars.length - 1].t };
}

const lineSignature = (el: HTMLElement) =>
  measureLines(el, '.hero__accent').map((line) => line.map((w) => w.text).join('').toLowerCase());

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The cinematic intro plays on every full page load / refresh (once per load: nothing restarts it
// afterwards). It needs the top of the page, so on intro loads the browser's scroll restoration
// is switched off (set at module load, i.e. before the browser would restore the old position).
// Arriving through a deep link (#section) and reduced motion keep normal browser behaviour and the
// static hero. A *refresh* always plays the intro, even when the URL kept a #hash from using the
// in-page nav (otherwise every F5/Ctrl+F5 after clicking a nav link would skip it).
const navigationType = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
const deepLinked = !!window.location.hash && navigationType !== 'reload';
const introWanted = !prefersReducedMotion() && !deepLinked;
if (introWanted && 'scrollRestoration' in history) history.scrollRestoration = 'manual';
type Mode = 'intro' | 'static';
const decideMode = (): Mode => (introWanted && window.scrollY <= 40 ? 'intro' : 'static');

const experienceTags = [
  { label: 'Expert-Built Methodology' },
  { label: 'Worldwide Online Panel' },
  { label: 'DIY AI Research', active: true },
  { label: 'Real time insights' },
  { label: 'Affordable & Easy to Use' },
];

function Arrow({ className }: { className: string }) {
  return (
    <span className={`hero-arrow ${className}`} aria-hidden>
      <img src="/assets/arrow.svg" alt="" width={46.24} height={23.93} />
    </span>
  );
}

// The connected peach shape behind the AI and Panel cards (desktop), exactly as in union-card.svg
const UNION_D =
  'M243.75 203.805C243.75 208.672 245.388 213.397 248.401 217.219L278.181 254.997C282.29 260.208 288.56 263.25 295.197 263.25H446.333C458.299 263.25 468 272.951 468 284.917V485.333C468 497.299 458.299 507 446.333 507H245.917C233.951 507 224.25 497.299 224.25 485.333V314.067C224.25 309.2 222.612 304.475 219.599 300.653L181.247 252.003C177.139 246.791 170.868 243.75 164.232 243.75H21.6667C9.7005 243.75 0 234.049 0 222.083V21.6667C0 9.7005 9.7005 0 21.6667 0H222.083C234.049 0 243.75 9.7005 243.75 21.6667V203.805Z';
const CARD_RADIUS = 24; // matches the stacked cards' CSS border-radius
const WIDE = '(min-width: 900px)'; // connected shape (wide) vs. stacked cards

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Stacked-card (phone) background: an SVG twin of the card's rounded rectangle that breathes. */
function LiquidCardBg({ breathe, still }: { breathe: boolean; still: boolean }) {
  const pathRef = useRef<SVGPathElement>(null);
  const shape = useRef<LiquidShape | null>(null);

  // Measure the card and draw its exact rounded rectangle before the first paint; only then hand
  // the background over from CSS to the SVG (no flash, identical appearance).
  useLayoutEffect(() => {
    const path = pathRef.current!;
    const card = path.closest('.collage__card') as HTMLElement;
    const draw = () => {
      const { width, height } = card.getBoundingClientRect();
      if (!width || !height) return;
      const d = roundedRectPath(width, height, CARD_RADIUS);
      if (shape.current) shape.current.setBase(d);
      else path.setAttribute('d', d);
    };
    if (!still) shape.current = new LiquidShape(path, roundedRectPath(1, 1, 0));
    draw();
    card.classList.add('has-liquid-bg');
    const ro = new ResizeObserver(draw);
    ro.observe(card);
    return () => {
      ro.disconnect();
      shape.current?.destroy();
      shape.current = null;
      card.classList.remove('has-liquid-bg');
    };
  }, [still]);

  useEffect(() => shape.current?.setActive(breathe), [breathe]);

  return (
    <svg className="collage__card-bg" aria-hidden>
      <path ref={pathRef} fill="var(--color-card-peach)" />
    </svg>
  );
}

export default function Hero() {
  const [reduced] = useState(prefersReducedMotion);
  // 'intro': every full page load -> geometric intro, then the hero entrance it cues.
  // 'static': reduced motion / deep link -> the complete hero immediately.
  // Decided once at mount: re-renders, scrolling away and back never restart it.
  const [mode] = useState<Mode>(decideMode);
  const intro = mode === 'intro';
  const [phase, setPhase] = useState<Phase>(intro ? 'waiting' : 'done');
  const [visualPhase, setVisualPhase] = useState<Phase>(intro ? 'waiting' : 'done');
  const [visualDeferred, setVisualDeferred] = useState(false);
  const [typing, setTyping] = useState<ReturnType<typeof buildTyping> | null>(null);
  const [prepared, setPrepared] = useState(false); // headline measured & typing (or fallback) ready
  const [textCued, setTextCued] = useState(false); // intro says: start the headline now
  const [cardsCued, setCardsCued] = useState(false); // intro says: start the cards now
  const [offscreen, setOffscreen] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const collageRef = useRef<HTMLDivElement>(null);
  const plainLayout = useRef<{ lines: string[]; height: number } | null>(null);

  // The geometric intro conducts the entrance: cards start during its travel, the headline
  // just before it lands.
  const onIntroCue = useCallback((cue: IntroCue) => {
    if (cue === 'cards') setCardsCued(true);
    if (cue === 'reveal') setTextCued(true);
  }, []);

  // 1. While hidden (during the intro): wait for the headline font, record the plain headline's
  //    line breaks, then render it as per-character spans (still hidden) for the typewriter.
  useEffect(() => {
    if (phase !== 'waiting') return;
    let cancelled = false;
    waitForFont('Poppins', '600', FONT_TIMEOUT_MS).then((ready) => {
      if (cancelled) return;
      const el = titleRef.current;
      if (ready && el) {
        plainLayout.current = { lines: lineSignature(el), height: el.getBoundingClientRect().height };
        setTyping(buildTyping());
      } else {
        setPrepared(true); // font late: reveal the headline as one block instead
      }
    });
    return () => {
      cancelled = true;
    };
  }, [phase]);

  // 2. Before anything is shown, confirm the per-character headline wraps onto exactly the same
  //    lines at the same height as the plain one (no reflow). Otherwise use the plain fallback.
  useLayoutEffect(() => {
    if (phase !== 'waiting' || !typing || prepared || !titleRef.current) return;
    const el = titleRef.current;
    const plain = plainLayout.current;
    const same =
      !!plain &&
      Math.abs(el.getBoundingClientRect().height - plain.height) < 0.5 &&
      lineSignature(el).join('|') === plain.lines.join('|');
    if (!same) setTyping(null);
    setPrepared(true);
  }, [phase, typing, prepared]);

  // Start the text sequence once it's prepared AND the intro has cued it
  useLayoutEffect(() => {
    if (phase === 'waiting' && prepared && textCued) setPhase('playing');
  }, [phase, prepared, textCued]);

  // 3. Typing + cursor + the elements that follow have finished -> restore the plain headline
  //    (identical render) so it stays crisp and later resizes reflow freely.
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setTimeout(
      () => {
        setPhase('done');
        setTyping(null);
      },
      typing ? typing.end + TYPE_TAIL_MS : TEXT_SEQUENCE_MS,
    );
    return () => window.clearTimeout(id);
  }, [phase, typing]);

  // Visual group: once cued by the intro, play if on screen, otherwise when it scrolls into view
  // (phones: the cards sit below the fold; keeps watching after the text sequence has finished).
  useEffect(() => {
    if (!cardsCued || visualPhase !== 'waiting' || !collageRef.current) return;
    const el = collageRef.current;
    if (el.getBoundingClientRect().top < window.innerHeight) {
      setVisualPhase('playing');
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setVisualDeferred(true);
        setVisualPhase('playing');
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cardsCued, visualPhase]);

  useEffect(() => {
    if (visualPhase !== 'playing') return;
    const duration = VISUAL_SEQUENCE_MS + (visualDeferred ? VISUAL_DEFERRED_SHIFT_MS : 0);
    const id = window.setTimeout(() => setVisualPhase('done'), duration);
    return () => window.clearTimeout(id);
  }, [visualPhase, visualDeferred]);

  // ---- Liquid peach surfaces (after the entrance; paused off-screen; off for reduced motion) ----
  const wide = useMedia(WIDE);
  const liquidOn = !reduced && visualPhase === 'done' && !offscreen;
  const unionSvgRef = useRef<SVGSVGElement>(null);
  const unionPathRef = useRef<SVGPathElement>(null);
  const unionShape = useRef<LiquidShape | null>(null);
  const liquidOnRef = useRef(liquidOn);
  liquidOnRef.current = liquidOn;

  // 1080–1439px: the whole two-column composition is scaled as one (CSS `zoom` on .hero__inner)
  // so it keeps the 1440 design's proportions: --hero-zoom = available width / 1440, ≥ 0.75.
  // Measured on the Hero itself (not zoomed, scrollbar excluded); before paint, so nothing jumps.
  useLayoutEffect(() => {
    const hero = sectionRef.current;
    if (!hero) return;
    const mq = window.matchMedia('(min-width: 1080px) and (max-width: 1439.98px)');
    const fit = () => {
      if (!mq.matches) return hero.style.removeProperty('--hero-zoom');
      const zoom = Math.min(1, Math.max(0.75, hero.clientWidth / 1440));
      hero.style.setProperty('--hero-zoom', zoom.toFixed(4));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(hero);
    mq.addEventListener('change', fit);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', fit);
    };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const svg = unionSvgRef.current!;
    const path = unionPathRef.current!;
    const collage = collageRef.current!;
    const shape = new LiquidShape(path, UNION_D);
    unionShape.current = shape;
    // Hit area = the original outline (stable while the surface moves)
    const hitArea = new Path2D(UNION_D);
    const hitCtx = document.createElement('canvas').getContext('2d')!;
    const onMove = (e: PointerEvent) => {
      // Mouse/pen only: touch devices get the idle breathing only (no tracking, no scroll impact)
      if (e.pointerType === 'touch' || !liquidOnRef.current || !window.matchMedia(WIDE).matches) return;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
      shape.setPointer(hitCtx.isPointInPath(hitArea, p.x, p.y) ? { x: p.x, y: p.y } : null);
    };
    const onLeave = () => shape.setPointer(null);
    collage.addEventListener('pointermove', onMove, { passive: true });
    collage.addEventListener('pointerleave', onLeave);
    return () => {
      collage.removeEventListener('pointermove', onMove);
      collage.removeEventListener('pointerleave', onLeave);
      shape.destroy();
      unionShape.current = null;
      path.setAttribute('d', UNION_D); // back to the untouched original
    };
  }, [reduced]);

  useEffect(() => {
    unionShape.current?.setActive(liquidOn && wide);
    if (!liquidOn) unionShape.current?.setPointer(null);
  }, [liquidOn, wide]);

  // Idle animations (starburst spin, sparkle float) pause while the hero is off-screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const classes = [
    'hero',
    !intro && 'hero--static',
    `is-${phase}`,
    `visual-${visualPhase}`,
    offscreen && 'is-offscreen',
  ]
    .filter(Boolean)
    .join(' ');
  const style = {
    '--visual-shift': `${visualDeferred ? VISUAL_DEFERRED_SHIFT_MS : 0}ms`,
    // The description, CTAs and tags are timed from the moment the last character is typed
    ...(typing && { '--type-end': `${typing.end}ms`, '--type-start': `${TYPE_START_MS}ms` }),
  } as CSSProperties;

  return (
    <section className={classes} id="top" ref={sectionRef} style={style}>
      <HeroPattern intro={intro} reduced={reduced} onCue={onIntroCue} />
      <Navbar />

      <div className="hero__inner">
        <div className="hero__content">
          <h1
            className={`hero__title${typing ? ' is-typing' : ''}`}
            ref={titleRef}
            aria-label={typing ? HEADLINE : undefined}
          >
            {typing ? (
              // One span per character in a single text layer; untyped characters are only invisible,
              // so the headline's layout never changes while it types.
              <span aria-hidden>
                {typing.chars.map((c, k) => (
                  <span
                    key={k}
                    className={[
                      'hero-type__ch',
                      c.accent && 'hero__accent',
                      k === 0 && 'is-first',
                      k === typing.chars.length - 1 && 'is-last',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={{ '--t': c.t, '--d': c.d } as CSSProperties}
                  >
                    {c.ch}
                  </span>
                ))}
              </span>
            ) : (
              <>
                From question to insight <span className="hero__accent">in minutes.</span>
              </>
            )}
          </h1>
          <p className="hero__text">
            Professional market research, made simple and accessible. Nursyte combines AI-powered tools,
            expert-built methodologies, and access to millions of respondents worldwide to help you get reliable
            answers, faster and at a fraction of the traditional cost.
          </p>
          <div className="hero__actions">
            <Button variant="dark" href={links.signup}>
              Get Started
            </Button>
            <BookDemoButton variant="primary">
              Book a Demo
            </BookDemoButton>
          </div>

          <h2 className="hero__subtitle" id="experience">The Nursyte Experience</h2>
          <ul className="hero__tags">
            {experienceTags.map((tag) => (
              <li key={tag.label} className={`hero__tag ${tag.active ? 'hero__tag--active' : ''}`}>
                {tag.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="collage" ref={collageRef}>
          <svg
            className="collage__union"
            ref={unionSvgRef}
            width={468}
            height={507}
            viewBox="0 0 468 507"
            fill="none"
            overflow="visible"
            aria-hidden
          >
            <path ref={unionPathRef} d={UNION_D} fill="#FFE6D2" />
          </svg>

          <article className="collage__card collage__card--ai">
            <LiquidCardBg breathe={liquidOn && !wide} still={reduced} />
            <span className="collage__sparkle" aria-hidden>
              <img src="/assets/sparkle.png" alt="" width={47} height={47} />
            </span>
            <Arrow className="collage__ai-arrow" />
            <h3>AI-Powered Research Intelligence</h3>
            <p>
              Accelerate questionnaire design and data analysis with AI guided by proven research methodologies,
              while staying in control at every step.
            </p>
          </article>

          <article className="collage__card collage__card--panel">
            <LiquidCardBg breathe={liquidOn && !wide} still={reduced} />
            <span className="collage__starburst" aria-hidden>
              <img src="/assets/starburst.svg" alt="" width={67.17} height={67.17} />
            </span>
            <h3>Millions of Panel Respondents</h3>
            <p>
              Reach the right people worldwide through a vast network of verified respondents, with fast and easy
              access to your target audience.
            </p>
          </article>

          <article className="collage__expert">
            <div className="collage__photo">
              <img src="/assets/hero-woman-envato.webp" alt="Smiling researcher holding a laptop" width={1024} height={1824} />
            </div>
            <div className="collage__dark">
              <Arrow className="collage__dark-arrow" />
              <h3>
                <span>Built</span> by Research Experts
              </h3>
              <p>
                Designed by industry veterans to ensure that speed and automation never compromise the
                methodological rigor required for strategic decisions.
              </p>
            </div>
          </article>

          <article className="collage__audience">
            <div className="collage__avatars">
              <img className="collage__avatar collage__avatar--1" src="/assets/avatar-1.webp" alt="" width={62.2} height={62.2} />
              <img className="collage__avatar collage__avatar--2" src="/assets/avatar-2.webp" alt="" width={62.2} height={62.2} />
              <img className="collage__avatar collage__avatar--3" src="/assets/avatar-3.webp" alt="" width={62.2} height={62.2} />
              <a className="collage__play" href={links.bookDemo} aria-label="Watch the demo">
                <img src="/assets/play-circle.svg" alt="" width={62.1972} height={62.1972} />
                <span className="collage__play-icon">
                  <img src="/assets/play-triangle.svg" alt="" width={30.8855} height={27.9437} />
                </span>
              </a>
            </div>
            <h3>Built for Anyone Who Needs Better Answers</h3>
            <p>
              From entrepreneurs to experienced researchers, Nursyte makes professional research simple and
              affordable, with expert guidance at every step.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

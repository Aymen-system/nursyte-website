import { useId, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Button from './Button';
import { links } from '../config';
import { BLOB_SHAPES, BlobWobble, blobPath, closestLength, journeyPath } from '../motion/journey';
import { useReveal } from '../motion/reveal';
import './HowItWorks.css';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    number: '01',
    title: 'Simple Question',
    text: 'Start with the business decision you need to make.',
    icon: '/assets/step-1.svg',
    tone: 'orange',
    color: '#ff6812',
  },
  {
    number: '02',
    title: 'Structured Study',
    text: 'AI generates a rigorous, unbiased questionnaire.',
    icon: '/assets/step-2.svg',
    tone: 'magenta',
    color: '#d50f79',
  },
  {
    number: '03',
    title: 'Reach Your Audience',
    text: 'Instantly deploy to millions of verified global panelists.',
    icon: '/assets/step-3.svg',
    tone: 'purple',
    color: '#956cd6',
  },
  {
    number: '04',
    title: 'Actionable Insight',
    text: 'Automated analysis surfaces the answers you need.',
    icon: '/assets/step-4.svg',
    tone: 'ink',
    color: '#131313',
  },
];

// Connected-journey choreography (seconds, from the moment the steps enter the viewport)
const STEP_STAGGER = 0.14; // phase 1: the four steps rise in, one after the other
const DRAW_START = 0.6; // phase 2: the dashed path draws from step 01 to step 04
const DRAW_DURATION = 2.6;
const VERTICAL = '(max-width: 767px)'; // phones: vertical timeline

// Inverse of GSAP's "sine.inOut": the time fraction at which the path reaches a length fraction
const sineInOutInverse = (p: number) => Math.acos(1 - 2 * p) / Math.PI;

export default function HowItWorks() {
  const uid = useId().replace(/:/g, '');
  const headerRef = useRef<HTMLElement>(null);
  const journeyRef = useRef<HTMLDivElement>(null);
  const pathSvgRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const maskLineRef = useRef<SVGPathElement>(null);
  const particleRef = useRef<SVGGElement>(null);

  // Supporting elements only (the header and the journey have their own sequence above): the team
  // photo is uncovered, the orange curve draws across it, the CTA rises when it comes into view.
  const sectionRef = useReveal<HTMLElement>((scene, root) => {
    scene(root.querySelector('.how__media-wrap'), 'top 82%')
      .uncover(root.querySelector('.how__media'), 0, { inner: root.querySelector('.how__media img') })
      .uncover(root.querySelector('.how__curve'), 0.3, { from: 'left', duration: 1.4 });
    scene(root.querySelector('.how__cta'), 'top 92%').rise(root.querySelector('.how__button'), 0.1, { y: 20 });
  });

  useLayoutEffect(() => {
    const journey = journeyRef.current;
    const header = headerRef.current;
    const svg = pathSvgRef.current;
    const line = lineRef.current;
    const maskLine = maskLineRef.current;
    const particle = particleRef.current;
    if (!journey || !header || !svg || !line || !maskLine || !particle) return;

    const q = <T extends Element>(sel: string) => Array.from(journey.querySelectorAll<T>(sel));
    const anchors = q<HTMLElement>('.step__anchor');
    const firstIcon = journey.querySelector<HTMLElement>('.step__icon')!;
    const trail = Array.from(particle.querySelectorAll<SVGCircleElement>('.how__particle-trail'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Path geometry (follows the real step positions; recomputed on resize) ----
    let total = 1;
    let fractions = [0, 1 / 3, 2 / 3, 1];
    const draw = { p: reduced ? 1 : 0 };
    let drawn = reduced; // once the sequence has finished, the plain dashed path stays

    const place = () => {
      const l = total * draw.p;
      maskLine.style.strokeDashoffset = String(total * (1 - draw.p));
      const head = line.getPointAtLength(l);
      particle.setAttribute('transform', `translate(${head.x.toFixed(1)} ${head.y.toFixed(1)})`);
      trail.forEach((dot, k) => {
        const p = line.getPointAtLength(Math.max(0, l - (k + 1) * 7));
        dot.setAttribute('cx', (p.x - head.x).toFixed(1));
        dot.setAttribute('cy', (p.y - head.y).toFixed(1));
      });
    };

    const layout = () => {
      const box = journey.getBoundingClientRect();
      if (!box.width) return;
      svg.setAttribute('viewBox', `0 0 ${box.width.toFixed(1)} ${box.height.toFixed(1)}`);
      const centers = anchors.map((a) => {
        const r = a.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      const d = journeyPath(centers, window.matchMedia(VERTICAL).matches, firstIcon.offsetWidth);
      line.setAttribute('d', d);
      maskLine.setAttribute('d', d);
      total = line.getTotalLength() || 1;
      fractions = centers.map((c) => closestLength(line, total, c) / total);
      maskLine.style.strokeDasharray = `${total} ${total + 2}`;
      if (!drawn) place();
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(journey);

    // ---- Hover: organic blob movement (mouse/pen only; the text never moves) ----
    const wobbles = q<SVGPathElement>('.step__blob path').map((p, i) => new BlobWobble(p, BLOB_SHAPES[i]));
    const items = q<HTMLLIElement>('.step');
    const onEnter = (i: number) => (e: PointerEvent) => e.pointerType !== 'touch' && wobbles[i].setHover(true);
    const onLeave = (i: number) => () => wobbles[i].setHover(false);
    const handlers = items.map((li, i) => {
      const h = { enter: onEnter(i), leave: onLeave(i) };
      if (!reduced) {
        li.addEventListener('pointerenter', h.enter);
        li.addEventListener('pointerleave', h.leave);
      }
      return h;
    });

    let ctx: gsap.Context | null = null;
    if (!reduced) {
      ctx = gsap.context(() => {
        const headerItems = Array.from(header.children);
        const blobs = q<SVGSVGElement>('.step__blob');
        const icons = q<HTMLElement>('.step__icon');
        const glows = q<HTMLElement>('.step__glow');
        const badges = q<HTMLElement>('.step__number');
        const decos = q<HTMLElement>('.step__deco');
        const copy = items.flatMap((li) => Array.from(li.querySelectorAll<HTMLElement>('.step__title, .step__text')));

        // Hidden states, applied before the first paint (nothing flashes, nothing shifts)
        gsap.set(headerItems, { autoAlpha: 0, y: 18 });
        gsap.set(blobs, { autoAlpha: 0, scale: 0.82 });
        gsap.set(icons, { autoAlpha: 0, y: 22 });
        gsap.set(copy, { autoAlpha: 0, y: 16 });
        gsap.set(badges, { autoAlpha: 0, scale: 0.3, rotation: -25, y: 6 });
        gsap.set(decos, { scale: 0, rotation: -60 });
        gsap.set(glows, { autoAlpha: 0 });
        gsap.set(particle, { autoAlpha: 0 });
        line.setAttribute('mask', `url(#${uid}-reveal)`);

        // Heading + subtitle
        gsap.timeline({ scrollTrigger: { trigger: header, start: 'top 85%', once: true } }).to(headerItems, {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });

        const vertical = window.matchMedia(VERTICAL).matches;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: journey, start: vertical ? 'top 70%' : 'top 78%', once: true },
          onComplete: () => {
            // Final state = the static design: plain dashed path, no inline styles left behind
            drawn = true;
            line.removeAttribute('mask');
            gsap.set([...blobs, ...icons, ...badges, ...decos, ...copy], { clearProps: 'transform,opacity,visibility' });
          },
        });

        // Phase 1: entrance
        tl.to(blobs, { autoAlpha: 1, scale: 1, duration: 0.9, stagger: STEP_STAGGER, ease: 'power3.out' }, 0);
        tl.to(icons, { autoAlpha: 1, y: 0, duration: 0.7, stagger: STEP_STAGGER, ease: 'power3.out' }, 0.05);
        tl.to(copy, { autoAlpha: 1, y: 0, duration: 0.7, stagger: STEP_STAGGER / 2, ease: 'power3.out' }, 0.12);

        // Phase 2 + 4: the path draws itself and the particle travels with its tip
        tl.to(draw, { p: 1, duration: DRAW_DURATION, ease: 'sine.inOut', onUpdate: place }, DRAW_START);
        tl.to(particle, { autoAlpha: 1, duration: 0.3 }, DRAW_START);
        tl.to(particle, { autoAlpha: 0, duration: 0.35 }, DRAW_START + DRAW_DURATION - 0.3);

        // Phase 3: each step activates when the path reaches it
        fractions.forEach((f, i) => {
          const t = DRAW_START + DRAW_DURATION * sineInOutInverse(Math.min(1, Math.max(0, f)));
          tl.to(icons[i], { scale: 1.12, duration: 0.22, ease: 'power2.out' }, t);
          tl.to(icons[i], { scale: 1, duration: 0.6, ease: 'power3.out' }, t + 0.22);
          tl.fromTo(glows[i], { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1.1, duration: 0.3, ease: 'power2.out' }, t);
          tl.to(glows[i], { autoAlpha: 0, scale: 1.3, duration: 0.9, ease: 'power2.inOut' }, t + 0.3);
          tl.to(badges[i], { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.6, ease: 'back.out(2)' }, t + 0.05);
          tl.to(decos[i], { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.2)' }, t + 0.12);
          tl.to(svg, { '--particle': steps[i].color, duration: 0.4, ease: 'none' }, t); // it takes each step's colour
        });
      }, journey);
    }

    return () => {
      ro.disconnect();
      ctx?.revert(); // kills the timelines and their ScrollTriggers, restores the original styles
      line.removeAttribute('mask');
      wobbles.forEach((w) => w.destroy());
      items.forEach((li, i) => {
        li.removeEventListener('pointerenter', handlers[i].enter);
        li.removeEventListener('pointerleave', handlers[i].leave);
      });
    };
  }, [uid]);

  return (
    <section className="how" id="how-it-works" ref={sectionRef}>
      <header className="how__header" ref={headerRef}>
        <p className="how__eyebrow">How It Works</p>
        <h2 className="section-heading">Research at the Speed of Decision-Making</h2>
        <p className="section-lead how__lead">
          Nursyte transforms market research from a slow, heavy process into a streamlined, intelligent experience.
        </p>
      </header>

      <div className="how__media-wrap">
        <img className="how__curve" src="/assets/curve-line.svg" alt="" width={1525.55} height={110.679} aria-hidden />
        <div className="how__media">
          <img
            src="/assets/how-team.webp"
            alt="Two colleagues reviewing research dashboards and charts on two screens in a bright office overlooking a city"
            width={2172}
            height={724}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="how__journey" ref={journeyRef}>
        <svg className="how__path" ref={pathSvgRef} aria-hidden focusable="false">
          <defs>
            <mask id={`${uid}-reveal`} maskUnits="userSpaceOnUse">
              <path ref={maskLineRef} fill="none" stroke="#fff" strokeWidth={14} />
            </mask>
            <radialGradient id={`${uid}-halo`}>
              <stop offset="0" className="how__halo-stop" stopOpacity={0.5} />
              <stop offset="1" className="how__halo-stop" stopOpacity={0} />
            </radialGradient>
          </defs>
          <path ref={lineRef} className="how__path-line" />
          <g ref={particleRef} className="how__particle" opacity={0}>
            <circle r={18} fill={`url(#${uid}-halo)`} />
            <circle className="how__particle-trail" r={4.5} opacity={0.45} />
            <circle className="how__particle-trail" r={3.5} opacity={0.3} />
            <circle className="how__particle-trail" r={2.5} opacity={0.15} />
            <circle className="how__particle-dot" r={7} />
            <path d="M-2.6 -3.4 L3.4 -0.4 L0.6 0.4 L-0.2 3.4 Z" fill="#fff" />
          </g>
        </svg>

        <ol className="how__steps">
          {steps.map((step, i) => (
            <li key={step.number} className={`step step--${step.tone}`} style={{ '--step': i } as CSSProperties}>
              <div className="step__visual">
                <svg className="step__blob" viewBox="-130 -115 260 230" aria-hidden focusable="false">
                  <defs>
                    <radialGradient id={`${uid}-blob-${i}`} cx="50%" cy="45%" r="60%">
                      <stop offset="0.4" className="step__blob-stop" stopOpacity={0.95} />
                      <stop offset="1" className="step__blob-stop" stopOpacity={0.72} />
                    </radialGradient>
                    {/* just enough softness to keep the edge gentle; the silhouette stays defined */}
                    <filter id={`${uid}-soft-${i}`} x="-10%" y="-10%" width="120%" height="120%">
                      <feGaussianBlur stdDeviation="1.4" />
                    </filter>
                  </defs>
                  <path d={blobPath(BLOB_SHAPES[i])} fill={`url(#${uid}-blob-${i})`} filter={`url(#${uid}-soft-${i})`} />
                </svg>
                <span className="step__deco" aria-hidden />
                <span className="step__glow" aria-hidden />
                <span className="step__icon">
                  <img src={step.icon} alt="" width={22.742} height={22.742} />
                </span>
                <span className="step__number">{step.number}</span>
                <span className="step__anchor" aria-hidden />
              </div>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="how__cta">
        <Button variant="primary" href={links.signup} className="how__button">
          Get Started
        </Button>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReveal } from '../motion/reveal';
import './UseCases.css';

const useCases = [
  {
    number: '01',
    audience: 'Business Leaders',
    title: 'Make Smarter Business Decisions.',
    text: 'Understand your customers, explore new opportunities, and make confident decisions backed by reliable research.',
    tags: ['Market Opportunities', 'Customer Insights', 'Strategic planning', 'Decision support'],
    tone: 'magenta',
    icon: { src: '/assets/usecase-icon-1.svg', width: 50.9866, height: 49.5299 },
  },
  {
    number: '02',
    audience: 'Marketing & Innovation',
    title: 'Understand What Drives Your Audience.',
    text: 'Validate concepts, messages, and campaigns with real audience feedback before investing time and resources.',
    tags: ['Campaign Testing', 'Message testing', 'Customer Preferences', 'Brand tracking'],
    tone: 'orange',
    icon: { src: '/assets/usecase-icon-2.svg', width: 41.1057, height: 41.1001 },
  },
  {
    number: '03',
    audience: 'Researchers & Insights Teams',
    title: 'Less Manual Work. More Insights.',
    text: 'Speed up survey creation and analysis with AI-powered tools built on proven research methods.',
    tags: ['Research Methodology', 'Survey Design', 'Data Analysis', 'Insights Reporting'],
    tone: 'purple',
    icon: { src: '/assets/usecase-icon-3.svg', width: 56.8495, height: 55.3407 },
  },
  {
    number: '04',
    audience: 'Startups & Founders',
    title: 'Validate before you build.',
    text: 'Understand your target users, test demand, refine positioning, and collect research-backed evidence before investing in product or go-to-market decisions.',
    tags: ['Investor-ready evidence', 'Audience discovery', 'Pricing exploration', 'Idea validation'],
    tone: 'lavender',
    icon: { src: '/assets/usecase-icon-4.svg', width: 49.0221, height: 49.0221 },
  },
];

const Arrow = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden focusable="false">
    <path
      d={dir === 'next' ? 'M4 10h12M11 5l5 5-5 5' : 'M16 10H4M9 5l-5 5 5 5'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function UseCases() {
  // Editorial header, then the audience cards rise one after the other (restrained, readable).
  const ref = useReveal<HTMLElement>((scene, root) => {
    scene(root.querySelector('.usecases__header'))
      .rise(root.querySelector('.usecases__eyebrow'), 0, { y: 12 })
      .lines(root.querySelector('.usecases__title'), 0.08)
      .rise(root.querySelectorAll('.usecases__arrow'), 0.3, { y: 12, stagger: 0.06 });
    scene(root.querySelector('.usecases__track'), 'top 82%').block(root.querySelectorAll('.usecase'), 0, { stagger: 0.12 });
  });

  // Carousel: native horizontal scrolling with snap (touch swipe, trackpad, keyboard) + arrows
  const trackRef = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  const updateEnds = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const start = t.scrollLeft <= 1;
    const end = t.scrollLeft >= t.scrollWidth - t.clientWidth - 1;
    setEnds((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    const t = trackRef.current;
    if (!t) return;
    updateEnds();
    t.addEventListener('scroll', updateEnds, { passive: true });
    const ro = new ResizeObserver(updateEnds);
    ro.observe(t);
    return () => {
      t.removeEventListener('scroll', updateEnds);
      ro.disconnect();
    };
  }, [updateEnds]);

  // One card per click (card width + gap); snapping keeps every stop aligned
  const go = (dir: 1 | -1) => {
    const t = trackRef.current;
    const card = t?.querySelector<HTMLElement>('.usecase');
    if (!t || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(t).columnGap || '0');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section className="usecases" id="resources" ref={ref}>
      <div className="usecases__inner">
        <header className="usecases__header">
          <div className="usecases__heading">
            <p className="usecases__eyebrow">One platform, multiple research needs</p>
            <h2 className="usecases__title">Research Built Around Your Decisions.</h2>
          </div>
          <div className="usecases__nav">
            <button
              type="button"
              className="usecases__arrow"
              aria-label="Previous audience"
              aria-controls="usecases-track"
              disabled={ends.start}
              onClick={() => go(-1)}
            >
              <Arrow dir="prev" />
            </button>
            <button
              type="button"
              className="usecases__arrow"
              aria-label="Next audience"
              aria-controls="usecases-track"
              disabled={ends.end}
              onClick={() => go(1)}
            >
              <Arrow dir="next" />
            </button>
          </div>
        </header>

        <ul className="usecases__track" id="usecases-track" ref={trackRef} tabIndex={0} aria-label="Audiences">
          {useCases.map((u, i) => (
            <li key={u.number} className={`usecase usecase--${u.tone}`}>
              <div className="usecase__head">
                <div>
                  <p className="usecase__number">{u.number}</p>
                  <p className="usecase__audience">{u.audience}</p>
                </div>
                <img
                  className={`usecase__icon usecase__icon--${i + 1}`}
                  src={u.icon.src}
                  alt=""
                  width={u.icon.width}
                  height={u.icon.height}
                  aria-hidden
                />
              </div>
              <h3 className="usecase__title">{u.title}</h3>
              <p className="usecase__text">{u.text}</p>
              <ul className="usecase__tags">
                {u.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

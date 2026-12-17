import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { useReveal } from '../motion/reveal';
import './Workflow.css';

/* "Why Nursyte": four benefits (approved copy) + one interactive demonstration panel.
   Each benefit shows its own illustrative product demonstration. */

const benefits = [
  {
    number: '01',
    title: 'Built by Research Experts',
    text: 'Proven research methods are built into the platform, helping you create studies with confidence.',
  },
  {
    number: '02',
    title: 'AI That Works With You',
    text: 'Get intelligent assistance when you need it, while keeping control of your research.',
  },
  {
    number: '03',
    title: 'Research Within Reach',
    text: 'Access professional research tools without the complexity and high costs of traditional approaches.',
  },
  {
    number: '04',
    title: 'Answers You Can Act On',
    text: 'Turn research findings into clear insights that support your next decision.',
  },
];

const TRANSITION_OUT = 0.18; // s: the previous demonstration fades away
const TRANSITION_IN_DELAY = 0.12; // the next one starts while the previous is leaving
// Total ≈ 0.12 + 0.28 + stagger (≤ 0.12) ≈ 0.5s

const Check = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden focusable="false">
    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function DemoHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="why-demo__head" data-anim>
      <p className="why-demo__kicker">{kicker}</p>
      <p className="why-demo__title">{title}</p>
    </div>
  );
}

/* 01 — Research methodology checklist */
function ChecklistDemo() {
  const items = [
    { label: 'Research objective clearly defined', done: true },
    { label: 'Neutral, unbiased question wording', done: true },
    { label: 'Balanced answer scales', done: true },
    { label: 'Logical question flow', done: true },
    { label: 'Screening criteria for the right respondents', done: false },
  ];
  return (
    <>
      <DemoHead kicker="Study setup" title="Methodology checklist" />
      <div className="checklist__progress" data-anim>
        <span>4 of 5 checks complete</span>
        <span className="meter" aria-hidden>
          <span className="meter__fill" data-grow style={{ '--v': 0.8 } as CSSProperties} />
        </span>
      </div>
      <ul className="checklist">
        {items.map((item) => (
          <li key={item.label} className={item.done ? 'is-done' : 'is-pending'} data-anim>
            <span className="checklist__box">{item.done && <Check />}</span>
            <span className="checklist__label">{item.label}</span>
            <span className="checklist__state">{item.done ? 'Done' : 'In review'}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/* 02 — A research question turned into suggested research dimensions */
function DimensionsDemo() {
  const dimensions = ['Price perception', 'Product satisfaction', 'Brand awareness', 'Customer service', 'Switching triggers'];
  return (
    <>
      <DemoHead kicker="AI assistant" title="From question to research dimensions" />
      <div className="question" data-anim>
        <span className="question__label">Your research question</span>
        <span className="question__text">Why are customers choosing competitors over us?</span>
      </div>
      <div className="suggest" data-anim>
        <span className="suggest__icon" aria-hidden>
          <img src="/assets/step-1.svg" alt="" width={16} height={16} />
        </span>
        Suggested research dimensions
      </div>
      <ul className="dimensions">
        {dimensions.map((d) => (
          <li key={d} data-anim>
            <Check />
            {d}
          </li>
        ))}
        <li className="dimensions__add" data-anim>
          + Add your own
        </li>
      </ul>
      <p className="why-demo__note" data-anim>
        You choose which suggestions to keep.
      </p>
    </>
  );
}

/* 03 — Simplified audience targeting */
function TargetingDemo() {
  return (
    <>
      <DemoHead kicker="Audience" title="Who do you want to reach?" />
      <dl className="targeting">
        <div className="targeting__row" data-anim>
          <dt>Location</dt>
          <dd>
            <span className="select">
              United States
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden focusable="false">
                <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
          </dd>
        </div>
        <div className="targeting__row" data-anim>
          <dt>Age</dt>
          <dd>
            <span className="range" aria-hidden>
              <span className="range__fill" data-grow />
              <span className="range__thumb range__thumb--from" />
              <span className="range__thumb range__thumb--to" />
            </span>
            <span className="range__value">25–54</span>
          </dd>
        </div>
        <div className="targeting__row" data-anim>
          <dt>Gender</dt>
          <dd>
            <span className="segmented">
              <span className="is-on">All</span>
              <span>Women</span>
              <span>Men</span>
            </span>
          </dd>
        </div>
        <div className="targeting__row" data-anim>
          <dt>Interests</dt>
          <dd className="targeting__chips">
            <span className="chip">Fitness</span>
            <span className="chip">Healthy eating</span>
            <span className="chip chip--add">+ Add</span>
          </dd>
        </div>
      </dl>
      <div className="targeting__footer" data-anim>
        <span>
          <span className="targeting__muted">Sample size</span>
          <strong>500 respondents</strong>
        </span>
        <span className="fake-btn">Launch study</span>
      </div>
    </>
  );
}

/* 04 — Research results visualisation (illustrative data) */
function ResultsDemo() {
  const results = [
    { label: 'Concept A', value: 46, lead: true },
    { label: 'Concept B', value: 32 },
    { label: 'Concept C', value: 22 },
  ];
  return (
    <>
      <DemoHead kicker="Results" title="Which concept do you prefer?" />
      <ul className="bars">
        {results.map((r) => (
          <li key={r.label} className={r.lead ? 'is-lead' : undefined} data-anim>
            <span className="bars__label">{r.label}</span>
            <span className="bars__track" aria-hidden>
              <span className="bars__fill" data-grow style={{ '--v': r.value / 100 } as CSSProperties} />
            </span>
            <span className="bars__value">{r.value}%</span>
          </li>
        ))}
      </ul>
      <div className="insight" data-anim>
        <span className="insight__kicker">Key insight</span>
        <p>Concept A leads, especially among 25–34 year olds.</p>
      </div>
      <p className="why-demo__note" data-anim>
        Illustrative data
      </p>
    </>
  );
}

const demos: { label: string; render: () => ReactNode }[] = [
  { label: 'Research methodology checklist', render: () => <ChecklistDemo /> },
  { label: 'A research question turned into suggested research dimensions', render: () => <DimensionsDemo /> },
  { label: 'Simplified audience targeting', render: () => <TargetingDemo /> },
  { label: 'Research results with illustrative data', render: () => <ResultsDemo /> },
];

export default function Workflow() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const demoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const previous = useRef(0);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // Section entrance only: header, then the navigation items and the panel as a whole. It never
  // touches the demonstrations themselves (their own transitions animate .why-demo elements).
  const sectionRef = useReveal<HTMLElement>((scene, root) => {
    scene(root.querySelector('.workflow__header'))
      .rise(root.querySelector('.workflow__eyebrow'), 0, { y: 12 })
      .lines(root.querySelector('.workflow__title'), 0.08)
      .rise(root.querySelector('.workflow__text'), 0.35);
    scene(root.querySelector('.why'), 'top 78%')
      .rise(root.querySelectorAll('.why__tab, .why__active-text'), 0, { y: 16, stagger: 0.07 })
      .block(root.querySelector('.why__panel'), 0.12, { y: 36, duration: 0.95 });
  });

  // Transition between demonstrations (~500ms). The resting state is pure CSS (.is-active).
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = active;
    if (from === active) return;
    tl.current?.progress(1).kill(); // a quick second click finishes the running transition first
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const out = demoRefs.current[from];
    const next = demoRefs.current[active];
    if (!out || !next) return;
    const items = next.querySelectorAll('[data-anim]');
    const grows = next.querySelectorAll('[data-grow]');

    const t = gsap.timeline({
      onComplete: () => gsap.set([out, next, ...items, ...grows], { clearProps: 'all' }),
    });
    t.fromTo(out, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -6, duration: TRANSITION_OUT, ease: 'power2.in' }, 0);
    t.fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' }, TRANSITION_IN_DELAY);
    t.fromTo(
      items,
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power3.out', stagger: { amount: 0.12 } },
      TRANSITION_IN_DELAY,
    );
    if (grows.length) {
      t.fromTo(grows, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out', stagger: 0.03 }, TRANSITION_IN_DELAY + 0.04);
    }
    tl.current = t;
  }, [active]);

  useLayoutEffect(() => () => void tl.current?.kill(), []);

  // Tabs pattern: arrows move between benefits (and select them), Home / End jump to the ends
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = benefits.length - 1;
    const map: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    setActive(map[e.key]);
    tabsRef.current[map[e.key]]?.focus();
  };

  return (
    <section className="workflow" id="workflow" ref={sectionRef}>
      <div className="workflow__inner">
        <header className="workflow__header">
          <div>
            <p className="workflow__eyebrow">Why Nursyte</p>
            <h2 className="workflow__title">Professional Research. Without the Complexity.</h2>
          </div>
          <p className="workflow__text">
            Nursyte brings together research expertise, AI-powered tools, and access to global audiences in one
            easy-to-use platform. Get the guidance you need, stay in control, and make confident decisions without the
            traditional barriers of market research.
          </p>
        </header>

        <div className="why">
          <div className="why__nav" role="tablist" aria-label="Why Nursyte" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {benefits.map((b, i) => (
              <button
                key={b.number}
                ref={(el) => (tabsRef.current[i] = el)}
                type="button"
                role="tab"
                id={`why-tab-${i}`}
                aria-selected={active === i}
                aria-controls="why-panel"
                tabIndex={active === i ? 0 : -1}
                className={`why__tab${active === i ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
              >
                <span className="why__number" aria-hidden>
                  {b.number}
                </span>
                <span className="why__copy">
                  <span className="why__title">{b.title}</span>
                  <span className="why__text">{b.text}</span>
                </span>
              </button>
            ))}
          </div>

          {/* Phones: the active benefit's description, under the compact navigation */}
          <p className="why__active-text" aria-hidden>
            {benefits[active].text}
          </p>

          <div className="why__panel" role="tabpanel" id="why-panel" aria-labelledby={`why-tab-${active}`} tabIndex={0}>
            {demos.map((d, i) => (
              <div
                key={d.label}
                ref={(el) => (demoRefs.current[i] = el)}
                className={`why-demo why-demo--${i + 1}${active === i ? ' is-active' : ''}`}
                aria-hidden={active !== i}
                aria-label={active === i ? `Illustration: ${d.label}` : undefined}
                role={active === i ? 'group' : undefined}
                {...(active !== i ? { inert: '' } : {})}
              >
                {d.render()}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

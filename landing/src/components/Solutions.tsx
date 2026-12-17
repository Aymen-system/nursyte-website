import { useLayoutEffect, useRef } from 'react';
import Button from './Button';
import BookDemoButton from './BookDemoButton';
import { links } from '../config';
import { useReveal } from '../motion/reveal';
import './Solutions.css';

const objectives = [
  { label: 'Understand Your Audience', dot: '/assets/dot-pink.svg' },
  { label: 'Test a New Idea', dot: '/assets/dot-orange.svg' },
  { label: 'Measure Satisfaction', dot: '/assets/dot-pink-2.svg' },
  { label: 'Track Your Brand', dot: '/assets/dot-orange.svg' },
];

export default function Solutions() {
  // One sequence: the editorial column leads (eyebrow → heading lines → text → buttons) while the
  // interface answers from the right: pattern uncovered, objective card rises with its options,
  // and the AI insight card lands last, overlapping it as in the design.
  const ref = useReveal<HTMLElement>((scene, root) => {
    scene(root.querySelector('.solutions__inner'), 'top 75%')
      .rise(root.querySelector('.solutions__eyebrow'), 0, { y: 12 })
      .lines(root.querySelector('.solutions__title'), 0.08)
      .rise(root.querySelector('.solutions__text'), 0.4)
      .rise(root.querySelectorAll('.solutions__actions .btn'), 0.55)
      .uncover(root.querySelector('.solutions__pattern'), 0.1, { from: 'left', duration: 1.3 })
      .block(root.querySelector('.objective-card'), 0.3)
      .rise(root.querySelectorAll('.objective-card__list li'), 0.5, { y: 12, stagger: 0.07 })
      .block(root.querySelector('.synthesis-card'), 0.75, { y: 28 });
  });

  // 1280–1439px: scale the interface cards to the room between their design anchor (x 709) and
  // the design's 78px right margin (653px wide at full size), never below 0.8. Before paint.
  const innerRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const mq = window.matchMedia('(min-width: 1280px) and (max-width: 1439.98px)');
    const fit = () => {
      if (!mq.matches) return inner.style.removeProperty('--solutions-scale');
      const scale = Math.min(1, Math.max(0.8, (inner.clientWidth - 709 - 78) / 653));
      inner.style.setProperty('--solutions-scale', scale.toFixed(4));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(inner);
    mq.addEventListener('change', fit);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', fit);
    };
  }, []);

  return (
    <section className="solutions" id="solution" ref={ref}>
      <div className="solutions__inner" ref={innerRef}>
        <div className="solutions__content">
          <p className="solutions__eyebrow">Research solutions for every decision-maker</p>
          <h2 className="solutions__title">The Right Research for Every Question.</h2>
          <p className="solutions__text">
            From testing a new idea to understanding your audience, Nursyte makes professional research simple, fast,
            and affordable, with AI guidance every step of the way.
          </p>
          <div className="solutions__actions">
            <Button variant="dark" href={links.signup}>
              Get Started
            </Button>
            <BookDemoButton variant="primary">
              Book a Demo
            </BookDemoButton>
          </div>
        </div>

        <div className="solutions__visual">
          <img
            className="solutions__pattern"
            src="/assets/solutions-pattern.svg"
            alt=""
            width={563.605}
            height={379.009}
            aria-hidden
          />

          <article className="objective-card">
            <p className="objective-card__eyebrow">Research objective</p>
            <h3 className="objective-card__title">What Do You Want to Discover?</h3>
            <ul className="objective-card__list">
              {objectives.map((o) => (
                <li key={o.label}>
                  <img src={o.dot} alt="" width={19.7327} height={19.7327} />
                  {o.label}
                </li>
              ))}
            </ul>
          </article>

          <article className="synthesis-card">
            <p className="synthesis-card__eyebrow">AI-Powered Insights.</p>
            <h3 className="synthesis-card__title">From Answers to Better Decisions.</h3>
            <p className="synthesis-card__text">
              Turn research results into clear, actionable insights with AI-powered analysis and expert-built methodology.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

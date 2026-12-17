import Button from './Button';
import BookDemoButton from './BookDemoButton';
import FeatureWheel, { type FeatureItem } from './FeatureWheel';
import { links } from '../config';
import { useReveal } from '../motion/reveal';
import './Features.css';

// Icons follow the design's three-icon cycle; each card has its own brand colour (pink, lavender,
// peach, deep purple, orange, dark), so no two neighbours on the wheel look alike, even across the loop.
const tones = {
  pink: { tone: 'pink', icon: { src: '/assets/feature-icon-1.svg', width: 56.4344, height: 56.4266, variant: 1 } },
  lavender: { tone: 'lavender', icon: { src: '/assets/feature-icon-2.svg', width: 81.282, height: 81.282, variant: 2 } },
  peach: { tone: 'peach', icon: { src: '/assets/feature-icon-3.svg', width: 67.3899, height: 68.924, variant: 3 } },
} as const;

const features: FeatureItem[] = [
  {
    title: 'Create Your Survey with AI',
    text: 'Go from a business question to a fully structured, ready-to-launch study in minutes.',
    ...tones.pink,
  },
  {
    title: 'Research Made Affordable',
    text: 'SaaS pricing combined with direct panel access reduces cost per study by up to 70%.',
    ...tones.lavender,
  },
  {
    title: 'Expert Guidance, Built In',
    text: 'AI trained on real research logic, connected to millions of verified global respondents.',
    ...tones.peach,
  },
  {
    title: 'Reach the Right People',
    text: 'Instant access to millions of verified respondents, targeted to the exact audience you need.',
    ...tones.pink,
    tone: 'plum',
  },
  {
    title: 'Get Answers, Faster',
    text: 'Real-time results and automated analysis turn responses into actionable insights in minutes.',
    ...tones.lavender,
    tone: 'orange',
  },
  {
    title: 'Stay in Control',
    text: 'Run every study yourself, with full control over questions, audience, timing, and budget.',
    ...tones.peach,
    tone: 'ink',
  },
];

export default function Features() {
  // Heading + lead, then the photo is uncovered while its organic backdrop settles; the buttons
  // follow. The feature wheel itself is untouched (it has its own motion).
  const ref = useReveal<HTMLElement>((scene, root) => {
    scene(root.querySelector('.features__header'))
      .lines(root.querySelector('.features__title'), 0)
      .rise(root.querySelector('.features__lead'), 0.18);
    scene(root.querySelector('.features__body'), 'top 75%')
      // The photo and its organic backdrop move as one composited group (their CSS masks are never
      // animated themselves), so the wheel next to them stays perfectly fluid.
      .block(root.querySelector('.features__media'), 0, { y: 28, duration: 1 })
      .rise(root.querySelectorAll('.features__actions .btn'), 0.45);
  });

  return (
    <section className="features" id="platform" ref={ref}>
      <header className="features__header">
        <h2 className="features__title">
          Feature <span>highlights</span>
        </h2>
        <p className="features__lead">
          Nursyte transforms market research from a slow, heavy process into a streamlined, intelligent experience.
        </p>
      </header>

      <div className="features__body">
        <div className="features__media">
          <div className="features__backdrop" aria-hidden />
          <div className="features__photo">
            <img
              src="/assets/feature-sky.webp"
              alt="A woman working on a laptop showing research charts, seated on clouds at sunset, surrounded by flowing ribbons"
              width={1122}
              height={1402}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div className="features__column">
          <div className="features__ghosts" aria-hidden>
            <span className="features__ghost features__ghost--pink" />
            <span className="features__ghost features__ghost--lavender" />
            <span className="features__ghost features__ghost--peach" />
          </div>

          <FeatureWheel items={features} />

          <div className="features__actions">
            <Button variant="dark" href={links.signup}>
              Get Started
            </Button>
            <BookDemoButton variant="primary">
              Book a Demo
            </BookDemoButton>
          </div>
        </div>
      </div>
    </section>
  );
}

import Button from './Button';
import BookDemoButton from './BookDemoButton';
import { links } from '../config';
import { useReveal } from '../motion/reveal';
import './CtaBanner.css';

export default function CtaBanner() {
  // Closing moment: the colour glows bloom slowly, the headline rises line by line, then the
  // sentence and the two buttons follow in a short, measured sequence.
  const ref = useReveal<HTMLElement>((scene, root) => {
    scene(root, 'top 70%')
      .fade(root.querySelectorAll('.cta__glow'), 0, { scale: 0.85, duration: 1.8 })
      .lines(root.querySelector('.cta__title'), 0.15)
      .rise(root.querySelector('.cta__text'), 0.5)
      .rise(root.querySelectorAll('.cta__actions .btn'), 0.68, { y: 20, stagger: 0.1 });
  });

  return (
    <section className="cta" id="get-started" ref={ref}>
      <div className="cta__glow cta__glow--orange" aria-hidden />
      <div className="cta__glow cta__glow--magenta" aria-hidden />
      <div className="cta__glow cta__glow--purple" aria-hidden />

      <div className="cta__content">
        <h2 className="cta__title">Your Next Big Decision Starts With a Question.</h2>
        <p className="cta__text">
          Turn your questions into reliable insights with AI-powered research that's simple, fast, and accessible to
          everyone.
        </p>
        <div className="cta__actions">
          <Button variant="primary" href={links.signup} className="cta__primary">
            Get Started
            <img src="/assets/arrow-right.svg" alt="" width={20} height={20} />
          </Button>
          <BookDemoButton variant="outline-light" className="cta__secondary">
            Schedule Demo
          </BookDemoButton>
        </div>
      </div>
    </section>
  );
}

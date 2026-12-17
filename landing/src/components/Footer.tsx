import { useState, type FormEvent } from 'react';
import { links, socialLinks as socials } from '../config';
import { useReveal } from '../motion/reveal';
import './Footer.css';

const columns = [
  { title: 'Platform', href: '#platform' },
  { title: 'Solutions', href: '#solution' },
  { title: 'Resources', href: '#resources' },
  { title: 'Pricing', href: '#get-started' },
];

const legal = [
  { label: 'Terms of Service', href: links.terms },
  { label: 'Privacy Policy', href: links.privacy },
  { label: 'Cookie Policy', href: links.cookies },
];

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false);

  // Subtle: the footer's groups simply rise in once, top row first.
  const ref = useReveal<HTMLElement>((scene, root) => {
    scene(root, 'top 88%')
      .rise(root.querySelectorAll('.footer__brand, .footer__col'), 0, { y: 14, duration: 0.6, stagger: 0.06 })
      .rise(root.querySelector('.newsletter'), 0.25, { y: 14, duration: 0.6 })
      .rise(root.querySelector('.footer__bottom'), 0.4, { y: 8, duration: 0.6 });
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: connect to the newsletter provider.
    setSubscribed(true);
  };

  return (
    <footer className="footer" ref={ref}>
      <div className="footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <img src="/assets/logo.png" alt="Nursyte" width={140} height={36} loading="lazy" />
            <p>AI-powered market research platform for instant insights.</p>
            <ul className="footer__socials">
              {socials.map((s) => {
                const pending = s.href === '#';
                return (
                  <li key={s.label}>
                    {pending ? (
                      // No URL yet: same button, navigation disabled.
                      <a href="#" aria-label={`Nursyte on ${s.label} (coming soon)`} aria-disabled="true" onClick={(e) => e.preventDefault()}>
                        <img src={s.icon} alt="" width={20} height={20} />
                      </a>
                    ) : (
                      <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Nursyte on ${s.label} (opens in a new tab)`}>
                        <img src={s.icon} alt="" width={20} height={20} />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="footer__col">
              <h4>
                <a href={col.href}>{col.title}</a>
              </h4>
            </div>
          ))}
        </div>

        <div className="newsletter">
          <h3>Subscribe to Our Newsletter</h3>
          <p>Get the latest insights, tips, and updates delivered to your inbox.</p>
          {subscribed ? (
            <p className="newsletter__thanks" role="status">
              Thanks for subscribing!
            </p>
          ) : (
            <form className="newsletter__form" onSubmit={onSubmit}>
              <label htmlFor="newsletter-email" className="visually-hidden">
                Email address
              </label>
              <input id="newsletter-email" type="email" required placeholder="Enter your email" />
              <button type="submit" className="btn btn--primary">
                Subscribe
              </button>
            </form>
          )}
        </div>

        <div className="footer__bottom">
          <p>© 2026 Nursyte. All rights reserved.</p>
          <ul>
            {legal.map((item) => (
              <li key={item.label}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

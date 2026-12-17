import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from './Button';
import BookDemoButton from './BookDemoButton';
import { links, navItems } from '../config';
import './Navbar.css';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  // Sticky bar: the bar is fixed; a spacer of exactly its height keeps the page layout unchanged.
  // --nav-h also feeds `scroll-padding-top`, so anchor targets land below the bar.
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const sync = () => document.documentElement.style.setProperty('--nav-h', `${bar.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Scrolled state as soon as the page leaves the very top (no scroll handler: the spacer is
  // fully visible only at the top).
  useEffect(() => {
    const spacer = spacerRef.current;
    if (!spacer) return;
    const io = new IntersectionObserver(([e]) => setScrolled(e.intersectionRatio < 1), { threshold: [1] });
    io.observe(spacer);
    return () => io.disconnect();
  }, []);
  const close = () => setOpen(false);
  // From the mobile menu: the menu closes, so focus moves to the menu button first; the demo
  // modal then returns focus there (not to a link that is now hidden).
  const closeForDemo = () => {
    if (open) toggleRef.current?.focus();
    close();
  };

  return (
    <>
    <div className={`nav-bar${scrolled ? ' is-scrolled' : ''}`} ref={barRef}>
    <header className={`nav ${open ? 'nav--open' : ''}`}>
      <a href="#top" className="nav__logo" aria-label="Nursyte home">
        <img src="/assets/logo.png" alt="Nursyte" width={183} height={48} />
      </a>

      <button
        ref={toggleRef}
        className="nav__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="nav-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
        <span />
      </button>

      <div className="nav__menu" id="nav-menu">
        <nav aria-label="Main">
          <ul className="nav__links">
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={close}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav__actions">
          <Button variant="dark" href={links.signup}>
            Get Started
          </Button>
          <BookDemoButton variant="primary" onClick={closeForDemo}>
            Book a Demo
          </BookDemoButton>
          <div className="btn btn--soft nav__auth">
            <a href={links.signup}>Sign Up</a>
            <span aria-hidden>&nbsp;-&nbsp;</span>
            <a href={links.login}>Login</a>
          </div>
        </div>
      </div>
    </header>
    </div>
    <div className="nav-spacer" ref={spacerRef} aria-hidden />
    </>
  );
}

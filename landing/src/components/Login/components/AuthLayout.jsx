import { useEffect, useRef, useState } from 'react';
import AuthVisualPanel from './AuthVisualPanel.jsx';
import defaultLogo from '../assets/nursyte-logo.png';
import '../styles/auth.css';

/**
 * Shared split-screen shell for /login, /forgot-password, /reset-password.
 * `screenKey` changes → current content fades out (300ms) and the new one fades in.
 * Mount the layout once around a router outlet (keyed by path) to get cross-route transitions;
 * if each route mounts its own layout, the entrance animation still plays.
 */
export default function AuthLayout({ children, screenKey, homeHref = '/', logoSrc = defaultLogo, onSignUp, legal = {} }) {
  const [shown, setShown] = useState({ key: screenKey, node: children });
  const [leaving, setLeaving] = useState(false);
  const t = useRef(null);

  useEffect(() => {
    if (screenKey === shown.key) { setShown({ key: screenKey, node: children }); return; }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { setShown({ key: screenKey, node: children }); return; }
    setLeaving(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => { setLeaving(false); setShown({ key: screenKey, node: children }); }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenKey, children]);
  useEffect(() => () => clearTimeout(t.current), []);

  return (
    <div className="nsl-su">
      <section className="nsl-su-left">
        <header className="nsl-su-top">
          <a href={homeHref} aria-label="Nursyte home"><img src={logoSrc} alt="Nursyte" /></a>
          {onSignUp && <p>New to Nursyte? <a href="#" onClick={(e) => { e.preventDefault(); onSignUp(); }}>Create an account</a></p>}
        </header>
        <main className="nsl-su-main">
          <div className="nsl-su-box">
            <div key={shown.key} className={`nsl-scr nsl-on${leaving ? ' nsl-out' : ''}`}>{shown.node}</div>
          </div>
        </main>
        <footer className="nsl-su-foot">
          <span>© {new Date().getFullYear()} Nursyte</span>
          <a href={legal.privacy || '/privacy'}>Privacy</a><a href={legal.terms || '/terms'}>Terms</a><a href={legal.help || '/help'}>Help</a>
        </footer>
      </section>
      <AuthVisualPanel />
    </div>
  );
}

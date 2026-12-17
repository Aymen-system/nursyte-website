import { useEffect, useRef, useState } from 'react';
import SignUpForm from './SignUpForm.jsx';
import VerifyEmail from './VerifyEmail.jsx';
import SignUpSuccess from './SignUpSuccess.jsx';
import SignUpArt from './SignUpArt.jsx';
import { unconfiguredAuth } from './authAdapter.js';
import defaultLogo from './assets/nursyte-logo.png';
import './SignUp.css';

const FADE_MS = 300;
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Nursyte Sign Up page.
 *
 * Props
 *  auth            AuthAdapter (see authAdapter.js). REQUIRED in production; default always fails.
 *  onLogin         () => void   "Log in" links. e.g. () => navigate('/login')
 *  onDashboard     (user) => void   "Go to my dashboard". e.g. () => navigate('/app')
 *  homeHref        string  logo link (default '/')
 *  logoSrc         string  override logo
 *  legal           { terms, privacy, help }  hrefs
 *  initialStep     'form' | 'verify' | 'success'  (for Storybook / deep-linking from a verify email)
 *  initialEmail    string  used with initialStep='verify'
 */
export default function SignUpPage({
  auth = unconfiguredAuth,
  onLogin = () => {},
  onDashboard = () => {},
  homeHref = '/',
  logoSrc = defaultLogo,
  legal = { terms: '/terms', privacy: '/privacy', help: '/help' },
  initialStep = 'form',
  initialEmail = '',
}) {
  const [step, setStep] = useState(initialStep);
  const [leaving, setLeaving] = useState(false);
  const [account, setAccount] = useState({ name: '', email: initialEmail, user: null });
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const goTo = (next) => {
    if (reduced()) { setStep(next); return; }
    setLeaving(true);
    timer.current = setTimeout(() => { setLeaving(false); setStep(next); }, FADE_MS);
  };

  const onRegistered = ({ status, user, name, email }) => {
    setAccount({ name, email, user });
    goTo(status === 'active' ? 'success' : 'verify');
  };

  const firstName = account.name.split(/\s+/)[0] || '';

  return (
    <div className="nsu-su">
      <section className="nsu-su-left">
        <header className="nsu-su-top">
          <a href={homeHref} aria-label="Nursyte home"><img src={logoSrc} alt="Nursyte" /></a>
          {step === 'form' && (
            <p>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); onLogin(); }}>Log in</a></p>
          )}
        </header>

        <main className="nsu-su-main">
          <div className="nsu-su-box">
            <div className={`nsu-su-pane${leaving ? ' nsu-out' : ''}`}>
              {step === 'form' && (
                <SignUpForm
                  auth={auth}
                  legal={legal}
                  onLogin={onLogin}
                  initialValues={account.email ? { name: account.name, email: account.email } : undefined}
                  onRegistered={onRegistered}
                  onGoogleSuccess={({ user } = {}) => { setAccount((a) => ({ ...a, name: user?.name || '', user })); goTo('success'); }}
                />
              )}
              {step === 'verify' && (
                <VerifyEmail auth={auth} email={account.email} onVerified={() => goTo('success')} onChangeEmail={() => goTo('form')} />
              )}
              {step === 'success' && (
                <SignUpSuccess firstName={firstName} onContinue={() => onDashboard(account.user)} />
              )}
            </div>
          </div>
        </main>

        <footer className="nsu-su-foot">
          <span>© {new Date().getFullYear()} Nursyte</span>
          <a href={legal.privacy}>Privacy</a><a href={legal.terms}>Terms</a><a href={legal.help}>Help</a>
        </footer>
      </section>
      <SignUpArt />
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { AuthLayout, ForgotPasswordPage, LoginPage, ResetPasswordPage } from './components/Login';
import SignUpRoute from './SignUpRoute';
import { links } from './config';
import './AuthApp.css';

/* The authentication area: /login, /signup, /forgot-password, /reset-password.
   A minimal client-side router (no library): moving between these pages uses pushState (no page
   reload) and scrolls to the top; browser back / forward is handled through popstate. Links to
   other pages (homepage, legal) stay normal links.

   Authentication is NOT connected: no adapter is passed, so the packages' default
   `unconfiguredAuth` makes every action fail with an explicit "not connected yet" message.
   To activate it, pass `auth={adapter}` to the pages below (see each package's authAdapter.js). */

export const AUTH_PATHS = ['/login', '/signup', '/forgot-password', '/reset-password'];

const TITLES: Record<string, string> = {
  '/login': 'Log in · Nursyte',
  '/signup': 'Sign up · Nursyte',
  '/forgot-password': 'Forgot password · Nursyte',
  '/reset-password': 'Reset password · Nursyte',
};

const clean = (p: string) => p.replace(/\/+$/, '') || '/';

// Placeholder destinations ('#') are ignored rather than followed.
const goExternal = (href: string) => {
  if (href && href !== '#') window.location.assign(href);
};

type NavState = { email?: string } | null;

export default function AuthApp() {
  const [route, setRoute] = useState(() => ({ path: clean(window.location.pathname), state: (history.state as NavState) ?? null }));

  const navigate = useCallback((to: string, state: NavState = null) => {
    if (clean(to) === route.path) return;
    history.pushState(state, '', to);
    setRoute({ path: clean(to), state });
    window.scrollTo(0, 0);
  }, [route.path]);

  useEffect(() => {
    const onPop = () => {
      const path = clean(window.location.pathname);
      // An entry outside the auth area (e.g. the homepage) needs its own page load.
      if (!AUTH_PATHS.includes(path)) return window.location.reload();
      setRoute({ path, state: (history.state as NavState) ?? null });
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.title = TITLES[route.path] ?? document.title;
  }, [route.path]);

  const toLogin = () => navigate('/login');
  const toSignUp = () => navigate('/signup');
  const legal = { terms: links.terms, privacy: links.privacy, help: links.help };

  if (route.path === '/signup') return <SignUpRoute onLogin={toLogin} />;

  // Login, Forgot and Reset share one layout: the visual panel stays, the form cross-fades.
  let content;
  if (route.path === '/forgot-password') {
    content = (
      <ForgotPasswordPage layoutProps={false} initialEmail={route.state?.email ?? ''} onBackToLogin={toLogin} onSignUp={toSignUp} />
    );
  } else if (route.path === '/reset-password') {
    const token = new URLSearchParams(window.location.search).get('token');
    content = (
      <ResetPasswordPage
        layoutProps={false}
        token={token}
        onBackToLogin={toLogin}
        onRequestNewLink={() => navigate('/forgot-password')}
        onSignUp={toSignUp}
      />
    );
  } else {
    content = (
      <LoginPage
        layoutProps={false}
        initialEmail={route.state?.email ?? ''}
        onForgot={(email) => navigate('/forgot-password', { email })}
        onSignUp={toSignUp}
        onSuccess={() => goExternal(links.dashboard)}
      />
    );
  }

  return (
    <AuthLayout screenKey={route.path} homeHref="/" onSignUp={toSignUp} legal={legal}>
      {content}
    </AuthLayout>
  );
}

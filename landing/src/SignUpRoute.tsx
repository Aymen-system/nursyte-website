import { SignUpPage } from './components/SignUp';
import { links } from './config';
import './SignUpRoute.css';

// Placeholder links ('#') are ignored rather than followed.
const go = (href: string) => {
  if (href && href !== '#') window.location.assign(href);
};

/**
 * /signup: the approved Claude Design Sign Up page, rendered on its own (no site header/footer).
 * Rendered by AuthApp, which provides client-side navigation to /login.
 * Authentication is NOT connected yet: without an `auth` adapter every action shows
 * "Sign up is not connected yet" (see src/components/SignUp/authAdapter.js).
 */
export default function SignUpRoute({ onLogin }: { onLogin: () => void }) {
  return (
    <SignUpPage
      homeHref="/"
      onLogin={onLogin}
      onDashboard={() => go(links.dashboard)}
      legal={{ terms: links.terms, privacy: links.privacy, help: links.help }}
    />
  );
}

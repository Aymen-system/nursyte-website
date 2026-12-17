import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { BookDemoProvider } from './components/BookDemoModal';
import { links } from './config';
import './styles/global.css';

// Minimal routing (no router library): the authentication pages (/login, /signup,
// /forgot-password, /reset-password) form their own client-side area (AuthApp: pushState,
// back/forward); everything else is the homepage. Links from the homepage are real hrefs, so
// direct visits work natively. The auth code is only downloaded on those pages.
const AuthApp = lazy(() => import('./AuthApp'));
const AUTH_PATHS = ['/login', '/signup', '/forgot-password', '/reset-password'];
const isAuthPage = AUTH_PATHS.includes(window.location.pathname.replace(/\/+$/, ''));

// Since 2026-12-01 login / sign-up live in the Nursyte app: the old auth URLs (bookmarks, links
// already shared) redirect there. AuthApp is kept but no longer rendered.
const REDIRECT_AUTH_TO_APP = true;
if (isAuthPage && REDIRECT_AUTH_TO_APP) window.location.replace(links.app);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAuthPage && REDIRECT_AUTH_TO_APP ? null : isAuthPage ? (
      <Suspense fallback={null}>
        <AuthApp />
      </Suspense>
    ) : (
      /* one shared "Book a Demo" modal for every trigger on the page */
      <BookDemoProvider>
        <App />
      </BookDemoProvider>
    )}
  </StrictMode>,
);

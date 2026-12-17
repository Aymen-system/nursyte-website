// External destinations used by the landing page CTAs.
// Replace these with the real app / booking URLs before going live.
export const links = {
  // Login, Sign Up and every "Get Started" button lead to the Nursyte app (user request 2026-12-01).
  // The old in-site auth pages (src/AuthApp.tsx) are kept but no longer linked; their URLs redirect.
  app: 'https://app.nursyte.com/',
  login: 'https://app.nursyte.com/',
  signup: 'https://app.nursyte.com/',
  dashboard: '#', // where "Go to my dashboard" leads after sign-up
  help: '#',
  freeTrial: '#',
  bookDemo: '#',
  contactSales: '#',
  terms: '#',
  privacy: '#',
  cookies: '#',
};

// Footer social buttons, in display order. '#' = URL not known yet: the button is shown but inert.
export const socialLinks = [
  { label: 'Instagram', icon: '/assets/social-instagram.svg', href: 'https://www.instagram.com/nursyte/' },
  { label: 'LinkedIn', icon: '/assets/social-linkedin.svg', href: '#' },
  { label: 'TikTok', icon: '/assets/social-tiktok.svg', href: 'https://www.tiktok.com/@nursyte' },
  { label: 'YouTube', icon: '/assets/social-youtube.svg', href: 'https://www.youtube.com/@Nursyte' },
];

export const navItems = [
  // Absolute ("/#…") so they also work from the auth pages: the homepage scrolls to the section
  // on arrival (App.tsx). The header isn't sticky, so no scroll offset is needed.
  { label: 'Platform', href: '/#experience' }, // The Nursyte Experience (in the Hero)
  { label: 'Features', href: '/#platform' }, // Feature Highlights
  { label: 'How It Works', href: '/#how-it-works' }, // Research At The Speed Of Decision-Making
  { label: 'Solutions', href: '/#resources' }, // Research Built Around Your Decisions
];

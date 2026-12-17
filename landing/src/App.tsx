import { useEffect } from 'react';
import Hero from './components/Hero';
import DemoShowcase from './components/DemoShowcase';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import Solutions from './components/Solutions';
import UseCases from './components/UseCases';
import Workflow from './components/Workflow';
import CtaBanner from './components/CtaBanner';
import Footer from './components/Footer';

/**
 * Arriving with a section link (e.g. "/#how-it-works" from the Login or Sign Up page): the page is
 * client-rendered, so the browser looked for the target before it existed. Scroll to it once the
 * page (and its fonts, which change heights) is ready. A refresh keeps the approved behaviour
 * (intro from the top), and back/forward keeps the browser's own scroll restoration.
 */
function useScrollToHashOnArrival() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const nav = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
    if (!id || nav === 'reload' || nav === 'back_forward') return;
    let cancelled = false;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (cancelled) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }),
    );
    return () => {
      cancelled = true;
    };
  }, []);
}

export default function App() {
  useScrollToHashOnArrival();
  return (
    <>
      <Hero />
      <main>
        <DemoShowcase />
        <Features />
        <HowItWorks />
        <Solutions />
        <UseCases />
        <Workflow />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}

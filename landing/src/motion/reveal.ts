import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './reveal.css';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------------------------------
   Homepage motion language (extends the Hero intro's vocabulary):
   · one easing: expo.out = the Hero's cubic-bezier(0.16, 1, 0.3, 1) (fast start, soft landing)
   · small upward rises (14–36px), opacity, masked line reveals for headings, clipped reveals for
     images; no bounce, no zoom beyond a 4–6% settle on photos
   · each section plays once, as one short sequence: eyebrow → heading → text → content
   · every animated property is cleared at the end: the resting page is the static design
   Hidden states are applied by JavaScript only (before the first paint), so if anything fails
   the content simply stays visible. Reduced motion: nothing is hidden, nothing moves.
   ------------------------------------------------------------------------------------------ */

export const MOTION = {
  ease: 'expo.out',
  text: 0.7, // eyebrows, paragraphs, buttons
  heading: 0.9, // masked line reveal (per line)
  block: 0.85, // cards, panels, images
  stagger: 0.08,
  rise: 18, // px (text)
  riseBlock: 32, // px (cards / panels)
  start: 'top 80%', // when the section's top reaches 80% of the viewport
};

const CLEAR = 'opacity,visibility,transform,clipPath,willChange';
type Targets = gsap.TweenTarget;
const promote = (targets: Targets) => gsap.set(targets, { willChange: 'transform, opacity' });

export interface Scene {
  /** Fade + rise (text, buttons, small groups). */
  rise(targets: Targets, at?: gsap.Position, o?: { y?: number; duration?: number; stagger?: number }): Scene;
  /** Cards / panels: a slightly longer rise. */
  block(targets: Targets, at?: gsap.Position, o?: { y?: number; x?: number; duration?: number; stagger?: number }): Scene;
  /** Heading revealed line by line from behind a mask (plain-text headings; others: one masked block). */
  lines(heading: Element | null, at?: gsap.Position): Scene;
  /** Image / visual container uncovered by a clip (from the bottom or the left), its image settling. */
  uncover(container: Element | null, at?: gsap.Position, o?: { from?: 'bottom' | 'left'; inner?: Element | null; duration?: number }): Scene;
  /** Plain opacity (backgrounds, glows), from 0 to their own CSS opacity. */
  fade(targets: Targets, at?: gsap.Position, o?: { duration?: number; scale?: number }): Scene;
}

const exists = (t: Targets) => {
  if (!t) return false;
  if (t instanceof Element) return true;
  if (typeof t === 'string') return true;
  return (t as ArrayLike<unknown>).length === undefined || (t as ArrayLike<unknown>).length > 0;
};

/** Split a plain-text element into masked lines, exactly as the browser wrapped it. */
function splitIntoLines(el: HTMLElement): { inners: HTMLElement[]; restore: () => void } | null {
  if (el.children.length || !el.textContent?.trim()) return null;
  const original = Array.from(el.childNodes); // React's own text node(s), put back afterwards
  const words = el.textContent.trim().split(/\s+/);
  const spans = words.map((w) => {
    const s = document.createElement('span');
    s.textContent = w;
    return s;
  });
  el.replaceChildren(...spans.flatMap((s, i) => (i ? [document.createTextNode(' '), s] : [s])));
  const lines: string[][] = [];
  let top = -Infinity;
  spans.forEach((s, i) => {
    const t = s.offsetTop;
    if (Math.abs(t - top) > 2) {
      lines.push([]);
      top = t;
    }
    lines[lines.length - 1].push(words[i]);
  });
  const inners: HTMLElement[] = [];
  el.replaceChildren(
    ...lines.map((l) => {
      const mask = document.createElement('span');
      mask.className = 'm-line';
      const inner = document.createElement('span');
      inner.className = 'm-line__inner';
      inner.textContent = l.join(' ');
      mask.append(inner);
      inners.push(inner);
      return mask;
    }),
  );
  return { inners, restore: () => el.replaceChildren(...original) };
}

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Section entrance. `build` receives `scene(trigger, start?)`, which returns a sequence that
 * plays once when `trigger` enters the viewport. Everything is cleaned up on unmount.
 */
export function useReveal<T extends HTMLElement>(build: (scene: (trigger: Element | null, start?: string) => Scene, root: T) => void) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReduced()) return;
    const restores: (() => void)[] = [];
    let failed = false;
    const scenes: { tl: gsap.core.Timeline; els: Element[]; extra: gsap.core.Tween[] }[] = [];
    // Keyboard users never land on content that is still fading in: focusing an element that is
    // part of an entrance finishes that entrance (only that one; focus elsewhere, e.g. on the
    // feature wheel, changes nothing). Hidden states use opacity only, so everything stays focusable.
    const onFocus = (e: FocusEvent) => {
      const target = e.target as Node;
      for (const s of scenes) {
        if (s.tl.progress() === 1 || !s.els.some((el) => el.contains(target))) continue;
        s.tl.progress(1, false); // false: run the callbacks (line reveals) too
        s.extra.forEach((t) => t.progress(1));
      }
    };
    root.addEventListener('focusin', onFocus);

    const ctx = gsap.context(() => {
      const scene = (trigger: Element | null, start = MOTION.start): Scene => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: MOTION.ease } });
        const record = { tl, els: [] as Element[], extra: [] as gsap.core.Tween[] };
        scenes.push(record);
        const track = (targets: Targets) => record.els.push(...(gsap.utils.toArray(targets) as Element[]));
        if (trigger) ScrollTrigger.create({ trigger, start, once: true, onEnter: () => tl.play() });
        else tl.play();

        const api: Scene = {
          rise(targets, at = 0, o = {}) {
            if (!exists(targets)) return api;
            track(targets);
            tl.from(targets, { opacity: 0, y: o.y ?? MOTION.rise, duration: o.duration ?? MOTION.text, stagger: o.stagger ?? MOTION.stagger, clearProps: CLEAR }, at);
            return api;
          },
          block(targets, at = 0, o = {}) {
            if (!exists(targets)) return api;
            track(targets);
            // Large surfaces get their own compositor layer only while they move (blended on the GPU
            // instead of repainted every frame); the hint is cleared with the rest, so text is crisp at rest.
            tl.from(targets, { opacity: 0, y: o.y ?? MOTION.riseBlock, x: o.x ?? 0, duration: o.duration ?? MOTION.block, stagger: o.stagger ?? 0.1, onStart: promote, onStartParams: [targets], clearProps: CLEAR }, at);
            return api;
          },
          lines(heading, at = 0) {
            if (!(heading instanceof HTMLElement)) return api;
            track(heading);
            gsap.set(heading, { opacity: 0 });
            tl.call(
              () => {
                const split = splitIntoLines(heading);
                gsap.set(heading, { clearProps: 'opacity,visibility' });
                if (!split) {
                  // Heading with inline markup: one masked block instead of lines
                  record.extra.push(
                    gsap.fromTo(
                      heading,
                      { clipPath: 'inset(0 0 100% 0)', y: 24 },
                      { clipPath: 'inset(0 0 -20% 0)', y: 0, duration: MOTION.heading, ease: MOTION.ease, clearProps: CLEAR },
                    ),
                  );
                  return;
                }
                restores.push(split.restore);
                record.extra.push(
                  gsap.fromTo(
                    split.inners,
                    { yPercent: 110 },
                    {
                      yPercent: 0,
                      duration: MOTION.heading,
                      ease: MOTION.ease,
                      stagger: 0.09,
                      onComplete: () => {
                        split.restore();
                        restores.splice(restores.indexOf(split.restore), 1);
                      },
                    },
                  ),
                );
              },
              undefined,
              at,
            );
            return api;
          },
          uncover(container, at = 0, o = {}) {
            if (!container) return api;
            track(container);
            const hidden = o.from === 'left' ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)';
            tl.fromTo(container, { clipPath: hidden }, { clipPath: 'inset(0% 0% 0% 0%)', duration: o.duration ?? 1.1, ease: 'expo.inOut', clearProps: 'clipPath' }, at);
            // a short fade, so the first sliver of the clip never reads as a stray line
            tl.from(container, { opacity: 0, duration: 0.5, ease: 'power1.out', clearProps: 'opacity,visibility' }, at);
            if (o.inner) tl.from(o.inner, { scale: 1.06, duration: (o.duration ?? 1.1) + 0.4, ease: MOTION.ease, clearProps: 'transform' }, at);
            return api;
          },
          fade(targets, at = 0, o = {}) {
            if (!exists(targets)) return api;
            track(targets);
            tl.from(targets, { opacity: 0, scale: o.scale ?? 1, duration: o.duration ?? 1.2, ease: 'power2.out', onStart: promote, onStartParams: [targets], clearProps: CLEAR }, at);
            return api;
          },
        };
        return api;
      };

      try {
        build(scene, root);
      } catch (err) {
        console.warn('[motion] entrance skipped:', err);
        failed = true;
      }
    }, root);
    if (failed) ctx.revert(); // never leave content hidden because of a motion error

    return () => {
      root.removeEventListener('focusin', onFocus);
      scenes.forEach((s) => s.extra.forEach((t) => t.kill()));
      restores.splice(0).forEach((r) => r());
      ctx.revert(); // kills timelines + ScrollTriggers and restores every inline style
    };
  }, []);

  return ref;
}

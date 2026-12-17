import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
// The original Figma export, byte-for-byte, inlined so its individual shapes can be animated.
import patternSvg from '../assets/pattern.svg?raw';

gsap.registerPlugin(ScrollTrigger);

// While measuring (refresh), ScrollTrigger briefly moves the scroll position and puts it back.
// The site's `html { scroll-behavior: smooth }` (for anchor links) would turn that into a visible
// scroll on page load/reload, so smooth scrolling is suspended only for the duration of a refresh.
const rootStyle = document.documentElement.style;
ScrollTrigger.addEventListener('refreshInit', () => {
  rootStyle.scrollBehavior = 'auto';
});
ScrollTrigger.addEventListener('refresh', () => {
  requestAnimationFrame(() => (rootStyle.scrollBehavior = ''));
});

/* ------------------------------------------------------------------------------------------
   Choreography for the Hero's geometric strip (Bauhaus-style tile grid, 58 paths).

   Paths are grouped into logical shapes (layered pieces move as one rigid unit). Every path of a
   group gets identical tween values around one shared `svgOrigin`, so groups stay perfectly
   assembled without restructuring the SVG (paint order untouched).

   enter: direction the shape slides in from · r: rotation it starts with and turns out of
   during the assembly phase (deg) · tile: a square-ish tile that rotates while slightly shrunk,
   so its corners never sweep into neighbouring tiles.
   ------------------------------------------------------------------------------------------ */
type From = 'left' | 'right' | 'top' | 'bottom';
interface ShapeGroup {
  paths: number[]; // 1 = "Vector", n = "Vector_n" in the SVG
  enter: From;
  r?: number;
  tile?: boolean;
}

const GROUPS: ShapeGroup[] = [
  // ---- left cluster ----
  { paths: [14], enter: 'top', r: 180 }, // pink arc, top-left
  { paths: [22], enter: 'left' }, // purple bar
  { paths: [21], enter: 'left' }, // long peach bar
  { paths: [5, 6], enter: 'left', r: 180 }, // half circle at the edge
  { paths: [27], enter: 'bottom', r: -90 }, // magenta triangle
  { paths: [23, 24, 25], enter: 'bottom', r: 90, tile: true }, // pink square + diamonds
  { paths: [9, 10], enter: 'top', r: 180 }, // two small triangles
  { paths: [11], enter: 'bottom' }, // tall peach capsule
  { paths: [15, 16], enter: 'top', r: -90, tile: true }, // two leaves
  { paths: [20], enter: 'top' }, // purple pill
  { paths: [19], enter: 'bottom' }, // orange pill
  { paths: [1, 2], enter: 'top', r: 90, tile: true }, // bow-tie triangles
  { paths: [26], enter: 'left', r: 180 }, // purple triangle
  { paths: [3, 4], enter: 'bottom', r: -90, tile: true }, // purple square + inner square
  { paths: [12], enter: 'top', r: 180 }, // arc (top)
  { paths: [13], enter: 'bottom', r: -180 }, // arc (bottom)
  { paths: [8], enter: 'right', r: 90 }, // pink triangle
  { paths: [7], enter: 'right', r: -90 }, // small star
  { paths: [17, 18], enter: 'right', r: 180, tile: true }, // leaf halves
  // ---- right cluster ----
  { paths: [30, 31, 32, 33, 34], enter: 'bottom', r: 90, tile: true }, // pink square + petals
  { paths: [35], enter: 'top', r: -90, tile: true }, // large orange quarter circle
  { paths: [36], enter: 'right' }, // long bar
  { paths: [37], enter: 'right' }, // long bar (lower)
  { paths: [38, 39], enter: 'top', r: 180 }, // lavender circle
  { paths: [53], enter: 'top', r: 180 }, // pink triangle
  { paths: [54], enter: 'top', r: -180 }, // purple triangle
  { paths: [40, 41], enter: 'bottom', r: -180 }, // purple circle
  { paths: [48, 49], enter: 'bottom', r: -180 }, // two-tone circle
  { paths: [42], enter: 'bottom', r: 180 }, // pink arc
  { paths: [43], enter: 'bottom', r: -180 }, // orange arc
  { paths: [55, 56, 57], enter: 'bottom', tile: true }, // purple quarter + diamond + star
  { paths: [58], enter: 'bottom', r: -90 }, // pink triangle
  { paths: [28, 29], enter: 'right', r: 90, tile: true }, // lavender triangle + peach ring
  { paths: [50], enter: 'right', r: 180 }, // orange triangle
  { paths: [44, 45], enter: 'right' }, // peach triangles (far right)
  { paths: [46], enter: 'right', r: 90, tile: true }, // pink diamond
  { paths: [47], enter: 'bottom', r: -90 }, // small diamond
  { paths: [51, 52], enter: 'bottom', r: -180 }, // two small triangles
];

// Ambient loop (after the entrance): a few shapes only, each seamless.
const SPIN = [
  { paths: [48, 49], seconds: 48, dir: 1 }, // two-tone circle turns slowly
  { paths: [7], seconds: 40, dir: -1 }, // small star
  { paths: [57], seconds: 44, dir: 1 }, // star in the purple quarter
];
const ROCK = [
  // arcs rock like pendulums around their circle's centre
  { paths: [12], origin: '526.18 413.69', angle: 12, seconds: 3.6, delay: 0 },
  { paths: [13], origin: '526.18 568.81', angle: -12, seconds: 4.2, delay: 0.8 },
  { paths: [42], origin: '1260.40 568.38', angle: 10, seconds: 4.8, delay: 1.6 },
  { paths: [43], origin: '1155.76 568.38', angle: -10, seconds: 5.4, delay: 2.4 },
];
const FLIP = [
  // symmetric tiles: an occasional quarter/half turn that lands on an identical-looking shape
  { paths: [23, 24, 25], turn: 90, every: 9, delay: 2 },
  { paths: [3, 4], turn: -90, every: 10, delay: 5 },
  { paths: [46], turn: 90, every: 11, delay: 8 },
  { paths: [30, 31, 32, 33, 34], turn: 180, every: 12, delay: 6.5 },
];

const ENTER_DISTANCE = 120; // px (SVG units == CSS px, the SVG is rendered 1:1)
const RESIDUAL = 0.1; // fraction of the entrance offset left for the final settle
const HOLD_BEFORE_LOOP = 0.6; // s of perfect stillness after landing, before the idle loop starts

// Intro master timeline (seconds). Assembly is the original choreography, ~40% shorter.
const T = {
  start: 0.1,
  stagger: 0.024, // entrance wave across the 38 groups
  enter: 0.75,
  rotateAt: 0.95,
  rotateStagger: 0.02,
  rotate: 0.85,
  settleAt: 1.85,
  settleStagger: 0.012,
  settle: 0.8, // assembled at ~3.1s
  hold: 0.15, // cinematic beat, centred and complete
  travel: 1.0, // centre of the viewport -> its place in the hero
  cardsCue: 0.25, // into the travel: hero cards start
  revealCue: 0.65, // into the travel: headline cursor + typing start
  skipSpeed: 5, // timeline speed while fast-forwarding a skipped assembly
  skipTravelSpeed: 1.35,
};

export type IntroCue = 'cards' | 'reveal' | 'arrived';

const pathId = (n: number) => (n === 1 ? 'Vector' : `Vector_${n}`);

/**
 * intro: play the cinematic introduction (composition centred in the viewport, assembled, then
 *        travelling into its place in the hero), reporting progress through `onCue`.
 * static: the composition is already in place; only the subtle idle loop runs.
 * reduced: nothing moves at all.
 */
export default function HeroPattern({
  intro,
  reduced,
  onCue,
}: {
  intro: boolean;
  reduced: boolean;
  onCue?: (cue: IntroCue) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const cueRef = useRef(onCue);
  useEffect(() => {
    cueRef.current = onCue;
  }, [onCue]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reduced) return; // reduced motion: the composition simply stays static

    const svg = root.querySelector('svg')!;
    const find = (ns: number[]) => ns.map((n) => svg.querySelector<SVGGraphicsElement>(`[id="${pathId(n)}"]`)!);
    const originOf = (els: SVGGraphicsElement[]) => {
      const boxes = els.map((e) => e.getBBox());
      const x1 = Math.min(...boxes.map((b) => b.x));
      const y1 = Math.min(...boxes.map((b) => b.y));
      const x2 = Math.max(...boxes.map((b) => b.x + b.width));
      const y2 = Math.max(...boxes.map((b) => b.y + b.height));
      return `${((x1 + x2) / 2).toFixed(2)} ${((y1 + y2) / 2).toFixed(2)}`;
    };
    const offset = (from: From, k: number) => {
      const d = ENTER_DISTANCE * k;
      return { x: from === 'left' ? -d : from === 'right' ? d : 0, y: from === 'top' ? -d : from === 'bottom' ? d : 0 };
    };

    let detachListeners = () => {};
    const ctx = gsap.context(() => {
      let loop: gsap.core.Timeline | undefined;

      const buildLoop = () => {
        loop = gsap.timeline();
        SPIN.forEach((s) =>
          loop!.to(find(s.paths), { svgOrigin: originOf(find(s.paths)), rotation: `+=${360 * s.dir}`, duration: s.seconds, ease: 'none', repeat: -1 }, 0),
        );
        ROCK.forEach((r) => {
          // 0 -> +a -> -a -> 0 with matching velocities at every joint: a seamless pendulum
          const els = find(r.paths);
          gsap.set(els, { svgOrigin: r.origin });
          const swing = gsap
            .timeline({ repeat: -1 })
            .to(els, { rotation: r.angle, duration: r.seconds / 4, ease: 'sine.out' })
            .to(els, { rotation: -r.angle, duration: r.seconds / 2, ease: 'sine.inOut' })
            .to(els, { rotation: 0, duration: r.seconds / 4, ease: 'sine.in' });
          loop!.add(swing, r.delay);
        });
        FLIP.forEach((f) => {
          const els = find(f.paths);
          const flip = gsap
            .timeline({ repeat: -1, repeatDelay: f.every })
            .to(els, { svgOrigin: originOf(els), rotation: `+=${f.turn}`, duration: 0.9, ease: 'power2.inOut' })
            // shrink while turning so corners stay inside the tile's own cell
            .to(els, { scale: 0.74, duration: 0.45, ease: 'power2.out', yoyo: true, repeat: 1 }, 0);
          loop!.add(flip, f.delay);
        });
        // Only animate while the strip is on screen
        ScrollTrigger.create({
          trigger: root,
          start: 'top+=300 bottom',
          end: 'bottom top',
          onToggle: (self) => loop?.paused(!self.isActive),
        });
      };

      // Not the first visit (or deep link): already in place, just the idle life.
      if (!intro) {
        buildLoop();
        return;
      }

      // ---------------- Intro master timeline ----------------
      const groups = GROUPS.map((g) => {
        const els = find(g.paths);
        const origin = originOf(els);
        return { ...g, els, origin, cx: parseFloat(origin) };
      }).sort((a, b) => a.cx - b.cx); // left-to-right wave

      // FLIP-style: the strip keeps its place in the hero; we only invert its position so the
      // composition starts centred in the viewport, then animate that offset back to zero.
      // Pure translation (scale stays 1), so the shapes are never distorted. xPercent/x reproduce
      // the CSS `translateX(calc(-50% + 7px))` exactly, so control can be handed back to CSS.
      const content = (svg.querySelector('g') as SVGGElement).getBBox();
      let applied = { dx: 0, dy: 0 }; // offset currently applied on top of the CSS position
      const centre = () => {
        const box = root.getBoundingClientRect();
        const baseLeft = box.left - applied.dx; // where the stylesheet puts it
        const baseTop = box.top - applied.dy;
        applied = {
          dx: window.innerWidth / 2 - (baseLeft + content.x + content.width / 2),
          dy: window.innerHeight / 2 - (baseTop + content.y + content.height / 2),
        };
        gsap.set(root, { xPercent: -50, x: 7 + applied.dx, y: applied.dy });
      };
      centre();
      // The strip hangs from the hero's bottom edge, and on phones/tablets the hero's height
      // changes when the web font arrives (or on resize). Re-centre in the same frame (before
      // paint) while it's centre stage, so it never jumps.
      const hero = root.parentElement!;
      const recentre = new ResizeObserver(() => master.time() < master.labels.travel && centre());
      recentre.observe(hero);
      window.addEventListener('resize', centre);
      const stopCentring = () => {
        recentre.disconnect();
        window.removeEventListener('resize', centre);
      };

      // Shapes start hidden, offset and turned (all applied before first paint)
      groups.forEach((g) => {
        const o = offset(g.enter, 1);
        gsap.set(g.els, { svgOrigin: g.origin, x: o.x, y: o.y, rotation: g.r ?? 0, scale: g.tile || g.r ? 0.78 : 0.92, opacity: 0 });
      });

      const cleanShapes = () => {
        // Exact original composition: remove every transform/opacity GSAP applied, including its
        // bookkeeping (inline transform-origin, data-svg-origin), so the SVG is untouched again
        const all = groups.flatMap((g) => g.els);
        gsap.set(all, { clearProps: 'all' });
        all.forEach((el) => {
          el.removeAttribute('style');
          el.removeAttribute('data-svg-origin');
        });
      };

      let skipped = false;
      const master = gsap.timeline();

      groups.forEach((g, i) => {
        const o = offset(g.enter, RESIDUAL);
        const at = T.start + i * T.stagger;
        // Phase 1 — entrance: slide in from the edge, most of the way
        master.to(g.els, { x: o.x, y: o.y, duration: T.enter, ease: 'power3.out' }, at);
        master.to(g.els, { opacity: 1, duration: T.enter * 0.6, ease: 'power1.out' }, at);
        // Phase 2 — rotation & assembly: turn into the final orientation
        if (g.r) master.to(g.els, { rotation: 0, duration: T.rotate, ease: 'power3.inOut' }, T.rotateAt + i * T.rotateStagger);
        // Phase 3 — final composition: settle exactly into place
        master.to(g.els, { x: 0, y: 0, scale: 1, duration: T.settle, ease: 'expo.out' }, T.settleAt + i * T.settleStagger);
      });

      master.addLabel('assembled');
      master.call(cleanShapes, undefined, 'assembled');
      master.addLabel('travel', `assembled+=${T.hold}`);
      // A skipped assembly fast-forwards to here, then travels a little quicker than normal
      master.call(
        () => {
          stopCentring(); // from here the travel owns the position
          if (!skipped) return;
          gsap.killTweensOf(master);
          master.timeScale(T.skipTravelSpeed);
        },
        undefined,
        'travel',
      );
      // Phase 2 (intro) — travel from the centre of the viewport into its hero position
      master.to(root, { x: 7, y: 0, duration: T.travel, ease: 'power3.inOut' }, 'travel');
      master.call(() => cueRef.current?.('cards'), undefined, `travel+=${T.cardsCue}`);
      master.call(() => cueRef.current?.('reveal'), undefined, `travel+=${T.revealCue}`);
      master.call(
        () => {
          // Landed: hand positioning back to the stylesheet (identical transform)
          gsap.set(root, { clearProps: 'all' });
          root.removeAttribute('style');
          removeSkipListeners();
          cueRef.current?.('arrived');
          ctx.add(() => gsap.delayedCall(HOLD_BEFORE_LOOP, () => ctx.add(buildLoop)));
        },
        undefined,
        `travel+=${T.travel}`,
      );

      // Skip: any key, click/tap, wheel or touch fast-forwards the same timeline (no jump cut).
      // Only observes the events (passive, never prevents them), so the nav and everything else
      // keep working exactly as usual.
      const skip = () => {
        if (skipped) return;
        skipped = true;
        removeSkipListeners();
        if (master.time() < master.labels.travel) gsap.to(master, { timeScale: T.skipSpeed, duration: 0.25, ease: 'power1.in' });
        else master.timeScale(T.skipTravelSpeed);
      };
      const events = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;
      const removeSkipListeners = () => events.forEach((t) => window.removeEventListener(t, skip));
      events.forEach((t) => window.addEventListener(t, skip, { passive: true }));
      detachListeners = () => {
        removeSkipListeners();
        stopCentring();
      };
    }, root);

    return () => {
      detachListeners();
      ctx.revert(); // kills tweens and ScrollTriggers, restores the original SVG
    };
  }, [intro, reduced]);

  return <div ref={ref} className="hero__pattern" aria-hidden dangerouslySetInnerHTML={{ __html: patternSvg }} />;
}

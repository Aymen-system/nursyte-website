import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

export interface FeatureItem {
  title: string;
  text: string;
  tone: 'pink' | 'lavender' | 'peach' | 'plum' | 'orange' | 'ink';
  icon: { src: string; width: number; height: number; variant: 1 | 2 | 3 };
}

const AUTOPLAY_MS = 4000;
const RESUME_AFTER_INTERACTION_MS = 8000;
const WHEEL_GESTURE_GAP_MS = 200; // wheel events closer than this belong to one gesture
const WHEEL_REPEAT_MS = 900; // a long, continuous wheel gesture advances at most this often
const DRAG_START_PX = 6; // movement before a press becomes a drag (smaller = still a click)
const MOMENTUM_MS = 250; // how far release velocity carries the wheel (subtle inertia)
const VELOCITY_WINDOW_MS = 100; // release velocity is measured over the last ~100ms of the drag

const mod = (n: number, m: number) => ((n % m) + m) % m;

// Position of card `index` relative to the active card, folded into [lo, lo + count - 1].
// Default for 6 cards: -2, -1, 0 (active), 1, 2, 3. After a forward move the range shifts to
// -3..2 so cards leaving at the top keep travelling up (hidden) instead of wrapping visibly.
function relativeOffset(index: number, active: number, count: number, lo = 1 - Math.ceil(count / 2)) {
  return mod(index - active - lo, count) + lo;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Every move (autoplay, wheel, keys, click, drag release) is one atomic state change, so the
// animation knows where it started even when re-rendered for unrelated reasons (hover, focus).
interface WheelState {
  active: number; // unbounded: the wheel only ever moves relative to this, so the loop never rewinds
  from: number; // slot the move started from
  kind: 'step' | 'release'; // step = keyframed tilt; release = ease out from where the drag left off
  seq: number; // increments per move, restarts the tilt keyframes
}

function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export default function FeatureWheel({ items }: { items: FeatureItem[] }) {
  const count = items.length;
  // Starts on the 2nd card so the first frame matches the static design (cards 1–3, top to bottom).
  const [wheel, setWheel] = useState<WheelState>({ active: 1, from: 1, kind: 'step', seq: 0 });
  const { active, from } = wheel;
  // While dragging: how many slots the wheel is currently turned past `active` (fractional, + = next).
  const [drag, setDrag] = useState<number | null>(null);
  const dragging = drag !== null;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  const viewportRef = useRef<HTMLDivElement>(null);
  const resumeTimer = useRef<number>();

  const autoplaying =
    !reducedMotion && !hovered && !focused && !interacted && !dragging && inView && pageVisible;

  const moveBy = useCallback((direction: number) => {
    setWheel((w) => ({ active: w.active + direction, from: w.active, kind: 'step', seq: w.seq + 1 }));
  }, []);

  // Any manual interaction pauses autoplay for a while.
  const pauseAutoplay = useCallback(() => {
    setInteracted(true);
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setInteracted(false), RESUME_AFTER_INTERACTION_MS);
  }, []);

  const step = useCallback(
    (direction: number) => {
      moveBy(direction);
      pauseAutoplay();
    },
    [moveBy, pauseAutoplay],
  );

  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  // Autoplay
  useEffect(() => {
    if (!autoplaying) return;
    const id = window.setTimeout(() => moveBy(1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [autoplaying, active, moveBy]);

  // Pause when off-screen or when the tab is hidden (saves work, avoids "missed" slides)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Mouse wheel / trackpad: one step per gesture, so trackpad momentum doesn't spin through every card.
  // Registered natively because React's onWheel listener is passive and can't prevent page scroll.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let lastEvent = 0;
    let lastStep = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      if (gesture.current?.started) return; // the drag owns the wheel
      const now = performance.now();
      const newGesture = now - lastEvent > WHEEL_GESTURE_GAP_MS;
      lastEvent = now;
      if (newGesture || now - lastStep > WHEEL_REPEAT_MS) {
        lastStep = now;
        step(e.deltaY > 0 ? 1 : -1);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [step]);

  // ---------- Drag to rotate (pointer events: mouse, touch, pen) ----------
  // Mouse drags vertically (up = next). Touch/pen drag horizontally (left = next): vertical finger
  // movement is left to the browser so the page keeps scrolling (touch-action: pan-y in CSS).
  const gesture = useRef<{
    id: number;
    axis: 'x' | 'y';
    startX: number;
    startY: number;
    started: boolean;
    stepPx: number;
    d: number;
    samples: { t: number; p: number }[];
  } | null>(null);
  const frame = useRef<number>();
  const suppressClick = useRef(false);

  useEffect(() => () => cancelAnimationFrame(frame.current!), []);

  const slotPx = () => {
    const cs = getComputedStyle(viewportRef.current!);
    return parseFloat(cs.getPropertyValue('--card-h')) + parseFloat(cs.getPropertyValue('--gap'));
  };

  const onPointerDown = (e: PointerEvent) => {
    const mouse = e.pointerType === 'mouse';
    if (mouse && e.button !== 0) return;
    if (mouse) e.preventDefault(); // no text selection or native image drag
    gesture.current = {
      id: e.pointerId,
      axis: mouse ? 'y' : 'x',
      startX: e.clientX,
      startY: e.clientY,
      started: false,
      stepPx: slotPx(),
      d: 0,
      samples: [],
    };
  };

  const onPointerMove = (e: PointerEvent) => {
    const g = gesture.current;
    if (!g || e.pointerId !== g.id) return;
    const main = g.axis === 'y' ? e.clientY - g.startY : e.clientX - g.startX;
    const cross = g.axis === 'y' ? e.clientX - g.startX : e.clientY - g.startY;

    if (!g.started) {
      if (Math.abs(main) < DRAG_START_PX || Math.abs(main) < Math.abs(cross)) {
        // A touch that turns into a vertical pan belongs to the page
        if (g.axis === 'x' && Math.abs(cross) >= DRAG_START_PX) gesture.current = null;
        return;
      }
      g.started = true;
      viewportRef.current!.setPointerCapture(e.pointerId);
      setDrag(0);
      pauseAutoplay();
    }

    g.d = -main / g.stepPx; // cards follow the pointer 1:1
    g.samples.push({ t: e.timeStamp, p: main });
    while (g.samples.length > 2 && e.timeStamp - g.samples[0].t > VELOCITY_WINDOW_MS) g.samples.shift();
    if (frame.current === undefined) {
      frame.current = requestAnimationFrame(() => {
        frame.current = undefined;
        if (gesture.current?.started) setDrag(gesture.current.d);
      });
    }
  };

  const endGesture = (e: PointerEvent, cancelled: boolean) => {
    const g = gesture.current;
    if (!g || e.pointerId !== g.id) return;
    gesture.current = null;
    if (!g.started) return; // a plain click: handled by the card's onClick
    cancelAnimationFrame(frame.current!);
    frame.current = undefined;

    // Release velocity (slots/ms) -> a little momentum, at most one extra card.
    // Only movement in the last ~100ms counts: pausing before letting go means no momentum.
    let velocity = 0;
    const recent = g.samples.filter((s) => e.timeStamp - s.t <= VELOCITY_WINDOW_MS);
    const first = recent[0];
    const last = recent[recent.length - 1];
    if (!cancelled && first && last && last.t > first.t) velocity = -(last.p - first.p) / (last.t - first.t) / g.stepPx;
    const projected = g.d + velocity * MOMENTUM_MS;

    setWheel((w) => {
      const base = Math.round(w.active + g.d); // slot nearest to where the drag left the wheel
      const target = clamp(Math.round(w.active + projected), base - 1, base + 1);
      return { active: target, from: base, kind: 'release', seq: w.seq + 1 };
    });
    setDrag(null);
    pauseAutoplay();

    // The click that follows a drag must not also select a card
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 0);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  // While dragging, the wheel sits between slots: `base` is the nearest slot, `frac` the remainder.
  const turned = active + (drag ?? 0);
  const base = Math.round(turned);
  const frac = turned - base;
  const activeIndex = mod(dragging ? base : active, count);

  // For moves (not drags): fold offsets in the direction of travel so nothing wraps while visible.
  const travel = Math.sign(active - from);
  const loDefault = 1 - Math.ceil(count / 2);
  const lo = travel > 0 ? loDefault - 1 : loDefault;

  return (
    <div
      ref={viewportRef}
      className={`feature-wheel${dragging ? ' is-dragging' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Feature highlights. Drag, scroll or use the arrow keys to browse."
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endGesture(e, false)}
      onPointerCancel={(e) => endGesture(e, true)}
      onClickCapture={(e) => {
        if (suppressClick.current) {
          e.stopPropagation();
          e.preventDefault();
        }
      }}
    >
      <ul className="feature-wheel__track">
        {items.map((f, i) => {
          let offset: number;
          let style: CSSProperties;
          let wrapping = false;
          let moving = false;

          if (dragging) {
            // Follow the pointer continuously. Tilt grows as the wheel leaves a slot and is zero
            // whenever the cards line up, so the effect only exists while the wheel is between slots.
            offset = relativeOffset(i, base, count);
            const pos = clamp(offset - frac, -2.5, 2.5);
            const a = Math.abs(pos);
            const between = Math.abs(frac) * 2; // 0 aligned .. 1 halfway between slots
            const tilt = reducedMotion ? 0 : -pos * between;
            style = {
              '--pos': pos,
              rotate: `x calc(${tilt.toFixed(4)} * var(--tilt))`,
              scale: reducedMotion ? 'none' : `calc(1 - ${(a * between).toFixed(4)} * var(--depth))`,
              opacity: a <= 1 ? 1 - 0.22 * a : a <= 2 ? 0.78 * (2 - a) : 0,
              // beyond the three visible slots a card softens as it leaves (same as .is-hidden)
              filter: a > 1 && !reducedMotion ? `blur(${(Math.min(a - 1, 1) * 6).toFixed(2)}px)` : 'none',
            } as CSSProperties;
          } else {
            offset = relativeOffset(i, active, count, lo);
            const previousOffset = relativeOffset(i, from, count);
            // A card that has to change ends of the loop does so instantly while hidden.
            wrapping = offset !== previousOffset - (active - from);
            const position = clamp(offset, -2, 2);
            const previousPosition = clamp(previousOffset, -2, 2);
            // Tilt only while moving: the peak angle is the card's angle on a virtual drum at the
            // midpoint of its move (above center tilts back at the top, below at the bottom).
            // A drag release instead eases out from wherever the drag left the tilt.
            moving = wheel.kind === 'step' && !wrapping && position !== previousPosition;
            const mid = (position + previousPosition) / 2;
            style = {
              '--pos': position,
              '--tilt-peak': -mid,
              '--depth-peak': Math.abs(mid),
            } as CSSProperties;
          }

          const visible = Math.abs(offset) <= 1;

          return (
            <li
              key={f.title}
              className={[
                'feature-card',
                `feature-card--${f.tone}`,
                'feature-wheel__card',
                offset === 0 && 'is-active',
                !visible && 'is-hidden',
                wrapping && 'is-wrapping',
                moving && (wheel.seq % 2 === 0 ? 'is-moving-a' : 'is-moving-b'),
              ]
                .filter(Boolean)
                .join(' ')}
              style={style}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              onClick={!dragging && visible && offset !== 0 ? () => step(offset) : undefined}
            >
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <img
                className={`feature-card__icon feature-card__icon--${f.icon.variant}`}
                src={f.icon.src}
                alt=""
                width={f.icon.width}
                height={f.icon.height}
                draggable={false}
                aria-hidden
              />
            </li>
          );
        })}
      </ul>
      <p className="visually-hidden" aria-live={autoplaying ? 'off' : 'polite'}>
        {items[activeIndex].title}
      </p>
    </div>
  );
}

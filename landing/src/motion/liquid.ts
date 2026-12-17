import { gsap } from 'gsap';

/* ------------------------------------------------------------------------------------------
   Liquid surface: deforms an SVG path's real outline, not its box.

   The outline is converted to cubic Bézier segments (straight edges are split into short
   straight cubics, so at rest the geometry is identical to the original). Every frame each
   control point is displaced by one smooth vector field:
     · idle "breathing": slow travelling waves, seamless 8s cycle, ≤ ~3px. The wave phase varies
       with position, so different parts of one connected shape move slightly out of step, like a
       single fluid material;
     · pointer response: a soft radial swell around a smoothed (slightly delayed) cursor position,
       strongest near the cursor and fading toward the far edges; the total stays ≤ 8px.
   Only the path's `d` changes: no transforms, no compositor layer, so text on top stays sharp.
   ------------------------------------------------------------------------------------------ */

type Pt = { x: number; y: number };
type Cubic = [Pt, Pt, Pt, Pt]; // p0, c1, c2, p1

const CYCLE_S = 8; // idle period (both idle terms are multiples of it -> seamless)
const W = (2 * Math.PI) / CYCLE_S;
const MAX_SEGMENT = 36; // px: longest straight piece after subdivision
const HOVER_RADIUS = 70; // px: swell peaks at this distance from the cursor, gone by ~3x
const HOVER_STRENGTH = 6.7; // px: with the dampened idle, total displacement stays ≤ 8px
const IDLE_DAMPING_ON_HOVER = 0.6; // idle calms down while the pointer shapes the surface
const CURSOR_LAG_MS = 120; // smoothing of the cursor position (slight delayed response)
const HOVER_IN_MS = 180; // swell fades in
const HOVER_OUT_MS = 350; // and settles back (≈1s to fully return)
const IDLE_RAMP_S = 1.5; // breathing eases in when it (re)starts

/** Parse an absolute M/L/H/V/C/Z path (Figma exports) into cubic segments. */
function toCubics(d: string): Cubic[] {
  const tokens = d.match(/[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const out: Cubic[] = [];
  let i = 0;
  let cur: Pt = { x: 0, y: 0 };
  let start: Pt = { x: 0, y: 0 };
  let cmd = '';
  const num = () => parseFloat(tokens[i++]);
  const line = (to: Pt) => {
    // split long straight edges so the surface can ripple along them
    const len = Math.hypot(to.x - cur.x, to.y - cur.y);
    const n = Math.max(1, Math.ceil(len / MAX_SEGMENT));
    for (let k = 0; k < n; k++) {
      const a = { x: cur.x + ((to.x - cur.x) * k) / n, y: cur.y + ((to.y - cur.y) * k) / n };
      const b = { x: cur.x + ((to.x - cur.x) * (k + 1)) / n, y: cur.y + ((to.y - cur.y) * (k + 1)) / n };
      out.push([a, { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 }, { x: a.x + ((b.x - a.x) * 2) / 3, y: a.y + ((b.y - a.y) * 2) / 3 }, b]);
    }
    cur = to;
  };
  while (i < tokens.length) {
    if (/[MLHVCZ]/i.test(tokens[i])) cmd = tokens[i++].toUpperCase();
    if (cmd === 'M') {
      cur = start = { x: num(), y: num() };
      cmd = 'L'; // subsequent pairs are implicit line-tos
    } else if (cmd === 'L') line({ x: num(), y: num() });
    else if (cmd === 'H') line({ x: num(), y: cur.y });
    else if (cmd === 'V') line({ x: cur.x, y: num() });
    else if (cmd === 'C') {
      const c1 = { x: num(), y: num() };
      const c2 = { x: num(), y: num() };
      const p1 = { x: num(), y: num() };
      out.push([cur, c1, c2, p1]);
      cur = p1;
    } else if (cmd === 'Z') {
      if (Math.hypot(cur.x - start.x, cur.y - start.y) > 0.01) line(start);
      cmd = '';
    } else i++; // unknown token: skip
  }
  return out;
}

/** Rounded rectangle (CSS border-radius equivalent, circular corners) as a path string. */
export function roundedRectPath(w: number, h: number, r: number): string {
  const k = 0.5522847498 * r; // cubic approximation of a quarter circle
  return [
    `M${r} 0`,
    `H${w - r}`,
    `C${w - r + k} 0 ${w} ${r - k} ${w} ${r}`,
    `V${h - r}`,
    `C${w} ${h - r + k} ${w - r + k} ${h} ${w - r} ${h}`,
    `H${r}`,
    `C${r - k} ${h} 0 ${h - r + k} 0 ${h - r}`,
    `V${r}`,
    `C0 ${r - k} ${r - k} 0 ${r} 0`,
    'Z',
  ].join(' ');
}

const f2 = (n: number) => Math.round(n * 100) / 100;

export class LiquidShape {
  private cubics: Cubic[];
  private active = false;
  private clock = 0; // s of breathing so far (advances only while active)
  private ramp = 0; // 0..1 breathing amplitude envelope
  private hover = 0; // 0..1 pointer swell envelope
  private target: Pt | null = null; // raw pointer (shape coordinates)
  private cursor: Pt | null = null; // smoothed pointer
  private ticking = false;

  constructor(
    private path: SVGPathElement,
    baseD: string,
  ) {
    this.cubics = toCubics(baseD);
  }

  /** New resting outline (e.g. a card was resized); the motion continues seamlessly. */
  setBase(baseD: string) {
    this.cubics = toCubics(baseD);
    if (!this.ticking) this.render();
  }

  /** Breathing on/off (e.g. off-screen, reduced motion, before the entrance has finished). */
  setActive(on: boolean) {
    this.active = on;
    this.ensureTicking();
  }

  /** Pointer position in the shape's own coordinates, or null when it isn't on the shape. */
  setPointer(p: Pt | null) {
    this.target = p;
    if (p && !this.cursor) this.cursor = { ...p };
    this.ensureTicking();
  }

  destroy() {
    gsap.ticker.remove(this.tick);
    this.ticking = false;
  }

  private ensureTicking() {
    if (!this.ticking && (this.active || this.target || this.hover > 0.001)) {
      gsap.ticker.add(this.tick);
      this.ticking = true;
    }
  }

  private tick = (_time: number, deltaMs: number) => {
    const dt = Math.min(deltaMs, 64); // tab switches etc. never cause a jump
    if (this.active) {
      this.clock += dt / 1000;
      this.ramp = Math.min(1, this.ramp + dt / 1000 / IDLE_RAMP_S);
    }
    // critically damped (exponential) smoothing: no overshoot, no wobble
    const toward = (v: number, goal: number, ms: number) => v + (goal - v) * (1 - Math.exp(-dt / ms));
    this.hover = toward(this.hover, this.target ? 1 : 0, this.target ? HOVER_IN_MS : HOVER_OUT_MS);
    if (this.target && this.cursor) {
      this.cursor = { x: toward(this.cursor.x, this.target.x, CURSOR_LAG_MS), y: toward(this.cursor.y, this.target.y, CURSOR_LAG_MS) };
    }
    this.render();
    // Stop the ticker once nothing is moving any more (off-screen / pointer gone and settled)
    if (!this.active && !this.target && this.hover < 0.001) {
      gsap.ticker.remove(this.tick);
      this.ticking = false;
    }
  };

  private displace(p: Pt): Pt {
    const t = this.clock;
    const idle = this.ramp * (1 - IDLE_DAMPING_ON_HOVER * this.hover);
    // Long wavelengths (~480px): smooth swells; the phase drifts across the shape
    let dx = idle * (1.7 * Math.sin(W * t + p.x * 0.013 + p.y * 0.006) + 0.7 * Math.sin(2 * W * t + p.y * 0.021 + 1.7));
    let dy = idle * (1.7 * Math.cos(W * t + p.y * 0.012 - p.x * 0.007 + 0.6) + 0.7 * Math.cos(2 * W * t + p.x * 0.019 + 0.4));
    if (this.hover > 0.001 && this.cursor) {
      const vx = p.x - this.cursor.x;
      const vy = p.y - this.cursor.y;
      const d = Math.hypot(vx, vy);
      if (d > 0.001) {
        const q = d / HOVER_RADIUS;
        const m = HOVER_STRENGTH * this.hover * q * Math.exp(0.5 * (1 - q * q)); // peaks (=strength) at the radius
        dx += (vx / d) * m;
        dy += (vy / d) * m;
      }
    }
    return { x: p.x + dx, y: p.y + dy };
  }

  private render() {
    const c = this.cubics;
    const first = this.displace(c[0][0]);
    let d = `M${f2(first.x)} ${f2(first.y)}`;
    for (const [, c1, c2, p1] of c) {
      const a = this.displace(c1);
      const b = this.displace(c2);
      const e = this.displace(p1);
      d += `C${f2(a.x)} ${f2(a.y)} ${f2(b.x)} ${f2(b.y)} ${f2(e.x)} ${f2(e.y)}`;
    }
    this.path.setAttribute('d', `${d}Z`);
  }
}

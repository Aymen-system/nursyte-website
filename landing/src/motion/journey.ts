import { gsap } from 'gsap';

/* ------------------------------------------------------------------------------------------
   Geometry for the How It Works "connected journey": the organic path that links the four
   steps, and the soft blobs behind each icon (with their hover wobble).
   ------------------------------------------------------------------------------------------ */

export type Pt = { x: number; y: number };

/** Smooth open curve through points (Catmull-Rom converted to cubic Béziers). */
function smoothOpen(pts: Pt[]): string {
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Smooth closed curve through points. */
function smoothClosed(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${(p1.x + (p2.x - p0.x) / 6).toFixed(2)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(2)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(2)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return `${d}Z`;
}

// Horizontal journey (reference): the wave dips between steps 1-2, crests between 2-3 and dips
// again between 3-4 (offsets in units of the step spacing, from the two icons' mean height).
const WAVE = [0.1, -0.13, 0.1];
// The path meets every icon in the middle of its side, through a short level stub, so it never
// cuts across an icon corner, a badge or an accent; inside the icon it runs straight (hidden).
const STUB = 0.78; // × icon size, from the icon centre

/**
 * Path through the four icon centres. Horizontal: the reference wave, scaled to the actual step
 * positions. Vertical (phones): a gentle S-curve from top to bottom, kept to the right of the
 * number badges (which sit at the icons' top-left).
 */
export function journeyPath(centers: Pt[], vertical: boolean, unit: number): string {
  const pts: Pt[] = [];
  const last = centers.length - 1;
  if (!vertical) {
    const d = (centers[last].x - centers[0].x) / last;
    centers.forEach((c, i) => {
      if (i > 0) pts.push({ x: c.x - STUB * unit, y: c.y });
      pts.push(c);
      if (i < last) {
        const next = centers[i + 1];
        pts.push({ x: c.x + STUB * unit, y: c.y });
        pts.push({ x: (c.x + next.x) / 2, y: (c.y + next.y) / 2 + WAVE[i] * d });
      }
    });
    return smoothOpen(pts);
  }
  // Gentle arcs bowing to the right between icons: clear of the badges (top-left) and of the
  // diamond accent (left), never crossing the text column.
  const side = 0.12 * unit;
  centers.forEach((c, i) => {
    if (i > 0) pts.push({ x: c.x + side, y: c.y - 0.62 * unit });
    pts.push(c);
    if (i < last) {
      const next = centers[i + 1];
      pts.push({ x: c.x + side, y: c.y + 0.62 * unit });
      pts.push({ x: (c.x + next.x) / 2 + 0.34 * unit, y: (c.y + next.y) / 2 });
    }
  });
  return smoothOpen(pts);
}

/** Length along the path of the point closest to `p`. */
export function closestLength(path: SVGPathElement, total: number, p: Pt): number {
  let best = 0;
  let bestD = Infinity;
  const steps = 320;
  for (let k = 0; k <= steps; k++) {
    const l = (total * k) / steps;
    const q = path.getPointAtLength(l);
    const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = l;
    }
  }
  return best;
}

/* ---------------------------------- Blobs ---------------------------------- */

// Blob coordinates: 100 units = the icon size (the SVG viewBox is sized in the same units).
export interface BlobShape {
  r: number[]; // radius multipliers around the shape (irregular rest silhouette)
  rot: number; // radians
}

export const BLOB_SHAPES: BlobShape[] = [
  { r: [1.0, 0.9, 1.06, 0.92, 1.08, 0.96, 0.86, 1.02], rot: 0.3 },
  { r: [0.94, 1.07, 0.9, 1.04, 0.98, 0.88, 1.08, 0.94], rot: 1.1 },
  { r: [1.06, 0.9, 1.0, 1.08, 0.9, 1.03, 0.93, 0.98], rot: 2.0 },
  { r: [0.92, 1.05, 0.96, 0.9, 1.07, 0.98, 1.03, 0.9], rot: 2.7 },
];

const BLOB_RX = 112;
const BLOB_RY = 94;
const BLOB_OFFSET_Y = -10; // the blobs sit slightly higher than the icons (as in the reference)

/** Blob outline; `env` (0..1) is the hover strength, `t` the time in seconds. */
export function blobPath(shape: BlobShape, env = 0, t = 0): string {
  const n = shape.r.length;
  const pts: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const a = shape.rot + (k * 2 * Math.PI) / n;
    const r =
      shape.r[k] * (1 + 0.04 * env) +
      env * (0.055 * Math.sin(t * 1.7 + k * 2.1 + shape.rot * 3) + 0.025 * Math.sin(t * 2.9 + k * 1.3));
    pts.push({ x: Math.cos(a) * BLOB_RX * r, y: Math.sin(a) * BLOB_RY * r + BLOB_OFFSET_Y });
  }
  return smoothClosed(pts);
}

/** Organic hover movement of one blob: only its outline changes (no transform, text unaffected). */
export class BlobWobble {
  private env = 0;
  private hovered = false;
  private t = 0;
  private ticking = false;

  constructor(
    private path: SVGPathElement,
    private shape: BlobShape,
  ) {}

  setHover(on: boolean) {
    this.hovered = on;
    if (!this.ticking) {
      gsap.ticker.add(this.tick);
      this.ticking = true;
    }
  }

  destroy() {
    gsap.ticker.remove(this.tick);
    this.ticking = false;
    this.path.setAttribute('d', blobPath(this.shape));
  }

  private tick = (_time: number, deltaMs: number) => {
    const dt = Math.min(deltaMs, 64);
    this.t += dt / 1000;
    const goal = this.hovered ? 1 : 0;
    this.env += (goal - this.env) * (1 - Math.exp(-dt / (this.hovered ? 260 : 380)));
    if (!this.hovered && this.env < 0.003) {
      this.env = 0;
      gsap.ticker.remove(this.tick);
      this.ticking = false;
    }
    this.path.setAttribute('d', blobPath(this.shape, this.env, this.t));
  };
}

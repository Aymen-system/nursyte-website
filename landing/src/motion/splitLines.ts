// Shared motion helpers: measure how the browser already wrapped a text block into lines,
// so it can be re-rendered as identical, individually animatable line blocks (no reflow).

export interface Word {
  text: string;
  accent: boolean;
}
export type Line = Word[];

/** Group the words of `root` into the lines the browser rendered them on. */
export function measureLines(root: HTMLElement, accentSelector: string): Line[] {
  const lines: { top: number; words: Word[] }[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const accent = !!node.parentElement?.closest(accentSelector);
    const words = /\S+/g;
    for (let m = words.exec(node.data); m; m = words.exec(node.data)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const rect = range.getClientRects()[0];
      if (!rect) continue;
      const last = lines[lines.length - 1];
      if (last && Math.abs(rect.top - last.top) < rect.height / 2) last.words.push({ text: m[0], accent });
      else lines.push({ top: rect.top, words: [{ text: m[0], accent }] });
    }
  }
  return lines.map((l) => l.words);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Resolve true once the web font face is actually loaded (so line breaks are final),
 * or false after `timeoutMs`. `document.fonts.check()` alone is not enough: it also returns
 * true while the font's stylesheet hasn't arrived yet (no matching faces registered).
 */
export async function waitForFont(family: string, weight: string, timeoutMs: number): Promise<boolean> {
  const deadline = performance.now() + timeoutMs;
  const spec = `${weight} 16px "${family}"`;
  while (performance.now() < deadline) {
    const registered = [...document.fonts].some((f) => f.family.replace(/["']/g, '') === family);
    if (registered) {
      try {
        const loaded = await Promise.race([document.fonts.load(spec), sleep(deadline - performance.now())]);
        if (Array.isArray(loaded) && loaded.length > 0) return true;
      } catch {
        return false;
      }
    }
    await sleep(40);
  }
  return false;
}

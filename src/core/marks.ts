/** The marks of one row. x is along it, from 0 at the left to 1 at the right, and y is above it or below, in the same measure. */
export interface Mark { x: number; y: number }
/** How far apart two marks have to be to be seen as two, and how far a mark may stray from its row. */
export const APART = 0.052, STRAY = 0.062;

/** Puts a mark where somebody poked, or as near to it as there is room, so that every mark can be seen and counted. Null if the row is full. */
export function poke(row: Mark[], x: number, y: number): Mark | null {
  const at = (x: number, y: number): Mark => ({ x: Math.min(1, Math.max(0, x)), y: Math.min(STRAY, Math.max(-STRAY, y)) }), free = (m: Mark) => row.every((o) => Math.hypot(o.x - m.x, o.y - m.y) >= APART);
  const want = at(x, y); if (free(want)) return want;
  let best: Mark | null = null, near = Infinity;
  for (let k = 0; k <= 60; k++) for (const h of [-STRAY, 0, STRAY]) { const m = at(k / 60, h), d = Math.hypot(m.x - want.x, (m.y - want.y) * 0.5); if (d < near && free(m)) { best = m; near = d; } }
  return best;
}
/** Which marks are crossed off in twos, from the right, and the one or two that are left. Two are always left of an even row. */
export function pairs(row: Mark[]) {
  const order = row.map((_, i) => i).sort((a, b) => row[b]!.x - row[a]!.x || a - b), keep = row.length & 1 ? 1 : 2, off = order.slice(0, row.length - keep);
  return { off: Array.from({ length: off.length / 2 }, (_, k) => [off[2 * k]!, off[2 * k + 1]!] as const), left: order.slice(row.length - keep) };
}

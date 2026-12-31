import { below } from './dice';

/**
 * The part of a link after the #, which a browser keeps to itself. It is the same 11 digits as in the cartridge's QR
 * code: three by chance, and the first four figures, 00 to 15. Each digit after the third has the scrambled one before
 * it and the one three before added, less the tens. That keeps it from being read at a glance. It is not a lock:
 * whoever has the link can open it.
 */
const ten = (v: number) => ((v % 10) + 10) % 10;
export function link(four: number[], key = [below(10), below(10), below(10)]): string {
  const out = [...key];
  for (const v of four.flatMap((n) => [Math.floor(n / 10), n % 10])) out.push(ten(v + out.at(-1)! + out.at(-3)!));
  return out.join('');
}
export function unlink(t: string): number[] | null {
  if (!/^\d{11}$/.test(t)) return null;
  const c = [...t].map(Number), p = c.slice(3).map((v, i) => ten(v - c[i + 2]! - c[i]!)), four = [0, 2, 4, 6].map((i) => p[i]! * 10 + p[i + 1]!);
  return four.every((n) => n < 16) ? four : null;
}

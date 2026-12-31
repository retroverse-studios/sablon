import { count } from '../core/figures';
import { poke, type Mark } from '../core/marks';

/** The marks of the figure that is being made, how many each finished row came to, and the figures there are already. */
export interface State { rows: Mark[][]; counts: number[]; made: number[] }
type Act = { x: number; y: number } | 'end' | 'turn';
export const NONE: State = { rows: [[]], counts: [], made: [] };
export const done = (s: State) => s.counts.length - 4 * s.made.length;
export function act(s: State, a: Act): State {
  const at = done(s), row = s.rows[at] ?? [];
  if (a === 'turn') return at < 4 ? s : { rows: [[]], counts: s.counts, made: [...s.made, count(s.counts.slice(-4))] };
  if (at > 3) return s;
  if (a === 'end') return row.length ? { ...s, counts: [...s.counts, row.length], rows: [...s.rows, []] } : s;
  const m = poke(row, a.x, a.y);
  return m ? { ...s, rows: [...s.rows.slice(0, at), [...row, m]] } : act(s, 'end');
}

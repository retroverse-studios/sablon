import { useSyncExternalStore } from 'react';
import { figure, from, place, rows } from '../core/figures';

/** Where things are on the two paintings, in their own pixels: the open book, and the tall page that a phone gets. */
export const WIDE = { w: 1344, h: 896, art: './art/wide.webp', marks: { x: 270, y: 212, long: 360, step: 95 }, tally: 205, leaf: { x: 405, y: 130, wide: 480, gap: 44 }, chart: { x: 942, y: 186, wide: 500, step: 132, gap: 15.5, r: 6.6 } };
export const TALL = { w: 768, h: 1344, art: './art/tall.webp', marks: { x: 215, y: 165, long: 445, step: 108 }, tally: 140, leaf: { x: 384, y: 125, wide: 580, gap: 48 }, chart: { x: 384, y: 632, wide: 584, step: 146, gap: 17.5, r: 7.8 } };
export type Shape = typeof WIDE;
/** A sheet of paper is as narrow as a phone, so a change of width in the middle of printing is not a change of window. */
const small = matchMedia('(max-width: 760px)'), paper = matchMedia('print');
let phone = small.matches;
const watch = (f: () => void) => { const g = () => { if (!paper.matches) { phone = small.matches; f(); } }; small.addEventListener('change', g); return () => small.removeEventListener('change', g); };
export const useShape = (): Shape => (useSyncExternalStore(watch, () => phone) ? TALL : WIDE);

/** The dots of a figure, with the middle of its top row at x, y. */
export const Dots = ({ n, x, y, gap, r }: { n: number; x: number; y: number; gap: number; r: number }) => <>{rows(n).flatMap((many, k) => (many === 1 ? [0] : [-1, 1]).map((d) => <circle key={`${k}${d}`} cx={x + d * gap * 0.62} cy={y + k * gap} r={r} />))}</>;
/** A figure on its own, for a list. */
export const Icon = ({ n }: { n: number }) => <svg className="icon" viewBox="0 0 40 58" aria-hidden="true"><Dots n={n} x={20} y={7.5} gap={14.4} r={6} /></svg>;

/** Where a figure is: eight along the top, from right to left as it has always been written, then four, two and one. */
export function spot({ chart: c }: Shape, i: number) {
  const [level, first, many] = i < 8 ? [0, 0, 8] : i < 12 ? [1, 8, 4] : i < 14 ? [2, 12, 2] : [3, 14, 1];
  return { x: c.x + c.wide / 2 - (i - first + 0.5) * c.wide / many, y: c.y + level * c.step };
}

/** The book, with the figures that are known so far on the right-hand page, and anything else on the left. */
export function Book({ shape, chart, lit, row, chosen, onFigure, children, over, ...rest }: {
  shape: Shape; chart: (number | undefined)[]; lit?: number[]; /** a row of the first four to point at */ row?: number | null; chosen?: number | null; onFigure?: (i: number) => void; children?: React.ReactNode; over?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>) {
  const { w, h, chart: c } = shape, pc = (v: number, of: number) => `${v / of * 100}%`, right = spot(shape, 0), end = spot(shape, 3);
  return (
    <div className="book" data-tall={shape === TALL || undefined} style={{ aspectRatio: `${w} / ${h}` }} {...rest}>
      <img src={shape.art} width={w} height={h} alt="" />
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" data-picking={lit ? true : undefined}>
        {[8, 9, 10, 11, 12, 13, 14].filter((i) => chart[i] !== undefined).map((i) => {
          const to = spot(shape, i), [a, b] = from(i).map((j) => spot(shape, j)), y = a!.y + c.gap * 3 + c.r + 6, end = to.y - c.r - 6, mid = (y + end) / 2;
          return <path key={i} className="rule" data-lit={lit?.includes(i) || undefined} d={`M${a!.x} ${y}V${mid}H${b!.x}V${y}M${to.x} ${mid}V${end}`} />;
        })}
        {row != null && <rect className="ring" x={end.x - c.gap - c.r} y={right.y + row * c.gap - c.r - 2.5} width={right.x - end.x + 2 * (c.gap + c.r)} height={2 * c.r + 5} rx={c.r + 2.5} />}
        {chart.map((n, i) => n !== undefined && <g key={i} className="fig" data-lit={lit?.includes(i) || undefined}><Dots n={n} {...spot(shape, i)} gap={c.gap} r={c.r} /></g>)}
        {children}
      </svg>
      {onFigure && <ul className="spots">{chart.map((n, i) => { if (n === undefined) return null; const p = spot(shape, i); return (
        <li key={i} style={{ left: pc(p.x, w), top: pc(p.y + c.gap * 1.5, h), width: pc(c.wide / 8 * 0.96, w), height: pc(c.gap * 5.4, h) }}><button aria-label={`${place(i)}: ${figure(n).name}`} aria-pressed={chosen === i} onClick={() => onFigure(i)} /></li>); })}</ul>}
      {over}
    </div>
  );
}

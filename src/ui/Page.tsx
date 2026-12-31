import { useEffect, useReducer, useRef, useState } from 'react';
import { below, between } from '../core/dice';
import { figure, count } from '../core/figures';
import { APART, pairs, STRAY, type Mark } from '../core/marks';
import { act, done, NONE } from './act';
import { Book, useShape } from './Book';

const WAIT = 1200, LOOK = 1700, NTH = ['first', 'second', 'third', 'fourth'];

/** Somebody pokes sixteen rows of marks. Only how many there are counts, and only whether that is odd or even. */
export function Page({ head, question, onDone, leave }: { head: React.RefObject<HTMLHeadingElement | null>; question: string; onDone: (four: number[], counts: number[]) => void; leave: () => void }) {
  const shape = useShape(), { marks: m } = shape, [s, go] = useReducer(act, NONE), [held, hold] = useState(false), [help, setHelp] = useState(false), last = useRef<{ x: number; y: number } | null>(null);
  const at = done(s), row = s.rows[at] ?? [], full = at > 3, fig = full ? count(s.counts.slice(-4)) : null;
  // The row ends by itself when somebody stops.
  useEffect(() => { if (held || help || !row.length) return; const t = setTimeout(() => go('end'), WAIT); return () => clearTimeout(t); }, [held, help, row.length, at]);
  useEffect(() => { if (!full) return; const t = setTimeout(() => go('turn'), LOOK); return () => clearTimeout(t); }, [full]);
  useEffect(() => { if (s.made.length === 4) onDone(s.made, s.counts); }, [s.made.length]);
  // The jerboa is as likely to make an odd number as an even one.
  useEffect(() => {
    if (!help || full || s.made.length === 4) return;
    const n = 6 + below(8); let k = 0;
    const t = setInterval(() => { if (k < n) go({ x: 0.97 - k * 0.073 + between(-0.012, 0.012), y: between(-0.03, 0.03) }); else if (k > n + 5) go('end'); k++; }, 45);
    return () => clearInterval(t);
  }, [help, at, s.made.length]);

  const where = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(), k = shape.w / r.width; return { x: ((e.clientX - r.left) * k - m.x) / m.long, y: ((e.clientY - r.top) * k - m.y - at * m.step) / m.long }; };
  const next = () => { for (let k = 0; ; k++) { const x = 0.97 - (k % 18) * 0.055, y = [0, -STRAY, STRAY][Math.floor(k / 18) % 3]!; if (k > 53 || row.every((o) => Math.hypot(o.x - x, o.y - y) >= APART)) return { x, y: y + 0.004 * (k % 3) }; } };
  const spots = (row: Mark[], r: number) => row.map((o) => ({ x: m.x + o.x * m.long, y: m.y + r * m.step + o.y * m.long }));
  return (
    <div className="poking">
      <Book shape={shape} chart={s.made} tabIndex={0} role="button" aria-label="The page. Tap it to make a mark. The space bar makes one too, and Enter ends the row."
        onPointerDown={(e) => { if (e.button) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* tapping still works */ } const p = where(e); last.current = p; hold(true); go(p); }}
        onPointerMove={(e) => { if (!last.current) return; const p = where(e); if (Math.hypot(p.x - last.current.x, p.y - last.current.y) < APART * 1.5) return; last.current = p; go(p); }}
        onPointerUp={() => { last.current = null; hold(false); }} onPointerCancel={() => { last.current = null; hold(false); }}
        onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) go(next()); } if (e.key === 'Enter') { e.preventDefault(); go('end'); } }}>
        {[0, 1, 2, 3].map((r) => <path key={r} className="line" data-now={r === at || undefined} d={`M${m.x - 14} ${m.y + r * m.step + STRAY * m.long + 15}h${m.long + 28}`} />)}
        {s.rows.map((row, r) => {
          const p = spots(row, r), counted = r < at, { off, left } = pairs(row);
          return (
            <g key={`${s.made.length}-${r}`} className="marks" data-counted={counted || undefined}>
              {p.map((o, i) => <ellipse key={i} cx={o.x} cy={o.y} rx={m.long * 0.023} ry={m.long * (0.019 + (i * 7 % 5) * 0.001)} transform={`rotate(${i * 47 % 180} ${o.x} ${o.y})`} data-left={(counted && left.includes(i)) || undefined} />)}
              {counted && off.map(([a, b], k) => { const A = p[a]!, B = p[b]!; return <path key={a} className="pair" pathLength={1} style={{ animationDelay: `${k * 55}ms` }} d={`M${A.x} ${A.y - 11}Q${(A.x + B.x) / 2} ${Math.min(A.y, B.y) - 34} ${B.x} ${B.y - 11}`} />; })}
              {counted && <g className="tally">{(row.length & 1 ? [0] : [-1, 1]).map((d) => <circle key={d} cx={shape.tally + d * 15} cy={m.y + r * m.step} r={10} />)}</g>}
            </g>
          );
        })}
        {!s.counts.length && !row.length && <text className="ghost" x={m.x + m.long / 2} y={m.y + 7}>tap, tap, tap</text>}
      </Book>
      <div className="strip">
        <div><h1 ref={head} tabIndex={-1}>{question || 'Think of a question'}</h1>
          <p aria-live="polite">{fig !== null ? <><b>{figure(fig).name}.</b> That is your {NTH[s.made.length]} figure.</> : <><b>Figure {Math.min(4, s.made.length + 1)} of 4, row {Math.min(4, at + 1)} of 4.</b> {at === 0 && !s.made.length ? 'Poke the page as many times as you like, and do not count. When you stop, the row is counted for you.' : at === 1 && !s.made.length ? 'The marks went off in twos. One left is one dot, and two left are two. Now the next row.' : 'As many as you like.'}</>}</p></div>
        <p className="ways"><button className="go" disabled={full || !row.length || help} onClick={() => go('end')}>End this row</button> <button className="plain" disabled={help} onClick={() => setHelp(true)}>{help ? 'The jerboa is at it' : 'Let the jerboa do it'}</button> <button className="plain" onClick={leave}>Go back</button></p>
      </div>
    </div>
  );
}

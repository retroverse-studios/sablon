import { useState } from 'react';
import { canJudge, figure, FIGURES, inside, over, rows, slug } from '../core/figures';
import { HOUSES } from '../core/tell';
import { Icon } from './Book';

type Head = { head: React.RefObject<HTMLHeadingElement | null> };
const GOOD = ['The old books count it as a bad one.', 'The old books say that it is neither good nor bad.', 'The old books count it as a good one.'], many = (n: number) => (n === 1 ? 'one' : 'two');
const Go = ({ n }: { n: number }) => <a href={'#figure-' + slug(n)}>{figure(n).name}</a>;

/** All sixteen, and two of them to add. */
export function All({ head }: Head) {
  const [two, set] = useState<[number, number]>([12, 10]), [a, b] = two, sum = a ^ b;
  const pick = (k: 0 | 1) => <select value={two[k]} aria-label={k ? 'The second figure' : 'The first figure'} onChange={(e) => set(k ? [a, +e.target.value] : [+e.target.value, b])}>{FIGURES.map((f, n) => <option key={n} value={n}>{f.name}</option>)}</select>;
  return (
    <div className="page">
      <h1 ref={head} tabIndex={-1}>The sixteen figures</h1>
      <p>A figure is four rows, and each row is one dot or two. There are sixteen ways to do that, and these are all of them.</p>
      <ul className="sixteen">{FIGURES.map((f, n) => <li key={n}><a href={'#figure-' + slug(n)}><Icon n={n} /><b>{f.name}</b><small lang="la">{f.latin}</small></a></li>)}</ul>
      <section>
        <h2>Add two of them</h2>
        <p>Go down a row at a time. If the dots in the two rows come to an odd number, put down one. If they come to an even number, put down two. The whole chart is made this way.</p>
        <div className="adder"><div><Icon n={a} />{pick(0)}</div><div className="sign" aria-hidden="true">+</div><div><Icon n={b} />{pick(1)}</div><div className="sign" aria-hidden="true">=</div><div aria-live="polite"><Icon n={sum} /><Go n={sum} /></div></div>
        <table className="rows"><tbody>{rows(a).map((r, i) => { const s = rows(b)[i]!; return <tr key={i}><td>Row {i + 1}</td><td>{many(r)} and {many(s)} is {r + s}</td><td>{(r + s) % 2 ? 'odd, so one' : 'even, so two'}</td></tr>; })}</tbody></table>
        <p>Add a figure to itself, and every row is even, so you get the People. Add the People to anything, and nothing changes. A computer adds ones and noughts in the same way, and has a name for it: exclusive or.</p>
      </section>
      <section>
        <h2>The names</h2>
        <p>These are the names that Latin books gave them, in English and in Latin. They have Arabic names as well, and those are older. We have not found a list that we trust to say which name goes with which figure. If you know of one, <a href="https://github.com/retroverse-studios/sablon/issues">please tell us</a>.</p>
      </section>
    </div>
  );
}

/** One figure. */
export function One({ n, head }: Head & { n: number }) {
  const f = figure(n), dots = rows(n).reduce((a, b) => a + b, 0), kin = [over(n) !== n && ([over(n), 'on its head'] as const), [inside(n), 'with one dot for two, and two for one'] as const].filter((k) => k !== false);
  return (
    <article className="page one">
      <div className="big"><Icon n={n} /><p lang="la">{f.latin}</p><p><a href="#figures">All sixteen</a></p></div>
      <div>
        <h1 ref={head} tabIndex={-1}>{f.name}</h1>
        <p className="lead">{f.means}</p>
        <p>{f.is} {GOOD[f.good]}</p>
        <dl><div><dt>Good for</dt><dd>{f.for}</dd></div><div><dt>Not so good for</dt><dd>{f.not}</dd></div>
          <div><dt>As the Judge</dt><dd>{canJudge(n) ? `It has ${dots} dots, which is even, so it can be the Judge. It is in one chart out of every eight.` : `It never is. It has ${dots} dots, and the Judge always has an even number.`}</dd></div></dl>
        <blockquote><p>{f.asked}</p><p className="words">{f.told}</p></blockquote>
        <h2>Its relations</h2>
        <p className="kin">{kin.map(([k, how]) => <a key={how} href={'#figure-' + slug(k)}><Icon n={k} /><span>{figure(k).name}, {how}</span></a>)}</p>
        <h2>In the twelve houses</h2>
        <p>What it says in the longer reading, in the part of your life that each house is about. The lines are ours, from what the figure usually means.</p>
        <dl>{HOUSES.map((h, i) => <div key={h.name}><dt>{i + 1}. {h.name}</dt><dd>{h.says[n]}</dd></div>)}</dl>
      </div>
    </article>
  );
}

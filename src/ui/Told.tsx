import { useEffect, useState } from 'react';
import { figure, from, how, place, slug } from '../core/figures';
import { houses, tell } from '../core/tell';
import { VOICES, type Voice } from '../core/voices';
import { Book, Dots, Icon, useShape, type Shape } from './Book';

const LAST = 11, PACE = 1900;

/** A figure in the chart: what it is called, how it was made, and what the old books say. */
function About({ f, i, counts }: { f: number[]; i: number; counts?: number[] }) {
  const n = figure(f[i]!);
  return <div className="about"><Icon n={f[i]!} /><div><h3>{n.name} <small lang="la">{n.latin}</small></h3><p><b>{place(i)}.</b> {how(f, i, counts)}</p><p>{n.means} <a href={'#figure-' + slug(f[i]!)}>More about it</a></p></div></div>;
}

/** The sum, large, on the left-hand page, as the chart has it: the one at the right was made first. */
function Sum({ f, i, shape: { leaf: l } }: { f: number[]; i: number; shape: Shape }) {
  if (i < 4) return null;
  if (i < 8) return <g className="sum"><g className="new"><Dots n={f[i]!} x={l.x} y={l.y + 70} gap={l.gap * 1.25} r={l.gap * 0.42} /></g></g>;
  const [a, b] = from(i) as [number, number], y = l.y + 90, d = l.wide * 0.33, mid = y + l.gap * 1.5 + 15;
  return <g className="sum"><Dots n={f[b]!} x={l.x - d} y={y} gap={l.gap} r={l.gap * 0.36} /><text x={l.x - d / 2} y={mid}>+</text><Dots n={f[a]!} x={l.x} y={y} gap={l.gap} r={l.gap * 0.36} /><text x={l.x + d / 2} y={mid}>=</text><g className="new"><Dots n={f[i]!} x={l.x + d} y={y} gap={l.gap} r={l.gap * 0.36} /></g></g>;
}

/** A reading: the chart adding itself up, and what it comes to. */
export function Told({ head, four, counts, film, question, again, voice, onVoice, children }: {
  head: React.RefObject<HTMLHeadingElement | null>; four: number[]; counts?: number[]; film: boolean; question: string; again: () => void; voice: Voice; onVoice: (v: Voice) => void; children: React.ReactNode;
}) {
  const shape = useShape(), { leaf: l } = shape, told = tell(four, voice), f = told.figures;
  const [step, setStep] = useState(film ? 0 : LAST), [rest, setRest] = useState(!film), [still, setStill] = useState(false), [part, setPart] = useState<number | null>(null), [chosen, choose] = useState<number | null>(null), [copied, setCopied] = useState(''), [long, setLong] = useState(false);
  useEffect(() => { if (rest || still) return; const t = setTimeout(() => (step < LAST ? setStep(step + 1) : setRest(true)), step === 0 || step === LAST ? 1500 : PACE); return () => clearTimeout(t); }, [step, rest, still]);
  useEffect(() => { if (film && rest) head.current?.focus({ preventScroll: true }); }, [rest]);
  const copy = () => navigator.clipboard.writeText(location.href).then(() => setCopied('Copied.'), () => setCopied('Copy the address at the top of the browser.'));
  const now = 3 + step, p = part === null ? null : told.parts[part]!, move = (by: number) => { setStill(true); if (step + by > LAST) setRest(true); else setStep(Math.max(0, step + by)); };
  const lit = rest ? (chosen !== null ? [chosen, ...from(chosen)] : p ? (p.at === null ? [14, 0] : [p.at]) : undefined) : step === 0 ? [0, 1, 2, 3] : [now, ...from(now)];
  const row = rest ? (chosen !== null && chosen > 3 && chosen < 8 ? chosen - 4 : null) : now > 3 && now < 8 ? now - 4 : null, judge = figure(f[14]!);
  return (
    <article className={rest ? 'reading' : 'poking'}>
      <div className="where">
        <Book shape={shape} chart={f.map((n, i) => (i <= now ? n : undefined))} lit={lit} row={row} chosen={chosen} onFigure={rest ? (i) => { setPart(null); choose(chosen === i ? null : i); } : undefined}>
          {rest ? <g className="verdict"><text className="tiny" x={l.x} y={l.y}>THE JUDGE</text><Dots n={f[14]!} x={l.x} y={l.y + 48} gap={l.gap} r={l.gap * 0.36} /><text x={l.x} y={l.y + 100 + l.gap * 3.6}>{judge.name}</text></g> : <Sum f={f} i={now} shape={shape} />}
        </Book>
        {rest && <div className="look" aria-live="polite">{chosen !== null ? <About f={f} i={chosen} counts={counts} /> : p && p.at !== null ? <About f={f} i={p.at} counts={counts} /> : <p>Tap a figure to see what it means, and how it was made.</p>}</div>}
      </div>
      {!rest && <div className="strip">
        <p aria-live="polite">{step === 0 ? <><b>Those are your four figures.</b> From here on, nobody chooses anything. It is all adding.</> : <><b>{figure(f[now]!).name}.</b> {now === 14 ? 'That is the Judge. ' : ''}{now < 9 ? how(f, now) : how(f, now).replace(/, added.*/, ', added.')}</>}</p>
        <p className="ways"><button className="go" onClick={() => setStill(!still)}>{still ? 'Go on' : 'Stop'}</button> <button className="plain" disabled={step === 0} onClick={() => move(-1)}>A step back</button> <button className="plain" onClick={() => move(1)}>{step === LAST ? 'Read it' : 'A step on'}</button> {step < LAST && <button className="plain" onClick={() => { setStep(LAST); setRest(true); }}>Go to the Judge</button>}</p>
      </div>}
      <div className="told" hidden={!rest}>
        <p className="voice"><label>Who tells it <select value={voice} onChange={(e) => onVoice(e.target.value as Voice)}>{Object.entries(VOICES).map(([v, o]) => <option key={v} value={v}>{o.label}</option>)}</select></label><span>{VOICES[voice].by}</span></p>
        {question && <p className="question">{question}</p>}
        <h1 ref={head} tabIndex={-1}>{told.answer}</h1>
        <ol className="parts">{told.parts.map((q, i) => (
          <li key={q.name}><button aria-pressed={part === i} onClick={() => { choose(null); setPart(part === i ? null : i); }}><Icon n={q.n} /><span><span className="name">{q.name}: {figure(q.n).name}</span><span className="words">{q.says}</span><span className="small">{q.why}</span></span></button></li>
        ))}</ol>
        <p className="small">{told.because} That is where the answer comes from. The sums are exact, and the meanings are only old.</p>
        <section className="long" data-open={long || undefined}>
          <h2>The longer reading</h2>
          <p>In the 1500s and after, some readers put the first twelve figures into twelve houses, which came from astrology. So the chart had something to say about everything, whatever it was that you had asked.</p>
          {long ? <><ol className="houses">{houses(f, voice).map((h, i) => (
            <li key={h.name}><button aria-pressed={chosen === i} onClick={() => { setPart(null); choose(chosen === i ? null : i); }}><Icon n={h.n} /><span><span className="name">{i + 1}. {h.name}: {figure(h.n).name}</span><span className="says">{h.words}</span><span className="small">{h.about}.{h.also.length > 0 && ` It has the same figure as house ${h.also.join('; and house ')}.`} {h.note}</span></span></button></li>
          ))}</ol><p className="small tie">When the same figure turns up in two houses, the old readers took it that the two had something to do with each other.</p></>
            : <p className="after"><button className="plain" onClick={() => setLong(true)}>Read all twelve houses</button></p>}
        </section>
        {children}
        <p className="after"><button className="plain" onClick={copy}>Copy a link to this</button> <button className="plain" onClick={() => print()}>Print it</button> <button className="plain" onClick={again}>Ask something else</button> <span role="status">{copied}</span></p>
        <ul className="paper">{[...new Set(told.parts.map((q) => q.n))].map((n) => <li key={n}><b>{figure(n).name}</b> ({figure(n).latin}). {figure(n).means}</li>)}</ul>
        <p className="small after">Private, unless you share it. The link holds your four figures, in a part that a browser does not send to any server. Your question and your note are not in it.</p>
      </div>
    </article>
  );
}

import { useState } from 'react';
import { figure } from '../core/figures';
import { ASKED } from '../core/shelf';

const NTH = ['First', 'Second', 'Third', 'Fourth'];
/** Marks that somebody made on paper, or in sand: which of the sixteen rows were odd. */
export function Own({ head, question, ask, onRead }: { head: React.RefObject<HTMLHeadingElement | null>; question: string; ask: (q: string) => void; onRead: (four: number[]) => void }) {
  const [four, set] = useState([0, 0, 0, 0]);
  return (
    <form className="page own" onSubmit={(e) => { e.preventDefault(); onRead(four); }}>
      <h1 ref={head} tabIndex={-1}>Marks you made yourself</h1>
      <p>Make sixteen rows of marks with a pencil, or a stick and some sand. Do not count as you go. Then cross each row off in twos, from the right. If one mark is left the row is odd, and that is one dot. If two are left, it is even, and that is two.</p>
      <label className="asked">What did you ask? <input value={question} maxLength={ASKED} autoComplete="off" onChange={(e) => ask(e.target.value)} /></label>
      <p>Tap the rows that were odd. The first figure goes at the right, as it always has.</p>
      <div className="four">{four.map((n, i) => (
        <fieldset key={i}><legend>{NTH[i]}</legend>
          {[8, 4, 2, 1].map((b, r) => <button key={b} type="button" aria-pressed={!!(n & b)} aria-label={`${NTH[i]} figure, row ${r + 1}: ${n & b ? 'odd, one dot' : 'even, two dots'}`} onClick={() => set(four.map((v, k) => (k === i ? v ^ b : v)))}><i />{!(n & b) && <i />}</button>)}
          <p>{figure(n).name}</p></fieldset>
      ))}</div>
      <p><button className="go">Add them up</button></p>
    </form>
  );
}

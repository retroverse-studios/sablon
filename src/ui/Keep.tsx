import { useEffect, useRef } from 'react';
import { ASKED, NOTE } from '../core/shelf';

/** Keep a reading, with the question and a note. `leaving` is on when somebody is about to go and leave a note behind. */
export function Keep({ question, ask, note, write, saved, changed, said, leaving, save, leave }: {
  question: string; ask: (q: string) => void; note: string; write: (n: string) => void;
  saved: boolean; changed: boolean; said: string; leaving: boolean; save: () => void; leave: () => void;
}) {
  const warn = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (leaving) { warn.current?.focus({ preventScroll: true }); warn.current?.scrollIntoView({ block: 'center' }); } }, [leaving]);
  return (
    <form className="keep" onSubmit={(e) => { e.preventDefault(); save(); }}>
      {note.trim() && <p className="paper">{note}</p>}
      <h2>{saved ? 'You kept this reading' : 'Keep this reading'}</h2>
      <label>What you asked
        <input value={question} maxLength={ASKED} autoComplete="off" onChange={(e) => ask(e.target.value)} />
      </label>
      <label>A note
        <textarea value={note} maxLength={NOTE} rows={4} onChange={(e) => write(e.target.value)} />
      </label>
      <p className="small">What it made you think of, or later, how things went. It is kept in this browser and sent nowhere.</p>
      {leaving
        ? <p className="warn" ref={warn} tabIndex={-1} role="alert">What you wrote is not saved. <button className="go">Save it</button> <button type="button" className="plain" onClick={leave}>Leave without it</button></p>
        : <p className="files"><button className="go" disabled={saved && !changed}>{saved ? 'Save the changes' : 'Save'}</button> <span role="status">{said}</span></p>}
    </form>
  );
}

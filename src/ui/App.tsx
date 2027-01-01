import { useEffect, useRef, useState } from 'react';
import { bySlug, figure } from '../core/figures';
import { link, unlink } from '../core/link';
import { put, read as shelf, type Saved } from '../core/shelf';
import { title } from '../core/tell';
import { voiced, type Voice } from '../core/voices';
import { All, One } from './Figures';
import { Front } from './Front';
import { Keep } from './Keep';
import { Own } from './Own';
import { Page } from './Page';
import { Shelf } from './Shelf';
import { Told } from './Told';

const CODE = 'https://github.com/retroverse-studios/sablon', TITLE = document.title, VOICE = 'sablon-voice';
/** What is written and not saved. The browser keeps it with this page of its history. */
type Draft = { id: string | null; asked: string; note: string };
/** A reading. Its code is made once, because a link is scrambled afresh each time. How many marks there were is known only just after they are made: a link does not hold it. */
type Open = { four: number[]; code: string; film: boolean; counts?: number[] };
/** A page that is not a reading: a figure's number, or one of the others. */
type Place = 'own' | 'figures' | number | null;
const placeFor = (t: string): Place => { if (t === 'own' || t === 'figures') return t; const n = t.startsWith('figure-') ? bySlug(t.slice(7)) : -1; return n < 0 ? null : n; };
/** A browser may refuse to say what it has stored. */
const stored = (): Saved[] => { try { return shelf(localStorage); } catch { return []; } };

/** Who told the last one. */
const teller = (): Voice => { try { const v = localStorage.getItem(VOICE); return voiced(v) ? v : 'house'; } catch { return 'house'; } };

export function App() {
  const [voice, setVoice] = useState(teller);
  const [way, setWay] = useState(false), [open, setOpen] = useState<Open | null>(null), [question, ask] = useState(''), [list, setList] = useState(stored);
  const [kept, setKept] = useState<Saved | null>(null), [note, setNote] = useState(''), [said, say] = useState(''), [leaving, setLeaving] = useState(false), [trouble, setTrouble] = useState(''), [place, setPlace] = useState<Place>(() => placeFor(location.hash.slice(1)));
  const top = useRef<HTMLHeadingElement>(null);

  const clear = () => { setOpen(null); setWay(false); ask(''); setKept(null); setNote(''); say(''); setLeaving(false); setTrouble(''); };
  const lay = (four: number[], code: string, mine: Saved | null) => { clear(); setOpen({ four, code, film: false }); setKept(mine); ask(mine?.asked ?? ''); setNote(mine?.note ?? ''); };
  // A link with a reading in it, from the cartridge or from a friend, or one that was saved here.
  useEffect(() => {
    const go = () => {
      const code = location.hash.slice(1), to = placeFor(code), four = unlink(code); setPlace(to); if (to !== null) { clear(); return; }
      if (!four) { clear(); if (code) setTrouble('That link does not hold a reading this page knows. Part of it may be missing.'); return; }
      const had = history.state as Draft | null;
      lay(four, code, stored().find((r) => (had ? r.id === had.id : r.code === code)) ?? null);
      if (had) { ask(had.asked); setNote(had.note); }
    };
    go(); addEventListener('popstate', go);
    return () => removeEventListener('popstate', go);
  }, []);
  // Not at every key: some browsers count.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => history.replaceState({ id: kept?.id ?? null, asked: question, note } satisfies Draft, ''), 300);
    return () => clearTimeout(t);
  }, [open, kept, question, note]);
  const film = open?.film;
  useEffect(() => { if (!film) { if (way || open || place !== null) top.current?.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); } }, [way, open?.code, place]);
  useEffect(() => { document.title = typeof place === 'number' ? `${figure(place).name}: SABLON` : place ? `${place === 'own' ? 'Marks you made yourself' : 'The sixteen figures'}: SABLON` : open ? `${title(open.four, voice)}: SABLON` : TITLE; }, [open, place, voice]);

  const show = (four: number[], film: boolean, counts?: number[]) => {
    const code = link(four);
    history.pushState({ id: null, asked: question, note: '' } satisfies Draft, '', '#' + code);
    setPlace(null); setOpen({ four, code, film, counts });
  };
  const leave = () => { if (location.hash) history.pushState(null, '', location.pathname + location.search); setPlace(null); clear(); };
  // Going on to another question does not drop a note without asking.
  const loose = note.trim() !== (kept?.note ?? '') || (kept !== null && question.trim() !== kept.asked);
  const again = () => { if (open && loose) setLeaving(true); else leave(); };
  const save = () => {
    try {
      const one = put(localStorage, { id: kept?.id ?? null, code: open!.code, asked: question, note });
      setKept(one); ask(one.asked); setNote(one.note); setList(stored()); setLeaving(false); say('Saved in this browser.');
    } catch { setLeaving(false); say('This browser will not store anything for this page, so it cannot be saved. You can still copy the link.'); }
  };
  const typed = () => { say(''); setLeaving(false); };

  return (
    <>
      <header className="bar">
        <button className="brand" onClick={again}>SABLON</button>
        {!way && !open && place === null && list.length > 0 && <button className="plain" onClick={() => document.getElementById('readings')?.scrollIntoView()}>Your readings ({list.length})</button>}
        <a href="#figures" aria-current={place === 'figures' ? 'page' : undefined}>Figures</a>
        <a href="https://sablon-2600.retroverse.studio/">Atari version</a>
      </header>
      <main>
        {trouble && <p className="trouble" role="alert">{trouble}</p>}
        {place === 'figures' ? <All head={top} /> : typeof place === 'number' ? <One key={place} n={place} head={top} /> : place === 'own' ? <Own head={top} question={question} ask={ask} onRead={(four) => show(four, true)} /> : open ? (
          <Told key={open.code} head={top} {...open} question={question} again={again} voice={voice} onVoice={(v) => { setVoice(v); try { localStorage.setItem(VOICE, v); } catch { /* then it is for this visit only */ } }}>
            <Keep question={question} ask={(q) => { ask(q); typed(); }} note={note} write={(n) => { setNote(n); typed(); }} saved={kept !== null} changed={loose} said={said} leaving={leaving} save={save} leave={leave} />
          </Told>
        ) : way ? <Page head={top} question={question} onDone={(four, counts) => show(four, true, counts)} leave={leave} />
          : <Front question={question} ask={ask} begin={() => setWay(true)} shelf={<Shelf list={list} onList={setList} onOpen={(r) => { history.pushState({ id: r.id, asked: r.asked, note: r.note } satisfies Draft, '', '#' + r.code); lay(unlink(r.code)!, r.code, r); }} />} />}
      </main>
      <footer>
        <p>It is for fun. The sums are exact, and there is no scientific evidence that marks on a page tell anybody anything. Nothing here predicts anything. Mistakes may remain. If you find one, please <a href="https://github.com/retroverse-studios/sablon/issues">tell us</a>.</p>
        <p>SABLON is made by <a href="https://retroverse.studio/">RetroVerse Studios</a> with the help of generative AI models, the paintings included. <a href={CODE + '/blob/main/AI-USE.md'}>How AI was used</a>. It is free, and <a href={CODE}>the code is open</a>. It is one of <a href="https://fortune.retroverse.studio/">the Fortune Machines</a>.</p>
      </footer>
    </>
  );
}

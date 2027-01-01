import { canJudge, FIGURES } from './figures';
import words from './words.json';

/** Who tells it. The same ten as in the other Fortune Machines, with the cartridge's own voice and a straight one. The figures and the answer are the same in all of them. */
export const VOICES = {
  house: { label: 'House voice', by: '' },
  straight: { label: 'Straight, no jokes', by: 'Told straight.' },
  pirate: { label: 'Pirate captain', by: 'Told by a pirate captain.' },
  bard: { label: 'Shakespearean player', by: 'Told by a Shakespearean player.' },
  bubble: { label: 'Bubblegum bestie', by: 'Told by a bubblegum bestie.' },
  professor: { label: 'Emeritus professor', by: 'Told by an emeritus professor.' },
  politician: { label: 'Campaigning politician', by: 'Told by a campaigning politician.' },
  noir: { label: 'Noir detective', by: 'Told by a noir detective.' },
  grandma: { label: 'Loving grandmother', by: 'Told by a loving grandmother.' },
  sportscaster: { label: 'Sports commentator', by: 'Told by a sports commentator.' },
  robot: { label: 'Extremely literal robot', by: 'Told by an extremely literal robot.' },
  dj: { label: 'Late-night cosmic DJ', by: 'Told by a late-night cosmic DJ.' },
};
export type Voice = keyof typeof VOICES;
export const voiced = (v: unknown): v is Voice => typeof v === 'string' && Object.hasOwn(VOICES, v);

/** How many lines each part has. The first four have one for each figure, in the order of their numbers, and only eight figures can be the Judge. */
export const PARTS = { past: 16, next: 16, judge: 8, you: 16, answers: 9 };
/** says is for the four places, then the figure. answers is for the Judge, bad to good, then the Witnesses, bad to good. */
export interface Words { says: (string | null)[][]; answers: string[][] }

/** A voice is a text file: a line starting with # names a part, and its lines are under it. */
export function parse(text: string): Record<keyof typeof PARTS, string[]> {
  const w = { past: [], next: [], judge: [], you: [], answers: [] } as Record<keyof typeof PARTS, string[]>;
  let part: string[] | undefined;
  for (const line of text.split('\n').map((l) => l.trim())) {
    if (line.startsWith('# ')) part = w[line.slice(2) as keyof typeof PARTS];
    else if (line) part?.push(line);
  }
  return w;
}
const files = import.meta.glob<string>('./voices/*.txt', { query: '?raw', import: 'default', eager: true });
function told(v: string): Words {
  const p = parse(files[`./voices/${v}.txt`] ?? ''), judges = FIGURES.map((_, n) => n).filter(canJudge);
  return { says: [p.past, p.next, FIGURES.map((_, n) => p.judge[judges.indexOf(n)] ?? null), p.you], answers: [0, 3, 6].map((i) => p.answers.slice(i, i + 3)) };
}
const ALL = Object.fromEntries(Object.keys(VOICES).map((v) => [v, v === 'house' ? { says: words.says, answers: words.answers } : told(v)])) as Record<Voice, Words>;
export const voice = (v: Voice): Words => ALL[v];

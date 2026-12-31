import { chart, figure } from './figures';
import words from './words.json';

export interface Part { name: string; /** where in the chart it is, or null for the sixteenth, which is not in it */ at: number | null; n: number; says: string; why: string }
export interface Told { figures: number[]; parts: Part[]; answer: string; because: string }
const says = words.says as (string | null)[][], KIND = ['a bad figure', 'neither good nor bad', 'a good figure'];

/** What a chart comes to. The words and the rule for the answer are the cartridge's. */
export function tell(four: number[]): Told {
  const figures = chart(four), [right, left, judge] = figures.slice(12) as [number, number, number], good = (n: number) => figure(n).good, both = good(right) + good(left), w = both < 2 ? 0 : both > 2 ? 2 : 1;
  const part = (k: number, name: string, at: number | null, n: number, why: string): Part => ({ name, at, n, says: says[k]![n]!, why });
  return {
    figures, answer: words.answers[good(judge)]![w]!,
    because: `In the old books the Judge is ${KIND[good(judge)]} here. The right Witness is ${KIND[good(right)]}, and the left is ${KIND[good(left)]}.`,
    parts: [
      part(0, 'Past', 12, right, 'The right Witness: what is behind the question.'),
      part(1, 'Next', 13, left, 'The left Witness: what is in front of it.'),
      part(2, 'The Judge', 14, judge, 'What it all adds up to.'),
      part(3, 'You', null, judge ^ figures[0]!, 'The Judge and your first figure, added: how it leaves you.'),
    ],
  };
}
/** What a reading comes to, in a few words. */
export const title = (four: number[]) => { const t = tell(four); return `${figure(t.figures[14]!).name}. ${t.answer}`; };

export interface House { name: string; about: string; note: string; says: string[] }
export const HOUSES = words.houses as House[];
/** The longer reading: the first twelve figures, one in each house. The same figure in two houses ties them together, so it says which others have it too. */
export const houses = (figures: number[]) => HOUSES.map((h, i) => ({ ...h, n: figures[i]!, words: h.says[figures[i]!]!, also: HOUSES.flatMap((o, k) => (k !== i && figures[k] === figures[i] ? [`${k + 1}, ${o.name}`] : [])) }));

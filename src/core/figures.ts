import words from './words.json';

/** A figure is a number from 0 to 15. It has a bit for each of its four rows, the top one the highest: 1 is one dot, and 0 is two. */
export interface Figure { name: string; latin: string; means: string; good: number; is: string; for: string; not: string; asked: string; told: string }
export const FIGURES = words.figures as Figure[];
export const figure = (n: number) => FIGURES[n]!;
/** A figure's part of an address, and back again. */
export const slug = (n: number) => figure(n).name.toLowerCase().replace(/[’']/g, '').replace(/ /g, '-');
export const bySlug = (t: string) => FIGURES.findIndex((_, n) => slug(n) === t);
/** The same figure standing on its head, and the one with a dot wherever this has two. */
export const over = (n: number) => ((n & 1) << 3) | ((n & 2) << 1) | ((n & 4) >> 1) | (n >> 3);
export const inside = (n: number) => n ^ 15;
/** Only a figure with an even number of dots can be the Judge. */
export const canJudge = (n: number) => rows(n).reduce((a, b) => a + b, 0) % 2 === 0;
/** How many dots each row has. */
export const rows = (n: number) => [8, 4, 2, 1].map((b) => (n & b ? 1 : 2));
/** The figure that four rows of marks make. All that counts is whether each is odd or even. */
export const count = (marks: number[]) => marks.reduce((v, m) => v * 2 + (m & 1), 0);

/**
 * All fifteen: the four that were poked, the four made from their rows, and then each pair added. Adding two rows
 * leaves one dot if the number is odd, which is what ^ does. 12 and 13 are the Witnesses, and 14 is the Judge.
 */
export function chart(four: number[]): number[] {
  const f = [...four];
  for (let r = 0; r < 4; r++) f.push(four.reduce((v, m) => v * 2 + ((m >> (3 - r)) & 1), 0));
  for (let i = 0; i < 14; i += 2) f.push(f[i]! ^ f[i + 1]!);
  return f;
}
/** Which figures the one in this place was made from. None for the four that were poked, and all four of them for the next four. */
export const from = (i: number): number[] => (i < 4 ? [] : i < 8 ? [0, 1, 2, 3] : [2 * (i - 8), 2 * (i - 8) + 1]);
const NTH = ['first', 'second', 'third', 'fourth'], ROW = ['top', 'second', 'third', 'bottom'];
/** What a place in the chart is called. */
export const place = (i: number) => (i < 4 ? `Your ${NTH[i]} figure` : i < 8 ? `The ${NTH[i - 4]} one made from the rows` : i < 12 ? `The ${NTH[i - 8]} sum` : i === 12 ? 'The right Witness' : i === 13 ? 'The left Witness' : 'The Judge');
/** How the figure in this place was made, in words. */
export function how(f: number[], i: number, counts?: number[]): string {
  if (i < 4) return counts ? `You made ${counts.slice(i * 4, i * 4 + 4).join(', ').replace(/, (\d+)$/, ' and $1')} marks. Odd is one dot, and even is two.` : 'It came from four rows of marks. Odd is one dot, and even is two.';
  if (i < 8) return `It is the ${ROW[i - 4]} rows of your four figures, one under another.`;
  const [a, b] = from(i) as [number, number];
  return `${figure(f[a]!).name} and ${figure(f[b]!).name}, added a row at a time. An odd number of dots leaves one, and an even number leaves two.`;
}

import { describe, expect, it } from 'vitest';
import { bySlug, canJudge, chart, count, figure, FIGURES, from, how, inside as flip, over, rows, slug } from '../src/core/figures';
import { link, unlink } from '../src/core/link';
import { APART, pairs, poke, STRAY, type Mark } from '../src/core/marks';
import { inside, KEY, merge, pack, put, read, take } from '../src/core/shelf';
import { houses, HOUSES, tell } from '../src/core/tell';
import { parse, PARTS, voice, voiced, VOICES, type Voice } from '../src/core/voices';
import { act } from '../src/ui/act';
import cartridge from './cartridge.json';

const four = (n: number) => [n >> 12, (n >> 8) & 15, (n >> 4) & 15, n & 15];
const box = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe('the sum', () => {
  it('says what the cartridge says, for all 65,536 charts, and makes the same links', async () => {
    let all = '';
    for (let n = 0; n < 65536; n++) { const f = four(n), t = tell(f); all += JSON.stringify([link(f, [n % 10, (n >> 4) % 10, (n >> 8) % 10]), chart(f), t.answer, t.parts.map((p) => [p.name, figure(p.n).name, p.says])]) + '\n'; }
    const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(all));
    expect([...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('')).toBe(cartridge.all);
  });
  it('always leaves a Judge with an even number of dots', () => { for (let n = 0; n < 65536; n += 7) expect(rows(chart(four(n))[14]!).reduce((a, b) => a + b, 0) % 2).toBe(0); });
  it('makes one dot of an odd row and two of an even one', () => { expect(rows(count([9, 6, 11, 8]))).toEqual([1, 2, 1, 2]); expect(FIGURES).toHaveLength(16); });
  it('can say how every figure was made', () => { const f = chart([1, 2, 3, 4]); f.forEach((_, i) => expect(how(f, i)).not.toMatch(/undefined/)); expect(from(14)).toEqual([12, 13]); expect(how(f, 0, [3, 4, 5, 6])).toMatch('3, 4, 5 and 6 marks'); });
});
describe('the figures', () => {
  it('have a page each', () => { FIGURES.forEach((f, n) => { expect(bySlug(slug(n))).toBe(n); for (const t of [f.is, f.for, f.not, f.asked, f.told]) expect(t).toBeTruthy(); }); expect(slug(bySlug('the-dragons-head'))).toBe('the-dragons-head'); });
  it('turn over and inside out', () => FIGURES.forEach((_, n) => { expect(rows(over(n))).toEqual(rows(n).reverse()); expect(rows(flip(n))).toEqual(rows(n).map((r) => 3 - r)); }));
  it('can be the Judge in eight cases, each in the same number of charts', () => { const n = Array(16).fill(0) as number[]; for (let i = 0; i < 65536; i++) n[chart(four(i))[14]!]!++; expect(n).toEqual(FIGURES.map((_, k) => (canJudge(k) ? 8192 : 0))); });
});
describe('the longer reading', () => {
  it('has a line of its own for every figure in every house', () => { const all = HOUSES.flatMap((h) => h.says); expect(all).toHaveLength(192); expect(new Set(all).size).toBe(192); });
  it('takes the first twelve figures, and says which houses share one', () => {
    const f = chart([10, 10, 3, 4]), h = houses(f); expect(h.map((x) => x.n)).toEqual(f.slice(0, 12)); expect(h[0]!.also).toContain('2, Money'); expect(h[1]!.also).toContain('1, You');
    h.forEach((x, i) => expect(x.also.length).toBe(f.slice(0, 12).filter((n) => n === f[i]).length - 1));
  });
});
describe('the voices', () => {
  const who = (Object.keys(VOICES) as Voice[]).filter((v) => v !== 'house'), files = import.meta.glob<string>('../src/core/voices/*.txt', { query: '?raw', import: 'default', eager: true });
  it('have every line, and no two the same', () => {
    expect(Object.keys(files)).toHaveLength(who.length);
    for (const v of who) {
      const p = parse(files[`../src/core/voices/${v}.txt`]!), all = Object.values(p).flat();
      for (const [k, n] of Object.entries(PARTS)) expect(p[k as keyof typeof PARTS], `${v}, ${k}`).toHaveLength(n);
      expect(new Set(all).size, v).toBe(65); for (const l of all) { expect(l.length, l).toBeLessThan(76); expect(l).not.toMatch(/[–—#]/); }
    }
  });
  it('give the same answer as the house voice: yes, no or either', () => {
    const NO = /^(no|nay|nope|noo+)\b|\bnot\b|\bnay\b|no is more/i, YES = /^(yes|aye)\b/i;
    for (const v of Object.keys(VOICES) as Voice[]) voice(v).answers.flat().forEach((a, i) => { if (i === 4) return expect(a, v).toMatch(/either|draw|yes or no|evenly|too close|coin/i); const no = [0, 1, 3].includes(i); expect(a, v).toMatch(no ? NO : YES); });
  });
  it('tell every chart, with the same figures', () => {
    for (const v of who) for (let n = 0; n < 65536; n += 97) { const a = tell(four(n)), b = tell(four(n), v); expect(b.figures).toEqual(a.figures); expect(b.because).toBe(a.because); expect(b.answer).toBeTruthy(); b.parts.forEach((p, i) => { expect(p.says).toBeTruthy(); expect(p.n).toBe(a.parts[i]!.n); }); }
  });
  it('have a straight one that gives the plain meanings in the houses', () => { const f = tell([1, 2, 3, 4]).figures; houses(f, 'straight').forEach((h) => expect(h.words).toBe(figure(h.n).means)); expect(houses(f, 'pirate')).toEqual(houses(f)); });
  it('are only these', () => { expect(voiced('pirate')).toBe(true); for (const v of ['', 'toString', null, 3]) expect(voiced(v)).toBe(false); });
});
describe('a link', () => {
  it('from the cartridge opens here', () => { for (const [code, f] of cartridge.links) expect(unlink(code as string)).toEqual(f); });
  it('comes back as it went', () => { for (let n = 0; n < 65536; n += 13) expect(unlink(link(four(n)))).toEqual(four(n)); });
  it('that is broken is turned away', () => { for (const t of ['', '123', '1234567890a', '999999999999', link([1, 2, 3, 4], [0, 0, 0]).slice(1)]) expect(unlink(t)).toBeNull(); });
});
describe('the marks', () => {
  it('can always be told apart, wherever somebody pokes', () => {
    for (const [x, y] of [[0.5, 0], [0, 0], [2, 3], [0.5, 0.06]] as const) {
      const row: Mark[] = []; for (let k = 0; k < 200; k++) { const m = poke(row, x, y); if (!m) break; row.push(m); }
      expect(row.length).toBeGreaterThan(24); expect(row.length).toBeLessThan(200);
      row.forEach((a, i) => { expect(Math.abs(a.y)).toBeLessThanOrEqual(STRAY); row.slice(0, i).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(APART)); });
    }
  });
  it('go off in twos and leave one or two', () => { for (let n = 1; n < 20; n++) { const p = pairs(Array.from({ length: n }, (_, i) => ({ x: i / 20, y: 0 }))); expect(p.left).toHaveLength(n % 2 ? 1 : 2); expect(p.off.length * 2 + p.left.length).toBe(n); expect(p.left).toContain(0); } });
  it('make four figures out of sixteen rows, and an empty row does not count', () => {
    let s = { rows: [[]] as Mark[][], counts: [] as number[], made: [] as number[] }; const n = Array.from({ length: 16 }, (_, i) => 1 + (i * 5) % 9);
    n.forEach((many, i) => { s = act(s, 'end'); for (let k = 0; k < many; k++) s = act(s, { x: 0.5, y: 0 }); s = act(s, 'end'); if (i % 4 === 3) { s = act(s, { x: 0.1, y: 0 }); s = act(s, 'turn'); } });
    expect(s.counts).toEqual(n); expect(s.made).toEqual([0, 4, 8, 12].map((i) => count(n.slice(i, i + 4))));
  });
});
describe('the shelf', () => {
  it('keeps, changes, deletes, packs and merges', () => {
    const a = box(), b = box(), one = put(a, { id: null, code: link([3, 5, 7, 9]), asked: ' Tea? ', note: 'Yes' }); expect(one.asked).toBe('Tea?');
    put(a, { ...one, note: 'No' }); expect(read(a)).toHaveLength(1); expect(read(a)[0]!.note).toBe('No');
    expect(merge(b, pack(read(a)))).toEqual({ added: 1, had: 0, bad: 0 }); expect(merge(b, pack(read(a))).had).toBe(1); expect(read(b)).toEqual(read(a));
    expect(take(a, one.id)).toEqual([]); expect(inside(one.code)).toBe(`${figure(chart([3, 5, 7, 9])[14]!).name}. ${tell([3, 5, 7, 9]).answer}`);
  });
  it("takes the cartridge page's own file, and leaves out what is not a reading", () => {
    const a = box(); expect(merge(a, JSON.stringify({ kind: 'sablon-2600-readings', version: 1, reports: [{ id: 'x', code: cartridge.links[0]![0], asked: 'Q', saved: '2026-12-29T10:00:00.000Z' }, { id: 'y', code: '12' }, null] }))).toEqual({ added: 1, had: 0, bad: 2 });
    a.setItem(KEY, 'nonsense'); expect(read(a)).toEqual([]);
  });
});

/**
 * The saved readings. They are kept in this browser's own storage and nowhere
 * else. One is the code in its link, the question and a note: the words are looked
 * up again each time. A file of them has the words written out too, so that it
 * can be read without this page. The Atari cartridge's page makes the same kind
 * of file, so its readings can be loaded here, and these there.
 */
import { unlink } from './link';
import { figure } from './figures';
import { tell, title } from './tell';

export interface Saved { id: string; code: string; asked: string; note: string; saved: string }
export type Box = Pick<Storage, 'getItem' | 'setItem'>;
export const KEY = 'sablon-readings', ASKED = 140, NOTE = 4000;

const text = (v: unknown, most: number) => (typeof v === 'string' ? v.trim().slice(0, most) : '');
/** Anything might be in a file, or in the storage: keep only what is a reading. */
function clean(v: unknown): Saved | null {
  const r = v as Record<string, unknown> | null;
  if (!r || typeof r !== 'object' || typeof r['id'] !== 'string' || !r['id'] || typeof r['code'] !== 'string' || !/^[\w-]+$/.test(r['code']) || !unlink(r['code'])) return null;
  const at = typeof r['saved'] === 'string' ? Date.parse(r['saved']) : NaN;
  return { id: r['id'].slice(0, 40), code: r['code'], asked: text(r['asked'], ASKED), note: text(r['note'], NOTE), saved: new Date(isNaN(at) ? Date.now() : at).toISOString() };
}

/** The newest first. */
export function read(box: Box): Saved[] {
  try {
    const list: unknown = JSON.parse(box.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.map(clean).filter((r) => r !== null) : [];
  } catch { return []; }
}
const write = (box: Box, list: Saved[]) => { box.setItem(KEY, JSON.stringify(list)); return list; };

/** Save one. With an id it takes the place of the one there. It throws if the browser will not store it. */
export function put(box: Box, r: Pick<Saved, 'code' | 'asked' | 'note'> & { id: string | null }): Saved {
  const list = read(box), at = list.findIndex((o) => o.id === r.id);
  const one: Saved = {
    id: r.id ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    code: r.code, asked: text(r.asked, ASKED), note: text(r.note, NOTE), saved: list[at]?.saved ?? new Date().toISOString(),
  };
  if (at < 0) list.unshift(one); else list[at] = one;
  write(box, list);
  return one;
}
export const take = (box: Box, id: string) => write(box, read(box).filter((r) => r.id !== id));
/** Put one back that was deleted, where it was. */
export function back(box: Box, r: Saved, at: number) {
  const list = read(box);
  list.splice(at, 0, r);
  return write(box, list);
}

/** What a reading comes to, in a few words. */
export const inside = (code: string) => title(unlink(code)!);

/** The file. */
export function pack(list: Saved[]): string {
  const reports = list.map((r) => {
    const reading = unlink(r.code)!, told = tell(reading);
    return { ...r, report: told.parts.map(({ name, n, says }) => ({ name, figure: figure(n).name, says })) };
  });
  return JSON.stringify({ kind: KEY, version: 1, made: new Date().toISOString(), reports }, null, 1);
}
/** Add the readings in a file. Those already here are left as they are. */
export function merge(box: Box, file: string) {
  const reports = (JSON.parse(file) as { reports?: unknown } | null)?.reports;
  if (!Array.isArray(reports)) throw new Error('not a file of readings');
  const list = read(box), have = new Set(list.map((r) => r.id)), n = { added: 0, had: 0, bad: 0 };
  for (const v of reports) {
    const r = clean(v);
    if (!r) n.bad++;
    else if (have.has(r.id)) n.had++;
    else { list.push(r); have.add(r.id); n.added++; }
  }
  write(box, list.sort((a, b) => (a.saved < b.saved ? 1 : a.saved > b.saved ? -1 : 0)));
  return n;
}

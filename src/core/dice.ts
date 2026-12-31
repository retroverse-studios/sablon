export type Roll = () => number;
/** 32 bits from the browser's own dice, the ones it uses for secrets. Fetched 256 at a time: each is used once. */
const cup = new Uint32Array(256);
let left = 0;
export const dice: Roll = () => {
  if (!left) left = crypto.getRandomValues(cup).length;
  return cup[--left]!;
};

/** A number below n, each as likely as any other: rolls that would favour the low ones are thrown away. */
export function below(n: number, roll: Roll = dice): number {
  const top = Math.floor(2 ** 32 / n) * n;
  for (;;) {
    const v = roll();
    if (v < top) return v % n;
  }
}

/** Somewhere from a to b. */
export const between = (a: number, b: number, roll: Roll = dice): number => a + (b - a) * (roll() / 2 ** 32);

/** `many` different numbers below n, in any order at all. */
export function draw(n: number, many: number, roll: Roll = dice): number[] {
  const all = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < many; i++) { const j = i + below(n - i, roll); [all[i], all[j]] = [all[j]!, all[i]!]; }
  return all.slice(0, many);
}

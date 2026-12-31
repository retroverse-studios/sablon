// Asks the cartridge's own report page, in ../sablon-2600, what every chart says, and keeps the answer for the tests: node tools/cartridge.mjs
import { createHash } from 'node:crypto'; import fs from 'node:fs';
const { chart, link, parse, tell } = await import('../../sablon-2600/site/report/reading.js'), all = createHash('sha256'), links = [];
for (let n = 0; n < 65536; n++) {
  const four = [n >> 12, (n >> 8) & 15, (n >> 4) & 15, n & 15], code = link(four, [n % 10, (n >> 4) % 10, (n >> 8) % 10]), t = tell(code);
  all.update(JSON.stringify([code, chart(four), t.answer, t.parts.map((p) => [p.place, p.figure.name, p.says])]) + '\n');
  if (n % 6553 === 7) links.push([link(four), parse(code)]);
}
fs.writeFileSync(new URL('../tests/cartridge.json', import.meta.url), JSON.stringify({ all: all.digest('hex'), links }, null, 1) + '\n'); console.log(links.length, 'links, and all 65,536 charts');

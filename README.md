# SABLON

**[Open the book](https://sablon.retroverse.studio/)**

Make some marks on the page of an old book without counting them, and watch them add up to an answer. It is the big web version of [the Atari 2600 cartridge](https://github.com/retroverse-studios/sablon-2600), one of [the Fortune Machines](https://fortune.retroverse.studio/).

**Status, 2027-01-01:** live, and it plays a whole reading. You tap out sixteen rows of marks, watch the sum, and read the Judge. A longer reading goes round twelve houses, and [each of the sixteen figures](https://sablon.retroverse.studio/#figures) has a page. Twelve voices can tell it, from a pirate captain to one with no jokes. You can also put in marks that you made on paper, open a link from the cartridge, save a reading, and print it. [`BRIEF.md`](BRIEF.md) is the plan and [`JOURNAL.md`](JOURNAL.md) is the story so far.

It is for fun. There is no scientific evidence that marks in sand can tell anybody anything, and nothing here predicts anything.

## Working on it

`pnpm install`, then `pnpm dev` to try it, `pnpm test` for the rules, and `pnpm build`. After a build, `node tests/look.mjs OUT` plays it in Chrome in four sizes of window and leaves pictures in the folder `OUT`.

The voices are text files in [`src/core/voices/`](src/core/voices), 65 lines each, and can be changed there. These need the cartridge's project beside this one, and what they make is kept here: `python3 tools/words.py` (its words and its book's, with [`words/houses.txt`](words/houses.txt)), `node tools/cartridge.mjs` (what it says for every chart, for the tests) and `python3 tools/art.py` (the pictures, which also needs the paintings).

## Privacy

There is no server and no account. Readings are saved in your own browser. A link holds four figures, scrambled, in the part after the `#`, which a browser does not send. Your question is not in it.

## Who made this, and how

SABLON is made with the help of generative AI models, under the direction of Michael Borck. [`AI-USE.md`](AI-USE.md) says which parts, and how the work is checked.

## Licence

The code is under the MIT licence ([`LICENSE`](LICENSE)). The words, pictures and documents are under CC BY-NC-SA 4.0 ([`LICENSE-DOCS`](LICENSE-DOCS)).

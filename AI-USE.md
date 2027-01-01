# How generative AI was used

## What generative AI models did

- **The brief.** Wrote it, from the cartridge's brief and book.
- **The code and its tests.** Wrote all of it.
- **The words.** Wrote them. The readings are the cartridge's, which models wrote too, and the 192 lines of the longer reading are new. So are the eleven other voices, 65 lines each.
- **The art.** Painted the book, the tall page and the front page, and the backgrounds of the looks that were not used. The marks and the figures are drawn by the program.

## What Michael Borck did

I asked for the web version, and picked the old book from three looks. I tried it before it went live, and looked quickly through the lines of the longer reading. I asked for the voices that NUMERON and ASTRON have. I am a long-time watcher of the 2600 scene who makes things with AI, and not an expert on geomancy.

## What AI did not make

- The sixteen figures, their names, and the way they add up. They came to Europe from the Arab world about 900 years ago, and other people wrote down what we know about them.
- The typefaces, Limelight and Alegreya Sans, under the SIL Open Font License.

## How the work is checked

I check the work by playing it. I do not review the code line by line; the automated checks below do that job.

- `pnpm test` works out all 65,536 charts, and compares every reading with what the cartridge's own page says. It also checks the links, the marks and the saved readings, and that every voice has all its lines and gives the same answer, yes or no, as the cartridge.
- `tests/look.mjs` plays it in Chrome in four sizes of window. It pokes sixteen rows with a mouse, follows the sum, saves, prints, and puts the same rows in by hand. It also opens the longer reading and the pages of the figures, and has all twelve voices tell the same reading.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/sablon/issues) or send a pull request.

## The project history

Commits that a model helped with carry a `Co-Authored-By` line. So far that is all of them.

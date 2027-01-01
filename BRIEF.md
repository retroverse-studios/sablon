# SABLON: brief

Written 2026-12-31. The big web version of [the Atari cartridge](https://github.com/retroverse-studios/sablon-2600), as the other seven Fortune Machines have. Michael asked for it, and picked the old book from three looks. All of it is built and live. What is marked *proposed* was the plan.

## What it is, *proposed*

Tap out marks on the page of an old book, without counting them. Odd is one dot and even is two. Four rows make a figure, four figures are poked, and all the rest is adding, until one figure is left: the Judge.

On the cartridge the button makes the marks. Here your finger does, and each mark goes where you put it. You can see the whole sum happen, and stop it at any step to ask why.

- **Only the number of marks counts,** so anybody can check the answer. A person's taps are not random, and the page says so.
- **It is a computer.** Four figures are 16 bits, and every chart comes from those two bytes. That part is true, and it is the best part.
- **Nothing predicts anything.**

## What it shows, *proposed*

1. **The page.** Sixteen rows, four at a time. Lift your finger and wait, or end the row yourself, and its marks are crossed off in twos. The jerboa will do it for you if you ask.
2. **The sum.** The figures add up in front of you. Stop, step back and step on, with each sum in words.
3. **The reading.** The four places of the cartridge: Past, Next, The Judge and You, with the answer.
4. **The longer reading.** The first twelve figures in the twelve houses, which stand for parts of a life: money, home, work, friends. The beginner's book has them already.
5. **The cartridge's links** open here, and its readings too. Marks that somebody made on paper can be put in by hand.
6. **All sixteen figures,** each with a page: its Latin name, what it is good for and not, and what it adds up to with the others.
7. **How it works,** a step at a time, as a lesson in odd and even.
8. **Saved readings,** with the question and a note, kept in the browser and nowhere else. No account and no server.
9. **A reading to print,** on one sheet. The beginner's book is on the cartridge's page, and the front page links to it.
10. **Who tells it.** **Built,** 2027-01-01: the ten voices of NUMERON and ASTRON, and a straight one with no jokes, beside the cartridge's own. They change the words of the four places and the answer, and never the figures, or whether the answer is yes or no. The lines of the twelve houses are the same for all but the straight one, which gives the plain meaning.

## Care

- The related ways of divining in West Africa and Madagascar are part of living religions. They are not ours to make a toy of, and are left out.
- It came to Europe from the Arab world. The pages say so, and name the people who are known. Nobody is dressed up as a fortune teller.
- The jerboa is our own, as on the cartridge.

## Order, *proposed*

1. The look: the page of an old book. **Built.** The other two were the desert at night and a brass tray in a tent, and all three are in `art/trials/looks.jpg`.
2. The marks and the sum, with a test that they agree with the cartridge for every one of the 65,536 charts. **Built.**
3. The reading, the cartridge's links, marks made on paper, saved readings and printing on one sheet. **Built.**
4. The front page. **Built, and live since 2026-12-31** at [sablon.retroverse.studio](https://sablon.retroverse.studio/).
5. The twelve houses. **Built,** 2026-12-31: 192 lines, one for each figure in each house, in [`words/houses.txt`](words/houses.txt).
6. The sixteen figures, and how it works. **Built,** 2026-12-31: a page each, and two of them to add. The Arabic names are not there: see below.

## To check before it goes on a page

- **The Arabic names of the figures.** Looked for on 2026-12-31 on Wikipedia in five languages and at the US National Library of Medicine. Only [the Persian page](https://fa.wikipedia.org/wiki/%D8%B1%D9%85%D9%84) has a list of sixteen names, and it does not say which name goes with which figure. So the page says that we have not found one. Savage-Smith and Smith, *Islamic Geomancy and a Thirteenth-Century Divinatory Device* (1980), is the book to look in, and somebody who reads Arabic would be better than a program.
- **The twelve houses** rest on Agrippa, by way of the beginner's book. Other readers put the figures in the houses in another order.

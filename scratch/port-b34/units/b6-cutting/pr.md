A passage that has to go from a letter that was sent (`xr88q9`) now goes from its other places there too, though it is changed, misread, broken or short, and less of the letter goes with it. Closes `ntxpxn199` on `sentLetters`. No type and no code changes. Two contract texts do: what `passageElsewhere` names, and what the head of a letter's copy says (`removePassage` of `intake/withholding`). `registerSentLetters` is still not called, so no copy with the old head exists.

**Decided here** (technical, under Bob's delegation, items 208 and 243), the coordinator's decision in the notice standing:

1. **The text isn't aligned with the approved text.** The passage's words are gone here by the time it goes, so only the letter's own words could be aligned, and those say nothing of a second place. A stretch of 32 letters is instead found with one letter changed, gone or put in: its sum says which letter that would be, and its digest proves it. Nothing more is kept of a passage for this. *Tradeoff:* more work on each letter, some 14 ms on average in the trials, where it was 4.
2. **Two stretches that share letters are one place only where they stand as they did.** So two passages near one another are no longer taken for one (the notice's 4).
3. **A passage of 16 to 31 letters goes however far its two parts stand apart** (2), and one that stands in two or more parts in order is the passage and no name that others say too (3).
4. **What was changed at an end goes by whole words** (5), and a page's head stays also where something is written into the passage's first line (6). *Tradeoff:* a short word beside a changed end may go with it.
5. **In typed text what stands elsewhere may stay** where it is under 16 letters (1), or was rewritten so that no 32 letters in a row have fewer than two changes. A digest can't tell the latter from other words, so it can't be known where it stands. The head of the copy now says that the same in other words, or a few of the words once more, may still stand in it; and where some is known to have stayed, `passageElsewhere` names the letter's own document. *Tradeoff:* no act takes out one such place. A member can expunge the letter whole, or make a redacted copy, which leaves the original.
6. **A scan gives way to the approved words** where a part of the passage was found elsewhere and not all of it, or where a whole one may stand unread: how many of the letter's own words were misread tells how likely that is, and over one in a hundred is too likely, if there is as much text that isn't the letter's own. *Tradeoff:* more scans give way, with their exhibits; and an exhibit much harder to read than the letter it came with is judged by the letter.
7. **A text that would take far more work than a letter does is given up**, as one too long already is, and the approved words stand for it. The dearest of ten hostile texts took 9 seconds; one of them had not ended after two minutes on main.
8. **Where a machine read it, a piece of a passage that stands alone goes too**, with up to 64 letters on either side, since the engine may have missed the rest, as at the foot of a page. *Tradeoff:* a law's name of 32 letters or more that a scanned exhibit shares with the passage goes there, with a note in its place.
9. **Machine-read pages beneath a typed letter** follow 8 as well. Whether a whole passage stands unread on one can't be told, since `passageText` doesn't say how legible a page was; so such pages stay, and `passageElsewhere` names the letter.

**Measured** beside main on the same 5,040 made-up letters (21 ways, 5 lengths of passage, typed and as scans with 0.3, 1 and 3 in a hundred letters misread), in letters:

| | passage stays | own words go | page heads go | exhibits go | scans that give way |
| --- | --- | --- | --- | --- | --- |
| typed, 16 letters and more: main | 17,517 | 0 | 1,116 | 126 | |
| here | 427 | 0 | 0 | 2 | |
| typed, under 16: main | 1,282 | 1 | 224 | 0 | |
| here | 1,282 | 0 | 0 | 0 | |
| scans, 16 and more: main | 78,276 | 405 | 8,089 | 953 | 393 |
| here | 3,557 | 96 | 1,474 | 0 | 1,035 |
| scans, under 16: main | 3,500 | 84 | 1,043 | 0 | 52 |
| here | 3,499 | 80 | 503 | 0 | 52 |

The letters of a scan that gave way are in none of the other columns. All 427 are of passages changed about every 20 letters. Of 420 classes, 8 have a column that is higher than on main: by 1 to 6 letters in seven, and by 21 letters of page heads in one, where 1,260 letters of the passage stayed on main and 111 do here.

**Tried with real scans:** the same kinds of letters drawn as 420 images with noise, blur, tilt and JPEG, and read by the program's own engine (Tesseract, with the language data of `fleet/ocr-worker`). The engine either read an image nearly without fault or lost most of it. Passages of 16 letters and more, in letters:

| 336 images | passage stays | own words go | page heads go | exhibits go | scans that give way |
| --- | --- | --- | --- | --- | --- |
| main | 6,699 | 1 | 238 | 2 | 116 |
| here | 39 | 0 | 33 | 0 | 142 |

27 of the 39 that stay are of two passages of which the engine lost the end, with under 32 letters in a row left to prove one by; the rest are single letters at an edge. In the 84 images with a passage under 16 letters, 299 letters stay, as on main, by decision 5. Not tried: paper that was printed and scanned.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedioVDbsu6ue5ZyAux

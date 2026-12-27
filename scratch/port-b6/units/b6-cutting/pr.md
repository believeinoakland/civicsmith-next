A passage that has to go from a letter that was sent (`xr88q9`) now goes from its other places there too, though it is changed, misread, broken or short, and less of the letter goes with it. Closes `ntxpxn199` on `sentLetters`. No contract item and no code changes; `registerSentLetters` is still not called.

**Decided here** (technical, under Bob's delegation, items 208 and 243), the coordinator's decision in the notice standing:

1. **The text isn't aligned with the approved text.** The passage's words are gone here by the time it goes, so only the letter's own words could be aligned, and those say nothing of a second place. A stretch of 32 letters is instead found with one letter changed, gone or put in: its sum says which letter that would be, and its digest proves it. Nothing more is kept of a passage for this. *Tradeoff:* more work on each letter, some 14 ms on average in the trials, where it was 4.
2. **Two stretches that share letters are one place only where they stand as they did.** So two passages near one another are no longer taken for one (the notice's 4).
3. **A passage of 16 to 31 letters goes however far its two parts stand apart** (2), and one that stands in two or more parts in order is the passage and no name that others say too (3).
4. **What was changed at an end goes by whole words** (5), and a page's head stays also where something is written into the passage's first line (6). *Tradeoff:* a short word beside a changed end may go with it.
5. **In typed text what stands elsewhere may stay** where it is under 16 letters (1), or was rewritten so that no 32 letters in a row have fewer than two changes. A digest can't tell the latter from other words, and nothing says so there.
6. **A scan gives way to the approved words** where a part of the passage was found elsewhere and not all of it, or where a whole one may stand unread: how many of the letter's own words were misread tells how likely that is, and over one in a hundred is too likely, if there is as much text that isn't the letter's own. *Tradeoff:* more scans give way, with their exhibits; and an exhibit much harder to read than the letter it came with is judged by the letter.
7. **A text that would take far more work than a letter does is given up**, as one too long already is, and the approved words stand for it. The dearest of ten hostile texts took 9 seconds; one of them had not ended after two minutes on main.
8. **Not changed:** what a machine read beneath a letter that is itself typed is searched as before, and doesn't give way.

**Measured** beside main on the same 5,040 made-up letters (21 ways, 5 lengths of passage, typed and as scans with 0.3, 1 and 3 in a hundred letters misread), in letters:

| | passage stays | own words go | page heads go | exhibits go | scans that give way |
| --- | --- | --- | --- | --- | --- |
| typed, 16 letters and more: main | 17,517 | 0 | 1,116 | 126 | |
| here | 427 | 0 | 0 | 2 | |
| typed, under 16: main | 1,282 | 1 | 224 | 0 | |
| here | 1,282 | 0 | 0 | 0 | |
| scans, 16 and more: main | 78,276 | 405 | 8,089 | 953 | 393 |
| here | 4,742 | 96 | 1,453 | 0 | 1,035 |
| scans, under 16: main | 3,500 | 84 | 1,043 | 0 | 52 |
| here | 3,499 | 80 | 503 | 0 | 52 |

The letters of a scan that gave way are in none of the other columns. All 427 are of passages changed about every 20 letters. Of 420 classes, 7 have a column that is higher than on main: by 1 to 6 letters, in one typed class (2 letters of an exhibit, where 8,530 of the passage stayed on main) and six of scans. In three of the six main isn't otherwise worse: one letter more of a passage under 16 stays; one more of a page's head goes; and two more of a page's head go, where two fewer of the letter's own words do.

Not tried: a real scan that a machine read, as the notice asks before the call is added.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedioVDbsu6ue5ZyAux

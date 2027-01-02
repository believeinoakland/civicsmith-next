# Reading of claude/arch48-search (0f6fc1fbe1, mended to ce87b53579)
By reading and tracing alone: no test, suite, type check, AI or trial material. biome on the two changed files: clean.

## The rules
- A1: as said in the letter. The turn comes before any paper passes 8 pages. At most 8 papers per message, which the note didn't ask for, but which a common name needs.
- A2: as said. Two pages and not three where the nearest page is the last and no look has shown the paper's end.
- A3: not literally "counted once": such a paper still gets its 8 pages first. The bound does what A3 was for. The writer says so.

## Mended
1. 23d5c3919f, searching.ts `withTurns`/`fills`. The turn's pages were meant to come alone, but those among the ten nearest brought both neighbours. Two hits with their neighbours are 6 pages, so a paper's THIRD nearest page, ranked 3rd of all, starts the turn. Seven near papers of 3 pages and one of 1 then came before it: 28 pages, where the member's own share (64,000 characters) holds some 19 at 3,300 each. So the third-best page fell out in an ordinary case. Now the turn costs 8 pages at most, and the neighbours of a near page come at its own rank.
2. 18e4bacd5e, searching-further.ts `takesUp`. A paper with no room didn't count, so with a full message every other named paper cost a look, up to the reader's 50, which left none for the pages by words. Now four tries at most; a row with nothing new still doesn't count.
3. ce87b53579: a comment's lines.
The subject of test/papers-in-turn.test.ts changed by 1 and 2. Traced by hand, all its expectations hold; it was not run. Types were not checked either.

## Left, not mended (a choice, not a clear error)
- searching.ts `withTurns`: the fault does not go in every shape. Three papers with two near hits each are 18 pages before any passes 8; four are 24, more than the own share. Pages of 4,500 characters fill it with two papers of 7. Counting all pages (a turn from some 16 in all) would close it, but would put the second page of the paper that the question is about, rank 6 or so, behind eight letters that only bear the name. That loss looks likelier than the gain, so I left it. The second look now gives such a third paper three pages, where the first answer is "some" or "none".
- What is still pushed out: up to 8 pages of the last ranks in the own share, only where one paper passes 8 pages, and partly given back from the other 32,000 characters. How often was not measured.
- A row in `takesUp` goes in whole or not at all.

## The rest
- `named`: a subset of the pages `found`, whose papers and titles were kept before in `Left.unread` or the papers. It is in the kept words `exchange` alone, which go with what the run read (expunging.ts:205, forgetting.ts:154, entering.ts:146); in no log, result or message to a device. If A4 shows these titles, sight must be asked anew at showing.
- Loops end; `Message.takes` keeps every limit; first look at most 50 reads as before.
- Older cases: none becomes untrue, by reading (no paper reaches 9 pages in a first message; `named` is absent or its papers were read whole in second looks).
- Contract says nothing of this; the package's CLAUDE.md is still true.

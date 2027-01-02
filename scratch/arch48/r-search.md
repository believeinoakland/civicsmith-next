# Search: room spread over the papers with the question's names (branch claude/arch48-search, from 1fbfa8d4d4)

## The rules as built
**1 and 3 together, `withTurns` (searching.ts).** Pages keep their order. Where the next page would bring a paper over 8 pages (one of the ten nearest counts with both pages beside it), the turn comes: the nearest page, alone, of up to 8 papers that have none yet, those first that bear a name of the question, and among them at most 3 that bear none. Then the order goes on as before. The turn comes once in a message.
- A name is a name, number or quotation of the question or the one before; it counts on a page found or in the title. Days and years count only where there is nothing else.
- Weights are NOT changed. For 3 this means: a number at the head of each page brings its paper 8 pages before others have their turn, not every page. It isn't literally "counted once". Counting a name once would have put each of thirty letters that bear it before the second page of the contract itself.
- Never moved: the pages that answered the question before; they all stay first.
**2, `takesUp` (searching-further.ts).** After the pages beside a named line (and a meeting's item to its vote): up to 4 papers that bear the names and of which fewer than 3 pages were read get the three pages in a row about their nearest page (moved inward at the first and last page), within the two thirds of the room that go before words. Then gaps, reading on, pages by words.

## On paper: what they do to ordinary cases
| Case | First message | Second look |
|---|---|---|
| one long paper alone | nothing, if no other paper was found. Others found: after its 8 pages up to 3 nameless ones get a page each, so it loses up to 3 pages of the room | nothing: it was read much |
| many short papers | nothing, none reaches 8 pages | those read whole are passed over; one of several pages with 1 or 2 read gets its row |
| a common name on very many papers | only if some paper reaches 8 pages: the 8 nearest get a page; the 9th on is left to its weight | the 4 nearest hardly read; the others are left to the words |
| no name | a day or year counts as one; without these, 3 other papers get a page | without these, nothing |
| a follow-up | names of both questions count; pages that answered before go first; a number read off a page doesn't make a paper one that bears the names | the same |

## Left open
- Three long papers of just under 8 pages each can still fill a message before any turn.
- A search lists 50 pages. A paper whose name page isn't among them counts only by its title, or as one of the 3 nameless.
- A paper with the name in its title alone, and no page found by any word, isn't known to the search at all.
- The row of three goes in whole or not at all; without room, its page waits with the others.
- Up to 4 more looks (12 pages) of a run in the second look; `paperPages`' 20 kept pages don't guard these.
- None of this was tried on real papers, so whether it mends the trial's lost answer is not shown.

## For A4 (not built)
`Searched.named`, kept as `Left.named`: the nearest page of each paper that bears the names, with its title, nearest first. Beside `Left.read` it gives how many pages of each were read. No extra look. Older kept exchanges have none.

## What ran
- test/papers-in-turn.test.ts (new, 3 cases): once, passed. Types of the package: once, clean. No suite. biome clean.
- Older cases, by reading: none changed. In none does a paper reach 8 pages in a first message, and the kept ones of second looks have one-page papers or no `named`. They were not run.
- Comment at searching.ts:230 corrected; CLAUDE.md of the package mended; the contract says nothing of this; no new key, so no package-keys.

# Addition: the page within a paper (branch claude/arch48-search2, over claude/arch48-ai)
- **First message.** The member's own share and its turn are unchanged: an AI's words are searched only after it is filled. The AI's share now has the same turn (`withTurns` over `byBoth`): what a paper already has in the message counts, so a paper with 8 pages waits until up to 8 others had their nearest page by both kinds of words.
- **Second look (`named`).** As long as the page nearest by the member's words wasn't read, it stays the page. Once read, the nearest unread page by both kinds of words takes its place, a name not counted, since it tells the paper and not the page.
- **Why not `[...byBoth, ...found]`:** it puts any page that an AI's word brought before every page by the member's words alone, however much those weigh. So an exact word of the member's could lose its page, unread, to a guess.
- **Ordinary cases.** One long paper alone: the AI's pages of it wait for other papers' first ones, only with an AI's words. Many short papers: no change. A common name: in the AI's share up to 8 papers get a page alone, and may take most of it. No name: up to 3 other papers there; `named` has none. A follow-up: the same, with both questions' words.
- **What can be lost.** The pages beside a page read alone aren't read by `takesUp` where another page was found; they still come if the AI names a line on it. Where no paper takes more than 8 pages and the AI's share is full of other papers' pages, the right page still misses the first message, and comes only by the second look.
- New case in test/papers-in-turn.test.ts, traced by hand, NOT run. In its first case `named` was made untrue and is put right: plan 12 and report 3, in place of 0 and 0. Types once: clean. biome clean.

# Why the turn in the AI's share was taken out again
The coordinator's count without any AI found 131 needed pages in first messages before that turn and 125 after it, and one question lost its line. The likely reason, from the code and not counted: that share is some ten pages, and up to eight single pages of other papers went before the further pages of the paper asked of, where the answer often stands. It went with the reader's `upTo` (1deb5e85f6), which guarded only the first of them. `withTurns` and every fill of the first message are again as at ce87b53579; what differs in searching.ts stands behind the last fill, only reads, and changes `named` alone, which the second look uses. So the crowded-out paper's right page now comes by the second look only. This second version was not counted, and its tests were traced by hand and not run; types once, clean.

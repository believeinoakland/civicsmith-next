# Piece 1, the rest, read blind
2 January 2027, a worker of Port B #36 who didn't draw it. `arch-answers.md` (14:47) governs over this page, this page over `paper.md`. Where this is silent, paper.md holds. Read: ai-flow.md, then the code of claude/sm-b36-flow (2d79e5297), then the paper, then pieces 2, 3 and 4 with their answers. Nothing run, built or asked of an AI. An asterisk marks a guess. Files without a folder are in `packages/slice/assistant/src`.

**READY TO BUILD with §§1 to 6.** About 250 lines of code\* and 130 of tests\*, not 490. None of Arch's five answers is turned over.

## 1. The fence: the paper's claim was checked and holds
| Step | Code |
|---|---|
| A paper comes into `named` or `found` only as a hit of a search that answered | `listedIn`, `inOrder`, `namedIn` in `searching.ts`; the second look: `searchedByAi` and `Left` |
| The whole answer of a search is walked for ids, so each hit's paper is named, read or not | `named`, `app/plane/src/named.ts:60-122`; `search` has it by `plainly(ofRecord)`, `tools.ts` `toolsGiven` |
| These ids are judged for the AI before the answer is used, and written down with the use | `reads`, `using.ts:161-181`; `rest` in `kept`, `using.ts:299` |
| Whoever may not see one of them gets `{withheld, notes ...}`, which the new field can't pass | `isOfHeld`, `without.ts:66-76`; `resultWithout` builds `searched` anew |
| Limited while the run works: the exchange goes and the step begins anew. Expunged: the same form | `lostSome`, `entering.ts:109`; `removesFrom`, `forgetting.ts`; `removesTurns`, `expunging.ts:179` |

**One look has no such row:** counting pages is a refusal (`place_outside`), and a refused look keeps no ids (`using.ts:172`). It leaks nothing **as long as `notWhole` names only papers that a search of this same run found.** So: never a paper from `ask.on` by itself, nor one known only from `browse` or a quote. That is a line in the comment of `notWholeOf`, and a case. What a device has kept the server doesn't fence: there the name is asked for when it is shown (ruling 6, agreed).

## 2. Findings
**W** weighs: untrue, leaking, or money for nothing.

| # | Finding | What holds now |
|---|---|---|
| 1 **W** | **"2 of 38 pages" of a paper that has 40.** `Left.ends` is the last page *with text* (`lastOf`, `paper-pages.ts:36`; `searching.ts:999`), and `countOf` (`:62`) gives it back as the count. Two scanned pages at the end, and the number is wrong. Only the refused look tells the paper's own count (`found/passages/src/bounds.ts:109`) | `of` comes **only from that look**. `paperPages` keeps such figures in a map of its own, and a new `pagesOfAll(document)` asks for it once where `mayRead(0)`. `ends` serves the choice alone. Without the figure: `of: null`, no number |
| 2 **W** | **The earlier lines' pages would eat the message.** `fills` gives the first ten pages both neighbours (`WITH_NEIGHBOURS`). Eight lines are then up to 24 pages, some 72,000 characters, over `OWN` = 64,000: nothing is left for the papers that the member paid to have read. And with 48,000 for those, the question's own pages get nothing before the AI's words come (`:711-724`) | Those pages go in **alone** (`isAlone`), 16,000 characters at most; the named papers 32,000 in all; so at least 16,000 of `OWN` stay for the question's own. Each by the `most` of `message.fits`, as `NEAR` does |
| 3 **W** | **Paying again for nothing.** A paper with 4 pages of text of 40, or whose other pages are kept inside the team, is "hardly read" for ever: each press reads nothing new and names it again | (a) Not named where every page up to its known `end` was had. (b) A paper in `ask.on` of which this run brought no page beyond its `read` isn't named again |
| 4 **W** | **Any later change to any paper that a search had listed stops Read on, silently.** `tellable` (`asking.ts:136`) asks for *all* that the earlier run had: a dozen searches with up to 50 hits each. One of them limited since, and the turn goes, `on` with it. The press says "looks in these papers first", and a plain question is sold | `on` still goes with its turn (the fence). The estimate says so: `looks-anew`, wherever `asked.on` is there and `leavesOut > 0`. It names nothing and no reason; "turns that would not go along" tells the same today |
| 5 **W** | **The next question leans on the poorer answer.** `saidBefore` sends the quotes of the newest turn alone (`conversation.ts:289`). After a "Read on" that found nothing, failed or was stopped, "And who signed it?" has no lines, though the good answer stands above | `saidBefore` passes over a turn whose `asked.on` is there and whose answer has no sentence |
| 6 **W** | **`[1, 1000000000]` from a device.** Stretches made into a set of pages would fill the memory | Never expanded: a page is looked up in the stretches, and only pages below the paper's count are walked |
| 7 **W** | **"Sentences that weren't picked" counts wrongly.** A quote holds the next line too where that may take it back (`quoting(… both …)`, `papers-own.ts`), which the new run may judge otherwise; and one sentence has a quote for each paper | Counted by sentence: quotes with the same words are one. Picked again if, in one line (`inLine`), either begins with the other. It counts among the answer's sentences, those beneath them and those named at first |
| 8 **W** | **"Goes along, so that it can go on from there. Turns: 1"** would be said of the turn that no AI is told of (`saidAlong`, `asking.ts:352`) | With `on`: that turn isn't counted. `goes = (n - 1) - max(leavesOut - 1, 0)`, and of `leavesOut` one is `on`'s own, told by `looks-anew`. "Ask without what was said before" keeps `on` and its turn |
| 9 **W** | **A page that was had by a copy passes for unread.** `Further.unread` has the `copies` in it (`searching-further.ts:100`), and the second look's `fills` throws away the copies that it finds itself (`:95`, no `copies` handed in) | The second look hands a set to `fills`; `notWholeOf` gets the unread pages without any copy of either look |
| 10 | "Pages read: 2 of 2" under "Not read whole": a long page is several passages, one of them unread | A number only where fewer pages were read than `of` |
| 11 | A paper that the reader sees but that has no name at all gives `documentCalled` `null`, as one that they may not see | "Without a name" means that `names[id]` isn't there. One that is there and nameless is shown as "a document" |
| 12 | A carried pick that the member takes back would come again: `#take` runs every 45 seconds | With `on`, `picks` is always written, an empty list too. `filledIn` leaves what stands |
| 13 | A malformed `on` "is passed over" | Smaller and like everything else there: refused as `arguments_malformed`. Three papers at most, each stretch two whole numbers from 1 in order |

**Looked at and sound**
- **Order and the former question:** `before` of the new ask is that of the *old ask* as the server gave it back, not the conversation's. If the former turn may not be told, neither may the earlier run's, since that one keeps the former's ids (`keepGiven`, `carried.ts:66`): so no read-on ever falls out of the job by itself.
- **Another member, a copy, an export, the record:** nothing. `ask` is its member's own; the words of `asked` go with the answer (`letGo`).
- **A hidden or a limited project:** the run is over the same thing as before, and quoting it refuses as any does. An id that the device sends of a paper the run may not read is refused at the door as one that isn't there, and costs one look either way.
- **Cost, two tabs, an old tab, an old answer:** as rulings 8 and 15 say. An answer kept before has no field: no line, no press.
- **A government:** nothing here says anything of one, nor why a page wasn't read, nor what it holds.

## 3. The paper's rulings
Agreed as they stand: 1, 2 (with 3a), 5, 6 (with 11), 7, 8, 9, 10 (with 7), 13, 14, 15, 16. Changed:
- **3:** as finding 10. A paper without page numbers is hardly read by fewer than three passages *and* a found one unread.
- **4:** the count is asked only of the first six that would be named (bear a name and fewer than three pages or not known to be over a quarter; else an unread found page), never where there is no candidate. So `second-look.cases.ts:52` stays at 6 looks and `follow-up.cases.ts:52` at 7. With no second look there is no number, and a name's paper counts as left only where its `end` or an unread page shows it.
- **11:** agreed, with finding 4.
- **12:** agreed: without the stretches a second press reads the same pages. "Pages read" beneath the newer answer is the sum of both runs, which is true of the two together.

## 4. What goes, and what each cut costs
| Cut | Lines, tests included\* | Cost |
|---|---|---|
| "Look for more" in the menu of an open part, its key and case | 15 | none: the same press stands in view right under that line. `picks.ts` isn't touched by this piece |
| `looks-first` in the estimate, naming the papers again, and their ids in `namesIn` | 20 | the estimate doesn't repeat the list; the press beside it says it, and `looks-anew` says when it isn't so |
| Turns between papers: each has its share of the 32,000, and what one leaves goes to the next | 10 | none |
| A search of its own for the eight lines: they go through the loop that is there for the former's five (`searching.ts:639`) | 15 | a line's contract number is followed too, as for any next question |
| Passing over malformed parts, and cases that say twice what another holds | 46 | none |
**Could go further, not advised:** setting the picks back (45: what was left out comes back by an AI, against `3sjajj`); papers that bear no name (15, Arch's answer 3); the earlier lines' pages (20: more of them would be told as not picked). All three gone would be the page's 300.

## 5. Types, word for word
`slice/answer-check`, `AnswerSearched`, after `notRead`:
```ts
  /** Papers in which more may stand, where the answer isn't whole: those that bear the question's names and were hardly read, or else
   *  those with a page that was found and not read; the nearest first, three at most, each one that a search of this run found. `read`:
   *  the pages that the AI had, as stretches from and to, counted from 1. `of`: how many pages the paper itself has, with text or
   *  without, and more than were read. `null`: it has no page numbers, or that isn't known; then no number is told. Whoever shows one
   *  asks for its name, and without an answer says nothing of it. Missing where there is none. */
  readonly notWhole?: readonly {
    readonly document: Id<string>;
    readonly read: readonly (readonly [number, number])[];
    readonly of: number | null;
  }[];
```
`slice/run-kinds`: `ask` becomes `{ readonly is: "ask"; readonly words: string; readonly before: readonly SaidBefore[]; readonly on?: ReadOn }`, and beside `SaidBefore`:
```ts
/** That a question is asked anew to read on. `run`: the one whose answer it goes on from. The assistant's turn of that run stands last in
 *  `before`, without words, and its `quotes` are the sentences as the member left them: the program looks their pages up again, and no
 *  AI is told of them or of this. Where that turn may not be told, this goes too. `papers`: those to look in before others, three at
 *  most, each with the pages read already, counted from 1. One that the run may not read is passed over. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export type ReadOn = {
  readonly run: string;
  readonly papers: readonly { readonly document: string; readonly read: readonly (readonly [number, number])[] }[];
};
```
4c adds `settled?` to `ReadOn` by paper.md §9. Inside `slice/assistant`: `LookedThrough` picks `notWhole` too; `Further.notWhole`; `searchedFor(..., on: { quotes; papers } | null = null)`. `SearchedLeft` isn't touched. `ui/ai`: none; `Kept` stays form 1.
**Neighbours:** no name clashes with `replaced`, `parts`, `twoAmounts`, `heads` (2, 3), `stronger`, `two` (4). 4b's `Further.left` comes from the same end of `searchedFurther`; `tellsNotWhole(came)` in `resultOf` is the one place where 4b adds its "whole". 4b's page expects the settled pairs from here: they come with 4c. Piece 3's `Former.hasQuotes` and `goesOn` read the turns *without* `on`'s. An earlier answer without a sentence sends `quotes: []`.

## 6. Builders
**Order: types, then A, then B; then 4b.** The types may go in at once as a commit of their own (no package of Port's is touched). A begins once piece 2's changes in `exchange.ts` and piece 3's in `exchange.ts`, `former.ts` and `jobs.ts` are pushed. B begins behind pieces 2 and 3 in `ui/ai`.

**A: slice/assistant, 145\***
| File | What |
|---|---|
| `not-whole.ts`, new, 45 | pure `notWholeOf`, and `candidatesOf` for whom to count: rulings 1 to 3, findings 3, 9, 10. `stretches` from `paper-pages.ts` (exported), from 1 |
| `paper-pages.ts`, 8 | `pagesOfAll` and its map (finding 1) |
| `searching-further.ts`, 22 | the count and the choice at its end; `copies` to `fills`; the loop outward in `readsOn` becomes `outward(message, paper, one, isHad, most)` |
| `searching.ts`, 32 | `on`'s eight quotes before the former's five in the loop at 639; `fills` with those pages alone; then each paper of `on`: `outward` from its `read`, else from its nearest hit in this run, else from page 1; without page numbers one look of 50 units from its hit, or from the start. Then all as today |
| `exchange.ts`, 15 | `lookedThrough`, `lookedFurther`, `tellsNotWhole`; `on` handed to `searchedFor` |
| `former.ts`, `jobs.ts`, `asking.ts`, 14 | `beforeOf(asked)`: the turns without `on.run`'s. `formerIn`, `goesOn`, `jobFor` go by it; `goesAlong` keeps `on`'s turn too; where its turn was not told, or it is no job, `on` and the turn are left out |
| `without.ts:16`, `entering.ts:144`, `expunging.ts:194`, 6 | one `withBefore(asked, before)`: without `on`'s turn no `on` |
| `parsing.ts`, 5; `contract.ts`, one line at `quoteRun` | a third form of `ask` |

**Cases of A:** `not-whole.test.ts`, pure: 2 of 40 named, 3 of 12 named, 4 of 12 not; a name before others, and those only where no name's is left; three at most; a copy counts for the choice and not in `read`; finding 1 (text ends at 38, the paper has 40), 3a, 3b, 10; no page numbers; no figure. `read-on-search.test.ts`: other pages than those read, outward; eight lines and two long papers leave the question's own page in; a huge stretch; a refused paper is passed over, and isn't in `notWhole`; the former's quotes still count. `workers/read-on.cases.ts`: open has the field and whole hasn't; the message names neither the earlier question nor its lines; one who may no longer see a named paper gets none of it; a paper of the earlier run limited: no `on`, `leavesOut` 1, a plain question; expunged while it works: the same. *Made-up data:* `readText` in `on-record.ts` answers a page beyond the end with an empty list; for a number it has to refuse as `reading-on.test.ts:34` does.
`slice/answer-check` `searched.test.ts`: `resultWithout` leaves nothing of `notWhole`.

**B: ui/ai, edge/words, 105\***
| File | What |
|---|---|
| `read-on.ts`, new, 50 | `readsOn(turn, names)`: papers whose names came, with the pages of `asked.on` added, without one that these make whole; `askOn(turn, papers)`: the turn's own `over`, `{...asked, before: [...beforeOf(asked), {by: "assistant", words: "", run, quotes}], on}`; `quotes` as piece 3's `quotesOf` has them; `notPicked`; `carried(picks, result)` |
| `searched.ts`, 12 | the heading, the papers and the press, behind `notRead`'s lines |
| `conversation.ts`, 14 | `namesIn`: the papers of `notWhole` and of the quotes in `on`'s turn; `reads-on` and `not-picked`; finding 5 |
| `keeper.ts`, 12 | `#take`: with `on`, the picks that stand for that run, in `Kept` or in `Held.picks`, through `carried` (finding 12) |
| `asking.ts`, 8 | findings 4 and 8 |
| `assistant-screens.ts`, 9 | the words |

Words: `not-whole`, `pages-of`, `read-on`, `reads-on`, `not-picked` as in paper.md §5. `read-on-means`: "Asks the same question anew, and looks in these papers first. You see what it takes before anything is sent." New, `looks-anew`: "The earlier answer can't go along any more, so no paper is looked in first." Out: `look-more`, `looks-first`. The press stands only where piece 3's menus do: a settled answer of a finished `ask`.

**Cases of B,** `read-on.test.ts`: the list with and without a number; a paper whose name doesn't come leaves no line and isn't asked for, and with none left no heading and no press; a nameless one is "a document"; whole, withheld or an older answer: nothing; what is asked, whole, over the turn's own thing; two runs' pages add up, and a paper that they make whole goes; finding 7 with a next line and with two papers; picks carried, one without its line not, `answered` not, one taken back stays so; `looks-anew`, and the count of turns; finding 5.

**Before its first run each builder traces its cases by hand (worker.md).** Old cases: none should change; A looks at `follow-up.cases.ts:177-188` (looks 10: nothing is counted below 20). **Suites once, by the last reader, with the flow's:** slice/assistant, slice/answer-check, slice/run-kinds, ui/ai, edge/words.

## 7. For the folds
As paper.md §10, and in `b7szx9` behind "the earlier answer stays as it was": "Where what was read for that answer may no longer be told, it is asked as a plain question, and that is said first." `ai-flow.md`: §4's sentence on the fence (the paper says §6), §4's row "Not read on", and §3's rows "24 pages read" and "Look for more".

## 8. Weakest points
1. Finding 4 may come often in a busy record, since one change to any paper that was merely listed is enough. The narrower rule would need a second fence; not worth it before anybody has met it.
2. 16,000, 32,000, a quarter and three pages are guesses; the next trial tells.
3. Whoever takes the three names for all there is misreads it. "Other papers may have more" stands only where the question asks for that.

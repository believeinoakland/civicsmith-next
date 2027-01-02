# Piece 1, the rest: what wasn't read, and "Read on"
2 January 2027, a worker of Port B #36. Governed by `ai-flow.md` (§1 steps 1 and 5, §5 to §7), `ai-answering-third.md` §4 mend 4, `ai-adjust.md`, `ai-sight.md`, and the `arch-answers.md` of pieces 2, 3 and 4. Code read: claude/sm-b36-flow at 41610b7dc (S with item 1426). Nothing was run, built or asked of an AI. An asterisk marks a guess; examples are invented. Files without a folder are in `packages/slice/assistant/src`.

**In short.** The search already knows which papers bear the question's names and what of them it read. It keeps that with what was looked through, and under an answer that isn't whole up to three papers are named, each with its pages read. "Read on" is the same question asked anew as an ordinary run, to which the program brings those papers' unread pages first. **No word told to an AI changes,** the AI isn't told that there was an answer before, and the earlier answer stays as it was.

## 1. What stands already
| Needed | The code |
|---|---|
| Papers that bear the names, nearest first, each with the page to look at next | `Searched.named` and `Left.named` (`searching.ts:747`, `namedIn` at 883; `leftBy`, `exchange.ts:243`) |
| Which pages were read, and a paper's last page where a look showed it | `Left.read`, `Left.ends`; `countOf` (`paper-pages.ts:62`) learns it by one look, without a page |
| The second look reads three pages in a row of four such papers | `takesUp` (`searching-further.ts:108`). So afterwards they have three pages or more: "fewer than three" alone would name only the fifth and later ones |
| What stands beside the answer | `LookedThrough` goes into the result as it is (`...kept.looked`, `exchange.ts:573`) |
| The fence | **`ai-flow.md` §6 is out of date: "the run never read it, so the fence doesn't cover it".** Every document that a search answers with is among what that look rests on (`named`, `app/plane/src/named.ts:60`; `rest` in `kept`, `using.ts:299`), its pages read or not. So whoever may no longer see such a paper gets `withheld` (`toldTo`, `without.ts:76`), and that form drops all but `notes` |
| Titles by id, asked for when shown | `namesIn` and `askNames` (`conversation.ts:189`, `beside.ts:65`) |
| Who may be given back an earlier answer's quotes | `tellable` (`asking.ts:136`), `withoutTurns`, `removesTurns`, `lostSome`: all go by the turns in `before` |

## 2. Rulings (technical, a session's, for Bob to overturn)
1. **Which papers.** *First* those that bear a name of the question and were hardly read: fewer than three pages, or no more than a quarter of them. *Only where there is none*, those in which the search found a page that it didn't read. Each in the order of nearness, three at most. A page whose words the message had by another page (`copies`) counts as read for this choice, as in `takesUp`, and never in the number told. *Tradeoff:* a long paper read to a third isn't named; the count of pages not read stays as the only word on it.
2. **Never one that may have been read whole.** Named only where it is *known* that something is left: fewer pages read than it has, or a found page that is unread. A mail or a web page read whole would else be told as not read, since nothing tells its length.
3. **Without page numbers** (a recording, a mail, a table, slides, a web page) a paper is named without a number, and only by a found place that is unread. With pages but an unknown end: the same. No number is guessed.
4. **Counting the pages** costs one look each and no page; in the second look alone, for six papers at most, and only while more than 20 looks are left (`mayRead`). Where no second look was made, the end is known or not.
5. **Kept where the answer isn't "all"** ("some", "none", and `null`, where nobody can tell how far it goes). With "all" nothing is kept and nothing said. Nor where all in scope was read. Piece 4b adds its case, a stronger AI's "whole", in the one function that decides this (`tellsNotWhole`).
6. **By id, never by title, and the title is asked for when shown.** A paper whose name doesn't come is passed over without a word, a number or a gap; with none left, the heading and the press go too. The device can't tell "may not be seen" from "not read just now" here without telling the first, so it says nothing of either. *Tradeoff:* while the program can't be reached the line is missing.
7. **For whoever may see less, after an expunging, for a run over a hidden project:** nothing of the field (`resultWithout`, `expunging.ts:203`). No line is needed for it; cases hold it. Papers kept from AI are in no search of the run's, and the constant sentence on texts for members says that always. **In an export:** nothing. Answers are never exported (`exported.ts`, `7z23py`).
8. **"Read on" is a new question run with the same words and the same turn before it.** It goes through the same estimate, account, bounds, checks and second look, and piece 4's stronger AI comes at its own end, if at all. *What is smaller:* to go on inside the old run isn't, since its pages and words are gone once the device has the answer (`answerTaken`).
9. **The AI isn't shown the earlier lines. The program is.** It looks up their pages again and puts them at the head of the message, then the papers to read on in, then all as ever. Why not tell the AI: the form for "lines named before" belongs to a second message about the same pages' answer, and the one for a question before would say the same question twice; and an AI that is shown an answer leans to it (`24z7dk`). *Tradeoff:* a line of the earlier answer may not be named again. So:
10. **Nothing is lost, and that is told.** The earlier answer stays above, with its picks. The new one says how many of those sentences weren't picked this time: a number and no words, since an old figure listed there would stand bare, without "replaces this". Sentences of a paper whose name doesn't come now aren't counted.
11. **The earlier answer's quotes go as a turn in `before`,** with its run and no words. So every rule on what may be told holds for them without a new fence. If that turn may not be told, `on` goes with it, and the run is the plain question again; the estimate then says that something was left out, and doesn't say which papers come first.
12. **Real progress.** The result keeps *which* pages were read, not only how many, and the new run reads others of those papers first. Else a paper of 300 pages would give the same three again, for money. A second "Read on" adds up the pages of both on the device. What the device says of it only steers where the program looks; it is never told as read.
13. **No paper named, no press.** Without one a new run would mostly read the same pages for the same price. "Look for more" in the menu of an open part is the same act under the name that fits there.
14. **Picks are set back** as the device takes the new answer: those whose lines it has (piece 3, finding 10). `answered` isn't: the member asked for more on that very part. `only` where the new answer has a heading with that number.
15. **Stopped, failed, refused:** the new turn says so as any does; the earlier answer isn't touched. **Two tabs:** two presses are two runs, each priced and agreed to by itself. The picks that go over are those that stand on the device as the new answer is taken, whichever tab made them; `filledIn` keeps what another tab wrote first.
16. **Not for** a standing question's answers, an unfinished answer (4a), or one still being taken over: the same rule as piece 3's menus.

## 3. Types, word for word
**`slice/answer-check`, `AnswerSearched`** (after `notRead`):
```ts
  /** Papers in which more may stand, where the answer isn't "all": those that bear the question's names and were hardly read, or else
   *  those with a page that was found and not read; the nearest first, three at most. `read`: the pages that the AI had, as stretches
   *  from and to, counted from 1. `of`: how many pages the paper has. `null`: it has no page numbers, or nobody knows how many; then
   *  no number is told. Whoever shows one asks for its name, and without that says nothing of it. Missing where there is none. */
  readonly notWhole?: readonly {
    readonly document: Id<string>; readonly read: readonly (readonly [number, number])[]; readonly of: number | null;
  }[];
```
**`slice/run-kinds`**, `AskedFor`'s `ask` gets `readonly on?: ReadOn`, and:
```ts
/** That a question is asked anew to read on. `run`: the one whose answer it goes on from. Its turn, the assistant's alone, stands last in
 *  `before` with no words, and its `quotes` are the sentences as the member left them: the program looks their pages up again, and no AI
 *  is told of them or of this. Where that turn may not be told, this goes too. `papers`: those to look in before others, three at most,
 *  each with the pages read already, as `AnswerSearched` of `slice/answer-check` has them. One that the run may not read is passed over. */
export type ReadOn = {
  readonly run: string;
  readonly papers: readonly { readonly document: string; readonly read: readonly (readonly [number, number])[] }[];
};
```
**Inside `slice/assistant`:** `LookedThrough` takes `notWhole` too; `Further` gets `notWhole`; `searchedFor` gets a last argument `on: { quotes; papers } | null`. No type of its contract changes, and no op, state, table or migration is new. Its text needs one line at `quoteRun`*.
**`ui/ai`:** none; `Kept` stays form 1, and `Kept.asked` has `on` by itself.

## 4. What changes, by package (lines of code)
**`slice/assistant`, 165**
| File | What | Lines |
|---|---|---|
| `not-whole.ts`, new | pure: `notWholeOf({named, unread, read, copies, endOf})`, rulings 1 to 3; `stretches` from `paper-pages.ts`, exported | 45 |
| `searching-further.ts` | at its end, for up to six candidates `countOf`, then `notWholeOf` over `found.named`, `found.read`, the message's own pages and `pages` still unread. The loop of `readsOn` that reads outward from some pages becomes a function of its own (`outward`), used below too | 20 |
| `exchange.ts` | `lookedThrough` and `lookedFurther` take it along; `tellsNotWhole(came)` in `resultOf` leaves it out with "all"; the search is given `on` | 22 |
| `searching.ts` | with `on`: after the former question's quotes, 8 of its own by the same search (`again`), each only where its own paper still has it; `fills` with these; then its papers by turns, `outward` from the pages read, or from the page found, or from the first; pages in `read` passed over; 48,000 characters for all of them. One without page numbers: one look of 50 units from the place found. Then all as ever | 50 |
| `former.ts`, `jobs.ts`, `asking.ts` | `beforeOf(asked)`: the turns without `on.run`'s. `lastOf`, `formerIn`, `goesOn` and `jobFor` go by these; `goesAlong` keeps the turn of `on` too. Where the question is no job, `on` and its turn are left out | 16 |
| `parsing.ts` | the second form of `ask`; of more papers the first three are taken, and a stretch that isn't two whole numbers in order is passed over: nothing new is refused | 6 |
| `without.ts`, `entering.ts`, `expunging.ts` | `withBefore(asked, before)`, one function for the three that cut turns: `on` goes once its turn is gone | 6 |

**`ui/ai`, 120**
| File | What | Lines |
|---|---|---|
| `read-on.ts`, new | `readsOn(turn, names)`: the papers whose names came, each with its pages and those of `asked.on` added up, without any that these make whole; `askOn`: `{...asked, before: [...beforeOf(asked), {by: "assistant", words: "", run, quotes}], on}`, `quotes` as piece 3's `quotesOf` has them after the picks; `notPicked`; `carried(picks, result)` | 55 |
| `searched.ts` | the heading, the list and the press, behind "Pages found and not read" | 16 |
| `conversation.ts` | `namesIn` asks for these papers and for those of `on`; the two sentences in a turn that reads on | 16 |
| `keeper.ts` | `#take`: with `on`, the picks of the `Kept` of that run go through `carried` into the one it writes, where the device has one | 12 |
| `asking.ts` | the estimate names the papers, unless turns were left out; `saidAlong` counts without `on`'s turn, and "without what was said" keeps it | 15 |
| `picks.ts` (piece 3) | "Look for more" in the menu of an open part | 6 |

`slice/answer-check` and `slice/run-kinds`: the types alone. `edge/words`: 20. **In all 320 of code\*, and some 170 of tests.** The page's 300 had no room for the act. What could go, and what it costs, is in §8.
Who builds it: one builder, behind pieces 2 and 3 in `ui/ai`; the part in `slice/assistant` can go before or beside piece 3, and goes before 4b.

## 5. What a member reads (`screen.assistant.`)
| Key | English | Where |
|---|---|---|
| `not-whole` | Not read whole, so there may be more here: | under an answer that isn't "all"; behind it each paper by its name, as a link |
| `pages-of` | Pages read: {read} of {pages} | behind a paper whose number is known, "0 of 12" too |
| `read-on` | Read on | the press beneath that list |
| `read-on-means` | Asks the same question anew and looks in these papers first. You see what that takes before anything is sent. | what the press says of itself |
| `look-more` | Look for more | in the menu of an open part, the same act |
| `looks-first` | It looks in these papers first: | in the estimate |
| `reads-on` | This looks further into a question asked here before. That answer stays as it was. | at the head of the new turn |
| `not-picked` | Sentences of the earlier answer that weren't picked this time: {count} | beneath the new answer, where there are any |

- Where the answer is "all": nothing, as today. Where **nothing was found:** the sentence that stands today (`found-nothing`, or what the AI found), with `not-whole` beneath. Never "none of its pages answers", never a word on what an unread page holds.
- **Why not the page's "Not read on: ‹paper›, 2 of its 40 pages":** it reads as though two pages were *not* read, and fits neither a paper of which nothing was read nor one without page numbers.
- None has an avoided word (held by eye against the patterns of `runs/avoid.py`, which reads a commit; the builder runs it).
- Shown after the estimate, if agreed: the cost and the bounds of any question. With piece 4 its "up to" stands there too, since a new run may call the stronger AI once more.

## 6. Old cases that change
- **`slice/assistant`: none, read by hand.** The two that compare `searched` whole (`exchange.cases.ts:119`, `second-look.cases.ts:60`) have "all", so the field is missing; `second-answer.cases.ts:38` picks its fields, and at line 58 the looks stay 4, since no second look is made there. The tests of the search (`reading-on.test.ts`, `searching-further.test.ts`, `papers-in-turn.test.ts`) count pages and no looks, and counting a paper's pages takes none.
- **`ui/ai` `searched.test.ts`, `keeper.test.ts`, `quotes-along.test.ts`:** none. **`edge/words`:** no new code, so `unmet-types.ts` stays; `slice/run-kinds` `contract-types.ts`: none.

## 7. New cases, one line each
- **`slice/assistant` `not-whole.test.ts` (pure):** two pages of 40 are named; three of 12 are, four of 12 aren't; a page had by a copy counts for the choice and not in the number; a paper of two pages read whole isn't; one without pages, only by an unread place, and without a number; an unknown end, the same; names before the others, and those only where no name's is hardly read; three at most, the nearest first.
- **`read-on-search.test.ts` (made-up record):** a paper named gets other pages than those read, outward from them; two papers go by turns; no more than 48,000 characters, and the question's own pages still come; a line's page comes first, and one whose paper has it no more brings nothing; a paper refused at the door is passed over, and the rest goes on; the former question's quotes still count.
- **`workers/read-on.cases.ts`:** open: the field is there, and after a second answer that is whole it isn't; the message of a run that reads on is, for the same pages, word for word that of a plain question; somebody who may not see one of these papers now gets none of it; a paper of the earlier run expunged: the turn and `on` go, and the run is a plain question; a question behind another keeps that one as its former.
- **`slice/answer-check` `searched.test.ts`:** `resultWithout` leaves nothing of `notWhole`.
- **`ui/ai` `read-on.test.ts`:** each row of §5; a paper without a name leaves no line, number or press, and isn't in what is asked; "all" says nothing; what is asked, whole; pages of two runs add up; picks go over where the line is there, `answered` and a lost line don't; the number of those not picked counts no paper without a name; "without what was said" keeps the earlier lines; no press before the answer is kept.

**Suites due, once, by the last reader:** slice/assistant, slice/answer-check, slice/run-kinds, ui/ai, edge/words: the flow's five, none more.

## 8. What could be cut
| Cut | Lines, tests included* | Cost |
|---|---|---|
| The eight searches for the earlier lines' pages | 20 | a line that only the second look had found may be missing from the new answer |
| `not-picked` | 25 | a line that fell away isn't told; the earlier answer shows it to whoever compares |
| Picks set back | 45 | what was left out may come back: against `3sjajj` ("no AI changes it back"). Not advised |
| Ruling 1's second half, papers without a name | 15 | a question without a name in it never gets the press |
| The act, all but the naming | 330 | mend 4's first half alone, some 160 lines, and the page's promise open |

## 9. Later jobs
- **Piece 4b:** its `left` at stage `more` and this field come from the same end of `searchedFurther`, so they are written once; `tellsNotWhole` takes `stronger-all` in. `hardly read` isn't used as a sign for the stronger AI.
- **Piece 4c** is to leave out pairs that the member settled, and its paper guesses that piece 1 puts them into `ask`. It doesn't: nothing reads them yet. 4c adds to `ReadOn` `settled?: readonly (readonly { readonly document: string; readonly quote: string }[])[]` ("each a group that the member said differs, or doesn't"); `on` goes with its turn, so they are fenced already. Same landing, so no package opens twice.
- **Tables, editions, "Add it to the answer":** nothing here stands in their way. Another job can have a `notWhole` of its own.

## 10. The fold (item 1408), for the landing
**`b7szx9`, "Answering a question from the record",** behind "It says how many pages were read, of how many papers, and what it knows of those that weren't":
> Where the answer isn't whole, or nothing was found, it names up to three papers in which more may stand, each with how many of its pages were read where that is known: those that bear the question's names and were hardly read, or else those with a page that was found and not read. A member may have it read on: the same question is asked anew, with what it costs told first, the program looks in those papers before others, and the earlier answer stays as it was. The AI isn't told of it. What the member had changed is set back in the new answer where its sentences are there, and how many sentences of the earlier one weren't picked this time is told.

**`7z23py`:** no change; the quotes go along as with any next question. **`5bp3ng`, `qg3bg3`, `3sjajj`, `kpwtmx`, `hjk254`:** hold as they stand, and are cited at the code. **What the code doesn't do of it:** a standing question's answers have no "Read on". **Who still owes:** none. In `ai-flow.md` §6 the last sentence on the fence and the wording in the table change, and §5's row "24 pages read" goes (the papers stand in view, without a menu).

## 11. Weakest points
1. **The names come from the question's words,** a capital or a number. A paper that calls the same thing otherwise isn't named, and the member may take the three for all there is. "There may be more here" says nothing of other papers; `may-be-more` and the counts of pages stand beside it.
2. **A new answer can be poorer than the first,** since the named papers take up to half of the message. Both stand, and `not-picked` tells.
3. **The same words may bring the same reading.** Where the unread pages have nothing, the member has paid for that; the pages are added up, so that no press pays for them twice.
4. Nobody has tried a quarter, or 48,000 characters.*

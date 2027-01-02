# Piece 3, read blind, 2 January 2027. Governs over paper.md; arch-answers.md governs over this
Read: ai-flow.md, ai-adjust.md, items 1374, 1375, 1380, 1381, `3sjajj`, `b7szx9`, `7z23py`, `vm8xj2`, the code of origin/claude/arch48-ai (d9c97763c9), S's changes in the same files, and both papers. Nothing run or changed. * marks a guess. Where this is silent, paper.md holds.

**READY TO BUILD, as cut here: about 850 lines\* with tests, not 1,250.** It is built on piece 2 (`twoAmounts`, `heads`, `replaced`).

## 1. Findings
**W** weighs.

| # | Finding | What holds now |
|---|---|---|
| 1 **W** | **The two papers open one name twice.** Piece 2 has `reckoned` inside found/ai-jobs over sentences *with titles*, giving `differBy`, `twoAmounts`, `heads`, `counted`. Piece 3 has another `reckoned` in the contract, over `AnswerStands`, without titles, giving `answers`, `notAnswered`, `isOpenUntold`, `counted`. | Only piece 2's, on the server, not in the contract. Out of piece 3: `AnswerStands`, `Reckoned`, the exported `reckoned`, `standsOf`, and the changes to `areOfOne` and `Titled` |
| 2 **W** | **The device could give another answer than the server.** The server would reckon over the named lines and again over the lines as shown, and the device a third time. They part where a line stands beneath another only by `next_shown` (the paper says so itself in ruling 1), and for every kept answer without the new fields. | **Without a pick the device shows what came, unreckoned.** After a pick it only *narrows* what came (§3). It proves nothing anew, so it needs no titles and no numbers |
| 3 **W** | **Two signs of doubt for one spot.** Piece 2 tells `twoAmounts` in words, by a looser rule; piece 3 puts its dot by the strict `differBy`. A member would see piece 2's sentence without a dot, and its menu nowhere. | The dot and its menu stand on piece 2's sentence, and nowhere else. `doubts` goes |
| 4 **W** | **Every sentence would look like a heading.** A `fold`'s title is bold and in the accent colour, with a triangle (`screens.css:1615`, `.mk-details summary`). That is the menu in view, against item 1380. | Two CSS rules in `ui/assets` (§5). The paper left that package out |
| 5 **W** | **Picks of an answer that the device couldn't keep are lost when it is kept after all.** `#take` tries again every 45 seconds (`keeper.ts`, end of `#turn`) and writes a `Kept` without them. The paper holds them in the panel's memory, which the keeper doesn't see. | They stand in the keeper's `Held`, and `#take` writes them along (§5) |
| 6 **W** | **An estimate on the screen goes out with the old answer.** `Quote.asked` holds `before` as it was when the member asked. A pick made afterwards isn't in it, and the line left out goes to the AI. | A pick puts away an estimate that waits (`putAway`), unless it is of a run that stands already (`quote.run !== null`) |
| 7 **W** | **The empty list of quotes would never arrive.** After an answer that found nothing, `wordsOf` is blank, and `saidBefore` drops a turn without words, its quotes too. On the server `lastOf` makes one of "no quotes" and "an empty list" (`former.ts:19`). | §4 and §5. It mends both cases of question 6 |
| 8 **W** | **What replaced a line is left out, and the old line stays beneath nothing.** By piece 2 (ruling 4) nobody is shown a replaced line without what replaces it. The next question would take the old figure along bare. | What stands beneath a line goes with it into its fold and out of what goes along, unless it answers itself or another standing line needs it. One in `replaced` always goes with the last line that replaces it |
| 9 **W** | **A line loses its guard in what goes along.** Of two lines where the second "comes next and may change" the first, leaving out the second would send the first to an AI without it. | In what goes along the first then has the second's words behind it (`next_shown` becomes `with_next`). On the screen its label stays |
| 10 | **A pick carried by piece 1 outlives its answer.** `LineAt` holds a paper's words. Carried to a new answer whose lines don't have that one, they would stand there for another 30 days, perhaps of a paper limited since. | Piece 1 carries only picks whose lines the new answer has. In piece 3 a pick and its line stand in one `Kept`, which never changes |
| 11 | **The member isn't told that the next question goes by their picks.** | "You changed this answer. Your next question goes by it." |
| 12 | **The hint stands on narrow screens only,** so whoever uses a keyboard or a screen reader never learns of the menus. | It stands on every screen, above an answer that has no pick yet |
| 13 | A label that only *says* a line was left out is told twice: the line stands at its place, with its number, as "Left out by you". | `lacks` and the three "Sentence 4, which you left out, gives ..." go: the old labels still point to that number |
| 14 | `MemberPick` has codes, so `edge/words/test/unmet-types.ts` wants it, under `shape`. | B adds it |

**Looked at and sound**
- **Another member, a copy, an export, the record:** no way was found. Picks go nowhere but into `before` of the same member's next question. `toKeep` copies drafts alone.
- **Two tabs:** `keep` changes what stood in one transaction, and the others hear of it. An older tab spreads what stood (`filledIn`), so picks stay, though it doesn't show them or go by them until it is reloaded.
- **A second member on the device** has other keys. After signing out it all stays, as today. **Storage lost:** the answer and its picks go together.
- **A paper limited or expunged later:** the kept answer keeps its words on the device up to 30 days, longer under a hold. That is so today; picks add nothing to it, and don't lengthen it (`at` is never touched).

## 2. Types
**First commit, by A, for pieces 1 to 3** (by Arch's answer 7; 4b's and 4c's only once their paper was read blind). Each piece's fields are its own paper's. Of piece 3, and no more:
```ts
// found/ai-jobs, AnswerFromRecord.counted: one field more, `at`
  /** `at`: the places of the sentences that give the first of the two days, and of those that give the second. */
  readonly counted: { readonly from: string; readonly to: string; readonly days: number;
    readonly at: readonly [readonly number[], readonly number[]] } | null;
// slice/answer-check, AnswerSearched: the same `at?` on `counted` (optional), and
  /** `parts`: what the question asks for, as an AI told it apart: the question's words, `null` where they aren't known; the places of
   *  the sentences that answer it; and whether the AI calls it whole. Missing where `answers` is `null`, and in an older answer. */
  readonly parts?: readonly { readonly asked: string | null; readonly lines: readonly number[]; readonly isWhole: boolean }[];
```
**Of the paper's three fields one is needed.** `parts`: yes, nothing can be told after a pick without it. `numbers`: no, since piece 2's `heads` has the places and nothing is proved anew. `mayCount`: no, since a count never comes by a pick. *Tradeoff:* leaving out a third day brings no count, and leaving out one of three amounts brings no dot.

**found/ai-jobs, in the same commit:** `LineAt` and `MemberPick` as in the paper, with its comments; `picked`; `unpicked`; and
```ts
/** Of an answer what its member's picks bear on, by the places of its lines. */
export type PickedFrom = {
  readonly lines: readonly LineAt[];
  readonly answers: AnswerFromRecord["answers"];
  readonly parts: AnswerFromRecord["parts"] | null;
  readonly with: readonly { readonly at: number; readonly needs: readonly number[]; readonly replaced?: readonly number[] }[];
  readonly first: readonly number[];
  readonly differ: AnswerFromRecord["differ"];
  readonly twoAmounts: AnswerFromRecord["twoAmounts"];
  readonly heads: readonly { readonly number: string; readonly at: readonly number[] }[];
  readonly countedAt: readonly [readonly number[], readonly number[]] | null;
};
/** How it stands by them. Nothing is proved anew and no line is taken away: a count and a sign of doubt only go. */
export type Adjusted = {
  /** For each line: `gone`, with the line above it that was left out. `byMember`: a pick of this very line put it there. */
  readonly lines: readonly { readonly stands: "as_it_came" | "left_out" | "gone" | "put_in"; readonly byMember: boolean }[];
  readonly answers: "all" | "some" | "untold" | "nothing_left" | null;
  readonly open: readonly { readonly asked: string | null; readonly byMember: boolean }[];
  readonly answered: readonly (string | null)[];
  /** Those of `differ` and of `twoAmounts`, by their place there, on which a pick says "same" or "differ". */
  readonly saidOfDiffer: readonly ("same" | null)[];
  readonly saidOfTwo: readonly ("same" | "differ" | null)[];
  readonly isCounted: boolean;
};
export const adjusted: (from: PickedFrom, picks: readonly MemberPick[]) => Adjusted; // canon:3sjajj
```
Out: `AnswerStands`, `Reckoned`, `doubts`, `lacks`, `unmet`, `AnswerFromRecord.mayCount`, `some-differ` by `by`.

**`adjusted` stays in found/ai-jobs, by Arch's answer 9,** with `"sideEffects": false` there (and in found/ai-exchange only if the bundler's list shows that package). *One word to Arch, for which nobody waits:* it now imports nothing and agrees with no other sum, so it could be `ui/ai/src/adjusted.ts`. Then both manifest lines, 3,000 bytes of contract and the look at the bundle go (some 50 lines), and finding 14 too.

## 3. What a pick does
Order: `only`, `leave_out`, `put_in`, what goes along with a line (finding 8), groups, parts, `answered`. A `does` that isn't known is passed over, as is a pick whose line isn't there. Nothing is counted or told of that.

| Of | Rule |
|---|---|
| a part that came whole | whole while all its lines stand. **Some left out:** whole only if each of these stands in a group of `differ`, or in a pair said to "differ", with a line that stays in the part, and that group isn't said "same"; or if `only` alone took them and one stays. Else untold. **All left out:** open, `byMember` |
| a part that came open | open |
| `answered` | that part is neither open nor untold, as long as any line stands |
| `answers` | `null` as it came; `nothing_left` where no line that answers stands; `some` where a part is open; `untold` where one is untold or `parts` is missing and a line was left out; else `all`. An answer that came as "none" has no sentence and no menu |
| `put_in` | the line keeps its number and is drawn last among those that answer, outside the fold of more than eight. It closes no part. The count of days goes |
| the count of days | stays while each list of `countedAt` has a line that stands and nothing was put in. Without `at` it goes with the first line left out |
| `twoAmounts` | goes where one of its two lists has no standing line |
| labels of `differ` | never go by a line left out. "They don't differ": an AI's label becomes "You said that these don't differ.", with the old label inside its fold. A proved one stays, and that sentence stands behind it (Arch, 2) |

## 4. Builder A, about 420\*: found/ai-jobs, slice/answer-check, slice/assistant
Pushes the types first, then:
- **found/ai-jobs:** `src/adjusted.ts` (150*): `adjusted`, `picked`, `unpicked`. `at` is filled where piece 2's `reckoned` counts. No word to an AI changes here: `VERSION` is piece 2's 7.
- **slice/assistant `exchange.ts`** (15*): in `resultOf`, `parts` where `isAll` and `came.answers !== null`, each place by `placesOf` as in `standing`; `counted.at` the same. `ofNow` gives an older `counted` two empty lists.
- **`former.ts`, `jobs.ts`** (8*): `Former.hasQuotes`, true where the assistant's turn has the field `quotes`, be it empty. `goesOn` asks for `hasQuotes && (quotes.length === 0 || one of them isn't blank)`, and the rest as today. Without the field it goes the old way.
- **slice/run-kinds:** the one sentence on `quotes` is written in the first commit: "An empty list says that the papers were asked and that no sentence of theirs stands as its answer." (The paper's sentence speaks of a member only, and is untrue of an answer that found nothing.)
- Who may see less gets none of the new fields: `withheld` has only what piece 2 gives it.

**Cases:** `adjusted.test.ts`, one for each row of §3, findings 8 and 10, an unknown `does`, `picked` replacing and `unpicked` restoring. slice/assistant: `parts` and `at` over a sentence that is shown twice; neither where a line is held back; an empty list of quotes goes on as a question to the papers, no list goes the old way.

## 5. Builder B, about 430\*: ui/ai, edge/words, ui/assets
Begins on A's commit of types with made-up answers; ends on A's branch.
- **`keeper.ts`** (35*): `Kept.picks?`, form 1. `Held.picks`, by mark, for an answer with `notKept` set. `pick(mark, change)`: where the device keeps the answer, `kept.keep(mark, ...)` as in the paper, which then reads back; else into `Held.picks`. `#take` puts `Held.picks[mark]` into the `Kept` that it writes; `filledIn` leaves picks that stood alone. Each pick first puts away an estimate that waits (finding 6). Where the device fails or nothing stands there, `Held.notPicked` names the mark, and the answer says "This device couldn't keep that change, so nothing was changed." until the next pick.
- **`conversation.ts`** (30*): `Turn.picks`, set in `ofKept` and `ofFollowed`. `leftAs(result, picks)` gives the raw result without what is left out or gone, with every place mapped, `first` without what was put in, and finding 9; `asRead` then orders it as ever. `wordsOf` and `quotesOf` go by it. `saidBefore` sends `quotes` for every answer that has `searched`, an empty list too; where no sentence is left its words are `screen.assistant.said-none`. `judging` gives nothing where `searched` is there.
- **`picks.ts`** (110*): the menus. **`searched.ts`** (80*): the drawing. `asRead` isn't changed: no number moves by a pick.
- **No menu** where `searched` is missing or withheld, on `also`, on a line that differs only from itself, or before the answer is settled here (`kept !== null || notKept !== null`).

**How it is drawn**
- **A sentence:** `layout("passage", fold("line-‹number›", {key: "line-words", values: {words}}, menu))`; its papers' links stay beneath it, outside the fold. The title takes a key with values and no view, so the words go in as a value, as `screen.find-in.term-of` does.
- **A label:** `layout("small", layout("small", fold(...)))`: twice, which no other screen does, so that the CSS finds it. A passage would put a quotation's bar and larger letters around Civicsmith's own words.
- **CSS, `screens.css` of ui/assets** (14*): for `.mk-passage > .mk-details > summary` weight 400, colour inherited, no marker, a light underline on hover and on `:focus-visible`; the same for `.mk-small > .mk-small > .mk-details > summary`. First look by `git grep` that no other screen puts a fold right inside a passage, or one `small` right inside another around a fold. The focus ring stays the shell's.
- **Left out:** the same fold at the same place and with the same number, titled "Left out by you"; inside the sentence, what went with it, and "Put it back". Since the fold's name is the same it stays open, and "Put it back" takes the key of "Leave it out", so that the keyboard stays on it and a screen reader reads the new name.
- **`only`:** the other heading's sentences in one fold, "Left out by you: {number}", with "Show both".

| Pressed | Head | Press |
|---|---|---|
| a sentence | Picked by AI / Picked by you (put in) | Leave it out / Take it out again |
| an AI's label on two or more | Picked by AI | They don't differ |
| a proved label on two or more | Counted by Civicsmith | They don't differ |
| "• Two amounts stand here for this. ..." (piece 2's key; the dot is put before it here) | "The AI didn't mark them. Civicsmith sees only some mistakes." | They do differ; They don't differ |
| a sentence under "Named at first" | Picked by AI | Put it with the answer |
| the words of an open part, or "part-untold"; only where `parts` is there and a line stands | Picked by AI | It's answered here |
| a heading of piece 2 | none | Only this one |

After each the way back stands in the same fold: "Put it back".

**Words, some 22:** those above, and: "Press a sentence, or a line beneath it, to change it."; "You changed this answer. Your next question goes by it."; "As you left it, there is a sentence for each part."; "You left out a sentence, so Civicsmith can't tell whether the others answer all of it."; "As you left it, no sentence answers this:"; "You left out every sentence."; "You said that this is answered:"; "You said that these don't differ."; "You said that these differ."; `said-none`: "No sentence of the papers stands as an answer." For some-differ the three keys stay, with the numbers as a value.

**Cases:** `picks.test.ts`: each menu by its keys; a line left out keeps its place and number; a line put in is seen beyond eight; no menu in the four cases above; nothing left out goes along, and finding 9. `keeper-picks.test.ts`: two tabs, one line, the later; an older `filledIn` keeps picks; picks made while `notKept` stand in the `Kept` written later; nothing stands, nothing is written, and that is told; a waiting estimate is put away. Old cases: as the paper lists, and `ai.test.ts:978` (judge) is looked at.

**Suites once, by the last reader:** the paper's five, and ui/assets.

## 6. What went, and what it costs
| Cut | Lines\* | Cost |
|---|---|---|
| a second `reckoned`, `AnswerStands`, `numbers`, `mayCount`, numbers for titles | 170 | no count and no dot *comes* by a pick |
| `doubts` | 50 | none: piece 2 has the sign |
| `lacks`, and what the left-out line gives | 45 | the reader looks at the number named |
| "Show it as it came", `asCame` | 45 | no one press for all; each thing as it was stands in its own fold |
| `unmet` and its sentence | 25 | comes with piece 1, if at all: here it is always 0 |
| `asRead` moving a line put in; folds named by former places | 35 | none |
| the hint by width; menu on "one thing in two ways" | 30 | none; the page doesn't ask for it |

*Could go further, not advised:* `only` (40), which would leave piece 2's headings without the press that §1 of the page promises.

## 7. The paper's rulings and for-arch.md
**Rulings.** 1 overruled (findings 1, 2). 2, 4, 6, 9, 11, 12 agreed; 4 with more than two lines settles the whole group. 3 agreed, in the words of §3. 5 by finding 13. 7 agreed but for "Show it as it came". 8 agreed but for the count. 10 overruled (finding 3).

**Questions.** All stand as Arch answered them. Beside that:
- 1: agreed. What `3sjajj` then says of a right click and a long touch is in the fold's text; no word on the screen.
- 2, 3, 4, 5, 11: agreed.
- 6: agreed, but it takes finding 7, not one line.
- 7: agreed. **The types hold for 4b and 4c:** they add lists by place beside these and change none of them. 4b needs who named a line, and for answer 8 on which lines the stronger one's "whole" rests: a list on `parts`, which a left-out line outside it doesn't touch. 4c's pairs are as `twoAmounts`, and `differ` is there for them.
- 8: for 4b, not here.
- 9: see §2; holds as answered until Arch says otherwise.
- 10: agreed.

**Canon folds.** As drafted, but in `3sjajj`: "and how far the rest answers is worked out anew and told as the member left it" gets behind it "; a count of days goes where one of its two days was left out or a sentence was put in". `b7szx9` and `7z23py` as drafted.

## 8. Weakest points
1. Nobody has tried a whole sentence as a button: with a screen reader it is read as one long name, and its text is harder to select. The page's outsider looks before it is offered to a team.
2. "Can't tell whether the others answer all of it" will stand often, since any sentence left out of a whole part brings it.
3. A hint at every answer may tire. It goes with the first pick in that answer, and not for good.

# Piece 3, "The member's changes": on paper, 2 January 2027
By `ai-flow.md` at origin/claude/arch48-flow2 (4c06d021e7; its §5 and §7 govern), items 1374, 1375, 1380, 1381, 1423, 1429, 1432, 1433, and the code of origin/claude/arch48-ai (559b72f222, "1426" here). Nothing is built, no test was run, no AI asked. * marks a guess. Examples are invented.
## 1. What moves between S (43f1b0c2e1) and 1426
`git merge-tree` of the two is clean. S has 1426 as of eaebd1144; beyond that 1426 brings:
- **found/ai-jobs:** `AnswerFromRecord` has no `apart` any more, and has `parts`, `with`, `differBy`, `namedAtFirst`, `isOpenUntold`; `answers` is the program's sum of `parts`. New `src/differ-by.ts`, `src/named-lines.ts`; `from-record.ts` rewritten (VERSION 4 becomes 6); `areOfOne` in `matter-numbers.ts`; `moneyAt`, `markedIn` in `amounts.ts`. `set-apart.test.ts` goes.
- **slice/assistant:** `exchange.ts` (`ofNow`, the results' new fields), `papers-own.ts` (`standing`, `differing`), new `pages-beside.ts` and `paper-pages.ts`, `searching.ts`, `searching-further.ts`, `desk.ts` (cut replies). `contract.ts`, `read.ts`, `carried.ts`, `finds.ts` differ by S's own work alone.
- **ui/ai:** `searched.ts` (`asRead` with `with` and `first`; labels by `differBy`; folds past eight and "Named at first"); one call in `conversation.ts`.
- **edge/words:** `assistant-screens.ts` (differ, read-with, folds, part-untold), `codes/slice-answer-check.ts` (`answers` as the AI's word; `differBy`), two lines in `codes/index.ts`.
**What §5 of the page doesn't know:** the device has no `parts`. They stop in `exchange.ts` (`resultOf`), and `AnswerSearched` carries only `notAnswered`. Without them nothing can be worked out after a pick, so three fields go along (§3). Nor are the papers' titles on the device, by which the program knows that two lines are of one contract: the *numbers* in the titles go along, not the titles.
## 2. Rulings (technical, a session's; tradeoff behind each)
1. **One function reckons, for both.** `reckoned` works out how far lines answer and the days between two. The job uses it, the server uses it again over the lines as shown, and `adjusted` calls it with the picks. Without a pick the device's sum is the server's by construction; nothing compares the two. *Tradeoff:* a line that stands beneath another only since it may take it back now counts for the days too, so that rarely a count goes that stood before.
2. **A sentence left out stays at its place as one line, "Left out by you",** which opens to the sentence and "Put it back". Numbers don't move, the keyboard stays where it was, and nobody forgets what they took out. *Tradeoff:* the answer doesn't get shorter by it.
3. **A part is whole by the AI's word about all its lines.** Once one is left out the program can't tell, and says so, except (a) where a line that stays in the part gives the same thing (the two stood in one group of `differ`): whole stays; (b) no line of it is left: it is open. The member can say "It's answered here". *Tradeoff:* leaving out a needless sentence costs the line "a sentence for each part" until that second press.
4. **"They don't differ" never takes off a fact.** An AI's mark is replaced by "You said that this and sentence 4 don't differ". A proved one stays, with that behind it. *Tradeoff:* a proved difference can't be made to go, only answered.
5. **What was left out is told where it matters:** at a sentence that it differed from, and at one that needed it ("You left out a line that belongs with this"), as a condition, a later change, or the line that shows a draft. So no figure gets firmer silently.
6. **What the member says is worded as theirs and never as a finding.** No menu line speaks of a rule, a breach or who was wrong (27 December 2026; `mc3h9x`). Picks go into no record, proposal, case or export.
7. **The later pick for the same thing takes the earlier one's place,** within one transaction of the browser's store, so of two tabs the later holds. The AI's own answer is never written over: "Show it as it came" gives it. *Tradeoff:* what was picked and then unpicked is nowhere (`ai-adjust.md` §4: "What was only tried leaves no trace").
8. **A line is found again by its words and one place at least** (paper and address) that it still has. Not found: the pick does nothing, stays kept, and is counted ("Changes that fit no line here: 2"). *Tradeoff:* a paper read again with other letters loses the pick, which is told, rather than guessed at.
9. **No pick before the answer is settled on this device:** menus open only where the answer is kept, or where it is known that it won't be. So an unfinished first answer (4a), which has no mark, has none.
10. **The dot stands on one sign:** two sentences of one part, or one that the member put in and another, are proved to give two amounts (`differBy` of the two is "amount"), no AI marked them, neither is beneath the other, and no pick is on them. The strict proof is used, so some such pairs get no dot; its menu says that Civicsmith sees only some mistakes.
11. **"Put it with the answer" closes no part.** The line counts as answering (an answer of "none" becomes "some"); which part it answers only the member knows.
12. **The press is the shell's `fold`,** with the sentence or label as its title: a native disclosure, opened by click, tap, Enter and Space, and read out as collapsed or expanded. `ui/shell` stays shut. *Tradeoff:* a right click and a long touch wait (for-arch, question 1); text in a title is harder to select, and stands whole on its page.
## 3. Types and contract text
**found/ai-jobs, `contract.ts`** (49,883 bytes; +5,200*). `AnswerFromRecord` gains one field:
```ts
  /** Whether days between two may be told: the question asks for a length of time or a term, and nothing in the answer had a fault. */
  readonly mayCount: boolean;
// ---- an answer as its member leaves it ----
/** A line of an answer, by which it is found again: the places that have it, and its words. Never its number, which moves. */
export type LineAt = { readonly places: readonly { readonly paper: string; readonly address: string }[]; readonly text: string };
/** What a member changed of an answer. `leave_out`: a line is no part of it. `put_in`: one that stood apart is. `same`, `differ`: these
 *  lines don't give one thing differently, or do; of one line alone, that it gives a thing in two ways. `answered`: the part that the
 *  question's words `asked` ask for is answered by what stands, `null` for the parts whose words aren't known. `only`: of several
 *  contracts or cases the one with this number. Each is the member's word, and says nothing of whether an AI was wrong. */
export type MemberPick =
  | { readonly does: "leave_out" | "put_in"; readonly line: LineAt }
  | { readonly does: "same" | "differ"; readonly lines: readonly LineAt[] }
  | { readonly does: "answered"; readonly asked: string | null }
  | { readonly does: "only"; readonly number: string };
/** An answer's lines and how they stand, whoever named them. Every number is a place in `lines`. */
export type AnswerStands = {
  /** `numbers`: for each place, in order, the numbers of contracts and cases in that paper's title. */
  readonly lines: readonly (LineAt & { readonly numbers: readonly (readonly string[])[] })[];
  /** Empty where it isn't settled how far the lines answer. */
  readonly parts: AnswerFromRecord["parts"]; readonly with: AnswerFromRecord["with"];
  readonly differ: AnswerFromRecord["differ"]; readonly differBy: AnswerFromRecord["differBy"];
  /** Those that stand apart and are no part of the answer. `isHeldBack`: a line was held back, so that nobody can tell how far these go. */
  readonly apart: readonly number[]; readonly mayCount: boolean; readonly isHeldBack: boolean;
};
export type Reckoned = Pick<AnswerFromRecord, "answers" | "notAnswered" | "isOpenUntold" | "counted">;
/** How far the lines answer, by the parts, and the days between two. The program's own sum: of each part only whether it is whole is
 *  somebody's word. A server and a device come to the same by it. */
export const reckoned: (answer: AnswerStands) => Reckoned; // canon:kpwtmx
/** One more pick, in place of an earlier one on the same line, lines or part; and one taken back. */
export const picked: (picks: readonly MemberPick[], pick: MemberPick) => readonly MemberPick[];
export const unpicked: (picks: readonly MemberPick[], pick: MemberPick) => readonly MemberPick[];
/** An answer as its member leaves it. Nobody is asked and nothing is taken away: each line says how it stands now. With no pick it says
 *  what `reckoned` says. A pick whose line isn't here does nothing and is counted in `unmet`. */
export const adjusted: (answer: AnswerStands, picks: readonly MemberPick[]) => Adjusted; // canon:3sjajj
export type Adjusted = Reckoned & {
  /** For each line: whether it answers, is read with one that does, stands apart, or was left out by the member (also by `only`);
   *  `byMember`: a pick put it there. */
  readonly lines: readonly { readonly stands: "answers" | "beneath" | "apart" | "left_out"; readonly byMember: boolean }[];
  /** Whether what `answers` says rests on a pick. With `null` it is then a line left out that leaves it untold. */
  readonly byMember: boolean;
  /** The parts told as open, and whether the member opened them by leaving lines out; and those that they called answered. */
  readonly open: readonly { readonly asked: string | null; readonly byMember: boolean }[]; readonly answered: readonly (string | null)[];
  /** Each group that differs or differed: by what it is proved; whether the member alone says so; and whether they said that it doesn't. */
  readonly differ: readonly { readonly lines: readonly number[]; readonly by: "amount" | "day" | null;
    readonly byMember: boolean; readonly isSaidSame: boolean }[];
  /** Two lines that are proved to give two amounts for one part, of which nobody said anything: the program's own sign of doubt. */
  readonly doubts: readonly (readonly [number, number])[];
  /** Lines that stand though one that they are to be read with was left out; and how many picks fit no line here. */
  readonly lacks: readonly number[]; readonly unmet: number;
};
```
**slice/answer-check, `AnswerSearched`** (38,222 bytes; +900*), all optional, as an older answer has none, and then a line left out leaves it untold how far the others go:
```ts
 *  - `parts`: what the question asks for, as an AI told it apart: its words, `null` where they aren't known, the places of the sentences
 *    that answer it, and whether the AI calls it whole. Empty where that isn't settled. `numbers`: the numbers of contracts and cases in
 *    the titles of these sentences' papers, only of papers that have one. `mayCount`: whether days between two may be told. By these
 *    `adjusted` of `found/ai-jobs` works out anew what a member changed.
  readonly parts?: readonly { readonly asked: string | null; readonly lines: readonly number[]; readonly isWhole: boolean }[];
  readonly numbers?: readonly { readonly document: Id<string>; readonly numbers: readonly string[] }[];
  readonly mayCount?: boolean;
```
Who may see less gets `withheld` as today, and none of the three; when a turn is expunged they go with `searched` (`removesTurns`, unchanged).

**ui/ai, `Kept`** (no contract): `readonly picks?: readonly MemberPick[]`, form 1. An older tab spreads what stood (`filledIn`) and so keeps them, unshown.
**slice/run-kinds, `SaidBefore.quotes`**, one sentence (piece 1 opens this file, so it writes it): "An empty list says that the papers answered and that its member left none of it." **slice/assistant:** no change of contract.
## 4. Functions
| File | What |
|---|---|
| found/ai-jobs `src/adjusted.ts`, new, 230 | `reckoned` (from `resultOf` and `countedOf`), `picked`, `unpicked`, `adjusted`, `doubtsOf`. Order: `only`, `leave_out`, `put_in`, groups, parts (ruling 3, by the groups as the member left them), `answered` (only while one line stands), `reckoned` over the lines left |
| `from-record.ts` −25/+20 | `resultOf` calls `reckoned`; `mayCount`. No word to an AI, no check and no result changes, so VERSION stays 6 |
| `matter-numbers.ts`, `differ-by.ts` +12 | `areOfOne` and `Titled` take numbers in place of titles: `numbersOfMatters(title)` is all that they took from one |
| `package.json` +1 | `"sideEffects": false`: else the page's program carries every job's words to the browser (`esbuild` keeps a `new RegExp` at the top of a module) |
| slice/assistant `exchange.ts` +30 | `standsOf(shown, came)` makes `AnswerStands` after `asShown`; `resultOf` takes `answers`, `notAnswered`, `isOpenUntold`, `counted` from `reckoned`, and sends the three fields; `ofNow` gives `mayCount` as `counted !== null` |
| `jobs.ts` +6 | `goesOn`: the last turn goes along where it has a quote, *or an empty list of them*. `askedBefore` says nothing of lines where there are none already |
| ui/ai `src/picks.ts`, new, 210 | `linesOf(result)` (words without what comes next, by `namedAlone`); `menuOf` for a sentence, a label, a part, the dot; `leftAs(result, picks)`, which gives an answer without what was left out, for what goes along |
| `searched.ts` +90/−40 | `papersShown`, `differsFrom`, `searchedShown` draw from `Adjusted`; `asRead` puts a line put in behind those that answer, and gives along where each stood before, by which a fold keeps its name |
| `conversation.ts` +45/−35 | `Turn.picks`; `wordsOf` and `quotesOf` go by `leftAs`, with `quotes: []` and the words "left-out-all" where nothing stands; "Was this right?" goes from under these answers (page §7) |
| `keeper.ts` +30 | `pick(mark, change)`: `kept.keep(mark, stood => stood?.form !== 1 ? stood : {...stood, picks: change(stood.picks ?? [])})`, then reads back. Where nothing stands (30 days, published, another tab) nothing is written and it answers `false` |
| `panel.ts` +20 | memory `picks` by mark for an answer that the device doesn't keep, and `asCame` (marks shown as they came) |
## 5. What each menu does and says
Head of each: "Picked by AI" or "Picked by you". A menu has five lines at most.

| Pressed | Lines | After it |
|---|---|---|
| a sentence | "Leave it out" | "Left out by you"; inside: the sentence, "Put it back" |
| a sentence put in | "Take it out again" | back in the fold |
| "The AI says that sentence 4 gives this differently." | "They don't differ" | "You said that this and sentence 4 don't differ."; inside: "Put it back" |
| "Sentence 4 gives another amount." (proved) | head "Counted by Civicsmith"; "They don't differ" | the same line, and "You said that they don't differ." |
| "• Two amounts stand here for this" | "Sentences 2 and 5 give two amounts, and the AI didn't mark them. Civicsmith sees only some mistakes."; "They do differ"; "They don't differ" | the dot goes; "You said that sentence 5 gives this differently." or as above |
| a sentence under "Named at first" | "Put it with the answer" | last among the answers, "Put in by you" |
| "how much" under "The AI found no whole answer to this:" (also the part untold) | "It's answered here", only while a sentence stands | "You said that this is answered: “how much”"; "Put it back" |
| a contract's heading (piece 2) | "Only this one"; then "Show both" | the other's sentences as left out, in one line |

**Once, above the answer, when something was changed:** "You changed this answer." with "Show it as it came" (pressed again: "Show it as you left it") and the count of changes that fit no line. Before any change, on a narrow screen: "Press a sentence, or a line beneath it, to change it."
**How far, after a pick:** all: "As you left it, there is a sentence for each part." Untold: "You left out a sentence, so Civicsmith can't tell whether the others answer all of it." A part emptied: "As you left it, no sentence answers this:". Nothing left: "You left out every sentence." Days: as today, with "Counted over the sentences as you left them." At a sentence: "You left out a line that belongs with this."; "Sentence 4, which you left out, gives another amount / another day / this differently."
Refused by the browser: "This device couldn't keep that change, so nothing was changed."
About 30 keys in `assistant-screens.ts`; the three `some-differ` become one sentence each with {numbers}, since a fold's title is one phrase.
## 6. What was asked
- **Whose word after a pick.** Sentences: the papers'. Who picked: AI or you. Two amounts or days: Civicsmith's. That they are of one thing: the AI's until the member says. Whole or open: the AI's; once a pick bears on it, "as you left it". Days between: Civicsmith's sum over the member's lines.
- **Firmer, or a clash hidden?** Four ways were found, each with its trace: a condition or draft's line left out (`lacks`); one of two that clash left out (told at the other); "They don't differ" (told in its place; a proof stays); "It's answered here" (the member's words). The days' count says over what it is made. None reaches the record.
- **Who else sees it.** Nobody. Picks stand in the browser's store under the member and the panel. The server gets only what the next question takes along: the words of the lines left, in the run's working words, gone within a day after it, later only under a hold. Teammates see that work was done, never this. No count is made.
- **Keyboard, screen reader.** Each sentence is one stop more by Tab. A pick leaves the fold at its place, open, and the focus goes to the button that took the pressed one's place, or the fold's title, whose words say what now holds. Only "Put it with the answer" moves a line; the focus then goes to the next in that fold. What was pressed is in words, never by color or the dot alone. At AA by the shell's own parts.
- **After signing out** picks stay, as the answer does, up to 30 days or until the project publishes, longer under a hold; no other member is shown them, but whoever can read the browser's store can, as with every answer today. On a shared device they stand in the page's memory and go with it.
- **A paper limited or expunged since:** the kept answer stays on the device as today (its title is then not shown), and the pick has no more words than it. In a later answer the line is absent and the pick counts as unmet.
## 7. Where the other pieces meet it
| Piece | Opened once for it | Waits |
|---|---|---|
| 1 | `SaidBefore.quotes` (one sentence above); `Kept.picks` carried to the new answer's mark as it is taken | "Look for more", "24 pages read", "Read on": the new run is told `LineAt`s left and pairs settled, in a field of `ask` that piece 1 types by these |
| 2, before 3 | `AnswerSearched` headings `{number, places}[]`, and "This held before" on `with` | `only` and its menu do nothing until then; whole stays for a part with a line under the one chosen |
| 4a | an unfinished answer has no mark: no menu (ruling 9) | nothing |
| 4b | joins into `AnswerFromRecord` before `standsOf`; its fold of "only the first AI picked" goes into `apart` | settled there by the page's §2; the words "Picked by a stronger AI", "Only the first AI ..." need who named each line. **Open, waits for 4b:** whether a part stays whole when a line that only the first AI named is left out. A pick holds whoever named the line |
| 4c | a label that the stronger one took off: a list of such pairs | "They do differ" there; the pick `differ` is ready |
Put all fields of `AnswerFromRecord`, `AnswerSearched` and `ask` for pieces 1, 2, 3, 4b and 4c into one first commit of contracts with its parsers; then no piece opens a contract twice.
## 8. Cases (new, one line each), suites, size
- **found/ai-jobs `adjusted.test.ts`:** no pick equals `reckoned`; a whole part with one line left out is untold; whole stays beside a line of the same group; not after "same"; the last line gone opens it; put in turns none into some; `answered` needs a line; a proved group stays, said same; an AI's group alone; the count comes once an AI's group is said same, and goes with a third day; `lacks`; the dot, and none where marked, beneath, in two parts, or picked; a pick finds its line by one place of two, not by words elsewhere, and is counted as unmet; `picked` replaces, `unpicked` restores; input isn't changed.
- **slice/assistant:** the three fields over a sentence shown twice; held back: untold, parts told; withheld: none of them; an empty list of quotes stays a question to the papers, none at all goes the old way.
- **ui/ai `picks.test.ts`:** each menu by its keys; left out keeps its place and number, and is told at the other; nothing of it goes along; no menu without a mark, or where withheld; as it came; the drawn page's buttons are named. **`keeper-picks.test.ts`:** two tabs, one line: the later; an older tab's `filledIn` keeps picks; nothing stands: nothing is written.
- **Old cases to bring up to date:** ui/ai `which-differ`, `read-with`, `searched`, `next-line`, `next-shown`, `around-once`, `several-papers`, `also-beside`, `quotes-along` (a sentence is a fold's title now; `some-differ`); answer-check `searched`; assistant `exchange.cases` and `second-answer.cases` (three fields more); found/ai-jobs `differ-by`, `from-record` (`mayCount`).
- **Suites due, once, after the reader:** found/ai-jobs, slice/answer-check, slice/assistant, ui/ai, edge/words. Types: those and what imports them.
- **Size:** about 1,250 lines*, against the page's 700 (which had counted neither the fields nor the labels' traces). So two builders:
  **A, 600*:** found/ai-jobs (contract first, pushed at once), slice/answer-check, slice/assistant. **B, 650*:** ui/ai, edge/words; begins on A's contract with made-up answers, ends on A's branch.
## 9. Weakest points
1. Whether anybody finds that a sentence can be pressed. Nobody has tried it on a phone or with a screen reader; the page asks for an outsider before it is built.
2. "Can't tell whether the others answer all of it" may read as a scolding for tidying up.
3. The strict proof gives few dots. How many pairs it misses nobody counted.

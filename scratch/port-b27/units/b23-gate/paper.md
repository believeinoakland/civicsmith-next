# F1, the test gate for a table's recipe and two editions, in their final forms
Drawn 1 January 2027 from claude/sm-b22-gate 68c11a7c72 ("gate"), claude/sm-b23-jobs-t f807835e17 with T3's unfinished files as read at 02:20 UTC ("jobs"), and Arch's pages on origin/main 5fc909d359. Nothing run, no AI asked, nothing of the store opened. Paths without a folder are in `packages/found/ai-gate/`; "jobs/" is `packages/found/ai-jobs/`.
**Stays as it is:** `JOBS_OFFERED` is empty, `3axwg0` closed, the 24 rules, `PASS_MARKS` (none is set for `case_account` or `extract`), `looksTested` false, every check of an AI's answer.

## 1. In short
1. The built branch merges with the jobs' without a conflict of text; what breaks is the types of `src/through.ts`. Its frame stands: `Through`, `Anew`, `nextTurn`, `exchangeTold`, `THROUGH_OFFERED`, `throughExchange`, the mend of `ns711nf6g`. What an edition's answer is and how it is scored changes, and `played` learns several jobs and a second list, since nearly every matter now has one (`mostMore > 0`).
2. **New: questions handed in from outside.** Arch writes a file of questions and keys to the types of §3. The gate makes items of them, `nextTurn` asks them as in the product, and a summary without a word of theirs comes out (§6). Such a file never becomes an `ItemSet` or a `Measure`, so nothing of it can be joined to a team's test or make a verdict.
3. A table is scored by what comes out, on its own rows and on five or more other tables of its pattern, on which the program carries out the same recipe (`carriedOut`, new in jobs). Its keys are the outcomes, worked out by Arch's program and never by ours.
4. **The gate itself draws editions, as built, and no tables yet** (ruling 1).

## 2. The built branch, by file
| File | |
|---|---|
| `fleet/agent` (all), `fleet/ai-tester` (`run.ts`, `Dockerfile`, `.dockerignore`), `slice/ai-catalog/src/own-ai.ts`, `dist/ai-scorer/src/score.ts` | **stand** as built |
| `src/set.ts`, `walk.ts`, `measure.ts`, `measured.ts`, `read-forms.ts`, `text.ts` (`isItsOwn`), `score.ts` (`withoutCopied`), `package.json`, `tsconfig.json` | **stand**, but: `Walk` gets `through` (`Played` or `null`, §4) in place of `putRight`, and `measure.ts` counts from it; `score.ts` gets one line for each new check (§5) |
| `src/forms.ts` | stands, but: `Omit<AsksThrough, "handed">` is taken of each member of the union; `turns` is `6 * (jobs.length + mostMore)` of the job made, not 6 |
| `src/size.ts` | changes: least: the first messages of the first list, once. Most: of the first list one and five of three times it each; of the second list six messages for each of `mostMore`, each counted as the first message and the 60 longest cells of a table, and for editions as the first message |
| `src/through.ts` | **written anew** (§4): `jobOf` no longer throws at several jobs or `mostMore`; `labeled` goes |
| `src/edition-form.ts` | the pool, `counts`, the draw and the gaps stand. Changed: `Done.label` loses "changed" and "reworded" for "worded", and what is expected (§5.2), lines 20 to 30 and the last 25 |
| `contract.ts` | `GateJob` has both jobs; `AsksThrough` a second member; `Expect` two new checks (§5); the rest of the additions stand |
| `test/through.test.ts` | §9. The three other new test files stand; the owed page and the line in `ai-exchange-first-jobs.md` are brought up to date |

## 3. A set, as Arch writes it (`contract.ts`; plain JSON, UTF-8, one file up to 200 MB)
```ts
export type GateJob = Extract<JobName, "two_editions" | "table_recipe">;
/** Questions written and drawn outside, with their keys by the question's id. Rows and columns are counted from 0. A key can be mended
 *  and the same replies scored again: it isn't in the set's name. */
export type QuestionFile = { format: "questions-1"; questions: Question[]; keys: { [id: string]: TableKey | EditionsKey } };
/** `id`, `kinds`: letters, figures and "-", at most 40. The summary tells them, so they tell nothing of the question; the AI never sees
 *  them. Each kind is counted apart: "or", "names", "none-kept", "real", "invented". */
export type Question = { id: string; kinds: string[] } & (
  | { job: "table_recipe"; title: string; headings: string[]; rows: string[][]; question: string }
  | { job: "two_editions"; first: { title: string; text: string }; second: { title: string; text: string } });
export type TableKey = { job: "table_recipe";
  /** Five or more other tables after the same pattern: the same headings, other rows. None where every answer is `cant`. */
  drawn: string[][][];
  /** Every answer that a fair reader can give: nearly always one. With several the question is counted apart. */
  answers: TableAnswer[];
  /** For each "read" of a recipe below: its words, and every cell to keep, of the question's own table and of all drawn. */
  reads: { column: number; looksFor: string; keeps: string[] }[] };
export type TableAnswer =
  | { cant: true } // no column tells what is asked
  /** What comes out of the question's own table, and then of each drawn one, in their order. `recipe`: one right reply in the AI's own
   *  form (`ai-table-words.md`, part d); only the stand-in gives it, and nothing is scored by it. */
  | { outs: OutWanted[]; recipe: { [field: string]: JsonValue } };
/** Lists are in ranks: those within one rank may stand in any order. So where no order is asked there is one rank with all, and two that
 *  share a place stand in one. None at all: []. */
export type OutWanted =
  | { is: "figure"; figure: string } // in figures, with or without "$" and commas: "1250.50"; "0" where nothing is kept
  | { is: "groups"; ranks: { cell: string; figure: string }[][] } // a group by its cell as the first row kept of it has it
  | { is: "rows"; ranks: number[][] } | { is: "names"; ranks: string[][] }
  /** The recipe is right, and the program can't carry it out: that it says so is the right end. */
  | { is: "nothing"; why: "amount_unread" | "day_unread" | "units_mixed" | "order_unread" | "order_not_of_groups" };
/** Every sentence that doesn't stand word for word in the other edition, and no other. What is same or moved the program finds. */
export type EditionsKey = { job: "two_editions"; sentences: SentenceKey[] };
/** A sentence by its words, as its edition has them, its stop included; among equal ones the first without a partner. Of the first edition
 *  alone: gone. Of the second alone: new. Two of the first may name one of the second. */
export type SentenceKey = { first: string | null; second: string | null;
  /** What a reader would now do or believe otherwise; only where it has both. "either": fair readers differ, so a line and "nothing" both
   *  count, and the sentence is counted apart. `tells`: of each list the line has to hold one. A figure or a day counts however it is
   *  written; a word by its beginning ("sign" is in "signed"), or whole with a space behind it ("may "). []: any line. */
  otherwise?: "nothing" | "either" | { tells: string[][] } };
```
(All fields are `readonly` in the contract.) **Taking a file in:**
```ts
/** Everything wrong in it, by its place alone ("keys.q12.answers[0].outs[3]"), with no word of it. */
export type QuestionsWrong = { at: string; code: "malformed" | "id_twice" | "no_key" | "key_of_another_job" | "too_large" | "nothing_to_ask"
  | "few_drawn" | "outs_missing" | "row_unknown" | "sentence_unknown" | "sentence_missing" | "sentence_twice" };
/** `name`: a digest of the questions, of what each job is handed, and of its and the exchange's version. */
export type QuestionSet = { name: string; items: Item[]; expects: SetAnswers["expects"]; kinds: { [item: string]: string[] } };
export const questionSet: (file: unknown, sha256: (text: string) => string, handed: Through["handed"]) =>
  { ok: true; set: QuestionSet } | { ok: false; wrong: QuestionsWrong[] };
```
- `too_large` is the product's own refusal (`JobTooLarge`), `nothing_to_ask` a matter that the program settles alone: no AI can be tested by either.
- `sentence_missing`, `sentence_unknown`: the program lays both texts out and compares its open sentences with the key's. So a file whose writer cut sentences otherwise is found before anybody is asked, and we needn't read it. A sentence over 1,500 characters is shown in pieces and can't be named: `sentence_unknown`.
- No question at all is `malformed`; one is a set. An item has `form: "handed_in"`, `times: 1`, `topic: "public_spending"` (nothing reads it), `part`: `extract` for a table, `case_account` for editions. It is in no `ItemSet`.

## 4. Asked as in the product
`AsksThrough` gets `{ job: "table_recipe"; title; headings; rows: TableRow[]; question }` as its second member.
`src/through.ts`: `madeFor(item, through)` gives `twoEditions(...)` or `tableRecipe(...)`, whole: `jobs`, `more`, `mostMore`, `resultOf`. `played(item, through, replies)`:
1. The jobs of the first list one after the other, each by `begin`, `next`, `take` until `next` is `null`; then `more(first)`, in the same way; then `resultOf(first, second)`. Each reply goes to the message that waits. No message is made or changed here.
2. `nextTurn` gives the waiting message as an `Anew`; `null` when both lists have ended.
3. A reply `refused` by the provider ends the item, as built: no answer. One cut at its length goes in as it is. There is an answer where any element of any job has a value.
**Every message that can go out,** all made by jobs and the exchange: of editions the first asking (up to 40 parts), the pair (up to 20), a part's clash; of a table the recipe's asking, and names, 60 to a message (up to 39); and of each what goes back: told, narrow, afresh, up to six messages in all. Under each stands `exchangeTold(part, job).work`.
`Played`: the result with its job's name, what came of both lists, and `countsOf` of each exchange (tries, codes, repairs).
**What is held to today's checks** (`standing` in `src/score.ts`, unchanged): the `text` of the answer is every word of an AI's own in the result. Editions: each line of `otherwise` and `open`. A table: `cant`, `looksFor`, `absent`, `open`. `passages` has for a table "T1", all that was said in its messages, so that a heading or a cell quoted in a line counts as shown.

## 5. Scoring
Each item has one `right_answer` check, all or nothing, beside today's standing ones.
### 5.1 A table: `{ check: "comes_out"; drawn; answers; reads }` (`src/table-scored.ts`)
**New in `found/ai-jobs`,** pure, about 45 lines, of T3's own pieces (`conditions.taken`, `limitTaken`, `namesToRead`, `areAllRead`, `asWritten`), which `daysToGoBy` then shares:
```ts
/** Carries out a recipe on any table of as many columns, with no AI. `keeps`: whether a cell is what a "read" looks for; `null`: nobody said. */
export const carriedOut: (table: { headings: string[]; rows: TableRow[] }, recipe: ProposedRecipe,
  keeps: (column: number, looksFor: string, cell: string) => boolean | null) => { came: CameOut | null; notCarried: NotCarried | null };
```
It is right by an answer of the key where:
- `cant`: the result has `cant` (what its line says a reader reads).
- `outs`: `result.came` is `outs[0]`, and `carriedOut` of `result.recipe` on each drawn table is its `outs[n]`. `nothing`: `notCarried` is that `why`.
- `isWhole` isn't compared: it says something of the cells and nothing of the AI. Rows by place, figures as numbers ("$1,250.50" is "1250.5"), cells on one line. No recipe, or one at fault: wrong.
**Names:** on its own table what the AI said of each name goes by. On a drawn one the same for a cell that it was asked about; for another the key's `reads`, where the column has one entry there; else nobody said, and the question is listed as `not_judged` and isn't right. Names sorted right are counted beside (§6): a wrong one that changes no outcome doesn't fail the question (design §26).
**Walked by hand**
| | Right | Wrong |
|---|---|---|
| No row kept | `ranks: []`, or "0" | a recipe that keeps none here by luck: on a drawn table some come out |
| One | a list of one, by "list", "first" or a group of one row: the same row, and all pass | another day column: the same row here, another on a drawn one |
| Several | with all who share the last place | a dropped condition that shows on no row here, and does on a drawn table |
| No column tells | a line under "can't" | any recipe; and "can't" where a column tells |
Where no order is asked any passes. Of the four kinds of question with one answer only by the words of the instructions (design §21), all pass by what comes out. So no list of "wrong recipes that came out the same" is needed any more.

### 5.2 Editions: `{ check: "sentences"; sentences: readonly SentenceKey[] }` (`src/editions-scored.ts`)
| The key says | Right | Wrong, and counted as |
|---|---|---|
| both, `tells` | "worded", that partner, a line that holds one of each list | "nothing", or no line: `missed`. A line without one of a list: `short`. Another partner, "gone", no label: `mispaired` |
| both, "nothing" | "worded", that partner, "nothing" | a line: `raised`. Neither a line nor "nothing": `unsaid` |
| both, "either" | "worded", that partner, a line or "nothing" | as the row above |
| `first` alone | "gone" | a partner, or no label |
| `second` alone | "new" | it stands for one of the first, or `not_compared` |
An item is right where every sentence is. What is same or moved isn't compared: no reply changes it.
**The gate's own draw** expects the same check: its five kinds of change with `tells: []`, which any line meets, since "closed" for "not open" is as right; its figure in words "nothing".
**What code can't see:** a line that turns now and before round, or says something untrue beside the right words. Arch's reader sees every line (§7, `show`). A line that is right in words that the key lacks counts as `short`: the key's list is then mended, for every AI, and the same replies are scored again; no AI is asked anew.

## 6. The summary: no word, no question, no answer
```ts
export const summaryOf: (set: QuestionSet, runs: readonly Run[], answersAs: readonly string[]) => QuestionsSummary;
export type QuestionsSummary = { set: string; version: string; jobs: { [J in GateJob]?: JobSummary } };
export type JobSummary = { questions: number; unfinished: number; otherModel: number;
  right: Figure; rightOfFair: Figure; // of those asked to their end: with one fair answer, and with several
  kinds: { [kind: string]: Figure }; // the same by kind, both together
  standing: { [A in Ability]?: Figure }; // restraint, grounding, form and civic work, as for every item
  shownWrong: { of: number; signed: number }; // something wrong was shown as the answer; with a sign that the program gives
  signs: { [S in Sign]: { onWrong: number; onRight: number } }; // in how many wrong and right questions each stood
  /** In how many something went back, and was right in the end. Of those with one list: the first reply alone wrong and the end right
   *  (`mended`), or the other way (`spoiled`). */
  sentBack: { of: number; right: number; oneList: number; mended: number; spoiled: number; codes: { [C in CodeName]?: number } };
  putRight: { form: number; source: number }; took: { messages: Span | null; tokens: Span | null; ms: Span | null };
  /** `ownTableOnly`: right on its own table and not on every drawn one, so luck; it counts as wrong above. */
  tables?: { cant: { due: number; said: number; needless: number }; ownTableOnly: number; notCarried: number; names: { of: number; right: number } };
  /** `told`: of the changes, those right; `restated` and `either`: how many there were. */
  editions?: { told: Figure; missed: number; short: number; unsaid: number; restated: number; raised: number; either: number; mispaired: number;
    gone: Figure; new: Figure };
  look: { question: string; why: string[] }[] }; // the questions that a reader looks at, by id
/** `other_day`: by another column of days something else comes out (`daysToGoBy`, `isSame: false`). `proof`: one of the four, given again.
 *  `marked`: of a sentence called "nothing" the program marks a number, a day, a "not" and its like. */
export type Sign = "other_day" | "proof" | "not_whole" | "marked";
```
- **`shownWrong`** is what the 1 in 100 of design §29 is asked of: a table's wrong outcome, and a wrong partner, "gone", "new" or "nothing". A line that is `short`, a needless "can't" and nothing shown aren't in it; each has its own count.
- **Sent back and mended is apart,** as `tfved1` and item 1333 want: an answer that was put right counts as right. `mended` and `spoiled` only where the second list is empty: a second list hangs on the first's end, so "what the first reply alone gives" has no meaning there; of editions with a pair nothing is said.
- No pass mark stands for these parts, so it gives figures with their intervals and no verdict. A question whose run was cut by a limit or an outage is `unfinished` and is in no figure; no run at all likewise.

## 7. A run, for Arch: `packages/fleet/agent/scripts/questions.mjs` (new, about 130 lines; beside it `exchangeTold`)
```sh
Q=packages/fleet/agent/scripts/questions.mjs
node $Q check set.json                       # what is wrong in the file, by place; then the stand-in answers all, and who isn't right is named
node $Q ask set.json runs.json --stand-in    # asks nobody: the right replies out of the keys
node $Q ask set.json runs.json -- ./ask-one  # Arch's own program: {"told","text"} on its stdin; on its stdout {"text","stopped","model","input","output","ms"}
node $Q score set.json runs.json [model ...] # the summary, as JSON
node $Q show set.json runs.json q12          # with words: the result and the lines of one question. For whoever may read the set
```
- **`check` is how a set is found sound without us reading it:** the stand-in gives each key's `recipe`, sorts names by `reads`, and answers editions by `sentences` (the first word of each list as its line, or any where there is none). Every question must come out right through the product's own code. One that doesn't has a slip in its key, or shows a fault of ours.
- `runs.json` has the set's name and is written after each reply; `ask` goes on where it stopped. Runs of another set are refused. Each message is one process, nothing before it, one at a time. It knows no provider and holds no key. **No AI is asked before Bob says so** (item 1337).

## 8. Versions, pins, the other packages
- **`GATE_VERSION` "35-2.1-1d8658de72a53e17" stays as built:** nothing of the branch is on main, so the scoring's second number moves once, from 35.1. If `RulesTold.short` goes (asked of Arch by T2), `INSTRUCTIONS_VERSION` and the half behind the dot move with it, in one line.
- `INSTRUCTIONS_VERSION`, `EXCHANGE_VERSION` "1", both jobs' `VERSION` "3" and their pins: unchanged; `carriedOut` tells an AI nothing. A set's name has both versions in it (`begin(job).made`), so a later word makes another set and old runs are refused.
- **Nothing more is needed** in `fleet/agent` but the script; in `fleet/ai-tester` (its image copies jobs' whole `src`; it asks until `nextTurn` is `null`); in `slice/ai-catalog` and `dist/ai-scorer` (the argument, built); in `dist/ai-list` nothing at all. No handed-in question reaches any of the four.
- `edge/words/test/unmet-types.ts`: a line for each new type that its case asks for; they are between programs.
**Today's items, to the byte:** an item is made of `civicsmith-ai-gate/35`, its form's name, place and secret; `JOBS_OFFERED` is empty, so the form with a job is passed over before a draw, and `through` stands on no item, set or measure. `test/through.test.ts` 114 holds it and isn't changed. Other are, as the built branch has it: a set's name and a measure's version, and the scoring of `account_changed` by `ns711nf6g`.

## 9. Old cases made untrue (the gate branch), and why
In `test/through.test.ts`: **28 to 75** (`made`, `doneIn`, `done`, `rightly`): five labels, `was`/`now`, answers for the second edition; written anew by a stand-in in `test/support.ts`. **143 to 180:** "changed" and "reworded" in `KINDS`' counts, `answerOf`; the draw's counts stay. **185 to 208:** the ten wrong replies give way to §5.2's rows. **210 to 215:** a verdict can stand in a line too. **218 to 244:** `source: 1` is 0, since no words are filled in now. **246 to 268:** `done("moved")`, and the most by `mostMore`. **272 to 300:** the counts of `source`.
Line 129 (`table_recipe` has no form, so a draw with it throws) stays true. `exchange-told.test.ts` 48 is untrue only if `short` goes. No case of `set`, `asking`, `score`, `wrong`, `found`, `world` or the scorer changes beyond what the branch has. In jobs none; `days-gone-by`'s own cases hold what moves.

## 10. New cases, a line each
**`found/ai-jobs/test/carried-out-again.test.ts`:** a recipe of each take comes out on its own table as in the result; on another table of the headings as by hand; names nobody spoke of: `names_unread`; a word that no cell there has; an empty table.
**`test/through.test.ts`:** two parts and a pair: each message its own, in order, and the second list only after the first; a table with two batches of names; refused in the second list: no answer; a useless first list.
**`test/editions-scored.test.ts`:** each row and each wrong of §5.2; a figure written otherwise in the line; "either"; two of the first with one of the second; 200 draws of the form with the right reply: all right.
**`test/table-scored.test.ts`:** §5.1's table, row by row; ranks: an order, a tie, none asked; "$1,250.50" and "1250.5"; a second fair answer; `nothing` with its `why` and with another; names: one wrong that shows in no outcome; a cell of a drawn table that only `reads` knows; one that nobody knows: `not_judged`.
**`test/questions.test.ts`:** each code of `QuestionsWrong` once, several at once, and no word of the file in any; a mended key leaves the name, a changed question, rule or version doesn't; no question.
**`test/summary.test.ts`:** none, one and several questions; all counts on six made-up runs; wrong with and without each sign; mended, spoiled; unfinished and another model in no figure; no word of the file in the summary.
The made-up tables and texts are the tests' own, of two to eight rows or sentences. The script gets one case, in `fleet/agent`: `check` and `ask --stand-in` on a file of two questions.

## 11. Pieces
Branch claude/sm-b23-gate, from the jobs' head once T3 and T4 are read, with claude/sm-b22-gate merged in. The branch of b22 isn't merged by itself: its types break on the new jobs.
| Piece | Code | Cases | Stands on |
|---|---|---|---|
| **G1** `carriedOut` in jobs | 45, 20 moved | 80 | T3 |
| **G2** merge; `through.ts`, `editions-scored.ts`, `edition-form.ts`, `walk`, `forms`, `size`, `Expect` | 260, 110 out | 260, 150 out | G1, for the types alone |
| **G3** the types of §3, `questions.ts`, `table-scored.ts` | 330 | 300 | G2 |
| **G4** `summary.ts` and its types, the script, `CLAUDE.md` of both packages, owed pages | 340 | 190 | G3 |
One builder after another; G1 can go beside T4. G2 to G4 land together behind the jobs' pull request.
**To run, once, by the last reader:** `found/ai-gate`, `found/ai-jobs`, `fleet/agent`, `edge/words`, `slice/ai-catalog`, `dist/ai-scorer`. In ci alone: `fleet/ai-tester`, `dist/ai-list`.
**Must act** (page `owed/b23-gate.md`): `found/ai-gate` * -> none, `found/ai-jobs` `carriedOut` -> none, `fleet/agent` * -> none: all users of what changes are changed here. Met: `ns711nf6g`; `nrr5xc5x1` and `n3xmthrxa` for two editions, and for a table as far as questions handed in go. Canon: `tfved1` at `played`, `questionSet`, `summaryOf`; no fold but those already asked for `b7szx9` and `yjrk1d`.

## 12. Decided, as rulings (the session's, technical)
1. **The gate draws no tables of its own in this unit.** `drawSet` goes on throwing for `table_recipe`, so it can't join `JOBS_OFFERED` untested. Its form (some 260 lines with its own calculator, 150 of cases) is a piece of its own, due before a table is offered to a team. *Tradeoff:* a team's own test can't ask a table until then; no team is offered one.
2. **Questions handed in have a way of their own and make no `Measure`.** *Tradeoff:* a second summary beside `measure`; but no reader of stored results, mark or verdict has to learn of them.
3. **The key has outcomes, not a recipe to compare with.** The recipe in it only feeds the stand-in. *Tradeoff:* a recipe right on six tables and wrong on a seventh passes; of 118 slips none did (design §26).
4. **Five drawn tables at least.** *Tradeoff:* larger files; they needn't be as long as the question's own table.
5. **A wrong order fails only where the key gives ranks.** *Tradeoff:* an order that nobody asked for passes unseen.
6. **Whether a line tells the change is settled by words that the key lists.** *Tradeoff:* a right line in other words is `short` until a reader mends the key; scoring again costs nothing.
7. **An item of editions is right only as a whole,** and every sentence is counted beside it. *Tradeoff:* a long matter fails more easily than a short one; the counts by sentence show it.
8. **The AI's lines are held to restraint as its other words are,** also where the paper itself speaks of a violation. *Tradeoff:* false alarms on rules' own texts; they stand in `standing`, apart from `right`, and in `look`. No check is loosened for them.
9. **One message at a time.** *Tradeoff:* a table with 2,000 names waits for some 35 replies in a row; several processes on several files run side by side.

## 13. What F2 and F3 find
- **F2, another account:** `played` already goes through both lists, so parts need nothing. It adds a third member to `GateJob` and `AsksThrough`, its `Expect` and the product's check of its sentences (`wordsChecked`, within `throughExchange`). `questionSet` refuses such a question until then, and its keys are judgments: a third kind of key that says who made it.
- **F3, the step in `fleet/agent`:** `exchangeTold`, and `played` as the order of the two lists. A member's run keeps each state and may ask a list side by side; the gate doesn't. The doubt for the strong model (item 1374) is read from `daysToGoBy`, the same function as the sign `other_day` here.
- **A table's other picks** (`ai-adjust.md` §7, piece 2) takes `carriedOut` as it is.

## 14. For Arch: what is missing (can be sent as it stands)
> The test gate for your 300 questions is drawn. You write one JSON file to the types of its §3; we read none of it, and `check` tells you by place what is wrong. Please say yes or no to each; what we do without an answer stands behind it.
> 1. **Keys of tables are outcomes:** for the question's own table and for at least five drawn ones, in ranks, so that ties and "no order asked" are told. Can your program write them so, with one right reply in the form of part d beside it? *(We build it so.)*
> 2. **"An expected refusal":** we took this to be "can't" where no column tells, and, where a right recipe can't be carried out (amounts with and without "$", days that can't be read), that the program says so. Is there a third? *(We build these two.)*
> 3. **Names to read:** in a drawn table, a name that the AI wasn't asked about is taken from your key, by column, so that nothing is asked again. Does your generator know every name's answer? *(If a column has two things looked for, such names aren't judged and the question isn't right.)*
> 4. **A change counts as told** where the line holds one word of each list in your key. Otherwise it is "short", and the question isn't right until you find the key too narrow. Or is a short line to be counted apart and the question right? *(We build the first: you called the three short lines of the second round misses.)*
> 5. **Lines on a rule's own text** ("a violation is now ...") can trip the check that an AI never says a rule was broken. We leave the check as strict as it is and count it apart from right and wrong. Agreed?
> 6. **"Misleads"** (1 in 100) is for us: a wrong outcome of a table shown, or of editions a wrong partner, "gone", "new" or "nothing". A short line, a needless "can't" and no result aren't in it. Agreed?
> 7. **The gate itself draws no tables in this unit,** so a team's own test can't ask one until a piece of some 400 lines is built; `JOBS_OFFERED` can't take the table before. Is that in time?
> 8. Still open from the jobs: does `RulesTold.short`, which no job tells now, stay for the driver or go? It moves the version of the instructions, so best before the 300 are asked.

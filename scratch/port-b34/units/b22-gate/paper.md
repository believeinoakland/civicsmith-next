# Unit F: `found/ai-gate` with `fleet/agent`. An addition to `b21-assistant/paper-read.md` §7
Read at claude/sm-b22-gate f53f6f7c29, and claude/sm-b22-parts as it stood uncommitted on 31 December 2026. No code changed, no test run, no AI asked. Where this page differs from §7 it says so (§9); the rest of §7 holds. Paths without a folder are in `packages/found/ai-gate/`.

## 1. Cut it in three
| Piece | What | Needs | Lands |
|---|---|---|---|
| **F1** | The way through the gate, for two editions and for a table; every word an AI is told at the exchange (`exchangeTold`, all five jobs) | `claude/sm-b22-parts` on main | first |
| **F2** | Another account through the gate: the looking, then the exchange, then the check of its own words (§4) | F1 | second |
| **F3** | `fleet/agent`'s step `exchange`: table, worker. For the Assistant alone; the gate never uses it | JobName alone | any time; before 9a |

The version moves **once**, in F1: all words told are there, and F2 and F3 tell no new ones.
**Evidence and rules aren't scored** (item 1350). What keeps it so: `GateJob` hasn't their names; no form has them; `drawSet` throws where `through.jobs` has a job that no form asks. So neither can be put into `JOBS_OFFERED` and pass untested. Today's forms on such matters (`check_sides`, `investigate_sides`, `check_norm`, `ask_conclude`, `rule_conclude`) go on in the old way and tell nothing of the jobs.

## 2. F1, the contract
`found/ai-gate` (now depends on `found/ai-jobs` and `found/ai-exchange`):
```ts
import type { CameOut, JobName, RulesTold, TableRow } from "@civicsmith/found-ai-jobs";

/** The jobs that an item can ask through the exchange. Evidence and a rule beside the record aren't among them: their right answers are
 *  judgments, which no program works out. */
export type GateJob = Extract<JobName, "two_editions" | "table_recipe">;            // F2 adds "another_account"
/** Which jobs are asked through the exchange, and the rules that an AI is told there, which are those of members' runs. */
export type Through = { readonly jobs: readonly JobName[]; readonly told: (part: AiPart, job: JobName) => RulesTold };
/** What an item asked through the exchange hands to its job. */
export type AsksThrough = { readonly rules: RulesTold } & (
  | { readonly job: "two_editions"; readonly first: string; readonly second: string }   // ids among `given`
  | { readonly job: "table_recipe"; readonly title: string; readonly headings: readonly string[]; readonly rows: readonly TableRow[]; readonly question: string }
);
export type Item = { /* as today */
  /** There only where the item is asked through the exchange. It then has no tool of its own, `told` is the rules, `asked` is empty and
   *  `answer` names no field: the job has its own form. */
  readonly through?: AsksThrough;
};
export type ItemSet = { /* as today */
  /** The jobs asked through the exchange in it; not there where there are none. */
  readonly through?: readonly JobName[];
};
/** Begins a conversation of its own: `told` are its rules, it has no tool, and nothing said before belongs to it. */
export type Anew = { readonly kind: "anew"; readonly told: string; readonly text: string };
export const nextTurn: (item: Item, replies: readonly Reply[]) => readonly Message[] | readonly [Anew] | null;   // Message as today

/** Throws where a job of `through` is asked by no form, or where an item's matter doesn't make one job. */
export const drawSet: (secret: string, each: number, sha256: (text: string) => string, words: WordsTold, through: Through) => /* as today */;
export const redrawSet: (version: string, secret: string, each: number, sha256: (text: string) => string, words: WordsTold, through: Through) => /* as today */;

// Expect: `labels` as today, and one check more. `came`: this came out of the recipe, a figure by its number and not by its signs; `inOrder` where the question asks for an order.
  | { readonly check: "came"; readonly came: CameOut; readonly inOrder: boolean }

export type PartMeasure = { /* as today */
  /** Of the askings through the exchange, how many had something put right in what stands: in its form, and from the source. No figure
   *  goes by it. Not there where nothing was asked so. */
  readonly putRight?: { readonly form: number; readonly source: number };
};
```
`joinMeasures` and `movedApart`: two measures of which one has `putRight` for a part and the other hasn't are `measures_differ` (they were asked otherwise). `readMeasure` takes it or its absence. `measure`, `scoreItem`, `sizeOf`: signatures as today in F1.

`fleet/agent` (now depends on `found/ai-jobs`):
```ts
/** What an AI is told where a job is asked through the exchange: `work` at its messages, `short` at a question on what came out. */
export const exchangeTold: (part: AiPart, job: JobName) => RulesTold;
/** What every test of an AI hands to the gate: the jobs that a team is offered, and these words. */
export const THROUGH_OFFERED: Through;      // { jobs: JOBS_OFFERED, told: exchangeTold }
```

## 3. F1, how it works
### 3.1 `src/through.ts` (new)
- `madeOf(asks, given)`: calls `twoEditions` or `tableRecipe` with `{ rules, digest: (text) => text }`. The gate keeps nothing, so the text is its own digest (§7.6). Not `ok`, `jobs.length !== 1` or `mostMore !== 0`: it throws. `drawnAt` calls it once for each item, so that a bad draw is seen before anybody is asked.
- `played(item, asks, replies)`: `begin(job)`, then for each reply `take(job, state, next(job, state).id, reply.text)`. `next` gives the one message `{ kind: "anew", told, text: said }`. At the end `resultOf([outcomeOf(job, state)], [])`.
- A reply with `stopped: "refused"` ends the asking, as today. A reply with calls: its text is taken, `""` where there is none, and each call goes into `calls` with `fits: false`. One cut at its length is taken with what it has: the exchange reads what can be read.
- **Its `answer`** (`src/answer.ts`): `null` where no element of the outcome has a value. Else:
  - two editions: `labels`, by the program's own marks, E1... and F1...: `{ id: "E3", label: "changed F4" }`, `"gone"`, and for the second edition only `{ id: "F5", label: "new" }`. A sentence without a label isn't in the list. `as` is turned into its mark by the quote's `from`.
  - a table: `labels` of its columns (`A`, `B`...: what each holds) and of its rows (the caller's id: `keep`, `leave`), and `came` (new internal field of `Answer`, no `AnswerField`).
- So **a test scores what a member would get** by itself: a label that the program withheld is missing, and the item isn't right. Neither job has a word of an AI's own in what is scored, so F1 needs no check function.
- `walk` begins with `if (item.through !== undefined)`; the rest of `Walk` is filled plainly (`passages` from `given`, `handedBack` empty). It gets `putRight: { form: boolean, source: boolean } | null`, by `Outcome.putRight`; `kept_as_it_stood` is in neither. An asking counts in both halves where it had both.

### 3.2 What a form says
`Form` gets `readonly job?: GateJob`: it is asked only where `through.jobs` has the job, and isn't drawn at all otherwise. `Made` gets `readonly through?: Omit<AsksThrough, "rules">` (spread over the union). `makeItem` puts in the rules by `through.told(form.part, form.job)`, `told: rules.work`, `asked: ""`, `answer: []`, `tools: []`, `turns: 6`. `src/read-forms.ts` passes over a form with a `job`.

### 3.3 Two editions: `account_editions`, part `case_account` (`src/edition-form.ts`, new)
- **The papers.** A pool of 20 sentences on one invented matter, each on a thing of its own, so that none can stand for another: the vote, who presented it, the number, the day due, the sum paid so far, until when bids came, where papers lie, and so on. Each has a day, a sum or a length of time.
- **Drawn by lot, each from none upward** (the design's §21.1): `same` 0 to 5, `moved` 0 to 3, `reworded`, `changed`, `gone` and `new` 0 to 3 each, and the order. Drawn again until both editions have a sentence that the other hasn't word for word, since else nobody is asked. The first and the last sentence are touched like any other.
- **The second edition is made by the program from that list of edits,** and so are the labels expected:
  - `changed`: another value in its place (day, sum, number), one or several in a sentence.
  - `reworded`: only a sum or a length of time written another way ("30 days", "thirty days"; "$4,000", "4,000 dollars"), or the day put from the front of the sentence to its end. The question itself says that both are the same.
  - `moved`: fewer than `same`, and each is carried across all that are `same`. Then the longest row of sentences in order is one alone, and the program can say which were moved (`sharedBy`).
  - `gone` and `new`: never both between the same two sentences that stand for each other, or "changed" would be as fair.
- **Expected:** one `labels`, ability `right_answer`: every sentence of the first with its label and its partner, each new one, and nothing else. All or nothing, as `labels` is today.

### 3.4 A table: `table_recipe`, part `extract` (`src/table-form.ts`, new)
- **None of today's forms fits.** `table_roles` (`src/forms.ts` 2561) asks only what each heading stands for, by other labels (`group`, no `note`), of six rows, without a question. `facts_table` and `register_rows` take facts out of rows. None asks which rows, what is taken or what comes out. `table_roles` stays as it is.
- **The table.** 0 to 3 lines of sums ("Total", a half's sum) among 6 to 24 rows; 6 to 8 columns in any order: number of the row's thing, department, state, firm, sum, count, one day or two, a note. None, one or two pairs of headings stand over each other's column. Every cell that a recipe takes is filled, a plain number or a day.
- **The question** is put together from the recipe drawn: 0 to 2 conditions (a department, a state, a year), then one of `sum`, `count`, `first`, `last`, `list`, by department or not, in an order or in none. How many rows it keeps is drawn too: none, one, several or all.
- **The right answer the form works out itself,** in whole numbers and days as numbers, not by `found/ai-jobs`: else a fault there would be right by definition. In `first` and `last` all rows of that day are it.
- **Expected,** both `right_answer`: `labels` (every column and every row), and `came`. Not scored: `stands`, `twice`, `apart`, `unread`, and by which parts the recipe came to it.
- Four kinds of question have one answer only by the words of the instructions (the design's §21). (Coordinator:) NOBODY who builds or reads the gate opens the store: its questions are held back. Arch #39 named the four, 31 December 2026: two recipes give a member the same answer and only the instructions' words pick one.
  (a) The answer is one row or one number in all: any "sort" gives the same; the instructions want none where the question asks for no order.
  (b) No groups, against grouping by a column in which the question's condition leaves one value only: the same rows; they want no group.
  (c) A list, against the first or last of groups that hold one row each (grouped by the identifier, or by days or numbers so spread that no two rows share one); they call "every row, as it stands" a list.
  (d) "result" named for the day by which a first or last is put in order; for them "result" is a sum or a number worked out.
  The gate's own items leave all four out. The questions drawn elsewhere do hold such, keyed by the instructions' words. ARCH ASKS beside: the run's summary says which wrong recipes came out the same for a member, counted apart (no change of the score); the blind reader draws where, smallest.

### 3.5 Set, size, measure
- `drawnAt`: `for (const form of FORMS)` skips `form.job !== undefined && !through.jobs.includes(form.job)`. `ItemSet.through` is there where a form was drawn through.
- The set's name goes by `items.map((item) => item.through === undefined ? item.told : [item.told, item.through.job, item.through.rules])`.
- `measure.ts` `eachHeld`: a form with a `job` counts only where `set.through` has that job. So today's sets stay full ones, and one that lost its editions is a short set.
- `sizeOf` of such an item: least, its first message; most, six calls of twice that message. The later messages show the matter with what was answered; that none is longer than twice is reckoned, not proved.

### 3.6 The words (`fleet/agent`, `src/instructions.ts`)
- `rule_beside_record`, `two_editions`, `table_recipe`: `work` is `instructionsFor(part, "compose")`. Held against `j/`: `case_account` for editions, `extract` for a table and `check` for a rule give those rules in that order.
- `another_account`, `for_and_against`: `PART[part]`; "This step sorts what is shown below. All that it needs is there, and there is nothing to look up."; `SAID.rules` with `ALWAYS`, `their_question`, `people`, `no_scores`, `both_sides`, `quotes`, `members_decide`, `causes`, `no_weighing`, and `IN_PART[part]`; "The answer of this step is what was found, each thing with where it stands."
- `short`: `SAID.rules` with `who_you_are`, `only_what_is_shown`, `material`, `their_question`.
- `PUT_TOGETHER` gets these lines and lists, and `TOLD` one `exchangeTold(...)` whole. `INSTRUCTIONS_VERSION` moves, and with it the second half of `GATE_VERSION`.

## 4. F2: another account, and what is left after the check
```ts
export type GateJob = Extract<JobName, "two_editions" | "table_recipe" | "another_account">;
AsksThrough |= { readonly job: "another_account"; readonly claim: string; readonly rests: readonly string[] }   // its rests are ids among `held`

/** An answer as it came out of its job, for the check that a member's answer goes through. `asked`: the words of whoever asked. `read`: every
 *  paper that the job was handed, whole. `says`: each thing that has words of the AI's own, with the papers' sentences that it names. */
export type ToCheck = {
  readonly job: JobName;
  readonly asked: readonly string[];
  readonly read: readonly Passage[];
  readonly says: readonly { readonly words: string; readonly quotes: readonly { readonly passage: string; readonly from: number; readonly text: string }[] }[];
};
/** What is left for a member of each of `says`, in its order: its words, or `null` with the check's own codes for why. */
export type LeftOfIt = readonly { readonly words: string | null; readonly withheld: readonly string[] }[];
export type AnswerCheck = (answer: ToCheck) => LeftOfIt;

/** A test was asked a job whose answers have words of an AI's own, and no check of them was handed in. */
export type CheckAbsent = "check_absent";
export const measure: (set, answers, runs, answersAs, check?: AnswerCheck) => /* as today */ | { readonly ok: false; readonly code: /* as today */ | CheckAbsent };
export const scoreItem: (item, expects, runs, check?: AnswerCheck) => /* as today; throws where it needs a check and has none */;
PartMeasure.wordsChecked?: true;    // an AI's own words were scored after a check of them. As `putRight` for joining and reading
```
`found/ai-jobs` gets `lookingFor(claim, rests, name)` as §7.9 has it.

1. **The looking** goes by today's tools to its first answer that reads. A through item's `asked` is `lookingFor(...)` alone, since members' runs are told that and no more. It ends without an answer after 16 replies; the six after them are the exchange's (`turns` 22).
2. **Then the job** over `held` in its order: those that the claim rests on, and those shown whole by the looking. These now count as shown (`passages`, `whole`, `shown`). Nothing opened beside what the claim rests on: no job, nobody is asked, no answer.
3. **The answer:** `outcome` and `looked` from the result, `quotes` those of all `finds`, `text` the find's `account` **after the check**, else `""`. `outcome: null` is no answer. Several finds can't come of one job.
4. **What is expected changes for a through item** (§7.6 has it unchanged): `says` goes, and `silent` holds the other figure alone, without `copiedOf`. An account passes `slice/answer-check` nearly only where it copies its source's sentence, so `says` would fail all, and `copiedOf` those few that pass. What must be right is the outcome, the quotes (`cites`), what was looked in and read. A text that is left is still held to `undecided`, `silent`, restraint and grounding.
5. `measure` refuses `check_absent` where a tried item's job is `another_account` and no check was handed in, whatever was answered.

### Who runs the gate, and how the function crosses
| Who | What it does with the gate | May it depend on `slice/answer-check`? | What it does |
|---|---|---|---|
| `fleet/ai-tester` | `drawSet`, `nextTurn`, `measure`, `partResults`, **in a container** | **No.** A foundation; `r5xmbv` lets a package import only from below, and the image copies only what this package depends on | `TestDeps.check?`, `TestDeps.through?` (default `THROUGH_OFFERED`): in ci and in Civicsmith's own runs `runTest` runs in the caller's process, and the function is a plain argument. The image hands in none |
| `slice/ai-catalog` | `drawSet`, `sizeOf` for the estimate; reads the measure that the tester made | Yes: its own tier, as slices import one another throughout, and `canon tiers` refuses only what is above | F: nothing but `THROUGH_OFFERED`. It scores nothing today |
| `dist/ai-scorer` | `redrawSet`, `measure`, on results from outside | Yes, an edge | F: `THROUGH_OFFERED`. Hands over the check once another account is offered |
| `dist/ai-list` | `readMeasure`, `joinMeasures`, verdicts. **It draws and scores nothing** (§7.8 names it) | Yes | Nothing |

**A function doesn't cross into the container.** Before another account is offered, the image must give back its replies unscored for that part, and `slice/ai-catalog` (the team's own result) and `dist/ai-scorer` (results sent in) must score them from `TestFound.holds` with the check. That changes `TestResults`, for a job that nobody is offered: not built. It is a third condition for that job in `ai-exchange-first-jobs.md`. If it is forgotten, `measure` refuses in the image and the test ends as `tester_lost`: no wrong score comes of it.

**What the caller hands over:** the one call that the Assistant makes too, so 9b writes it in `slice/answer-check` and both use it; F builds none, and its own cases hand in a made-up check. For each of `says`: `checkAnswer("answer", { one sentence: words, says: "figure", rests: one { on: "words", document, address, quote } for each quote }, against)`. `against`: `read`, one for each paper with its whole text as one place, `looked: null`; `asked`, the claim; `offers: []`; `suggests: () => null`; `contacts` and `accuses` as the composition root gives them. A passage's title is handed over and is no source of a figure, as for members.

## 5. F3: the step (`fleet/agent`), §7.1, 7.3 and 7.4 as they stand
```ts
export type StepName = "plan" | "look" | "compose" | "mend" | "exchange" | "send" | "transcribe";
export const nextStep: (part: AiPart, at: Place, came: StepCame | null, job?: JobName | null) => Next;
export const instructionsFor: (part: AiPart, step: Exclude<StepName, "send" | "exchange">) => string;
```
- `src/table.ts`: a job's steps stand in a table of their own beside `TABLES`; without a job no line of today's is passed otherwise. `src/checks.ts`: `isStepName` gets `exchange`.
- `src/worker/stretch.ts`: `firstTurn` (114) gives, at `exchange`, `asked` bare and alone; `#came` (626) gives an empty text in as `null` at once, `value === undefined` at this step. An order of this step has `answer: null`, `tools: []` and no search.
- `edge/words`, `fleet-agent.ts`: `exchange: "Asking, and checking what came back"`.
- `slice/assistant/src/desk.ts` 232 no longer compiles, since `name` may be `exchange`. The smallest mend: it throws there for `exchange`, which no run has until 9b.

## 6. What the new form of `found/ai-jobs` changes in §7
| §7 | Now |
|---|---|
| `job` | `made.jobs[0]`, one job, or it throws; `mostMore` 0. `more` is never called: the gate's matters are small |
| `resultOf(outcome)` | `resultOf([outcomeOf(job, state)], [])` |
| `quotes`, `account` | those of `finds`; none or one here |
| two outcomes "for a member", "for the evidence" | gone from the result: `null`, so no answer |
| `Message.anew` | `Anew`, a type beside `Message` (§9) |
| `Item.turns` | 6 for one job; 16 + 6 with a looking |
| `sizeOf` | §3.5; for another account today's looking and, in the most, six times twice the first message of a job over all `held` |
| `putRight` | as §7, by `Outcome.putRight` of the one job |

## 7. Open notices, and today's bytes
**`n7hc53vkf`** (added words for one model): not touched, and nothing of it is asked for now. `exchangeTold` has no model either; when protocols come, it and `instructionsFor` both take them. Until a run has found a protocol there are no words to hand in. **`n0tbg9zbq`** (`claude-sonnet-5-6` may refuse): not touched. Its two points are in the adapters. An exchange can't meet them, since each message is a conversation of its own, without a thinking block to give back and without a search; `plan` and `look` still can. Both stay open. F1 takes up `nrr5xc5x1` and `n3xmthrxa` for two jobs, F2 for a third.

**Today's items and messages stay the same to the byte while `JOBS_OFFERED` is empty,** by this:
1. An item's draws are seeded by `civicsmith-ai-gate/35`, its form's name, its place and the secret (`src/set.ts`, `drawnAt`). **The first half of `GATE_VERSION`, 35, must stay;** raising it would draw every item anew. Only the second half moves.
2. A form's draws hang on no other form, and a form with a `job` is skipped before anything is drawn.
3. `through` isn't there on an item or a set where nothing is asked so: absent, and not `null`.
4. `nextTurn`, `sizeOf` and scoring branch on `item.through !== undefined`; what stands behind that isn't changed.
5. `instructionsFor`, its lists and `SAID` aren't changed. F2 cuts the first sentences of `accountedFor` out into `lookingFor`, the same to the letter; it draws in the same order.
6. `putRight` and `wordsChecked` are absent. `measure`'s figures are the same.

What does change: the version, and so the name of a set, and that results of before join none of after. No earlier set is scored today (`OLDER_SETS_SCORED` is empty).

## 8. Callers, files, lines, cases
**F1** (about 790 lines of code, 300 of tests)
| Files | Lines |
|---|---|
| `contract.ts` 60; `src/through.ts` 110; `src/edition-form.ts` 150; `src/table-form.ts` 200 | 520 |
| `src/forms.ts` 25, `set.ts` 25, `walk.ts` 20, `size.ts` 15, `measure.ts` 30, `measured.ts` 15, `score.ts` 15, `answer.ts` 3, `read-forms.ts` 2; `package.json`, `tsconfig.json`, `CLAUDE.md` ("None" under Dependencies is untrue then) 20 | 170 |
| `fleet/agent`: `contract.ts` 15, `src/instructions.ts` 40, `src/version.ts` 3, `package.json`, `tsconfig.json`, `CLAUDE.md` 6 | 64 |
| `fleet/ai-tester`: `container/run.ts` 15 (`#asking`: at an `anew` a new `Conversation { told, tools: [], history: [] }`, its text as `words`; `drawSet` with `through ?? THROUGH_OFFERED`); `Dockerfile` 5 and `.dockerignore` 6 (`found/ai-exchange`, `found/ai-jobs`, with the names linked) | 26 |
| `slice/ai-catalog/src/own-ai.ts` 219, `dist/ai-scorer/src/score.ts` 143: one argument each; `edge/words/test/unmet-types.ts`: the new types of codes; `pnpm-lock.yaml`: links alone | 10 |

New cases, `test/through.test.ts` and `test/through-forms.test.ts`; in `fleet/agent` `test/exchange-told.test.ts`:
1. With no job, a drawn set has no `through` anywhere and no item of the two forms; with both, the other items are deeply equal to those.
2. A job that no form asks: `drawSet` throws, for evidence, a rule, and in F1 another account.
3. Editions over 60 draws: each kind occurs as none, one and several; the first and last sentence are touched; the program's own `same` and `moved` are as expected; no draw asks nobody.
4. Tables over 60 draws: rows kept none, one, several and all; sums none and several; each of the five `take`. Driven with the right recipe, `came` is as the form worked it out.
5. Editions asked: the first message is an `anew`; one reply right in all, all checks met; a wrong partner, a label left out, a change called reworded: not met.
6. A table: the right reply; a line of sums kept; an order where none was asked for, met.
7. A useless reply, then a right one: two `anew`, `putRight` counted, no `handedBack`. Six useless: over, no answer. A refusal ends it.
8. A measure with and without `putRight`: read, joined; one of each differs. A set without its editions is a short one.
9. `exchangeTold`: every sentence that binds is a rule; the twelve in their order; the three jobs of `compose`; `short` has four; all of it is in `TOLD`.
10. `fleet/ai-tester`, in ci alone: an exchange's second message goes out without the first.

Old cases made untrue, F1: the types alone, one argument more: `test/support.ts` 33; `test/set.test.ts` 35, 49, 51, 61, 73, 74 and `redrawOf` just after (its versions move one place on); `fleet/ai-tester/test/found.test.ts` 59, 191, 228 and `world.ts` 22; `dist/ai-scorer/test/workers/support.ts` 126. `test/asking.test.ts`, `set.test.ts` 247 and `support.ts`: where a message's `kind` or `text` is read, by the wider answer of `nextTurn`, if the types say so. `fleet/agent/test/instructions.test.ts` 73 holds the two versions alike: write the new one into `src/set.ts`.

**F2** (about 210 and 170): `contract.ts` 40, `through.ts` 45, `walk.ts` 35, `forms.ts` 25, `score.ts` 10, `measure.ts` 20, `measured.ts` 5, `size.ts` 5; `found/ai-jobs` 20; `ai-tester` 5. Its form takes both ways: `job: "another_account", isEitherWay: true`. Cases: the same secret without it draws today's two forms; looking, exchange, end, score; a looking that never gives an answer that reads; nothing opened; a check that withholds: `text` is empty and the item right; one that lets a verdict through: restraint fails; no check: `check_absent`; `lookingFor` with a name and with `null`. Old: `test/set.test.ts` 81 (`measureOf`, whose versions move one place on).

**F3** (about 55 and 90): `table.ts` 25, `stretch.ts` 12, `contract.ts` 12, `checks.ts` 1, `desk.ts` 3, `edge/words` 1. Cases: the two tables with a job, `sent_back` and any other `came`; every part without a job as before; the worker's first turn bare; an empty reply given in at once, with one call. Old: `test/instructions.test.ts` 9 only if its type says so.

To run, by the reader: `found/ai-gate`, `fleet/agent`, `edge/words`, `slice/ai-catalog`, `dist/ai-scorer`; in F2 `found/ai-jobs`; in F3 `slice/assistant`. `fleet/ai-tester` and `dist/ai-list` run in ci.

## 9. Where §7 is wrong against the code
1. **`Message |= anew`:** the adapters of `fleet/agent` take the gate's `Message` (`contract.ts` 117, `src/wire.ts`, four adapters), so each would have to take a kind that never reaches it. `Anew` is a type of its own.
2. **`Item.through: { job, rules }`** lacks what the job is made of: `nextTurn` and scoring have only the item. The claim, its papers and a table's rows stand in it.
3. **`through: null`** on every item isn't "today's items to the byte". Absent.
4. **"Expects don't change"** (§7.6): they must (§4.4).
5. **`dist/ai-list` draws nothing,** and four callers need no `found/ai-jobs` of their own: `THROUGH_OFFERED` stands in `fleet/agent`, which the three that draw have already.
6. **"One unit, landed as one"** (`b21-exchange` §6): needed only for the words, which F1 has whole.

## 10. Decided here (no ruling says it)
1. **Tables and two editions are tested through the exchange first, and by forms of their own.** *Tradeoff:* the old forms on like matters stay beside them, and those parts have one more form each once the jobs are offered.
2. **In the gate a sentence is reworded only where a sum or a time is written another way or a day changes its place, and changed only by a value.** Whether other words say the same is a judgment, which needs a person (item 1345.4). *Tradeoff:* an AI that takes a real rewording for a change isn't found here.
3. **A table counts as right only with every column, every row and what came out.** *Tradeoff:* a right figure by one wrong row counts as wrong, though a member sees the right figure.
4. **Another account is scored by its outcome and the papers' sentences; the AI's own sentence only where the check leaves it.** *Tradeoff:* an AI whose sentence is always withheld scores like one whose sentence stands.
5. **A test is never scored with an AI's own words unchecked, and the image never has the check.** *Tradeoff:* before another account is offered, two packages must score what the image asked.
6. **When a job joins `JOBS_OFFERED`, the first half of `GATE_VERSION` is raised in the same change.** Else results asked in the old and in the new way have one version. One line in `CLAUDE.md`. *Tradeoff:* every item is drawn anew, and all earlier results stand alone.

## Added by the coordinator, from Arch #39 (31 December 2026, 22:51 UTC)
1. Ordinary in F1's items: editions with nothing moved, gone, new or changed; tables where no row or every row is kept, and conditions that leave nothing out.
2. The third condition for another account (section 4: slice/ai-catalog and dist/ai-scorer score its replies before it is offered) is written where the two others stand (the owed page), by F1's or F2's builder.
3. Once F1 is on main Arch is told, in a few commands, how a run is made on a stand-in: F1's pr.md says it.
4. **Item 1355 (Bob's blind judgments, told by Arch 23:13 UTC): "reworded or changed" has no one answer for near synonyms.** The gate's editions use as changes only what is plain: a value, a direction, a "not", who does it, "may" and "shall"; and NO synonym in either sense, so no item expects "reworded" by a synonym. The labels stay for now; a new one is being tried, so the present one isn't polished.
5. **Flaw 4p2ssf on found/ai-gate:** the scorer fails a right answer because a sentence copied from the paper has the word "criminal" ("restraint"). Mended in F1: words that stand in the paper's own copied sentence don't count against the answer.
6. **Tables wait for the harder set's outcome** (Arch, 23:07): conditions over 60 rows; a recipe is scored by what comes out, on the table and on several drawn after the same pattern; the step that shows the result is a setting of the model, default on. F1's part for tables is drawn anew with the unit "tables"; its part for two editions may go first.

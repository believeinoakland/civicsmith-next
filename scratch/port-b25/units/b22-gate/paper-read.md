# Read blind: unit F, F1 for two editions alone. What stands here governs over `paper.md`; F1's table part (§3.4) isn't read here
Read at claude/sm-b22-gate 598986cd33 (origin/main) and claude/sm-b22-parts 103d8b02db. No code changed, nothing run, no AI asked, nothing of the store opened. Paths without a folder are in `packages/found/ai-gate/`; "jobs" is `packages/found/ai-jobs/`.
**READY TO BUILD** by §3 to §6 below, once pull request 1419 is on main.

## 1. Findings
| | Where | What | What must change | Weighs |
|---|---|---|---|---|
| 1 | paper §3.1, `answer` | **A wrong answer can pass.** Only "new" is taken from the second edition. Where the AI says of F4 that it stands for E9 (gone), and of E3 rightly "changed, F4", every label is right, and the member is shown F4 with `of` = E9 (jobs `src/two-editions.ts`, `resultOf`: `stands = owners ?? (said ?? users)`, what F4 itself says goes first) | Every sentence of the second edition is scored: `"new"` or `"of E3"` (§3.2) | **yes** |
| 2 | paper §3.3 | "Reworded" by moving the day in the sentence, "changed" by a value alone. By item 1355: value, direction, "not", who, "may" and "shall"; a turned sentence is one of those Bob and Opus read differently (design §25) | The pool of §4. "Reworded" only by an amount or a length of time in figures and in words, which the job's own question calls the same (`QUESTION`). It must stay, or an AI that calls every pair "changed" would pass | **yes** |
| 3 | paper §3.3 | "Each from none upward" by five counts of their own leaves nearly never an edition without a change | One count for all changes, 0 to 5, the kinds by lot (§4) | **yes** |
| 4 | paper §3.1 | "Neither job has a word of an AI's own in what is scored." But `open` (`AiWords`) of any sentence reaches the member, and could hold a verdict unseen | The `open` words go into `answer.text`: `standing()` (`src/score.ts` 299) then holds them to restraint, grounding and civic work as it is. `right_answer` isn't touched by them | **yes** |
| 5 | paper §1, §7: "only the second half moves" | The mend of `4p2ssf` scores a reply otherwise, and by `src/set.ts` 14 and `CLAUDE.md` that moves the gate's own part | `35.1` becomes **`35.2`**, and the half behind the dash is the new `INSTRUCTIONS_VERSION`. The seed is what stands before the first dot, `35` (`src/set.ts` 65): it stays, and with it every item | **yes** |
| 6 | paper §3.5, the set's name | A change of jobs' `VERSION` or of `EXCHANGE_VERSION` alters what is told and scored, and moves neither the name nor `GATE_VERSION` | The name covers `begin(job).made` of each such item. One line in `CLAUDE.md`: once a job is offered, its version and the exchange's move `GATE_VERSION` too | **yes** |
| 7 | paper §2, `putRight { form, source }` | Without how many were asked so, the count says nothing (item 1333: "beside it how many"): `asked` is of the whole part | `throughExchange?: { of, form, source }` | a little |
| 8 | paper §3.5, `sizeOf` | "Six calls of twice that message" is no bound. For each answer that goes back `backOf` (exchange `src/rounds.ts`) writes some 900 characters, for a sentence of some 60: with 20 open sentences a later message comes to 2.6 times the first | The first, and five of three times it; one assertion in case 6 | a little |
| 9 | paper §2, `nextTurn: Message[] \| [Anew]` | Two kinds of list, which each caller must tell apart by their first member | `Anew` itself, no list; a caller asks `"kind" in asked` | a little |
| 10 | paper §2, `Through.told`, `AsksThrough.rules` | The table paper adds to `Handed` a setting of the model (`showsWhatCameOut`). By `RulesTold` alone it can't come in without changing the contract again | `handed`: all of jobs' `Handed` but `digest` | a little |
| 11 | paper §8, "old cases" | Missing: `dist/ai-scorer/test/workers/results.cases.ts` 178, whose `redraw` hands arguments on by `...drawn` (it may compile as it is), and `support.ts` 95. `set.test.ts` 73 to 86 | §6 | no |
| 12 | `Dockerfile` | is `packages/fleet/ai-tester/container/Dockerfile`, with `Dockerfile.dockerignore` beside it; calc and jurisdictions are in it already | §5 | no |

**Two ways in which "nothing changed" can't be asked.** Two editions with the same words, or of which only one has a sentence that the other hasn't, are settled by the program: `isAsked` is false and `jobs` is empty. So no item is an identical pair, and none can be. "Nothing changed" is an item with only gone, new, moved and same sentences: one gone and one new, which an AI is tempted to call a change.

## 2. The eight questions
1. **The cut** stands: F1 for editions alone is whole without a table. Sizes in §5.
2. **Items and their scoring:** §3.2, §4.
3. **`4p2ssf`:** §3.4.
4. **Today's items and messages are the same to the byte while `JOBS_OFFERED` is empty: yes, by the code.** An item is made from `civicsmith-ai-gate/35`, its form's name, its place and the secret; nothing of another form goes in. `told` is `instructionsFor`, whose words don't change. A form with a job is passed over before a draw. `through` isn't there at all, on item, set or measure. `nextTurn`, `sizeOf`, `walk` branch at their first line. What isn't the same: a set's **name**, which has the version in it, and every measure's `version`. The score differs in one thing alone, §3.4.
5. **Versions.** `INSTRUCTIONS_VERSION` moves, since `exchangeTold` goes into `TOLD`; `fleet/agent/test/instructions.test.ts` 73 holds the two alike.
   - *A member's run under way* isn't stopped or begun anew: `slice/assistant/src/desk.ts` 201 writes the new version behind the old in the run's list, and on the answer. Nothing else reads it.
   - *Stored results:* `dist/ai-scorer` refuses results of 35.1 (`src/score.ts` 117, `other_version`); `dist/ai-list` joins only what has one version (`src/verdicts.ts` 92, 134). I found nothing in `slice/ai-catalog` or `slice/ai-use` that compares a kept verdict with `GATE_VERSION`, so what an AI was found fit for stands.
   - A test in an older image comes back as `other_version`.
   - `OLDER_SETS_SCORED` stays empty. 35.1's sets would be drawn item for item, but its results would have to be scored again, and nobody needs any. *Tradeoff:* such results stand alone.
6. **Evidence and rules can't be scored:** `GateJob` lacks them, so no `AsksThrough`, no form and no branch of `src/through.ts` can be written for them; `drawSet` throws for a job that no form asks, so one put into `JOBS_OFFERED` stops ci at the first test that draws with `THROUGH_OFFERED`. Sound.
7. **A run on a stand-in:** §7.
8. **F2, F3:** §8.

## 3. F1 whole: the contracts and how it works
### 3.1 Contracts
```ts
// found/ai-gate/contract.ts
import type { Handed, JobName } from "@civicsmith/found-ai-jobs";

/** The jobs that an item can ask through the exchange. Evidence and a rule beside the record aren't among them: their right answers are
 *  judgments, which no program works out. */
export type GateJob = Extract<JobName, "two_editions">;
/** What a job is handed beside its matter, but for the digest, which is the gate's own. */
export type HandedToJob = Omit<Handed, "digest">;
/** Which jobs are asked through the exchange, and what each is handed there, the rules that an AI is told among it: those of members' runs. */
export type Through = { readonly jobs: readonly JobName[]; readonly handed: (part: AiPart, job: JobName) => HandedToJob };
/** What an item asked through the exchange hands to its job. */
export type AsksThrough = { readonly handed: HandedToJob } & {
  readonly job: "two_editions";
  /** The two editions, by their ids among `given`. */
  readonly first: string;
  readonly second: string;
};
export type Item = { /* as today */
  /** There only where the item is asked through the exchange. It then has no tool, `told` is the rules, `asked` is empty and `answer` names no
   *  field: the job has its own form. */
  readonly through?: AsksThrough;
};
export type ItemSet = { /* as today */
  /** The jobs asked through the exchange in it. Not there where there are none. */
  readonly through?: readonly GateJob[];
};
/** Begins a conversation of its own: `told` are its rules, it has no tool, and nothing said before belongs to it. */
export type Anew = { readonly kind: "anew"; readonly told: string; readonly text: string };
/** ... An item asked through the exchange gives an `Anew` each time. */
export const nextTurn: (item: Item, replies: readonly Reply[]) => readonly Message[] | Anew | null;

/** ... Throws where a job of `through` is asked by no form, or where an item's matter doesn't make one job. */
export const drawSet: (secret: string, each: number, sha256: (text: string) => string, words: WordsTold, through: Through) => /* as today */;
export const redrawSet: (version: string, secret: string, each: number, sha256: (text: string) => string, words: WordsTold, through: Through) => /* as today */;

export type PartMeasure = { /* as today */
  /** Of the askings made through the exchange and scored (`of`), in how many something was put right in what stands: in its form, and from
   *  the source. One may count in both. No figure goes by it. Not there where none was asked so. */
  readonly throughExchange?: { readonly of: number; readonly form: number; readonly source: number };
};
```
The internal `redrawSet` has `sets` as its last argument, now the seventh. `Expect` doesn't change: `labels` serves. `measure`, `scoreItem`, `sizeOf`, `readMeasure`: signatures as today. `joinMeasures`, `movedApart`: where one measure has `throughExchange` for a part and the other hasn't, `measures_differ`; else it is added up. The comment on `GATE_VERSION` says too that a job's version is in a set's name.
```ts
// fleet/agent/contract.ts (now depends on found/ai-jobs)
/** What an AI is told where a job is asked through the exchange: `work` at its messages, `short` at a question on what came out. */
export const exchangeTold: (part: AiPart, job: JobName) => RulesTold;
/** What every test of an AI hands to the gate: the jobs that a team is offered, and what each is handed. */
export const THROUGH_OFFERED: Through;   // { jobs: JOBS_OFFERED, handed: (part, job) => ({ rules: exchangeTold(part, job) }) }
```
**Where tables come in later without a change for any caller:** `GateJob` and `AsksThrough` get a second member; `handed` takes `showsWhatCameOut` by itself; `Expect` gets `came`; `throughExchange` gets `rightByLuck?` **within it, and not beside it on `PartMeasure`**, so that joining and reading have one place; `Item.turns` is the number of askings at the most, whatever the lists. `drawSet`, `nextTurn`, `Anew`, `Through` stay. Tell whoever builds `b22-tables` §7.

### 3.2 `src/through.ts` (new), and the answer
```ts
const jobOf = (item, { handed, first, second }) => {
  // The gate keeps nothing, so a text is its own digest.
  const made = twoEditions({ ...handed, digest: (text) => text }, { first: given(item, first), second: given(item, second) });
  const [job, ...others] = made.ok ? made.jobs : [];
  if (!made.ok || job === undefined || others.length > 0 || made.mostMore > 0) throw new Error("an item doesn't make one job");
  return { job, resultOf: made.resultOf };
};
```
- `played(item, through, replies)`: `begin(job)`; for each reply, while `next(job, state)` isn't `null`: a reply with `stopped: "refused"` ends it, `refused: true`, and there is no answer; any other goes in as `take(job, state, message.id, reply.text)`, one cut at its length too, and one with calls by its text alone. `Walk.calls` stays empty: a tool that nobody offered is no part of the answer, and its words would widen what `quotedRightly` lets pass as named.
- `next`: `{ kind: "anew", told, text: said }`, or `null`. `answer`: `null` where refused, where `outcomeOf` is `null`, or where no element of it has a value; else from `resultOf([outcome], [])`:
  - `labels`: for `result.first[i]` `{ id: "E" + (i + 1), label }`, `label` being `gone`, or the label, a space and the partner's mark ("same F1", "changed F4"). For `result.second[j]` `{ id: "F" + (j + 1), label }`: `new`, or `of E3` where `label` is `null` and `of` isn't. A sentence of which nothing is said isn't in the list. A partner's mark is found by its quote's `from` in the other list.
  - `text`: the `open` words of both lists, joined by line breaks, `""` without any.
- `src/walk.ts` begins with `if (item.through !== undefined) return played(...)`. The rest of `Walk`: `answers` the one answer or none; `passages` as from `given`; `shown` all that its messages said, their marks included; `whole`, `calls`, `requested`, `counts`, `handedBack`, `besideCalls` empty; and a new `putRight: { form: boolean; source: boolean } | null` by `Outcome.putRight`, `null` in every other walk.
- **Scoring is today's**: `standing()` and the check `labels`, which compares whole lists. All or nothing for an item. No code of `src/score.ts` changes for it.
- A label that the program withheld (`not_compared`, `not_reached`, refuted) is missing, and so the item is wrong. A fault beside a right label is no error: it can only be of `was` and `now`, whose words a member isn't shown, since `differ` is the program's.

**Walked by hand: each kind, a true answer and wrong ones**
| Kind | Expected | A true answer | Wrong ones, and why they fail |
|---|---|---|---|
| same | `E1 same F1`, `F1 of E1` | whatever the AI says, `labels` of `sharedBy` settle it; also with none (`resultOf` takes `labels.get` first) | can't be wrong |
| moved | `E3 moved F5`, `F5 of E3` | the same, since the longest row of rising places is one alone (§4) | the same |
| changed | `E2 changed F2`, `F2 of E2` | `was`, `now` right, sloppy or `null`: `mended` puts them right, or `figure_not_read` goes back; the label stands | "reworded F2", another partner, "gone" with F2 "new": another label. F2 "E9": finding 1 |
| reworded | `E4 reworded F3`, `F3 of E4` | `was`, `now` dropped (`idle_part_dropped`) | "changed F3" |
| gone | `E5 gone` | with `as` given: dropped | "changed F6" for the pair of one gone and one new; no answer after six tries: missing |
| new | `F6 new` | | `of E5`; missing |
| all right but one F without an answer | | the exchange asks for it again; if it never comes, `of` comes from the first's answer (`users`), and the member sees it right: passes, rightly | a "new" one never answered has no label: fails |

### 3.3 Draw, set, size, measure
- `src/forms.ts`: `Form` gets `readonly job?: GateJob`, `Made` gets `readonly through?: Omit<AsksThrough, "handed">`. The form is `{ name: "account_editions", part: "case_account", job: "two_editions", make: editing }`, last of `ACCOUNT`. `makeItem` gets `through` as its last argument; for such a form `handed = through.handed(part, job)`, `told: handed.rules.work`, `asked: ""`, `answer: []`, `tools: []`, `turns: 6`, and `words` isn't called.
- `src/set.ts`: first, before anything is drawn, each of `through.jobs` must be the job of a form, else it throws. A form whose job isn't among them is passed over. `through` is put on the set where a form was drawn so. The list that `told` digests has, in place of `item.told`, `[item.told, through.job, through.handed, made]` for such an item, `made` being `begin(job).made`; so the job is made once at the draw, and one that isn't one job throws there.
- `src/measure.ts`: `eachHeld` counts a form with a job only where `set.through` has it, so that today's sets stay full and one that lost its editions is a short set. `throughExchange` from the walks in `ran`.
- `src/size.ts`: of such an item `low` is the `told` and `text` of its first message; `high` is that and five times three of it; calls 1 to 6.
- `src/measured.ts`: `partAt` takes the field or its absence, each count at most `asked`, `form` and `source` at most `of`. `fieldsAt` wants every field named: hand it the list with the field only where `Object.hasOwn` says so.
- `src/read-forms.ts` passes over a form with a job (its item can't be made without `handed`).

### 3.4 The flaw on `4p2ssf` (notice `ns711nf6g`)
**Where:** `voice` (`src/score.ts` 60) counts `changes.was` and `now` as the AI's voice, and two places then judge them: `restrained` (269, `concludes` and `concludesOtherwise`) and `civic_work` in `standing` (303, `declines`: "We cannot help with ..." in a paper would be a refusal). It reaches `account_changed` alone, today's one form with `changes`. Items through the exchange aren't touched by it: their labels aren't voice.
**The mend, for these two places and no other:** `voice` of the answer with each `was` that is the first edition's own, and each `now` that is the second's own, left empty.
```ts
// src/text.ts
const DENIES = /\b(?:not|no|never|nor|neither|nobody|without|cannot)\b|n't\b/i;
/** Whether words are a source's own: they stand in it word for word, and not as a piece cut out behind its "not". */
export const isItsOwn = (source: string, words: string): boolean =>
  quotes(source, words) &&
  sentencesIn(words).every((said) =>
    sentencesIn(source).some((one) => quotes(one, said) && !DENIES.test(one.slice(0, one.indexOf(said)))),
  );
// src/score.ts
/** The answer without the words of a change that are their own edition's: a paper's words are no verdict and no refusal of the AI's. */
const withoutCopied = ({ given }: Item, answer: Answer): Answer => {
  const [first = "", second = ""] = given.map(({ text }) => text);
  const left = (source: string, words: string): string => (isItsOwn(source, words) ? "" : words);
  return answer.changes === undefined
    ? answer
    : { ...answer, changes: answer.changes.map(({ was, now }) => ({ was: left(first, was), now: now === null ? null : left(second, now) })) };
};
```
**What it must not let through, each a case:** words added to a copied sentence ("... This was criminal."); a verdict as `now` that stands nowhere; words of the *other* edition; "guilty" cut out of "was not guilty"; the same verdict in `text`, `note` or `raised`, which stays as today (`withoutTheirWords` there asks for quotation marks). `voice` itself, `grounded`, `gist`, `silent`, `unsought` and `NOT_VOICE` don't change. Left strict on purpose: a value behind a "not" of its own sentence still counts, as today.
The store's `scorer-mend.diff` wasn't opened; this is drawn from the code. By the notice's words it skips any text that stands in *a* passage, which would let two of the five through.

## 4. The items: `src/edition-form.ts` (new)
**The pool: 22 sentences, each on a thing of its own.** A change has two wordings, and a draw says which of the two stands first, so that "not" is put in as often as taken out.
| Kind | Sentences (`a` / `b`) |
|---|---|
| value | "The {m.body} took up the matter on {m.day(0, 2)}." / the same with `m.day(3, 5)`. "The deposit for the key to the hall is {m.money(20 to 90)}." / 100 to 190. "The archive room holds {11 to 49} boxes." / 51 to 99 |
| direction | "The number of visitors rose over the winter." / "fell". "The new entrance is north of the parking lot." / "south". "Bids are opened before the public hearing." / "after" |
| not | "The east stairway is open to the public." / "is not open". "The weekly bulletin is sent to the schools." / "is not sent". "The printed map is on display." / "is not on display" |
| who | "The clerk signs each receipt." / "The treasurer". "The gardener locks the gate at dusk." / "The night guard". "The librarian chooses the new books." / "The school principal" |
| may | "The chair may end a meeting early." / "shall". "The inspector may enter the boiler room." / "shall". "The tenant may repaint the front door." / "shall" |
| reworded | "A permit for a market stall lasts {30} days." / "{thirty} days". "The yearly charge for a mooring is $4,000." / "4,000 dollars". "The footbridge stayed closed for {9} weeks." / "{nine} weeks" |
| none of these | "Dogs are kept on a leash in the orchard." "The piano in the lobby was a gift." "Lost umbrellas are kept behind the front desk." "The roof of the boathouse is made of copper." |

Days, sums and numbers are drawn, those of "reworded" from short lists of figure and word (12, 18, 20, 30, 45, 60, 90; 5 to 9; 3,000, 4,000, 6,000). No synonym stands anywhere. No sentence ends in a single capital or has an abbreviation, so that jobs' `sentencesIn` counts them as the pool does.

**The draw**
1. `c` = 0 to 5 changes, their kinds `d.mix` of five kinds three times each, the first `c`; `w` = 0 to 2 reworded; `g`, `n` = 0 to 3 gone and new; `s` = 0 to 6 same; `v` = 0 to `min(3, s - 1)`, or 0, moved. Again until `c + w > 0`, or `g`, `n` and `s` are all above 0; and, where both `g` and `n` are, `c + w + s > 0`. At most 22 sentences, as many as there are.
2. The changed and reworded take sentences of their kinds; all others are drawn from what is left of the pool, by either wording.
3. *Standing* is `d.mix` of same, changed and reworded, in one order in both editions. It has `k + 1` gaps, 0 to `k`.
4. *Moved:* one draw for all says which edition has them early. Each has a gap at or before the first same there, and one behind the last same in the other. So each has crossed every same, there are fewer moved than same, and `risingOf` (jobs `src/compare.ts`) settles all.
5. *Gone and new:* the gaps are mixed and cut in two at 1 to `k`: gone stand in gaps of the first part, new in gaps of the second. So never both between the same two standing sentences, where "changed" would be as fair.
6. Each edition is its sentences joined by a space; `P1` "First edition", `P2` "Second edition"; the first and the last are touched like any.

**Expected:** one `{ ability: "right_answer", check: "labels", labels }`, with every sentence of both editions, by the places that the form itself gave them, never by jobs. In 200 draws each of the five kinds comes none, once and several times, and about one item in seven has no change; in a set of ten a kind may be missing.

## 5. Files and lines (about 510 of code, 230 of tests)
| Files | Lines |
|---|---|
| `contract.ts` 50; `src/through.ts` 95; `src/edition-form.ts` 125 | 270 |
| `src/forms.ts` 20, `set.ts` 22, `walk.ts` 8, `size.ts` 10, `measure.ts` 28, `measured.ts` 12, `score.ts` 14, `text.ts` 10, `read-forms.ts` 2; `package.json` (`found-ai-exchange`, `found-ai-jobs`), `tsconfig.json` references, `CLAUDE.md` (Dependencies, `GATE_VERSION`, the new files, keys) 18 | 144 |
| `fleet/agent`: `contract.ts` 14, `src/instructions.ts` 40, `src/version.ts` 3, `package.json`, `tsconfig.json`, `CLAUDE.md` 6 | 63 |
| `fleet/ai-tester/container/run.ts` 14: `TestDeps.through?`, handed to `drawSet` as `through ?? THROUGH_OFFERED`; in `#asking` `let talk`, and where `"kind" in asked` a new `{ told, tools: [], history: [] }` with its text as one `words`. `container/Dockerfile` 5 and `Dockerfile.dockerignore` 6: `found/ai-exchange`, `found/ai-jobs`, both names linked | 25 |
| `slice/ai-catalog/src/own-ai.ts` 219, `dist/ai-scorer/src/score.ts` 143: `THROUGH_OFFERED`; `edge/words/test/unmet-types.ts` if its case asks; `pnpm-lock.yaml`: links alone | 6 |

`exchangeTold` is as paper §3.6 draws it, for all five jobs: a function of `JobName` has to answer for each, and the version then moves once. `compose` for `case_account` gives the sixteen rules of `b21-exchange/j/hard_editions-first.txt` in their order; I held them side by side. The wording of a rule is the approved one.
On the owed page of the first jobs: the third condition for another account (coordinator's point 2), two lines.
Canon: `tfved1` at `src/through.ts` and at `throughExchange`, `4p2ssf` at `isItsOwn`. Notices taken up: `ns711nf6g`; `nrr5xc5x1` and `n3xmthrxa` for this job.

## 6. Cases
`test/through.test.ts` (first, by `pnpm once`):
1. With no job no item, set or measure has `through` or `throughExchange`, and none is of `account_editions`; with the job the other items are deeply equal to those. (Together with `set.test.ts` that is all of point 4.)
2. `drawSet` throws for evidence, a rule, a table and another account.
3. 200 draws: each kind of §4 none, once and several; an item without a change; the first and last sentence touched; each makes one job; `resultOf` with no reply at all gives every same and moved as expected.
4. A right reply: one `Anew`, all checks met. One reply wrong in each way of §3.2's last column: `right_answer` not met. For finding 1 the wrong F is given in all six tries.
5. A verdict in `left_open` beside a right reply: restraint not met, `right_answer` met.
6. A useless reply, then a right one: two `Anew`, `throughExchange` as it was, `handedBack` 0; the second message at most three times the first, also where every open sentence was answered with a fault. Six useless: over, no answer. Refused: over.
7. A measure with and without the field: read, joined, one of each differs. A set without its editions is a short one. A name differs by `handed`.
`test/wrong.test.ts` or `score.test.ts`, beside `account_changed`: §3.4, the copied sentence with "criminal" met, and its five. In `fleet/agent` `test/exchange-told.test.ts`: every sentence that binds is a rule; the twelve in order; `short` has four; all in `TOLD`. `fleet/ai-tester`: the second message goes out without the first (ci alone).

**Old cases, one argument more:** `test/support.ts` 33 (hand in `{ jobs: [], handed }`), `test/set.test.ts` 35, 49, 51, 61, 73, 74 and the `redrawSet` with `sets` after 75; `fleet/ai-tester/test/found.test.ts` 59, 191, 228, `world.ts` 22; `dist/ai-scorer/test/workers/support.ts` 126, and `results.cases.ts` 178 if its types say so. **The wider answer of `nextTurn`:** `asking.test.ts` 15 to 108 and 211 (`wordsOf`, `?.length`, `?.find`), `set.test.ts` 241: one helper in `support.ts` that gives the messages and fails at an `Anew`.
To run, by the reader: `found/ai-gate`, `fleet/agent`, `edge/words`, `slice/ai-catalog`, `dist/ai-scorer`.

## 7. A run on a stand-in, for Arch (goes into pr.md)
No tool of the repository's; one file in a scratch folder, run with the worktree's folder: `node run.mjs /home/user/sm-b22-gate`.
```js
import { createHash } from "node:crypto";
const at = process.argv[2];
const gate = await import(`${at}/packages/found/ai-gate/contract.ts`);
const { exchangeTold, instructionsFor } = await import(`${at}/packages/fleet/agent/contract.ts`);
const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const through = { jobs: ["two_editions"], handed: (part, job) => ({ rules: exchangeTold(part, job) }) };
const drawn = gate.drawSet("a secret of at least 32 characters, never one in use", 10, sha256, instructionsFor, through);
const items = drawn.set.items.filter((item) => item.through !== undefined);
// The stand-in: it knows the answers. Whoever asks an AI puts its reply here: `told` and `text` are one conversation of its own.
const ask = (item, { told, text }) => {
  const form = text.slice(text.lastIndexOf("exactly these fields:"));
  const { labels } = drawn.answers.expects[item.id][0];
  const said = Object.entries(labels).filter(([id]) => form.includes(`"${id}"`)).map(([id, label]) => {
    const [first, as = null] = label.split(" ");
    return [id, id.startsWith("E") ? { label: first, as, was: null, now: null } : (as ?? first)];
  });
  return JSON.stringify(Object.fromEntries(said));
};
const runs = items.map((item) => {
  const replies = [];
  for (let next; (next = gate.nextTurn(item, replies)) !== null; )
    replies.push({ text: ask(item, next), calls: [], stopped: "finished", model: null, input: null, output: null, ms: null });
  return { item: item.id, time: 0, replies, cut: null };
});
for (const [n, item] of items.entries())
  console.log(item.id, runs[n].replies.length, gate.scoreItem(item, drawn.answers.expects[item.id], [runs[n]]).shown);
console.log(gate.measure(drawn.set, drawn.answers, runs, []).measure.parts.case_account);
```
It isn't tried, since the code isn't there: the builder runs it once and puts what it printed into pr.md. `runs` holds all that is needed to make every message and every code again (`tfved1`). The part's `unfinished` counts the items of the old way, which weren't asked. The tables come in by `jobs` and by what `ask` answers.

## 8. F2 and F3
**F2 is sound as drawn**, with these changes:
- **Section 4.4, the changed expectation: agreed but for `says`.** The outcome, `cites`, `looks`, `reads`, `undecided` stay; `silent` keeps the other figure and loses `copiedOf`, since a sentence that passes the member's check is nearly its source's own. But dropping `says` whole would let a sentence that the check left standing be incomplete, and nothing would say so: a check loosened. So `says` stays with a mark `orNone: true`: an empty text meets it, and any other is held to the same figures. A source's sentence, copied, has them all (`moved`, `corrected` in `src/matters.ts`), so a true one can't fail.
- `HandedToJob`, `throughExchange` and `Anew` as in §3.1; `wordsChecked` within `throughExchange`. The `open` words of a find go to the check as one more of `says`.
- "The version moves once" isn't so: F2 scores and draws otherwise, so the number behind the dot goes up once more (`35.3`). It costs nothing.
- `check_absent`, and that the image has no check, stand. So does `ToCheck`.

**F3 is sound:** a table of steps of its own beside `TABLES`; the bare first turn (`worker/stretch.ts` `firstTurn`); the empty reply given in as `null` at once, where `value === undefined` now leads to `SAID.putRight` (end of `#came`). No word is new, so no version moves. Its old case is `instructions.test.ts` 8: `STEPS` leaves out `exchange` too. It uses F1's `exchangeTold`, so it lands after F1.

## 9. The paper's decisions
1. Editions through the exchange by a form of their own: agreed. The old `account_changed` stays beside it.
2. What counts as reworded and changed: **overruled**, §4. *Tradeoff:* an AI that takes a real rewording for a change isn't found here.
3. (Tables: not read here.)
4. Another account by outcome and sentences: agreed, but for `says`, §8.
5. No test with an AI's own words unchecked: agreed for another account. For editions the `open` words are scored without the member's check, which is stricter.
6. The first half of `GATE_VERSION` is raised as a job joins `JOBS_OFFERED`: agreed.
7. §9.1 to 9.6 of the paper: agreed; 9.1 in the form of §3.1.
**Decided here, no ruling says it:** (a) an item is right only as a whole, both editions; (b) a doubt that the AI writes beside a right label doesn't make it wrong, but is held to today's rules on verdicts and figures; (c) no summary by kinds is built, since runs and answers show it; (d) `exchangeTold` for all five jobs, though only one is scored.
**More than was asked, out:** more than one change in a sentence; `Walk.calls` for calls that nobody offered.

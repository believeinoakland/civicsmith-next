# Read blind: F1, the test gate for a table's recipe and two editions in their final forms. GOVERNS over `paper.md`
Arch's answers (`arch-answers.md`, 02:10 UTC) are worked in and govern over both. Read at claude/sm-b22-gate 68c11a7c72 ("gate"), claude/sm-b23-jobs-t f807835e17 with T3 unfinished ("jobs"), origin/main 5fc909d359. Nothing run, no AI asked, nothing of the store opened. Paths without a folder are in `packages/found/ai-gate/`; "jobs/" is `packages/found/ai-jobs/`. What isn't named here stands as the paper has it.

**READY TO BUILD**, G1 as soon as T3 is read. The frame is right: questions handed in from outside, asked by the product's own jobs, tables scored by what comes out on six tables. One finding would have made the gate's messages other than the product's (1); four would have scored wrongly (2 to 5).

## 1. Findings
| | Where | What | What must change | Weighs |
|---|---|---|---|---|
| 1 | paper §4; gate `src/through.ts` 24; jobs/`src/names-to-read.ts` 72 `inMessages` | **The messages that read names aren't the product's.** Their order, and so which 60 stand together, hangs on `handed.digest`. The product hands in SHA-256, the gate hands in `(text) => text`. Every other message is the same: elsewhere the digest only makes ids and marks | No message may hang on the caller's digest. `inMessages` takes a fixed lot of its own (§3, G1). One case holds every message against the job driven with SHA-256 | **yes** |
| 2 | paper §5.1 | **A right answer fails.** "How much did Parks pay?" with a group by department and the condition "is Parks" comes out as one group "Parks: $5". The key says figure "$5". The program sends it back once as `ONE_GROUP`, and given again it stands. A member sees the right sum | Where the key's out is a figure, one group with that figure is it, and no group at all is "0" (§4.1) | **yes** |
| 3 | paper §5.2, last row | The gate's own draw takes any line for a change, so "something else is meant" passes | Of "value" and "who" the drawn words are known: `tells` holds the new one. The three others keep `[]` (§4.2) | **yes** |
| 4 | paper §5.2, "What code can't see" | A line that turns now and before round has all the words and counts as told. So has one with an untrue word beside the right ones | Code can't prove it. So it is said where the figure stands: the type's comment, and `editions.lines` = how many lines nobody has read. `show` without an id prints all of them (§5) | **yes** |
| 5 | paper §3, `tells` | "not" without a space is found in "nothing" and "notice" (`hasWord`, `src/text.ts` 375) | The rule goes into the type's comment and to Arch (§8): short words with a space behind | **yes**, for the keys |
| 6 | paper §7 | **A question can reach a log.** `JSON.parse` quotes what it read in its error's message; a thrown error is printed with its message; `keys.<id>` repeats whatever an unknown id says; the output of Arch's program may hold words | §5, "No word gets out" | **yes** |
| 7 | paper §11 | G2 doesn't compile alone: its check `sentences` takes `SentenceKey`, which is G3's | All types of keys come with G2a | **yes**, for the order |
| 8 | paper §5.1 | `comes_out` in `Expect`: nothing that is drawn has it, since the gate draws no tables | Not in `Expect`. The summary scores a table straight from the key. It comes with the gate's own tables | no; less code |
| 9 | paper §2, `src/size.ts` | Counts names and parts that no drawn item can have | Two lines, for editions alone (G2) | no |
| 10 | paper §4 | `played` works the result out at every turn | Only once nothing waits any more. Before that `answer` is `null` | no |

**Held for right, and looked at:**
- *`carriedOut` against `outOf`:* **one engine, `outOf`; `carriedOut` is its door in the contract.** It lays a table out, takes the recipe back out of the result, runs `outOf`, and puts what came into the caller's ids. `resultOf` runs the same `outOf` on the question's own table, so the two can't drift apart. No second function carries anything out.
- *A word that a recipe got from its own table, on a drawn one:* `taken` hands on the text, and `tested` reads it by the drawn table's column. So "acme" finds "Acme" there. Right.
- *Luck:* a recipe that keeps nothing everywhere passes only if all six outs are empty. Arch's program has to see to that; `check` can't (§8).
- *Ties:* a rank. *Order:* only where there are several ranks. *No row:* `[]` or "0". *Isn't whole:* not compared, rightly.
- *Today's items:* the same to the byte (paper §8). `test/through.test.ts` 114 holds it.
- *Ruling 1, no tables of the gate's own:* stands by Arch's point 7. `drawSet` throws for `table_recipe`, so it can't be offered by mistake.

## 2. What goes out of the paper
- `sentBack.oneList`, `mended`, `spoiled`, `codes`, and `countsOf` in `Played`. `runs.json` keeps every reply, so they can be worked out later without asking anybody. *Tradeoff:* whether sending back did harm isn't told at once; `sentBack.right` is.
- The check `comes_out`, its branch in `src/score.ts` and its `unanswered`; the whole change of `src/measure.ts` (`Walk.putRight` stays as built).
- Codes `key_of_another_job` (is `no_key`) and `row_unknown` (is `malformed`, by its place).
- Two stand-ins, one in the tests and one in the script: one in `src/stand-in.ts` serves both.
- **Sizes:** about 850 lines of code in place of 975 (20 of them moved, 110 of the built ones go), and about 570 of cases in place of 830.

## 3. Pieces
Branch claude/sm-b23-gate, from the jobs' head once T3 is read, in a worktree of its own. claude/sm-b22-gate is merged in at G2; its text doesn't clash.

| Piece | Code | Cases | After | Compiles alone |
|---|---|---|---|---|
| **G1** jobs: `carriedOut`, the lot, `short` out | 60, 20 moved | 75 | T3 read | yes |
| **G2a** the merge, the types of the file (§4), `through.ts`, `walk`, `forms`, `size`, `short` out of `fleet/agent`; the old cases of `test/through.test.ts` that go (paper §9) are taken out here | 240, 70 out | 60, 150 out | G1 | yes; drawn editions are scored rightly from G2b on |
| **G2b** `editions-scored.ts`, `Expect` and `score.ts`, `edition-form.ts`, `stand-in.ts` | 170, 40 out | 140 | G2a | yes |
| **G3** `table-scored.ts` | 95 | 120 | G2a's types | yes |
| **G4** `questions.ts` | 125 | 80 | G2b | yes |
| **G5** `summary.ts` and its types, the script, `CLAUDE.md` of both, owed pages | 180 | 95 | G3, G4 | yes |

**Side by side:** G1 with T4, which is `edge/words` alone. G3 with G2b, in a second worktree from G2a's head: G3 reads only the jobs' contract and the types of G2a, and touches two new files of its own. All else one after another. They land together, behind the jobs' pull request.

### G1, `found/ai-jobs`
1. `contract.ts`, after `daysToGoBy`, as the paper's §5.1 has it, with "It asks no AI. `null` of `keeps`: nobody said, and nothing comes out (`names_unread`)." Implementation in `src/carried-again.ts`:
   - The 20 lines of `daysToGoBy` that make `own` of a result's recipe (`letterOf`, `letterOrNone`, `taken`, `limitTaken`) move there as `recipeTaken(ready, recipe)`, and `days-gone-by.ts` takes it from there.
   - `carriedOut`: `tableOf`, `readyOf`, `recipeTaken`, a `NameKept` out of `keeps` (the letter to its place), `areAllRead(namesToRead(...)) ? names : null`, `outOf`, `cameOf`. A table with another number of columns than the recipe names throws, as `taken` does.
2. **The lot** (finding 1), `src/names-to-read.ts` 72: `inMessages(readings)` without `digest`; its caller is `table-recipe.ts` 335. In place of `digest(...)`:
   ```ts
   /** A number that hangs on a text alone, so that no message hangs on the digest that a caller hands in. */
   const lotOf = (text: string): number =>
     [...text].reduce((lot, sign) => Math.imul(lot ^ (sign.codePointAt(0) ?? 0), 0x01000193) >>> 0, 0x811c9dc5);
   ```
   Equal lots go by the name, by its signs' code. `names-read.test.ts` 55 works the order out by `HANDED.digest` and changes first. In the contract `Handed.digest` gets: "No message hangs on it." `VERSION` stays "3": nothing of it is on main.
3. **`RulesTold.short` goes** (§6).
4. Cases, `test/carried-out-again.test.ts`: as the paper's §10; and a table with 61 names gives the same messages, first and second list, with SHA-256 and with `(text) => text`.

### G2a, G2b
1. Merge. Then the types. `AsksThrough` is a union; `Made.through` in `src/forms.ts` is `Omit<Extract<AsksThrough, { job: "two_editions" }>, "handed">`, since no form asks a table. `GateJob` has both.
2. `src/through.ts`, anew:
   - `madeFor(item, through)` gives the job's `Made` whole. A table's `rows` have ids `"0"`, `"1"`, ... The digest stays `(text) => text`, with "no message hangs on it" beside it. `madeOf` is `begin(jobs[0]).made`; without a job it throws, as built.
   - `played`: the paper's §4, 1 to 3. `resultOf` only once nothing waits. `Walk` keeps `putRight` (any of all outcomes) and gets
     ```ts
     /** What came of the jobs of an asking through the exchange, once all were over. `isSentBack`: whether anything went back. */
     readonly came: ({ readonly isSentBack: boolean } & (
       | { readonly job: "two_editions"; readonly result: TwoEditions }
       | { readonly job: "table_recipe"; readonly result: TableRecipe })) | null;
     ```
     `null` in every other walk, and where refused or without any value. `isSentBack`: an outcome with more than one try.
   - `answer.text` and `passages`: the paper's §4. This is how the AI's own words reach today's checks; none of those changes.
   - `turns` = `6 * (jobs.length + mostMore)`, worked out in `makeItem` and in `questions.ts` by one function here.
3. `src/size.ts`: `most` is the first message. `characters.high += times * most * (turns / 6) * (1 + 5 * BACK_MOST)`. Nothing for tables.
4. `src/editions-scored.ts`: `sentencesScored(result, sentences)` gives for each key sentence `{ of: "change" | "restated" | "either" | "gone" | "new", came: "right" | "missed" | "short" | "raised" | "unsaid" | "mispaired", isMarked }`. `isMarked`: any place of `differ` has a mark of "number", "day", "not" or "may_or_must" ("and_or" isn't one of Arch's). A "gone" or "new" that isn't said is `mispaired`. Which sentence a key means: the first one of these words, on one line (`inLine`), whose label isn't "same" or "moved" and that no earlier key took.
5. `Expect` gets `{ check: "sentences"; sentences }`; in `src/score.ts` one branch: every one is right. `unanswered` needs nothing.
6. `src/edition-form.ts`: the paper's §2, and a third member in the pool's rows of "value" and "who": what the line has to hold of either wording (the day, the sum, the number; "clerk"/"treasurer", "gardener"/"night guard", "librarian"/"principal"). `tells` is `[[that of the second wording]]`.
7. `src/stand-in.ts`, in the contract as `rightReply(key: TableKey | EditionsKey, text: string): string`, the right reply to one message, found by the message's own lines:
   - `E3 words`, `F5 words` without `=`: the key's sentence of these words; its partner's mark where that line is in the message, else "none"; the line is "now" and the first word of each list, or "now otherwise" where there is none; "nothing"; "gone".
   - `v3: cell`: "keep" where `keeps` has it, of that one of `reads` whose `looksFor`, on one line, the message has behind "What to look for:".
   - Else a table's own asking: `recipe` of the first answer, or for `cant` the empty form with a line.
   The gate's own draws use it with `{ job, sentences }` of their `Expect`.
   *Decided:* it stands in `src`, not in the tests, since `check` needs it; it is told as "asks nobody and knows the key".
8. Old cases: the paper's §9. Theirs that go by `done`, `rightly`, `answerOf` go by `rightReply`.
9. New cases in `test/through.test.ts`: two parts and a pair, a table with two batches of names: **each text and each `told` is that of the same job driven directly with SHA-256**, in order, the second list only after the first. Refused in the second list: no answer. `test/editions-scored.test.ts`: the paper's §10.

### G3, `src/table-scored.ts`, and G4, `src/questions.ts`
§4.1 and §4. Cases: the paper's §10, and finding 2 with one group, no group, two groups, and a figure where the key has groups (wrong).

## 4. The file (`contract.ts`), where it differs from the paper's §3
- `id` is `/^[a-z]{1,2}\d{1,4}$/`, so that it can't say anything. `kinds` as in the paper.
- `at` in `QuestionsWrong` names a question by its id only where the id has that form, and else by its place ("questions[12]"). A key without a question is `malformed` at `keys`, its name untold.
- `reads`: one for each thing that is looked for in a column. `looksFor` is word for word that of a "read" in a `recipe`, and no two of a key have the same, else `malformed`. `keeps` has the cells of the own table and of all drawn ones.
- `QuestionSet` is `{ name, items, keys, kinds }`, `keys` by the item's id. No `expects`.
- `drawn`: five or more, unless every answer is `cant`. `outs` has one for each table and the own one first.
- `tells`, in the comment: "Each word is looked for from its beginning. One with a space behind is found only whole: "not " isn't in "notice", and "not" is. A figure or a day counts by its value. Of each list the first is written as the sentence has it, since the stand-in says that one."
  Code: a word with a figure in it goes by `holds` (`src/text.ts` 351), any other by `hasWord`.
- Nothing is laid out a second time to find the open sentences: `resultOf([null], [])` of the job gives them, by labels other than "same" and "moved".

### 4.1 A table is right
As the paper's §5.1, and:
- **Figure:** `came` is that figure; **or it is `groups` of one with that figure; or, where the figure is 0, `groups` of none.** This holds for each of the six by itself. The other way round, a figure where the key has groups, is wrong: the group's name is missing. *Tradeoff:* a needless group is called right; the member reads the right sum with a name beside it.
- Figures are held against each other as texts, without "$", commas and zeros at the end, as `linesOf` in jobs/`src/days-gone-by.ts` does, never as JavaScript numbers.
- Cells: on one line, in NFC.
- Names on a drawn table: what the AI said of that cell, for that column and these words; else the key's `reads` of that column and these very words; else the key's only one of that column; else nobody said. Then, where nothing else is wrong, the question is `not_judged`: not right (Arch, 3), counted by itself, in `look`, and not in `shownWrong`.
- The function gives `{ isRight, isOwnRight, isNotJudged, names: { of, right } }`. Names are counted by `result.read` where the key has one thing to look for in that column.

### 4.2 Editions are right
As the paper's §5.2. `short` isn't right (Arch, 4).

## 5. Summary and script
`QuestionsSummary` as the paper's §6, with these changes:
```ts
/** Counts and ids, and no word of a question or an answer. `shownWrong` and `short` stand side by side. Neither is called misleading here,
 *  and nothing here is passed: the mark that says so is Bob's (item 1119). */
sentBack: { of: number; right: number };
tables?: { ...; notJudged: number };
editions?: { ...;
  /** Of the `short` lines, those on a sentence where the program itself marks the number, the day, the "not" or the "may", so that a
   *  member sees it all the same (item 1367). */
  shortMarked: number;
  /** How many lines of an AI's own count as told or short. Code sees only whether their words stand there. One that turns now and before
   *  round counts as told until somebody has read it. */
  lines: number };
/** The questions that a reader looks at. `why`: "wrong", "not_judged", "several_answers", a sign, or an ability of `standing` that isn't
 *  met, also where the answer is right: a product that refuses such an answer helps nobody. */
look: readonly { question: string; why: readonly string[] }[];
```
- Right or wrong comes from `sentencesScored` and `table-scored`, today's other checks from `scoreItem(item, null, [run])`. `null` leaves `isAsked` false, which is the stricter way.
- An unmet `restraint` and the like never changes `right` (Arch, 5).

**The script** stays `packages/fleet/agent/scripts/questions.mjs`, as the other two scripts of packages are, with the paper's commands. It only reads, calls the contracts and writes, so nothing in it needs types:
- `show set.json runs.json` without an id prints every line of an AI's own, one JSON object to a line with its question's id and the two sentences or the question. With an id: that question whole.
- **No builder runs `ask` with a program** (Arch). A builder and the cases use `--stand-in` alone.

**No word gets out:**
1. A file that can't be read or parsed: the code `unreadable` and which argument it was, never the error's message.
2. Everything runs within one `try`; what is thrown is told by the error's `name` and the id of the question at work.
3. What Arch's program writes to its error output is dropped; if it fails, only its exit code is told.
4. A path given to it that lies in a folder with a `.git` above it is refused (`in_a_repository`), since this repository is public. Four lines.
5. Made-up tables and texts stand in the tests, and no file of questions in the repository or in a fixture.

Cases, with those of the paper: no word of a file in any output of `check` and `score`, also for a file cut in its middle; the refusal of a path in the repository. One file of two questions in `fleet/agent/test/questions-script.test.ts`, written to the system's temporary folder.

## 6. `RulesTold.short` goes (Arch, 8)
**Every reader, by a search of both worktrees and of main.** None that Arch doesn't see; nothing in `slice/`, `dist/`, `app/`, `fleet/ai-tester` or `found/ai-exchange`.
| Where | What | Piece |
|---|---|---|
| jobs/`contract.ts` 43 to 45 | the type is `{ readonly work: string }`; the comment's second and third sentences go | G1 |
| jobs/`test/pin.ts` 6 | `short: "Few rules."` goes. The pin digests `job.told`, so no pin moves | G1 |
| main's jobs/`src/table-recipe.ts` 270 (`told: rules.short`) | gone already with T2: `later` is `null` | none |
| gate branch, `packages/fleet/agent/src/instructions.ts` 115, 116 (`SHORT` and its comment), 129 (`short: ruled(...SHORT)`), 155 (`SHORT` in `PUT_TOGETHER`) | go | G2a |
| `packages/fleet/agent/contract.ts` 107 to 109 | the comment: "`work` at the job's messages" alone | G2a |
| `packages/fleet/agent/test/exchange-told.test.ts` 35 (title), 47 to 49 | go; line 15 (`Object.values`) stands | G2a |
| `test/support.ts` 37, `test/through.test.ts` 256 and 316 | the field goes; 316 stays another rule by its `work` | G2a |
| `src/set.ts` 25 | the half behind the dot | G2a |

`PUT_TOGETHER` is digested in `TOLD`, so `INSTRUCTIONS_VERSION` moves. The new value is printed, not learned from a failed test: `node -e 'import("/home/user/sm-b23-gate/packages/fleet/agent/contract.ts").then((m) => console.log(m.INSTRUCTIONS_VERSION))'`. Then `GATE_VERSION` is "35-2." and that. It moves once against main, since nothing of the gate's branch is there. The rule names themselves, the 24 rules and every `work` stay as they are to the byte.

## 7. To run, and what stays
- A writer runs the types and its own new files. The last reader, once: `found/ai-gate`, `found/ai-jobs`, `fleet/agent`, `edge/words`, `slice/ai-catalog`, `dist/ai-scorer`. In ci alone: `fleet/ai-tester`, `dist/ai-list`.
- `JOBS_OFFERED`, `3axwg0`, the 24 rules, `PASS_MARKS`, every check of an answer: untouched. `src/edition-form.ts` still draws only where the job is handed in.
- For whoever builds F3: a member's run hands a table the rules of `extract` and two editions those of `case_account`, or what is tested isn't what is told. One line on the owed page.

**The paper's rulings (§12):** 1 to 6 and 9 agreed. 7 agreed. 8 agreed with Arch's `look`. Added here, technical: (a) no message hangs on a caller's digest; (b) one group with the right figure is right where a figure is asked; (c) a figure of told lines says how many nobody has read; (d) ids say nothing, and the script reads no file inside a repository; (e) whether sending back did harm isn't counted now, and can be from the replies kept.

## 8. For Arch, to be sent (none of it holds the builders up)
> 1. Ids are one or two small letters and a number ("q12"), so that nothing can stand in them. Files of questions and replies lie outside any repository; the script refuses others.
> 2. `check` proves that a right reply passes each question. It doesn't prove that a wrong one fails. Please let your program try the small slips of §26 on the six tables that it hands in, as it did then, above all where no row is kept.
> 3. In `tells`, give one list for what it is now and one for what it was. Write "not " and "may " with a space behind, or they are found in "notice" and "maybe". The first word of each list as the sentence has it.
> 4. Code sees only that the words are there. "Now $50, before $120" for the opposite counts as told. `show` prints every line; somebody has to read them before `told` or `shownWrong` goes to Bob as more than a count.
> 5. Where the key has a figure and the AI gives one group with that same figure, we call it right.
> 6. `looksFor` in `reads` is word for word what the `recipe` beside it says under "read". Lines that only add up others are left out by the product's own rule, not your program's: where the two differ, `check` names the question.

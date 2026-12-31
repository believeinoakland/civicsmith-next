# Read blind: `paper.md` and `words.md`. What stands here governs over both
**READY TO BUILD: units 1 to 6,** with what follows. **Units 7 and 8 are joined, and changed (§6).** **Unit 9 waits for its own paper (§7).** No question for Bob. Checked against the canon, items 1307 to 1332, the trial's code and its stored messages (`j/`); nothing was run.

## 1. Departures from what was tried
Rule for the writers: the text of a first message is the one in `j/`, not the one in `words.md` where they differ. A file marked "carried" is taken over whole first (`git show origin/claude/arch38-exchange:<path>`), formatted, and only then changed where this page or the paper says so.

**Goes back to what was tried (the drawer's own, and not needed):**
1. **Two editions: the form.** All sentences of the first edition are asked, and of the second those that don't stand word for word in the first, as in `j/hard_editions-first.txt`. Nothing forces the change: the program already finds what stands in both, tells the AI so, and puts its own label in place of a wrong one (`mend`, `label_from_source`). Decision 2 falls. `kept`, `moved` and `says_it_directly` stay as in the trial. Most: 120 sentences an edition, not 300, since each is now answered. Where nothing is open and code knows every label, nobody is asked, and `resultOf` gives the program's own labels.
2. **Two editions: the words.** The stored message has "a reader learns exactly the same from both; so does an amount..." and "changed: the second says something else in its place, by a value or by a word, however small the change." The parts "since neither could be true and the other false" and "so that one could be true and the other false" were never asked, though `words.md` has them "as tried". They go. "Say for its readers what was done to each sentence. Give one label to every sentence of the first edition." comes back, and the line "The program has settled..." goes.
3. **Another account: four outcomes,** in the tried words, `for_a_member` and `for_the_evidence` too. The result gives `outcome` as it came (§4.1).
4. **Another account: marks and "passages".** The claim stands in double quotes, and it says "It rests on passages P4 and P1" and "sentences of passages P4 and P1 alone". `words.md` changed all three without a star.
5. **Rule beside record: the line of holidays** comes back where days are counted in business days: "For business days, these are the holidays: 2026-06-19, 2026-07-03." So the input has `holidays: readonly string[] | null` beside `countDays`: `null` where no business days are counted, and then without the line, as was tried too.
6. **`true` and `false`** are read as yes and no, as tried. "No job asks that" is wrong: `stands` is yes or no, and a paper's "accounts" has `also: { yes, no }`.
7. **No try repeats one before it:** kept by comparing whole messages, as tried. The state holds `sent: string[]`, the digests (`job.digest`) of the messages that went out. The reckoning from `rounds` (§1 of the paper, "Nothing twice") goes, and `asks` gives a `string` and never `null`.
8. **The line of the step.** Rule, editions and table were told the lines of `compose` ("This step writes..." and "The answer of this step is that writing..."); account and for-and-against `SORTS` with "The answer of this step is what was found, each thing with where it stands." So it stays, and the drawer's new line "The answer of this step is that sorting..." goes (§6.1).
9. `POINTING` stands after the rules for rule, account and for-and-against only. Editions and table were told nothing of it, though the editions' sentences have marks.

**Stays, since something forces it:**
- The question after the end is one of the six (nxra50, item 1329.5). `known` out (the approved rules allow no such fact; item 1316). Asking twice, trial rules and switches out.
- Numbers P1, E1, R1 by the program (a record's ids are long, and tell things). "(id C61)" in a title was the items' own. **Order:** the caller's, which is to be the record's own and not that in which the AI opened them; for a rule its pages first, then the record.
- "one text" and "at another place in the text"; "against what the claim says"; "The rule stands in...": the old words named one item's own matter. **The rest of each question isn't touched.**
- Editions, third line on a sentence that stands twice: only where there is one, and those sentences are then not in the second line, which would be untrue of them. In all other cases the message is as tried.
- Sentences cut at 1,500 characters, `|` as `¦`, one run through a text, a value nested past 32. For every text without a longer sentence the splitter gives just what the trial's gave: its own case is carried, and the lines of `j/real_norm-first.txt` are one more.
- `changedBetween` and `whatDiffers` as one step: the outcome is as tried, only the names of the repairs are fewer. `asItStands` stays.

## 2. What goes out, and the size
1. `Fault.words`, and the AI's words "in its fault" where `differ` is `null`: a figure that no source has isn't shown to a member. The code, `ways`, `other` and the quotes tell what is wrong.
2. `Counts.rounds` (§5). `CODES` with its order isn't exported: only `CodeName` and `isFlaw`.
3. **`JOBS_VERSION`, and decision 9.** Each job has its own number in its own file (`Job.version`), held by the pin of its own first message; a change of what jobs share raises those whose pin moves. The results of the other four then stay (7zhxq4: the version is that of the job's form), fewer runs begin anew, and units 4, 5 and 6 share no pin.
4. The trial's 20 cases are carried and cut to the new contract, not written anew. The tests of §7 of the paper stand, and no more than those and the cases named here.

**A unit can't be halved.** The rounds, the reading and the five jobs are some 2,700 formatted lines of tried code, all of it with a use in one of the five; `slice/answer-check` and `found/ai-gate` have figures, days and counting of their own, but the first is above a foundation, and the second is a user of these packages. Expect 1,450 for units 1 and 2, 2,900 for 3 to 6. Kept though they look like too much: holding to an answer (24z7dk), sums side by side, a table's sums (b7szx9), `short` (tried).

## 3. State
1. **The id of a message has to name its words.** With `try-1`, a late reply to an exchange that was begun anew would be read against other documents under the same numbers, and quotes would come from the wrong paper. `Message.id` is `try-<n>-<digest of told and said>`. `take` ignores every other.
2. `mark` covers `told`, `short` and the first message. The state's own `waits` tells which message to make; `next` makes it anew, the same to the letter (test: after each of first, told, narrow, afresh and later).
3. **It does hold words:** `was`, `now`, `text`, `open` and `fault`. "No word of a document" in §1 of the paper is wrong. It is held, expunged and forgotten as words, and is never logged.
4. **From another release, begun anew: agreed.** Only the exchange's calls are lost, not the looking; with §2.3 it happens only where that very job or the exchange changed. An exchange that had ended is never asked again, since its last answer and what came of it are written together (§7.2). Reading an old state by new code might join two forms, which costs more than some cents.
5. Three idle and then the question after the end: as tried. `limits` are constants.

## 4. Untrusted replies and documents
1. **"Nothing found" and "looked in" may say too much.** By the trial and the paper every paper handed in is in `looked`, also one of which the AI said nothing in six tries, and `found: false` can stand beside it. So: `{ outcome: "answered" | "not_in_record" | "for_a_member" | "for_the_evidence" | null; account: AiWords | null; quotes: Quote[]; looked: string[]; unread: string[] } & Part`. `looked` has the papers with an answer of their own that stands, and those that the claim rests on; `unread` the others. `outcome` is `not_in_record` only where `unread` is empty and at least one paper beside those of the claim was read; otherwise `null`. Where nothing else was read nobody is asked, and that is `null` too, never "nothing found". `read` takes only documents whose whole text the AI was given: one cut short isn't handed in.
2. **Two answers in one reply.** The trial takes the first whole JSON in a text. A draft and then another answer are two readings (bgsqf1). Take every whole JSON value at the top of the text that parses to an object or list of answers: one, or several alike, is read; several that differ are no answer, and every item is `left_out`. A bracket in the words before it, as "[P2]", is passed over and doesn't end the search, which today it does. One run through the text: after a bracket that never closes the search is over.
3. **Two values for one item or part under names spelled in two ways** (`"P1"` and `"p1"`): the first wins today. Where they differ: `left_out`. The same key twice to the letter can't be seen after `JSON.parse`; say so in `CLAUDE.md`.
4. **`word` of a claim** is cut out of the claim at the place found, never the reply's own spelling with marks around it. `was` and `now` likewise out of the two sentences; `differ` is `null` where any fault touches it.
5. **Invisible signs:** `inLine` turns all of `\s`, U+0085 and every other control and format sign (`\p{Cc}`, `\p{Cf}`) into a space before a text is laid out for the AI. Otherwise a document can begin a line of its own, or hide or turn words round. `Quote.text` stays the document's own.
6. Figures: `\p{Nd}` in place of `\d` in `figuresNotIn`, a digit of another script being compared as its value. Words for numbers stay `slice/answer-check`'s.
7. `sharedBy` works out each sentence's plain form once. The nesting is measured with a list, not by recursion, before anything is written out again.
8. `AiWords` is right. It covers `account`, `open`, `plainest` and `other`, and nothing else of an AI's is in a result. In no job may a result hold a reply's word outside of it: one test for each job plants a word in every field of a reply, and finds it in `AiWords` alone.

## 5. Limited papers
1. `Counts` tells how many documents there were, by the elements asked and by the many `no_check`. A count is a disclosure (m3nb22). So `Counts` is `{ made; ended; tries; codes; repairs }`, and `codes` counts flaws alone.
2. Even so a count may come from a paper that a reader may not see: it is answered only to one who may now see all that the run read, and to others isn't there, with no word that it is missing.
3. `looked`, `unread`, faults and quotes are the caller's ids. Each is told only to a reader who may see it, by the one line that a run has for that today (`withheld`, `resultWithout`), and not by how many are missing. Where one of them isn't seen, "nothing found" goes too, since it speaks of all.
4. `job_too_large` is told to the run's own member alone.

## 6. `fleet/agent` and `found/ai-gate`: one unit, landed as one, after unit 4
1. `fleet/agent` gives `exchangeTold(part, job): RulesTold`: the rules of `compose` as they stand, unchanged, for all five (for writing, no rule on searching, on addresses or on refusals is told today either, so nothing of the 24 is changed or newly left out), with the step's two lines by §1.8. `short` is `SAID.rules` with the four rules tried (`who_you_are`, `only_what_is_shown`, `material`, `their_question`). No "give its number" is put into a rule. The tables of §6 of the paper are agreed.
2. **The gate must not ask its two forms through the exchange yet by default.** Members' runs still look in the old way, and the gate opens `investigate` to them. If it tested the new way instead, an AI would be offered for a way in which it was never tried, against tfved1 and 3axwg0. So `drawSet` and `redrawSet` take `through: readonly JobName[]`; an item says by which job it is asked, or `null`; the set's name covers it. The published gate and a team's own test hand in `JOBS_OFFERED`. Civicsmith's own tests may hand in a job that isn't offered yet: that is the test for which 3axwg0 waits. An item asked so may take six replies more than its 16 (`TURNS`), or the looking would use up the tries, and `sizeOf` counts them.
3. **So `JOBS_OFFERED: readonly JobName[] = []` stands in `found/ai-jobs`,** not in `slice/run-kinds`: the gate and the assistant go by one list and open together. The test that holds it empty names the two conditions, and that no setting opens it.
4. `putRight` in two kinds, both by name: agreed, and qgtb4y7hc can go either way. But `kept_as_it_stood` is no fault of form (the program refused a change that it hadn't asked for): it is in `repairs`, and in neither half. `idle_part_dropped` and `put_in_its_place` are `form`. The gate shows both halves beside the score and lets neither change it; a mark by `form` is one line later. `form` and `source` count the versions chosen, and the replies that those came in.
5. The words of the step and the two forms change `INSTRUCTIONS_VERSION` and `GATE_VERSION`: once, since both land together. No earlier set is scored today (`OLDER_SETS_SCORED` is empty), and Bob has stopped the tests of models, so nobody loses a result.

## 7. Unit 9: what its own paper must settle
1. For each of the five: what a member asks (`AskedFor` or a work kind), and what carries the result. Two editions, and for-and-against, have no such place that the paper names. A job for which there is none isn't driven yet, and is named as owed in `docs/engineering/slices/port/owed/`; no way in is invented.
2. The reply, `take`, the new state and, at the end, what it came to are written in one transaction, under the call's own row. The order for a call is keyed by `Message.id`, so that a stop between never pays twice for one message. What happens to a call whose reply was lost is as today.
3. `account` goes through `checkAnswer` as a sentence that rests on its quotes; `open`, `plainest` and `other` through `checkJoiningWords`. What doesn't pass isn't shown, and `not_in_record` goes by the look, as `not_held` does today.
4. One function starts a job, and it alone asks `JOBS_OFFERED`. The gap in a recipe (§6 of the paper) is agreed as it stands: what can't be said in it is said, and nothing is proposed that comes out otherwise than what was shown.

## 8. The paper's own decisions and doubts
Decisions 1, 3, 4, 5, 6, 7 (with §6.4), 8, 10, 11 (with §6.1): agreed. 2 and 9: overruled. Doubts: (1) as tried. (2) out. (3) refuse beyond 300: pairing the days of one paper alone would hide the count that matters. (4) `short` stays. (5) goes without a remark where there is none, as tried in form; the test under the final rules shows it. (6) stays, by §1.1. (7) §6.5. (8) **yes:** b7szx9 has the program show the sum, so each paper has `sums: readonly { from: Quote; parts: string[]; sum: string; unit: string }[]`.

## 9. Codes and words
`job_too_large` and, of `CodeName`, the seven flaws are met by a member: a line for each in `edge/words`, in plain words, by the trial's own (`member` in `codes.ts`), without saying what the AI wrote. `not_settled` and `held` have one too. `says_it_directly`, `read_as_meant` and `no_check` are between packages.

## 10. Units
| | What | After |
|---|---|---|
| A (1 and 2) | `found/ai-exchange` whole, one writer. **Its `contract.ts` first, pushed by itself** | |
| B (3) | `found/ai-jobs`: sentences, laying out, limits, `JOBS_OFFERED`, `forAndAgainst` | A's contract; beside the rest of A. Its tests run once A's `src` is there |
| C (4), D (5), E (6) | Rule and account; editions; table. Side by side: each its own files, test and pin, and its own block at the contract's end | B |
| F (7 and 8) | `fleet/agent` and `found/ai-gate` | C |
| G (9) | `slice/assistant`, by its own paper | all |

A and B land together at the earliest: neither package has a user before. The reader of C to E holds each first message against `j/` line by line; that is the check that weighs most.

## Added after the reading, 31 December 2026, 20:49 UTC (Arch #38, by design §20 and item 1334; governs over all above for unit 4)
In "a rule beside the record" the reply takes EVERY sentence of the record, and of the rule, that the verdict rests on, not one alone, and the member sees them all. Where an exception decides, two facts are needed: that the case is one of the exception, and what was done. Read §20 of ai-exchange-design.md and item 1334 on main for the form that was tried, before the job is written.
Item 1333 (Bob): an answer whose form the program put right counts as without fault, and the count of those put right is shown beside the result (unit 8, the gate).

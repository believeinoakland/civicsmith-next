# S, part 7: what is left

Branch claude/sm-b34-content (tree /home/user/sm-b34-content), on part 5 at 8d0a1dccfc.

## For the coordinator: code in Port's packages (not touched)
1. **slice/filings, weighs.** `pointedIn` (pointing.ts:115) goes by `sayingTo` (eyes.ts:98), and approving by what it gives (approving.ts:97, `sentence_unresolved`). Until now a sentence that an AI pointed out stood in the way of every approval, the reason left out for whoever may not see it. Now it stands in nobody's way who may not see all that the run had read, and nothing tells them. That is F14 (a check that says nothing must not read as clean), but in S already. Arch's answer 7 settles it for checks, with T. Choice: say there that a sentence is pointed out to everybody who may see the text, as before (the place and for what, without why), or wait for T. I would do the first: it tells no words, only the text's own sentence and a code of a closed list. Against: it tells that an AI proposed something, which 1423 hides.
   `sayingTo` also hands neither `taken` nor `aside`: for a sentence that a member resolved already, the reason pointed out goes from whoever may not see.
2. slice/steps free-words.ts:73, slice/action-dates proposals.ts `madeTo`, slice/register-imports assisted.ts:343 (`isOwn ? held.how : null`): where the call may not see what a member's edit names, `taken` is `null`, so one taken up counts as open and goes from their list of what was set aside. Mend, one line each, as in sweeps: `{ uptake: "own_words", content: null }` in place of `null` where it was taken up.
3. slice/determinations free-words.ts:95: a comparison that was set aside by another and then drawn on hands no `taken`; the same line where `kept.taken !== null`.
Each of 2 and 3 loses only a line in the list of what was set aside; none tells anything more.

## Each caller of `proposalsTold`
| Package | |
|---|---|
| intake/interpretation | code holds; its case's reader says "gone" |
| substrate/money, norm-binding, organisations | code holds (`taken` and `aside` given, a `null` leaves list, position and act); the reader of one case each says "gone" |
| substrate/obligations | holds as it is: the act is the words themselves, so a `null` came before too; `whySeen` asks for the word, `null` or not |
| substrate/analysis-proposals | holds as it is: all of it is the AI's words |
| substrate/office-acts | **code changed**: one taken up in an edit that the call isn't told of stays, bare; two readers say "gone", the third keeps `false` and proves it |
| slice/sweeps | **code changed** alike; reader says "gone"; two lines in an old case prove it |
| slice/following, docket-inbox | code holds; the readers of their worlds say "gone" (docket-inbox's is tools/world-docket) |
| slice/citing, question-keeping, guides, wizard-scripts, understanding, counsel-packets | hold as they are, cases too: what they judge is always a word of the kind that takes the whole, so `null` came before |
| slice/plan-replies | holds as it is: its words gone, an option was no proposal to such a call before either |
| slice/case-drafts | code holds; the reader of its world says "gone" |
| slice/steps, action-dates, determinations, filings, register-imports | code: see above; the reader of each test world says "gone", one line each |
| intake/review, substrate/ties | part 5 |
| slice/contradiction, intake/withholding | part 6 |

**Worlds:** tools/world's `seesRuns` was `false` by default, so what an AI proposes there would vanish in every package that stands on it: it is "gone" now unless a case says `true`. Of the worlds without any reader (find, standing, renditions, reevaluation, world-imported and those of substrate) none has an AI propose, by a search of their cases.
**`ContentStart.work`** is asked for, so each world that starts content gives it, one line: 14 test worlds and tools/world, world-docket, world-imported. Two of them, slice/contradiction and contradiction-acts, lie in part 6's ground: one line each in test/workers/world.ts.

## Ran
slice/content `test/fenced.test.ts`, once, green. No needless run.

## To run, once, at the joint
- The suites of slice/content, sweeps, office-acts, app/plane, and of the packages whose cases or worlds changed: interpretation, money, norm-binding, organisations, following, case-drafts, steps, action-dates, determinations, filings, register-imports, citing, contradiction, contradiction-acts, find, question-reading, reevaluation, registers, renditions, review-copies, standing.
- Those that stand on tools/world and world-docket, as the tool says.

## Not proved by a case
- content: a search by words, and a walk over pieces whose place isn't known yet, go through the same `isTold`; by reading.
- A run that is told of another run's passage is noted as having read what that one had (`runReads`); by reading.

## Types
All above content, sweeps, office-acts, tools/world and world-docket: 232 tasks, 0 failed (a first run failed on sweeps alone, a name given twice in its test support). money, norm-binding, organisations, interpretation and following passed in that first run and haven't changed since.

## Callers not yet looked through
None, but by reading alone: whole suites were not run, and contradiction and withholding are part 6's.

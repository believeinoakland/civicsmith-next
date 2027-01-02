# S, part 8: what is left

Branch claude/sm-b35-five, pushed, with claude/sm-b34-content (e745573d2) merged in.

## The search: who reads a list of AI proposals before an act goes through
I went through every caller of `proposalsTold` in src/ and who uses what it gives.
| Gate | |
|---|---|
| filings `approveText`, `beforeApproving` (`sentence_unresolved`) | mended here |
| case-drafts `openDraftings` -> case-checks notices.ts `flagsOf` -> notice `flag_open` | mended here, in `tellingTo` alone; the notice follows from the list, by reading (no case of it in case-checks) |
| citing `undecidedAgainst` (against.ts:263) -> case-preparation agreeing.ts:55 (`suggestion_undecided`), owners.ts `isUndecidedFor` | **Port's, not built, and I propose no line.** See below |
| intake/withholding flags | stay hidden (Arch's answer 3) |
| content, contradiction (and -acts), bias, time, review, ties, sweeps, office-acts, gathering, interpretation, money, norm-binding, organisations, obligations, analysis-proposals; steps, action-dates, register-imports, determinations, following, docket-inbox, guides, wizard-scripts, understanding, counsel-packets, plan-replies, question-keeping | no act waits for an open proposal: each list is read to be shown, or to take up or set aside the one named |

**citing, for Arch and Port.** What an AI suggested against a claim of a case is left out for an owner who may not see all that its run had read: free-words.ts:101 (`null`), and apart from it against.ts:81 (`rests == null`). Why I leave it:
- It was so before S: name, description and claim are the proposal (`"whole"`), so `null` came then too. The contract says it (contract.ts:1091: "One that no owner may see holds nothing up, and nothing tells of it").
- Every owner is asked by their own sight and all must agree, so one owner who sees it holds the edition up, and the others are told that this agreement is awaited. It reads as clean only where NO owner sees it.
- `UNTOLD` there changes nothing (the words are of the kind that takes the whole), and a bare "something waits" could be decided by no owner who isn't told the claim: the edition could then never be signed.
- If it is to be closed, it belongs with answer 7 (T: a check made for a project's members reads by the project's sight).

## Not as read-7.md has it
Its last line on the four ("the readers go back to `false`") doesn't hold: the first case of free-words.cases.ts in steps, action-dates, register-imports and determinations tells Bo an *open* proposal without its words, which is right for "gone" and wrong for `false`. They stay `"gone"`; a second switch (`isKeptFrom`, `keptFrom`) says "kept" for the new cases. filings alone went back.

## Ran
`test/fenced.test.ts` of filings, case-drafts, steps, action-dates, register-imports, determinations: new, one case each, once each, all green. **No needless run.** Types: everything above the eight packages and content, 232 tasks, 0 failed; before that by folder, where three failed since I built seven folders at once into the same output, and passed one after the other. biome ci --changed 0 errors; 67 key lists right; `merged --dry-run` names nobody unstated (owed page b34-sight-mends.md).

## To run, once, at the joint
- Suites of filings, case-drafts, steps, action-dates, register-imports, determinations (code), contradiction-acts (contract alone), edge/words.
- case-checks and ui/case, ui/action, as the tool says (they stand on the lists).

## Merging
By `git merge-tree`: nothing of mine meets claude/br-p1-u7 or claude/br-p2-joint. The one conflict with br-p2-joint is packages/app/plane/CLAUDE.md, which this part doesn't touch.

## Left
- ui/home item.ts:123, a comment: "say of machine work that nobody has looked at it" is no longer the sentence of `no_member_acted`. The code is right. Not changed: a comment alone would bring ui/home's suite.
- Tell Port that the five are pushed (its B2 opens the same packages).

## Not proved by a case
- A resolution made before this change: by reading. `reasonKey` of a proposal is `[for, proposal]`, without the words, so it covers now as then.
- The notice `flag_open` with an empty reason: ui/case shows "No explanation is shown." (its no-explanation test has that).

## For a second reader
filings eyes.ts `sayingTo` and case-drafts free-words.ts `tellingTo`; steps free-words.ts, where `how === null` keeps an open one hidden.

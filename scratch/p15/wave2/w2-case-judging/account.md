# w2-case-judging: account

**State.** Built and committed on `claude/w2-case-judging` in /home/user/w2p-case-judging, on top of `claude/w2-case-document` (e1f9969f). Not pushed, no pull request; it lands after case-document. `pnpm check` of slice/case-judging, slice/case-document, edge/words and app/plane: 137 tasks, 0 failed. Biome is clean. The canon was already folded, and the key lists of the three packages checked (both slices, edge/words) are the canon's, so nothing waits for a fold.

**What was done**
- `slice/case-judging` has its code. Ten modules moved up from slice/case-document (checks, sentences, stated, determined, extracts, hour, withheld, records, extracted-text, case-file); git shows all ten as renames. In nine only the imports changed; stated.ts has the mend below.
- `shape.ts` and `visible.ts` are copied cut down to what is used here, `json.ts` and `outcome.ts` whole.
- Its contract is the paper word for word, each item bound (compared by diff), 62 KB. The paper is out of the folder, the family's last.
- `slice/case-document` drops the 34 items and passes nothing on. What stays was compared by script with its own paper (from git history): it differs only by the four changes that the unit before made after its blind check.
- The guard of `hour.ts` is whole: `JUDGED` is a `Record<MomentPath, boolean>` over case-document's `MomentPath`.
- `edge/words`: the codes have a file of their own, `slice-case-judging.ts`, wording unchanged; case-drafts' and case-checker's lists of codes worded elsewhere point to it; `unmet-types.ts` is divided.
- `app/plane`: slice/case-judging is in the test's list of libraries. `tool/case-checker` needed no change.
- Both `CLAUDE.md` say what each package now holds.

**Contract changes, with their users.** No signature or comment changed. "Must act" names three comments that say a moved item is slice/case-document's: `Naming` (slice/publication) and `RecordNotInCase` (tool/case-checker) of `recordsNamed`, and `SentenceContradictedHeld` (slice/filings) of `checkSentences`. The dry run raises these three, and case-facts' own to slice/case-preparation.

**Fault mended.** In `src/stated.ts`, the scale or unit that a range lends one of its figures went to every figure of the sentence written alike: "It cost $2 to 3 million, and they gave back $2." passed against "$2 million to $3 million". It now goes by the figure's place. One row in the test of figures shows it; I did not run that row on the old code. I read all ten modules and found no other fault.

**Notices taken.** On slice/case-judging: n10zrm18g, n2d2fb95g, n5dc8mptq, nd7xnfgpt, nj26dz33w, nm81tr3aq, npfy5mjbp, nx72d91rf (the split's own: the key list is generated anew, and `vkwbhb` is cited in the contract). To be closed with the pull request. Nothing more is asked by n951v8aq4 and nstn0krb7 on slice/case-document.

**Notices in the way of landing.** `canon notices --below` lists 79 in all. On packages this unit changes, besides those above: app/plane n2ajsad55 and npkpqvx27 (a team's copy, export), which I did not read. The others are on providers of app/plane and edge/words; I saw their ids and titles alone.

**Tests.** 209 before, 219 now. Mixed tests were cut in two, each half going where its promise is.
- Moved up: what asks the checks, the case file, a passage in a text, the records. Three things the document's tests asked of the checks are tests here now: a strength silent on a withheld source, a finding concluded under another bias, and the time that long cases take.
- That time was one bound over writing, reading and checking; now 15 s bounds writing and reading there, and checking here.
- Stay with the document: `grading-facts` (chainFacts), `days`, `evidence` (caseEvidence), and its halves of `covered` and `extracts`.
- New in the document, since the tests that showed it left: what `caseEvidence` holds of a calculation, of a document relied on by itself, of a receipt's day, and the claim of a leg on a finding.

**Technical decisions, with their tradeoffs**
- `test/support.ts`, the makers of a sound case, stands in both packages, about 1,150 lines each: no package may read another's tests, and `tools/world` rests on packages above these. A change to the format's shape is made in both.
- The key of these words is now `case-judging` and no more `case-document`, as was done for case-facts. Nothing else in the repository names the old one.

**For whoever lands it**
- slice/case-document's contract is 75,036 bytes, 36 over the line past which two checkers read a package.
- After case-document merges, merge origin/main once and run `pnpm check` of what both sides changed.
- `docs/engineering/slices/port/owed/w2-case-judging.md` has "Met" and "Must act".

**Questions for Bob:** none.

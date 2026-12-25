# w2-case-document: account

**State.** Built and committed on `claude/w2-case-document` in /home/user/w2p-case-document, on top of `claude/w2-case-facts` (730555bd). Not pushed, no pull request; it lands after case-facts. `pnpm check` of slice/case-document, slice/case-judging and edge/words: 133 tasks, 0 failed; biome is clean. The canon was already folded: case-document's keys are the canon's, so nothing waits for a fold.

**What was done**
- `slice/case-document`'s contract is the paper word for word, each item bound (compared by script), and the paper is out of the folder. `slice/case-judging`'s paper stays.
- What `slice/case-judging` passes on is still declared in case-document's contract, unchanged, in five blocks (134 KB in all until they move). The head has one paragraph more that says so.
- The judging code stands in ten modules under `src/`: checks, sentences, stated, determined, extracts, hour, withheld (new, cut from `facts.ts`), records, extracted-text, case-file. By script: of the document's modules they import only items the contract promises, by those names, and otherwise only shape, json, outcome and visible, which know nothing of a case. No document module imports one of them.
- On the document's side, cut from existing files: `determinations.ts` (`fellShort`, `cureStands`), `moments.ts` (`statesDay` with its own table over `MomentPath`), `json.ts` (`pastNesting`, `parseJson`).
- `edge/words`: no code or word changed. `Moments`, the unexported type behind `MomentPath`, is listed among those nobody meets.
- `case-judging`'s package is untouched: it passes on its 34 items as before.

**Contract changes, with their users**
- New, for `slice/case-judging`, used by no other package yet: `caseFormatOf`, `pastCaseLimits`, `fellShort`, `cureStands`, `MomentPath`, `CaseLists`, `listsOf`, `capturesOf`.
- `CASE_LIMITS`: its comment alone says that its nesting is `DATA_NESTING` (users: case-drafts, public-read, publication, case-checker).
- "Must act": none. The paper needed no change.

**Notices.** n951v8aq4 and nstn0krb7 (the split's own entries on case-document) ask nothing more of the code; case-facts' pull request lists them as closed by it. The flaws of item 532 were left to their job.

**Tests.** No assertion changed or removed. The tests of the checks stay here until their code moves. New: `test/facts.test.ts`, three short tests, of `listsOf` with `capturesOf`, of `cureStands`, and of `fellShort`. `cureStands` and `fellShort` are partly shown today by the checks' tests, but those leave with the next unit.

**Faults.** None found in what was moved. I read in full what was cut or re-pointed, and not all of `content.ts`, `document-shape.ts`, `stated.ts`, `sentences.ts` and `words.ts`, which are not changed or only in their imports.

**Technical decisions, with their tradeoffs**
- The judging modules import from the document's own modules and not through `contract.ts`, which would make a circle of imports. The next unit rewrites those import lines.
- They stay in `src/` and not in a folder of their own, so they are renamed once, not twice. `CLAUDE.md` lists them, since the folder doesn't show the line.
- `isDayAlone`, `isUnnamed` and `materialsOf`, one line each, stand twice (`hour.ts` and `withheld.ts` beside `moments.ts` and `facts.ts`), since the contract doesn't promise them.
- The places of `MomentPath` are listed twice, in `hour.ts` and `moments.ts`: a new field that holds an instant doesn't compile until both answer.

**For the next worker (slice/case-judging)**
- What moves, what is copied and what leaves here: "Owes" in docs/engineering/slices/port/owed/w2-case-document.md.
- `canon package-keys --check` says that `slice/case-judging`'s `CLAUDE.md` doesn't have the canon's keys. It was so before this unit, and I left it, since that package isn't this unit's: run `canon package-keys packages/slice/case-judging` there.

**Questions for Bob:** none.

# w2-case-facts: account

**State.** Built and committed on `claude/w2-case-facts` in /home/user/w2p-case-facts, with origin/main merged in on 25 December (UTC). Not pushed, no pull request. `tsc -b` of the whole repository is clean; `pnpm check` of the five packages changed: 138 tasks, 0 failed; biome is clean. The canon was folded for the split while this was worked on, so both `CLAUDE.md`s have their divided keys (case-facts 5, case-document 11). Nothing waits for a fold.

**What was done**
- `slice/case-facts` has its code. Moved as files: `calculation-shape.ts`, `calculations.ts`, `digests.ts`, and the test of calculations. Cut out of larger files: `rowQuoted` (`src/extracts.ts`); `dayOf`, `isFindingKey`, `officeTexts`, `lackingVouchers` (`src/facts.ts`). `shape.ts`, `outcome.ts` and `json.ts` are copies of what knows nothing of a case.
- Its contract is the paper word for word, each item bound (compared by script): 74,983 bytes, 17 under the 75,000 of one checker. The paper is out of the folder.
- `slice/case-document` depends on it, dropped its 92 items (131 KB now) and passes none on. `CASE_LIMITS.nesting` is `DATA_NESTING`. `lensFingerprint` is in `src/lens.ts`.
- A8: `RegisterFile.origin.address` may be `null`. The page says "The file was read from an address since removed from the team's record, at …" (key `register.address_removed`). A throwaway run gave the same faults from `checkCaseDocument` with the address as without it. No other signed byte changes.
- `slice/publication` takes `Travels` from case-facts. `app/plane` lists it as a library. `edge/words` has `codes/slice-case-facts.ts`: the vocabulary `case-facts` and three beside it, which were `case-document…`. No package outside `edge/words` named those keys.

**Contract changes, with their users**
- case-facts: `RegisterFile` as above; new `isFindingKey`, `officeTexts`, `ByDay`, `lackingVouchers`, `rowQuoted`, `DATA_NESTING`, `isFigure`, `AnyCalculation`, `calculationMalformedAt`, used by case-document alone.
- case-document: the 92 items removed (only case-facts and publication took them from it); `FixedWordKey` has one key more; its head has one sentence more.
- publication: the comment of `EntryCapture` names case-facts as the holder of `sealedFingerprint` and `Material`.
- "Must act" (docs/engineering/slices/port/owed/w2-case-facts.md) raises three notices, by `canon merged --dry-run`: `tool/case-checker` (its specification says the address may be null), `slice/case-preparation` (states and judges it so), `slice/content` (three comments name the old package).

**Notices.** None is open on case-facts, case-document or edge/words, so none was taken. The three flaws on `slice/publication` (nsge677kq, n66wnxbqy, n8a83rg7f) are of the nine of item 532 and stay with their job; this unit touches none of them, but `canon notices --below` will list them.

**A fault mended on the way.** In `edge/words` one word served two codes: `left_out` of an unnamed source's earlier timestamp read "What it leaves out", which is a section's heading. It now reads "There is an earlier one, left out because it would tell the hour." The heading keeps its words. This is the one wording that isn't as it was.

**Tests.** The paths of a malformed calculation, the picture's digest and the seal's making moved with their code, no assertion weakened. The recomputing tests read a calculation as data judged by `calculationMalformedAt`, where they read a whole case. New: one short test each for `isFigure`, `isFindingKey`, `officeTexts`, `lackingVouchers` and `rowQuoted`, since case-document's tests no longer run when their code changes; and a few lines on the removed address.

**Technical decisions, with their tradeoffs**
- The four small readings share `src/facts.ts`. One file each reads more plainly, but the contract's bindings then passed 75,000 bytes.
- The makers of calculations for tests stand in both packages (about 200 lines twice), since a test can't take another package's fixtures.
- The comment of `CASE_LIMITS` stays as it was until case-document's own unit, as its paper has it: until then only the code says where the number comes from.
- tool/case-checker's specification isn't changed here, though w2-case-contracts.md asks for it in this pull request: the task doesn't name that package. Until its notice is taken it says nothing of a null address, which nobody can state yet (`slice/registers`' `FileOrigin.address`, nz270fskv).

**Questions for Bob:** none. The page's words for a removed address are the paper's proposal; they are open until the first case is signed.

# six-success-records: the last pieces before it lands (26 December 2026)

Branch claude/six-success-records, /home/user/six-success-records, at abc1a219c, committed and not pushed. All four steps are done. left.md has what the lander does, pr.md the description, account-before-w13.md the account of the writers before.

**Done**
1. Merged: claude/sm-22-b (7dba5165a, a fast-forward), claude/w13-case-checks (37101bb12), then origin/main (400f99df0). One conflict, in tools/world-stances/src/reevaluating.ts: the starters stand apart as w13 has them, with `keepingImportsOf` of sm-22-b beside.
2. From claude/w14-litigation-holds: `sees` of src/for-cases.ts, and the line of app/plane that fills `registerDeterminations`. It had no test cases of its own for them. Its `movedAfter: () => null` stayed out: `nscep1k0p` is met. Not taken as it stood: `sees` for `null`, which 3 replaces, and a cure found in another project, which it answered no though a case states it.
   That branch still conflicts with this one in five files; left.md says how each is settled.
3. `nhycx3q0h`, by its way (a): `restsOn` of the slot, in the new src/rests.ts; `mayShowCited` judges it as any other cite.
4. Slots: `registerDeterminations` is filled. `registerOwnActs` and `registerRemovedUnderHold` wait: slice/action-keeping and slice/litigation-holds have no code on main.
5. Beyond the four: `SlotMoved.expunged`, which claude/w13-case-checks asks of this package. Without it the merge doesn't compile.

**Checks,** all after the last code change and with main in: `pnpm check` passed for slice/success-records, slice/case-checks, edge/words and app/plane, one after the other. slice/determinations and slice/reevaluation, whose tests' world changed, were type-checked alone; ci runs their tests. Biome ended by itself, clean. Key lists are right. `canon merged --dry-run` raises no notice.

**What no test shows:** both packages together. The case asked for is in two halves: here, what a determination and each kind of outcome rests on; in slice/case-checks (test/workers/after.cases.ts), over a stand-in slot, that a sentence is shown while that may go outside, and covered on a limited document, on one from an unnamed source, and where it can't be told. The tests' world of slice/case-checks can't start this package: it lies beneath it.
**No separate session has read** the new code of 2, 3 and 5.

**Contract changes**
- slice/case-checks `DeterminationsForCases`: `sees` takes a call alone, `restsOn` is new. Its one user is this package, brought into step. By hand on branches: the slot in the tests' world of slice/case-preparation. contract.ts grew by 390 bytes, to 94,684; it was 94,294 on claude/w13-case-checks and not some 91,000 as the task has it.
- slice/case-checks `registerDeterminations`, `tellOutcomes`, comments alone: they name slice/success-records as what fills the slot.

**Notices:** met, to close with the pull request's number: nhycx3q0h. The rest as pr.md says.

**Technical decisions, each with its tradeoff** (in the unit's page and pr.md too)
- What puts a norm in force for the office counts among what a determination rests on. Where the record's answer was made under an id of the office since corrected, that can't be told, and the sentence is covered. *Tradeoff:* until somebody records the adoption for the office as it is now.
- The size of a harm and whom it reached don't count for an outcome, since no case says them. *Tradeoff:* a sentence of a draft that says them of its own is judged by its other cites.
- A copy's evidence stands where a determination rests on a document that the case itself states with its source withheld; a sentence that cites it is covered. *Tradeoff:* two answers for one document, by what is asked. Without it one unnamed source's letter leaves a copy with no evidence.
- An outcome whose words were expunged is shown to nobody outside. A determination whose cause was expunged still is. *Tradeoff:* a draft's sentence that repeats the cause in its own words has to be expunged in the draft.
- A position of `movedAfter` keeps the ids of the determinations a case was given, so that words expunged of one since superseded are told. *Tradeoff:* any words of a determination count, those of its harm too, so a void case's text may be held back where it needn't be.

**For Bob:** no question. **Canon:** nothing to fold.

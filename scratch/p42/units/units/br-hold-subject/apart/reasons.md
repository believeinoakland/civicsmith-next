# Reasons (not for the blind reader)

## Why kernel/store
- `slice/litigation-holds` alone can't do it: it answers yes, no or can't tell, and never sees rows. `kernel/record` sees only bundles. `kernel/work` sees only proposals. `kernel/ops`' door sees results, not rows. Only the store has the asking, the ground and the rows in one turn.
- Every asker already has a tested path for "no hold": the reader of joint 40 found that with no hold all goes at once, in all five packages read (`br-joint-40/reading-5.md`). Telling them "none" makes the answer under a hold the same as without one by construction, not by comparison. That is the strongest guard against leaks: joint 40 needed five readings to find differences between the two.
- **Turned down: a fourth value in `HoldCheck` or `HoldFound`.** It changes a type that some 50 packages use, so their suites would all be due.
- **Turned down: `null` as "lock".** 40 packages have cases that expect `hold_unknown` for `null`.
- **Turned down: catching the refusal at the door** and answering "done": then nothing has been done.
- **Turned down: capturing plain DELETE and UPDATE statements in the store.** It doesn't know their ground, and unlawful material must never be locked.

## Why "covered" still refuses at all
The canon keeps it ("refused until the hold is released"), and a project in a dispute needs its papers in sight. It tells nothing, as whoever meets it can open the hold.

## Why a covering hold that isn't seen locks
Two rules of Bob's meet: what is covered is refused; nobody may learn of what they can't see (`yw3b6b`, `8vc2p7`). His answer on 1349 has the form for it: out of sight, a locked copy, one sentence. The contract admits today that `hold_in_place` gives such a hold away ("but where it is the reason"). Cost: the held project loses sight of a document that others also saw. With no hold it could lose it the same way. The placer is told. The other way, refusing with a sentence that says nothing, was turned down: any refusal of a kind that never happens without a hold tells of one.

A discoverable project isn't enough for "everybody sees the hold": non-participants may learn of the project and not see its thinking (`projectFence`, `kernel/authority/contract.ts:313`). Hence "limited to the project" for documents.

## Why no machine judges what bears on the sentence
A wrong "no" destroys evidence, a wrong "yes" tells of a hold or keeps for nothing. An AI would have to read private notes. Locking what others see makes the judgment needless there, and `5qbxm3` says "until no hold stands", not "until that hold ends".

## Why the answer "it bears" is an op of its own
A field on the call would change `CallContext` of `kernel/ops`, which nearly every package uses. Ten minutes and no use-up: the asking of a hold may write nothing, so it can't cross the word off. An answer left standing can only keep more.

## Why a locked copy isn't encrypted
The key would lie in the same storage, or with a member who could then be made to open it. Saying plainly that the host's account can read it is honest; a lock that is none would not be.

## Why copies of the team don't carry them
An administrator who reads a copy would learn words that a member removed as confidential, and that a hold stands. Locked parts under passphrases (`leaves_locked`) need a member who may read them; here there is none.

## Why the feed `removedWhileHeld`
Packages told "none" no longer report an unlawful removal under a hold. The duty to tell the placers stays. One feed in the store does it for all, one line an act, since the store knows which asking an act belongs to.

## Why one landing
Between a landing of the packages and one of the holds, nine packages would refuse more than today. No team is hurt by it, but two landings would run no fewer suites.

## Counts, how made
- Askers: `git grep "askHold("` in `packages/**/src` outside tests: about 110 lines in some 50 packages.
- Cases with `hold_in_place` or `hold_unknown`: 68 packages. They stand, as they register `registerHoldCheck` alone.
- Line estimates are by eye from the files' sizes, not counted.
- The nine of trap 1 were found by reading each call that gives `{ form: "whole" }`. Not read to the end: `slice/plans`, `slice/standing-acts`, `slice/question-keeping`, `slice/understanding` (`removal.ts:280, 466`: what follows an expunging, which has been judged before). If one belongs to the nine, it costs one suite more, and until then trap 2 holds.

## Not verified
- Whether `intake/withholding` can say without a caller to which projects one document is limited. `limitedHeld` and `heldToShare` were seen, and neither is that; the package of holds depends on it already. If a small item is needed, its suite is the 25th.
- That `intake/sources` can tell from its rows that nobody else was ever let see a record. If not, it counts as shared, and that package needs only `keepLocked`.
- That every package that asks can be told "none" on the other three grounds without losing anything but its feed line.
- The "tombstone" lines on a document's page were found by the words' keys and not opened on the screen.

# Second edition: each finding judged

1. **Taken, the mechanism changed.** Standing triggers on every table would be made at each start (hundreds of tables, two each; `bind.ts` says itself what schema reads cost there), would have to be remade with each column added, and would weigh on every ordinary update. Made only within a commit that locks, they cost nothing otherwise. The gap that a trigger leaves (`INSERT OR REPLACE`) was looked for: some 45 statements; two write words in the course of a removal (`import-lens/src/expunge.ts:150`, `import-keeping/src/saying.ts:131`).
2. **Taken, by another way.** The question hangs on the refusal and not on a mark at the op, so no op is declared anew and `kernel/ops` stays as it is.
3. **Taken but for "used up by its removal".** An asking may write nothing (`holds.ts:43` asks again if something was written), and `slice/assistant` removes in several commits (`expunging.ts:91, 204, 259, 307`): a used-up answer would refuse the second. Bound to the thing's id it can't serve another.
4. **Taken.** Digests are gathered from the copied values, so that no package has to name them. What is limited: words elsewhere that repeat unlawful material can't be found; the answer says so.
5. **Taken**, the wide way. It makes the judge smaller.
6. **Taken**, in the store.
7. **Taken**: a word of its own in the column, read out as "none"; else packages whose feeds read tombstones would report each removal as "unknown".
8. **Taken**: `ui/feed` joins; `ownMatterReader` settles private matters for all packages. `slice/register-imports`: no act removes a member's search there (its `askHold` at `words.ts:51` is on what was said of a register), so nothing is due.
9. **Taken**, with a firing that comes anyway in place of a call from `releaseLocked`, which knows no package.
10. **Taken** for a copy put back. As a copy is *taken*, the package of holds isn't told; the constant words in the copy and on the hold's screen stand for it, and Bob's answer decides the rest.
11. **Taken.** No tool was found that enforces 100,000; the bound is kept as the reader names it.
12. **Taken**, with `kernel/passages` and `ui/feed` in the first landing.
13. **Taken.** 14. **Taken** (`delete_step`). 15. Nothing due.

Not verified: that production storage lets a trigger be made and dropped within a transaction. Migrations (`bind.ts:313`) and views (`statements.ts`, `execute`) are made there now. If it doesn't, the triggers stand from the first removal under a hold on, with a condition, and are dropped by `releaseLocked`.

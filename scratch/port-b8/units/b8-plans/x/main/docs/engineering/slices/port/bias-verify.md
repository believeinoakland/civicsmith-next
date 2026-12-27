# `slice/bias`: findings of the blind check

Judged against the canon entries the package implements and cites, `contract.ts`, the contracts of its dependencies and the four standards groups. The package's own tests were not run. Probes ran in workerd over the package's own test world, outside the repository. `P` and `Q` name the probes.

## Defects

### V1, defect: a fallen statement that comes into force by a promotion or by an override's end is never told of

- Where: `src/evidence.ts:153` (`activateMeasures`, `!before.has(words)`), `src/evidence.ts:158` (`tellFallen`, called only by `adoptRun`), read at `src/evidence.ts:348` (`evidenceFallen`).
- What: a new place in the feed is written when a measure falls, when words become active that were not, and when a set is adopted. Two other ways a statement already fallen comes into force write none, so a reader past the old place is never told:
  - a revision that a level pinned while it was offered is moved to `adopted`, and carries a statement active in the words before it;
  - a project's set that overrode the statement is withdrawn (probed), or revised or retired (from the code).
- Evidence: P1. Oversight pins offered revision 2; the statement falls; a reader reads on past it; revision 2 is adopted. `statementInForce` answers `true`; `evidenceFallen` from the reader's position answers nothing; from `null` it answers the statement. P1b does the same by withdrawing the overriding set: 0 from the position, 1 from `null`.
- Breaks: `evidenceFallen`'s promise ("whose measure fell after it, or that came into force fallen"); canon:ews8td.
- Mind canon:67za9c in the fix: a new place told at every level (`*`) would tell others that a project they do not see pinned the revision.

### V2, defect: a proposal within the op's own limits throws

- Where: `src/policy.ts:142` (500 bars of 10,000 characters each pass), `src/policy.ts:200` (one row holds them all).
- What: a proposal of 500 bars at the length allowed is accepted by `proposedOf` and then passes what one row holds, so the statement is refused by the store and the op throws.
- Evidence: P4: `bias: a statement was refused (statement_refused )`. 300 bars of 5,000 characters are held. The acceptance keeps its content in the same row (`src/policy.ts:324`), so it needs its share of the same limit.
- Breaks: canon:19f91f (an expected refusal is a code, and an exception a defect); `proposeStatements`' listed codes.

### V3, defect: text holding half of a surrogate pair is kept as other text than the act answered

- Where: `src/powers.ts:12` (`reasonOf`), `src/content.ts:81` (`kept`), `src/content.ts:163` (the title); the same for a policy's source and a proposal's texts.
- What: such text is accepted. In a text column it is held as replacement characters, while the act's answer gives what was sent; in a statement, held as JSON, it stays as sent. `kernel/work`, `kernel/authority` and `kernel/instance` each refuse it.
- Evidence: Q1. An adoption's reason of `61 d800 62` is answered so and read in the lens as `61 fffd fffd fffd 62`; a title likewise.
- Breaks: canon:8fjfcz (the adopter's reason in their words); `Adoption.reason` ("as held").

### V4, defect: a reason, title or justification that shows nothing passes as given

- Where: `src/powers.ts:12`, `src/content.ts:81`, `src/content.ts:163`.
- What: only white space is taken for blank. A single zero-width space is taken as an adoption's reason, a move's reason, a title and a justification. The setting-aside act of this same package refuses it, through `parseSettingAside`.
- Evidence: P2 (`zwtitle`, `zwjust`), P3 (`zw`), Q1 (the adoption).
- Breaks: canon:8fjfcz ("a missing or blank reason is refused"); canon:1rexzr (a justification is required).

### V5, defect: a statement a member adds of their own is recorded as the machine's draft

- Where: `src/policy.ts:270` (`contentOf`).
- What: when machine work is taken up edited, every statement carries the proposal's mark, one that never came from it included. One proposed and two taken up gives two marks. The comment above the function states it as intended; the contract does not.
- Evidence: P8: "Something the member alone wrote." is held with `{ proposal, edited: true }`.
- Breaks: `acceptStatements` ("each text that came from it carries its mark"); canon:711200, whose line in a published case is computed from these marks. A statement carries nothing that says which one it was, so where the two cannot be told apart by the arguments, it needs a decision in the contract; at the least, statements beyond the number proposed cannot have come from it.

### V6, defect: a statement brought back loses its machine's mark, and its read content is refused

- Where: `src/judge.ts:168` and `src/judge.ts:215` (`baseById` holds the starting revision alone).
- What: a statement dropped in one revision may come back under its id in a later one. Its mark is then looked for only in the revision started from, where it is not: given back as read, the set is refused `content_malformed`; given with no mark, the same words are held as nobody's draft.
- Evidence: P8: `back` is `set_refused`; `back2` is written and the mark reads `null`.
- Breaks: `MachineDraft` ("once a text carries one, a revision keeps it ... until the text is emptied or a newer draft takes its place"); `SetContentGiven` ("a read's content may be given back as it was answered"); canon:711200.

### V7, defect: a debt whose lens has come back is settled as a member's judgment of a difference that is none

- Where: `src/debts.ts:430` and `:434`, `resolveRun` (the mark is compared with `args.now` and never with the work's own).
- What: between the lens moving back and the next pass, a member's resolve is taken. The settlement appended says `resolved`, by them, with `then` and `now` the same lens; the pass then records no `lens_returned`.
- Evidence: P7: one settlement, `resolved`, whose two fingerprints are equal.
- Breaks: canon:tqsw90 (the lens moving back is "recorded as such, with no actor and no reason, because nobody did it"); `resolveBiasDebt` ("while the work's lens and the one in force differ as they do now").

### V8, defect: `checkBiasSet` answers one passage's fault and leaves out the others

- Where: `src/judge.ts:269` (`inOrder` keeps one finding for each code at each statement).
- What: of several passages of one statement refused by the same code, the first alone is told, and the detail (`outside`, `heldFor`) of the rest is dropped. A finding does not say which passage it is of, so the member mends one, unnamed, and is refused again.
- Evidence: P5: two unknown documents give one `citation_unknown`; two pages outside give one `citation_outside`.
- Breaks: `checkBiasSet` ("every finding for which a write of it would be refused"); canon:5fyehr (refused by name, with the figure). Naming the passage in the finding would be a contract change.

## Gaps

### V9, gap: a check announces a new subject the lens will not list

- Where: `src/judge.ts:316`.
- What: `subject_new` is told of a nullification, and of a statement whose override of a locked one will be a violation. Neither is ever in force, so `newSubjects` lists neither.
- Evidence: P6: the check answers `subject_new` for the nullification; once in force, `newSubjects` is empty.
- Breaks: `SetNotice` ("what a set would disclose once in force"). Either the notice or `LensDisclosures` should give way; canon:8cnb7e may favor telling of it in both.

### V10, gap: a pass reads all that waits, and a list reads every debt, at each call

- Where: `src/debts.ts:544` (`pass` reads `WAITING` with no limit), `:51`, `:239` and `:261` ( `READ_BATCH` 500 against `COMPARE_BATCH` 100; `debtsRun` and `debtsRaised`, which read every matching row whatever the limit).
- What: each firing adds up to 400 more waiting pieces than it compares and reads them all again. Reads grow with the square of the work: about 0.004 times its number squared, so some 10 million rows for 50,000 pieces after one change of lens. A page of one debt reads every open debt and its stamp into memory.
- Evidence: from the code, not measured as rows; Q3 took 60 firings for 6,000 pieces, as the batches give.
- Breaks: canon:56px7a (load causes no error); canon:aqe6nw (what a consumer costs a team).

### V11, gap: promises and refusals no test shows

Each was probed where said, and held.

- Debt while the lens now in force cannot be computed (`test/workers/debts.cases.ts:137` covers only the stamp): an open debt reads `undetermined`, the pass settles nothing, and `resolveBiasDebt` refuses `lens_unreadable`. Q2. canon:d3m8t0.
- An administrator the debt does not go to settles it. The comment at `test/workers/debts.cases.ts:224` says so, and no call does it: Ada owns the project of the one debt she could have settled, and settles none. Q4. canon:7e02jj.
- A pass stopped partway. `test/workers/debts.cases.ts:386` cites canon:18rb1g and shows only a pass spread over several firings that each end; nothing is stopped between two writes. Not probed. canon:5mwm51.
- `checkBiasSet` answers `notices: null` while the team's lens cannot be computed. Q2.
- A set whose words are no longer held can still be retired (`EMPTIED`, `src/sets.ts`). Q2.
- `not_a_member` of `reviseBiasSet` and `moveBiasSet`, and `project_absent` of `withdrawBiasAdoption`. Not probed.

## Looked for and not found

- A read that tells of a project, set, debt or adoption out of sight, by an answer, a count, an order, a position or a refusal.
- A machine that adopts, resolves, keeps, writes or decides a proposal.
- A lens that differs in what `LensFingerprint` covers under one fingerprint.
- A hunch treated as bias.
- State kept between requests, a promise not awaited, or a clock or randomness drawn directly.
- An old id, an old comment or open work in the source; a citation whose title is not the entry's own.

# `slice/bias`: blind verification of the contract

22 December 2026, at `2b28408`. Judged against the canon, the contracts below it and the standards. There is no `src/` and no test file yet, so nothing here is about code or test coverage. `contract.ts` means `packages/slice/bias/contract.ts`. No package test was run. One type probe was compiled (exit 0): it shows the refusal unions and fields cited in V3, V6 and V8. Citation titles were not re-checked (`canon stale --local` needs an install in `tools/canon`).

## Defects

**V1. A project's set is promised hidden, but nothing hides its bundle.** `contract.ts:64`, `:109`, `:345`; notes D1.
A set is a bundle in the team-wide meaning scope. `kernel/record` says such a bundle is "seen by every caller unless a bundle's sight was restricted to named projects at its creation" (`onProject`, `Creation.restrictedTo`). The contract states only a focus reader, which "applies no sight" (`focusOf`), and D1 says bias applies sight itself. Then `readBundle`, `heldAndVisible`, the change feed and `dependentsOf` (from a cited document) show a hidden project's set to any caller. State that a project's set is created restricted to that project.
Breaks: `ckmj2n`, `67za9c`, and the contract's own header.

**V2. A measure's standing tells of a hidden project's adoption.** `contract.ts:1182`, `:1198`, `:1226`.
Measures are computed only for statements in force. A team-made set adopted by hidden project P alone is visible to all, so `statementEvidence` changes from `null` to a standing, and `evidenceFallen` lists it as "in force", for members who see no adoption at all. `biasSetHistory` hides that same adoption. Answer a standing only where the statement is in force at a level the caller sees.
Breaks: `67za9c`; the package's own rule in `CLAUDE.md` that nothing tells of what the caller may not see.

**V3. `keepStatement` checks no position and cannot record what the member saw.** `contract.ts:1212`, `:1166`.
(a) Its refusals hold no `PositionCode`, so an administrator or founder who sees a discoverable project, holds contribute and never joined can keep that project's statement. (b) `Kept.standing` promises "the standing they saw", but the op takes only set, statement and reason. If `bias-measures` recomputes between the read and the act, a worse standing is recorded as seen and silences the notice. The act needs the standing read, and a stale refusal.
Breaks: `9vkpjy`, `wvx380`; `ews8td`; the promise on `Kept`.

**V4. Two promises about a pinned proposal contradict each other.** `contract.ts:384-393` against `:545-548`.
`adoptBiasSet`: adopting a proposal "never follows what the proposal becomes". `reviseBiasSet`: on promotion "every adoption of the set" is pinned to the new revision. Pin offered revision 3; revision 4 replaces the offer and is adopted: the adopter's lens becomes words they never read. No implementation can keep both. `hqe124` and `mdb39q` pull apart in the same way, and the notes do not raise it.
Breaks: `mdb39q`, `w9sxtm` (or `hqe124`, if read the other way).

**V5. An override of one statement hides a collision with another.** `contract.ts:667-677`, `:649-657`.
An interaction is listed only for a project statement "that names no override". A project statement that names a harmless team statement T1, or one not in force (`idle`, whose text still enters the lens), and stands on the subject of locked T2 is listed nowhere against T2, not even when it licenses what T2 blocks. That is the masking attack with a decoy name. List every team statement on the subject other than the one named.
Breaks: `er92en` ("nothing on a shared subject is quiet"), `53hnbc`, `2gqcr9`.

**V6. Machine-drafted parts of a set leave no mark.** `contract.ts:1343`, `:1283`, `:224`, `:182`.
`acceptStatements` keeps the uptake, but no read answers it: neither `BiasSet`, `SetContent`, `Statement` nor `Revision` carries it. `Statement.drafted` cannot stand in, since a `DraftMark` names a `DraftId` and a proposal has a `WorkProposalId`. `doesNotEnforce` and `opening` have no mark at all, though the assistant may propose the first and it is printed in the manifest. A case would then print machine-drafted statements with no line saying so.
Breaks: `711200`, `b386fv`; `kernel/work`'s promise on `DraftMark`.

**V7. A run that finishes behind the pass's position is never compared.** `contract.ts:866-880`, `:98-99`, `:1068-1071`.
`WorkProductSource.page` keeps an item where it is, unfinished ones included. Once the pass has gone by an unfinished run, nothing says it finished: no newer product appears, and no lens input changes, so `bias-debt` is not due. Yet `remakeFinished` promises "one never told is settled by `bias-debt`'s next pass all the same". It also is not said whether an unfinished product carries debt. The source needs an order by finishing, or a feed of finished products.
Breaks: `6vd4ys`, `t6kyg6`, `tqsw90`; notes D7.

**V8. An undetermined comparison reads as no debt.** `contract.ts:969`, `:1016`.
Where a work's stamp is `null`, or a lens cannot be computed, `debtOf` answers `null`, the same as for work compared and found clean. The same `null` is answered from a lens change until the pass runs, so a case prepared in that time discloses nothing. `resolveBiasDebt` has no refusal for a debt whose lens cannot now be computed, though nothing may then be settled. A caller who sees the work should be told "undetermined" or "not yet compared".
Breaks: `d3m8t0` ("an unknown comparison must not pass for a known one"), `gsevcv`, `5tpk7x`.

**V9. `stampLens` can write a false lens into the record.** `contract.ts:842`, `:816`.
For a project the call may not see it answers the team's lens, with `project` set to that project and `inForce: true`. A run over a question sees no project (`kernel/ops`, `kernel/authority`), so work stamped under such a context permanently cites a lens it was not made under, and false debt follows. That answer is right for a read, not for evidence about to be stored. Answer `inForce: null`, or refuse, in the same way for an unseen project and none.
Breaks: `9b0gb8`, `mfjdra`, `d3m8t0`.

**V10. A settlement can name a run the viewer may not see.** `contract.ts:930`, `:948`.
`Settlement` of kind `rerun` answers the remaking work's id and stamp to whoever sees the old work. Nothing asks `sees` about the remaking work, only about the debt's own. The canon treats a run as something a member may not see.
Breaks: `bws1me`, `p45szj`.

## Gaps

**V11. A debt may be addressed to someone who cannot see the work.** `contract.ts:942-957`, `:1011`.
`to` is the work's member and the owners "as they stand now". A member who left the project, or was deactivated, stays in `to`. For work outside a project that person may be the only addressee, so only an administrator can settle it, though it is really unassigned.
Source: `e25vqf` ("each of whom can already see the work"), `0rc6yv` ("never to a phantom").

**V12. An offered revision cannot be withdrawn, and the notes do not list it.** `contract.ts:404-417`, `:384-393`.
An adopted set's offered revision "moves only to `adopted`"; it can only be replaced by another offer. `8ja166` lets a proposed set go to draft or retired. Also unstated: the state a replaced offer then reads as (needed by `Revision.standsAt` and `PinNotInForce.standsAt`), and whether `from` means the standing or the offered revision, so one member's offer can silently replace another's.
Source: `8ja166`; `RULES.md` 4; `343836`.

**V13. Writing gives no warning of a collision or a new subject.** `contract.ts:316`; notes.
A project statement on a team statement's subject "must carry a justification that addresses the team statement". `checkBiasSet` says nothing of collisions, overrides or unregistered subjects; they appear only once the set is in force. The notes say nothing the canon calls for is left out.
Source: `b8x4gp`, `8cnb7e`.

**V14. Other entries are uncovered or open, and the notes do not say so.** `docs/engineering/slices/contracts/bias.md` ("Nothing the canon calls for is left out").
`mqr6sw`: observations attach only to a statement with a measure; one without is `evidence_unknown`. `xh58fq`, the mirror test: only verdicts and thresholds are judged. `9anazd` (open: one mechanism for debt and dated expectations): the contract builds a separate one unremarked.
Source: `mqr6sw`, `xh58fq`, `9anazd`; `RULES.md` 1.

**V15. `reviseBiasSet` makes a binding move with no reason.** `contract.ts:384-403` against `:417`.
A revision may stand at any state the set may move to, so a set can be adopted or retired through it without the reason `moveBiasSet` requires, and its history shows only "revised".
Source: the contract's own promise on `moveBiasSet`; notes, refusal 12.

**V16. A proposal taken up as it came has no refusal of its own.** `contract.ts:1296-1298`, `:1343`, `:299`.
The contract says it is refused, but not with what. `SetRefused` promises that `checkBiasSet` over the same content says why, and there is no such content to check.
Source: `19f91f`, `xh1y8s`.

**V17. An owner cannot tell bias that work was recorded.** `contract.ts:893`, `:98-100`.
New work is work for `bias-debt`, but only `remakeFinished` exists, for remakes. An idle copy's alarm is not armed; the work waits for some later request or firing.
Source: `9pt351`.

**V18. A numbered feed position tells of unseen debts.** `contract.ts:1079`, `:1087`, `:1219`, `:1226`.
Both positions are plain numbers promised to tell nothing of what the call may not see. One drawn from a common sequence shows gaps, the reason notes D2 gives for opaque set ids. The promise needs an opaque position. A debt that becomes visible after the reader has passed it is also never answered.
Source: `bws1me`; the promise on `debtsRaised`.

**V19. Settlements past the newest 50 cannot be read.** `contract.ts:945`, `:957`.
No op pages them, and the limit is not in the notes. Also unlisted there: only a statement whose measure has fallen may be kept (`nothing_fallen`).
Source: `hwvywx` ("stays readable"); `RULES.md` 4.

**V20. An override of a team-made set adopted only by the project has no stated outcome.** `contract.ts:649-665`.
The outcomes speak of a "team statement". Where the set named was made for the team but is in force only at the project's level, neither `applied` nor `idle` fits as defined, so two implementations could give two fingerprints.
Source: `wggwty`, `t1rtdf`.

**V21. The fingerprint covers more than the canon says.** `contract.ts:602-611`.
It adds `effect`, which `sxfc7j` does not list. T1 raises it, but the contract already departs from a settled entry. The fold should land before the contract merges.
Source: `sxfc7j`.

## Standards

**V22. `subject_not_registered` is returned for malformed text and never for an unregistered subject.** `contract.ts:267-268`.
A well-formed id the registry does not hold is accepted. Whoever binds words to the code will word it wrongly. Name it for what it judges, such as `subject_malformed`.
Source: `19f91f`.

**V23. Two member-only looks declare different refusals.** `contract.ts:316`, `:512`, `:89-92`.
`startBias` says `checkBiasSet` and `biasOpeningText` both admit a member's session alone; only the second lists `NotAMember`. `checkBiasSet` also claims to answer "everything" the writes would refuse, though a missing capability, an illegal move and a stale revision are not findings.
Source: `xh1y8s`.

**V24. Two governing entries are not cited, and one is cited twice.** `contract.ts:557`, `:182`, `:657`, `:946`.
`adoptBiasSet` rests on `wvx380` (an owner adopts for a project), and overrides on `yekv4e`; neither is cited. `vdjs5z`, implemented by the whole package and listed in `CLAUDE.md`, is cited again on `BiasDebt`.
Source: `jjnbmj`, `s6cae3`.

## Looked for and not found

A machine that adopts, resolves or writes; a hunch treated as bias; a lens that refuses work outside the package; module state, or a clock or randomness not passed in; old ids, `TODO` or foreign SQL; an exported item without a doc comment.

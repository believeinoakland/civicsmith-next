# Blind check of `slice/inquiry` and `slice/operations`, brought up to date

22 December 2026, on `origin/main..da92a308`. Read against the canon, the contracts of the dependencies and of the packages above. Contracts only, so no test was run and no probe written; each finding rests on a contract or code read. `canon stale --local` finds no old title in either package, and the key lists match the canon's links.

9 findings: 3 defects, 5 gaps, 1 standard.

## V1 · defect · an occurrence cannot be read, in a transaction or out of one
`packages/slice/inquiry/contract.ts:213-214`, `:704`, `:2487`, `:2740`

**Wrong.** `InquiryStart` takes no handle of `substrate/obligations` and says that obligations "are reached through ops alone". What a leg on an occurrence earns comes from `occurrenceAt`, which is no op: it is a function that takes `Obligations`. The new line 704 also promises that an act in another package's transaction, "which can wait for nothing, judges an occurrence by its obligation alone". Without the handle the only ways to an obligation are the ops `readObligation` and `occurrencesOf`.
**Evidence.** `packages/substrate/obligations/contract.ts:1005` (`occurrenceAt(obligations, ctx, ask)`, a promise, "Read by the package that keeps questions, for a leg resting on an occurrence") and `:782` (`obligationOf(obligations, …)`, at once). `packages/kernel/ops/contract.ts:652`: `call` always returns a promise. `occurrencesOf` gives no ground of an occurrence. `inquiry.md` counts `occurrenceAt` as done, and says that nothing but content and intake blocks the code.
**Breaks.** The promises of `Earning` (a rule's text and its trigger), `LegUncitable`, `acceptOwnVersion`, `openFor`, `concludeFor`; `sxt8qr`; rule 8 of the package's `CLAUDE.md`.
**Fix.** `InquiryStart.obligations: Obligations`, with the comment and the dependency lines of `CLAUDE.md`.

## V2 · defect · a hidden project's act shows in another project's shared draft
`packages/slice/inquiry/contract.ts:2611` (`drawing` in `QuestionChanged.what`)

**Wrong.** Every change of any project's drawing, a hidden one's included, is now in `questionsChangedAfter`. `slice/case-drafts` reads that feed and marks a review copy for any change of a question, whatever changed.
**Evidence.** `packages/slice/case-drafts/contract.ts:167-172`: "When a question changed (`slice/inquiry`'s `questionsChangedAfter`) … it notes that finding on the copy (`Drawn.moved`)". `Drawn.moved` is told to whoever reads the copy, an outside reader among them, and raises the To-do `findings_changed`. So when a hidden project draws on a shared question, or concludes it, another project's members and readers are told that their finding changed, when nothing they can see did. The report lists case-drafts as a user "by words" with nothing to change.
**Breaks.** `m3nb22` ("creating or changing a hidden project leaves an outsider's answers unchanged"); rule 3 of inquiry's `CLAUDE.md`; `z5zsfd`, since nothing the finding rests on changed.
**Fix.** A feed of its own for drawings, for contradiction; or say in both contracts that a consumer who tells members passes `drawing` over, and change case-drafts' consumer.

## V3 · defect · a move of one edition flags questions that rest on another, and nothing says which
`packages/slice/inquiry/contract.ts:285-287`, `:2635`

**Wrong.** `inquiry-cascades` promises a cascade "for each published edition that was superseded, withdrawn, deleted or ordered withheld, which flags the questions resting on it". The record cannot do that by edition: an edge names a target id alone, and the only row publication registers is the case. The withdrawal of edition 3 so flags a question that cites edition 1.
**Evidence.** `packages/kernel/record/contract.ts:537` (`Edge`: kind, target, status, note), `:1889` (`CascadeEvent`: cause, source); `packages/slice/publication/src/start.ts:26` (`registerRowKind(…, CASE_KIND, …)`). `FlagEvent` adds the legs but neither the edition nor what happened, and `upstream_retraction` stands for all four. `slice/understanding` "says what each event means" from that, and clears the flag "with the last cause that set it" (its `recordReevaluation`): a question flagged for another edition has no such cause, so its flag can never be cleared and ages into a finding (`92rbqw`).
**Breaks.** `evhzgm` (what "rests on the withdrawn edition"), `t5sg25`, `a7tmjt`.
**Fix.** State the reach as it is (the case); let `FlagEvent` say the edition and the move for an event this package set off; and say how a flag with no cause under any leg is cleared.

## V4 · gap · a finding whose leg went undetermined on a deleted edition is told by understanding as one where nothing moved
`packages/slice/inquiry/contract.ts:1038`; `packages/slice/understanding/contract.ts:871`

**Wrong.** `edition_deleted` takes a leg's weight away, but understanding's closed list of causes has only `edition_withdrawn` and `edition_withheld`. Its `Reevaluation` with nothing in it says that everything was read "and none of the causes here stands". The flag that the deletion sets then has no cause either, and `recordReevaluation` asks for at least one, so no member can clear it.
**Evidence.** The understanding contract was edited in this change, for `workServes` only. `understanding.md` now says "has no cause here yet", and the report lists it as owed. The task was to bring such a contract along. `case-format-port.md:51`: "the move `deleted` raises re-evaluation as `withdrawn` does".
**Breaks.** `z5zsfd`, `evhzgm`, `a7tmjt`, `rmtb4v` (silence is earned).

## V5 · gap · the ground given for "undetermined" is contradicted by publication's merged contract
`packages/slice/inquiry/contract.ts:1030-1038`; `docs/engineering/slices/contracts/inquiry.md` 51 and 52

**Wrong.** Inquiry says of a deleted edition that "what it said of the finding is gone with it", and of a withheld one that the leg is undetermined where the letters may no longer be read. `slice/publication` says the opposite, and keeps them on purpose for legs.
**Evidence.** `packages/slice/publication/contract.ts:1330-1336`, on `findingAt`: "The role and the strength are given whatever an order withholds, and of a deleted edition too, since a leg is judged by them". `packages/slice/publication/src/reads.ts:260` gives the strength from its row whatever became of the edition. So whoever codes inquiry meets a letter it is told is gone, and cannot tell from `findingAt` when a withheld one "may still be read". Neither note nor report names the clash; T9 asks for a fold without it, and `publication` is not among those who owe a change.
**Breaks.** Two merged contracts disagree on one fact (`rzqj80`, `rgtx4a`); choice 51's tradeoff was weighed on a wrong premise.
**Fix.** Keep the choice if it is wanted, on its true ground (a leg must not count by what an edition deleted for cause said); name the test for a withheld strength (`EditionStanding.withheld`); and bring publication's comment along.

## V6 · gap · `openFor` has no refusal for legs that no longer fit, or were made ready for something else
`packages/slice/inquiry/contract.ts:2695`, `:2728`, `:2740`

**Wrong.** Legs are judged by `readyLegs` as `citeLeg` would, and `openFor` refuses "where what one names moved since". Its codes are those of `LegUncitable`, which lack three that `citeLeg` refuses a new leg for: `NotCitableNow` (the document was taken out of use meanwhile), `PlaceRefused`, and `TargetLimited` (it was limited to projects meanwhile, so it would be cited with nobody having said so knowingly). Nor is there a code for legs made ready for another project, by another package's hold, or in another call, though all three are asked for in words.
**Evidence.** `LegUncitable` (`:707`) against `TargetRefused`; `intake/capture`'s `limitToProjects`, which can commit between the two calls.
**Breaks.** `readyLegs`' and `OpenedFor`'s own promises; `81qzj2` (nothing is newly cited without a clear verdict); `72kdx3`; `19f91f` (a refusal is a code).

## V7 · gap · a search finds a request that every read answers as not held
`packages/slice/operations/contract.ts:1812-1819`; `operations.md` 39

**Wrong.** An act is `act_unknown` to a call that may not see the document it is judged against, "every read of several acts leaves such an act out in the same way" (`ActUnknown`, `:251`). `OPERATIONS_TEAM_TEXTS` gives a request's title and description to a search, which applies only the sight of the bundle. A stopped request of the whole team whose document is limited is so found by title and description by those to whom the request does not exist. Note 39 says "where the reader sees the act", which this shape cannot keep.
**Evidence.** `packages/slice/find/contract.ts:1317-1320`: what the read returns "is found by everyone who may see the item, which is all the sight find applies to it. So the owner leaves out what fewer may see … It is given no caller". The comment here says nothing of it. How often it can happen is limited: material fetched from a public source is never limited, so the document must be one that came otherwise.
**Breaks.** `ActUnknown`; `m3nb22`; find's `TeamText`.
**Fix.** The read returns `null` for a request whose document is limited where the request is not, and says so, with what has the item read again when the limit changes.

## V8 · gap · `basesHeld` tells who last touched the live basis, and when, though the touch was on a leg the call may not see
`packages/slice/inquiry/contract.ts:2449`, `:2453`

**Wrong.** Each leg carries `seen`, and the caller is told to leave out those that are not. `by` and `at` of the live basis are of whoever "changed the live basis last", with no word on whether that change was on a withheld leg. A package that follows the stated rule still passes on a member and an instant of an act that `questionHistory` leaves out.
**Evidence.** `questionHistory`: "An act on a leg … the call may not see is left out". `BasisShown` gives no such `by` or `at`.
**Breaks.** `aqdamk` ("withheld whole"); the head of the contract, by which only `withheld` is said of such a leg.

## V9 · standard · comments left wrong or unfinished in operations
`packages/slice/operations/contract.ts:1152`, `:1814-1815`; `docs/engineering/slices/contracts/following.md:38`

- `ratifySweep` says that "from then on" the system fetches "as that owner's own requests". Since item 357 (c) any contributing member may take the sweep over, and the fetches then present as them (`takeOverAct`, `Behind`). Breaks `zk9t2b`, `xh1y8s`.
- The comment of `OPERATIONS_TEAM_TEXTS` has a line of 157 characters after a short one, left unwrapped; the rest of the change is wrapped at 120 (`vg78jc`).
- `following.md` 27 still says that an address is closed when a document was "expunged or given up", "As operations", until a member "captures it again". Operations no longer closes for a redacted copy, and also opens for a file said to be from there.

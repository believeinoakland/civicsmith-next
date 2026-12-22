# `slice/case-preparation`: report on the contract

22 December 2026, branch `claude/contract-case-preparation`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` declares: how members are credited and asked; making evidence ready; what an owner acknowledges; the whole check, in faults, wants and notices; a case prepared, checked and held, and what voids it; expunging; five functions for `slice/case-signing`; three for determinations; one slot, for the team's outward acts; three kinds of item; one consumer. The notes are `case-preparation.md`.

**The brief.** Its steps 3 and 4 (implement, port tests) don't apply in this mode. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist. "It is pure" isn't so: it has rows, ops and a consumer; the brief's other lines ask for them. The canon has its entry (`4jh774`), so none was made. Nothing was folded or raised. `claude/s-case-format` has merged, so the form read is `main`'s.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). `test/contract-types.ts` holds what the types must refuse and that faults and wants fit the review copy's list; the type-check runs it. For the build, from the old tests' names (`case-check`, `case-authoring`, `case-disclosures`, `case-tensions`, `case-carriage`):
- carry over: a failed check leaves nothing written, a throw half way included; no expiry, years later; void for good though the cause is undone, for each cause; `undetermined` when any read fails, never `held`; the check that a severed leg is no hunch and no capture; every hunch listed by leg; a chain followed to the depth bound and stopped at another team's finding; an unread conflict refuses; a late confirmation counts, a failed late one doesn't; a photo whose only mark is withdrawn is unchecked; a copy for every code that can't be made, relied on and supporting; one person under two ids is one; a missing basis named to the publisher alone; a contributor without a tie attested never named to another; the same draft of a new case keeping its case id over a reload; the level of credit carried to later editions; an outsider told nothing;
- change: a check that lists its first refusal, now all; preparing apart from holding; blocks of text compared by bytes; the handle printed for "by name"; an unknown source's receipt with its time, now its day; one acknowledgment list given with the act;
- drop: refusal numbers and sentences, front-matter splicing, re-writing a prepared document in place, copies made inside the act, the approvals, `publish_at` offers (signing's);
- new: every `RecordCheck` by a fault made in the record; each notice; a source withheld whose document is also under a case where they are named; the hour told, for each way listed under `hour_told`; an owner who sees less than the case rests on; `askForCredits` read field by field by an author outside a hidden project; `lastLook` with a withdrawal that arrives after `recheck`; an expunged document's words gone from a prepared text at every read before the consumer runs; `readOwedFile` asked for an original.

**Checked.** `turbo run typecheck` on the package passes and `biome check` is clean on the folder. Every cited title was written from the canon by script. Four are provisional there (`vkf4bz`, `f37tfh`, `62dj9f`, `e21jw9`).

**Contract changes elsewhere.** None made. Asked for in `case-preparation.md`:

| Package | Item | Users to tell |
|---|---|---|
| `slice/case-document` | `DisclosedContradiction`, `AcceptedWork`, `Material` (self-attested, and T5's release) | `tool/case-checker`, `slice/publication`, `slice/public-read`, `slice/import`, `slice/case-drafts`, `edge/words` |
| `intake/fetch` | `day_end` among attestations, and a call that owes one | `intake/capture`, `intake/sources`, here |
| `intake/sources` | `attributionOf` for a member who is away | `slice/case-signing`, here |
| `slice/contradiction` | the last clause of `Disclosures`' doc comment (T1) | here |
| `slice/case-drafts` | `MissingCheck` takes the composer's codes | here |

`slice/inquiry`'s notes say that exclusions are kept here; `slice/case-drafts` keeps them.

**Notices.** The package has none open, so none was taken.

**Decisions.** Points 12 to 31 and structure 1 to 9 of `case-preparation.md`, each with its tradeoff. Those that most deserve a second look: one act to prepare and to hold (12); asking an author outside a hidden project (15); a member who left without choosing (16); what voids a check beyond the canon's list (23); rows and no bundle (structure 1).

**Questions.** For Bob: none. To tell him in a line: 15, 16, and the limit in 28. Technical: T1 to T6, each recommendation followed meanwhile. T1 is a place where two contracts disagree.

**Not read.** The old code, but for the head of `case-check`, its table, and the attribution act of `case-tensions`; the old tests by name only; the requirements of these modules were not found under `requirements/`. Harvest map items 310, 316, 318, 328, 343, 356, 358 and 363 in whole or large part, the rest of 309 to 361 by title. `BELOW.md` and the integration files by search for this package. `steps.md` by search. Of the contracts it rests on, the parts used here: the substrate's by their lists of items, `organisations`, `analysis` and `time` by the items named. The four standards by the entries that bear on a contract; the test standard by title.

**For the blind check, where a fault is likeliest:** what `credits` and `readPrepared` together tell a joined member of who vouched for a document; whether `askForCredits`' item and the project's opaque id tell more than is said; `prepareCase` cut short between the tie's attestation, the draft's naming and the record; `heldFindings` for a team-wide determination whose reader hasn't joined; the text of a prepared case between an expunging and the consumer's run; `lastLook` answering at once from other scopes; and whether each entry, many read by title alone where they are other packages', says what it is cited for.

## Fixes

22 December 2026, from `case-preparation-verify.md`. 28 findings: 28 fixed, none rejected; V22 as the second of the two ways it gives. There is no code, so what would have caught each is in the type test where a type can say it (marked *t*), and in the list of tests owed below where only a run can.

| Id | | Why |
|---|---|---|
| V1 | fixed *t* | `VoidCause` covers every check; `CHECK_VOIDS` maps each, and doesn't compile with one missing |
| V2 | fixed *t* | `askForCredits` asks and counts only what the owner may see, and counts contributions; `withheld` says there is more |
| V3 | fixed *t* | `readyEvidence` keeps to the caller's sight, with `withheld`; `dayEndDue` is now `waits`, with no reason |
| V4 | fixed *t* | `canChoose` and `cannotBeAsked` are gone; nothing tells that an author left |
| V5 | fixed *t* | A credit's words are removed by the contribution, never refused for being empty; `expungeMyCredit` is the member's own |
| V6 | fixed *t* | A `withdrawal_waiting` fault has `null` for every place |
| V7 | fixed *t* | A private party named in a member's own matter refuses, and its owner must state the rest (`own_matter_stated`). The notice is gone |
| V8 | fixed | `CheckedOver` covers `replaces`: the second is refused by `check_moved` |
| V9 | fixed | The held case is void (`replaced`) once another naming stands, read by `statementFacts`; one commit is asked of `nameDraft` |
| V10 | fixed | `readPrepared` judges every notice at the read |
| V11 | fixed | The promise is only for owners with a feed; the feeds missing are asked for, bias and registers before the code |
| V12 | fixed *t* | `CaseWant.told`; `UNREAD_AS` by part. The type test now assigns a whole want |
| V13 | fixed | `unseen`; the text and the notices go only to who may see all it rests on |
| V14 | fixed | `ConflictStated`, the four sentences, on the want and on `conflict_stated`, which also gives who acknowledged |
| V15 | fixed *t* | `askedAgain` on the want; `not_asked_again` refuses the acknowledgment |
| V16 | fixed *t* | `HourToldBy` says which and what to do; `leaveOutOfCase`; new timestamps wait while such material came in today |
| V17 | fixed | `Lacking` is what the case can't show, so such a document is asked for, wanted and marked like any other |
| V18 | fixed | A photo stops the signing whatever rests on it (`wzpvt6`); `not_included` is never one |
| V19 | fixed *t* | `prepared_by_another` and `not_an_owner` in `preparedFor`, `recheck` and `lastLook`; cause `preparer_changed` |
| V20 | fixed *t* | `readOwedFile` refuses by `not_held`, judged at every call |
| V21 | fixed *t* | `heldFindings` answers `untold` |
| V22 | fixed | Not settled, so moved to the decisions (5a) and narrowed: only the very thing already published at that level, and its member is asked anew. Not removed, since a correction would else lose what a departed member wrote |
| V23 | fixed *t* | A request names no project, its item's leaving tells only of publication, and the decision (15) says what is still given away |
| V24 | fixed *t* | `CaseChecked.documents`: grade, co-attested, acknowledged, and the signed accounts, without whose |
| V25 | fixed *t* | Notice `bias_debt`, from `debtOf`; the reader's part is asked of the format |
| V26 | fixed | The author is told wherever they stand, as item 356 (c) has it |
| V27 | fixed | `order_moved` stands apart from `edition_overtaken` |
| V28 | fixed | The start says what the zone is for, and that such days are by UTC |

**Contract changes.** All in this package, each for the finding in the table. `grep` over `packages/*/*/contract.ts` finds no contract that imports it, so none is affected and no notice is owed. New: `MyContribution`, `LeavesOut`, `TellsNoHour`, `leaveOutOfCase`, `NotAskedAgain`, `Acknowledged`, `HourToldBy`, `ConflictStated`, `UNREAD_AS`, `DocumentShown`, `PreparedByAnother`, `CHECK_VOIDS`, `expungeMyCredit`. Changed: `CreditShown`, `askForCredits`, `creditAsked`, `chooseCredit`, `Lacking`, `MadeReady`, `readyEvidence`, `acknowledgeForCase`, `CaseFault`, `CaseWant`, `WANTED_AS`, `CaseNotice`, `CheckedOver`, `CaseChecked`, `VoidCause`, `PreparedShown`, `readPrepared`, `ExpungedPlace`, `NothingThere`, `PreparedCase`, `preparedFor`, `recheck`, `lastLook`, `readOwedFile`, `heldFindings`, `CASE_PREPARATION_ITEMS`.

**Corrections to what stands above.** The level carried to later editions is tested as 5a has it. The items asked of other packages are now those of `case-preparation.md`: three more, of `slice/case-document` (a finding's bias debt; which clause of `hour_told`), `slice/bias` with `slice/registers` (feeds), and `slice/case-drafts` (`nameDraft` in a transaction, which blocks nothing).

**Tests the build owes for these:** each `RecordCheck` made to fail after a case is prepared, `heldStateOf` never `held` where `recheck` refuses; a letter sent, a tie declared and an owner removed under a held case; `askForCredits`, `credits` and `expungeFromPreparation` read side by side with an author away and one unseen; two owners preparing over one `over`, and one call sent twice; a preparation stopped after `nameDraft`; `readPrepared` a season later; a reader who sees less than the preparer; a photo of an uncoverable format under a supporting finding; `readyEvidence` on a day such material came in, and on a document that also came with no giver; `readOwedFile` between two files with a mark added; a held case whose state can't be read, asked of by `heldFindings`; a member asked from outside whose words the case then drops; a private party named in a member's own matter.

**Run.** `turbo run typecheck --filter=@civicsmith/slice-case-preparation` passes and `biome check` is clean. No test was run: the package has none, and no other changed.

**For the coordinator.** To tell Bob in a line, no question: 5a (a level kept for what is already public), 11a (what a member's own matter must state), 15 and 30 (an author outside learns that some case exists). One change he may meet early: a letter sent by the team voids a held case (23).

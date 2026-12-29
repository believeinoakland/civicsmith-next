# `intake/sources`: report on the contract

22 December 2026, branch `claude/contract-sources`. Mode: contract only, no implementation, nothing bound.

**Done.** `packages/intake/sources` scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile), and `contract.ts` written with `declare` items and no `src/`: the doorbell, the inbox and other packages' kinds in it, pulling and discarding, a source's history with its named readers and its log, consent and withdrawal, what may be told of a source at publication, paid marks, expunging. The account is `sources.md`: 34 limits a member or a source would meet, 13 choices, what others must change, 9 questions (2 for Bob).

**Tests.** None kept, dropped, added or run: a contract round runs none (`RULES.md` 6). The old test files were listed and not opened, so they are not triaged. For the build, from the old requirements and code:
- carry over: the bound across two windows and in a race; the same answer to every failed answer by secret; contact in no capture, feed or error; a hostile claim never confirmed; a detail withheld and its log; a withdrawal that leaves what was published; nothing cleared while a hold stands or can't be asked;
- drop: refusal numbers and served sentences, listeners, knocks kept inline without a file store, reads at a stated instant, the country tally;
- new: a knock pulled for named projects absent for others in every list, count and source; a consent recorded after a newer withdrawal; a mistaken entry; an entry linking to a source the caller can't see; every op refused to the assistant and the operator; a flood that does not stop a withdrawal.

**Checked.** `turbo run typecheck` on the package passes and `biome check` is clean. Citation titles were written from the canon by script.

**Contract changes elsewhere.** None made. Asked for in `sources.md`. Before the build: `intake/capture` (a feed of every expunging; a signed-in arrival lowered without being asked), a binding for the knockers' key, and `kernel/authority`'s reader of active members, which is on `claude/below3`. No contract uses this package's items; `substrate/organisations` holds a slot for its reader, and its comment names the wrong package.

**Notices.** The package has none open.

**Provisional,** as told: `qbvmsv`, where the contract only states that a source is withheld. The other three were not touched.

**Not read whole.** The old tests; the contracts of `slice/looks` and `intake/fetch`, and `looks.md`, searched for what bears on sources; `kernel/credentials`, `record`, `authority` and `scheduler` beyond the parts used here. This package depends on neither looks nor fetch.

**For the blind check, where a fault is likeliest:** `SourceUnknown`'s rule of sight, and every list and count around an item pulled for named projects; what `SourceEntry` tells someone who is no reader; `Shown` and `Attribution`; the order of consents and withdrawals; whether any answer to a person with no account tells what was known before.

## Fixes

22 December 2026, from the blind check (`sources-verify.md`). 31 findings: 31 fixed, none rejected whole; one remedy was rejected in V25. The package has no code, so no test could be written and none was run (`RULES.md` 6): each fix is a promise, a type or a code of the contract, type-checked. The limits are now 42, the choices 19 and the questions 12 (3 for Bob). No package's contract uses an item of this one, so no other changes; what is asked of `intake/capture` is restated in `sources.md`.

- **V1** fixed: a member states when a consent or a withdrawal was given (`given`, `given_malformed`), apart from `recorded`; a tie goes to the withdrawal.
- **V2** fixed: a recognized withdrawal is never counted or refused by a bound, and a repeat makes no second item (`answerAsSource`).
- **V3** fixed: each entry has a sight of its own, set by what its recorder could see of the source (`SourceEntry`); answers and consents about it follow it.
- **V4** fixed: the giver is stated of an arrival (`recordGiver.arrived`), `sourcesOf` answers each, and `Rests` says how several together are judged. A withdrawal holds no document that also came from no person.
- **V5** fixed: `not_given` no longer refuses a published address; every route has its word in `Rests`.
- **V6** fixed: `publicAt`, a citation meant for everyone, apart from evidence, and only an address or a document fetched as the public can. A detail of the same kind as any recorded hostile claim takes consent. That a hostile exposure was never recorded as one can't be told by any code, and stays a member's responsibility.
- **V7** fixed: `consents` reads the history back, and `readConsentEvidence` the evidence, logged.
- **V8** fixed: `InboxItem.expunged` and status `expunged`, `SourceEntry.expunged`; the file's name, type and digest are among what is removed.
- **V9** fixed: what is no longer held is seen by whoever could see it last (`InboxItem`, `SourceUnknown`), so a waiting withdrawal can always be recorded.
- **V10** fixed: `sourcesOf.originUnseen`; `Rests` is judged on everything held, whatever the call sees.
- **V11** fixed: entries stand to a call as it sees them, a mistake is seen with the entry it is about, a replacement the caller can't see refuses nothing, and the rung is of the entries seen.
- **V12** fixed: `source` says that there is a link; with which source is `readDetail`'s to answer (`link`), logged.
- **V13** fixed: the refusal is the code alone; `doorbell` answers until when.
- **V14** fixed: a waiting file is dropped only when no item holds it (`startSources`).
- **V15** fixed: `setGatekeeper` is marked provisional and cites `y830vm`; Q1 stands.
- **V16** fixed: `SourceExpunged.stillHeld` and the feed `expungedStillHeld`.
- **V17** fixed: a file is named in this package's rows before it is put; `sources-clear` drops one with no item and tries a failed drop again.
- **V18** fixed: the fingerprint is kept with the count alone, never beside an item, and dropped when no bound reaches it (`ArrivalBounds`).
- **V19** fixed: `same_again` needs nothing new said, and compares only knocks every member may see; `only_addresses` needs ten or more.
- **V20** fixed: `doorbell` answers both bounds and which is in effect (`BoundTold`).
- **V21** fixed: `pullItem` takes knocks alone; `itemRecorded` governs whatever became of the item meanwhile, and no longer refuses `item_standing`.
- **V22** fixed: a source stated when a withdrawal came stands behind the document until it is recorded (`withdrawalsWaiting`); `giversStated` answers every statement.
- **V23** fixed: naming a source of whom something is known as a giver flags what cites the document (`SourceRung`).
- **V24** fixed: a source consents to a confirmation as to anything else (`ConsentTo.confirm`), by secret too; withdrawn, the entry is unconfirmed and shown to no one.
- **V25** fixed: evidence stands on the member's words, and what it cites reads `gone` once cleared (`EvidenceRead`). To keep a cited item was rejected: `84qp3v` has discards cleared, and to refuse the discard would tell of evidence the member may not read.
- **V26** fixed: `Shown` leaves out what was replaced, mistaken or unconfirmed; the canon question is T8. Explicit superseding stays.
- **V27** fixed: `waitingFile` and `attributionOf` answer a member's session alone; `restsOf` answers every class and tells of no source.
- **V28** fixed: `SourceTold.receipts` and `withheld`, one reason for all; `sameGiver` for independence. The published time is Q3.
- **V29** fixed: `paidReader` answers `null` for an unmarked arrival made signed in, or that can't be told.
- **V30** fixed: limits 24 and 39.
- **V31** fixed: comments wrapped at 120; `markPaidResult` says that contribute is needed.

**For the build, tests to add to those above:** an oral consent recorded after a later withdrawal by secret; a flood of made-up secrets, and a known one that withdraws; a source limited to a project who knocks again; two givers of the same bytes; a public file also knocked in; the last holder of bytes two items share; a stop between putting a file and its item; an entry replaced by one the caller can't see; a withdrawal whose document was destroyed for its redacted copy.

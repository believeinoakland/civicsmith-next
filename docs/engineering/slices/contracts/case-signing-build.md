# `slice/case-signing`: the design before the code

24 December 2026, for the building session and its workers (harvest map §6 items 82, 482, 496, 497, 517). Read: the contract, its notes, the main canon entries it cites, its rows of `OWED.md`, the designs of case-preparation, projects and (in part) determinations, and `slice/publication` and `slice/docket-signing` in part, on their branches. It never had code; nothing was run.

**In short.** One small package: eight facts with one holder each (§1), six tables (§2), eight points to settle first (§5). Publishing at a set time leaves the contract until after the beta. The worst faults: a press repeated after the case came out is refused as "not held"; a thing judged to tell of a source, after the case was prepared, still goes out in it for good; and what was judged is compared by a fingerprint that the published text doesn't state.

## 1. Facts asked for in more than one place

**F1. May this call act on this signing?** `doorFor(ctx, project, preparation) -> { signer | owner | joined } | unknown`.
Asked by every op. *Signer* is the owner who prepared it. Whoever hasn't joined, an administrator too, is told "unknown", and nothing differs because a signing exists.

**F2. Is this signing's edition public?** `publicAs(signing)`: `slice/publication` alone, by the edition **and the digest of its text** (`editionsOf`). `isPublished` alone isn't enough: another text may hold that number.
Asked by F3, F6, T3, T4, a press repeated and whoever would stop a signing. *Never* from a mark kept here: the published scope and the project's commit apart (`p832q6`), so a cut can fall between them.

**F3. Where does a signing stand?** `standsOf(signing)`, T1, which asks F2 first.

**F4. What does the key sign, and which files are owed?** `statementsOf(document)`, from the text alone, through `slice/case-document` and `found/signatures`; the files by `filesOwed`. Documents and observations go by the fingerprint the text states (`OWED.md`). *Never* from what the browser sent back, whose signatures are passed on whole, with whatever follows the armored block.

**F5. When was it signed, and what may the public be told of that?** `signedMoment(document, at)`: the day alone, by UTC, where the instant falls on or before the last day on which an unnamed source's material came in. `hourToldUntil` is the end of that same day, from the same function. Every later run gives `clearEdition` what the row keeps, never the present.

**F6. How far was a project opened, and what do its published cases withhold?** `openedBy(project) -> { to, withheld: document ids }`, over the signings that F2 says are public, withdrawn or deleted since included: the widest choice, and every withheld document.
Both are written with the signing: a deleted edition's text can't be read any more, and what tells of its sources must stay back. Where it can't be read the slot answers `null`.

**F7. Does this thing tell of a source?** `judged(thing, against)`, T6, for `tellsOfSource`, `judgeThinking` and `thinkingJudged`.

**F8. May it go out now?** `judge(signing)`, the one road to `publishEdition` (§4). What fails or is wanted: `recheck` and `lastLook` of `slice/case-preparation`; an order, unlawful material, a stale number: `slice/publication` (`clearEdition`, and again in `publishEdition`). For what the case reaches and doesn't state, `lastLook` asks `orderOver` and `unlawfulOver` (preparation's C2). *Never told:* publication's `cause`, nor an order beyond what it lets an owner be told.

## 2. What goes through several states

**T1. A signing.** The first row that fits. A prepared case has at most one that is live.

| Reads | When | Leaves it |
|---|---|---|
| `published` | F2 | nothing |
| `stopped` | a stop is written | nothing; signing again is a new signing, with a new number |
| `publishing` | otherwise | the two above |

- *Moved to `stopped` by:* a check `void`; anything a check or publication refuses; the signer no owner or not active; a file gone from the team's store; 24 hours since it was signed (`gave_up`). **Not by** a check that reads `undetermined`, a file store that doesn't answer, `file_being_destroyed` or `file_not_carried`: these are tried again until the 24 hours are over (C7).
- *With `stopped`, in one transaction:* why; the signatures cleared; the files marked to drop; the To-do. Whoever writes it asks F2 in the same turn.

**T2. A file carried,** one row for each digest of a signing.

| State | Moved by | To |
|---|---|---|
| owed | a carrier with the claim, **written before the first byte** | putting (with the upload and how far it is, for one in parts) |
| putting | the store has it | held |
| putting, held | `file_being_destroyed`, `file_not_carried`, an upload lost | owed |
| putting, held | the signing stopped | to drop |
| to drop | the upload abandoned, then `dropCarried` accepts | gone |
| held | published | gone, nothing dropped |

"Putting" comes first so that a cut leaves no file in the public store that nobody remembers. A file that another live signing of the project carries isn't dropped; one of another project's is refused once by publication and carried anew.

**T3. What follows publishing,** each step safe to repeat: stake shown (in the same turn); signatures cleared; `preparedWasPublished`; `draftWasPublished`; `armCaseFiles`; the asking ended; last, the mark "done". Found again by F2 for every signing without that mark.

**T4. A held reference:** finding, parent or sibling, and the other question. Written with the signing, from `chainOf` in the signer's call, since the consumer has nobody's sight. *Waits* until its own edition is public and the other is a finding of a published edition not deleted (`editionsOfFinding`); then *linked*. *Ended* if its signing stopped, or its own edition was deleted. `link_unpublished` leaves it waiting.

**T5. An asking to sign,** one for a draft: none; asked (by whom, when); ended by taking back, by a signing recorded, by the draft published or set aside. Ended is ended: a signing that stops later has its own To-do.

**T6. A judgment of a thing.** Not judged; tells; tells of none, *against these documents*. The last one stands. "Tells" holds against everything. "Tells of none" covers only the documents its case withheld; an edition that withholds another puts the thing back to *not judged*, with no act.

**A copy put back** has lost signatures, claims and uploads, so a live signing can't go on (C8).

## 3. One spelling

- **A document:** its id, never a digest (C4). **A file:** its digest as the text states it.
- **A signing:** the preparation and its number, counted from one. `SigningRef` holds the preparation, the text's digest and the number *to come*, so `whatToSign` writes nothing. `SigningStamp`, by which one signing is gone on with, holds the number and T1's state.
- **"The same call":** a digest over the canonical JSON of the signatures, kept when they are cleared, never exported.
- **A thing of the project's thinking:** its owner's id; where its words can change, with the version (C5).

## 4. Between the signature and the published edition

**The order of `signCase`.** The password, at the door. F1. **The signing that this `SigningRef` names, if there is one:** the same signatures answer as it stands, others `signing_moved`. Only then `preparedFor`, `verifyEdition`, `recheck`. Then, with no wait between: `clearEdition`, `lastLook`, the number compared again, the signing recorded. Up to here a refusal leaves nothing. Then files, as many as the call can. Then the last road, for this act and for going on alike:

1. `verifyEdition` and `clearEdition` anew, since neither outlives its run; `recheck`; `readyEdition`, the last thing waited for.
2. **In one turn, with no wait:** the row is still live; no thing judged to tell since the case was prepared (C5); `lastLook`; `publishEdition`; `showStake`; the row marked.

| Pair | Must come of it |
|---|---|
| a press sent twice, together | both may verify; the number is compared as it is recorded, so one is recorded and the other answers as it stands |
| a press sent again after a cut | before the recording: signed as if new. After it: goes on, if no claim stands. After publishing: `published` (C3) |
| the same key signs again after a stop | the same signature, another number: the old request revives nothing |
| a check falls between reading and signing | `not_held` or `case_not_ready`; nothing is left |
| a check falls while files are carried | `readOwedFile` gives no more; the consumer or the last turn stops it; the files are dropped |
| two owners: the other prepares the same edition, or ends the hold | in one turn with the commit: either the edition is out, or `not_held` stops it. Never two live signings of one edition |
| an order, a deletion, or another case with the same finding, in between | before the recording: refused. After: `publishEdition` or `lastLook` refuses, it stops, its files are dropped |
| a withdrawal arrives, or the key is revoked | `lastLook` in the last turn; `readyEdition` just before it |
| a cut after `publishEdition`, before the row is marked | it reads `published` by F2, and T3 is done by the consumer |
| two tabs carry; or the 24 hours end at the commit | one claim, which expires by itself; each asks the row and F2 in its own turn |
| a judgment "tells", and the commit | judged first: stopped. Committed first: it can't be undone |

## 5. What the contract contradicts

All are settled before code, and technical but, perhaps, one point of C2.

- **C1. Publishing at a set time waits** (item 82). A contract can't export what has no code, so these leave it, to come back from this file's history: `at` of `signCase`, `LocalTime`, `TimeMalformed` to `TimeRefused`, `ToSign.setTime`, `NoZone`, `ZoneReader`, `zone`; the states `waiting` and `canceled`; `movePublishing`, `cancelPublishing`, `NotWaiting`; `HoldsReader`, `registerHolds`, `HoldInPlace` in `StoppedBy`; `set_time_stopped`; the citations of `rab5ae`, `e4yyk8`, `f354y7` and `rtryvj`. *Stands:* everything else: signing and publishing at once, what is asked, judged and linked. `hourToldUntil` stays, and says "sign on a later day" where `tk2hrm` says "set the edition to publish the next day". The canon stays. *Cost:* `ui/case` changes when they return. `slice/action`'s `publicationHeld` waits too.
- **C2. A large case "goes on alone".** By the decision on preparation's C6, no case is read while its signer is away. *Should stand,* on `publishing`: "It goes on while its signer has Civicsmith open, by `goOnPublishing`; the published record alone says when it is out". *Add* `goOnPublishing({ project, preparation, stamp })`, admitted to the signer's session, answering `SigningShown`: it carries a batch, and publishes when the last file is held. `case-publishing` then publishes nothing: it does T3, stops what is void or past 24 hours, and drops files. `away` leaves the start, and rule 6 of `CLAUDE.md` with it. `GaveUp` gains "or its signer didn't come back in that time". *Cost:* if the signer leaves for a day, a large case is signed again. **Possibly Bob's:** does `goOnPublishing` ask for the password? `0ww3af` lists "publishing" among what "always ask". *Recommend* no (`asksPassword: false`, stated): it was given for this very signing, and asking at each batch would make the browser keep it. *Cost:* somebody at the signer's open browser could finish what the signer confirmed.
- **C3. A repeated press is refused once the case is out.** `signCase`: "The same call sent again is answered as the signing stands". But rule 1 begins with `preparedFor`, which refuses `not_held` once it is published or void. *Should stand:* §4's order.
- **C4. What is withheld is named by digest.** `OpenedReader.tellsOfSource(what, composing: readonly Sha256Hex[])` takes the record's own digest (preparation's F3), while an edition's text, all this package has, states a sealed fingerprint wherever a copy travels. They would never match. *Should stand,* in `slice/project-stances`: `composing` and the `withheld` of `thinkingOf` are documents' ids. *Users:* case-preparation.
- **C5. A judgment made after preparing changes nothing.** `judgeThinking` "bears on ... what a case opened to the public carries, which is prepared after". So a case that is held, and opened to the public, publishes for ever a thing since judged to tell of a source (`98qhc1`). The text gives opened things no id, so *add* to `PublishRefused` `thinking_judged_since`, "Something of the project's thinking was judged to tell of a source since this case, which opens it to the public, was prepared: it is prepared again", asked in `whatToSign`, which refuses with it, at the recording and in the last turn. In `signings` whoever may not read `thinkingJudged` sees `case_not_ready` in its place. *Also:* a thing is judged "by its id"; where its words can change, `what` and `things` carry the version read, or new words pass on an old judgment.
- **C6. Refusals that are missing, or come late.** `verifyEdition` also refuses `case_too_large`, `case_malformed` and `case_page_differs`: a case held without limit can outlive the program that wrote it. None stands in `PublishRefused`, and with `team_differs` none is told before signing (`k69p2v`). *Should stand:* all three there; and `foreseeEdition` (preparation's C2) takes the **text**, and refuses with the form's codes and `team_differs` besides, as `foreseeEntry` does. `signer_not_owner` is answered as `not_an_owner`: one fact, one code.
- **C7. `not_held` hides "can't be told".** `StoppedBy` has `NotHeld`; `preparedFor` and `lastLook` refuse so when the state is `undetermined` too, and `PUBLISHING_TRIED_HOURS` promises to try again what "can't be asked or read". *Should stand,* on `StoppedBy`: "`not_held` only where the check is void". At signing, `undetermined` is refused, and the detail says which.
- **C8. What the start and the handles lack.** (a) `projects` becomes `stances` (`registerOpened`) and `projects` (`showStake`). (b) `caseSigningRebuild(signing) -> OwnerRebuild`: each live signing is asked for in the published record, else stopped as `not_held` with the cause `put_back` (preparation's C7). (c) Nothing says that carried files are dropped (`OWED.md`): add it to `case-publishing`.

**`OWED.md`:** taken in: F4 (fingerprints, signatures whole), F8 (wants unsoftened), T2 (`dropCarried`), words. *Apart:* the parts of a page an earlier copy stood in for (preparation's C10). `faults-on-main.md` has nothing of this package.

**Not ours, and open:** a team's copy older than its last publishing doesn't know that edition, and would give its number to another text. No contract read here says so. It is `slice/publication`'s or `slice/export`'s.

## 6. How it is divided for building

**One package** (`6b2qe8`: "small enough to read whole"). After §5 the contract is about 33 KB.

| Section | Holds | Source, KB |
|---|---|---|
| 0. Spine (lead) | tables, F1, F2, F3, F5, refs and stamps, T1 | 20 |
| 1. The act | F4, F8, T2, T3; `whatToSign`, `signCase`, `goOnPublishing`, `case-publishing`, rebuild | 40 |
| 2. Beside it | F6, F7, T4, T5, T6; `signings`, asking, judging, `held-references`, both items, the slot | 30 |
| 3. Joining | `edge/words`, `app/plane` | small |

**Order:** §5 written and read against the whole contract by somebody who didn't write it (rule 13); 0; 1 and 2 side by side; 3. One writer has the whole of section 1. **Size:** about 90 KB of source, 70 of tests (an estimate). Each reading is of the whole.

**Beneath it first, with code:** case-preparation with its C2 and C7, project-stances, projects, publication with `foreseeEdition`, case-drafts. `slice/action` gives only the slot for open requests.

**For the research workers:** whether a project's transaction and `publishEdition` can run in one turn, and what a defect thrown in the second leaves; how much one call may carry; whether an op that is never undone may state `asksPassword: false`; which things of a project's thinking keep their id while their words change (C5); how a To-do ends by itself though its kind leaves by the general "resolve".

## 7. The tests worth writing first

1. **A stop at every step,** then the same press, going on, and the consumer, in each order: one edition or none, and no file left that nothing names.
2. **T1 walked,** each refusal made at signing and again while files are carried: nothing left, or stopped once, with its To-do; what can't be read tried again.
3. **The pairs of §4,** each begun inside the other's wait.
4. **An old request:** each earlier `SigningRef` and stamp, after a stop, a new signing and a copy put back.
5. **Whatever would refuse `signCase`,** but the signatures, is told by `whatToSign`.
6. **T6 with F6:** two editions that withhold different sources, the first deleted; what the team may read after each step.
7. **Who is told:** outsider, administrator, member, owner, owner who sees less: every op, code, count and item; no signature, held reference or judged thing in any, nor in an export or a log.
8. **The hour:** signed on the day an unnamed source's material came in, and on the day after.

## Decided by the coordinator (Port #11, 24 December 2026, under items 208 and 243)

- **C1:** what waits for publishing at a set time (item 82) leaves the contract, and comes back with it.
- **C2: `goOnPublishing` asks for the password,** against the design's own recommendation: `0ww3af` says that publishing always does, and an act that can't be undone isn't the place to read an exception into it. *Tradeoff:* the signer of a large case gives it once more each time they go on. The 24 hours stand.
- **The open point,** a team's copy older than its last publishing, is `slice/publication`'s to answer, in the contract round that brings `foreseeEdition`. It must be settled before a first case is signed.

# slice/docket: what the sections share (lead's design note)

Read with: packages/slice/docket/contract.ts (your items), its CLAUDE.md (ten rules), tools/template (form), qa/*.md (answers on providers; file named at each section).

## Files
| File | Holds | Who writes it |
|---|---|---|
| ids.ts, limits.ts, values.ts, tables.ts, declare.ts, state.ts, start.ts | the ground | foundation |
| filing.ts | reading a filing, `standsOf`, `owes`, `filingSeen`, `barsOf`, `statedJudged`, `fileIn` | foundation |
| record.ts | what the public record answers of a case: editions, newest standing edition, project, ownership, entries read | foundation |
| entering.ts | fileToDocket, fileFor, restate, take back, decline, pressure, filings, readFiling | A |
| door.ts, suggest.ts | door, send, claims set aside; responses' work; subjectsOf, standingOf | B |
| prepare.ts, placing.ts, order.ts | text of every entry; the placing and its consumer; placings; withdrawal, order | C |
| deleting.ts, removing.ts, still.ts | beforeDeletion and a deletion's text; expungeFromDocket, both feeds; what still holds removed material | D |
| owed.ts, citations.ts, items.ts, handle.ts(lane) | what is owed; cited passages; all items; timeline | E |

## Tables (all of them; no section adds one without telling the lead)
Each has `n INTEGER PRIMARY KEY` (order only, never shown) unless said.
- FILING (exported, append-only): filing, case_id, edition, project, kind, document|null, item|null, suggestion|null, found, by_actor, at. Never changed. bundleColumn: document.
- ACT (exported, append-only): filing, did, by_actor, at, what|null (JSON: decline's `because`, pressure's kind, number of the statement it made; never a member's words), and `words` = the id of its words row or null. An act's order is `n`; the newest acts decide how a filing stands.
- STATED (exported, expungeable): id, filing, body (JSON of AsData<FilingStated>, the reason in it). One row for each statement ever made. A restating adds one.
- REASON (exported, expungeable): id, filing, words: why restated, declined, taken back.
- NOTE (exported, expungeable): id, filing, words: the note of a pressure mark.
- SESSION (administrators_only): act (n of ACT) or placing, session.
- CLAIM (exported) item, case_id, because, by_actor, at; CLAIM_REASON (exported, expungeable) item, words.
- SUGGESTED (never): proposal id, body, sent by, project of the run|null, document, case_id, at; DECIDED (exported): proposal, uptake, by, at; with DECIDED_WORDS expungeable (what was proposed, as kept, and why set aside).
- UNDER_WAY (never): placing, case_id, entry, place, filing|null, asked JSON, text, sha256, signature, signer, drafted, at, upload state|null, stopped code|null, stopped_at|null.
- PLACED (exported, append-only): placing, case_id, entry, place, filing|null, sha256, signer, signed_at, at, drafted, answers|null (what of `docketOwes` it answers: finding+candidate or late key; a newer edition's number), cause|null (JSON digests a deletion gives as unlawful: members only).
- DELETED_DONE (exported): placing, at: when the last of it was gone.
- CONFLICT (never): finding, candidate: heard of. KEPT (never): feed positions, the secret.
- CITED_TOLD (exported): id, case_id, edition, passage key, newer: told of once.
- STILL (exported): id (random), about (`published`|`document`), case_id|null, entry or edition|null, document|null, digest, ground, day, at.
- MOVED (exported, append-only; position = n): filing, case_id, edition, project, happened, value, at.
- UNDER_HOLD (exported, append-only; position = n): what JSON, ground, by_actor, at, hold.

## How a filing stands (`standsOf`, the one place)
From FILING, its ACTs in order, UNDER_WAY and PLACED rows of it, and the public docket (which entry took back which). In order: a live UNDER_WAY → `placing`; newest PLACED row whose entry isn't taken back → `placed`/`received`; newest ending act (`declined`, `taken_back`) after the last placed entry → that; else a PLACED row taken back → `placed`/`received` with `takenBackBy`, and it may be placed again and is owed again; else `record_only` where its newest statement says so; else `to_place`.
`owes(filing)`: kinds response/statement from `subject`|`holder`, `disclosure`, `court_order`, not (placed|received and not taken back), not declined, not taken_back.
`settled` for acts: placing, placed or received not taken back, declined, taken_back. (For `declineFiling` and `prepareEntry` also `record_only`.)
`seen` token: sha256 of filing id + n of the newest ACT + newest UNDER_WAY/PLACED n + entry that took back. Changes with every act.

## Order inside a transaction (every act)
1 session/contribute; 2 the filing is there for the caller (`filing_unknown`); 3 position/ownership; 4 `seen`; 5 settled; 6 what is stated; 7 write FILING/STATED, ACT, MOVED; 8 arm outside. A provider of another scope is never called inside a transaction for a write.

## Sight
- A filing on a document the call may not see isn't there: `filing_unknown`, not in a list, no shorter page, not in `docketOwes`, not an item, its placing left out until public.
- `restingReader` names filings not taken back.
- Only owners: docketOwes, citationsMoved, every DOCKET_ITEMS kind but StillHeld (capture's holders).

## Decisions taken on the research answers (they govern where an answer leaves a choice)
Inbox (qa/01):
1. An item's `about` holds JSON of case, edition, claim; the sender's name is its `words`-side statement as 01 says. `Counted.whole` = the case.
2. `filed_already` after `fileItem`: the item is marked recorded all the same, and the answer is `filed_already` with the filing it duplicates; so nothing is stranded. Before `fileItem` compare digests, as 01 step 3.
3. `file_not_waiting` → `submission_standing`; `over_limit_*` → `files_unavailable` never: it is `arguments_malformed`'s sibling only by contract, so throw a defect unless 01 says it can arise; note it in a comment.
4. `recordGiver` isn't called. The filing's `from` is the member's statement.
5. A claim set aside after a stopped `fileItem` is still set aside; the document stays in the record, as any document does.
Documents (qa/02):
6. `heldDocuments` for pages; gone: `purgedBundle` then `bundleHistory`. In the consumer (`docket-placing`): `restsOf` with `withdrawalsWaiting`.
7. `EntryTold` gains `signedIn: boolean` (ycvscw: a document fetched signed in; `null` from capture reads as true: "may").  It also gains `asSupplied: boolean`: the copy goes as a member or a sender supplied it, with whatever hidden details its file holds (k8jkfx's cleaned copy isn't the docket's yet; asked of Port #9).
8. `found`: `sent` for an item; `assistant` for a suggestion; `watch` only where the arrival itself proves it; else `member`.
Owed (qa/05):
9. Conflicts: never store an owner's answer. When in doubt whether an edition disclosed one, owe it. `unseen` → `candidate: null`, one `Owed` a finding, the real id told nowhere (item key: case, edition, finding). An entry that answers a finding with `null` closes its unseen ones, and one heard of after that entry's day is owed again; one that answers a candidate closes that candidate, for an owner who sees it as unseen too.
10. Can't be told now, in `prepareEntry`: `nothing_owed` is not said of what could not be read. A read not whole lets the owner go on where the finding is the edition's: the answer is kept, told as asked.
11. `docket-cited`: hold back a pair whose newer copy is not read yet (`there_unread`, `there_being_read`) and look again at a timed wake (a day), no notice spent. `citationsMoved.quoted` where an order withholds the passage: leave the passage out (an owner reads the order).
12. `NotNamedInCase`: compares after normalising space and case, on whole words, over the edition as it is shown now.
13. The lane uses `publishedEdition` (withheld applied), never `editionAsSigned`. A case with no findings left to read gives nothing: an item for an edition deleted is given where another edition of the case still tells what it was about.
14. Two owners' notices of one conflict (understanding's Noticed, the docket's To-do) both stand: contracts allow both.
Placing (qa/03):
15. Judge safety, limits, consent, home details and ownership before the first byte is carried: a file carried whole is never removed. Between carrying and append judge them again.
16. Order in `finish`: `docketEntryAt` first (same number, same digest → write PLACED); then verify, clear, carry, ready, append. Before writing "stopped", ask `docketEntryAt` again in the same turn.
17. "Every edition through N" is for a withdrawal and an order alone; every other entry names one edition. `new_edition` concerns the newer edition's predecessor as qa/03 reads it, and where the newer edition is deleted or withheld whole nothing is owed or quoted.
18. `EntryMalformed` maps: `/date` paths → `day_malformed`, past the size → `entry_too_long`, any text field → `text_malformed`; otherwise a defect. `placeEntry` of a `court_order` filing: an order goes by `enterCourtOrder`; `prepareEntry` with place `filing` on one answers `must`-nothing new: `filing_barred`.
19. A subject whose name an order withholds: `words_under_order` comes back as an `EntryRefusal`; the response stays owed (rule 4), and the owner sees why.
Deleting (qa/04):
20. `DeletionSeen` binds the digests given as unlawful, the ground, and all that `DeletionTold` answers. A resend (`sentBefore`) is known by the digest of the text AND of what was asked.
21. Use `placesCarrying`. `order_unmatched` → `order_not_fitting`; the order and the copy are checked first with `docketEntryAt`.
22. Terms of an entry an order withholds, or the grant it ended, come from the docket's own rows (UNDER_WAY/PLACED keep `asked` in PLACED too: column `asked` JSON, `administrators_only` where it holds unlawful digests → keep those in `cause`, exported to members).
23. `askHold` is asked by the docket for a deletion and append + PLACED + UNDER_HOLD go inside its `work`, for withdrawals and orders it isn't asked at all (rule 6).
24. A deletion with nothing to remove: `destroyed` is the instant it was placed.
25. A deleted edition's words quoted in a later edition or a `new_edition` entry stay: `DeletionTold` gains `quotedIn: { editions: number[]; entries: number[] }`, so that the owner is told (rule: an owner told of what stays).
Kernel and the home address (qa/06):
26. The contract now has `PrintedDetails`, `printed` on outcome, disclosure, court_order, the owner's disclosure and `OrderAsked`; bars `home_not_looked_for` (null, with a document) and `home_to_cover`; `restateFiling`'s `copy` and `copy_not_fitting`; `EntryTold.copy` (`CopyTold`: signedIn, supplied, printed; replaces decision 7's names); `DeletionTold.quotedIn`; `DocketStart.randomness`. For a court order these bar only its copy: `bars` shows them, `enterCourtOrder` without `carries` goes on.
27. So a filing's document can change once restated with a redacted copy: STATED has its own `document` (the one in force is the newest STATED's; FILING.document is the first) and is the bundle column of STATED. Sight goes by the one in force; the resting reader names both.
28. Password: the four public acts and `expungeFromDocket` ask for it (0ww3af).
29. An item kind resolves by named acts OR the general resolve, as qa/06 lays out.
30. No words outlive a stopped placing: as it stops, UNDER_WAY's asked, text and signature are emptied (digests, place, filing, why stay). PLACED keeps no words: `refers` (JSON of ids: grant, entry, order, editions, effect) and `cause`. So `ExpungedPlace` needs no `placing`.
31. A filing on a document asks `askHold` over that document's bundle; a filing on none, a claim, a suggestion on none: the whole store.
32. Which file an entry carries is chosen in ONE function, `copyToCarry` (record.ts or prepare.ts), which answers the capture itself for now; `EntryTold.copy.supplied` tells the owner. No cleaned copy without a change of the public entry's format (qa/07); Bob is asked (`qjf9jf3er`). PLACED keeps the document and the digest carried; the resting reader also names every document a placed entry carries, orders and an owner's own disclosure included.
33. `SenderTold` has a ninth, `photo_details` (`docketDoor` tells it always).

## Ground, as built
A section replaces its stubs' bodies; names and signatures stay (start.ts already provides every op). `Run<typeof C.op>` (state.ts) = `(state, ctx, args) => Promise<Outcome<T, K, OffendingItems>>`. Refusal detail goes as `{ items: [id] }` (`filed_already`).

**values.ts** `accept`, `refuse(code, detail?)`, `must(outcome, what)`, `digestOf(value)`, `limitOf(n, most)`, `plain(text)` (compare names: spacing and case aside).
**state.ts**
- `State.of(handle)`; `state.given` (DocketStart); `state.inbox!.response|submission` (InboxHold); `state.late`; `instant()`, `year()`, `rows(sql)`, `transact(ctx|null, tx => Outcome)`, `join(tx)` (fileFor: use the answer for every write), `kept(name)`, `drawn()` (random hex: ids of STILL).
- `state.words(text, "reason"|"summary"|"says"|"name"|"origin"|"note"): string | null`: trimmed, or null = `text_malformed`.
- `addTo(tx, TABLE, row)` for append-only tables; `runIn(tx, sql)` for UNDER_WAY and KEPT alone; `keep(tx, name, value)`; `maybe(column)`.
- `isSession(ctx)`, `actRefused(state, ctx)` (session, contribute), `ownerRefused(state, ctx, project)`, `owns(state, member, project)`; `positionAt`, `orderAfter`; `PHASE`.
**record.ts** (no sight; synchronous)
- `caseOf(state, id): { case, project, editions, newest } | null`; `newestStanding(state, caseHeld): Edition | null`; `editionAt(state, ref)`; `isWithheldWhole(state, ref)`; `dayOf(state, instant)` in the team's zone.
- `entryAt(state, case, n): PublishedEntry | null`; `entriesOf(state, case)` generator, oldest first; `standingGiven(state, case): StandingGiven[]` (all that standingOf answers); `referred(state, case, entry)` = PLACED.refers parsed. **C must write `refers: { grant }` for a `standing_withdrawn`.**
- `shownFacts(state, ref)` (facts or null), `isWithholding(value)`, `namedIn(state, ref, name)`; `copyToCarry(heldDocument)`.
**filing.ts**
- `filingSeen(state, ctx, id): Seen | null` (null = `filing_unknown`); `filingHeld(state, id)` with no sight, for consumers; `filingsOfItem(state, item): Held[]` newest first; `seenOf(state, ctx, helds)`.
- `filingsSeen(state, ctx, case|null, below?)` generator, newest first; `filingsPaged(state, ctx, { case, stands, after, limit })` → `{ items: Seen[], next }` (`filings` itself).
- `Held`: filing, case, project, kind, item, suggestion, found, document (in force), filedOn, `states` (null once expunged), `kept` { edition, who, on, contests } (survives expunging), `acts`, `ended`, `takenBackBy`, `going`. `Seen` adds `held: HeldDocument | null`.
- `standsOf(state, held)`, `isSettled(stands)` (`record_only` is not settled: `declineFiling` and `prepareEntry` add it), `isOwedKind(kind, who)`, `owes(state, held)`, `seenAs(held)`.
- `barsOf(state, ctx, seen)`; `barsWhilePlacing(state, ctx, held)` for the consumer; `documentBars(state, ctx, document, sent)` for an owner's own disclosure or an order; `archivedAt(state, ctx, capture)`.
- `shownOf(state, ctx, seen): FilingShown`, `historyOf(state, held): FilingAct[]`, `pressureOf(state, held)`.
- `statedJudged(state, ctx, states, { document, own })` → `{ states, project }` or StatedRefused: ask it inside the transaction, pass on the `states` it answers. `own` = the filing restated, else null. `filedAlready(state, states, { document, own }): FilingId | null`. `partyRefused(state, ref, from, day?)` for a suggestion.
- `fileIn(state, tx, ctx, { states, project, document, item, suggestion, found }): FilingId`: FILING, STATED, act, session, MOVED. `filedAs(state, id): Filed`, after it.
- `actOn(state, tx, { filing, case, project }, callerOf(ctx) | { by, session }, act): void`: the one writer of an act, with its words, session and MOVED rows. Acts: `filed`, `restated` {states, document, reason}, `declined` {because, reason}, `taken_back` {reason}, `marked_pressure` {kind, note}, `unmarked_pressure` {note}, `placed`|`received` {entry}, `expunged` {of: "filing"|"pressure", ground, reason}. **C writes `placed`/`received` in the commit of the PLACED row, `by` the signer.** D expunges first, then writes `expunged`.
**Seams between sections**: door.ts `submissionOf(state, ctx, item)`, `submissionsWaiting(state, ctx)` (B, for A and E). prepare.ts `prepare(state, ctx, asked, day): Prepared` (C, for D). deleting.ts `deletionBody(state, ctx, asked)` (D, for prepare). placing.ts `placeAtOnce(state, ctx, signed, around?)`: D gives `around` = `commit => askHold(store, whole, hold => commit((tx, placing) => …UNDER_HOLD, STILL…))`; `stopIn(state, tx, placing, why)` (C, for D). removing.ts `underHoldIn(state, tx, what, ground, by, hold)`, built. still.ts `stillOpen(state, ctx)` (D, for E's items). `docket-late` is built over two `Feed`s: `removalsHeard` (still.ts, D), `conflictsHeard` (owed.ts, E). Stopped placings: E reads UNDER_WAY where `stopped IS NOT NULL`. Both feeds in handle.ts, `registerLateDisclosures` and DOCKET_ITEMS are built.
**What differs from the design**
- Order is `write_order` (the store's own) in append-only tables, not `n`; `n` stands in UNDER_WAY alone. STATED, REASON, NOTE are keyed (filing, place of their act), so `expunge(tx, STATED, { filing }, …)` takes all of a filing's; ACT needs no `words`. What must outlive the words is in ACT.what; ACT's `document` is the one in force, and STATED, REASON, NOTE have it as bundle column. FILING has no edition (it can change). A filing on two documents (a redacted copy) has rows of two bundles: ask `askHold` of the whole store there.
- Placement is told by the acts `placed`/`received`, so that it has an order among the endings; PLACED isn't read by `standsOf`.
- A filing whose entry was taken back and that was then restated for the record alone stands `record_only`.
- UNDER_WAY and PLACED also have `document`, `asked_sha256`; PLACED `carried`. CITED_TOLD has no id (its key does). Stopped rows of UNDER_WAY keep `upload` until it is abandoned: there is no PARTS_LEFT, which the package's CLAUDE.md still names.
- `covered` said of a document that is no redacted copy has no refusal: it bars as `home_to_cover`. `printed` given with no document is kept as null.
- `received` before the edition's day is refused for a response, a statement and a reaction. `archive_copy_missing` bars a reaction alone.
- `actOn` arms nothing: arm the scheduler yourself after the transaction.
**Tests**: `world(state, env)` in test/workers/world.ts; `node --test test/docket.test.ts` from the package. A part's file is `test/<name>.test.ts` beside `test/workers/<name>.cases.ts`.

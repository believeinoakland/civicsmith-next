# Wave 2, `substrate/ties`, `substrate/time`, `substrate/entities`: blind verification

Judged against the task, the three contracts, the canon entries they cite and the four standards. The packages' own tests were not run. "Probe" means a new case run in workerd against this code, from outside the repository. Paths are under `packages/substrate/`.

## Defects

**V1. A search tells of an event's place and status stated only by a document the caller may not see.** `time/src/searched.ts:187-240`, reading `time/src/events.ts` `eventView` (`where: json(row.place)`, `status`).
- `setWhere` and `setStatus` write the place and status on the event without the attestation that states them, so no sight can be applied to either.
- Probe: Bo sees an event through a testimony. Ann sets its place (an entity, "Quay 9") and its status (`canceled`) from a document restricted to her project. Bo's count of what concerns that entity goes from 0 to 1. His hit shows `concern: Quay 9`, `status: canceled` and the entity in `concerns`; a stated place would also match his words.
- Breaks: `TimePart` ("with nothing that tells of any other", `time/contract.ts`), v2aghh, m3nb22, p80hn5. `readEvent` leaked this before; the find read, its count and the promise are new. Keep the attestation of the place and of the status, as `CONCERN` does. The hidden-document case (`search.cases.ts`) holds its events with `where: null`.

**V2. An act of time that cites an attestation by its id is not judged, so a document withdrawn from use is newly cited.** `time/src/event-acts.ts:404` (`addParticipantRun`), `:295` (`setWhereNow` through `namedOrGiven`); `time/src/citing.ts` `mayAttest` answers `accept(false)` for a text.
- Probe: an event is attested by a document, which is then held out of use. `addParticipant` citing `att-1` is written, and so is `setWhere` naming `att-1`. The same `setWhere` with the same attestation given as an object is refused `document_not_in_use`.
- Breaks: task (a); 81qzj2; `time/CLAUDE.md` ("Every act that cites asks `kernel/record` first"). `addParticipant`'s codes lack `CitationRefused`. Untested.

**V3. A membership is recorded after its rule is turned off, on the version that turned it off.** `ties/src/evidenced.ts:285` (the test of `enabled`) and `:296` (the rule read again, `enabled` not tested), either side of the new wait on `mayCite`.
- Probe: `recordFileMemberships` and `editSystemRule` (off) at once. The membership is held, asserted by `file_containment` version 2, whose `enabled` is `false`.
- Breaks: the function's own promise ("With the rule turned off, it holds none"); w669qr. `ties/src/citing.ts` states the order this breaks. The wait is new with this change.

## Gaps

**V4. A mention chosen on a passage the record could not check is admitted without saying so.** `ties/src/derive.ts:289-293`: `mayCite`'s answer is dropped.
- Probe: the document's passages cannot be told of. `chooseMention` succeeds, and neither the connection, its `references` nor the search hit is marked. The derived connection citing the same reference is not marked either, though entities holds that reference as `unchecked`.
- Breaks: task (a) ("admitting 'undetermined' stated"); g89895; `ties/CLAUDE.md` ("marked `unchecked` where the fact is read"). The case "what cites it says so wherever it is read" calls `chooseMention` and checks only that it succeeded.

**V5. A proposal's `unchecked` mark is answered once and lost.** `time/src/proposals.ts:148-154`; no column in `PROPOSAL` (`time/src/tables.ts`).
- Probe: `proposeToTime` answers `unchecked: true` to the machine; `openTimeProposals`, which the member decides from, lists the proposal with no mark. Ties keeps it on a hunch and shows it.
- Breaks: g89895; ab57jr in effect.

**V6. Entities does not ask again whether a document is in use once its passages are read.** `entities/src/citing.ts:36-49`.
- Ties and time ask after the last answer, since use may be withdrawn while a text is read (`mayCite`). `kernel/record`'s `readPassage` judges use before it waits on the reader, so a document withdrawn meanwhile is still cited by `resolve`, `testify`, `addIdentifier` and `declareRelation`. The slot, a passage judge alone, gives entities no other way to ask. Found by reading.
- Breaks: 81qzj2; `UseReader`'s contract ("asked for at each use"). Either the slot also answers use, or `readPassage` asks again after its reader (another package's change).

**V7. A search shows a file membership a member rejected as if nobody had judged it.** `ties/src/searched.ts:168-218`; `TiesPart` in `ties/contract.ts`.
- Probe: a membership judged `rejected` is answered at C, `inferred: true`, with nothing of the judgment, while `Connection.judgment` carries it.
- Breaks: ypddrk and ab57jr in effect: a member's verdict on machine work is left out of the one answer that shows the work. Add a part for the verdict.

**V8. A derivation makes a new connection citing a document held out of use.** `ties/src/derive.ts` `deriveEntity`.
- Probe: two documents are resolved, one is withdrawn, then `deriveThrough` runs for the first time. It writes a connection, new to the record, citing a passage of each.
- 81qzj2 has no exception for a derivation, and the task excepts only reads of facts already held. `ties/CLAUDE.md` states the exception, but the contract, which is all another package reads, does not. Leave such a pair out, or state and settle it in the contract. Untested.

**V9. The refusals and the mark say less than the entries they cite.** `entities/contract.ts` (`PassageOutside`, `Unchecked`).
- 5fyehr asks for "the figure in the refusal" (a page past the last page); the detail names only the document. g89895 asks for "undetermined, at which level, and why"; the mark is a bare `true`, its reason only in a comment.
- The cause is `kernel/record`'s `PassageRead.holds`, a bare `true`, `false` or `null`, so another package must change first. Until then both citations claim more than the code does.

## Standard

**V10. One judgment is kept in two copies.** `ties/src/search.ts` and `time/src/search.ts`, 286 lines, byte for byte the same.
- Every dimension that answers a search will need the same comparison, paging, bound and cursor, and nothing but a sentence in each `CLAUDE.md` keeps the copies alike. No entry forbids a copy by name; rgtx4a (every change leaves packages conformant) cannot hold for two copies only prose ties. It belongs behind one contract below both (`found/query`, or a foundation of its own), which another package must take.

**V11. Comments left unwrapped where words were added.** `ties/contract.ts:131, 277, 505`; `ties/src/citing.ts:2`, `handle.ts:1`, `state.ts:2`, `tables.ts:23-24, 114`; `time/contract.ts:160, 256, 324`; `time/src/event-reads.ts:174`, `start.ts:2`, `tables.ts:26`; `entities/src/resolve.ts:195`, `state.ts:2`, `tables.ts:67`.
- Each runs past the 120 columns the rest of these files keep; the formatter does not wrap comments. Breaks: vg78jc (one format).

## Looked for and not found
- A search answer, count, page, cursor or bound that moves for a record out of sight, other than V1.
- A public document's record hidden because a hidden project also holds something on it.
- A due date counted at a venue the profiles do not hold, or at a kind with none stated: refused, and undetermined.
- A passage outside its document, or a document before release, admitted by an act given the passage itself.
- State kept between requests, a promise dropped, a clock or randomness not passed in, direct SQL, old ids, `TODO`s.
- The new columns ship with no migration step (h6t7f0); not a finding, since nothing is installed (`slices/BELOW.md`).

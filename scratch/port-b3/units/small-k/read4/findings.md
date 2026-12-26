# Read 4 of small-k, by weight

## 1. In a copy put back, a confidential removal is told, on a person, to those who couldn't see the removed document
- Where: packages/intake/withholding/src/passages.ts, `passageToldOf` (`isSeen`: `!purgedBundle && sawRemoved(ctx, wholeRestriction(...))`).
- Who, what: a lease limited to project DUES is expunged as confidential; its passage goes from a sent letter; the lease is purged; the team's copy is taken and put back. The record's `purged` table never leaves (`exportClass: "never"`), so `purgedBundle` is `false` there; the restriction went with the purge, so `wholeRestriction` is `null`, which `sawRemoved` reads as "seen by everybody". The `passage` row itself travels (`administrators_only`). A member outside DUES is then told, on a person or an organisation, that something went from the letter, and the day. That is the sign of a confidence that 3d7khy keeps from them. Before the purge, and after it in the first store, they were rightly told nothing.
- Broken: 3d7khy; the contract of `passageToldOf` ("`false` where ... a purge has since taken the document"); and that of `wholeRestriction`, which says `null` never means that everybody sees the thing.
- Sure: run. (ann in DUES, bo not): held [true, false]; purged [false, false]; put back after the purge [true, true].
- Smallest mend: a flag in `PASSAGE`, written as the passage goes: whether the source was limited then (`wholeRestriction !== null`, or already purged, which counts as limited). On the confidential ground the reader tells everybody only where the flag says it was not limited; else it needs a restriction that is still known and `sawRemoved`. The flag names no project, so the export says no more than now.
- Shape: none that others build on. A private table, which isn't on `main` yet, so its first migration step can be changed.

## 2. The point known: it is so, for the letter and for its copy
- Where: packages/intake/capture/src/filing.ts, `recordArrival`: both early returns (`hasGivenWay(...)`, `if (isCopy)`) come before `oweAttestations`, which alone calls `keepPlace` (packages/intake/attestations/src/attest.ts).
- Who, what: a member signed in at a source fetches again the letter that gave way, or its copy. No row is kept in `held_place`. When the letter is expunged later, `forgetPlacesOf` finds nothing for that place, and the sign-in remembered for the member there isn't destroyed, though the source may keep the letter's words there. A place kept from an arrival before the file gave way stays kept, so it is only the places of later arrivals. `intake/gathering` doesn't make up for it: it keeps places only for a page's parts and for what is cut.
- Broken: etn4a5; the contracts of `keepDocumentPlace` ("the one its arrival stated") and `fileDocument` ("the place it was fetched signed in at with them").
- Sure: run for the `isCopy` return: the same signed-in filing, through `fileUnchanged`, keeps the place on an untouched letter and none on one that gave way. Read for the `hasGivenWay` return.
- Smallest mend: have `intake/attestations` export the keeping of the place by itself (its handle holds `signIns`, capture has none), taking the document, the fetch and the place that the filing states, since the copy has no receipt; and call it in `recordArrival` before the first of the two returns. `oweAttestations` then keeps its own call, or loses it to that one. Don't call `oweAttestations` whole: it would owe a timestamp, and it throws for the copy, which may have no receipt.
- Shape: one export more; nothing that is there changes.

## 3. A package that forgets `about` tells the confidence, and nothing makes it notice
- Where: packages/kernel/passages/contract.ts, `NotedField.about?: "party"`; src/notes.ts, `if (about === "party" && !isToldOfParty(...))`.
- Who, what: a package that notes a field on a person or an organisation and leaves `about` out compiles, and `removedNotes` tells everybody who sees the letter, on that person, that something went, whatever the ground. Only prose in the contract says otherwise. It fails open, where everything else here fails closed.
- By contrast, `sees` forgotten is safe: `heldAndVisible` answers `false` for an id it doesn't know, so too little is told. `seenBy` is required in the type, so a package has at least to write `[]`; a row it leaves out of `rests` is caught by nothing, but then too little is told.
- Broken: 3d7khy, by the first package that forgets.
- Sure: read.
- Smallest mend: make it required, with a word for each: `about: "party" | "other"`.
- Shape: yes. No package on this branch calls `removedNotes`, but the worktree sm-b3-p1 already does in substrate/contracts, substrate/judgments and substrate/calendar, and each call there would need the word. Cheapest now.

## 4. Old words in a line of the body that begins like a computed field stay in the history
- Where: packages/kernel/record/src/expunge.ts, `COMPUTED` (flags `gmu`) and `goesWith`.
- Who, what: the expression takes the three fields' lines out of the whole of `bundle.md`, not of its front matter alone. A version written after `until` whose body has a line such as "last_updated: the lease ends in May, says Jane Roe.", gone from the live version, is held to say nothing more than the live one, and stays with those words.
- Broken: xr88q9, and the contract of `HistoryExpunging` ("in `bundle.md` beside the fields the record computes").
- Sure: run, over `onlyRemoves` with the same expression: such a version doesn't go. Rare in practice.
- Smallest mend: take the lines out of the front matter only (up to its closing `---`).
- Shape: none.

## 5. A paid mark on such a letter no longer cuts the address where the member cited it
- Where: packages/intake/sources/src/paid.ts, `addressOf`, which looks for the arrival's receipt under the capture that `heldDocument` answers. That is the copy now.
- Who, what: a member marks their own arrival as a paid result. For an arrival of the copy there has been no receipt since this change; for the letter's own arrivals the receipts are under the digest that came, so they weren't found before this change either. `addressOf` answers `null` and `cutCited` is skipped: the arrival's own row is cut, but the full address that the member gave as evidence, as a reason or as a public citation in `intake/sources` stays.
- Broken: pv4be6.
- Sure: read. The package is outside this unit; the second half is older than it.
- Smallest mend: take the arrival's address from `intake/capture`, which keeps it in the arrival's row, and not from a receipt.
- Shape: none, or one field more to read from capture.

## 6. A case is told to wait a day for a timestamp that never comes
- Where: packages/slice/case-evidence/src/ready.ts, `askFor`: `if (due === null && timestamps === "any") putOff = true`, which takes `null` for "one is held already".
- Who, what: `oweDayEndTimestamp` now answers `null` for the team's own copy too. On a day whose hours the case may not tell, whoever readies it is told that the rest is asked for once the day has ended. The next day `requestTimestamp` refuses with `teams_own_copy`, the refusal is dropped, and the lack stands, to be acknowledged as it could have been at once.
- Broken: no ruling; a false promise to the member.
- Sure: read; I didn't follow whether `one.own` can be the copy in every way a case names a letter.
- Smallest mend: have `oweDayEndTimestamp` answer the copy apart from one that is held, or have `askFor` ask `isTeamsCopy` first.
- Shape: the first changes an answer that case-evidence reads; the second changes none.

## Walked, and nothing found
- The copy brought in again by hand and twice, before and after the second copy: no receipt, no timestamp, an arrival with its giver statable (`recordGiver` goes by capture's arrivals, not by receipts); the letter itself brought in again has a receipt of its own.
- By a watch: `asking.ts` offers no validators for a letter that gave way, so a source isn't asked "unchanged since".
- `teams_own_copy` is told only to whoever sees a receipt of that digest at that document, who sees the document; another home that they can't see isn't hinted at.
- One act that took a confidential and an open passage: told only to whoever saw the confidential one. A document released before its removal: told to all, as all could see it.
- The slot unfilled, or a reader that throws: nothing is told on a party.
- A row and its mark: the same document, day and judges, with `sees` asked afresh for both.
- `until`: for a deleted bundle every version that names the document goes, those read in the copy too, as the contract says; a large file goes unless it is the same at the same path.
- `removed_note` with `read_in`: the table isn't on `main`, so no installed store has the older columns; it is exported, and so is the record's `replaced`, which gives the instants.
- `REMAINS` keeps digests only of files that wait outside the record.

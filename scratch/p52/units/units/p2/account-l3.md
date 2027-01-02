# P2, unit L3: a member's own file (slice/held-copies, edge/words)
On claude/br-p2-l1, after the merge of claude/br-p2-l2 (91da7e63fb). **No test was run. Read by nobody but its writer.** Type checks, biome, the key lists and Node's reader pass. Contract: 37,541 bytes of 100,000.

## `OwnerLocked.seen`, once a source's own rows went
**It doesn't answer for the row that went, and does for what decides who sees it.** Read in intake/sources, intake/inbox, substrate/people, intake/capture, intake/review, kernel/provenance:

| What went | `seen` of it | What stays, and tells who could see it |
|---|---|---|
| a detail (`detail`) | gone | its entry and its readers (`entry`, `reader`) |
| a consent's evidence | gone | the consent, whose entry it was, who recorded it |
| an item's content | gone | the item (`item`), unless it was cleared |
| a discarded knock that was cleared | item and content both gone | the locked row itself: a knock without a document is every member's |
| a document | gone | who gave it (`giver`, `item`); who could see it last: `bundleHistory` |
| a link from a source to a person | gone | `source_link_removed`, told to those it named |
| a note, an account's words, a receipt's giver, words that show a document genuine | gone | the document alone |
| a sender let go after their last item | gone | nothing: **nobody's** |

**Decided:** each locked row is held against these (`src/for-member.ts`), by a closed table of twelve tables with their columns. Every source, item and document that the row names has to be one that the member sees. Whatever isn't shown so is nobody's, and nothing says that there was any: an empty list and `own_file_unknown` are the same for who wasn't told, for what was nobody's, and for what never was. Of a document the member must besides be told already that a person gave it; seeing the document isn't enough, since the telling itself would say so.

## Other decisions
| | Decided | Why |
|---|---|---|
| Who is asked | every active member, by their context while away, with the first download; written in the transaction that writes that download | the design; no consumer and no scheduler are needed |
| Id | each own file has its own `LTAKE` id | so the item and the file's open part don't name the taking |
| Told | the member alone, of the offer and each step | telling the placer and administrators would say who may see a source |
| Stop | the member; and a stop of the taking, or the hold's release, ends it | |
| Time | made only while the taking is `open`; then 24 hours, then 7 days of its own | a member told on the last day could else hand over nothing |
| Suspended | with the taking (who asked or who agreed is gone) | the more careful |
| Who asked, and the administrator | may have a file of their own, as any member | in a small team they may be the only ones who see the source |
| What they may see | asked at the download, and anew before the last entry | |
| Fingerprint | the same `gaveWhole`; kept beside the download in a table that never leaves the team | `fingerprint` is exported, and would name the member |
| The file | `of: "member"`, `counts: null`, `dispute` only with the hold's sight, `making` by the same function | found/lawyer-file |
| `expungeFromTaking` | with L3, as design.md has it. For whoever may stop the taking, or may act on what the hold is on; no reason of its own is kept | |

## For Arch
1. Placer and administrators aren't told of a member's own file (1424 speaks of "a lawyer's file of locked copies"). Once the taking's time is over, only its member can still stop one that was made; a release still ends it.
2. Who asked or agreed is told, like any member, where something stayed out that they may see; 5qbxm3 says "the two are told only that the file may leave such things out".
3. **What a project's work wrote of a source** (a note, a step, a text that names one or a document given) goes into no file, the team's nor a member's: nothing tells here who could read it. It is counted in the team's. To give it, each of some fifty packages would have to say who reads a removed row. So too the record's own rows of a document, and its redactions.
4. On `main` administrators can open papers limited to an open project that they haven't joined (ai-sight.md, kernel/authority sight.ts:26; landing S). Until that is mended they are told of such a paper here too, and can have it in their file.
5. Every member is told of a discarded knock that was cleared under a hold, since every member could see it.

## The cases, act by act
Each in a file of its own with its `.test.ts`. Shared: `test/workers/own.ts`. By it, in all four:

| Act | Refusals read | Why it passes |
|---|---|---|
| `bring` with `limitedTo` | gathering's upload, as goes-in uses it | ann owns TIPS and DUES |
| `givenBySomeone` | sources givers.ts | ann brought it, as given; before any removal |
| `placeHold` on MINE | litigation-holds acts.ts | ann owns it; nobody else sees it |
| `expungeDocument`, confidential | withholding `expungeRun`; the judge | ann sees it; the hold is on MINE and the paper of TIPS, of DUES or of nothing, so it isn't covered; `aloneIn` answers `null`: locked |
| `askForLockedCopies`, `agreeToLockedCopies` | acts.ts | ann placed it, eve is another administrator |

**sources-told.** tip is limited to TIPS (ann, bo), due to DUES (ann, cy). Before a download: no own file. `whoIsTold` walks: each document's row has its id in the removal's ids, `givenBy` is true, and bo's `seen` has the `giver` row of tip alone. eve and dee see neither. The second download: `held.downloads` isn't empty, so nobody is asked. Each makes one (`offered`, since the taking is open), waits a day, and has one file, by the digest in `capture`. `dispute` is `null`: neither sees MINE.
**own-file, 1.** Ids: bo's own file, and a well-formed one of nobody. Door: `offered` and `waiting` are `own_file_not_ready`. `make`: lock after state, password before all (the door's). After the stop the taking is still open (made at its first hour), so `offered`; the second download's fingerprint is refused since a stop came after it began. eve stops the taking: over for bo and cy.
**own-file, 2.** Agreed at A, open from A+1 to A+8. cy makes at A+7, and at A+8 the taking is over and theirs ready. ann asks anew (the last is over). The release is seen before the last entry, by the sight of whoever asked.
**own-detail.** ann records it with cy as its only reader, and so isn't one. `isWritersAlone` is false, so no `own`; over the whole store: locked. ann, bo, dee and eve see the source by the open document and aren't readers: not told. One row goes in, and its evidence cites nothing.
**reason-removed.** bo: `taking_unknown`. Confidential: the hold's id lies in MINE, the hold is on MINE, so covered: `hold_in_place`. eve has a part; unlawful goes on under the hold; the second time the reason is `null` and nothing is removed.

Least sure, by reading alone: that text and arrivals of a paper are locked in its own removal (no case asks for them), and that nothing else of the settling is locked in own-detail (it expects exactly one row).

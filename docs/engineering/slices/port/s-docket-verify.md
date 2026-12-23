# `slice/docket`: blind verification

23 December 2026, branch `claude/s-docket`, at `a2631633`. Judged against the canon, `contract.ts`, the contracts below it and the four standards groups. "Probed" means a case of my own was run in workerd over the package's test world; the rest is read from the code. Paths are under `packages/slice/docket/`.

## Defects

**V1 · defect · `src/placing.ts:114-121`, `src/placing.ts:140`, `src/expunge.ts:109`.** A withdrawal, order or deletion stops every placing under way on its docket without asking whether the public docket took that entry already (`takenAt`, which `finish` asks). `expungeFromDocket` does the same. Probed from the state the package's own test calls "stopped after the public docket had it and before it was marked", followed by a withdrawal: the response is public as entry 1, yet `readFiling` says `to_place`, it is owed again, `placings` has no row for entry 1, so nobody is told who signed it, and it was placed a second time as entry 3. For a deletion there is an `await` between the two writes (`settle`, `askHold`), and a stopped one never tells whoever still holds the material. Breaks `18rb1g`, `6vd4ys`, `2dg6xp`, and "How it is built" in the package's `CLAUDE.md` ("asks first whether the public docket has the entry already").

**V2 · defect · `src/placing.ts:312`, `src/placing.ts:391-396`, `src/placing.ts:147-151`.** The same signed withdrawal, order or deletion sent twice at once: the loser finds its row gone, answers `entry_stale`, and `drop` deletes the `SESSION` row of the placing the other call settled. Probed: the first call answers `placed`, the second `entry_stale`, and the session table is empty. The contract says the same signed entry sent again "is answered as it stands"; `2dg6xp` wants the session kept.

**V3 · defect · `src/items.ts:262-288`.** The to-do for a stopped placing is put before every owner of the project without asking whether they see its filing. Probed: a large response is signed, its document is then limited to a project one co-owner is not in, and the placing stops. For that co-owner `readFiling` answers `filing_unknown` and `placings` is empty, but the item says `sign_again`, `why: filing_barred`, `place: filing`. Breaks `yw3b6b`, and the contract's header (a filing on an unseen document "answers as one that does not exist, and is in no count").

**V4 · defect · `src/standing.ts:18-32`.** `standingGiven` skips every entry an order withholds, a `standing_withdrawn` among them, so an order that seals the withdrawal gives the standing back. Probed: before the order `standingOf` gives `ended: { by: 2 }`, after it `ended: null`, and a response that came three days after the end is accepted as the holder's, and so is owed and must be listed. The contract leaves out the withheld entry, not its effect. Breaks `ta9082` (a later withdrawal covers future submissions).

**V5 · defect · `src/still.ts:133-147`, `src/conflicts.ts:49-57`, `src/owed.ts:105-110`.** A conflict is marked only on editions that stand as the consumer reads the feed, and the feed is never read again. Probed: an order seals the edition, a conflict is flagged and the consumer runs, a later order ends the hold; `docketOwes` then answers no conflict, and `untold` does not name `contradictions`. The same conflict on an edition never sealed is owed. Breaks `8p0q9n`, `ar00xf`, and `8ghvb1` (read as nothing owed).

**V6 · defect · `src/items.ts:360-362`, `src/items.ts:394-396`, `src/still.ts:188`.** Items for what still holds something removed are keyed by a running row number, which is in the id every reader is given. Probed: after one deletion one member is shown `docket-6:held-2` and another `docket-5:still-1`, so each learns how many other holders were kept, some in documents or projects they may not see. Breaks `m3nb22`; the contract says the item names the ground and the day "and nothing else".

**V7 · defect · `src/prepare.ts:242`, `src/placing.ts:140-145`, `src/tables.ts:85-87`.** `same` holds the whole words of a disclosure that answers nothing, and `stop` clears `text` but not `same`. Probed: after a withdrawal stopped such a placing, its words are still in `under_way`. No act expunges them. The comments ("Its words go as it stops", "nothing of what the entry said") say otherwise. Keep a digest instead. Breaks `2tmbhk`.

**V8 · defect · `src/filing.ts:286-288`.** `filings` takes as a position any filing's id without asking whether the call sees it. Probed: for a member who may not see the filing, `after: <its id>` is accepted, while an id that names nothing is refused as `position_malformed`. That tells the two apart. Breaks `yw3b6b`. `placings` (`src/placing.ts:445-452`) likewise takes the id of a placing that is left out for the caller, or of another case (read, not probed).

## Gaps

**V9 · gap · `src/inbox.ts:165-168`, `src/tables.ts:71`, `contract.ts:1631-1637`.** The reason an owner writes in `setClaimAside` is kept in `claim_aside`, exported, and no place of `expungeFromDocket` reaches it. Probed: the words stay with no act that removes them. `CLAUDE.md` ("Every member's words are in `STATED`, `REASON`, `NOTE` or `SUGGESTED`") and the header of `tables.ts:1-2` are wrong of it, and of `DECIDED.reason`. Breaks `9vk4q9`, `2tmbhk`. Closing it needs a new `ExpungedPlace`.

**V10 · gap · `src/expunge.ts:44-65`, `src/expunge.ts:163-175`.** Expunging a filing taken up from a suggestion leaves the same words in `SUGGESTED`, and the answer does not say so. Probed: the summary is still in `suggested`, and the answer is `{ stillInInbox: [] }`. The suggestion is no longer open, so no read gives the member its id to expunge it by. Breaks `2tmbhk`.

**V11 · gap · `src/placing.ts:140-145`, `src/placing.ts:543-547`.** Parts of a large file already put are dropped (`abandonCarrying`) only where the consumer itself gives up. Where a withdrawal, an order, a deletion or an expunging stops the placing, `stop` sets `upload` to `NULL` first, so nothing can drop the parts, even of a file being expunged as unlawful. Read, not probed. Breaks `abandonCarrying`'s promise in `slice/publication`, and `p5p0rd`.

**V12 · gap · `src/placing.ts:353-362`, `src/placing.ts:415-420`.** The answer to a signed text sent before is found by its digest alone and never compared with `asked`. Probed: the text of a large listing going on, sent to `withdrawEditions` with a withdrawal asked, throws a `TypeError` instead of answering `entry_differs`. A placed listing's text sent there would be answered as a withdrawal placed (read). Breaks the contract's `EntryDiffers`, and `19f91f`.

**V13 · gap · `test/workers/placing.cases.ts:433`.** The case "a placing on what only some may see is told to them alone" limits no document and asks nobody who may not see one: it shows only paging and two refusals. The rule in `placings` (`src/placing.ts:457-461`) is unproved, and V3 stands beside it. Breaks `c5whws`.

**V14 · gap · `test/workers/`.** Named nowhere in the tests:
- the bar `document_gone`, though the title at `placing.cases.ts:240` says "gone" (probed: it answers rightly);
- the item codes `contradiction_found` and `edition_owed`;
- the reason `sent_before`;
- of the codes `prepareEntry` and `placeEntry` pass on: `words_under_order`, `material_under_order`, `entry_misdated`, `file_being_destroyed`.

Nor is there a case of a placing stopped with parts of its file put, or of two calls at once.

## Looked at and found right

- An outsider's words and contact are in no row before a member files them.
- A sent item whose document was limited since answers `submission_unknown` to who may not see it.
- A filing whose document was expunged is still shown to who saw it, still owed, and barred.
- No two entries took one number in any probe.
- Every citation in `src/` and `contract.ts` carries its entry's present title. A search for TODOs, old ids and references to the old repository found none.

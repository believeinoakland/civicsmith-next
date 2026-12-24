# The docket's third reading, 24 December 2026

Both halves of the contract whole, by two fresh checkers. This branch is evidence and is never merged.

## R1-1, serious
packages/slice/docket/src/filing.ts:597 (cameWith, `taken`)

Another person's withdrawal can end the docket's duty to list the subject's own response. `cameWith` passes over only arrivals kept in `FILING.came`. A filing made from an inbox item keeps `came` null and is flatMapped away (line 600), so its arrival is never counted as taken. Probed in workerd (check-R1/workers/probe.cases.ts, case 1): a neighbor sends "We disagree." through the docket and it is filed by its item. The subject sends the same words by a doorbell knock; a member pulls it and files it from the document as the subject's response. The filing gets the neighbor's arrival, which is the first one and is already another filing's. When the neighbor's withdrawal is recorded, the subject's filing shows `sender_withdrew`, and `declineFiling` as `withdrawn` succeeds on it (`declined`, `withdrawn`). By the same choice of arrival, the subject's own withdrawal would not be seen, so their response could still be published.

Breaks: contract.ts fileToDocket (line 650: the first arrival "that no other filing on the edition is of"); contract.ts PlacingBar ("asked of the arrival it came by alone, whoever else sent the same"); canon 8p0q9n, jp8djv, 877fx6

## R1-2, serious
packages/slice/docket/src/filing.ts:607 (cameWith, `isPulled` ranked before the bringer)

A response whose sender has withdrawn can still be prepared for publication. The code passes over every arrival pulled from the inbox whenever any other arrival exists, before it asks who brought it or which came first. The contract states no such rule: it says the first arrival, one this member brought before another's. The code's reason ("What came through the inbox is filed as its item, as a rule") is not true of a doorbell knock, which `fileToDocket` can't take as an item, so it is always filed from its document. Probed (case 2): dee pulls a knock, ann then brings in the same bytes, and dee files the response from the document, stated as received that same day. The contract picks dee's pulled arrival, which is hers and the first; the code keeps ann's. When the knocker's withdrawal of everything is recorded, `readFiling` answers `bars: []` and `prepareEntry` prepares the entry. Nobody is told, and the sender's name and words can be placed.

Breaks: contract.ts fileToDocket (lines 648-652: "the first on the day it came or since that no other filing on the edition is of, one this member brought before another's"); canon jp8djv, 877fx6

## R1-3, defect
packages/slice/docket/src/filing.ts:543 (statedJudged)

A subject's public statement made before the edition was published can't be filed at all, so the docket never owes it. `isDay(states.received, dayOf(state, edition.publishedAt))` holds statements and reactions, as well as responses, to the edition's day of publication. For those two kinds `received` is the day the thing "was made public". The contract gives that lower bound "for a response to it" only. The published record's `entry_misdated` compares only the entry's own day with the edition's, so an entry could bear the earlier day. Probed (case 3): edition published 2026-12-22; a statement of the subject's with `received` 2026-12-19 is refused `day_malformed`, and one dated 2026-12-22 is filed. To list such a statement a member would have to state a false day.

Breaks: contract.ts DayMalformed (line 313) and FromOutside; canon 8p0q9n (any public statement by the subject that the team has captured and linked to the case), 8z96g9

## R1-4, gap
packages/slice/docket/src/filing.ts:470 (historyOf); also shownOf:448 and standsOf:266

The contract says of a filing's act that "A member's name is told to members alone" (contract.ts:850). `readFiling` and `filings` admit the assistant, and the code gives it `by` unchanged on every act, on the filing, on how it stands and on the mark of pressure. An `Actor` is a member's handle (`kernel/store`). `ctx.class` is asked nowhere on this path. Either the promise is wrong or the answer to the assistant is; as they stand they contradict each other.

Breaks: contract.ts FilingAct (line 850) against readFiling and filings ("Admitted to a member's session and to the assistant")

## R1-5, gap
packages/slice/docket/src/filing.ts:686 (whatOf, `Kept`)

After a filing is expunged, more of its statement stays than the contract says. `expungeFromDocket` promises that a filing then "keeps its id, its case, its edition, its kind and how it stood". The `filed` and `restated` rows of ACT also keep, in `what`, the day the response came (`received`, added by this change), whether it was from the subject, a holder or another (`who`), and whether it contested. ACT is exported and is never emptied by the expunging. The withdrawal check needs the day, so the contract should say that it and the others stay.

Breaks: contract.ts expungeFromDocket; canon d5kpaf (An expunging leaves a tombstone, never the content)

## R2-1, serious
packages/slice/docket/src/forms.ts:152-166 (isUnderOrder), used at packages/slice/docket/src/prepare.ts (made, `isShown ... isUnderOrder`) and packages/slice/docket/src/placing.ts (standsAgainst)

A document that a court order withholds is published again in its other form when the order names it by the docket entry that brought it, or by a file of the case file. isUnderOrder looks only at parts with `part.part === "material"`, so parts `entry` and `file` count as withholding nothing. The published record itself refuses only the same digest, so the document's other form goes through.

Probe run in workerd (check-R2/probe.cases.ts): a photo was carried on docket 1 as its covered copy (sealed fingerprint). An order was entered with `{part:"entry", entry:1}`. A response resting on the same document was then prepared and placed on another case's docket without refusal. readPublishedFile returned the ORIGINAL uncovered photo (1835 bytes). With the same order naming the material, prepareEntry answers `material_under_order`.

By reading, `{part:"file", path: <a copy of it>}` has the same hole. So does an entry withheld by two orders of which only the later names the material, since only `says.withheld`, a single order, is read.

The contract itself treats all three as naming a document: EntryTold.otherForms says "one it names by its `material`, by a file of it or of its copy, or by the entry that brought it", and namedBy in the same file resolves all three.

Breaks: contract.ts prepareEntry: "What brings a document that an order withholds under any fingerprint is refused as `MaterialUnderOrder`"; canon t5w5rx, 0dzqr5; publication's OrderedPart `entry` (its text, its captured copy)

## R2-2, serious
packages/slice/docket/src/forms.ts:63-84 (formsOf) with isUnderOrder at 152-166

Once an edition is deleted because a court ordered a document deleted, the docket no longer knows that the document is under that order, and publishes it again. formsOf finds an edition's fingerprints only through editionsNaming, which by its contract gives nothing for a deleted edition ("An edition deleted names nothing any more"). The order still stands, and nothing ended it.

Probe run in workerd: the edition carried a photo and an order with effect `delete` named its material. A disclosure resting on the same document was refused as `material_under_order` before the deletion. After deleteForCause on that order, the same disclosure was prepared and placed (state `placed`), carrying the photo's copy. Complying with the order therefore lifts the protection it asked for.

Breaks: contract.ts prepareEntry: "a document that an order withholds under any fingerprint is refused"; publication's CourtOrder: "Until an order is ended so, it stands"; canon h8z6wy, t5w5rx, mtb4xp

## R2-3, defect
packages/slice/publication/src/entry-format.ts:68-83; packages/slice/publication/contract.ts:777-784 and 818-829

This branch adds two required fields, `sealed` and `copy`, to every entry's `captured`, and gives the fingerprint and `carried` a new meaning. The format's name stays `civicsmith-docket/1`. The contract says "A change to a field or its meaning is a new one, and an earlier one is read as it was signed". The shape checker requires both fields, so any entry with a captured copy that was signed under `civicsmith-docket/1` as `main` defines it is now refused as malformed, and a citing team's copy cannot read it. Neither a new format nor a reader of the earlier form was added.

Breaks: packages/slice/publication/contract.ts DocketFormat; canon pmnrez (An older case document is read in the form it was signed in)

## R2-4, standard
packages/slice/publication/src/tables.ts:102-112; also packages/slice/docket/src/tables.ts (`filing`, `act`, `stated` and others)

The merged table `entries` gets a new column, `captured_named`, and an index by editing the CREATE of migration step 1 in place. There is no step 2, and no test against the previous shape. A store that already ran step 1 would lack the column, and appendDocketEntry, reachOf and casesResting all name it. The docket's own tables, merged on `main` under the same names with other columns and another mode, are likewise reshaped inside step 1. Other packages add `step: 2` for this (packages/slice/export/src/tables.ts:100, packages/slice/network/src/tables.ts:74).

Breaks: canon h6t7f0 (Every change to a package's tables ships with its migration); tools/template/README.md: "A change to a merged table is a new migration step"; harvest map §6 item 187

## R2-5, gap
packages/slice/docket/src/prepare.ts, filingSays: `states.kind === "court_order"` returns `filing_barred`; packages/slice/docket/contract.ts:1320-1323 and 1205-1207

`prepareEntry` with `{place:"filing"}` for a filed court order is refused `filing_barred`, whose promise is "`readFiling` says why". A court order with nothing against it has empty `bars`, so readFiling gives no reason, and an owner is told to look for one that isn't there. ListingAsked's `filing` also says that any filing goes to the shelf of its kind, and nowhere says that a court order goes only by `enterCourtOrder`. Found by reading; not probed.

Breaks: contract.ts FilingBarred and ListingAsked (`filing`)

## R2-6, standard
packages/slice/docket/src/filing.ts:1-3

The file's head says "Nothing else reads or writes these tables but `expunge`". There is no `expunge` module any more (it is removing.ts), and readings.ts also reads ACT (restingReader), so the comment misleads whoever relies on it.

Breaks: canon 253mer (A comment says how and why, never process, old ids, open work or members' words)

# What the fixer did with each, before the result was seen (923b092d)

p9-docket: of this check's 11 findings, 9 are fixed and 2 rejected (R2-3, R2-4). The earlier 13 stay fixed. Committed as 923b092d and pushed to claude/p9-docket. No pull request opened.

**Look at this first**
- Two commits on the branch aren't the unit's: ae072eae and beb30420 ("The compaction check…", in `tools/checks`). Neither the builder nor I reviewed them. Whoever lands the unit decides whether they belong.
- origin/main isn't merged in; a trial merge shows no conflict.

**Checks**
- `pnpm check packages/slice/docket packages/intake/sources` passes (66 tasks), and biome is clean on both. slice/publication and edge/words are unchanged since they last passed.
- No open notice stands in the way for docket, sources or publication.
- `canon merged --dry-run` would raise one notice, as before: slice/action, `FilingStated`.

**This check's findings**
- **R1-1** fixed: an arrival filed by its inbox item now counts as that filing's, so a neighbor's withdrawal no longer ends the subject's response. It needed one new function in intake/sources, `arrivalOfItem`.
- **R1-2** fixed: arrivals pulled from the inbox are no longer passed over. The choice is now the contract's: first since the day it came, the filer's own before another's.
- **R1-3** fixed: a statement or a reaction may be dated before the edition was published. Only a response may not.
- **R1-4** fixed in the contract alone. `FilingAct` said a member's name is told to members alone, yet `readFiling` admits the assistant and `FilingShown.by` gives it the name with no such limit. It now says that no public entry says who, and that whoever may read the filing is told. I found no canon rule keeping handles from the assistant, after two short searches only.
- **R1-5** fixed in the contract: `expungeFromDocket` now names what stays of a statement. That is whether it was from the subject, a holder or another (never the name), the day it came, where it was to go, and whether it contested.
- **R2-1** fixed: a document an order names by an entry or a file of it is refused in its other form too, and so where two orders hold it.
- **R2-2** fixed: the order's own row now keeps the documents each of its parts names, so deleting the edition no longer lifts the hold. A later order ending the hold still does.
- **R2-3** rejected: no case has been published, so the format changes in place, as it did before (`disclosed-contradiction-port.md`; `copy_deletion` was added under the same name). `pmnrez` protects documents already signed, and there are none.
- **R2-4** rejected: `slices/BELOW.md` (item 311) says "Nothing is installed anywhere… a table may simply change". It is later than item 187, and other units rejected the same finding on it.
- **R2-5** fixed in the contract: `FilingBarred` and `ListingAsked` say that a filed court order goes only by `enterCourtOrder`.
- **R2-6** fixed: the comment names `removing.ts` and no longer says that nothing else reads the tables.

**Tests:** one new case in `withdrawing.cases.ts` (R1-1, R1-2) and one in `copies.cases.ts` (R2-1 by a file, R2-2). Assertions added for two orders and an entry (R2-1), for R1-3, and for `arrivalOfItem`.

**Contract changes** (all "none" under Must act but `FilingStated`)
- This fix: intake/sources, `arrivalOfItem` new. slice/docket, comments only, on `prepareEntry`, `FilingBarred`, `ListingAsked`, `FilingAct`, `expungeFromDocket` and `fileToDocket`.
- The fix before: intake/sources, `withdrawnOf` changed and `ArrivalNamed` new. slice/docket, `fileToDocket` has one refusal fewer, and comments on `FiledAlready`, `PlacingBar`, `declineFiling` and `DOCKET_ITEMS`. slice/publication, the comment of `MaterialUnderOrder`.

**What stands from before (the coordinator's design)**
- `withdrawnOf` is asked of one arrival and still answers once the document is expunged. A response a member brings in keeps its arrival (`FILING.came`) and the day it came.
- The bar `sender_withdrew`, the item `response_withdrawn`, and closing as `withdrawn`, by an owner alone. The public docket says nothing.
- The earlier 13 (DESIGN, H1-1 to H1-6, H2-1 to H2-7): all fixed. H2-6 is in slice/publication: an order that goes without its copy isn't refused as `material_under_order`.

**Technical decisions, each with its tradeoff**
1. **A withdrawn response stays owed until an owner closes it.** Tradeoff: "owed" is said of something that won't be listed.
2. **What counts** is a withdrawal of everything, of a name or of the pseudonym.
3. **It reaches** what a member brought in from the day the filing says it came; where that is the day it was brought in, from that instant. Tradeoff: a letter received, withdrawn and only then uploaded in one day isn't reached if the exact time is stated.
4. **Which arrival:** as under R1-2.
   - **Known limit, stated in the contract:** if one member uploads the same letter from two people on one day and files them in the other order, each filing gets the other's giver, and a withdrawal then ends the wrong one. Closing it needs the filer to name the arrival, an added field. The coordinator may want to decide it.
   - Where every arrival is already another filing's, the filing shares one, since it came by no other.
5. **A later consent** to show a name to the public takes a withdrawal back (or to show the pseudonym, where only that was withdrawn).
6. **The same document may be filed again** once the first is closed as withdrawn, unless the withdrawal still reaches its arrival.
7. **New: what an order names is fixed as it is placed.** Tradeoff: the same bytes held as another document aren't looked for later, as `EntryTold` already said.

**The like cases, unchanged:** a withdrawal waiting in the inbox holds every response of the same bytes until it is recorded. After an expunging stops a placing, `sign_again` is still shown to its signer.

**Questions for Bob:** none new. The ruling followed is in the viewer as `qa60sa6pq`, on `jp8djv`. If he agrees, `8p0q9n` and `jp8djv` need words for it; nothing was folded.

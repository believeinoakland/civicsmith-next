w5-publication-contracts: done on paper, committed on claude/w5-publication-contracts (not pushed). Files: docs/engineering/slices/splits/contracts/slice-public-docket.ts, slice-publication.ts, docs/engineering/slices/port/owed/w5-publication-contracts.md. Nothing under packages/.

SIZES (bytes, formatted / bound): public-docket 83,870 / 86,203; publication 78,509 / 81,332. Two checkers each; neither over 90,000, so no further cut. The slot with its types: 9.3 KB (under the 14).
CHECKED: a script moved the text: of 165 items 164 stand in exactly one paper, 114 unchanged, 50 changed (list: cut.log; every edit old for new: edits.mjs). tsc over both papers with the papers of waves 3 and 4 in the contracts' place: no error in either. No test run; none applies. Scripts are in /tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-publication-contracts.

THE EIGHT CONFLICTS: 1 imports: made anew. 2 DocketFormat: main's (open until the first entry is signed). 3 EntryCapture: main's, with the branch's `null` archived copy of an order that goes without its copy. 4 CapturedAsSent: main's. 5 OrderedPart `material`: both. 6 the public statement: both; `ycvscw` keeps its place (a page fetched signed in may go as a redacted copy). 7 casesResting: the branch's; main's sentence that nothing here tells a sealed entry's document is gone. 8 FilePlace: the same words. A ninth git merged wrongly without a conflict: the type of a statement's copy is main's (`carried: true`, a cleaned copy allowed).

BEYOND THE TASK'S TEXT: Bob's item 606 (25 Dec, 04:53) and notice n7h0qgxn4 say "wave 5, contract first", so it is taken in: a document is deleted alone and the edition stays; an edition goes only for an order that names it whole. Item and page stand on origin/claude/sweet-fermi-nzrwtw, not on main yet.

CHANGED ITEMS, with users (nobody must act now; papers)
- EntryBody, DocketEntry: `document_deletion`, `response_withdrawn`; `deletion` for an order alone (docket, import, public-read, ui/published, words). DeletionGround, OrderEffect, OrderUnmatched, AlreadyDeleted: comments by 606.
- Stamp: `why` on `ordered`; arm `document_deleted` (public-read, ui/published). Move: `document_deleted` (inquiry's default covers it). CaseFile: `deleted`. publishedRemovedUnderHold: `material`.
- CauseUnknown gone, RefusalDetail loses `cause`, EntryFacts is `{ brings }`, letInAgain loses its cause, unlawfulOver answers the entry: the entry now names what it deletes.
- EditionRefusal, EntryRefusal: `bytes_unknown`, `numbers_unsure`; entries also `material_unknown`. nextDocketEntry: `numbers_unsure`.
- CaptureReader and anyFindingWithheld go to public-docket (the drawing had them in publication): their facts are there. PublishedList loses `docketOf`; readDocketPosition reads it.
- New: EditionsAsked and its types, registerEditions; barsOver, keepBytes, startNumbers, deletionsOf, editionStanding, withheldIn, orderOverFiles, entriesCarrying, entryTextOf, entriesStating, casesBringing, entryKeys, fileOfEntry (asked by publication); NumbersStand, numbersOf, settleNumbers; endOfGrant; in publication foreseeEdition, removedFrom, publishedPlaces.

NOTICES taken on paper (closed by the code's pull requests): nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n3vg8j359, npjqhxfv2, n7h0qgxn4, njm2e91yz, n4v0831jb, npwfm597n, nmywcqzx0 (nothing here is a source's). None raised.

TECHNICAL DECISIONS, each with its tradeoff
1. Same bytes, one document: the docket asks capture, by a reader the root fills, and keeps document and digest in one table for every published document. No caller has to pass anything. Tradeoff: the plain digest of a sealed original lies in the published scope, shown to nobody. The gap closes whole, since nothing was published before; an act whose sealed document's bytes nobody knows is refused.
2. An order's documents are found again at each judging, not kept. Tradeoff: queries for each standing order.
3. One entry deletes a document from one edition or every one through the newest, under whichever fingerprint each states. Tradeoff: another case needs its own entry.
4. A document's deletion takes its original, copy, text and containers. A table given from it to a calculation stays, withheld where an order names it, like the signed words (open as q9v5vr4zg; whoever is there may add this to it).
5. Which deletions wait is publication's, told by the slot in the entry's commit, not asked for downward as drawn: one holder.
6. Publication passes nothing on; users have the new names since wave 1. Only ui/published/src/docket.ts still takes three from the old.
7. removedFrom's `next` is the newest later edition that stands and from which nothing was taken. Tradeoff: it may skip the one directly after.

FOR WHO MOVES THE CODE (whole in the page, "Owes"): second handle: publication, docket, public-read, case-preparation (contract alone). Worlds that must start public-docket: case-drafts, docket, contradiction, import, inquiry, network, public-read, steps, restore, publication's own, tools/world; their starter goes in a new tools/world-published (Turborepo's circle). Order: two user jobs on main; the landing in one pull request (two pieces, app/plane, edge/words, slice/docket); a second for 606's items, `why`, removedFrom and response_withdrawn (two pieces, public-read, ui/published, edge/words). Main is whole at each. publication needs intake/withholding landed, for a type.

FOR BOB, to be raised by whoever lands this unit (one):
- On `krb8v7`: "When a team's Civicsmith is put back from an older copy, may it go on numbering a published case?" The copy can't know what was published after it was made, and would give the same number to another text. Options: (1) nothing of that case is numbered until an owner compares it with another copy, or says nothing later was published; later entries are gone on from; where a later edition is lost, the team begins a new case. Cost: one step for each case, and a court order placed since is shown again until an owner places it again. (2) Go on at once: two texts may bear one number. (3) Hide such cases until compared: readers lose them meanwhile. Recommended, and written: 1.
Nothing in the canon contradicts what was written.

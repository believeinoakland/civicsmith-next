# `slice/docket`: the 19 findings and the warnings, mended

24 December 2026. Findings: `check-1.md`, `check-2.md`, traced in `check-trace.md`. What others owe: `../p9-docket.md`.

18 of the 19 are mended. 2.M6 needs `intake/capture`.

## The 19
| # | What was done | Commit | Its like: where looked for, what was found | Test |
|---|---|---|---|---|
| 1.1 | A name with a hyphen no longer throws (`namedIn`) | ad95d0c0 | The only expression built from a value | filing |
| 1.2 | A reason or a note is told only to a call that may see, or could, the document its act stood on (`toldTo`) | ad95d0c0 | `readFiling`, `filings`, `markPressure`, `standsOf`, the reason for a visible address, suggestions: none left | filing |
| 1.3 | A redacted copy is known by how it came once its original is gone | ad95d0c0 | `mayStandFor`: a statement whose original is expunged can still take no keyless copy, as `CopyNotFitting` says | filing |
| 1.4 | Restating keeps the mark of a machine's draft | ad95d0c0 | `says` of an outcome and of a disclosure: mended. Left: a summary restated to `null` and later written anew has no mark | suggesting (the summary; `says` by reading) |
| 1.5 | `inPlaceOf` is `null` where unseen, and the link stays | ad95d0c0 | **Found:** `placings` named the filing of a public order to who may not see it. Mended in 86ffafef | filing; orders |
| 1.6 | `expungeFromDocket` says what can follow for a filing kept to the record | ad95d0c0 | The contract's sentence alone | None: no code |
| 1.7 | A holder's earlier response can be suggested | ad95d0c0 | `partyRefused`'s other caller gives the day | sending |
| 1.8 | A waiting withdrawal holds a response and its receipt | ad95d0c0 | Placing, a placing under way, a receipt. Not once it is recorded (below) | placing (86ffafef) |
| 1.9 | All rows of a filing go with its first document | ad95d0c0 | Every table of the package | filing |
| 2.S1 | A still-held item names only the projects its reader sees | 51d10c16 | Every item of the six kinds, against each rule of the reader | starting |
| 2.S2 | An order's owner is told of a document's other fingerprints; later listings are refused under either | 942f28b9 | Later acts: mended. **Found:** an order's own copy wasn't judged again at the commit. Mended in 86ffafef, by reading | copies; the case of an edition run once |
| 2.S3 | An order that names the carried file reaches what editions say | 1b8c1882 | `causesOf`, `restorable` in the docket: mended, by reading | publication: orders |
| 2.M1 | Why an address was left visible is kept, shown and expungeable | 942f28b9 | Whatever else is asked is in the entry or in `PLACED` | copies |
| 2.M2 | A copy held out of use is waited for, a week at most | 51d10c16 | The other codes don't pass with time | None: the test world's scanner can't wait. Not run |
| 2.M3 | An order without its copy names no archive copy | 942f28b9 | Entries that carry another file keep the address, and the owner is told (warning 3) | orders |
| 2.M4 | An entry's day is from the last entry's to today | 942f28b9 | Deletions go the same way; the days a filing states were bounded | placing |
| 2.M5 | `covered` may be said of a photo whose areas are covered | 942f28b9 | `ownSays` and `barsOf` | copies (`barsOf` by reading) |
| 2.M6 | Not mended: `intake/capture` has to say who else holds the bytes | - | A deletion made here finds holders by digest | - |
| 2.M7 | One item for each case that something couldn't be looked for | 51d10c16 | `citationsMoved`'s `untold` raises none, as its contract says | owing (a conflict that can't be read: not run) |

## The warnings (`warnings.md`)
| # | What became of it |
|---|---|
| 1 | Settled, 86ffafef: `beforeDeletion` tells of every other published copy of the document, in editions and entries. Test: copies; with an edition, run once |
| 2 | Not mended: `reaches` promises what an order withholds, and the end of a hold withholds nothing |
| 3 | Settled, 86ffafef, otherwise than first meant: the archive's address stays, as a published case gives it and tells its publisher; the owner is told by `EntryTold.pointsToOriginal`. Tests: copies, orders |
| 4 | Settled, 85ec24c7: `dropCarried` came with `main`, so `docket-placing` drops what was carried of a placing that stopped. Test: going-on; without the change three of its cases fail |
| 5 | Not mended: the contract promises the words the owner wrote |
| 6 | Not mended: no canon entry bars a retired or set-aside document |
| 7 | Settled, 86ffafef: a document captured from a public archive has the address there as its archive copy (`transportOf`). Run once and passed; no test is kept, since the test world has no archive page. A file cut from an archived container stays barred |
| 8 | Settled, 86ffafef: `source_protected` and `document_barred` say it also where nobody has said who gave the document |

## Contract changes of this round
The contract reader read each wording before its code, but for `PlacingShown.filing`, the sentence on `docket-placing` and that nobody has said who gave a document, which came at the end.

| Item | What changed | Canon |
|---|---|---|
| `DeletionTold.stays` | Other copies of the same document too, marked `cause` | `mtb4xp`, `3d7khy` |
| `EntryTold.pointsToOriginal` | New: the entry's address or archive copy may show the original | `vkn739`, `k8jkfx` |
| `FilingShown.archived` | One captured from an archive has that copy | `8ja28f`, `41fn5w` |
| `PlacingShown.filing` | `null` where the caller may not see it | `yw3b6b` |
| `PlacingBar` (`source_protected`) | Holds a response while a withdrawal waits; also where nobody has said who gave it | `jp8djv`, `877fx6` |
| `startDocket` (`docket-placing`) | Drops the file of a placing that stopped | `25dvvb` |
| `restateFiling`, `Pressure`, `FilingAct`, `FilingStated`, `NothingReplaced`, `expungeFromDocket` | Who is told an act's words; the mark; the link; what may follow an expunging | `72kdx3`, `711200`, `yw3b6b`, `d5kpaf` |
| `DOCKET_ITEMS`, `DocketOwesCode` | `not_looked_for`; only the projects a reader sees; what `intake/capture` can't tell | `8ghvb1`, `yw3b6b`, `3d7khy` |
| `EntryTold.otherForms`, `OtherForm`, `enterCourtOrder`, `prepareEntry`; `slice/publication`'s `OrderedPart` | A document under two fingerprints | `t5w5rx` |
| `PlacingShown.printed`, `ExpungedPlace`, `docketExpungedUnderHold` | Why an address was left visible | `vkn739`, `9vk4q9` |
| `OrderAsked`; `slice/publication`'s `EntryCapture` | No archive copy named without the order's own | `t5w5rx` |
| `PrintedDetails` | `covered` of a photo | `vkn739`, `k8jkfx` |
| `EntryDiffers`, `prepareEntry` | The days an entry may bear | `ta9082`, `8z96g9` |

## What isn't mended, and why
- **2.M6:** `intake/capture`'s feed gives neither the digest nor the other holders.
- **A withdrawal once it is recorded** no longer holds a response, and its owner isn't told. No call tells it; owed by `intake/sources`. The question below stands beside it.
- **Warnings 2, 5 and 6**, for the reasons above.
- **A summary's mark** is lost where it was restated to `null` in between (1.4).

## Question for Bob, to be raised by Port #9 (on `jp8djv`, with `8p0q9n`)
**What becomes of a response when the person who sent it takes it back before it is published?**

*Context.* The subject of a published case has the right to have every response listed on the case's public docket, under their name and whole. The team can't leave one out, and until it is listed it stays on the owner's to-do list. A person who gave the team something may also withdraw. While that withdrawal waits in the inbox, nothing that names them is published. Two of the rules now meet: once a member records the withdrawal, the docket still owes the response, and no rule says what the owner may do with it. Today the software doesn't even notice a recorded withdrawal of a response, so the owner could publish it without being told. That gap has to be closed whichever option you choose, by a small addition to the part that keeps sources.

*Options.*
1. **The withdrawal ends it.** The owner closes the response as "withdrawn by its sender". The team's record keeps that it came and was withdrawn; the public docket says nothing. *Cost:* readers never learn that a response came, so the list of responses is no longer complete, and a wrongly recorded withdrawal could hide a true response. One new reason for closing a response.
2. **The public docket says that a response came and was withdrawn,** with the day, and without name or text. *Cost:* where a case has one subject, everybody knows who it was, so it tells something of a person who asked to be left out. A new kind of public entry.
3. **It is listed all the same,** since it was sent to be listed. *Cost:* the team publishes the name and words of somebody who has asked it not to.
4. **It stays owed and can't be listed.** *Cost:* a task that nobody can ever finish, on each such case.

*Recommendation: 1.* The right to be listed is the sender's own, so they may give it up, and the team shouldn't be the first to make more of them public. Against a wrong record: only an owner of the project closes it, with a reason that members can read, and the same person may send a response again, which is then owed like any other.

## Workers of this round
Peak tokens from the transcripts; minutes from first to last entry. None was compacted.

| Role | Peak | Minutes | Compacted |
|---|---|---|---|
| mend 2.S1, M2, M6, M7: items | 288,000 | 8 | no |
| mend 1.1 to 1.9: filing | 313,000 | 10 | no |
| mend 2.S2, S3, M1, M3-M5: placing | 339,000 | 16 | no |
| contract reader (rules 11, 13 | 427,000 | 17 | no |
| lead (the whole session) | 443,000 | 120 | no |
| join the mends, last checks (when this was written) | 427,000 | 29 | no |

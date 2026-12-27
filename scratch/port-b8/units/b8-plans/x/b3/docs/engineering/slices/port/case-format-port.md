# The form of a published case, before the first is published

Branch `claude/s-case-format`, 22 December 2026, with `origin/main` merged in. Contract first: `slice/case-document`, `slice/publication`, `slice/public-read`, `tool/case-checker`, and two items of `kernel/store`, without which nothing published could be deleted. The format and the checks stay version 1 (`zsn27p`): no case is signed.

## What was done
1. **The hour (item 343).** An instant may be stated as its day (`CaseMoment`, `dayOf`). An unnamed source's material carries no archive copy, only the timestamp asked after its day, and `earlierTimestamp`; it is never a `document`. The check `hour_told` finds what would tell the hour (`src/hour.ts`; a field that holds an instant doesn't compile until judged there). The checker adds `tells_the_hour` and `earlier_timestamp_left_out`. A finding's signed text gives days alone, so one version keeps one text in every case.
2. **An edition deleted for cause (item 351).** An owner's `deletion` entry, on one of two grounds: a court order whose effect is `delete` and which reaches the edition, or material unlawful to hold. From that commit no read gives what it said. The consumer `deleted-editions` then destroys its texts, files, archives and an open archive upload, save what something standing carries. What stays: number, fingerprint, stamp, the entry, the key on the team's page, and "published there, since deleted" for each file. The next edition states it by number, digest and entry. Its opened seals are no longer shown. A stranger's case file checks as before.
3. **For content.** An observation's `source` is withheld where it relays somebody unnamed, and it is then graded as such (`qbvmsv` as it stands; `q4997mjtz` is with Bob). `nothingToClean` on a cleaned copy and on a workbook: the copy is then the file itself, and only then.
4. **Ids.** The case document already read a project's id as opaque alone; `readPulledPage` now does too. `recordsNamed` is the one list of fields that name a record.
5. **Words.** A case's words are called values, no exception, in the contract and `CLAUDE.md`.
6. **A register's row (`razm7v`, `p454x5`, whose notices arrived meanwhile).** It travels as `register_extract`, with the limit on its use beside it wherever it is shown; `extract_differs` holds what is quoted to its cells. No list of such rows can be a calculation's input or result.

## Contract changes, and who uses them
| Package | Items | Used by |
|---|---|---|
| `case-document` | new: `CaseDay`, `CaseMoment`, `dayOf`, `EarlierTimestamp`, `EntryRef`, `RecordNamed`, `recordsNamed`, `UseLimit`, `RegisterFile`, `RegisterExtract`, checks `hour_told` and `extract_differs`. Changed: every `at`, `Travels`, `Material`, `AttestationByDay`, `PreviousEdition` (a union), `WorkbookCalculation`, `writeFinding`'s text, `copy_outdated`, fixed words | publication, public-read, checker; contracts of content, case-drafts, import, inquiry (all typecheck) |
| `publication` | new: `OrderEffect` (`delete`), `DeletionGround`, `EditionDeleted`, `FileDeleted`, `FileBeingDestroyed`, `AlreadyDeleted`, `LinkToDeleted`, `EntryRef`. Changed: `EntryBody`, `Stamp`, `EditionStanding.deletedBy`, `ShownDocument`, `FilePlace`, `Move`, `editionsOf` (the digest), and the refusals of the reads | public-read; network (no change needed); inquiry's and import's contracts |
| `public-read` | new: `Deleted`, `feed.title_deleted`. Changed: the case, docket, feed, seals and fingerprint pages, `PublicRefusal` | import's contract; the edge |
| `case-checker` | `tells_the_hour`, `earlier_timestamp_left_out`, `register_file_not_compared`, the specification | import's contract; the edge's words |
| `kernel/store` | new: `deletePublishedFile`. `expunge` reaches the published scope on those two grounds alone | publication |

## Tests
Kept: all. One was replaced by a stricter one, and fixtures took the new shapes. The old code has neither these rules nor a deletion, so none was ported. Added: case-document 21, publication 10, checker 4, public-read 3, store 1. Last run, all passing: 168, 83, 116, 80, 174.

## Notices taken
- `case-document`: `n24kn7t5x` `n3qpsn9zc` `n1c5dwx77` `nqcrypmst` `nr9azrbr3` `nxdggfs31` `n6eggx060` `nm7107371` `ngm9rj5g4` `nj6g47qrr`
- `publication`: `n4hbnnmdz` `n6f0n0yf9` `n78cv5r6k` `nrxze3vrk` `n16bzf2ar` `n7cn7mg1h` `n3fw6byrf` `nap64am0k` `ng36wza85` `nkdjfj40w` `nkh287fbg` `nz3r51a4g` `ndhg2z2t2` `n398dj4wc`
- `public-read`: `n4qsf220h` `ngnrsgj43` `njs7591zy` `nwy2khyt0` `ne0gnswbs` `n1gxvxrm1` `n7fa672ce` `ndzfgdz6f` `ne5e8hrfa` `nkm5jxk3w` `nne43vseh` `nqxbks71k` `nvntwm9r0` `nz280skds` `nzrg12kpw` `n0jt9hf6f`
- `case-checker`: `nkt286x8g` `n3hfd887j` `n2yk071w2` `ntz0e3kt2` `nwajjkmjj` `nc2ra61z0`. Of `kernel/store`, `nyeq8dj57` alone.

Those of `kernel/ops`, `kernel/record`, the grammar and the store's file kinds change nothing here: neither package writes for a caller who is `away`, and no file store of theirs is a derived one. `t5w5rx`'s wording of item 357 (d) is what `edition` already reached.

## Decisions, each with its tradeoff
- **Another document's timestamp or archive address dated on such a day is a fault too,** since its file or address tells the second whatever the case states. *Tradeoff:* that document needs a later timestamp or save, or goes without. A member meets this refusal and the canon doesn't state it.
- **A time of the team's own act is judged within a day of it,** as zones differ. *Tradeoff:* some are cut that needn't be.
- **Deletion is of one whole edition by one entry.** *Tradeoff:* three editions with one picture need three signatures.
- **Nothing that carries a file of an edition being destroyed is committed** (`file_being_destroyed`). *Tradeoff:* a new edition with shared evidence waits some minutes.
- **The digests, paths and finding keys of a deleted edition stay in internal rows,** never shown, so a holder can be told that the team published a file. *Tradeoff:* a finding's key is made of words.
- **Opened seals of a deleted edition stay stored, unshown:** they hold ids alone.
- **A register's row whose file isn't in the case is unconfirmed, not missing,** as no supplied file could complete it. *Tradeoff:* the finding reads "Recreated", with the limit said beside it.

## Questions
- **Decided when landed (below, 1), `tk2hrm` with `wbh9js`.** A case published on the day an unnamed source's material came in shows, by its own publishing time, that the material was in by then. *Recommend:* warn before signing and let the member wait a day. *Now:* nothing stops or warns.
- **Technical, `t5w5rx` with `mtb4xp`.** A court may order one document deleted, and only a whole edition can be. *Recommend and built:* withhold the document at once, and let the owner delete each edition that carries it.
- **Technical, `mtb4xp`.** Cloudflare can restore a Durable Object to an earlier point (about 30 days, not verified here), so what was deleted may be recoverable that long. *Recommend:* say so to the owner.

## What others must know
- **`slice/content`:** `Relays` `"unnamed"` becomes a withheld `source` with a reason somebody must write; `Carried.same` is `nothingToClean`; `Carried` needs the register's extract.
- **`slice/case-preparation`:** picks the timestamp by how it was asked; cuts instants with `dayOf`; lists `materials` in an order that tells nothing; words a hop without a time; weighs the names in an extract; shows the publisher signed accounts and what others did.
- **`slice/docket` and the edge:** words for `deletion`, the warning that copies elsewhere aren't reached, `whereIs` first for what other editions carry, then `armCaseFiles`.
- **`slice/inquiry`, `slice/import`:** a leg on an edition `deletedBy` says so; the move `deleted` raises re-evaluation as `withdrawn` does. **`slice/registers`:** `RowExtract` maps to `RegisterExtract`. **Whoever writes publication's `OwnerRebuild`** passes over deleted editions.

## Fixes
After the blind verification (`case-format-verify.md`), 22 December 2026: 19 findings, all real. 18 are fixed whole, and V15 in part. The verifier's probes are now tests; they were not run against the older code again. V13 has only the test that every check is named, since the record judges it. The format and the checks stay version 1.

- **V1, fixed.** A time in words is judged within a day of a day the material came in, since a writer and a device go by their own clock. An archive's address stays by UTC.
- **V2, fixed.** The team's own words of what it did and chose are judged (`ownOf` lists them), as is a sentence whose time nothing it cites gives, and another document's title in the digits a device names a file by. What only a reader can judge is now listed in the contract: claims, questions, the case's title, a title in words, what others did, what a search asked.
- **V3, fixed.** The day a member vouched, and the one as of which an author is unknown, count as days it may have come in. Material that states no such day is itself a fault, with a timestamp or without.
- **V4, fixed in the type.** Somebody withheld, as a hop or as the author, stands only in material whose source is withheld. Nothing is lost: whoever wrote a document handed over unnamed is still named as its author.
- **V5, fixed.** Instants counted from 1970, days with parts unpadded or the year last, noon and other times in words, and four digits before the day where they open the text or a word makes them a time.
- **V6, fixed.** A receipt's id is found in one form of every letter and mark, however its parts are joined.
- **V7, fixed.** The contract says which: an earlier edition is never judged; the id is judged in words quoted too, since it gives the hour wherever it stands.
- **V8, fixed.** A timestamp dated on a later day the material came in is a fault, but for the day right after another, where it may be the one asked once that other had ended.
- **V9, fixed.** An archive's address is found wherever a case gives an address.
- **V10, fixed.** A derived connection's as-of date is a day (`2ydqg7`); an instant is refused as malformed.
- **V11, fixed.** Every day stated alone is marked `(UTC)`, and a page that has one says once what that means.
- **V12, fixed.** Marks must part two cells, and none may make another figure of them.
- **V13, fixed.** New record check `extract_misstated`, a notice left out among what it finds.
- **V14, fixed.** What an extract states of its register, its file and its standing bears out a sentence.
- **V15, fixed in part.** `deletedBy` states the entry's day and its ground, and a sentence may rest on both. The court's name is not stated: it is in the entry's reason, which a court order can withhold, so a sentence that names the court is still refused, and the page points to the docket.
- **V16, fixed.** `deletedBy` is an entry of the case's own docket, by its number alone.
- **V17, fixed.** Material from an unnamed source must stand under an opaque id, and a case that has any lists all its material in the order of the digests; both are `hour_told`. *Tradeoff:* what was taken in under an older id is captured again before it is published.
- **V18, fixed.** The seven places are tried.
- **V19, fixed.** The tests go by the words' keys.

### Contract changes
| Item | Why | Contracts that use it |
|---|---|---|
| `CustodyHop`, `CustodyHopByDay`, `ContentAuthor`, `ContentAuthorByDay` | V4 | none |
| `PreviousEdition` (`deletedBy` is `{entry, on, ground}`), the words of `recordsNamed` | V15, V16 | `slice/publication` (`NextEdition`) |
| `LegRests` (an as-of date is a day), in words | V10 | none |
| `RecordCheck` gains `extract_misstated` | V13 | `tool/case-checker`, `slice/case-drafts` |
| `hour_told`, `extract_differs`, `Material`, `caseEvidence`, in words | V1-V3, V5-V9, V12, V14, V17 | none by type; the checker's specification says the same |
| `FixedWordKey` gains `label.day`, `day.by_utc`, `deleted.*` | V11, V15 | none by name |

`slice/publication` builds the new `deletedBy` from the docket entry. Every dependent typechecks.

### Tests
The three changed packages, run once, all passing. `slice/public-read` and the other dependents are left to `ci`.

### What others must know
- **`slice/case-preparation`:** gives a function for `extract_misstated`; sorts `materials` by digest where any source is withheld; puts a document with a withheld hop in the by-day form; tells a member whose material has an older id to capture it again.
- **`substrate/obligations` and `substrate/traverse`:** a connection derived from obligations gives an instant as its as-of date, and `traverse` accepts one. A leg on it can't be published until it is made with a day, which both already accept.

## Landing, 22 December 2026
`origin/main` merged twice. Pull request 215 had meanwhile given `tool/case-checker` its own fault for a timestamp that could tell the hour. The two are one now: its name and type (`TimestampFault`, `tells_hour`, where this report says `tells_the_hour`) and its rule for a source with no receipt, by their own hops of custody; and this branch's days of the project and of an account's author, judged whatever day the case states. The tests of both are kept. The tree typechecks. Only the checker's tests were run again, since both sides changed its code.

**Changed here.** `slice/import`'s contract takes the deletion its own document foresaw (`import.md`, "Comes with"): `PublisherMove` gains `deleted`, `PublisherStanding` gains `deleted`, and an acceptance is raised as `deleted_by_publisher`. This team's copy stays. A docket item's code, `entry_deletion`, came by itself.

### Left for other packages
| Package | Change |
|---|---|
| `slice/publication`, with `slice/docket`'s code | `slice/docket`'s contract merged meanwhile, and asks for more than is built here: the copy a docket entry carries deleted while the entry stands (`{copyOf}`; `t5w5rx`), and what a deletion would still leave elsewhere. Its form names several editions, where an entry here deletes one, so it places one entry for each |
| `slice/inquiry` | A leg on an edition deleted: a condition beside `edition_withdrawn`, and what the leg counts for once the edition's text is gone |
| `substrate/obligations` | Nothing must change. A caller who wants a leg that can be published names a day |
| `slice/content`, `slice/case-preparation`, `slice/registers`, the edge | As listed above under each "What others must know" |

Two more notices were read and need no work: `ns610tk33` and `nqn19fnfg`, `m7q03v`'s list of what hangs on the alarm, which gained two lines of `slice/import`'s.

### Text for a harvest map §6 item
"**The form of a published case, fixed before the first is signed; an edition deleted for cause; what content asks of the form** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/case-format-port.md`)." Every decision listed there stands with its tradeoff. The chief ones:

1. **A case published on the day an unnamed source's material came in** (`tk2hrm`, `wbh9js`): the page says when it was published, so it shows that the material was in by then. The publisher is warned before signing, and can set the edition to publish the next day (`rab5ae`); nothing is refused. `slice/case-preparation` shows it. *Tradeoff:* a publisher in a hurry can go on, and a reader then learns the latest hour it could have come. The page's time is a rule of the public frame, and a refusal could hold back an urgent case.
2. **Another document whose timestamp or archive address would tell the hour is refused with the case** (`tk2hrm`). *Tradeoff:* it needs a later timestamp or save, or goes without.
3. **The team's own acts are judged within a day of the material's,** as clocks and zones differ. *Tradeoff:* some times are cut to days that needn't be.
4. **Material that would tell the hour by its id or by its place in a list:** an opaque id, and all material in the order of its digests. *Tradeoff:* what was taken in under an older id is captured again before it is published.
5. **One entry deletes one whole edition** (`mtb4xp`, `t5w5rx`). An order to delete one document withholds it at once everywhere, and the owner then deletes each edition that carries it. *Tradeoff:* three editions with one picture need three signatures, and an edition goes whole for one document.
6. **A new edition that shares a file with one being destroyed waits** until that is done. *Tradeoff:* some minutes.
7. **Digests, paths and finding keys of a deleted edition stay in internal rows,** never shown, so that a holder of a file can be told that the team published it. *Tradeoff:* a finding's key is made of words.
8. **The owner is told that Cloudflare may be able to restore what was deleted for a time** (about 30 days, not verified). *Tradeoff:* a deletion that isn't final at once, said plainly.
9. **A register's row whose file isn't in the case is unconfirmed, not missing** (`razm7v`). *Tradeoff:* the finding reads "Recreated", with the limit beside it.
10. **An imported edition that its publisher deleted stays here,** marked, and its acceptance is raised as after a withdrawal (`mtb4xp`). *Tradeoff:* a team may go on holding what is unlawful to possess until a member expunges it; whoever accepted or watches is told.

### For Bob
Nothing to ask. Decision 1 changes what a publisher sees, and is told to him in a line.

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
- **For Bob, `tk2hrm` with `wbh9js`.** A case published on the day an unnamed source's material came in shows, by its own publishing time, that the material was in by then. *Recommend:* warn before signing and let the member wait a day. *Now:* nothing stops or warns.
- **Technical, `t5w5rx` with `mtb4xp`.** A court may order one document deleted, and only a whole edition can be. *Recommend and built:* withhold the document at once, and let the owner delete each edition that carries it.
- **Technical, `mtb4xp`.** Cloudflare can restore a Durable Object to an earlier point (about 30 days, not verified here), so what was deleted may be recoverable that long. *Recommend:* say so to the owner.

## What others must know
- **`slice/content`:** `Relays` `"unnamed"` becomes a withheld `source` with a reason somebody must write; `Carried.same` is `nothingToClean`; `Carried` needs the register's extract.
- **`slice/case-preparation`:** picks the timestamp by how it was asked; cuts instants with `dayOf`; lists `materials` in an order that tells nothing; words a hop without a time; weighs the names in an extract; shows the publisher signed accounts and what others did.
- **`slice/docket` and the edge:** words for `deletion`, the warning that copies elsewhere aren't reached, `whereIs` first for what other editions carry, then `armCaseFiles`.
- **`slice/inquiry`, `slice/import`:** a leg on an edition `deletedBy` says so; the move `deleted` raises re-evaluation as `withdrawn` does. **`slice/registers`:** `RowExtract` maps to `RegisterExtract`. **Whoever writes publication's `OwnerRebuild`** passes over deleted editions.

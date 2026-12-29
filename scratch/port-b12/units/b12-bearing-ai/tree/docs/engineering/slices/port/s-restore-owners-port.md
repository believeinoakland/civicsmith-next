# Putting a copy back whole: what each package rebuilds, who gets in first, and imported cases' files

22 December 2026, branch `claude/s-restore-owners`, over `main` at `6c3263e5`. All 97 packages type-check. Biome is clean on what changed. The tests of the 15 packages whose code changed were run once at the end and pass; `kernel/store` changed in types and comments alone, so its were not.

## 1. Every package that keeps tables
Every declared table is of one of three kinds, and `restoreUnready` in `whole.cases.ts` (below) shows none unnamed. Exported rows are written back by the store. A table that never leaves is named by `readCopy`.

| Package | Offers | What it does |
|---|---|---|
| `kernel/record` | `recordRebuild` | `edges` from the documents, `removed` from the deletion record, in every scope and project |
| `substrate/time` | `timeRebuild` | `event_when`; `settled_stage` is left to the next scan |
| `slice/publication` | `publicationRebuild` | `namings`, `rests`, `words`; `archiving` and `destroying` begin again |
| `slice/public-read` | `publicReadRebuild` | `kept`: the keys' copy at once, the rest by its consumers |
| `slice/guides` | `guidesRebuild` | `standing` |
| `slice/network` | `NETWORK_REBUILD` | `positions`, `gathered`, `purged`, `editions`: its consumer reads the feeds from their start |
| `slice/bias` | `biasRebuild` | draws the key of its positions; without it, a list of debts would have thrown (read in the code, not run) |
| `slice/looks` | `looksRebuild` | as merged |
| **`intake/capture`** | **owed** | `page_plan`, `link`, `digest`, `companion`. **Nothing can be put back until then** |

Nothing derived, and nothing they can't do without, so no rebuild: `kernel/authority`, `credentials`, `instance`, `provenance`; `substrate/analysis`, `contracts`, `entities`, `judgments`, `money`, `norms`, `obligations`, `organisations`, `ties`; `slice/ai-accounts`, `export`, `restore`; `intake/fetch`, `intake/sources` (nothing of it leaves). No tables: `kernel/scheduler`, `substrate/law`, `policies`, `standards`, `traverse`.

Four faults a copy put back would have had, now fixed:
- **Every receipt with a giver threw** when read, since givers never leave. It now says so (`GiverNotCarried`).
- **A place kept in the change feed** would have been read under another key. The key and the last numbers given (record, provenance) now travel for administrators only.
- **The installer's claim** could make a second founder.
- `kernel/authority` and `slice/ai-accounts` ordered ties by the engine's row number, which no export keeps.
- **Also found:** `kernel/authority` and `slice/public-read` both named an op `declare_stake`, so no composition root could start both. Public-read's is now `declare_team_stake`.

## 2. Who gets in first (`9w0rm1`)
`kernel/credentials` `firstEntry`; `slice/restore` `firstInChoices`, `letFirstIn`, `letInNotices`; `tool/team-copy` `let-in <handle> --to <address> --reason <text>`. The one-time password is a reset link, good for 7 days, answered once. A new one ends the last. It takes a reason, no rung being assigned it, and is refused once an administrator has a password.

## 3. Files of imported cases
A fourth kind in `NamedBytes.files` and `ExportedFiles`, through export, restore and the program. As with captured files, one given for a copy since given up is removed. `slice/import` needs nothing more of them.

## Tests
The old program had none of this: kept 0, dropped 0. **Added 16:** record 2, authority 2, credentials 2, bias 2, provenance, time, guides, publication, workers-test, team-copy 1 each, restore 2. `whole.cases.ts` puts back, by the real ops, a record holding rows of all eight packages that offer a rebuild, compares every table, and signs the founder in. The other cases compare every table of the one package after its own acts (`tools/workers-test/copies.ts`, new: `takeCopy`, `putBack`, `rebuilt`, `differing`, `holding`). **Not shown:** intake's packages; a real edition in `whole.cases.ts` (its text is made up there, and real in publication's own case).

## Contract changes

| Item | Change | Used by |
|---|---|---|
| `kernel/store` `NamedBytes.files`; `deleteFile` (promise) | `ImportedFiles` | every `*_READINGS`; nothing to do |
| `kernel/record` `RECORD_PACKAGE` (promise) | key and last position travel | none |
| `kernel/provenance` `Hop.who`, `Hop.asserts.locator`, `Receipt.source`; `GiverNotCarried`, `InHandNotCarried` | may be `null` or "not carried" | `slice/looks`, `intake/capture`, `fetch`: compile unchanged; whoever shows a receipt (`slice/case-preparation`, `slice/content`) must word it |
| `kernel/authority` `claim`, `installClaim` (promises) | refused where a founder is held | the composition root |
| `slice/export` `ExportStart.imported`, `EXPORTED_FILES`; `slice/restore` `RestoreStart.imported`, `firstEntry` | added | the composition root |
| `tool/team-copy` `TeamCopyWordKey`, `TeamCopyWords` | `program.may_enter`, `program.let_in`, three `refused.` keys, `{password}` | the edge |
| The rebuilds of part 1 | added | the composition root |

## Notices taken
- **Met by code:** `n32bbcs4q`, `ncra30cpw`, `nbgqnmaj4`, `nv41cht7e`, and `9w0rm1` (`nsfwywk7s`, raised on export; it asks nothing there).
- **Read, nothing to do:** store `n4drqne4q`, `n098zfd91`, `n57xpwyvq`, `n6d5t1rk1`, `ndagsstrp`, `n6zx3atwv`, `ngqtss75h`; record `ntm6x2nf6`, `nf219f9cw`, `nbd797j8g`; provenance `nyes83nz5`, `nm13z035g`, `nbqrd45bz`; restore `n82b6rcwf`, `nvxbjsc9z`; export `n9y8f46da`; team-copy `nb5aqd84j`.
- **Left open, not judged here:** the others on authority, credentials, provenance, export, restore, time, guides, bias, publication, network and public-read, most of them on `kernel/ops`' and publication's contracts; those on `slice/ai-accounts` (item 376); `nwq9rm7f3`, `nzepajpa6`, which wait for `slice/registers`.

## Decisions (technical), with tradeoffs
1. **Keys and counts travel, for administrators only.** *Cost:* an export tells how many receipts and removals there were. Restarting past the last carried number would give a purged one twice.
2. **What only the clock does begins again,** rather than being copied. *Cost:* work done once more.
3. **A receipt whose giver was not carried counts as attested,** so such a document can still be published. *Cost:* the new copy can't say who gave it.
4. **The founder who still administers must be the one named** (`founder_first`), as the canon's words have it.
5. **A cited record purged in the week the copy was taken may still have a line in that week's seal,** since no copy tells what was purged. *Cost:* its id could be opened later.

## Questions
1. **Bob's, on `9w0rm1`:** a founder who is still an administrator but can't be reached, where the old Civicsmith is lost, leaves nobody able to get in. *Recommend* the operator may then name another administrator, with a reason all of them are told. Built as the canon says now; it is one line in `first-entry.ts`.
2. **Technical:** `kernel/credentials` and `slice/restore` should have `implements` links to `9w0rm1`. *Recommend* folding them.

## Owed by others
- **`intake/capture`:** its rebuild. The work is asynchronous and `rebuild` is not, so it should mark each document due (`derive_due`) and leave it to the consumer. `part` is ordered by `rowid` (`parts.ts`, 379). The last number of each `AUTOINCREMENT` table is lost where its newest row was purged; **`intake/fetch`**'s `attestation` too. `removalHolders` answers none in a copy put back.
- **The composition root:** the rebuilds, the two new inputs of export and restore, `firstEntry` to `slice/restore` alone, and no other call while `restorationUnderway`.
- **The edge:** the new words, and `letInNotices` in an administrator's queue. **`dist/installer`:** a copy meant to be put back may have its claim installed.

## Fixes
23 December 2026, from `s-restore-owners-verify.md`: 6 fixed, 0 rejected. No contract item changed. The tests of the seven packages changed were run once and pass.

- **V1, fixed.** `project_setting` (a project's keep-away, the checks it requires, the AIs it allows) now travels for administrators only, as the team's does. Part 1 above was wrong to say `slice/ai-accounts` held back nothing it can't do without. Case: `put-back.cases.ts` there.
- **V2, fixed.** `biasRebuild` draws the key where a set or a debt is held. A copy with neither still gets none.
- **V3, fixed.** Custody notes that were withheld and are not held read as `null`, not as the empty text. A hop that never had notes is stored as such, so it is told apart.
- **V4, fixed.** `entered` is read for every naming in this copy, and counts for the one whose link was open then: a password chosen after the next naming came by another link. No password is ever removed, so nobody named had come in before.
- **V5, fixed by the first of the two ways offered.** Where no count travelled, the record's positions go on past the greatest position held, and provenance's receipts past the greatest number a receipt or determination holds. Refusing the copy would go against `NotCarried`, whose `withheld` tables are put back empty and named.
  *What it can't mend, in a copy taken by an earlier build only:* the number of a newest row already purged may be given again; a place kept in a feed is not read, its key being lost; the feed answers nothing until the first new change; removals are numbered from 1, since none of their rows travels; and a project's keep-away is absent, which `readCopy` names as `withheld`.
- **V6, fixed (tests alone).** Over real credentials, naming a second administrator ends the first one's link. Votes to remove an administrator and to add an owner, cast before the copy was taken, count in the new copy, and the reason recorded is still the first voter's.

## Landing
23 December 2026. `main` was merged in twice; the only conflicts were in documents, where both sides stay. All packages type-check. The tests of the packages both sides changed (authority, credentials, record, time, bias, export, network, public-read, publication) pass, and those of `slice/restore`, whose support no longer registers the edge kind `cites`, now the record's own.

- **`intake/file-safety`** merged meanwhile. It keeps no table made from others, so it owes no rebuild of its own.
- **`intake/capture`'s rebuild is more than part "Owed by others" says,** so it was not made here and needs a unit of its own (read in the code, not run). (a) `file` and `file_given` never leave, so in a copy put back the clearing knows of no file, and file safety, which learns of files by that feed alone, would scan none: no document would come into use. Each `held_file` must have its row and be given again. (b) A page made again without its `page_plan` is planned afresh and would show no part as held, though `part` lists them: the plan must be made from `part`. (c) Then the four tables, by marking each document due.
- **`fleet/archive-worker`'s tests, fixed since they stopped `ci` twice, on two cases.** This unit changed nothing there; both causes were in the tests. A case that reads an archive itself for over 5 seconds went on by a connection the image had closed meanwhile (tried apart: 2 of 4 such requests fail, and 0 of 8 once the loop has turned). The case of a caller that leaves timed a whole listing after the reader was already free; now it times the reader alone, by the same bound.
- **Notices.** Beside those above, the ones on `kernel/ops`' `CallContext` and `DoorRequest` were read for the packages changed here: they add what a member's browser sent beside its name, which none of these packages reads. Nothing to do. Those on `RunSubject` and on the contracts of publication, basis and case-document stay open.

## For harvest map §6

Recorded as item 386. (d) is as first built; Bob's item 381 replaced it, and `s-first-in` built that.

**Putting a team's copy back whole, and who gets in first, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-restore-owners-port.md`). It carries out item 367 (c). (a) *The change feed's key, the last numbers given, and a project's own AI settings travel in an export, for administrators only.* *Tradeoff:* an export tells how many receipts and removals there were, against a number given twice and a keep-away lost. (b) *What only the clock does begins again.* *Tradeoff:* work done once more. (c) *A receipt whose giver was not carried counts as attested, and says that the giver was not carried.* *Tradeoff:* the new copy can't say who gave a document, against documents that could no longer be published. (d) *Where the founder still administers the team, they must be the one named* (`9w0rm1`). *As first built; item 381 replaced it:* another present administrator may be named, with a reason. (e) *The one-time password is a link good for 7 days, answered once; a new one ends the last; naming takes a reason, and is refused once an administrator has a password.* *Tradeoff:* a mistaken naming, once used, is undone only by the administrators. (f) *A cited record purged in the week the copy was taken may still have a line in that week's seal.* *Tradeoff:* its id could be opened later, against a copy that tells what was purged. (g) *A copy that carries no counts is accepted, and counting goes on past the greatest number it holds.* *Tradeoff:* the number of a newest row already purged may be given again, in copies of builds before this one alone. (h) *The public door's act is named `declare_team_stake`,* since authority already had `declare_stake`. Folded: `implements` links from `kernel/credentials`, `slice/restore` and `tool/team-copy` to `9w0rm1` (`cpv4aygtb`).

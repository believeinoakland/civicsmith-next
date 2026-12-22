# Leads in a full export: harvest map §6 item 348 (c)

22 December 2026, branch `claude/s-export-leads`, over `main` at `44567ead`. Canon `awqq55`. A full export takes each lead shared with a project, with every look made on it; leaves out private ones; says so; and tells each author.

## What was done

- **`slice/looks`.** Every lead stays in five tables that are never exported. When it is first shared, its rows are written once more into five that are (`shared_lead`, `_words`, `_look`, `_look_words`, `_answered`), and again at every look on it; an expunging reaches both. `lead_share` and `share_reason` became exported. `looksRebuild` fills the first five from the others once a copy is put back. `leadsLeftOut` counts one member's leads left out, as of given instants. Leads shared before this are written over when looks starts. All in `src/shared.ts`.
- **`slice/export`.** `registerLeftOut` (a slot); `ExportManifest.leftOut`; the op `leftOutNotices` (`export_left_out`), for a member's own session. The instant the settling table's first page is taken is kept in `left_out`, never exported.
- **`slice/restore`.** `CopyRead.leftOut`. **`tool/team-copy`** says it in `take`, `check` and `put-back`, by `left_out.private_leads`.

## Tests

All pass: `slice/looks` 103, `slice/export` 88, `slice/restore` 40, `tool/team-copy` 16. In `slice/export` two cases failed on the full run for the tests' own figures (one more op to set aside; an instant that was the end itself), and their two files were run again. Every package that depends on `slice/looks` type-checks; Biome is clean.

- **The old code** left every lead out, so there was nothing to port: kept 0, dropped 0.
- **Added 11:** 5 in `looks` (`leaving.cases.ts`), 5 in `export` (`left-out.cases.ts`), 1 for an event put off. **Assertions changed:** which tables never leave; two lists of markers, each now with the second row's; what the program prints; a manifest without `leftOut` is malformed.
- **Not shown:** real `slice/looks` with real `slice/export` and `slice/restore` in one test. Looks' cases use `kernel/store`'s reader and writer of every table.

## Contract changes

| Item | Change | Used by |
|---|---|---|
| `slice/looks` `LOOKS_PACKAGE`, `shareLead` (promises) | what leaves of leads | none names it: `intake/*`, `slice/following`, `operations`, `registers`, `steps` use other items |
| `slice/looks` `PrivateLeads`, `LeadsLeftOut`, `leadsLeftOut`, `looksRebuild` | added | the composition root |
| `slice/export` `ExportManifest.leftOut`, `LeftOut` | added; the form stays 1, nothing being installed | `slice/restore`, `tool/team-copy` (done) |
| `slice/export` `LeftOutCode`, `OwnerLeavesOut`, `LeftOutRegistered`, `registerLeftOut`, `LeftOutNotice`, `leftOutNotices` | added | the composition root, the edge |
| `slice/export` `ReadingFault`, `takeRendering` (promises) | a settling table that doesn't travel is `undeclared`; an event put off | none |
| `slice/restore` `CopyRead.leftOut`; `NotCarried` (promise) | added | `tool/team-copy` |
| `tool/team-copy` `TeamCopyWordKey` | `left_out.private_leads` | the edge |

## Notices taken, to close with the pull request

- **`slice/export`:** `n9r90410m` (`awqq55`, this change). `nefzngzhg`: an event put off is now given no day in a standard's own fields. The rest ask nothing of it: `nbfbqwxq1`, `nf18gqwc0`, `nqryjbk73`, `nx5qcggce`, `n32bbcs4q`, `n3hhf0yfq`, `n85r7th30`, `n8y0n4sya`, `ncmzcc9z9`, `neabdhw6j`, `nm7d6vnkv`, `nx62bk2am`; and, only moved in the canon, `n66r0m1n0`, `n6msrvvr4`, `ncb7jdayc`, `nfgx93p55`, `njmm00t5r`, `nqar2mgkp`.
- **`slice/restore`:** `n9evtt7vc` (`v0y95w`: cited, and `CopyRead` says what is left out). Only moved: `n7ctc5thj`, `negadd93z`, `nrm5ntxj7`, `nypy4wmt8`.
- **`tool/team-copy`**, only moved: `n1mmt9717`, `n8yjx6ckv`, `nq6e1nyd3`, `nve1h52cd`.
- **`slice/looks`:** `nbjcfg2ee`, only moved. Its other 13 were not taken; they are left for whoever has `claude/s-capture`, which changes the same package.

## Decisions, each with its tradeoff

1. **Tables of their own for what leaves,** as `looks-port.md` foresaw, not a filter on rows in `kernel/store`. A marker or a page of a private lead then can't leave, and nothing in the store changes. *Cost:* a shared lead is held twice, and expunging its words leaves two markers here (one travels).
2. **The manifest always says that private leads are left out,** and never whether there were any (`nyx5qk`, `1ddnn4`). *Cost:* a team with none reads it too.
3. **The author is told by a read, from the moment the export begins,** with how many and whether it is settled, so they can still share one. Nothing is sent. *Cost:* a member who has left and can't sign in isn't told.
4. **A lead shared as its table is being taken may be told as left out and leave all the same,** never the reverse.
5. **A copy put back tells nobody of exports of the old one.** *Cost:* an author who missed it there isn't told here.
6. **`readCopy` still names `lead` and its four tables as `never_leaves`,** though shared leads come back. The promise now says so. *Cost:* the program's list of what is empty reads a little too wide.

## Question (technical; the recommendation is followed)

- **`pg8wrt`** says every administrator is told of an export, "and nobody else"; `awqq55`, which is later, has each author of a private lead told. *Recommend* `pg8wrt` gains "but for the authors `awqq55` names". They learn that an export began, and when; not its reason.

## Left for others

- **`slice/looks` stops a copy from being put back at all.** Starting looks writes the row that says when the log was opened, in an exported table (`opening`), so a new copy isn't empty and `beginRestoration` would refuse it `copy_not_empty`. Found by reading, not run. *Recommend* the row is written with the first look or lead, and until then the start is kept in a table that never leaves; and that the composition root's test looks for other packages that write as they start.
- **The composition root:** `registerLeftOut` with `leadsLeftOut`, `registerOwnerRebuild` with `looksRebuild`, and a test that each is there: nothing can tell that one is missing.
- **The edge:** the notice in a member's queue, and the word for `left_out.private_leads`.
- **`slice/export`** now implements `razm7v` and `p454x5` in the canon (register files under a limit are left out). Nothing here does it yet; no notice asks it.
- The numbers of the feed of answered looks still skip those of private leads, so a copy can show that some were answered (`looks-port.md`, decision 2).

## Fixes

22 December 2026, from the blind verifier's findings (`export-leads-verify.md`). Eight fixed, one rejected. Where this section differs from what stands above, it holds.

- **V1, fixed.** What an export carries is settled when the last page of the settling table is read, not the first. A page taken again moves nothing while the pages after it stand, and unsettles it where they are dropped. Tried with a table of two pages, both ways round.
- **V2, fixed.** `ExportManifest.leftOut` may be absent (a copy made before exports said it) and may hold a code not known here. The form stays 1. `readCopy` answers `null` for such a copy, and the program says `left_out.unstated`.
- **V3, fixed.** Starting looks writes in no table that travels. The instant it first started is kept in `started`, never exported, and `opening` is written with the first row that leaves. The case now starts looks, holds the copy to be new, and only then puts the rows back.
- **V4, fixed.** A place in the feed of answered looks is now the instant it was given, so it counts nothing, and `feed_place` never leaves. The rebuild starts it again past every place the copy carried. A team with one private lead now exports no row of looks' at all.
- **V5, fixed.** The five tables of shared leads are one, `shared_lead`, which also holds the shares and their reasons (`lead_share` and `share_reason` never leave again). One table is settled at one instant, so nothing of a lead shared later is in the copy. *Cost:* its rows are JSON, and a change to the shape of a lead's tables must change them too.
- **V6, fixed.** `OwnerRebuild.inPart` names the tables an owner gives a part of their rows again, and `readCopy` and the program say `in_part` of them, not `never_leaves`.
- **V7, fixed.** No export begins while `slice/looks` has tables here and has not registered what it leaves out: `left_out_unregistered`, from `readingsUnready`. *Cost:* `slice/export` names the package each code is of.
- **V8, rejected here.** The list of keys is the canon's (`implements` links of `cftjecm2h`, item 352), never written by hand, and says what the package is to do. The two notices, `nwq9rm7f3` and `nzepajpa6`, stay open. `registers.md` places the work: `slice/export` asks `listExported` of `slice/registers`, which has no code, so no such row or file exists. The package's `CLAUDE.md` now says that it isn't built. It must be before `slice/registers` runs.
- **V9, fixed.** Added: the settling table of two pages; a manifest not sealed once what is registered is another; a lead with 102 looks shared, exported and put back; a lead shared earlier, with looks and an answer, carried as looks starts.

**Contract changes**

| Item | Change and reason | Contracts that use it |
|---|---|---|
| `kernel/store` `OwnerRebuild.inPart` | added, optional (V6) | `slice/looks`, `slice/restore` |
| `slice/export` `ExportManifest.leftOut`, `LeftOutStated` | optional, any code; the type added (V2) | `slice/restore` (`CopyRead`) |
| `slice/export` `ReadingFault` | `left_out_unregistered` (V7) | none |
| `slice/export` `LeftOutNotice`, `OwnerLeavesOut`, `registerLeftOut` (promises) | when it is settled (V1); that it must be registered (V7) | none |
| `slice/restore` `CopyRead.leftOut`, `NotCarried`, `RestoreFault` (promise) | `null` for a copy that doesn't say (V2); `in_part` (V6) | `tool/team-copy` (`NotCarried`) |
| `slice/looks` `LOOKS_PACKAGE`, `LeadsLeftOut`, `looksRebuild`, `AnsweredPosition` (promises) | what leaves, and what a position tells (V3, V4, V5) | none names them |
| `tool/team-copy` `TeamCopyWordKey` | `empty.in_part`, `left_out.unstated` (V2, V6) | the edge |

**Assertions changed,** each since what it held changed: which of looks' tables never leave; the markers of a shared lead's words, now of `shared_lead`; and that a manifest without `leftOut`, or with a code not known here, is malformed, which is V2 itself.

**No longer owed:** what "Left for others" says of `opening`, and of the numbers of the feed. The composition root still registers `looksRebuild`: were it missing, `readCopy` would say `never_leaves` of those tables.

## On landing

22 December 2026. `main` merged in without a conflict. Both sides had changed `kernel/store` alone (there, the file kind `imported`), so its tests were run again and all pass (173); the whole tree type-checks. No other package needed a change that could be made now: the composition root and the edge are not written. Nothing here is Bob's to decide: that authors are told is his ruling (item 348), and `pg8wrt` giving way to it is wording.

**Notices left open, each needing work:**

- **`slice/export`** `n32bbcs4q`, `ncra30cpw` and **`slice/restore`** `nbgqnmaj4`, `nv41cht7e`: a file store may now be of the kind `imported`. An export hands over captured and published files only, so the files of an imported case would stay behind. `NamedBytes.files` changes in one unit with `slice/export`, `slice/restore` and `tool/team-copy`, before `slice/import` runs (`../contracts/import.md`).
- **`slice/export`** `nwq9rm7f3`, `nzepajpa6`: the extract of a register's row, with `slice/registers` (V8).
- **`slice/looks`**: the 13 that are for `claude/s-capture`.
- **`kernel/store`** `nyeq8dj57` (an edition deleted for cause) and `n4drqne4q`: another unit's.

## Text for harvest map §6

> **Leads in a full export, as built** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/export-leads-port.md`). It carries out item 348 (c). (a) *What leaves of a shared lead is written a second time, in one table of its own; a private lead stands in no table that leaves.* *Tradeoff:* a shared lead is held twice, and a change to the shape of a lead's tables must change the copy too. (b) *Every copy says that private leads are left out, and never whether there were any.* *Tradeoff:* a team with none reads it too. A copy made before exports said so is still read, and is told as not saying. (c) *Each author is told by a notice they read when signed in, from the moment the export begins, with how many of theirs stay behind, so they can still share one. What the export carries is settled when the last page of shared leads is read.* *Tradeoff:* nothing is sent, so an author who can no longer sign in isn't told; and a lead shared just as that page is read may be told as left out and leave all the same. (d) *A copy put back tells nobody of the exports of the old Civicsmith.* *Tradeoff:* an author who missed the notice there isn't told here. (e) *No export begins until the package that holds leads has said what it leaves out.* *Tradeoff:* `slice/export` names that package. (f) *A table that comes back in part is told as such,* not as one never exported. (g) *The place of an answered look in its feed is its instant, not a number,* so a copy doesn't tell that private leads had answers. (h) *`pg8wrt` ("every administrator is notified, and nobody else") gains "but for the authors `awqq55` names",* `awqq55` being the later. They learn that an export began and when, never its reason. *Not proved:* the real packages together in one test, which the composition root brings.

# Leads in a full export: harvest map §6 item 348 (c)

22 December 2026, branch `claude/s-export-leads`, over `main` at `44567ead`. Canon `awqq55`. A full export takes each lead shared with a project, with every look made on it; leaves out private ones; says so; and tells each author.

## What was done

- **`slice/looks`.** Every lead stays in five tables that are never exported. When it is first shared, its rows are written once more into five that are (`shared_lead`, `_words`, `_look`, `_look_words`, `_answered`), and again at every look on it; an expunging reaches both. `lead_share` and `share_reason` became exported. `looksRebuild` fills the first five from the others once a copy is put back. `leadsLeftOut` counts one member's leads left out, as of given instants. Leads shared before this are written over when looks starts. All in `src/shared.ts`.
- **`slice/export`.** `registerLeftOut` (a slot); `ExportManifest.leftOut`; the op `leftOutNotices` (`export_left_out`), for a member's own session. The instant the settling table's first page is taken is kept in `left_out`, never exported.
- **`slice/restore`.** `CopyRead.leftOut`. **`tool/team-copy`** says it in `take`, `check` and `put-back`, by `left_out.private_leads`.

## Tests

All pass: `slice/looks` 103, `slice/export` 88, `slice/restore` 40, `tool/team-copy` 16. In `slice/export` 86 passed on the full run; two failed for the tests' own figures (one more op to set aside; an instant that was the end itself), and their two files were run again. Every package that depends on `slice/looks` type-checks; Biome is clean.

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

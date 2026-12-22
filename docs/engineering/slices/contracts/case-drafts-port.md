# `slice/case-drafts`: report on the contract

22 December 2026, branch `claude/contract-case-drafts`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/case-drafts` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 7 keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: drafts written part by part; the review copy for members, for a reader outside and as a file; grants; comments and acknowledgments, with what a reader sends waiting in the inbox; the assistant's proposals; expunging; the slot by which a case is composed; and what preparation and signing take. The notes are `case-drafts.md`.

**The brief.** Its steps 3 and 4 (implement, port tests) do not apply in this mode, and none was done. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist; the canon's entry `tcxw1w` did, so none was folded.

**Tests.** Kept 0, dropped 0, added 0, run 0 (`RULES.md` 6). Of the old test files only names and titles were read. For the build:
- carry over: who may write, grant and revoke; every dead link answering in identical bytes; a grant dying when its edition is published, moved from or past its last day; a finding the last editor can't see, absent with its role kept; the writer known by the words alone, unchanged by other edits; the statement's readings withheld and counted, the undetermined writer among them; a new draft begun from a published case; an edit that leaves what it doesn't name;
- drop: the approval rule (withdrawn, item 36); the standard details beside a case; refusal numbers, declared ops, fixtures of answers, words, batch reads, stamps of whole seconds, digests taken from a query, the rolled-back publish run;
- new: a grant that ended and whose cause is undone; evidence drawn under one member and read by another, by an outsider, and after a source withdrew; `stands` false, throwing and unfilled; two members writing two parts, and one part, at once; a mark kept through edits and refused where no machine drafts; words changed and changed back; a reading recorded twice, late, or after a discard; naming, publishing stopped between the two calls, and naming again; `statementFacts` for each writer; a hidden project's draft against an id that names nothing, field by field.

**Checked.** The package type-checks (`tsc -b`, and once with unused names refused) and `biome check` is clean. The titles of the entries cited were written from the canon by script. No other package was changed, so none was type-checked by itself.

**Contract changes elsewhere.** None made. Asked for in `case-drafts.md`: `slice/case-preparation` must fill the slot; `slice/network`, `kernel/work`, `slice/case-document` and `slice/find` are smaller.

**Notices.** The package has none open.

**Decisions.** 19 that a member would meet (14 to 32) and 10 of structure, each with its tradeoff, in `case-drafts.md`. The five that most deserve a second look: evidence stored as last drawn (14); the whole of it withheld when one thing goes (16); the closed draft (20); an account adopted unchanged (26); rows and no bundle (structure 1).

**To tell Bob as done** (K1881): the bound on what readers send, 20 an hour from one sender and 100 in all.

**Questions.** For Bob: none found. Technical: T1 to T5, each recommendation followed meanwhile. T1 (two links in the canon) is the coordinator's to fold.

**Not read.** The old code, but for the tables, headers and field lists of `review`, `case-account` and `case-authoring`: behavior comes from the requirements of `review`, `case-account` and `case-inputs`, the last with its R11 to R24 in part. Harvest map items 309 to 346 were read with the ends of the long ones cut; no item 347 or 348 stands on this branch, though the brief names them. Of the contracts it rests on, the parts used here. The test standard `sb2bzx` was not read, since there is no test. `slice/steps`, `contradiction`, `import`, `registers` and `case-preparation` have no contract on this branch: a contradiction, an act and an occurrence are named by a plain id.

**For the blind check, where a fault is likeliest:** what `MissingShown.more`, `Unseen` and `absent` tell; `LinkUnknown` against the other refusals of `sendReading`; the date of a copy moved by something its reader can't see; `Began` through `takeUpDrafting` and later edits; `statementFacts` with no draft named; the project named beside `kernel/work`'s shapes; `DraftComposer.compose` running at every save.

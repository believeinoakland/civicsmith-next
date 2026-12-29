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

## Fixes

22 December 2026, on the blind check (`case-drafts-verify.md`). Each finding was read against the canon and the contracts below. 20 fixed, one of them (V20) in part, 0 rejected. There is no code, so no test can hold any of these yet; the tests the build owes are listed after. No other package uses this contract (searched), so none was type-checked for it.

- **V1** fixed. `setDraftCase` ends the acknowledgments and gives the statement a new stamp, so a reading sent before the move is kept and does not count.
- **V2** fixed. `nameDraft` refuses an edition the draft doesn't stand for (`DraftStandsElsewhere`) and a published draft (`DraftPublished`); the later of two drafts named for one edition stands.
- **V3** fixed. A hidden cite is given back by its old sentence and place, at the stamp written over (`CiteKept`). A proposal, made over no stamp, keeps none (`ProposedSentence`).
- **V4** fixed. `CopyForReader.waiting` is gone: no read offers it, and its fall would tell of a discard.
- **V5** fixed. Only a proposal of machine work leaves a mark.
- **V6** fixed. `Began` can name the edition a part was carried from, and `startDraft` keeps the mark.
- **V7** fixed. `StatementFacts.read` lists the acknowledgments that stand in the named draft, by `StatementReadings`' one rule.
- **V8** fixed. A part's stamp moves with every change of what it holds, never returns, and stays on a write that changes nothing. A corrected cite therefore ends the acknowledgments (`f70rm2`).
- **V9** fixed. `ReviewCopy.changed` is the instant alone; what changed and by whom is in `readReviewCopy`, for members.
- **V10** fixed. The file's list of what is missing is as a reader is told it.
- **V11** fixed. The consumer reads `questionsChangedAfter`; `Drawn.moved` names the findings, and the To-do says `findings_changed`.
- **V12** fixed. The old evidence goes in the commit that writes, moves or draws, and what is composed is kept only if none of these came between. A move now draws again, since the edition before changes with it.
- **V13** fixed as far as it can be. A joined member's session is refused (`ReaderHasJoined`), and the writer's (`OwnStatement`). A member who comes with no session can't be told from a reader; the notes say so (33).
- **V14** fixed. `removed` stands on a part, a comment, an acknowledgment and a grant; the copy names the parts expunged.
- **V15** fixed. Members get the comments to be carried (`carried`); a reader and the file are told that comments are left out; `unshown` names words written that stand only in evidence not drawn. The words themselves are not shown there: whether a contradiction or a person may be shown is the composer's to judge.
- **V16** fixed. The scope is carried, with its cites, from the draft the edition came from.
- **V17** fixed. `exportReviewCopy` takes `told`, so no caller gets the file without stating that the member was told; `grantReview` states its outside effect.
- **V18** fixed. `ReviewCopyFile`, with its format's name.
- **V19** fixed. While a link is live only an owner moves a draft or sets it aside, and the grant says who did.
- **V20** fixed in part. A reader is told `readings_full` and not which bound. That one holder can fill the count for every project is real and can't be mended here: `intake/sources` counts, and must count by what the owner of a kind names (`case-drafts.md`). The contract says what is true until then.

**Contract items changed**, all of this package, used by no other: `DraftSentenceAsked`, `KeepUnknown`, `PartStamp`, `Began`, `PartShown`, `DraftWritten`, `startDraft`, `setDraftCase`, `setDraftAside`, `drawCopy`, `LastChange`, `DraftListed`, `Drawn`, `ReviewCopy`, `readReviewCopy`, `exportReviewCopy`, `GrantEnded`, `GrantShown`, `CopyForReader`, `sendReading`, `recordReading`, `CommentShown`, `StatementReadings`, `Drafting`, `takeUpDrafting`, `expungeFromDraft`, `CASE_DRAFTS_ITEMS`, `nameDraft`, `DraftNamedElsewhere`, `StatementFacts`. New: `CiteKept`, `ProposedSentence`, `ReviewCopyFormat`, `ReviewCopyFile`, `ReadingsFull`, `ReaderHasJoined`, `DraftStandsElsewhere`. `CopyBareCode` is now `CopyEvidenceCode`.

**Tests the build owes for them:** a move and back, with a reading before, during and after (V1, V7); words, then a cite, changed and changed back (V7, V8); each edition `nameDraft` refuses, and two drafts named for one edition (V2); a hidden cite kept through an insert, a delete, a move and a reword of its sentence (V3); a member's and a machine's proposal taken up (V5); a next edition of a case with machine-drafted parts and a scope (V6, V16); the reader's answer, byte for byte, with and without others' comments but for the date (V4, V9, V15); an owner's file with an owners-only entry (V10); a question changed before, during and after a drawing (V11); two writes with the first composition finishing last, and a stop between write and composition (V12); a link used by the writer and by a joined member (V13); each place expunged and then read (V14); the file refused without `told`, and its text parsed to its type (V17, V18); an editor's move and setting aside with and without a live link (V19); both bounds answering alike (V20).

**Checked.** `pnpm turbo run typecheck --filter=@civicsmith/slice-case-drafts`, `biome check` and `canon stale` are clean. No test exists or was run.

## Landing

22 December 2026. `main` was merged in with no conflict; the whole tree type-checks. No test was run: no package was changed on both sides, and what was changed below is comments and a contract with no code.

- **Made here, asked for in `case-drafts.md`:** the comments of `kernel/work` (`Acceptance`, `SettingAside`, `OpenProposalsAsked`) and of `slice/case-document` (`DraftablePart`).
- **From item 350 (b), which merged meanwhile:** `expungeFromDraft` refuses a lawful demand of a kind no active profile lists (`demand_kind_unlisted`), by a reader the root gives (`demandKinds`). *The build owes:* a kind listed, one not, and one the profiles differ on.
- **Still open:** `intake/sources` counts what readers send by network source and for the whole team (its owner is to let a kind name what it is counted by); `slice/case-preparation` fills the composer's slot; `slice/network` a way to count weeks of drafting; T1, two links in the canon.
- **Notices:** none was open on this package.

## For harvest map §6

**The contract of a case's drafts** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/case-drafts.md`, decisions 14 to 34). (a) *The evidence in a review copy is as a member last saved or drew it, with its date* (`872ndz`, `fef1ad`). *Tradeoff:* a reader outside may see a finding as it stood last week, against composing it with no member there to see it. (b) *When something under the evidence is removed, or a source withdraws, all the evidence leaves the copy until an editor draws it again.* *Tradeoff:* one withdrawn document empties a copy for a while. Where a finding only changed, the evidence stays and the copy names the finding. (c) *A draft from which a case was published is closed, and the next edition starts from a new one,* with the last edition's findings, title, addressee, area, related work and scope, and none of its account or other statements (`qpfzb5`). *Tradeoff:* a member who corrects one sentence copies the account over. (d) *A draft keeps no history of its words* (`8rjp59`, `efe179`); it is rows and no bundle. *Tradeoff:* words written over are gone, under a litigation hold too, and no search finds a draft. (e) *An account the assistant drafted may be adopted unchanged, and the published case says so* (`711200`; item 310, the later word). *Tradeoff:* a member may publish words they only read. (f) *Whoever changes one word of what was left out becomes its writer and can't acknowledge it; any change of the statement, a cite included, or a move of the draft, ends the acknowledgments* (`ypdwnb`, `f70rm2`). *Tradeoff:* mending a typo costs the readings taken. (g) *Moving a draft or setting it aside ends its links for good, and while one is live only an owner may* (`w2wh7f`). *Tradeoff:* an editor must ask. (h) *What was left out and what was excluded are kept together here, not in `slice/case-preparation`,* since a reader acknowledges both. (i) *`9p0qcr`'s "reads only" is read as: a link writes nothing in the record; what a reader sends waits in the inbox* (`tdqc2j`). (j) *`fef1ad`'s "last editor" is the member who last wrote or drew the draft.* To tell Bob as done (K1881): readers outside may send 20 items an hour from one sender and 100 in all; until `intake/sources` counts by the link, one holder of a link can fill the second and keep other projects' readers waiting for up to an hour. To fold: the package linked to `5mwm51` and `d9hd76`, since it registers a consumer (item 235).

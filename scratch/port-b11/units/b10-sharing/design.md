# Unit 7: limited material shared with more projects (item 1096) - design
Port B #10, 29 December 2026; read on origin/main `ee9c484aa` (its code is the checkout's) and `claude/sm-b10-founder`. Nothing was run. No code.
**Read by a second worker, 29 December 2026.** Each change of theirs is marked **[READ n]**, n being its number in `read.md`; what a mark says governs over what stands beside it.
**BOB** = his words. **CANON** = the entry as it reads today. **SESSION** = this design's choice, none of it Bob's words.

## For Bob: nothing
Three points looked like his, and are answered:
- *Which project may be picked, a hidden one included?* CANON `72kdx3`: "share it with more projects **that they pick**"; `173kb6` forbids only telling the holder that a hidden project could use it. So any project the holder may learn of (7a.2).
- *How loosely may "bears on" be told?* BOB: "Bears on any question", with the tradeoff he took: "more notices, and some will be poor matches."
- *Can sharing be undone by opening and then limiting again?* He chose limiting afterward knowing that it ended "once open, never limited again" (item 351, on `qgzrajqmx`). Left as it is; see "Unsure" 1.

**Waits for nobody** **[READ 9]**: 7b stands in `slice/watches`, so no new package and no wait. Arch is asked, in 7b's pull request, for one clause in `x39jdq`.

---
# 7a. Sharing

## 7a.1 The act
`shareWithProjects` of `intake/withholding` (op `share_with_projects`), beside `openToTeam`, its rung reasoned:
`{ documents (1 to 200, none twice), projects (at least 1, none twice), reason }` -> for each document `{ shared: InformationId[] }` or its refusal.
It **adds** projects to those a document is limited to. It never removes, replaces or lists one the caller doesn't see.

**Who.** The holder alone, in their own session: who brought it in, or whom it was handed to. CANON `72kdx3`: "That member, or the one they handed it to [...] nobody else can"; `zfxwwe`: "that member alone can share it". An owner, an administrator, another reader and the assistant can't. Judged by `mayOpen` (src/confiding.ts), as opening is: an archive with a limited file that another member holds is refused `not_the_receiver`, since that file's bytes would go too.

**What goes along** (SESSION):
| Named | Goes with it | Why |
|---|---|---|
| a document | itself, and the limited redacted copies made from it that the caller holds and sees (as `handRun` finds them: `limitedAmong(withAll)`) | A copy says less than what is shared. Without it the new project could cite only the uncovered original. Opening doesn't take copies along: there it is the uncovered one that everybody sees |
| an archive | every limited file cut from it, at any depth (`limitedWithin`), and those copies | as opening; `72kdx3`'s holder "may share **it**" |
| a file of an archive, or a copy, by itself | itself; never its archive or original | what of the archive a file's receipt tells is withheld by itself where not every reader sees the archive (`within`, provenance src/receipts.ts) |
Files still to be cut need nothing: they are filed `as_source`, with the archive's limits as they then stand.
Each document gets **its own set plus the projects named**, so files limited to different projects stay so.

## 7a.2 With whom
A project may be named when `kernel/authority`'s `ProjectFence` answers `open`: the call's sight holds it in full, or it is discoverable.
- **Discoverable, the holder not in it:** yes. This is the case Bob asks for ("another public project"). Today's `limitToProjects` can't name it: it asks for `ctx.sight.projects`, which holds only joined projects (and, for an administrator, every discoverable one).
- **Hidden, the holder in it:** yes (`72kdx3`, "that they pick").
- **Hidden, the holder outside or only invited; an administrator outside; an id of nothing:** `restriction_unseen`, alike for all. The whole call is refused before any document is judged, so no answer says that a document already has a hidden project among its own.
- **Closed:** not refused, as in `limitToProjects`. The directory shows no state (`aw74y2`), so a refusal would tell it.
- **The holder is told whom it is shared with** **[READ 2]**. `limitedTo` of `limitedDocuments` and of the page is cut to the call's sight, which holds joined projects alone: a discoverable project just shared with would stand nowhere, and could not be marked as having it. So for its holder alone, `limitedDocuments` answers every project it is limited to that the fence opens; for everybody else as today. `handOver` keeps `projectsSeen`: by the wider list `cannot_hold` would tell who takes part in a project the holder is not in (`aw74y2`).
- **Nobody else is told of the others.** `shownTo` (record src/rows.ts) already names to each reader only the projects they see. The new project's members read "limited to [theirs]". They can infer that it came from somewhere; not from where, nor whether that is hidden.

**Said beside the picker, always** (never "this project keeps AI away": a discoverable project doesn't show its settings): CANON `c93069`: "Material limited to named projects is covered where **any** of those projects says 'no AI'." So sharing with a project that says "no AI" takes the document from the assistant in the first project too. The code does it already (`keptAway`, `visible`, `inSight`); the member must hear it before.
Beside it **[READ 3]**: administrators and the founder see every discoverable project in full (`cpep47`), and so what is limited to one. Sharing out of a hidden project into a discoverable one shows it to all of them, members of neither. The act says so.

## 7a.3 How it stands in the record
**`widenRestriction`** (new, `kernel/record`; its types in `kernel/record-forms`):
`(hold, tx, ctx, { bundle, projects, reason, follows? }) -> { landed: "widened", entry }`, or a refusal.
- **Row:** a new row of `RESTRICTIONS` with the next `turn`, `projects` = the whole new set in order, the caller, the instant, the reason, and a new column `widens` (migration step 3, `INTEGER NOT NULL DEFAULT 0`). No row is changed and none is written in `RELEASES`: nothing was opened.
- **Which row stands:** today "no release of its turn"; from now on "no release of its turn **and no later turn**". For rows held already the two are the same, since only a released bundle was ever restricted again. The condition stands in five statements; it becomes one fragment beside `inSight`: `restrictionOf` and `inSight` (src/rows.ts), `changesAfter` and `changesHeld` (src/reads.ts), `edgesToAny` (src/edges.ts). Missing one shows a change twice, or an edge with the old limits: each is a line of the test.
- **Released later:** the release carries the last turn, as now.
- **Focus** (`restrictionHeld`): the union of every turn, unchanged. So a litigation hold on the new project covers the document (`zvg7vw`). CANON-true and wanted; said in the contract.
- **Feed:** a new `ChangeKind`, `widened` (`kernel/record-declared`). *Weighed:* the word `restricted` would make `slice/network` take the document's lines out of earlier weeks (src/gather.ts:146, 171); `released` would be untrue, and a reader outside the projects would be told of an opening.
- **History:** `RestrictionEntry` gets `widened: boolean`. **[READ 1]** While a bundle is limited, an entry is left out unless the reader sees a project *that it added*; and an entry of a widening names, in `restrictedTo`, only the projects it added (the whole set less that of the turn before), never the whole set. By "names no project the reader sees" alone the first project's members would read `widened`, their own project, the holder's reason, and nothing of whom it went to: that tells them of a hidden project. Of a limiting, the added ones are all of them. So too the new project's members would read an entry with an empty list and the reason somebody gave when limiting it to a hidden project ("Creating or changing a hidden project must leave an outsider's answers unchanged", `m3nb22`). SESSION. A reader who sees every project, and one after an opening, reads all of them as today.
- **Who may:** the type's `ReleaseJudge` (its comment then says "release it, or share it with more projects"): one judge for both, as the canon has one person for both. No second registration.
- **`follows`** (for what was made of the material, 7a.6): instead of a judge, **every** team-wide bundle it was made of (a list, at least one) **[READ 4]**: each is open, or limited to at least all the projects asked for. The caller is then the owning package's consumer. Nothing can so be seen by more people than its material.
- **Not judged there:** whether the caller may name the project. The record knows no discoverability; it refuses only an id that names no project. Its contract says that the caller has judged it.

Refusals in the record: `bundle_unknown`, `type_not_owned`, `reason_missing`, `restriction_malformed`, `restriction_not_project`, `projects_unreadable`, `release_unrestricted`, `release_not_owner`, and `restriction_covers` (new: it is limited to all of them already).

## 7a.4 Refusals of the act, in the order judged
| Code | When | Of |
|---|---|---|
| `ArgumentsMalformed` | shape, 0 or over 200 documents, one twice | the call |
| `not_a_session` | the assistant, the scheduler, the operator | the call |
| `words_malformed` | the reason isn't one line, is blank, or holds a paid address cut from a document (`addressIn`) | the call |
| `restriction_malformed` | no project, one twice, a blank id | the call |
| `restriction_unseen` | 7a.2 | the call |
| `document_unknown` | not held, or not seen by the caller | the document |
| `not_limited` | open to the team | the document |
| `not_the_receiver` | not the holder; or an archive with another's file | the document |
| `shared_already` (**new**) | the document and all that goes with it are limited to every project named already | the document |
Projects among those named that a document has already are passed over in silence; every project named is by then one the caller may learn of, so `shared_already` tells nothing new.
Nothing checks what rests on the document: a widening takes sight from nobody.

## 7a.5 The record beneath the act, by package (commits 1 and 2)
| File | What |
|---|---|
| `kernel/record-forms/contract.ts` | `Widening`, `Widened`, `RestrictionCovers`; :121 "never widened or narrowed" -> "never narrowed; widened by `widenRestriction` alone" |
| `kernel/record-declared/contract.ts` | `ChangeKind`, `RestrictionEntry.widened`, the comments of `ReleaseJudge` and `Change` |
| `kernel/record` contract.ts, src/release.ts (`releasable` for both), src/restrict.ts, src/rows.ts, src/reads.ts, src/edges.ts, src/tables.ts | 7a.3 |
| `intake/capture` src/holding.ts, contract.ts:1323 | `openDocuments(..., reason, to)`, `to: readonly Id<string>[] | null` and **required** **[READ 5]**: `null` opens, a list shares, an empty list throws. Were it left optional, one forgotten argument would open confidential material to the whole team for good. Same `overHeld`, `putChanged`, `putDue`. **No new item**: the contract has 9 bytes left (7a.12). `HOLDING` gets no row: who holds it stays |
| `intake/review` src/fitting.ts | `fitLinks(..., documents, within)` as it is, called once for each resulting set, **after** the record's write. Its branch for `within !== null` already takes out each page's link where the limits no longer agree and writes those that do; `mayName` asks for **equal** limits because of keep-away, so a page shared alone loses its links to pages of the first project until those are shared too, and the consumer writes them again then. The comment alone changes |
| `intake/withholding` contract.ts, src/confiding.ts (`shareRun` through `each`), src/declare.ts, src/start.ts (`WithholdingStart.fence: ProjectFence`) | the act |
| `app/plane` src/compose.ts | one line: `fence` |

**The order within the act:** `openDocuments(to)`, then `fitLinks` for each set; the head comment's list of orders gets the line.

## 7a.6 What was made of the material in the first project
1. **Read by the document's own sight at each read, nothing to do:** text and readings, passages, entity references, money facts, dates and events, observations of the page, renditions, safe views, notes of the scanner, legs that cite it. A leg on a team question that read "withheld" to the new project's members reads whole from the commit on. This is what sharing means; the act's words say "with who gave it and what was noted about it".
2. **The first project's own thinking stays there:** hypotheses, stances, conclusions, plans, determinations, a question asked in a hidden project. None takes its sight from the document. CANON `cn14h7`: "what a project fences is its thinking."
3. **A policy whose text was captured from it goes along.** CANON `jppjc8`: such a policy "**keeps that material's sight**: where the material is limited to several projects, so is the policy". If it stayed behind, the new project would read the document, be told that no such policy is held, and declare it a second time. It differs from opening: there the canon asks for an owner's own act ("An owner of that project may release it to the team"), and nothing changes. *How:* norms live in the meaning scope and no transaction spans two (`p832q6`), so `substrate/norms` follows by state: at each firing, for each norm with `restricted = 1` (few) that is limited still, **[READ 4]** the projects that **every** limited document it was captured from (`documentsNamed`, as the declaring gives them for `capturedFrom`) is limited to now, against its own (`wholeRestriction`); what is missing is added by `widenRestriction` with `follows` naming all of those documents. Not the union: of a policy captured from two documents, sharing the one would show the other's words, which their holder shared with nobody. It goes along once both are shared. It goes beside `marksConsumer` (src/marks.ts), whose consumer runs at every firing; `armCapture` after the act brings a firing. Until then the policy is absent to the new project, which is safe. *Tradeoff:* a comparison at each firing, against a feed that norms doesn't have (it doesn't depend on `intake/capture`). *Not taken:* leaving it for an owner to release: that opens it to the whole team, more than the holder allowed.
   The feed of norms tells it as `released`, whose sentence becomes "released to the team, or to more projects with its material". *Known and left as it is* **[READ 6]**: an owner of **any** project such a policy is limited to may release it to the team (`jppjc8`, `releasable`), so after a share the new project's owners may too. That is the canon's rule for several projects; told to Arch below. SESSION: a new word would have to be read by six packages, two of them Port #30's (`slice/determinations` src/consumer.ts:89 passes over `released` rightly: neither act can make a finding fall).
4. **Lists of projects kept elsewhere.** Each is of a thing that is **gone**, or a fallback for that; none decides who reads a held document:

| Kept in | What | On a widening |
|---|---|---|
| `slice/understanding` `NAMED.limited` | for a bundle, its project alone: a document's limits are read now (`#judged`). For a row (an event, a money fact), who could see it when named, used only once the row is held no more | nothing. After a later removal the new project's members aren't told of that row: too little, never too much, and the same after an opening today |
| `slice/question-keeping` `LEG.limited` | the same fallback (`idLimit`, src/targets.ts:134) | nothing, same reason |
| `intake/withholding` `REMAINS`, `PASSAGE`; provenance's removals | whom it was limited to when bytes or a passage went | nothing: written from the limits that stand at the removal |
| `substrate/analysis` `limited_to`, `substrate/obligations` `behind` | whom a removed document was limited to | nothing, same reason |
| `intake/capture` `MATERIAL` | whose confidential material a cut or copied document came from, kept for focus | nothing: its own turns give the new project |
| provenance `REGISTER.restricted_to` and receipts | how it stood when registered | nothing: every read goes through `limitedNow` |
| `slice/find` `DOCUMENT.limited`, `ITEM.limited` | the index's copy of the limits | rewritten by both feeds below; until then it withholds |
| **[READ 7]** `slice/counsel-packets` `PIN.was`; `slice/contradiction` `STOOD`; `substrate/time` `MOVED_FOR` | whose a pinned thing was; what of a conflict stands once a document is expunged; whom a move of a date was told to | nothing: the first two are read only once the thing is gone, the third tells of what happened before |

5. **[READ 7] What changes in the first project without any code.** Two of Port #30's packages take a thing as told to all of a project only where it is open, or limited to **that project alone**, since the assistant loses it once another of its projects says "no AI": `tellsProject` of `slice/norm-answers` (`toldToAll`, by which `slice/determinations` puts the cause of a breach into the words a search reads) and `openToReaders` of `slice/filings` (what fills a blank by itself, and what a text's bundle names). After a share the first project's own search no longer finds that cause, and a blank resting on the document is `not_for_all`: a member may still write it in. No outcome, page or text already written changes. Both contracts say so already; it is told in the pull request, and is no notice.

## 7a.7 The feeds that tell of a release, and who hears
| Feed | Who hears | On a widening |
|---|---|---|
| the record's (`released`) | `slice/find` src/projecting.ts: takes any kind and reads the document again; `slice/network` src/gather.ts: a member's authored act, but see **[READ 8]**; `intake/acquisition` src/log.ts: creations alone; `slice/project-journal` src/copy.ts: a project's own scope, none of these | **[READ 8]** `slice/network` alone: src/gather.ts:146 and :171 take `widened` as they take `restricted`. An earlier week still waiting to be sealed asks the document's focus as it is now, which would then name the new project for work done before it had the document. That file's own rule is that a week isn't asked once "its focus now may be another than it was then" |
| capture's `factsChanged` (`putChanged`; it names no kind) | `intake/acquisition` following, `intake/sources` telling, `slice/citing` newer, `slice/docket-signing` citations and removed, `slice/find`; Port #30's `slice/determinations` (`documentsClosed`: `!openToAll` is true, so a round runs) and `slice/norm-answers` | each hears it because `openDocuments` calls `putChanged`. **No code**. In capture's contract, :1210 "was limited or opened" gets "or shared" |
| capture's `DUE` (`putDue`) | capture's consumer, and links written again by `intake/review` | as on an opening |
| norms' (`released`) | `slice/case-checks`, `slice/contradiction`, `slice/following`, `slice/reevaluation`; Port #30's `slice/determinations`, `slice/norm-answers` | 7a.6 (3) |
**Port #30's packages need neither change nor notice.** The plan expected one for `slice/determinations`; its places are read above (7a.6 (5) too), and all are right as they stand. Its open title notices are its own.

The six notices that ask more than a title:
- `nfd819a5n`, `nsjkknxr0` `intake/capture`: src/holding.ts and three sentences; closed by commit 2.
- `n9br3bcqh` `intake/review`: 7a.5.
- `nk4fmhfn7` `intake/file-safety`: a carried finding is judged "as the two stand now" at each firing (`owedCarries` -> `seenByAllWhoSee`). Right by itself; contract :613 gets "or shared". A finding carried before stays with its hold, as after a limiting. An outside company is still barred, the document being limited still (`f36f29`).
- `n9kg4cy3d` `intake/sources`: `seenByAllWhoSee` (src/attribution.ts) reads both limits now. A name shown because a detail was learned from a document with the same readers is withheld once the citing document has more, and `followSightings` tells it. Right by itself; two comments and contract :1259.
- `n3xhvf144` `kernel/provenance`: homes are told apart by the same projects **now**. Two homes of one member's same bytes can come to have the same projects; they stand beside each other, as contract and test already have it for a home "opened to the team [...] beside one open already". `ofSight` only refuses a **new** one, and a third arrival is a second sighting of the first (`homesOf` of capture). Comments :403 and `ofSight`. Its test gets the case, to prove it.
- `nmqw9pvtv` `substrate/norms`: 7a.6 (3).

## 7a.8 How it differs
| | Share | Open to the team | Hand on |
|---|---|---|---|
| who reads it | the first projects and the new ones | everybody | as before |
| who holds it | the same member | nobody needs to | the member named, who must have joined one of its projects |
| what it tells | everything in `tells`, to the new projects' members | the same, to all | nothing |
| outside company, a case | still barred: it is still limited | free | only the new holder |
| policy from it | goes along | an owner's own act | stays |
| undone | never | never (`72kdx3`) | only if handed back |

**The leaving member.** `zfxwwe` still asks for the hand-off: after sharing, the one who leaves the **team** still held it, and "nobody can open it any further". So sharing is offered beside the hand-off, the count that whoever removes them sees doesn't fall by sharing, and no sentence says that sharing settles it. One useful effect: a holder who shares it with a project they stay in, and leaves the first, still sees it and holds it.
**A gap found:** `handOver` and `limitedDocuments` have **no screen** at all, while `screen.project.leaving-confidential` tells members to hand material on. `nkbrcna63` asks for "words and the hand-off". So `ui/document` offers the hand-off too (7a.10).

## 7a.9 Projects afterward, races, copies
- **Hidden later:** its members keep reading it. The holder, if outside, no longer sees it in the list; picking it again answers `restriction_unseen`.
- **Discoverable later:** nothing. **Closed, its owners change, rescued:** nothing; sight follows who has joined, at each call. **Purged:** the id stays in the list and matches nobody. If it was the only one the holder was in, the holder sees it no more, as today.
- **The first project ends or everybody leaves it:** the new ones read on; the holder stays the holder while active in the team.
- **Taking back:** no act. `limitToProjects` refuses `limited_already`.
- **Two acts at once:** each judges inside its own transaction of the corpus. Share after a hand-off: `not_the_receiver`; after an opening: `not_limited`; after a removal: `document_unknown`; the same share twice: `shared_already`. A redacted copy approved meanwhile takes the limits as they stand then. A project hidden between the picker and the press: the fence is asked in the transaction, `restriction_unseen`. A run reading with the assistant: sight is made at each call (`w62e6h`).
- **A team's copy:** `RESTRICTIONS` is exported and carries the new rows; capture's `HOLDING` too. Put back, the document has the same projects, holder and history. No key, no person's name beyond what limiting already exports. An older program can't read such a copy rightly: it would find two standing rows, so the restoring refuses it: a table "of a later release's shape" is `table_newer` (`Misfit` of `slice/restore`).

## 7a.10 Screens (`edge/words`: our own lines alone)
**`ui/document`** src/keeping.ts `whoSees`, for a limited document. Shown to its holder only: `heldDocument` doesn't say who holds it, so the page reads `limitedDocuments`' `holder`/`mayOpen` for it. That op is paged with no filter: add `document: string | null` to it (:481) rather than walk pages. New ops for the page: `limitedDocuments`, `shareWithProjects`, `handOver`, `directory`, `ownProjects`.
Three acts under "Who may see it": share, hand on, open. The picker lists the caller's own joined projects and then the directory's, by name, paged with "more"; a project it has already is marked and can't be ticked. Nothing is ticked beforehand (`vdg0d2`), and nothing hints which could use it: that is 7b's.
Somebody else who reads it: "Only {holder} can share it or open it, while they can see it themselves." **[READ 10]** (a holder who left all its projects still holds it, and can do nothing) or, where nobody holds it, "Nobody can share it or open it: whoever held it has left your team."

| Key | Sentence |
|---|---|
| act `share_with_projects` | "Share with more projects" / "Members of the projects you pick will see it too, with who gave it and what was noted about it. So will the administrators and the founder, unless the project is hidden. This can never be undone." **[READ 3]** |
| `screen.document.share-with` | "Projects to share it with" |
| `screen.document.share-none` | "Pick at least one project." |
| `screen.document.share-has` | "can see it already" |
| `screen.document.share-ai` | "If one of these projects keeps its material away from AI, the assistant can no longer read this document in any project." |
| `screen.document.share-along` | "Any files in it, and any copies with parts covered that you hold, go with it." |
| act `hand_over_material` | there already (acts.ts:88): "Hand over to another member" / "From now on that member alone decides who may see this." |
| refusal `shared_already` | "Members of these projects can see it already." / "Pick another project, or leave it as it is." |
| refusal `restriction_unseen` | there already (refusals.ts:1045) |
| `screen.add.keep-file`, `keep-account` (:725, :730) | file: "[...] You can share it with more projects, or open it to the team, later." The account's stays: testimony isn't shared by this act |
| `screen.project.leaving-confidential` (:7241) | "Pieces of confidential material that only {member} can share or open to others: {count}. They should hand each to another member of the project first. Otherwise nobody can share it or open it any further." |
| `screen.members.confidential-held` (:5656) | "They alone can share or open {count} pieces [...]" |
**`ui/projects`** src/project-people.ts: the words above, and, where the member leaving is the reader, a link to what they hold: `limitedDocuments` with only their own. **`ui/intake`** src/adding.ts: the sentence. **`kernel/members`** (`ndtjzz55v`): comments alone; the count's meaning is unchanged. **`kernel/authority`** (`nqawkgfv3`, `n56msfc2m`): nothing cites them there; closed with a line.
New project members aren't told that something was shared with them: no entry asks it, so it isn't built.

## 7a.11 Order of commits, sizes, tests (one pull request: the record's contract reruns nearly every suite)
| # | Commit | Code | Test files, a case each unless said |
|---|---|---|---|
| 1 | The record widens a restriction | ~200 lines | `kernel/record` test/workers/restrict.cases.ts (2: the row, the reads and both feeds, history as each reader sees it, a hidden project's among them **[READ 1]**, released after; `follows` never past its material), readings/rebuilt only if they fail |
| 2 | Capture, review, withholding: the act | ~170 | `intake/withholding` confiding.cases.ts (3: archive, files, copies, an unlike file; refusals by code, a hidden project alike an id of nothing; hand-off then share). `intake/capture` moved.cases.ts: the facts feed, extended. `intake/review` links.cases.ts (1: a page shared alone, then its target) |
| 3 | Norms follow | ~70 | `substrate/norms` test/workers/declare.cases.ts, beside :287 (1) |
| 4 | Provenance, sources, file-safety | comments | `kernel/provenance` homes.cases.ts (1). `intake/sources` arrivals.cases.ts and `intake/file-safety` holds.cases.ts: one assertion in an existing case each |
| 5 | Wiring, words, screens | ~250 | `ui/document` test/document.test.ts (2: the holder's three acts; another reader's one line), `ui/projects` test/project-people.test.ts (changed expectations), `edge/words` |
Then `docs/.../owed/sm-b10-sharing.md`: `ReleaseJudge` and `openDocuments` change behind their names; must act: nobody. Notices closed: the plan's 12 but `n7d02th5x` (7b), and the six above.
Before it: `kernel/passages`, `intake/gathering`, `intake/captured-files`, `found/jurisdictions` and others hold open notices of other changes (`canon notices --below`, 15 packages); most close with unit 1.

## 7a.12 Contracts near 100,000 bytes (after unit 1)
| Contract | Now | Needs | Room |
|---|---|---|---|
| `substrate/norms` | 99,999 | ~+60 (two sentences) | shorten the comment of `normsChangedAfter` ("That a stated end has come [...]") and of `NormChanged` |
| `intake/capture` | 99,991 | ~+120 (`to`, "or shared" twice) | no new item; shorten the comments of `LetterAsSent` and `cameAs` by ~200 |
| `kernel/provenance` | 95,557 | ~+80 | enough |
| `slice/find` | 98,117 | 0 in 7a, ~+700 in 7b | enough |
| `intake/sources` 91,644; `kernel/authority` 84,047; `intake/review` 83,967; `kernel/members` 83,290; `intake/withholding` 80,882 (+1,900); `kernel/record` 76,420 (+1,400) | | | enough |
A contract may not pass 100,000 bytes (BUILDERS.md 1). None is split here.

---
# 7b. The notice to the holder (`173kb6`)
**[READ 9, 11 to 14]** What this section builds, once corrected: a new file or two in `slice/watches`; a match by a subject named in the text or by a leg that rests on the material; projects taken from what a question's page shows; one item for a piece of material and a question.

## 7b.1 What "bears on" is told by
BOB: "notified of all the projects that could benefit"; "Bears on any question". No AI: CANON `fxg4qc`: nothing but its three exceptions "runs AI unattended", and this is none of them.

| Option | What it takes | Cost |
|---|---|---|
| A. A passage laid for the same act and norm | the first project's determinations | nearly nothing found; reads a project's thinking; the package is Port #30's |
| B. The question's words searched in the text | `searchStanding` | all words: almost never met; any word: everything met |
| C. The question's **subjects named in the material** | a question's `about` (people, bodies, offices, contracts, parcels, funds, ordinances, proceedings), against the names the registry holds | misses a question tied to nothing; a widely named body brings poor matches |
| D. What the record ties already: the question cites or is about the document, its archive, a file of it, or a document of the same bytes; or asks about the requirement of a norm whose text stands in it | `legsNaming`, `questionsFrom({ norm })`, `normsResting` | exact, few |
| E. A member marks it | an act | nobody would |
**[READ 11] Of D, only this is taken: a leg of the question rests on the document, on its archive or on a file of it, or the question is about one of these.** Left out: *the same bytes* (a project that holds the bytes has the material), and *a norm whose text stands in it* (a policy captured from limited material is limited likewise, so a question about it is asked where the material is seen already).
**Taken: C or D** (SESSION). Either is enough, and the notice says which. It rests on ties that members made and names the registry holds, so that its reason can be shown in one line. B is left out: its misses are silent and its matches can't be explained.
- **A name** counts where a whole label or alias stands in the text, as "find in this" matches people today (`PeopleNames.in`, `slice/find` src/people.ts), but for every kind of entity; or a reference already read in it resolves to the entity (`referencesIn`).
- **One guard on C:** where a question is tied to several subjects, an `institution` alone isn't enough if it is tied to something narrower too. Else the city's own name would tie every document to every question. Where the institution is all the question is about, it counts. *Tradeoff:* a question about "the City" brings many poor notices, which Bob took; a mute quiets each.
- A question tied to nothing is found only by D. The miss is said in the package's contract, not to the member.

## 7b.2 Which questions, which projects
Everything below is read **as the holder's own call reads it**, at the moment they look:
- **[READ 12] Everything is asked by ops of `slice/question-reading`, in the holder's call: `questions({ about })`, `restingOn`, `drawingsOf`.** `slice/question-keeping` gives its handles to three packages alone, by its contract, so `questionsFrom` and `legsNaming` can't be had here;
- the question is one the holder sees, and stands `open` or `concluded` (`surfaced`, `deferred`, `dismissed`, `divided`: nobody asks it);
- the project draws on it, by `drawingsOf`, which answers those the holder may learn of;
- the project is **discoverable now** (`HiddenReader`), and none the material is limited to. **[READ 12] It is not asked whether it is active, nor what it concluded:** a discoverable project shows no state (`aw74y2`), so a notice that went when it closed or concluded would tell it. A hidden project is never named, **even one the holder is in**: CANON "The holder isn't told that a hidden project could use it." No count, no "and others";
- a leg counts for D only if the holder may see it.
A project that has concluded for itself still counts (SESSION): new material may change a conclusion. That it set the question aside for itself can't be seen from here, and the notice doesn't claim otherwise.
**It tells the holder nothing they couldn't read:** a question page names every discoverable project drawing on it (CANON `1249ha`), and the document is theirs. So nothing leaks through the holder either.

## 7b.3 Where it stands: `slice/watches` **[READ 9]**
It lives in the corpus; its contract has 44,422 bytes; it holds the withholding, capture, entities, record, scheduler and item handles and `HiddenReader` already; its consumer already works once a day over documents; and it already tells one member alone, by an item only their mute quiets, that a document names something they care about (`MARKED_CHANGED`, `named_in`). It gains `slice/find` and `slice/question-reading`; neither reaches it, so there is no circle. Its head gets a sentence: "And it tells whoever holds limited material which discoverable projects' questions it bears on." `x39jdq` should get the same clause from Arch: `ci` asks an entry only of a new package, so the code needn't wait for it.
Not `slice/standing`: its entry says that it "does nothing else". What follows was written for a package of its own, and is kept for its reasons against the others.
It needs `intake/withholding`, `slice/find`, `slice/inquiry`, `slice/question-keeping`, `substrate/entities`, `substrate/norms`, `intake/text`, and nothing needs it. (Not `kernel/authority`, where the canon's notice was raised: it knows no document.)
*Weighed:* `slice/understanding`'s "noticed" sources: told to all who see it, project by project, and its contract is at 90,030; `slice/standing`: by its contract it looks "only at what that member asked for"; `slice/watches`: what members rely on; `slice/inquiry`: beneath withholding; `intake/review`'s suggestions (`sywts2`): made by an assistant's run, shown to everybody who works the question, which is the very thing forbidden here. *Cost:* `app/plane` and `edge/words` lines.

## 7b.4 When it is worked out, and how "once" is kept
**Two halves.**
1. *Kept, by a consumer:* for each document now limited, which entities its text names, and by which name. Table `NAMED (document, entity, name, reading)`, made again when a new reading comes (`readingsAfter`), when the document changes (`factsChanged`), and once a day for names added to the registry since. A document opened or gone leaves it (`registerDocumentForgetter`; a passage removed: read again). It is a fact of the document alone: **no project, question or holder is ever written**, so there is nothing to clear when a project is hidden, and nothing to leak in a copy. Exported `never`: a copy makes it again. **[READ 14]** Such words are the document's: the table is cleared through `registerDocumentForgetter` and by a purge, as the rest of the package's are.
   New in `slice/find`: `subjectsIn(finding, ctx, document)`, the names of every kind that stand in a document's text (~700 bytes; from `PeopleNames`).
2. *At reading, by the item's producer:* for a member's own call, the limited documents **they hold** (`limitedDocuments`, only their own), each archive once with its files; their `NAMED`; the questions about those (`questionsFrom`); 7b.2. Bounded by what one member holds. A document put aside because it isn't read yet gives nothing and says nothing.
*Weighed:* working out matches in the consumer and keeping them: one cheap read, against rows that tie a confidential document to other projects, to be cleaned at every hiding, leaving and hand-off. Not taken.

**Once.** **[READ 13]** One item for each (document or its topmost archive, question), with the key `<document>:<question>`, always the same, naming every discoverable project that draws on it (its `instances`; `yhdy2t`). CANON: "comes once for each question", and it offers to share "with just the projects that the holder picks", which takes several in one notice. Three projects on one question would else be three notices. One that takes up the question later is added to the item while it stands; one muted stays muted. The feed keeps mutes by that key and by member. Told to one member alone, so it is quieted "by their mute, not set aside" (CANON `dn2z24`). It leaves by itself when the material is shared with all of them, opened or removed, when it is handed on, or when 7b.2 no longer holds; if it returns it is the same item, muted if it was. No e-mail (`n6g1rj`, by its like). It is raised at the later of when it was limited to projects (`LimitedDocument.at`) and when the question was asked (`QuestionListed.at`) **[READ 13]**: `drawingsOf` gives no since, and none is needed.
**A new holder** is told afresh, by the key and their own feed, and not that the earlier one left it. SESSION.

## 7b.5 What it says
A **Noticed** item, machine work ("Hint · machine work", `sj6f3n`), addressed to the holder alone; it is about a document, and claims nothing of a public body.
- Summary: "What you hold in confidence may bear on a question that another project works on: {question}" The projects stand beneath by name. **[READ 13]** ("which is asking" would be untrue of a project that has concluded, and that can't be told apart here.)
- Detail, one of: "{document} names {name}, which the question is about." / "The question already rests on this document, and members of these projects can't see it." Not "members of {project}": an administrator may be one who can.
- Beside it: "Only you are told. Nobody in these projects is told that you hold it, or that you left it."
- Door: `shareWithProjects` on the document, whose page opens with those projects offered and **not ticked**; the holder may pick others. Option: the question.
Never: that others were left out; a word that urges. If nothing is shared, nothing happens, and nobody sees that (CANON "nor is it told that they declined").
**To the other project: nothing**, by construction: no item, count, order, timing or error of theirs depends on any of this; `NAMED` is read by no op; `drawingsOf` is read, and nothing written.
A leg "withheld" shows to them exactly as before.

## 7b.6 Commits, sizes, tests (one pull request, after 7a)
1. `slice/find`: `subjectsIn`, ~40 lines; one case in its worker tests for `findInThis`.
2. `slice/watches` **[READ 9]**: contract ~+3,000 bytes, ~350 lines in files of their own (src/held.ts or the like); one worker test file: told by a name, by a leg; the institution guard; never a hidden project, one the holder is in included, nor after it is hidden; nobody else told, a reader and an administrator included; same key after coming back; a new holder; a removed document leaves nothing.
3. `app/plane`, `edge/words`, the prefilled project in `ui/document`; `ui/document`'s test extended. The item needs no screen of its own: `ui/home` shows items by kind.
Closes `n7d02th5x` with a line.

---
## For Arch (in the pull requests' descriptions)
- **7a, nothing must be folded.** Worth a clause: `jppjc8`, that the policy goes along when its material is shared; `72kdx3`, that the covered copies go along.
- **7a, to know [READ 6]:** once a policy goes along, an owner of the new project may release it to the team (`jppjc8`), though the material's holder alone may open that (`72kdx3`). So it is today for every policy limited to several projects.
- **7b:** a clause in `x39jdq` (`slice/watches`), 7b.3. And `sywts2` and `1zj258` say that suggestions of material still held are never notified; `173kb6` is later and tells the holder by a notice, of limited material whether released for use or not. A clause in each would end the seeming contradiction.

## Unsure
1. **Open, then limit again** goes round "neither can be taken back", for a share too: after opening, the holder may limit it to fewer projects while nothing outside them rests on it. Bob chose that for opening (351). A share could be made to hold (the later limit must name each project it was shared with): one more refusal, `shared_for_good`. **[READ 15] Judged: not built.** `72kdx3` itself allows limiting "afterward for as long as nothing outside the projects they name rests on it", an opened one not excepted; a share made firmer than an opening would be a rule nobody gave, and its refusal could tell a later holder of a hidden project. Told to Arch in one line.
2. **How many notices.** Nothing measures how often names in confidential files meet subjects of questions. If the institution guard is too loose the feed fills; the rule stands in one function, so it can be tightened.
3. **`institution` against `body`:** the registry's kinds have no definition in the contract that tells a city from a department. **[READ 16]** Oakland's profile registers the City as an `institution` (found/jurisdictions, profiles/oakland-alameda.ts:101), so the guard meets the case it is for.
4. **Copies read by an older program** (7a.9), and whether the export refuses them, is settled: `table_newer` of `slice/restore`.
5. **The producer's cost at reading:** a member who holds hundreds of limited files each naming hundreds of entities; `questionsFrom` is indexed by subject, but no figure is known. Bound it by a page of documents and go on at the next.
6. **How a feed item's door reaches the document's page with a project offered** was read only in part (`ui/home` src/acting.ts); if it can't carry one, the page opens on the share act alone.
7. The claims of 7a.6 (1), that every package reads the document's sight now, rest on the uses of `limitedTo`/`restrictedTo`/`wholeRestriction` and on every table with a column of projects, read by search and at the places named; not each package in full. **[READ 17]** Tried again by the reader over every use of the three and of `documentFacts().limitedTo`: what was missed is in 7a.6 (4) and (5) and 7a.7.

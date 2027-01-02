# S on paper: what tells joined from readable, and the fence whole

Drawn 2 January 2027 by a worker of Port B #34, by reading alone, in /home/user/sm-b33-ai (15e3ba15fa, which stands on 1418 at c2ed6d424). What 1418 changed since (origin/claude/sm-b32-joint, 563e96446..26293facf: norms, obligations, obligation-forms, `time` ids-seen, `calendar` placed and progressions) touches no line named here but the same files of `time` and `obligation-forms`. Nothing was run or compiled. Code is in short; a builder holds it against the files. Paths are under `packages/`. Sizes count cases too, and are guesses. "Page" is ai-sight.md. **(2)** marks what wants a second reading.

## 1. What the page has wrong

1. **The record can't tell a paper limited in confidence from a project's own work. This is the large one.** Thirteen kinds of bundle carry `restrictedTo: [project]` only to say whose work they are: actions (action-keeping bundle.ts:140), policies of sources (bias bundle.ts:152), consequences, determinations (bundles.ts:282), escalations, filings (bundle.ts:124), follows, plans (surface.ts:193), register imports, standing acts, success records, packets, questions (question-keeping open.ts:203). `visible` and `inSight` (kernel/record rows.ts:405, 290) judge those and a paper alike. Were a limit to open only through a project that one has joined, administrators would lose all of this in an open project in S, against `cpep47` ("in full"), and T could open none of it to the team, against 1425. So the kind has to say which its limit is (3.2).
2. **The limit is judged in some 20 more places than `kernel/record`,** each from `sight.projects` with its own line. Mended in the record alone, search goes on telling administrators of the paper (find gate.ts:70, 103), and a duty is read to them as the project reads it (obligation-forms told-apart.ts:13). Section 4 lists them.
3. **Sights are copied by hand in five places** ({projects, skeleton, administers, keptAway}), and each copy would drop `readsOnly`, which *opens*: calendar sights.ts:24 would then read an administrator the days that they can't see. "Absent means none, so nothing changes" holds for whoever makes no copy.
4. **"The 27 need no change but to their tests" is untrue of four, and `ties` would turn into a leak:** `wordsTold` (placed.ts:65) takes `null` for "nothing to leave out" and returns the whole row. `intake/review` (suggesting.ts:32) takes `null` for "not whole" and tells the suggestion all the same. `contradiction` (free-words.ts:58) makes of it "no respects". `slice/assistant` counts a proposal to everybody unless its words are `whole` (read.ts:307).
5. **`false` of `RunReads` means two things:** the call may not see it, and *nobody* can any more (a paper expunged, a file that gave way, a run of which nothing is known). With `null` for both, one expunged paper would take every open proposal of each run that had read it from everybody, its own member too, and silently. Needs a third answer (3.3).
6. **Not every package keeps who proposed and when:** `slice/content` keeps of a passage only "the assistant" (tables.ts:55).
7. **"The first project in sight":** of the three named, one is so. interpretation proposals.ts:68 is. capture filing.ts:60 asks whether a purpose may be named, and not which is first. record write.ts:1191 asks which projects a limit may name. Two more ask the last: capture filing.ts:74 and withholding limiting.ts:162. The others that choose ask the position already (app/plane assisting.ts:317, contradiction-acts judging.ts:152, assistant handed.ts:61).
8. **The live "leak" is told to members as a promise.** Four texts of the screens and two of the acts say "the administrators and the founder can still see it, unless the project is hidden" (edge/words screens.ts:794, 798, 3210, 3216; acts.ts:144, 1773). It was meant by whoever built it, and no ruling stands behind it. The six change with S. `ui/feed` copies the rule by hand besides (state.ts:96).
9. **`substrate/time` doesn't ask `proposalsTold` on 1418's branch** (the page gave that to B1). It is S's.
10. **Smaller:** interpretation has 22 bytes left, not 4. 151 packages name `kernel/ops` in package.json, not 139. T's "105 above `kernel/authority`" fall due only if a *declaration* of its contract changes (tools/build-cache/README.md, "What a pass rests on"); filling the sight is code.
11. **B2's kernel part is one clause.** By judge.md, `nj1rr41cy` touches neither kernel/record nor `time`. S doesn't open `kernel/store` (its `Sight` comes from ops), so `ng31cwckv` waits on, as Arch's answer 3 has it.

## 2. In one paragraph
The sight says which of its projects are only read. A kind of bundle says whether its limit is a *confidence*. A confidence opens only through a project that one has joined; any other limit says whose work it is, and opens with that work. An open proposal of a machine is there only for whoever may see all that its run had read. Administrators are the only ones for whom anything changes in S, but for the fence, which binds everybody.

## 3. The kernel

### 3.1 kernel/ops. Contract 59,179 -> some 61,900 (38,000 left)
- `Sight` (contract.ts:77): `readonly readsOnly?: readonly Id<string>[]`. Comment: "the projects among `projects` in which the caller takes no part: it reads their work, and nothing that is limited in confidence to them alone. Absent where there are none, or `projects` is every project."
- `joinedOf(sight): AllProjects | readonly Id<string>[]`, new: `projects` without `readsOnly`. Every judge of a confidence asks it. Without `readsOnly` it is `projects` itself, so nothing changes for anybody else.
- `sightWithin(sight, projects): Sight`, new: the sight narrowed to those of the projects that it holds, no skeleton, no administering, with `keptAway` and `readsOnly` carried. For the five copies (1.3).
- `CallerRun` (contract.ts:95): `readonly of?: "member" | "project" | "team"`, whose AI the run's is: whoever's account serves the step. Absent: as today. **Nobody fills it in S.** It stands here so that the type on which 151 suites rest opens once. `runOf` (kernel.ts:192) copies it.
- `frozenSight` (kernel.ts:208): copies `readsOnly`; throws where one isn't in `projects`, or `projects` is "all". An empty list is left out.
- New cases: both throws; the copy is frozen; `joinedOf` with, without and of "all"; `sightWithin` keeps `readsOnly` and `keptAway`.

*Turned down:* `readsOnly` required (fails closed on a copy, but 155 test files make a sight by hand); a separate list that each reader of work asks (the page's own reason).

### 3.2 kernel/record-declared, kernel/record
**record-declared** (65,785; types.ts:75, contract.ts:229, 247): `declareBundleType(name, kind, schemas, limit?: "in_confidence")`; `BundleType` gets `readonly confides: boolean`. `registerRestrictionJudge` (readers.ts:68) refuses a type that doesn't confide with its `type_not_owned` path's like: a *throw*, since it is a defect, and no new code. 45 lines.
**Which confide:** `information` (capture declare.ts:37), `norm` (norms declare.ts:50; its only limit comes from confidential papers, `jppjc8`), and `observation` (content ids.ts:25): a member ticks "keep to the project" for their own account, by the very text that promises it (screens.ts:794). The thirteen others don't.
**How a new kind can't forget:** the record throws where `capturedFrom`, `restrictBundles`, `widenRestriction` or more than one project comes with a type that doesn't confide. What is left uncaught: a new kind that takes one project in confidence at creation and doesn't say so. Said in the contract's comment.

**kernel/record** (78,842 -> some 80,500). By the id's kind, not by a column: no migration, and a bundle deleted since is still told apart.
- rows.ts:405 `visible(sight, project, restrictedTo)` -> `visible(kernel, sight, project, limit)`, `limit` being `{ bundle, to }`; `named(seen)` goes by `joinedOf(sight)` where the bundle's kind confides, else by `projects`. Two in one: `seesAt(kernel, reach, sight, id)` for the nine calls of the form `visible(sight, reach.project, restrictionOf(reach, id))`: audit 92; cascade 93; expunge 87, 237; held 27; reads 136; write 185, 217, 248; and :1147, which has the source's id beside it. Edges give `held.derived.from`: cascade 86, 136; restrict 79.
- rows.ts:290 `inSight`: binds the prefixes that confide (`kernel.types`), and both lists: `j.value IN (SELECT value FROM json_each(CASE WHEN substr(r.bundle, 1, instr(r.bundle, '-') - 1) IN (...) THEN joined ELSE seen END))`. **(2)** for its plan: it runs over each bundle that is limited, not over each bundle. Callers: audit 63, 76; cascade 234; reads 369, the feed; edges 42, which has a `Reach` and no kernel, so the prefixes are best handed in as `edgesWhere`'s argument by `edgesTo`, which has one.
- `shownTo`, `widenedInSight`: unchanged. They name projects, and an open project's name is no secret.
- write.ts:1191 `projectsAsked`, with capture filing.ts:74 and withholding limiting.ts:162: each project named must be one that the caller *joined* (`joinedOf`). Else an administrator would limit a paper out of their own sight. capture:77 asks that of the scheduler's calls already. A work's own `[project]` passes, since only who joined can act.
- New in the contract: `limitLetsIn(hold, sight, bundle, to): boolean` ("whether a sight lets in who holds it where that bundle is limited to these projects; it is not asked whether the bundle is held") and `kindsInConfidence(hold): readonly string[]`, for Find's statement alone.
- record.ts `Creation`'s comment: "each a project its creator sees" becomes "has joined".
- New cases (record): a paper and an action, both limited to an open project that is only read: `readBundle`, a page, the count of `audit`, a cascade's flagged, an edge's citer, history after deletion; kept away still wins; limiting to such a project is `restriction_unseen`.

**kernel/provenance** (97,744; 2,256 left): documents alone, so `joinedOf` in `seenBy` (kernel.ts:191, 194) and `isTold` (removals.ts:94). `visible` and `sightValues` (82, 87) stay: they go by the project a row is recorded under, and every reader filters by `seenBy` after. Contract: paper-1-read.md 1f's clause at `recordReceipt` (:686), 160 bytes. Closes `nbazc03t2`, `nms45spe3`. 30 lines.

### 3.3 kernel/work. Contract 47,952 -> some 48,900
- `RunReads.seen` answers `boolean | "gone"`. `true`: may see all. `"gone"`: nothing that is kept from the call, but something that nobody reads any more. `false`: something is kept from it, or nothing is known of the run. Additive: made-up readers that answer a boolean still compile.
- `proposalsTold` (told.ts:81):
```
if (!machine) return held;
const reads = seen({ by, at: made });
if (reads === true) return held;
const isTheirs = held.aside != null && held.aside.by === ctx.caller;
if (reads === false && taken === null && !isTheirs) return null;
if (no free words) return held;
// then as today
```
  The early return for an op without free words goes: of such a one it was "nothing to hide", and now that it exists is hidden.
- **Set aside by somebody else: `null` too.** It is no member's. **Set aside by the caller:** told as today, without the words: they were told it once.
- The rule in the contract's head (:26-46): its table gets "open, or set aside by another: is told nothing"; "Nothing beside says that words were left out" stays. The text about `beside` now serves what was taken up, and what is gone.
- Old cases that become untrue (test/told.test.ts): :52 (beside, LATE), :91 ("an op that takes no free words has none to hide"), :93 (nobody says: now `null`). New: "gone" with beside and whole; aside by the caller and by another; taken up as proposed and edited, by a call that may not see.

### 3.4 kernel/authority. Contract 84,367, comments alone: +300
- sight.ts:16 `memberSight`: keeps the joined set; `readsOnly` = what administering added. Left out where empty. 10 lines. **Invited and administering** (`fay` in the case): in `projects` and in `readsOnly`.
- So that T changes sight.ts alone: readers.ts:89 (an assistant's position), marks.ts:156 (`inRun`) and projects.ts:124 (`standingFromSight`) ask `joinedOf`. Same answers today. 9 lines.
- Old case: projects.cases.ts:296 gets `readsOnly: [open]`. New, through the real record: an administrator reads an open project's action and not its limited paper; after they join, both; after they leave, again not (`w62e6h`).
- Notice `nbdjf6v51` closes with S1 (section 9).

## 4. Every other judge of a limit
**One line each, documents alone: `joinedOf(ctx.sight)` for `ctx.sight.projects`**
| File | What an administrator would else go on learning |
|---|---|
| intake/withholding items.ts:58 | what was removed of a paper that is gone |
| substrate/time events.ts:1352 `letsIn` (so analysis, money-sums, obligations by `seenOrGone`) | that an event rests on it |
| substrate/obligation-forms told-apart.ts:15 | **the project's whole reading of a duty**, with its days |
| slice/docket held.ts:25; docket-inbox suggestions.ts:39 (the document's part; the run's project stays by `projects`) | an expunged paper's row |
| slice/follow-readings state.ts:183 | the same |
| slice/question-keeping targets.ts:62 `limitSeen` | a leg on a thing that is gone; :90 asks `limitLetsIn`, which has the id |
| intake/interpretation proposals.ts:68 | none: a run over a project that they haven't joined, which is then refused |
**By the kind, `limitLetsIn`:** slice/network reads.ts:70 (`bundle` is in the change); project-stances seen.ts:21, 46 (`thing`); understanding named.ts:140 (`#judged`, of a bundle; `#passes` of a row and `#rowLimit`:111 by `joinedOf`); ui/feed state.ts:96 `maySee`, which pushes a notice to somebody who isn't calling: custody counts only where the kind doesn't confide.
**slice/find** (89 bytes left, contract untouched): gate.ts:70 `holdsLimited(sight, limited, id)`, callers call.ts:119, fresh.ts:98, 107, 110; gate.ts:103 binds `joined` beside `seen`: `d.limited` by `joined`; `i.limited` by `kindsInConfidence`. Its count, its page and its snippet all go by this gate. 70 lines.
**The five copies -> `sightWithin`:** calendar sights.ts:24 (adds its own `keptAway` after); analysis-proposals asking.ts:84; office-acts asking.ts:33; contradiction-acts judging.ts:138; assistant read.ts:369 (`keptAway` is reckoned there; what it adds at :395, `withOthers`, is work and stays).
**Looked at and right as they are:** whatever asks `heldAndVisible` or `readBundle`; the 40-odd `seesProject`, which ask of work; `wholeRestriction` in docket-documents, file-safety, file-tools, sources, litigation-holds, norms follow-material, norm-answers, operations, steps, success-records, filing-facts, which ask whom a thing is limited to and not who asks; aspirations contacts.ts:43 and question-keeping effects.ts:188, whose lists go through the record after.

**Does a state turn firmer about a government?** It may for an administrator: a payment or an event on a limited paper goes from their view, and "met" can't be read there. They then read what any member outside the project does, which 1400 and 1418 made "can't be told" and not "overdue". That is why told-apart.ts must go with the record: with one of the two alone they would be told a state by the project's reading and refused its ground.

**Who loses, and are they told?** Administrators and the founder: papers, policies and accounts limited to an open project that they haven't joined, with search, counts and notices of them. They may join by asking. Nothing tells them: for-arch.md, 2. Nobody else learns or loses by section 4.

## 5. The fence, package by package
What `null` does was read at each call of `proposalsTold`. In **most nothing changes but tests,** since a `null` row already leaves the list, its position and its acts alike: interpretation, withholding's list, money, norm-binding, obligations, organisations, analysis-proposals, office-acts, citing, understanding, steps, case-drafts, determinations, filings, action-dates, counsel-packets, plan-replies, docket-inbox, following, sweeps, guides, register-imports, wizard-scripts, question-keeping. The probes (`readsAllOf`, `=== ANY`) answer as before. Notices and To-dos found go through the same reading (understanding items.ts:242, case-checks notices.ts:52). **Not followed:** each page above them, and case-drafts proposals.ts:99, which *counts* a draft's proposals by the table: its builder looks whether that number is told.

| Package | Change | Lines |
|---|---|---|
| substrate/ties | `wordsTold` -> `Row \| null`; `isToldOf` and it become one `telling(state, ctx)` that placedIn (themes.ts:180), `standingFor`, asides (:322), `hunchOf`, lists (:508, :636), :690 and searched.ts:278 ask. A hunch hidden doesn't hold its place: the next one at the same target stands | 110 |
| intake/review | `toldTo` -> `Row \| null`; `ofPair`, the two lists, `answerRun` and `own` go by it. `isToldOf` by the project stays beside | 70 |
| slice/contradiction (6 bytes left) | candidate.ts:171 `seesSides`: and, of a machine's that no member took up, judged or made a duty, `tellingTo(eyes).sees(made)`. `candidatesOver` goes by `seesSides`, so the same pair found again by another run is raised anew and told. A "contested" mark rests on a member's act alone (disclosing.ts:225), so no fact turns firmer | 80 |
| intake/withholding | list: as it is. **flagRun (redacting.ts:106):** a place flagged by a run that this one may not be told of no longer stops a second flag; `flaggedTold` tells one for each place. Else a detail to cover would be found again and shown to nobody | 40 |
| slice/assistant (93,746) | carried.ts:123, read.ts:228: `hadRead` tells `gone` from `unseen`: a document that `thingsSeen` calls "gone", or a file that gave way, is gone; "withheld", "untold" and work are unseen. Own run: `lostFrom` is "gone". read.ts:307 `counted`: every op that proposes, not only `whole` | 90 |
| substrate/time (1,094 left) | proposals.ts:140 `seen`: and `proposalsTold` with a constant without free words; `proposer`, `machine` into the three short SELECTs (:231, :300, :425). Another's reason for setting aside goes with it | 60 |
| slice/bias | policy.ts:278 `untaken`, :298 the list and its position, :424 setting aside | 50 |
| intake/gathering (10,800 left) | told.ts:201, a request that a run made: beside the run seen, `told({ by: run, machine: true, at: asked })`. Takes `kernel/work` as a dependency and a hold at its start; app/plane gives it | 70 |
| slice/content (7,195 left) | below | 130 |

**content (2).** A passage that the assistant marked and nobody cites tells where in a paper a run found something. New table `proposed` (`document`, `address`, `run`, `at`; key all but `at`), written by `proposeCitable` alone. A piece made by the assistant that has a row there and no member's use is told where the call may be told of one of its runs; `cite` and a member's own marking delete the rows, in their transaction. It leaves contentOfDocument, the lists and counts by `rowsFrom`, and Find's source of pieces. `contentOf` by an address that the caller has stays: who has it was given it. *Smaller, turned down:* leaving out every uncited piece of the assistant's: its own member would lose it too.

**Tested ways by which a hidden one could still show:** taking up by its id -> as one not held, everywhere by the same `null`; the position of a page -> refused alike; a run told "set aside already" by one it can't see -> ties' asides, mended above; the count on a run's page -> `counted`.
**Who loses:** teammates lose, of a run over an open project or a question that had read something kept from them, that it proposed at all. Until now they saw the proposal bare. The run's member has it. Where that member leaves the team, nobody has: it stays held, and the same work may be asked again. Nothing says so to teammates: that would tell them.

## 6. Words (edge/words)
No new code; `test/unmet-types.ts` gets nothing (no new type of codes).
- refusals.ts:1082 `restriction_unseen`: "One of the projects named is not one you have joined." / "Choose from the projects you have joined."
- screens.ts:794: "Unless you tick this, the whole team can see your account. If you do, only members of the project can. You can open it to the team later."
- :798: "For something given to you in confidence. Unless you tick this, the whole team can see the file. If you do, only members of the project can. You can share it with more projects, or open it to the team, later."
- :3210, :3216: "From then on only members of the project you came from [the projects you pick] would see it. Others on your team may have read it already."
- acts.ts:144: "From now on only members of these projects see it." :1773: "Members of the projects you pick will see it too, with who gave it and what was noted about it. This can never be undone."
- Whatever page offers projects to limit to must offer those joined: ui/document keeping.ts:557 takes "own projects" but for those one is invited to, and ui/intake has a list of its own. Whether either holds a project that an administrator hasn't joined was not read: part 4 looks.

## 7. Migrations, and what stands from before
- No row is changed. One new table in content; passages that the assistant marked before have no row there, were told to everybody already, and stay so.
- Limits: judged as they are read, so they close for administrators with the first call after the landing. Nothing that an administrator did with such a paper is undone; what they limited to a project that they hadn't joined leaves their sight, and its members may open it.
- Open proposals: judged as they are read. Those of a run of which nothing is known (a copy from before `RESTS` travelled) are then told to nobody, and can be asked for again.
- Find's index: unchanged, since it keeps the limit and judges at reading. Exports and copies: unchanged.

## 8. The cut. Two landings from one paper (recommended), seven parts
**S1, limits** (the live leak; parts 1 to 4) and **S2, the fence** (5 to 7). kernel/ops opens in S1 alone, so the dear suites run once; kernel/work's changed type is used by assistant and app/plane. S1 then mends the notice without waiting for the fence, and each is read by itself.

| Part | Holds | Needs | Lines |
|---|---|---|---|
| 1 | kernel/ops; kernel/authority; provenance, with the clause | – (gives `joinedOf`, `sightWithin` first, types alone, in an hour) | 330 |
| 2 | record-declared, record; the mark in capture, norms, content; the three judges of what a limit may name | 1 | 400 |
| 3 | the one-line judges; the five copies; each with one case of an administrator | 1 | 330 |
| 4 | find, network, project-stances, understanding, ui/feed; edge/words | 1, 2 | 340 |
| 5 | kernel/work; assistant; ties; review | S1 | 400 |
| 6 | contradiction, withholding, time, bias, gathering (with app/plane's line) | 5's kernel/work | 370 |
| 7 | content; old cases of the 24 packages whose code stands | 5's kernel/work | 400 |

Some 2,570 lines; the page had 1,200. Order: 1, then 2 and 3 side by side, then 4; 5's kernel/work, then the rest of 5 with 6 and 7. Files of two parts: content (ids.ts in 2, the rest in 7), withholding (limiting.ts, items.ts in S1; redacting.ts in 6), contradiction none. project-stances and contradiction have 6 bytes left and their contracts aren't opened. Part 7's old cases: 33 made-up run readers, 24 of them in those packages; whatever expects "the proposal with an empty reason" of a run that the call may not see now expects none, or is made `"gone"` where the case is about a paper expunged. **Each is found by search before anything runs.**

**Suites due.** S1: `Sight` is in `CallContext`, so nearly all that use an item of ops: 151 packages name it, 185 stand on it at any depth; `pnpm check` tells which. Those never run here go to ci. S2: kernel/work and the changed packages (ties, review, contradiction, withholding, time, bias, gathering, content, assistant, app/plane), the 24 whose cases change, and edge/words if a word changes. Since passes go by an item's declaration, S2 doesn't bring the 151 back.

## 9. Rulings, for the description
1. **A limit is a confidence or says whose work a thing is; its kind says which.** *Tradeoff:* a kind is one or the other for good. Turned down: a mark on each limit (a migration, and every writer has to give it); leaving all limits to joining (administrators lose an open project's work).
2. **Papers, policies and members' accounts are confidences.** *Tradeoff:* an account limited to an open project stays with its members when T opens that project's work.
3. **A limit may name only projects that one has joined.** *Tradeoff:* an administrator who wants a paper limited to another project asks somebody in it.
4. **What nobody can read any more hides no proposal;** it takes the words, as before. *Tradeoff:* three answers in place of two.
5. **A run of which nothing is known: its open proposals are there for nobody.** *Tradeoff:* lost in a team's old copy; asked again.
6. **Set aside by another counts as open; by oneself it stays told.**
7. **What a hidden proposal stands in the way of is free again** (ties, contradiction, flags). *Tradeoff:* the same thing may be held twice, and both are seen by whoever may see both.
8. **Whose AI is a field that nobody fills yet.** *Tradeoff:* one unused field until T, for 151 suites run once less.

## 10. For the folds (item 1408)
- `cpep47`: "in full, but for what is limited in confidence to a project that they haven't joined". Done by S1. Owes: none.
- `72kdx3`: "to projects that they have joined"; who sees: their members, administrators not besides. Owes: none.
- `jppjc8`: a policy of an open project goes by joining. Owes: none.
- `xchknf`: the administrator's row: "but for its limited papers". The rest of fold 2 waits for T.
- Fold 1 (*What an AI makes is shown only to whoever may see all that it rests on*): done by S2 for what is proposed. **Owe still:** `slice/run-kinds` and `slice/assistant`, the sort `own` for a member's notes, and that the run says "Only you can see this" (T's AI part).
- Fold 3 (`86wenk` and the rest): nothing of it is done; ops alone has the field.
- cites of `cpep47` and `72kdx3` in code were not held one by one (21 files name the first).
- Closes: `nbdjf6v51`, `nbazc03t2`, `nms45spe3`. Stays: `ng31cwckv`. `nj1rr41cy`: no kernel part.

## 11. What T must know from this
- **An open project's own work that quotes a limited paper.** A determination, plan or draft of an open project rests on `[project]` and is no confidence, so T would open it to the team whole, with words from a paper limited to that project. Today administrators read it so. The page says that all which rests on such a paper stays closed; I found no general judge that does it. T needs one before it opens: for-arch.md, 4.
- `gate` (project-stances gate.ts:60) then says `sees` for everybody; acts go by position and stay closed.

## 12. Not checked
Each of the 40-odd `seesProject` in its page; the plan of `inSight`'s statement; part 7's cases one by one; whether a fleet or export reader makes a sight of its own beside the five; 1418's branch beyond its list of files.

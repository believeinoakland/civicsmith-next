# Contract of `slice/action`

Written 22 December 2026 (harvest map §6 items 118, 156, 200-202, 208, 235, 243, 309-366; survey G §1 to §4; `determinations.md`, `docket.md`, `steps.md`, `projects.md`, `understanding.md`, and `case-preparation.md` on its branch). Contract only, type-checked; no test run. "Old" is the read-only repository; K numbers are in its `build/rulings.md`.

**In short.** A member starts an action to an office, an outlet, an organization or an audience, sends it by their own means, and records what went out, what came back and what never came. Each deadline says why it is due and is counted afresh whenever it is read. Seeking evidence is never held back; claiming a breach needs a determination, or one of two grounds with a reason. Pressure is kept as evidence. Any member who can see something may put a litigation hold on it.

**Kept whole.** Of SURVEY.md's five reasons, only size could split it. Its six old modules hold 11,368 lines, 8,619 without comments and blanks; about 340 of day counting are `substrate/time`'s now, about 1,900 judged a YAML document's keys, which typed ops end, and splicing, leases and ledger scans go with the one rewritten document. What is left is about 5,500 by estimate, not measured, with a contract near 2,100: at the limit, not surely past it. If the code passes 7,700 lines, **pressure and holds come out first** (`slice/holds`): their tables name an action, a case or a project by id, and the rest of the package asks them one thing, whether a hold stands. *Against:* a large package, one builder's whole view, and a later move if the estimate is wrong.

**Holds are here, not in `slice/plans`.** The canon gives them to this package (`w16ang` implements `g6bcrb`, which holds `rxpkca`). A hold may be on an action or one entry of it (`zvg7vw`), so its owner must resolve entries under their sight and answer the kernel for an entry's documents. `slice/plans` knows neither and is a level later, and a hold needs no plan. The kernel asks one check, registered once, and says that whoever holds the holds also tells of removals under them (`askHold`, `expunge`). `holdCheck` fills that slot.

## What a member would meet

### Settled, with the source
1. An action speaks to a role, never to a private person, and never to a typed name in an office's place (`01a54q`, `dw24zk`). One action for one office; others are copied (`d730yd`).
2. Records requests, requests for comment and asking an office to look are never held back (`jehzrp`, `v54d2e`).
3. Any kind of action may claim a breach, since what its text does decides, not its kind (`v54d2e`, `v0sc9r`). A claim goes to an office and rests on a live noncompliant determination, or on a legal deadline or an irreversible act, with a reason that everything prepared from it discloses (`e75rf0`, `7tkt9r`, `5b700g`, `6k13t3`, `mdja54`).
4. Kinds come from the place's profile, but for three (`d8jx0s`, `3c0nw4`). A risk nobody stated reads "undetermined", never "tier 1"; the stricter governs, so a kind only counsel may file stays so whatever a member states (`bdt86h`). A case publishes the risk that governs its breach claims, and "undetermined" where nobody stated one (`pnhs15`).
5. Civicsmith sends nothing. A member sends, and records it (`rdgm2h`, `edrpre`).
6. A deadline names its basis, is worked out and never stored, and is a member's statement; one from a profile is only proposed (`3x3dej`, `qd7rb1`, `x7ct7b`). A records request's cites a law on its list (`70tr0q`).
7. An uncertain date reads "possibly overdue" between the first and the last day it may fall on (`rctqk2`). A passed date is a question, told once; only the member's own reminder repeats (`4vgeqc`, `m9b3rh`, `dt26kx`). One date gives one item, whether a step, an adopted duty or the action holds it (`xenz0n`).
8. Silence isn't recorded against somebody who owes no reply, nor before a member has said that they owe one (`5j4vm2`, `3c0nw4`).
9. A reply is evidence wherever it is found, in fixed words with the office's own beside. Nothing rates it (`j7jxx2`, `8sn115`, `37bgcp`). It changes nothing the team chose (`mqv3vn`).
10. A confidential action, and anything of a counsel matter, is in nothing published; what was published before stays (`4fg23w`, `htx6k7`, `k8qf1p`). A reporter's name stays inside (`6rk4cv`).
11. An invited member who hasn't joined sees a short form and acts on nothing in the project (`9k444v`, `7cvd5p`; Bob, K4557).
12. Any member who can see an action, an entry, a case or a project may hold it, or release it, with a reason (`zvg7vw`; Bob, item 118). While it stands nothing it covers is purged, published at a set time, cleared from the inbox or expunged as confidential (`6v3f9w`, `rtryvj`, `5qbxm3`; Bob, K1253).
13. Nothing records who read a hold notice (`9sq2hv`).
14. A file of the member's own deadlines can be saved; there is no feed (`hjf749`).

### Decided by the session, with the tradeoff
15. **An action may be made in no project,** and every member then sees it. The canon has each name "the project it was made in". A step on questions or for the team may need a records request. *Against:* less private by default; the screen should offer the project first.
16. **Outlets and organizations are chosen from the record's entities too,** not typed. *Against:* a member adds the outlet first.
17. **The gate is at the start as well as at approval.** An action that claims a breach with no ground isn't created; `beforeStarting` shows every reason first, and the member can untick the claim (`xqks2a`). *Against:* a breach action can't be drafted ahead of its determination; a plan's option can.
18. **An action whose determination falls away isn't stopped.** It is marked, a Status item comes, and an approval is judged again. Recording a sending is never refused: it happened. *Against:* a member may send what no longer stands.
19. **Recording the first sending moves the action to "awaiting", and a reply moves it back to "active".** *Against:* a state moves with no act naming it; the history shows it.
20. **An ended action can be reopened, with a reason.** The canon's list has no way back. *Against:* an end is less final.
21. **Taking an entry back leaves it readable and counting for nothing.** "Append-only" (`svwcqz`) gives no remedy for a mistake. *Against:* one more state on a ledger.
22. **A receipt is asked for with the sending.** Law counts from receipt (`687gyk`), so without one the office's duty has no day, and the screen says what is missing. It is never counted from the sending instead, as the old code did. *Against:* one more field, and a request with no receipt shows no overdue duty until somebody fills it in or states a date.
23. **After something was sent, the addressee is fixed.** *Against:* a wrong address means another action.
24. **What came of an action is in the member's words and claims no impact;** a change in the world is a success record. The old code graded an "impact" here. *Against:* two places to write an ending.
25. **"No such record exists" is a mark beside the outcome,** so the six outcomes stay as `23vax9` lists them. *Against:* two fields for one letter.
26. **Asking again of the same office is "reconsideration"; a court filing is no stage of a request** (`vrby7r`). *Against:* the old stage names change.
27. **A law or a risk taken from a machine's proposal needs the member's own reason,** and nothing else rewritten. *Against:* `eg4sh8` could be read as asking for the citation in their own words, which a citation hasn't got.
28. **The date passed goes to the action's contact, then to who started it, then to the project's owners.** *Against:* others on the project see it on the page alone.
29. **A hold on a case covers its project.** The kernel's check knows bundles and projects, not cases, and what a case may rest on can't be told apart. *Against:* more is kept than the case needs.
30. **While any hold stands, a thing whose project can't be told counts as held** (`6v3f9w`); with none standing anywhere, nothing does. *Against:* one hold can stop an unrelated purge.
31. **An administrator is told who placed a hold on something they can't see,** and nothing else, so that they know whom to ask when a purge is refused (old code). *Against:* it tells that something is held.
32. **Saying "no hold is needed" for a legal threat is an act with a reason,** and ends the To-do. *Against:* a member may wave a threat away; it is by name, and a hold can still be placed.
33. **Releasing a hold is terminal in weight,** as the old build had it (K1134), after a screen that shows what it frees. *Against:* heavier than placing one.
34. **Placing a hold needs neither "contribute" nor having joined.** *Against:* a member with no other right can stop a purge.
35. **"Our move" and "their move" follow from the state.** *Against:* no way to say that both must act.
36. **The team's earlier records of pressure on a docket stay the docket's;** they are listed here with the rest. *Against:* the list depends on two packages.
37. **A public comment's minutes** (old DEC-340) have no place: no canon entry holds them. *Against:* a member keeps the comparison in a note. For the discussion session, as survey G Q11 says.
38. **The old index of the team's own lateness is not here:** no canon entry has it. *Against:* a team counts by reading its dates.
39. **Limits:** 12 laws, 12 things sought, 20 copied offices, 20 partners, 50 things rested on, 50 claims in a reply; texts of 2,000, 500 and 200 characters. All old but the 50 rested on; none measured. *Against:* a longer request is a document, which is what is sent anyway.

40. **Whose words a reply is gets asked each time,** and only the office's own count among its replies or answer the action. *Against:* one more question for each reply.
41. **A case still being drafted is held by holding its project,** since it has no id of its own yet and the project's hold covers as much. *Against:* the screen must say so.
42. **A hold on one case doesn't stop another case of the project from publishing at a set time,** though it keeps the whole project's material from removal. *Against:* two readings of one hold, and the screen must state both.
43. **Before a hold is released, the member isn't told that a hold they can't see also covers something;** every answer says that one may (`yw3b6b`). *Against:* they learn less than an administrator does (31).
44. **Taking back the only sending returns the action to "planned",** and it may be addressed anew. A late reply on an ended action leaves it ended. *Against:* a second way back, and a member must reopen by hand.
45. **A member's own reminder comes even after the action ended,** as they asked (`dt26kx`). *Against:* one item that may be stale.
46. **A date settled by mistake can be opened again, with a reason.** *Against:* a settled date is less final.
47. **An invited member sees an action from its first sending on,** with the office or organization and none of the project's words (`7cvd5p`). *Against:* a project with nothing sent looks idle to them.
48. **When a member leaves the team, dates of theirs on actions of no project are told to the administrators.** *Against:* they may know little of the matter.

### Truly Bob's
None found. Survey G's one near question, a hold against an expunging, was settled since (`5qbxm3`).

## Choices of structure, with tradeoffs

1. **The action is a bundle; entries, dates, holds and promises are rows.** The timeline, a trigger and an edge each need an entry's own id (survey §2.2). *Against:* a search finds the action's words and not an entry's; the record's history shows only the core.
2. **An entry and pressure are kinds of row,** so a question can cite either, and `arose_from`, `responds_to` and `references` end on one. *Against:* two resolvers.
3. **Two ops change an action,** one with a reason and one without, each taking one change. *Against:* long lists of codes for one call.
4. **One kind of work for five proposals,** and one accepting op. *Against:* the same.
5. **`next` on an entry is an ordinary dated entry tied to it** (`wg6f63`). *Against:* none seen.
6. **A re-examination is a feed** (`responsesAfter`), not a callback in the act's commit (survey K12). *Against:* the plan's marks come a moment later.
7. **`registerRemovedUnderHold` takes a source from each package,** eleven on `main`, with this package's own, determinations' and case preparation's to add, wired by the root. *Against:* one forgotten is silent. For the build: the root's test names each package that offers one.
8. **`createFor` and `recordSentFor` join the caller's transaction,** so an option and its action, or a filing and its sending, land together. *Against:* those packages open the transaction.
9. **Filing a reply on the docket stays `fileToDocket`,** which takes the entry's document. *Against:* two acts for one reply, and `docket`'s `fileFor` has no user here.
10. **A counsel mark is asked of `kernel/authority`,** which answers `true` when in doubt. *Against:* a fault hides a team's acts from its own case until it passes.

## What other packages must offer or change

**Must change first, for part of the code**
- **The case reader** (`CaseReader`, given at start by the root): from a project and a case's id, whether the call may see it. `slice/publication` (`publishedCases`) answers for a published one; `slice/case-preparation`'s `preparedCases` for a prepared one, but as an op that answers pages. A read by the case's id, for whoever has joined, was added when this landed: `preparedCaseSeen`. Anyone else can't see the prepared case and holds the project.
- **`slice/case-signing`** (its branch): `registerOpenRequests` asks by draft and wants each reply's answer in words; `openRequestsFor` takes the findings and answers claim by claim. The root turns the draft into its findings, and the words are the catalog's. `HoldsReader` is `publicationHeld` with the project and the case.
- **`slice/steps`**: a way to start a step inside this package's commit, when a request is started for it. Until then the step must have been started (`step_not_started`), and the screen does so first.
- **`slice/network`**: a week of entries and dates alone writes no bundle, so it isn't counted as work (`mdtadz`). It needs a slot, or a read of `actionsChangedAfter`, as `steps.md` asks for steps.
- **`slice/case-preparation`** (its branch): its `OutwardActsReader` says `slice/action` fills it, escalation's acts too. They come through `registerOutwardActSource`. No change of type.
- **`found/jurisdictions`**, data: no kind of the Oakland profile says that it thanks (`shape: recognition`), and the profile holds no templates and no phrasings (survey C6; its guides have been written since). Which kinds seek evidence is the product's own two requests; a profile's kind claims a breach only where the member says so.

**Smaller**
- `substrate/policies`: nothing changes; the root registers `ownSendingCheck` there as `team_sending`.
- `substrate/obligations` (the reader of `stateKnownOn` and `arisingIn` is `slice/plans`) and `kernel/store` (each package tells of its removals under a hold by a feed): both comments were put right when this landed.
- `slice/projects`: `projectSkeleton`'s third part is `projectActions` here.
- `slice/docket`: a mark of pressure on a filing is a To-do for a hold here once read; nothing is asked of it.
- `slice/guides`: outcome words in `after` are `ReplyOutcome`.

**What the packages above and beside do.** `slice/case-signing`: `openRequestsFor` (once, a line of fact), `publicationHeld` before an edition set for a time goes out, `registerOpened`. `slice/filings`: `actionOf` for disclosures, tier and stake, `recordSentFor`; fills `registerBundleAction` with `actionOfFiling`, so that a hold on an action keeps its texts and packets; the hold notice's text. `slice/escalation`: `registerOutwardActSource`, `actionsChangedAfter`. `slice/plans`: `createFor`, `linkMatter`, `responsesAfter`; fills `registerReplyFollower`, by which recording a reply may start runs for options (`gnxwr1`); adopts promises in a reply as duties (`j806g1`). The root: every reader in the package's `CLAUDE.md`, and the sources of structure 7.

**What blocks the code.** The code of `slice/determinations`, `steps`, `docket` and `inquiry`. Holds and pressure on projects, dates, and correspondence can be written on merged packages with stand-ins for those four.

## Rules of its groups that others meet

The package's entry implements whole groups (`w16ang`). These of their rules are not met here:
- **`slice/filings`**, when a text is prepared or approved: `fbybmj`, `n32n8k`, `y8zgab`, `mvz62j`, `a99j6g`, `w37m75`. It points out the sentences of `v0sc9r`; "treat the act as a breach claim" is then `changeWithReason` here, on any kind. It prints the disclosures this package answers (`00ss3p`). `x5da1t` is its counsel packet, with `slice/export`'s copy.
- **`slice/plans`**: `dj0mga`; and `9m5wf6` for its options, as `slice/filings` for templates, `slice/guides` for guides and the assistant's packages for drafts.
- **The profile's data** (`found/jurisdictions`): `gyxb5n` and `dt313m`, by each kind's tier; `p5wx7g`, `xhkyqk`, by holding no kind for policy advocacy or for a candidate. A kind called `other` is not checked for either: `slice/filings` points out the sentence.
- **`kernel/authority`**: `1fheh6`, the declared kind of work, which this package never reads; `6hx4m9`, by a member's own hidden project.
- **No package yet:** `rdj7v6` with `tanrdb`, the check of a member's own advocacy text. It fits `slice/filings`, which has the check against the record; its contract should say.
- **Nothing to build here:** `m9aq1r`, `epyb3b`, `v15c7p`. No field states a policy position or calls anybody a bad actor, and a lawful demand is a stated ground of expunging.

## Technical questions

All seven are folded as recommended (22 December 2026, harvest map §6 item 372 (4)); of T7, `havbwy` and `4vgeqc` were already within this package's groups.

- **T1. `k785yd`** (open: the rest of the fixed vocabularies). *Recommend, and written:* the stages, bearings, promises, press terms, whose deadline and how a date stands, as the contract lists them. It can then close.
- **T2. `59z3wa`** has no way back from an end (20) or to "planned" (44), and "an overdue entry is marked overdue" where the state is derived. *Recommend:* "an end that did not hold is reopened, with a reason".
- **T3. `23vax9`** lacks "no such record exists" (25), on which `slice/projects`' stages wait. *Recommend:* add the mark, not a seventh outcome.
- **T4. `7vkb7r`** has no act "say that no hold is needed" (32). *Recommend:* add it.
- **T5. `p61btm`** against 15. *Recommend:* "each naming the project it was made in, if any".
- **T6. `n3g4g5`** (open: member-facing parts of retention and holds): the hold's half is `7vkb7r`, `c0p1qh` and this contract. *Recommend:* narrow it to retention clocks.
- **T7. Links.** `rxpkca`'s neighbors outside the package: `6v3f9w` and `5qbxm3` to this package as well as `kernel/store`; `havbwy` here and at signing; `4vgeqc`, `9k444v`'s third part. *Recommend:* link.

## For the build: where a fault is likeliest

A hold's preview and `unseen`; `responsesOf` and `actionsAtAGlance` counted through sight; `followedBy` naming an unseen action; `basisMoved` where the determination is unseen; the toldBy rule with a duty the reader can't see; `ownSendingCheck` telling of a hidden letter; `requestsSent` under each caller's sight; one date through step, clock and duty; and a purge asked while a hold is being placed.

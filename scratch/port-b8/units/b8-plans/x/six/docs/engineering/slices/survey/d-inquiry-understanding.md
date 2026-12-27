# Slice survey D: inquiry and understanding

Written 22 December 2026 to prepare the contracts of `slice/inquiry` (canon `8r795h`) and `slice/understanding` (`8yp0rz`) (harvest map §6 items 200-202). Sources: the canon by key; `docs/specs/08`, `08a` (sections named); `docs/harvest/HARVEST-MAP.md` ("map", "item"); the merged contracts in `packages/`; the old repository's requirements ("old `<module>` R<n>") and source (file:line). Old line counts are the map's (source / tests); "code" is my count without comment-only and blank lines. "(inference)" marks a reading of mine no source states. No test was run.

**In one paragraph.** The thirteen old modules (30,535 source lines, about 23,400 of code) cannot be two packages. A package lives in one scope (`hsyvbz`; `kernel/store`'s `bindPackage`), and both entries hold team-wide work (questions, versions, hypotheses, contradictions) and one project's own thinking (stances, selection, milestones). The project-scoped half of both is the package the substrate already calls `slice/projects`. I propose six packages: `slice/basis` (pure), `slice/inquiry`, `slice/steps`, `slice/contradiction`, `slice/understanding`, `slice/projects`. Of the two duties the substrate gave `slice/projects`, the confidentiality reader belongs in `kernel/authority`, and the replay of cascades belongs to `slice/projects` but over a feed `kernel/record` should offer once for every owner.

## 1. Dependencies

### 1.1 The proposed parts and their levels

Levels are relative to this group.

| Level | Package | Scope | Old modules (source lines) | Same-tier dependencies |
|---|---|---|---|---|
| D0 | `slice/basis` (new) | none (pure) | `inquiry-grammar` 2,056; `basis-version-grammar` 1,128; `strength`'s `arithmetic`, `method`, `origins` 875 | none |
| D1 | `slice/inquiry` | meaning | `leg-earning` 1,407; `inquiry` 3,851; `citation` 2,148; `basis-versions` less its project acts, about 2,150; the rest of `strength`, about 2,200 | basis, `slice/content`, `slice/bias`, `intake/capture` |
| D2 | `slice/steps` (new) | meaning | `steps` 1,715 | inquiry, `slice/find` |
| D2 | `slice/contradiction` (new) | meaning | `contradiction` 3,834 | inquiry, basis, content |
| D3 | `slice/understanding` | meaning | `hypotheses` 1,132; `reevaluation` 3,469; `intent`'s aspirations, goals and discovery loop, about 1,300 | inquiry, basis, contradiction, content, `intake/capture` (sources) |
| D4 | `slice/projects` (new) | project | `investigation` 1,583; `basis-versions`' stances and current version, about 700; `intent`'s objective, condition, progress and gaps, about 950; `strength`'s project bar; `project-stage` 381; the selection (new) | inquiry, steps, understanding, contradiction |

Above D4 (other groups): publication, import, action, operations, assistant. Survey E independently puts `project-stage` in `slice/projects`; surveys F and G read inquiry and never the reverse.

### 1.2 What each uses below the tier

| Package | Kernel | Substrate and foundations | Evidence |
|---|---|---|---|
| basis | grammar (`Grade`, id kinds), dimension (`gradeRank`, `weakerGrade`) | passages, id-spaces | old `inquiry-grammar` R13-R18, `strength` R31-R32; both are run by the standalone checker, so neither may read a store |
| inquiry | grammar, store, ops, record, provenance, work, authority, scheduler | entities, ties, traverse, analysis (`gradeFactsOf`), obligations (`occurrencesOf`), norms and standards, time, money, organisations; civil-time, passages | `sxt8qr` (eight leg kinds); old `leg-earning` R1, R8, R9; `strength` R12, R36-R38 |
| steps | store, ops, record, scheduler, work, authority | calc (exact amounts), civil-time | `981gac`, `np08vw`, `26b6nt` |
| contradiction | store, ops, record, work, dimension, authority | entities, time, money; civil-time | old `contradiction` R8-R9 and its foreign reads (money_facts 13 sites, resolutions 7) |
| understanding | store, ops, record, dimension, scheduler, work, provenance, authority | traverse, time, money, organisations, obligations, analysis, standards | `7rr71v`; `zj8j2j`; old `reevaluation` R2, R28-R36; `a3vyxk` |
| projects | store, ops, record, scheduler, work, authority, instance | entities, time (`instancesFor`, `readProgression`, `cascadesAfter`), money, organisations (slot) | `gxsbf8`, `9543p5`; old `intent` R4, R31 |

### 1.3 Cycles the old division would carry, and the cuts

Every cut is item 270's pattern: the lower contract declares a slot, the higher package fills it at startup.

| # | Cycle | Evidence | Cut |
|---|---|---|---|
| D-A | inquiry ⇄ projects | A question shows the discoverable projects drawing on it (`37c2ek`; 08a rule 10), a duty waits for every drawing project (`tkdmtt`), and a set-aside is refused while a shown project draws on it (old `inquiry` R39); projects reads questions and versions | A read model in the meaning scope, owned by inquiry (`drawings`: question, project, version stood on, stance, adopted claim). Projects fills it through one typed receiver, from its change feed, idempotently (`pksm4g`, `jhfs3f`). Not a slot: a slot would open every project on each read, impossible at level 2 |
| D-B | inquiry ⇄ import (accepted editions) | `tzstsc`; old `accepted-work` | Inquiry declares `registerAcceptedFindings` (edition, its frozen grades, whether an acceptance is in force). Until filled, such a leg is refused as unreadable, never admitted |
| D-C | inquiry ⇄ publication (published cases, frozen findings) | `ddfese`, `wv1dww`; old facts `caseMember`, `publishedRegistry` | Inquiry declares `registerPublishedFindings` (is it in a published case; an edition's frozen strength). Unfilled: divide, regroup and set down are refused |
| D-D | inquiry ⇄ understanding (hypothesis or lead as a leg; contradiction links) | `gy0ky6`; old `hypotheses` R5-R6 | No slot. The owner registers a check with `kernel/record` on the question's type, as `substrate/ties` does for a theme (`theme_leg`) |
| D-E | inquiry ⇄ strength (the ground act answers strength before and after) | old `inquiry` `onGrounded` (R28, R42) | Gone: the walk is inquiry's own, over basis' pure arithmetic |
| D-F | inquiry ⇄ reevaluation (dispose and divide answer what they raised) | old `inquiry` `onRaised` (R42) | Dropped: the obligation is derived on read (`zj8j2j`); the act answers its live dependents from its own legs |
| D-G | inquiry ⇄ assistant (`onMachinePassage`, `onCandidates`) | old `inquiry` R62, `basis-versions` R40, R49 | Dropped as slots. A machine passage is a proposal held by `intake/acquisition` (map gap item (ii), `ex1kd2`); inquiry asks `slice/content` whether a passage was ever accepted by a member. If content cannot answer, one slot returns |
| D-H | inquiry ⇄ bias (applied statements; findings as work products) | old `inquiry` R53, R61 | Bias below inquiry; bias declares `registerWorkProducts`, inquiry fills it (old bias R33 already) |
| D-I | find → projects → steps → find | A search starts in the selection (`ejktdf`, `kqqm58`); a step's look is an observation (old `steps` R9, R18, R23) | Find declares `registerFocus` (the project's selected ids, a page at a time, under the call's sight), filled by projects. Find stays below D2 |
| D-J | steps ⇄ action (one date, one reminder; arrivals) | old `steps` R29-R30; `tbh9sh` | Steps declares `registerDueHolder` and `registerArrivals`; `slice/action` fills them |
| D-K | understanding ⇄ publication, import (withdrawn editions, moved citations) | `39qx6c`, `evhzgm`; old `reevaluation` R26, R30-R33 | Understanding declares one `registerCauseSource` (name, causes standing on given targets, page after a position). Publication and import each fill one. It replaces five old registrations |
| D-L | projects ⇄ publication (stage "matured") | `tg3dnr` | Projects declares `registerPublished`; publication fills it. Until then `matured` answers undetermined |
| D-M | capture ⇄ inquiry, contradiction | Survey A, cuts C and D | Inquiry fills capture's `registerAskedFor`; contradiction (not understanding) fills `registerContested` |

## 2. Per package

### `slice/basis` (new, pure)
- **Holds:** the eight leg kinds and their form (`sxt8qr`), roles, axes, grounds, a version's composition, the falsifier's form, the document checks as pure functions, the composition of strength (`fp5ec8`, `1agfmv`, `b9wq02`, `vpfkms`), whether grounds share an origin given the origins (`sbcvxz`), and the versioned grading method with `recompute`.
- **Why apart:** `tool/case-checker` and `slice/import` recompute a published finding's strength from the case file with no store (old `strength` R31-R35). One arithmetic in both places by construction. Publication cannot take it from inquiry without bundling the store.
- **Offers:** no op, table or registration. Every method version ever published stays callable (old R32).
- **Old surface:** `inquiry-grammar` has 14 importing modules, among them `case-import`, `case-disclosures`, `action-grammar`.

### `slice/inquiry` `8r795h` (settled)
- **Canon.** Of its nine links: `33dcq9`, `zc1gmq`, `v2dfzs`, `2qck6y`, `w82k0g` stay. `e7j2hw`, `6t6873`, `sb078y` move to steps; `gceadn` to projects. From `33dcq9`, the project half of `5nkyb7` is projects' (`gqpn6w`, `sbm7k6`, `sda1e6`'s first clause). It should also implement `9knbjw` (a question several projects draw on), which no package implements. Open: `qbvmsv`, `ft2rjk`, `9pg3jy`, `cg8p4y`, `ab390r` (§7).
- **Record type:** the question (`INQ`, legacy `focus` and `problem` read and never written, `5w4jtp`), with its states (`8tt2jx`). Versions live in the question's document, so their acts must be this package's: `kernel/record` refuses a write to another's type (`type_not_owned`).
- **Ops, authored (a member's session):** open; cite and withdraw a leg; regroup; divide; set aside and reopen; write a version; move a version (consider, accept, reject, hide); narrow a leg; conclude and withdraw outside any project; set and look at a dated wait (`fa7ast`); name an exclusion.
- **Ops that propose (assistant too):** surface a question at `surfaced` (`xby15b`, `g2e3qw`); suggest a version (`bce683`), as one work kind of `kernel/work`, with its own accepting act (item 231).
- **Looks:** the question; its legs with what each earned; versions and their comparison; strength of a question or version; a what-if, marked exploration (`nkb9cw`); independence of grounds; what rests on an id; drawing projects, shown ones only; waits.
- **Typed reads for packages:** legs, versions, grading facts (the input of basis), live dependents, cycle path, adopted claim, public-role facts of named persons (`q7x94s`; old `personFacts`, used by four modules), whether a member tied a person to a question (survey F, `h4q6j7`).
- **Registers:** the type and its checks; edge kinds; consumers for dated waits, for the ageing of surfaced questions (`hn6nna`), and for the replay of cascades into the meaning scope (§3 B1).
- **Not a dimension.** Questions are not walked by traverse; the only kinds in this group are contradiction's and understanding's.
- **Tables (meaning):** legs, version legs, waits, exclusions, drawings, a strength cache for search. `inquiry_basis` was read by 18 other old modules; expose nothing at first (`rr33zf`).
- **Dropped:** legacy-store re-exports, `MODULE_ORDER`, migration replays, `memberUserAgent` (capture's), the edit of front matter by text splicing (`citation/splice.mjs`; `kernel/record` takes parsed documents).

### `slice/steps` (new)
- **Why apart:** 1,715 lines and 15 tables that inquiry never reads; it needs `slice/find`, which inquiry does not. `py1ncz`'s own wording sets steps "beside" inquiry.
- **Scope:** meaning. A step belongs to questions, a project or the team (`emcsgr`), so it is a team record that may name a project as its focus, as plans and workbooks are (`vkf4bz`, `wt0wed`). A project-placed step is seen only by that project's participants.
- **Ops:** create, start, end, set aside, delete if untouched (`tq4y33`); refer a question to an existing step (`ddebj4`); record an outcome per question (`e4s6q4`); tie a product; add and remove a wait, a loop refused (`981gac`); a date, a reminder, a cost; follow a question (`0ffgc0`). Proposes: a step, a duplicate found.
- **Consumers:** dates once overdue (`2227vx`), data found later (`txwjk4`, from find's observations), cost notices (`26b6nt`).
- **Feed items:** overdue once, a shared cost, a find to each joined member of drawing projects (`n6g1rj`).

### `slice/contradiction` (new)
- **Why apart:** the largest old module here by requirement (412 lines, 62 rules), with its own work kinds, measured gate and corpus; re-evaluation reads it, so it must be lower.
- **Canon:** `gwcz4j`, `m9zjmh`. Open: `nb602r`.
- **Ops:** pairs (look); propose a judgment; recommend which respects may differ; dismiss a lead; clarify; take up as a question; resolve through the question's own conclusion (`vg3drg`); flag two passages; ask to resolve, and respond, across projects (`pqp2ac`).
- **Typed reads:** marks on given referents (`6nq9zr`), what a case must disclose (`1a89rd`, `g2hjvc`), whether a document is contested (survey A).
- **Work kinds:** the judgment (`2kffvd`) and the recommendation (`74bbh4`). Both prompts are pinned by digest to a measurement (old R2, R41).
- **Registers:** one derived kind, "in tension with", with `rederive`.
- **Tables:** candidates, acts, recommendations, opt-ins, responses, all append-only (`y69pab`).

### `slice/understanding` `8yp0rz` (settled)
- **Canon.** Keeps `1yzbbp`, `cgw0sz`, `084ybc` and `m5zjpn`; `gwcz4j` and `m9zjmh` move to contradiction, `t3sakz` to projects.
- **Hypotheses:** hold, revise, withdraw (`va61b6`), propose, take up. Id kind `HYP`, registered as a row kind so that an edge naming one resolves and is then refused by name. One relationship kind of class `hunch`.
- **Private notes:** a member's own words, seen by that member alone. The canon states only their sharing (`2nbsas`, `11mkkm`); the note itself has no entry I found. Owner-only rows here; the shared copy is a row in projects.
- **Re-evaluation:** derived on read (`zj8j2j`): for a target or a question, each live leg re-read against what it relied on, and each cause still open. `recordReevaluation` closes a cause until the target moves (`8a5cd8`). Notices for a newer capture, one per holder and reference (item 106), from a sweep.
- **Aspirations and goals:** two record types with their states (`vtmew6`), departures, contacts (`rjpqyc`), the pursuit record.
- **Discovery loop:** gathers proposals from the substrate directly (`money.detectorResults`, `organisations.checkResults`, `analysis.patternResults`, time's missing stages) and declares `registerProposalSource` for slices above. `substrate/analysis/contract.ts:1181` names `slice/inquiry` as the hypothesis layer; it is this package.
- **Tables:** hypotheses and revisions, proposals, notes, re-evaluations, notices, aspirations, goals, triage outside any project.

### `slice/projects` (new; `vkf4bz`)
- **Why:** every table is keyed by one project and lives in its scope. Item 221 put the selection and stances in `slice/inquiry` and foresaw this: if that slice is reshaped, "the selection moves with whatever holds the project's stances".
- **Canon it should implement:** `gceadn`, `t3sakz`, `kr48g2` (objective and condition), `twfgah` (the bar's declaration), `tg3dnr` (stage), the project half of `5nkyb7`, `2nbsas`, `mwqzcb`'s narrative claims, `1kymdt`'s kept answers. **None of `kr48g2`, `twfgah`, `9knbjw`, `mwqzcb`, `9qtc9m`, `hf783n`, `jrdq9p`, `5rg9ka` or `dadj9w` has an implementing package on the group today**; links are owed before contracts.
- **Division with `kernel/authority`:** authority keeps the project's identity, name, sight, owners, participants and open or closed state in the head. This package keeps what the project thinks.
- **Ops, authored, joined participants:** draw on a question or stop; stand on a version; conclude and withdraw, appended (`sbm7k6`); set a question aside for this project (`cfwc8v`); change the selection, needing contribute (`kft6m2`); objective and condition, with a reason (`v93nft`); adopt, defer or set aside a proposal for the project; milestones; keep a status report; keep interview answers; claims to find; share and withdraw a note; watch.
- **Owner's:** the bar (`7zybq2`); closing with the gaps recorded (`wqpag1`).
- **Looks:** the project's page (`2dqpv4`), progress and gaps, derived and never stored (`9543p5`); stage; the report's draft; overdue milestones.
- **Fills:** find's focus; organisations' `registerProjectConcerns`; operations' watched sources; inquiry's drawings.
- **Consumers:** the replay of cascades into every project (§3 B1); drawings; the one quiet notice (`p9sry9`).
- **Record type:** one bundle per project, whose edges to questions `kernel/record` keeps, so retirement and re-evaluation see them.

## 3. Slots to fill, and changes needed below

### 3.1 Slots already declared

| Slot | Filler | Type and note |
|---|---|---|
| `registerHypothesisTest` in time, ties, money, organisations, obligations, analysis | **`slice/understanding`**, not `slice/inquiry` as FOLLOW-UPS and six contract comments say | `(id: Id<string>) => boolean`, exact and synchronous, no context. Fill it with the form of a `HYP` id alone (`parseId(HYPOTHESIS_ID, id).ok`), reading no row: it then works from any scope, and cannot tell a caller that a hidden hypothesis exists. The map puts hypotheses here (line 689), so only the comments change |
| `registerProjectConcerns` (organisations) | `slice/projects` | Absent from FOLLOW-UPS' table. `projects(ctx)` and `concerns(ctx, project)` are synchronous; at level 2 each project is its own object, so keep a small read model |
| `registerProjectReader` (`kernel/record`) | `kernel/authority` | **Authority's contract offers no such reader; only tests fill the slot.** Until it does, every release of a restricted bundle is refused `projects_unreadable` |
| `registerTimelineSource` (time) | `slice/projects`, `slice/steps` | The team's own acts lane; each row fenced |
| `registerLiveDeadlines` (time) | none here | A milestone is never a deadline of government (`d36gem`): do not fill it |
| `kernel/credentials`, a question's id | inquiry | Survey F, B10: no register function exists |

### 3.2 The two duties given to `slice/projects`

**(1) Whether a project is confidential: `kernel/authority`.** Confidential here is *hidden* (`6c8cbn`: a project is discoverable or hidden and nothing else; hidden by default, `fywx56`). What authority offers today is not enough:
- `CallContext.sight` holds the projects the caller sees. A project out of it may be discoverable or hidden, and sight does not say which.
- `projectStanding` is an asynchronous op. For a member's session it nearly answers. For the assistant's class it answers from sight alone (`src/projects.ts:95`), so a discoverable project its member has not joined reads as absent, like a hidden one.
- `projectReader` for the record answers owners only.

Proposed, beside `contributeReader`: `projectFence(root) => (ctx, project) => "open" | "fenced"`: open when the call's sight holds the project in full, or when it is discoverable; fenced otherwise, an unknown id included. Analysis fences on it (`j5jjrt`); so do steps, waits, shared costs, hypotheses, contradiction's named parties and drawings, each of which must name a discoverable project and never a hidden one. **Every package here needs it, so it cannot sit in the highest one.** After publication, the publisher may open the rest of a hidden project's thinking to the team (`hcfewr`): the fence must then read that recorded choice, owed with publication. *Tradeoff:* like `contributeReader`, it is a synchronous read of the head and will need the pre-commit read of `2k0v3e` at level 2.

**(2) Driving cascades into each project: `slice/projects`, over a feed of `kernel/record`'s.** `cascade` flags every bundle held where the hold is, whichever package owns it, so one driver serves every project-scoped package. But:
- `time.cascadesAfter` covers only time's two causes. `kernel/record` says the same gap holds for a gated deletion and a retired source: a dependent in another scope is named in `unreached` and flagged by nobody.
- The gap is not only projects'. A question (meaning) rests on documents (corpus), so a retired document never flags the questions resting on it.

### 3.3 Proposed changes below

| # | Package | Change | Relied on by | Item |
|---|---|---|---|---|
| B1 | `kernel/record` | `cascadesForProjection(hold, after, limit)`: every cascade event set off in the hold's scope, whether or not anything was flagged. Replayed by inquiry into meaning and by projects into each project. Time's own `cascadesAfter` then retires | inquiry, projects, action, publication | 282, 292 |
| B2 | `kernel/authority` | `projectFence` (above) | analysis, all six here | 301 |
| B3 | `kernel/authority` | `projectReader(root)`, filling `kernel/record`'s slot | norms' restricted bundles, any release | 272 |
| B4 | `kernel/authority` | `projectsAfter(root)`: a page of every project, for the scheduler's class; `directory` needs a session and omits hidden ones | projects' consumers | 292 |
| B5 | `kernel/authority` | `positionReader(root) => (ctx, project) => Position \| null`: joined, as participation, not as sight | every "joined" gate (§4) | 251 |
| B6 | `kernel/dimension`, `substrate/traverse` | `NeighboursAsk.inquiry` and the same field on a walk, so hunch kinds are walked only in their inquiry (`em9qzk`). `traverse.walk` says it skips them for want of it | understanding | 272, which left it to this slice |
| B7 | `substrate/money`, `organisations`, `obligations`, `norms` | A feed of withdrawn or corrected facts, or a cascade as time does. Only time calls `cascade` today; entities offers `resolutionsChangedAfter` and analysis `staleSince` | understanding's sweep | l45a Q1 |
| B8 | FOLLOW-UPS and six comments | The hypothesis test's filler | — | — |

B7 can wait: re-evaluation is derived on read, so an answer asked for is right without it. Only the unasked notice is late until the sweep.

**How a finding hears of a moved event.** An event, a money fact and a line are not legal legs (`sxt8qr`), yet `fn7snk` flags an event's *direct dependents*. Proposed: when a leg's grade is earned through rows (a derived connection, a calculation, an occurrence), the question's document keeps an edge of kind `relies_on` to each row relied on, never a leg. This is `2k0v3e`'s "records what it relied on", and it makes the existing cascade reach the question in one hop.

## 4. Protections

| What | Who may | Where it must be enforced |
|---|---|---|
| A question, its legs and versions | Every member (`ws55pr`, `wtjztg`), save §7 Q1 | Inquiry's reads; a leg on a restricted document or a fenced calculation is withheld whole, with "something was withheld" and no count (old `strength` R6) |
| Which projects draw on a question | Discoverable ones by name; a hidden one never shown, named or counted (`37c2ek`; 08a rule 10) | Drawings, set-aside's refusal, a step's "taken in", waits, costs, duties. The answer must be the same whether or not a hidden project draws |
| A refusal that depends on a hidden project | Never | Set-aside moves a question drawn on only by hidden projects, and says nothing (old `inquiry` R39); starting a run (`74htc9`) |
| Shared costs | If any sharing project is hidden, no notice at all (`26b6nt`) | Steps' consumer, which runs with every project in sight: the leak would be the scheduler's |
| A hypothesis made in a hidden project | That project's participants (`wtjztg`, `1kjdx3`). Old code gave it the question's sight (old `hypotheses` R3), which is wider | Understanding: each row names the project it was held in, fenced by B2, uncounted |
| A project's stance, selection, bar, milestones, reports, interview | Participants who joined; an invited member sees none of it | Projects, by position (B5), then sight |
| A candidate contradiction | Only who may see both sides; else as absent (`gmn2hs`) | Contradiction. The half-seen conflict tells a project of its own side only (`pqp2ac`); the count of parties, the key and the machine's reason are all withheld (old R50) |
| A re-evaluation's dependents | Those unseen are withheld whole and not counted (`aqdamk`) | Understanding, and the flags `cascade` returns |
| A note; a reminder; whom a member follows | The member alone | Owner rows; never counted, exported, or read by the assistant |
| The assistant | Looks and proposes only (`r615w4`); never divides, groups, names a role, concludes, resolves, or records an outcome (`g2e3qw`, `e4s6q4`, `qwvnyq`) | Op classes, and again by `binds` on each state transition |
| Figures about members | None (`8c4vng`, `dywcv6`, `zhqat8`) | Report drafts; acceptance rates team-wide only |
| The published door | Never reaches any of this (`7xc2hd`) | No op here admits the stranger's class |

**"Joined" is not "in sight".** For an administrator or the founder, `sight.projects` also holds every discoverable project (`cpep47`; `src/sight.ts:31`). Money (`detectors.ts:303`), organisations (`checks.ts:256`) and analysis (`switchPattern`) read "joined participant" (`tzr9r5`) from sight, so by reading, an administrator who never joined a discoverable project can switch its detectors. I read this in the code and did not run it. The slices must not repeat it: a stance, a selection change or a milestone made by a non-participant would be worse. B5 fixes both.

**Levels leak by timing and shape too** (inference): the drawings lag their project's commit, so an answer built on them must not differ in form while a projection is pending.

## 5. What the platform limits force

- **A transaction reaches one scope** (`p832q6`). Concluding reads the version in meaning, then commits in the project with the version key relied on (`2k0v3e`). Adopting a proposal that also opens a question is two writes: the question first, then the adoption naming it, resumable by the proposal's id.
- **Strength is a recursive read** over nested questions, bounded at depth 6 (old `DEPTH_BOUND`), reaching it undetermined (`0fa375`), with at most 500 legs a version (old `basis-versions` R9). It touches up to eight owners per leg, so it needs a memo for one call, never one in the module (`kr2j97`).
- **Everything is paged and says so** (`hsjr9n`). Old bounds to carry as starting values: 50 pairs a key, 200 referents for marks, 32 projects a side, 1,000 matched instances for progress, 200 legs a notice sweep.
- **Fan-out over projects** (cascades, drawings, overdue milestones) is one hold per project: a batch per firing with a kept position, never all projects at once (`d9hd76`).
- The strength cache for search is derived and marked so; no reading of strength answers from it (old `strength` R13).

I found no canon entry or old measurement that sets a memory or CPU figure for this group.

## 6. Modes

| Old module | Map | Proposed | Reason, and tests worth carrying |
|---|---|---|---|
| `inquiry-grammar` 2,056 / 2,013 | RESHAPE | RESHAPE, to basis | Pure already. Carry `corpus.mjs` with `golden.json`, `t33`, `t34` (the new leg kinds) |
| `basis-version-grammar` 1,128 / 970 | RESHAPE | RESHAPE, to basis | `mixed-partition`, `cutting-leg`, `legkinds`, `sufficiency-state` |
| `strength` 3,081 / 4,955 | RESHAPE | RESHAPE, split: method to basis, walk to inquiry | The best oracle here: `pair`, `method`, `origins`, `cutting`, `testimony` cases, `imported` |
| `leg-earning` 1,407 / 1,462 | RESHAPE | REBUILD | Its split from inquiry was for size (K617) and dissolves; it reads through old connections and content. `earned`, `capture-bound`, `table` |
| `inquiry` 3,851 / 6,105 | REBUILD | REBUILD | `divide`, `divided-closed`, `dispose`, `cutting-legs`, `derived-legs`, `contradiction`, the waits |
| `citation` 2,148 / 3,544 | REBUILD | REBUILD | Front-matter splicing goes. `cite-refusals`, `passage-sever`, `existence`, `imported` |
| `basis-versions` 2,855 / 4,904 | REBUILD | REBUILD, split | `acts`, `conclude*`, `current` go partly to projects; `narrow`, `affirmation-part` |
| `steps` 1,715 / 1,514 | DEFER | RESHAPE | DEFER is out of date: the map's own row places it before the beta. Clean tables; `shared`, `waits`, `cost`, `state` |
| `hypotheses` 1,132 / 2,174 | RESHAPE | RESHAPE | Add the project held in, and its fence. `acts`, `legs`, `owner`, `notes*` |
| `contradiction` 3,834 / 4,469 | RESHAPE | RESHAPE, own package | `pairs`, `present`, `acts`, `k5`, and the gate corpus with its recorded run |
| `reevaluation` 3,469 / 5,104 | RESHAPE | REBUILD | Nine tables and eight registrations, each a cause recorded beside another module's tables. The canon derives causes on read. Keep the closing and notice rules: `obligation`, `notice`, `adopt`, `corrected`, `across` |
| `intent` 2,276 / 3,238 | RESHAPE | RESHAPE, split | Objective and progress to projects. `objective`, `amount`, `discovery`, `pursuits`, `bounds` |
| `investigation` 1,583 / 1,274 | DEFER | RESHAPE, to projects | Before the beta by the map's row. `milestones`, `reports`, `quiet`, `claims`, `interview` |

## 7. Questions

### For Bob (one)

**Q1. In a member's own private matter, who sees the questions they ask?** Two settled rules meet. A question is seen by every member of the team, whichever project it was asked in (`wtjztg`, `ws55pr`, `gs4p67`). A member's own matter with a public body is worked in a hidden project "seen by the member alone unless they add others", and the member "may start a *team question* about it, carrying none of their private material unless they choose to" (`79rgdn`, `10edsg`). As built from the first rule alone, a member who asks "Why was my mother's benefit stopped?" in their own hidden project shows that sentence, under their handle, to the whole team.
- *Checked:* the canon by key and search; §6 items 22, 62, 66, 156, 251, 268; old rulings K2407 (D53: "needs no new construct"), K2781, K2782; old `inquiry` R39; specs 01 rule 110 and 08a rules 10, 15a, 50. None says who sees such a question. The words "a team question" suggest it was not one before.
- *(a) Recommended:* a question asked in a hidden project that nobody but its creator has joined (item 268's test) is seen only in that project until the member makes it a team question. `kernel/record` already offers exactly this (a restricted bundle, released once, by an owner).
- *(b)* Every question stays visible to the team, and the member is warned before asking.
- If the coordinator judges that `79rgdn`'s words settle (a), it can be decided and Bob told in a line. It changes what members see, so I mark it for him.

### Technical (the coordinator decides)

- **T1. The split into six packages, and the name `slice/projects`** (§1.1). *Forced:* one scope per package (`hsyvbz`, `kernel/store`). *Chosen:* basis, steps and contradiction apart. Recommend all six. The cost is four new package entries, moved `implements` links, and item 221 amended.
- **T2. Which package gives a project's confidentiality, and which drives cascades** (§3.2). Recommend authority, and projects over the record's feed.
- **T3. `151t27`, `rhreac`, `yv57c1`, `db5gqr`: how a two-part grade feeds a leg.** All four say no leg kind is listed for a money fact, a line or an event relation. `sxt8qr` closes the list, so none is a leg. Such a fact reaches a finding in one of three ways: the passage that states it (content); a calculation over it, graded on capture at its weakest input (`bqt7qs`, `49gm19`); or a derived connection. For the last, the parts stay apart and shown (`9ybv8j`), and since each step can only weaken (`nvqmnn`) the leg counts on the connection axis at the weaker of its assertion and its weaker end, both named. A money fact's reading counts on capture, its parties on connection. FOLLOW-UPS item 3, "facts cited as legs", should then read "relied on". Recommend.
- **T4. A money input's parties in a calculation.** `GradeFacts` answers one capture grade and no parties. A total "paid to X" leans on X being the payee. Recommend the calculation's answer also list its inputs' weaker party grade, shown beside and counted on connection when the claim names the party.
- **T5. `qbvmsv`: how far a confidential source's published grade falls.** Survey E's T9 recommends one letter, computed by the method from a recorded "source withheld". Agreed: it is a rule of basis' method and a new method version.
- **T6. `cg8p4y`: a question concluded with no project, and by a project that later withdraws.** The two are separate relationships (`sda1e6`, `gqpn6w`). Recommend each reads on its own: the project's stance is withdrawn, the question's own conclusion stands.
- **T7. Where aspirations live.** Team, project and member scopes meet in one contact read (`rjpqyc`). Recommend all in meaning, a hidden project's fenced by B2, in understanding.
- **T8. Who adopts a proposal.** Recommend understanding gathers it and records outcomes outside any project; projects records its own adopting or setting aside. A project's act never hides a proposal from another (`cfwc8v`, by analogy).
- **T9. Contradiction between two projects' conclusions** (`d932kp`). Pairing runs as a member (`64jrjc`) over the drawings that member may see, so no scan crosses projects. Consequence to state: two hidden projects that share no member are never paired.
- **T10. The hypothesis test reads the id's form only** (§3.1).
- **T11. `py1ncz`: does the inquiry slice, with steps and the investigation, stand for investigations?** `8ph26c` says a project with an objective and its condition, where members pose questions, take steps, draw on evidence and conclude; `2je6bp` says "An investigation is a project". Recommend yes, stated as four packages: projects, inquiry and steps, with understanding beside them.
- **T12. The bar's setter.** Item 109's bold title says a joined member; its adopted recommendation, and the canon after it (`7zybq2`), say an owner. Spec 08 still says a member. Follow the canon; correct the title and the spec.
- **T13. Restricted questions and strength.** If Q1 is (a), a team question may not rest on a restricted one: its reader could not see why. Recommend refusal at the write.
- **T14. Hunch debt (`dadj9w`)** has no implementer. Recommend inquiry answers which legs of a finding are hunches or rest on one; publication refuses on it (`h3n85m`); action shows it on a plan's premises (`x5wbap` stays open).
- **T15. Unlinked groups** (§2, projects). Recommend: `kr48g2`, `twfgah`, `mwqzcb` to projects; `9knbjw` to inquiry; `9qtc9m` child by child (`npv4r3` inquiry, `n6g1rj` and `0ffgc0` steps, `cqyjbf` projects); `hf783n`'s warning to inquiry; `jrdq9p` to the interface.

Not raised: `h0wn1x` and `e686gm` wait for real use and for the interface; `ft2rjk`, `ab390r`, `nb602r` wait for measurement; `9pg3jy` waits for a case. The contracts can be written without them.

## 8. Build risks

1. **Inquiry is still the largest package of the tier:** about 11,800 old source lines after the split. Its contract should be written alone, after basis' is fixed, not in the same batch.
2. **`slice/projects` is needed low and sits high.** Find, organisations, operations and inquiry all read it through slots. Each slot's unfilled answer must be a stated refusal, or a whole wave tests against silence.
3. **Hidden projects in shared answers.** Eight surfaces here say something about "the projects drawing on it". One shared read (drawings through B2) should serve all eight; eight filters will leak at least once. Old rulings K222 and K523 record such leaks in `intent` and `contradiction`.
4. **Re-evaluation's causes multiply.** Fifteen or so arms in the old code. Without B1 and one cause source, the new one grows the same way.
5. **Contradiction's gate has no real corpus** (`nb602r`). Building the package does not make its judgment showable; pairing, flagging and resolving by hand must be complete without it.
6. **Conclusion spans two scopes.** The old act was one transaction. Its tests assume the question and the project agree at once.
7. **Published method versions are permanent.** An error in basis' first version must be answered by every later checker.
8. **Default is hidden** (`fywx56`), so the fenced path is the ordinary one: test cases should start from a hidden project, not add one.

## What I did not read

- Old source was read only in part (schemas, headers, greps, method lists); behaviour comes from the requirements, whose long items I read truncated, and `citation`'s and `contradiction`'s only partly. `basis-version-grammar`'s requirements and `inquiry-grammar`'s beyond R13-R19 were not read. Tests are named from file lists.
- Specs 08 and 08a: the sections on how it works, what is settled and open, and the new architecture, and 08a's first rules; not every rule. Specs 01 and 17 by search only.
- Canon: every entry the two packages implement, the scopes and exposure groups; of the unlinked groups (§2) mostly titles.
- The split's line counts for divided modules ("about") are estimates from file sizes and requirement headings.
- Surveys A, B, E, F and G were searched for these packages, not read whole; survey C was not there.

# What an AI sees, and what the team may read of an open project

Drawn on 2 January 2027 by a worker of Arch #46, by reading alone, for items [1422](../../../../harvest/rulings/1422.md), [1423](../../../../harvest/rulings/1423.md) and [1425](../../../../harvest/rulings/1425.md). Nothing of it is built.

**Settled by Arch #46; it governs over what stands below:**
- **Q1, a hidden project on the team's account:** by Bob's sentence the team's AI sees what the team can, and so no hidden project. The team's account serves a hidden project only once it stands on that project's own list (`4fw3dv`, one act); it is then that project's AI. Until then the page says that no AI works there yet, and how to add one. The daily look (`htd9m6`) goes by the same. *Tradeoff:* one act more for each hidden project, also for a team of one.
- **Q2, what tells who a source is:** asked of Bob in the viewer, `qrkkfjb19`. Until he answers it stays closed to every AI, as today.
- **The order:** 1418 (B1), B3 as it is finished, **S**, B2 without its kernel part, and beside them P1 and P2; then **T**, with the AI part that the table below gives to B3 (`run-kinds`, `interpretation`, `assistant`, `ui/ai`, `ai-use`). *Tradeoff:* those five are opened a second time; B3 is finished and read, and would else wait for S and its 139 suites.
- **The live leak** of section 2 (administrators read papers limited to an open project that they haven't joined) is a notice on `kernel/authority`, and is mended with S: `authority` fills `readsOnly` there for administrators, 40 lines.

Drawn 2 January 2027 by a worker of Arch #46, by reading alone, for items 1421, 1422, 1423 and 1425. Nothing was run, folded, raised or built. Code as on `main` (c5b91d371d). Sizes are guesses, tests included. "Open project" is one that isn't hidden. Paths are under `packages/`.

**What his words settle:** a member's AI sees all that the member can, a project's all that the project can, the team's all that the team can (1423). Every member may read an open project's work, drafts included, and joins only to act (1425). What is kept from AI stays closed (1421).

**Put right from my first report:** I wrote that proposals are fenced only by the run's own project. That was wrong for an AI's **words**: `proposalsTold` (`kernel/work/src/told.ts`) already keeps them from whoever may not see all that the run had read. What is left is narrower, in section 3.

## 1. Which AI sees what

### Whose AI it is

The code knows only whom a run's credential acts for (`member` or `team`), and every run that a member starts is theirs (`slice/assistant/src/starting.ts:124`), whichever account pays. So by today's code every such AI is "the member's". His sentence needs a second fact. **Reading: an AI belongs to whoever's account serves, by the list it serves from for that step:**

| The account serves as | AI of | It sees |
|---|---|---|
| the member's own (subscription, key) | the member | all that the member can: open work, hidden projects they joined, papers limited to a project they joined, their own notes |
| on the project's list: the project's own, a teammate's lent one (`qbsdjh`), a team account added to the list (`4fw3dv`) | the project | open work, this project's own, papers limited to it. **Not** the asker's other hidden projects, nor the lender's |
| the team's | the team | open work of every project; nothing hidden, no limited paper |

From all three goes what is kept from AI: a project that says so, and a paper limited to several of which one says so (`c93069`). And whoever asked is told nothing that they may not see: a project's AI reads the project's limited papers, and its asker has joined it, so nothing is lost there.

### By kind of run

| Run | Member's AI | Project's AI | Team's AI |
|---|---|---|---|
| Over a project they joined, open | all of the member's | open + this project | open; not this project's limited papers |
| Over a hidden project they joined | the same | open + this project | **Q1** |
| Over an open project they haven't joined: may only read | all of the member's | none: that list serves its participants | open |
| Over a question, or the record | all of the member's | none: no project, no list | open |
| Drafting (a field, a letter, a case) | as the run's subject | the same | the same |
| Checks and work shared with a project's members | the same sight; what it makes is fenced (section 3) | the same | the same |
| A member's standing question, unattended (`xrdpye`) | the same; told to that member alone | over that project | open |
| Exploring (`bg3m67`) | the same | that project | open |
| A scanned page copied out (`a6fgd0`) | if limited: theirs | if limited to it | open papers only |
| The daily look at limited papers (`htd9m6`, 1199) | the holder's: yes | a project the paper is limited to: yes | **Q1**: the canon says "else the team's" |
| Judging a pair (`qtt0qv`) | the two sides alone, whatever it could see | the same | the same |

**When the payer changes within a run** (`avjdqm`), the AI changes too, and may see less. Words that it may not have mustn't go to it. `mayStillHave` already asks this before each step and ends the run; it has to ask by the new AI's sight, and the run then says: "The next account may not read what this run has read." Technical.

**A hidden project on the team's account today:** allowed and silent. `fhxaxx`: project's, else the member's own, else the team's; `avjdqm`: the team's account "needs no such opt-in". Administrators see use and cost by member, never the project (`slice/ai-use/contract.ts:243`). Nothing in the canon asks a hidden project to have an account of its own.

### What the three sentences don't settle

**His intent (two):**
- **Q1. A hidden project with no AI account of its own, whose member has none either.** Today the team's account serves it and reads its work. By the sentence the team's AI sees what the team can, so not this. (1) *While it works in a project for somebody who joined it, it counts as that project's AI.* Nothing changes for members; whoever holds the team's key may be able to read at the provider what was sent. (2) It refuses until a member adds the team's account to the project's list (`4fw3dv`, one act, if the account's owner allows it): nothing hidden passes through the team's account unnoticed; a team of one with only the built-in AI has to do this for each hidden project. (3) Never. **Recommended: (1)**, since "the team's account was connected for them" and every team begins with that account alone; the page says whose account reads. The same answer serves the daily look (the holder's work in one of the paper's projects).
- **Q2. What tells who a source is, for a member who may see it.** "Everything the member can" would send a source's name to an AI provider. Today no AI ever gets it (`slice/case-preparation/src/state.ts`, "of any other class nothing is told of a source"; `htd9m6`). **Recommended: it stays closed to every AI.** 1423's fourth reading closes it only "from anybody who may not see that", so it can't be taken as answered.

**Settled by the session, for him to overturn:**
- *Own notes.* 1425's text says that they "stay closed as they are"; 1423, later, says everything. Reading: closed to everybody else and every other AI; the member's own AI reads them, only in a run that the member starts, never unattended.
- *Lent accounts* serve as the project's AI. The lender's own work on it is their own AI.
- *Administrators* have no more than every member now, and their AI neither.
- *Interviews* (section 2) stay with participants; the project's AI has them, the team's not.
- *A review copy's recipient, counsel, a visitor* have no AI. Nothing changes.

## 2. What the whole team may read of an open project

| Kind | Now | From now | By |
|---|---|---|---|
| Objective, bar, stage, selection, gaps, bias set, stake | participants | team | `aw74y2` |
| Questions, their findings | team | team | `wtjztg` |
| Hypotheses | team, where question and all it names are seen | the same | `wtjztg` |
| Stances, conclusions, comparisons, determinations | participants | team | `p61btm`, `sda1e6` |
| Notes on the work, steps, journal | participants | team; steps of an interview not | `emcsgr`, `7cvd5p` |
| Plans, options, actions, letters and drafts, clocks, filings | participants | team | `ep10xh`, `p61btm` |
| Case drafts, versions, evidence, checks; a case in preparation | participants | team, without what tells of a source | `k291yh` |
| Review copies | participants | the copy: team. Who got it, their links and comments: participants | `9p0qcr`, `tdqc2j` |
| Shared runs over it, with their answers | participants | team, each through the fence | `5cnh6y` |
| Who takes part, who owns it | participants, administrators | team (a reading: every act names its author, and a reader must know whom to ask) | `zp5kyt`, `aw74y2` |

**Stays as it is in an open project:**

| What | Who | By |
|---|---|---|
| A paper limited to named projects, and all that rests on it | who joined one of them | `72kdx3`, `jppjc8` |
| What tells who a source is; its stored details | as now | `xvmk0h`, `98qhc1`, `1kjdx3` |
| Private notes | author; a note shared with the project: its participants, until said otherwise | `nrsqcw`, `2nbsas` |
| Leads | author and whom they shared it with | `cntv9f` |
| The intake interview, as a step | participants | `emcsgr` |
| A run to ask, draft or explain | who asked | `slice/run-kinds/src/kinds.ts` (not shared) |
| Requests to join, a removal's comment | owners; participants | `r8gy5z` |
| The project's AI accounts, use and cost | owners; each member their own | `jghyy1` |
| Text kept inside the team | the team, no AI's provider beyond today's rule | `5cajqx` |

**Never in an open project, so nothing to fence:** a counsel matter and a member's own matter are always hidden (`k8qf1p`, `79rgdn`; `marks.ts:179` refuses the mark on an open project). **Testimony, identity claims and interest checks** are fenced by `wtjztg` *in a hidden project only*; in an open one the canon already gives them to the team. They don't stay with participants, unless Arch wants that changed: then it is a new rule, and his.

**A flaw on `main` today, found by reading:** administrators and the founder get every open project into the one list that also opens limited papers (`kernel/authority/src/sight.ts:26`, `kernel/record/src/rows.ts:403-411`). So they can read a paper limited to an open project that they haven't joined, against `72kdx3`'s "the members of projects they name". If 1425 were built by widening that list, **every member could**. I found no ruling that means this. The new field below mends both.

## 3. The fence on what an AI makes

**One rule:** what a run makes is shown to whoever may see all that it had read by then. The assistant keeps every run's reads itself: documents, things, and each project's work with the project's id (`app/plane/src/named.ts`, table `RESTS`), also what it was told of other runs. So **no package has to record the projects a proposal rests on**; each only has to keep who proposed it and when, and to ask. All do keep that.

| What | State |
|---|---|
| Answer, sentence by sentence | Built: `seeing`, `read.ts:167`. Its own member is told that something was left out |
| Count of a run's looks and proposals | Built: `counted`, `read.ts:289` |
| Conversation carried on, another run's words | Built: `carried.ts` |
| A proposal's words | Built in 27 packages |
| That a proposal exists, its kind, the papers it cites | **Open:** judged by the run's own project alone; of a run over a question or the record, told to everybody |
| Why a question was raised, a hint, a find, a draft in a field | Words: built, as above |
| Notice, To-do | By the package's own telling of the proposal; **to be checked with each** |
| A member's own notes | **Open:** `WordsOf` has no sort for them; one is added (`own`, by member) |
| Limited papers of a second hidden project | `aiMayHave` refuses all but the run's own; changes to the AI's sight |

**Mend, in one place:** `proposalsTold` answers `null` for an open machine's proposal whose reads the caller may not all see, instead of emptying the words beside. Then the 27 need no change but to their tests. Once a member took it up, as now.

**Package by package.** "By" = keeps the proposer's name and time. "Project" = the one project of its run that it keeps, by which it tells today. None records more than one.

| Package | By | Project | Asks `proposalsTold` |
|---|---|---|---|
| `intake/interpretation` | yes | what it is for | yes |
| `intake/review` | yes | run's | yes |
| `intake/withholding` (marks to cover) | yes | – | yes |
| `intake/gathering` (fetch asked for) | run | its purpose | **no** |
| `substrate/time` | yes | run's | **no** |
| `substrate/money`, `obligations`, `organisations`, `norm-binding` | yes | run's, or in the proposal | yes |
| `substrate/office-acts`, `ties`, `analysis-proposals` | yes | run's | yes |
| `slice/content` (a passage) | as the assistant's | none | **no** |
| `slice/bias` (statements) | yes | run's | **no**: the words are the policy's own |
| `slice/question-keeping` (questions; asked through `inquiry`) | run | a mark only | yes; its restriction goes by the run's project |
| `slice/citing` (versions) | run | run's | yes |
| `slice/understanding` (hypotheses) | yes | run's | yes |
| `slice/steps` | yes | place | yes |
| `slice/determinations`, `case-drafts` | yes | its own | yes |
| `slice/filings`, `action-dates`, `counsel-packets` | yes | run's | yes |
| `slice/plan-replies` (options; held for `plans`) | run | plan's | yes |
| `slice/contradiction` (for `contradiction-acts`) | yes | – | yes |
| `slice/docket-inbox`, `following`, `sweeps`, `guides`, `register-imports`, `wizard-scripts` | yes | run's | yes |

Columns read from each package's tables and calls, not by following every path.

**What it costs, and he should know it:** the fence goes by all that a run had read up to then, not by what a sentence used. A member's AI that now reads their hidden projects too will more often make things that **only that member can see**. That is 1423's own tradeoff. The run says so: "Only you can see this: it rests on things that others may not see." And as its member takes a proposal up, the page says the same before they do: from then on the words are theirs, and the team's.

## 4. The canon

Three folds, drafted beside this page, each with `owes`; each entry not built says "Not built yet".

**`fold-1-fence.json`:** new rule *What an AI makes is shown only to whoever may see all that it rests on*; `3b8zze` also for a run over anything else that had read hidden work.

**`fold-2-open-project.json`:**

| Entry | Old | New | Retitled, cites |
|---|---|---|---|
| `aw74y2` | existence and name | the work is every member's to read | yes, 7 |
| `f0w48t` | told only that it is there | an act is refused, with how to join | yes, 18 |
| `fsnmfh` | record reads don't widen | they do, in Find, lists and counts | yes, 3 |
| `xchknf` | uninvited: name | uninvited: the work; limited papers by joining alone | no, 19 |
| `a1sssq` | invited: skeleton | skeleton of a hidden project only | yes, 17 |
| `7cvd5p`, `9k444v` | any project's skeleton | a hidden one's | `7cvd5p`, 20; the other 7 |
| `k291yh` | participants list drafts | whoever may read the project | yes, 14 |
| `ep10xh` | hidden by default | follows the project | no, 4 |
| `ew9bb8` | any project's thinking | a hidden one's | yes, 0 |
| `cpep47` | in full | as every member; no limited papers | yes, 17 |
| `emcsgr` | participants | team, but an interview | no, 13 |
| `bv766s`, `kevc0g`, `vkf4bz` | reason or outcome says "private" | put right | no |
| new, under `azpe0j` | | owners of projects already open are told once, before | |

`p61btm` ("seen by those who may see that project's thinking"), `wtjztg`, `1249ha`, `2x4bv8` and `5cnh6y` hold as they stand.

**`fold-3-ai-sight.json`:** `86wenk` (retitled, 21: "sees what whoever it belongs to can see, and tells nobody what they may not see"), `m3rm3b` (retitled, 4), `4d7cme` (57: the context says what a run is about, not what its AI may read), `fpr392` (6), `15nf6d` (4), `nrsqcw` (8).

A retitle leaves about 140 cites in the code stale; each landing mends those of its packages. **Not drafted, since they wait for Q1:** `fhxaxx`, `htd9m6`. Q2 would add a line to `hjk254`.

## 5. The building

**The one new fact below:** `Sight` (`kernel/ops`) gets an optional `readsOnly`: projects among `projects` whose work the caller may read and in which they take no part. A limited paper opens only through a project *not* in it. Absent means none, so nothing changes until `kernel/authority` fills it, and no test's context has to be rewritten. It was weighed against widening `projects` alone (opens limited papers to all) and against a separate list that each of some 55 packages would ask (safe, but three times the work).

Position stays what it is, asked of participation and not of sight (`readers.ts:78`), so acts stay closed. But an assistant's position is read *from* sight (`readers.ts:89`): it has to go by the run's project instead, or every AI would count as joined everywhere.

**Order. Nothing opens before the last landing; fence and limits come first.** S is new; the rest goes in landings that stand in `notices-order.md`.

| Landing | Packages of this change | Lines | Contract |
|---|---|---|---|
| **B1** (Port B) | `substrate/time`: asks `proposalsTold`. Others there keep their code | 60 | no |
| **P1** (Port) | `case-drafts`, `review-copies`, `case-evidence`, `case-preparation`, `case-checks`: a read gate beside `entered`, acts as now; `ui/case` without its acts | 500 | `case-drafts`, `review-copies`: yes |
| **S, new: after B1, before B3** (Port B) | `kernel/ops` (`readsOnly`, whose AI), `kernel/work` (the fence whole), `kernel/record`, `provenance`; `intake/capture`, `withholding`, `gathering`; `slice/bias`, `content` | 1,200 | `ops`, `work`, `record`: yes |
| **B3** (Port B) | `run-kinds` (own notes, which kinds only read), `interpretation`, `assistant` (sight by AI, change of payer, what the run says), `ui/ai`; with `slice/ai-use` added (whose AI with each choice) | 900 | `run-kinds`, `assistant`, `ai-use`: yes |
| **B2** (Port B) | `ui/projects`, `ui/question`, `ui/find`, `ui/subjects`; limits in `obligations`, `datasets`, `analysis` looked at | 450 | no |
| **P2** (Port) | `understanding` (notes look; limits at `named.ts:111, 149`), `steps`, `citing`, `looks`, `plans` | 400 | `understanding`, `steps`: yes |
| **T, new: last** | `kernel/authority` (the sight itself; notice to owners first), `kernel/credentials` (`ai.ts:91-99`), `project-stances` (`gate.ts:38-40`), `projects`, `project-journal`, `find`, `question-keeping`, `docket-inbox`, `network`; `edge/words`, `app/plane` | 1,300 | `authority`, `credentials`: yes |

About 4,800 lines.

- **S takes B2's kernel part with it:** B2 was to open `kernel/store`, `members`, `record`, `provenance` for `record`'s part of `nj1rr41cy` and six comments. Move both to S, and B2 opens no kernel. `nj1rr41cy`'s upper part stays in B2.
- **Opened twice then:** only `app/plane` and `edge/words`, as before. `ui/projects` is written in B2 for a reader who may not act, which it already is for administrators.
- **S runs every suite above `kernel/ops`: 139 packages use it.** That is the dearest step; it is paid once. T does so for the 105 above `kernel/authority`.
- **Has to land before what:** S before B3 and P2 (they use `readsOnly`); S, B3, P1, P2 and B2 before T; within T the owners' notice before the sight opens.
- **No room in contracts** (limit 100,000 bytes): `project-stances` 6 bytes left, `interpretation` 4, `capture` 5, `plans` 6, `citing` 15, `find` 89. None needs a new type here; the gate's table in `project-stances` has to be reworded at equal length, or that contract is split first.
- **P1 may go too early for S:** its read gate asks `ctx.sight`, so before T it opens drafts to administrators only, which `cpep47` says already.
- **The flaw of section 2** is live and could be mended before its turn (rule 5 of the order): S with `authority` filling `readsOnly` for administrators alone, 40 lines more, and `authority` is then opened twice. Recommended only if a real team is near.

**Sooner?** As ordered, members get nothing of it until all five old landings are through. Without screens and notes, S + B3 + T alone would bring an AI the work of every open project; it opens `project-stances`, `find` and `authority` a second time later. That order is Bob's to choose.

**Not checked:** each of the 55 packages' use of the sight line by line (some choose "the first project in sight" as a run's or a paper's project: `interpretation/src/proposals.ts:68`, `capture/src/filing.ts:60`, `record/src/write.ts:1191`; these must ask who *joined*); notices package by package; which of B1 and P1 has already passed the files named here; counts' speed, since Find and lists grow for everybody.

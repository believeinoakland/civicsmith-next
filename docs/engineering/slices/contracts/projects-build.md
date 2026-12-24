# `slice/projects`, written anew as three packages: the design before the code

24 December 2026, for the building sessions and their workers (harvest map §6 items 482, 483, 496, 497, 517). Read: the contract whole, the canon it cites, its notes and their check, `faults-splitting.md`, `faults-causes.md`, and the items used of the packages beneath (publication on its branch; inquiry and understanding by their designs). The thrown-out code was not opened; nothing was run.

**In short.** The settled division into three holds, with three moves: the bar and "how far a project was opened" go down to `slice/project-stances`, and "is it closed" reaches it by a slot (§6). Fourteen facts need one holder, eleven things a table. Sixteen points are settled first (§5); one may be Bob's (C5).

**S** is `slice/project-stances`, **R** `slice/project-recall`, **P** `slice/projects`.

## 1. Facts asked for in more than one place

**F1. May this call read this project's thinking, and may it act? S:** `gate(ctx, project) -> { reads: "part" | "sees" | "opened", acts } | NotForYou`.
- *Asked by:* every op and every reader with a context, in all three. Beneath: authority's position and sight; the slot `registerOpened`.
- *Form:* nothing of a project is read without its answer. `part` has joined (an assistant in its run too, which never acts); `sees` is an administrator; `opened` a member let in by a published case, to look alone.
- *Never:* `opened` where the slot answers `null`; `opened` for `projectSkeleton`, `ifTheyLeave`, reminders, or a member's own words (a writer who left is let in like anybody, and must get none of theirs).

**F2. May this call see this thing, and is it there? S:** `thingFor(ctx, held) -> "seen" | "gone" | "withheld"`, and `openToAll(held)` for `thinkingOf`.
- *Asked by:* everything that names a thing: reads, flags, kept gaps, items, refusals' `items`, readers for other packages.
- *A removed thing:* its owner answers "unknown" to everybody, so "gone" can't be told from "withheld", and a flag on it could never be cleared by anyone (`cause_withheld`). So each edge keeps how its target was limited when named, renewed at each write; `kernel/record`'s `wholeRestriction` decides, the kept value where that says `null`.
- *`withheld` is said* only of what the project's own work names. What nothing of it names (a document in an instance, limited elsewhere) is answered as not held, unsaid.
- *Never:* an id, count, code, date or page position that tells of a withheld thing. Positions are `kernel/record`'s `positionShown`, or as opaque.

**F3. Are these words shown, and why not? Each package, for its own words:** `written(act, eyes) -> Written`, in one form (S's type). The order: expunged, withdrawn, source.
- A claim quoted from an account takes the account's answer. No op, item or search text reads words another way.

**F4. Where does the project stand on this question? S:** `stanceNow(question) -> { state, stands, conclusion, act } | none`, from the live document.
- *Asked by:* a stance's reads, the stage, milestones, needs for evidence, the readers, the drawings told to inquiry, the skeleton.
- *Never:* `left` counted as drawn on; a question set aside left out of the stage; "concluded" from the question's own state.

**F5. What does the adopted version claim? `slice/inquiry`** (`versionStanding`, by name and digest). S keeps the version and digest and no copy (C1).

**F6. How does the project read a question? S:** `readingOf(ctx, question) -> ProjectReading`, over `chainOf` with `stancesTaken` and the statements that count (T2).
- *Never:* letters that differ by reader (all count; parts and numbers are by sight); a question's legs graded anywhere else.
- `stancesTaken` may name questions its caller can't see, since the chain needs them. Its contract must say: shown to nobody.

**F7. What is to be looked at again? S:** `lookAgain(ctx, stance)`, T3. The item, `StanceListed.lookAgain` and `stanceOf` come from it; the consumer's note only says when to look.

**F8. Is the project open, and since when not? P:** `lifeNow(project)`, T1. `standingReader`, items, `watchWork`, consumers, and S by its slot.

**F9. Has it published? `slice/publication`** (`hasPublished`; one withdrawn or deleted since still counts).

**F10. What does a need of the condition read? P:** `instancesOf(ctx, need)`, with `stageHolds(reading)` (C5), the amount (C9) and the share.
- *The share,* never by division: met if `meeting × 100 ≥ share × matched`; not met if even with every undetermined one it isn't; else undetermined. Nothing matched is `not_met` with `nothing_matched`, and is a gap.

**F11. Which sources does the work name? P:** `sourcesNamed(ctx)`, for `watchWork`, `setCondition`, `Watched` and `restingReader` (C8).

**F12. What is the bar? S:** `barOf`. *Never* the team's default, save `importReader` for no project.

**F13. Who has joined, owns, left? `kernel/authority`** alone, asked at each reading. Withdrawing, reminders, own words, `ifTheyLeave` and items ask it; nothing here keeps a list of members. "A member's own hidden project" is its `ownMatterReader` (C12).

**F14. What is the project about? P:** `about(ctx, project)`: the objective's entries, those of flow needs, of questions drawn on, and selected ones. Focus, `concernsReader`, `factsReader`, purpose words and the timeline take their part of it.

One function each, too: the last act on a thing (`Moved`), and what was done since an instant.

## 2. What goes through several states

**T1. A project's life** (P). Two places: the closing kept here (`here`) and authority's (`active`).

| here | authority | reads | next |
|---|---|---|---|
| none | active | open | `closeProject` |
| resolved, superseded | active | closed so | `reopenProject`; authority's own deactivation |
| abandoning, not landed | active | **open** | the act repeated lands it; another `closeProject` replaces it |
| any or none | deactivated | abandoned | `reopenProject`; authority's reactivation, which leaves resolved or superseded standing |
| abandoned, landed | reactivated by authority | open; the closing stays in the history | `closeProject` |
| reopening, not landed | deactivated | abandoned | the act repeated lands it |

- *Closing, in order:* gaps computed; the closing written; the project's watches ended; for `abandoned`, authority last. *Reopening:* written here first, authority last. Each step repeated changes nothing. An `abandoning` never landed must not lend its words and gaps to a later deactivation by somebody else (C3).
- *With it:* items end but for reminders and a stance that a published case rests on; watching ends and isn't resumed.

**T2. A stance** (S).

| From | Act | To | With it |
|---|---|---|---|
| none, `left` | `drawOn` | open | edge live; no version, no statements (C10) |
| open, deferred, dismissed | `setStance` | another of these | |
| open, deferred, dismissed | `setStance` | left | edge severed; milestones waiting read stuck |
| open | `standOn` | open | version, digest |
| open, concluded | `conclude` | concluded | version accepted first, in inquiry; lens stamped; T3 begun anew |
| concluded | `withdrawConclusion` | open | the version stays, with no `why` |
| concluded | `lookedAgain` | concluded | T3; a new work product |

- Refused: from concluded, `setStance` and `standOn` (`stance_concluded`); from set aside, `standOn` and `conclude` (`stance_aside`); from left, all but `drawOn` (`not_drawn_on`).
- Every row: one entry, the feed, `StanceListed.act`, the drawing told anew with a rising order (the number of entries), bias' `workFinished` for `conclude` and `lookedAgain`.
- *A statement applied* belongs to a leg key or to the claim. It counts while taken off by nobody and the version stood on has that leg; one on the claim ends with the conclusion.

**T3. A cause to look again** (S). *Arises* (worked out at each read: `causesOn`, the version's and question's state, the record's flag); *settled* by `lookedAgain` or `conclude`, which keep the names of the causes **shown**; *arises again* under a new name when it moves again. Withdrawing ends the item, not the cause. *Not read* is never "nothing moved", and never settled.

**T4. The record's flag on a bundle** (each package its own): none; standing, with its events; cleared by `lookedAtFlag` naming the last instant, only by a member who sees every cause (F2). A cascade of a team-wide scope is brought by S's `project-cascades` for all bundles of the scope, other packages' included, and may repeat.

**T5. A milestone** (P). Items: done, not yet, stuck, withheld. It reads `stuck` over `undetermined` over `met` or `open`. Taking off keeps the item in `takenOff`; the last goes only with the whole. The overdue item is keyed by the milestone and the day set, so a new day tells again; it ends when met, moved or taken off. Nothing leads back from "taken off".

**T6. A reminder** (P): set; due; answered by a new day or `null`; ended by leaving. A consumer marks the end once its owner has left; until then every read asks F13. `remindersLeft` reads the ended ones; joining again brings none back.

**T7. An account** (R; reports in P): kept, withdrawn, expunged. A withdrawal writes, in one commit, **every claim quoted from it too:** search is given each bundle alone, and reads it again only when it is written. Reports are never withdrawn.

**T8. A claim** (R): as recalled, by its steps (not yet, looking, looked and not found); found; not found after all, which leads back to its steps.

**T9. A quiet spell** (P): work open or awaited; quiet since an instant; set aside. Its key is that instant as the reader sees it. A new step ends it, and the next spell tells once more. No step ever taken: never quiet. Closed: not told.

**T10. Watching** (P): not watched; watched, with the sources of the last act; ended by `watchWork`, by an empty condition, by closing. The mark is written after operations' watches; ending ends the watches first.

**T11. `startFrom`** (P): empty; under way, with the project it is from; done. The mark is written first and closed last. Only the same `from` goes on; another is `not_empty`. An act in between is admitted, and what it wrote isn't overwritten.

**What a copy put back knows.** Kept: the bundles. Lost: positions, reminders, gaps kept, drawings (inquiry's side too), and own words, which no export carries. So each package offers a rebuild (C11).

## 3. One spelling

- **An act's id** says its package (a prefix), so that `expungeFromProject` finds it.
- **A thing selected:** an id, or a piece as `slice/content` returns it (document **and** address). The same thing is the same selection; a document and a passage of it are two. In the skeleton both are the document, once.
- **A need:** its canonical JSON, amounts as `found/calc` writes them, stages in the definition's order. The same need keeps its `NeedKey`. **A gap's key** is of what is missing (progression, entity, stage or kind; question), never of the need, since it is "the same while the same thing is missing".
- **A version:** name **and** digest, compared together.
- **An entity:** the live id after a merge, at reading; kept as given.
- **Quoted words:** as the account has them, letter for letter. **Days:** one function, in the team's zone. **Names from members:** keys of a `Map`, never of a plain object.

## 4. Where two acts meet

Every act: read and judge, wait for what must be waited for, then in the transaction read again, compare `was`, write.

| Pair | Must come of it |
|---|---|
| two acts on one stance, or one milestone | the second `moved` |
| the objective, and a milestone (one bundle) | both land: each is judged by its own last act, never by the bundle's version |
| `conclude`, and the version moved or expunged | read before the commit with its digest; if it goes after, T3 tells |
| `lookedAgain`, and a new cause | `moved` (C2) |
| a claim quoted, and its account withdrawn | withdrawn first: `not_in_account`; quoted first: its words go too |
| `setCondition`, and `watchWork` | the watches fit the condition that stands last; each reads it again after its write |
| `closeProject`, and any member's act | the act lands; `changedSinceClosed` says so |
| `closeProject`, and `watchWork` | closed first: `project_closed`; else the closing ends the watches |
| any act, and the member's removal | position is read in the transaction |
| expunging, and any act | none writes back a text it read before |

## 5. What the contract contradicts

**Settle before code.** All are technical but C5. C3, C6 and C7 change packages beneath.

- **C1. A machine can't expunge.** `project-forgetting`: "Removes from what a project keeps the words of a claim whose version was expunged, and those of every account that names a document removed". `kernel/record`'s `expungeHistory` refuses whatever isn't a member's own act, so old versions would keep the words; `9vk4q9` says "never a machine's"; and `StatusReport` has "its words, which are never changed" with `gone` beside what it rests on, so one document removed must not empty a whole report. *Should stand:* the consumer goes. The claim is read from inquiry (F5), `null` once its version is expunged. An account that names something removed is flagged (`recounts`), and a member expunges it. *Cost:* until then its quotations stand.
- **C2. Looking again settles what the member never saw.** `lookedAgain`: "closing every cause this project's stance has". It takes no word of what was shown, and a cause withheld from the member would be closed with the rest (`rmtb4v`). *Should stand:* `LookAgain` gains `stamp`, the act takes it as `seen` and refuses `moved`; "closing every cause they were shown; one withheld from them stays for whoever sees it".
- **C3. Who deactivated a project, and when, can't be read.** `Life` gives "by whom, when" also for authority's own act. `projectHistory` gives these only to a session that has joined; administrators, assistants, consumers and those a case let in get none, and T1 can't tell whose deactivation landed. *Add* to `kernel/authority` `lifecycleReader(hold) -> (project) => { active, by, at } | null`, asking no caller. Making `by` and `at` nullable would leave T1's third row unsafe.
- **C4. `conclude` can't answer for a limited document.** By `inquiry-build.md` C5, `acceptOwnVersion` takes `limited`. *Should stand:* `conclude` takes `limited: boolean` and passes it on.
- **C5. Possibly Bob's: which stages count as held.** `Need` asks "to have the stages named", and `StageReading` has eight states. The contract speaks of two: placed, and answered that none exists (`jh2h1e`). Unsaid: `skipped_with_exception` (a document makes the skip lawful) and `owes_nothing` (the event didn't happen). *I recommend:* both count as held, and the instance says how, by `sjvtj7`: a rule shown to be followed meets the objective. `undetermined` can't be told; the other four lack. *Cost:* "met" where no such record was ever made. Otherwise a gap stays open that nobody can close.
- **C6. The weakest link isn't told.** `InstanceRead.weakest`: "the link that sets it". `substrate/time`'s `Instance` has the grade alone. *Add* there `weakest: Id | null`; or leave the field out here, and a gap can't say what to strengthen (`erj0js`).
- **C7. Since when the work is quiet can't be read.** `quietSince` needs when a step and a wait ended. `StepListed` and `WaitShown` have no such instant (a step's history has, read step by step), and `questionsChangedAfter` tells of no wait. *Add* `ended: Instant | null` to both, and `waits` to inquiry's feed. A wait looked at and not ended is still awaited.
- **C8. A member who sees less stops a watch.** `setCondition` makes the watches "fit what it now names", and `watchInvestigation` ends what isn't given. A source the member can't see would be dropped, though a need withheld "stands as it was". *Should stand:* "a source watched already that they may not see stays". They aren't told (F2).
- **C9. Which money an instance comes to** is said nowhere. *Should stand,* on `AmountWanted`: "of the standing facts that concern the entity followed or an event placed in the instance". Each is read under the call's sight (`factOf`), since `factsConcerning` applies none.
- **C10. What becomes of a version and its statements** when the project leaves, returns or stands elsewhere is unsaid. A statement lost silently makes a reading stronger. *Should stand:* as T2; and `stancesTaken` names no question left.
- **C11. What the start lacks.** `ProjectsStart` has no `stake: StakeReader` (it exists; `showStake` and `project-stakes` need it), no `fence: ProjectFence` (for `supersededBy`), no `lifecycle` (C3), no `ownMatter` (C12). No rebuild is offered, though positions "only increase" and inquiry asks for drawings again (its C8). *Add* the four, a rebuild in each package, and in S's that every drawing is told anew.
- **C12. Two judges of "a hidden project of one's own".** `NotOwnHidden`: "in which nobody else takes part", judged here and by the checker of `slice/filings`. Authority's `ownMatterReader` says "joined by nobody but its creator, ever". *Should stand:* that reader, in both.
- **C13. Readers that must answer at once, over what must be waited for.** Time's instances and inquiry's chain are awaited; `restingReader` and `concernsReader` ("those its condition's amounts read") aren't. *Should stand:* `restingReader` "as `project-gaps` last read them", as `openGapReader` says; `concernsReader` "the money facts it selected, and those that concern whom its amounts are asked of". `CLAUDE.md` rule 2 then excepts these two, which no member is shown as progress.
- **C14. Expunging several acts isn't one commit.** A hold is asked for one bundle and its answer is spent at once (`askHold`). *Should stand:* "every hold is asked before anything goes; then bundle after bundle, quotations before what they quote. Repeated, what is gone already is passed over." Today a repeat would answer `nothing_there`. The feed of holds has one entry an act.
- **C15. Own words and later limits.** `OWED.md` has every package that keeps something drawn from a document by no edge bring a resting reader. For own words that would tell of them, against `keepOwnWords` ("No … other read of this package holds or tells of them"). *Should stand:* none is brought, and the contract says why; `ownWords` leaves out a cite the writer may no longer see.
- **C16. `startFrom` and the first project's steps.** A milestone may wait for a step taken in the first, perhaps hidden, project. In the second it would read withheld to others, a hint (`8q1yq0`). *Should stand:* such a step isn't brought, nor a milestone left with nothing, and `withheld` doesn't say so.

**Traps, no change.**
- *History is read from the live document,* never from older versions: expunging one word removes every version that held it. So each document carries its acts. The selection's grows without end; ask first what the record holds for one file (`INLINE_MAX`).
- *No member's word goes to the record's own notes:* `recordReevaluation` takes one sentence, which nothing expunges. Give it a fixed one.
- `LookAgain` says a flag "tells of nothing the caller may not see". After an expunging, `replayCascade` may flag a stance for a source it never cited. Show no such event; `lookedAgain` or `lookedAtFlag` still clears it.
- `PROJECTS_TEAM_TEXTS` reads a bundle with no caller: `about` stays empty, since an entity may be hidden from a colleague.
- *Bundle types:* S gets one for the bar, P one for reports.

**The open notice** (`nmy3fmpgq`, on `02pqdd`): people are looked into like any other party, within a member's question. Nothing here gathers about anybody; the warning of `q7x94s` at `stateObjective`, `setCondition`, `keepInterview`, `shareNote` and `recordClaim` stays. No change; whoever builds P closes it.

**Known faults.** `faults-on-main.md` has none of this package. The common kinds in the five thrown-out slices (`faults-causes.md`): telling what a reader may not see, ended by F1 to F3; a rule applied in some places only, by one holder; writing after a wait on what was read before, by §4's order.

## 6. The division

**The line holds,** all three in the project's scope (`x5344y`). What others ask is mostly a stance, the bar and whether a project was opened; who has joined it, they ask `kernel/authority`. Three things in the plan were wrong:
1. *"Stances need nothing of the other two."* `ProjectReading.against` needs the bar, which the plan left in P: a cycle. **The bar goes to S.**
2. *"Opened by a published case"* would be held three times. **S holds the slot,** inside F1. So R depends on S, and P on both.
3. S must know that a project is closed, for its item. **A slot,** `registerLife(stances, reader)`, filled by P at its start; while it is empty or answers `null` the item is not told.

| Section of today's contract | KB | Goes to |
|---|---|---|
| opening, binding | 23 | written anew in each |
| shared by the acts | 4 | S; the others import it |
| closing; stage and readiness; objective; progress and gaps | 26 | P |
| the bar | 3 | S |
| a project and its questions | 21 | S |
| what else moved | 3 | P's ops; each package its own flags |
| the selection, with the skeleton | 6 | S |
| milestones; status reports; watching; page; starting; leaving | 22 | P |
| the interview, claims, shared notes; own words | 14 | R |
| what members are told | 5 | S: a stance moved; the rest P |
| every text, and expunging | 4 | P's ops; each package its own words |
| slots | 6 | S: opened. R: own words' checker. P: evaluations, none exists, confidential |
| for the packages below | 8 | S: `importReader`, `findingsUnderLens`, conclusions on the timeline. P: the rest; the focus and what a project concerns are P's, built on S |
| for the packages above | 8 | S: `stanceOf`, `stancesTaken`, `barOf`, `thinkingOf`. P: `showStake`, `remindersLeft`, holds. Each its own feed |

About **60, 28 and 88 KB** of contract. *Consumers:* S: drawings, cascades, stances moved; P: quiet work and news, gaps, stakes; R none.

**Across the line**

| From, to | Outline | Must never |
|---|---|---|
| S, to R and P | `gate`, `thingFor`, `openToAll`, `tellsOfSource(project, what, composing)` | be worked out again above |
| S, to P | `stanceNow`, `readingOf`, `selectionHeld` | tell of a stance whose question is withheld, but by that word |
| P, to S | slot `registerLife(stances, (project) => "open" \| "closed" \| null)` | be read as open where it answers `null` |
| S and R, to P | `flagsHeld`, `lookAtFlag`: each act writes one bundle | clear another package's bundle |
| S and R, to P | `wordsHeld(ctx, project, after, limit)`; `expungeWords(ctx, project, acts, ground)`, by the order of C14 | give or name the act of somebody's own words to anyone but the writer |
| S and R, to P | `emptyOf(project)`; `changedSince(project, instant)` | count own words as "something written": that would tell of them |
| S, to P | `bringFrom(ctx, project, from, reason)`: bar, selection, questions with their versions | bring a conclusion, a question set aside, or another member's reason |
| R, to P | `accountsAlone(project, member)`: how many they alone may withdraw | count own words |

P's `wordsKept` and `flagsOn` join the pages of three, with a position in each.

**What each user changes** (contracts only; none has code):
- `determinations`, `escalation`, `action`, `plans`, `filings`: `OpenedReader`, `DemandKindReader`, stances and the bar from S. `NoneExistsReader`, `remindersLeft`, `StakeUnread` stay in P; `OwnWordsChecker`, `OwnSentence` go to R.
- `case-preparation`: `LookAgain`, `OpenedTo`, `stanceOf`, `stancesTaken`, `barOf`, `thinkingOf` from S; `registerEvaluations` in P.
- `case-signing`: `registerOpened` in S, `showStake` in P.
- `assistant`: `InterviewQuestion` from R; `standingReader`, `gapsOf` from P.
- *Beneath:* only comments that name `slice/projects`, and C3, C6, C7. By `understanding-build.md`, S takes `causesOn` from `slice/reevaluation`; R `noteToShare` from `slice/understanding`; P `workServes`, `OpenGapReader` and `PursuitSource` from `slice/aspirations`.
- `app/plane`, `edge/words`: three packages to start and to word.

**The canon:** entries for the two new packages beside `zxxx5t`, whose text is divided; `py1ncz` ("four packages") reworded; the lists of keys divided. No meaning changes.

**A fourth package** for the objective, progress and gaps (some 35 KB)? Not recommended: closing, reports, the page and watching all read them, and one reader can hold 88 KB.

### Built so

**Order:** C3, C6, C7 in their packages, and inquiry's own changes; the three contracts, each read against the whole of today's (rule 13); S; then R and P side by side, P's join with R last.

| | Sections, one worker each | Source, KB |
|---|---|---|
| **S** | 0. Spine: F1 to F3, tables, the writer, texts, expunging, feed (lead) | 45 |
| | 1. Stances: T2, `stanceNow`, statements, conclusions | 45 |
| | 2. Reading and looking again: F6, F7, T3, T4, item, consumers | 45 |
| | 3. Bar, selection, skeleton, thinking, readers | 35 |
| **R** | 1. Accounts, quotes, claims; 2. own words | 65 |
| **P** | 0. Spine: documents, T1, F8, joined words and flags (lead) | 40 |
| | 1. Objective, condition, F10, progress, gaps, `project-gaps`, `measurements` | 60 |
| | 2. Milestones, reminders, reports, watching, quiet, their items and consumers | 55 |
| | 3. Stage, readiness, page, starting, leaving, stake, readers | 40 |

Tests: about 110, 45 and 120 KB. S and P each by a session, R by a workflow of two writers. `edge/words` and `app/plane` last, by a worker each. Whole readings (rule 14): S and P in two parts, R whole.

**For the research workers first:** what `wholeRestriction` answers for a thing expunged, and for rows, which are no bundles (F2); the record's limit for one file; whether a statement no longer in force still lowers a leg in inquiry (T2); whether every owner of a thing selected sets off a cascade when it goes (T4); whether `readInstance` admits the scheduler (`project-gaps`).

## 7. The tests worth writing first

1. **F1 in every op,** over a list of all ops: absent, invited, joined, owner, administrator, assistant, let in by a case, left; the answers of an absent and a hidden project equal, field by field.
2. **A colleague who sees less:** one world with a withheld question, step, document and entity, each named by condition, stance, milestone, selection, report and claim; every read, item, position, refusal and count compared; again once each is expunged.
3. **T1 walked,** with a stop after each step of closing and reopening, and authority's own acts between.
4. **T2 walked,** each act from each state, with the edge, the entry, the drawing, the work product and the item after each.
5. **T3:** a cause that comes between reading and act, is withheld, moves twice, or can't be read.
6. **T5; the share** at its edges; the eight stage states (C5).
7. **Expunging and withdrawing:** one word put wherever it can stand, quoted twice, in three packages, stopped midway and repeated; then every table, version, feed and search text searched for it.
8. **Own words:** with some and with none, every other answer equal, `startFrom`'s and `ifTheyLeave`'s included.
9. **The pairs of §4,** each begun before the other's transaction.
10. **A copy put back:** drawings told again, no position given twice.

## Decided by the coordinator (Port #11, 24 December 2026, under items 208 and 243)

- **C5: both count as held,** and the instance says how. A reading of the canon, not Bob's words: a stage lawfully skipped is "a discharged stage" and "not a gap" (`8wzdz8`, `7t12ha`), and one whose event never happened owes nothing. *Tradeoff:* a condition reads "met" where no such record was ever made.
- **The changes beneath (C3, C6, C7)** go into the contracts of `kernel/authority`, `substrate/time`, `slice/steps` and `slice/inquiry` in one round, before `project-stances` is built, and once the open pull requests on those packages have merged. *Tradeoff:* the three packages wait for it.
- **The canon's folds** are the building sessions', each with its package.

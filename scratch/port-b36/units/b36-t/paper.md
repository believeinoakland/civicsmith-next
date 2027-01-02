# T: an AI sees what whoever it belongs to sees; the whole team may read an open project's own work
2 January 2027, by reading alone: nothing was run, folded, raised or built. Code: claude/sm-b35-s; `slice/assistant`, `ai-use`, `ai-accounts` from claude/sm-b36-flow; Port's packages from claude/br-b2-joint. "Open" is not hidden; "limited" is a paper limited to named projects. Lines are guesses, code + cases.

**In short**
- **The kernel part is small:** 190 + 260 lines, no changed type in authority but one new item. Administrators get every open project, as only read, since S. T gives that to everybody, and what stands above is written for such a reader already.
- **No notice to owners is built:** nothing is installed anywhere, so nobody chose "not hidden" under the old promise. The words where it is chosen change.
- **Dearer than drawn:** the case packages still let in only who joined. Landing P1 was to open them and didn't.
- **One question is Bob's,** in questions.md: words of an open project that rest on a limited paper.

# The kernel part, built first

## 1. kernel/credentials
In **paper-credentials.md**, agreed by Arch #49: `RunBearers.serves(run, of)`, kept on the run; `issue` and `end` unchanged; absent is the narrowest sight. 35 + 60 lines. It opens nothing and may merge by itself, before 4a.

## 2. kernel/authority

### 2.1 The sight
| Caller | `projects` | of these `readsOnly` | `keptAway` |
|---|---|---|---|
| Any member, administrators and the founder too | joined, and every open one | open and not joined | – |
| AI, `of: "member"` | the same as its member's, less what is kept from AI | as the member's | each project kept from AI |
| AI, `of: "project"` | every open one, and the run's own | all but the run's own | the same |
| AI, `of: "team"` | every open one | all of them | the same |
| AI, `of` absent | the run's own | the run's own | the same |

- **The run's own project stands in any AI's sight only while the member it acts for has joined it,** open or not. Else it is left out, though open. So position stays one rule (2.2), and a run ends when its member leaves, as today.
- No AI has a skeleton or `administers`. An administrator's AI has what every member's has.
- A run over no project: `"project"` can't be said of it (`serves` throws).
- `readsOnly` is what closes limited papers; S has that in every read.
- A project kept from AI leaves the AI's sight also where it is open (1421). A paper limited to it and to another goes by `keptAway`.
- The team kept from AI, and a reader that fails: refused, as today.

**Code:** `memberSight` loses its `if (administrator || founder)`. `assistantSight` takes its member's sight or the open projects, and filters. 45 lines in `sight.ts`. The open projects are one indexed read more in each member's call (*unmeasured*, and no worse than an administrator's call today).

### 2.2 Position
`positionReader` for an assistant answers `joined` where the project is **the one that its run is over** and its sight holds it; else `null`. Today it asks the sight alone, by which an AI would count as joined everywhere. 3 lines. The team's AI reads that project only, and is still `joined` there: what it proposes is judged by the run's project, as now.

`standingFromSight` (`projectStanding`, `projects.ts:118`) and `inRun` (`projectMarks`, `marks.ts:156`) go by sight too: the first asks the same rule; the second may stay, since marks are open now.

### 2.3 Who is told what of a project (`inFull`)
`inFull` becomes: joined, or open. By it alone every member gets, as administrators do today: who takes part and who owns it (`participants`), its marks and stake, where it was cloned from, and whether it is active or closed (`projectStanding`). `standingSeen.sight` is told whenever the project is open.

Stays as it is: requests to join; who asked to leave, and votes (each own, or owners); the history of who joined and was removed (`historyRead`: who joined it, and the setting alone to administrators); of a hidden project to an administrator its name and owners.

### 2.4 A run that is over
What is asked of a run with no bearer (`lostFrom`, `read.ts:291`: may its AI's free words still stand?) needs that AI's sight without a call. So one item is new:
```ts
/** What an AI's sight is now, by the member it acts for, its run, and whose AI it is: as the producer gives it. */
export type AiSightReader = (asked: { readonly actsFor: Actor | null; readonly run: CallerRun }) => Outcome<Sight, SightCode>;
export const aiSightReader: (root: AuthorityRoot) => AiSightReader;
```
It is the producer's own function, 12 lines. `slice/assistant` keeps `served` on its run's row for it. *Smaller, and turned down:* to judge such a run by its own project alone, as today. Free words that rest on other open work would then count as lost.

### 2.5 Contract items that change
| Item | Type | Promise | Used outside by |
|---|---|---|---|
| `AuthorityStarted` (the producer's text) | no | yes: the table above | `app/plane`, and tests that start authority |
| `aiSightReader`, `AiSightReader` | new | – | `slice/assistant`, by `app/plane` |
| `participants` | no | answers every member of an open project | `slice/projects`, `ui/projects`, `ui/case`, `ui/home`, `ui/matter` |
| `projectStanding` | no | `sight` and `active` told of every open project; of an AI, the run's own project alone is `joined` | `credentials`, `ai-accounts`, `ai-catalog`, `ai-use`, `slice/projects`, `watches`, eight of `ui` |
| `projectMarks`, `projectOrigin` | no | the same | `slice/projects`, `plans`, `ui/projects` |
| `Discoverable` (its comment) | no | "may read its work" | one line |

- **Not changed:** `PositionReader` (its text says the new rule word for word), `ProjectFence`, `MaterialForAi`, `JoinedReader`, `ProjectHistory`, `directory`, every refusal. `kernel/ops` isn't opened.
- **The 105 suites:** by item 1442 a test file is due if it reaches a changed item. 12 packages' tests start the real authority; most others make their own sight and aren't reached. The list is the runner's to give.

### 2.6 The notice to owners
Bob's text says that they "have to be told", because they chose under a narrower promise. **Nobody did: nothing is installed anywhere** (item 311, `BELOW.md`). So nothing is kept, sent or timed. What tells them is the page where "listed" is chosen: `authority.discoverable` in `edge/words` becomes "Listed: every member can read this project's work. Only those who join can act in it.", and the act that lists a hidden project says the same before it is done.

*Tradeoff:* if a team is installed before T merges, this is too little. The coordinator looks once, just before the merge. If one is: `PROJECTS.reads_from`, 14 days ahead for each open project then, asked by the sight; its owners' To-do names the day and offers to hide it. No clock, 90 lines. Not built on suspicion.

### 2.7 Lines
Authority 110 + 180 (the table of 2.1, each row with a limited paper, a project kept from AI, a member who left; position; `inFull`). The cases that say a member without part gets nothing are turned round.

# The packages above

## 3.1 What each does
**First of all, in this order, since each would leak once the sight opens:**
| Package | What | Lines | Contract item |
|---|---|---|---|
| `slice/project-journal` | `accounts`: an interview and a shared note only to `part` (`emcsgr`, `2nbsas`), left out with no word. The step of an interview likewise. Administrators lose both. A claim that quotes one goes by the same | 40 + 60 | `accounts`: promise |
| `slice/steps` | the step that an interview was told in only to who joined; every other step opens by itself (`seesProject`). *Not checked:* whether a step says that it is an interview's, or `project-journal` has to be asked | 25 + 30 | the reads' promise |
| `slice/filing-facts` | "seen by everybody who reads this letter" counts a paper limited to the letter's own project as seen. It has to ask two circles: who joined, and the team | 60 + 80 | the items that say "everyone"; 41,000 bytes of room |
| `slice/plans` | a plan's matters say which of its projects are a confidence (S, ruling 12) | 40 + 50 | one field |
| `slice/case-checks` and what else makes a sight of one project (`case-evidence` `duties`, `determinations`, `escalation`, `norm-answers` `counts`, `success-records`) | that sight stays "the project's members". Each place whose answer is then told to readers is looked at; most only count | 80 + 60 | none |
| what rests on a limited paper (4.2) | waits for Bob's answer | 0 to 400 | none |

**Then the reading:**
| Package | What | Lines | Contract item |
|---|---|---|---|
| `slice/project-stances` | two rows of `GATE` for an assistant: `part` where `joinedOf` its sight holds the project, and `sees` where it only reads it. So a member's AI has the interviews of each project its member joined, and the team's AI has none, also in a run over that project. Members need none: `sees` is there. The contract has 13 bytes left: "an administrator or the founder, where discoverable" becomes "anybody else, where discoverable", and the line "an assistant, of any other" is reworded within that | 10 + 40 | the gate's table; `ProjectGate` not |
| `slice/assistant` | `aiMayHave`, `isWithin` by `joinedOf` of the AI's sight, not by the run's project; `asRun`, `lostFrom`, `hadRead` by `aiSightReader`; `withOthers` keeps another project as only read; `runSeen` by all that the run had read (`nm7nm01eq`); a run that is given back a question keeps what the raising run had read; "Only you can see this" | 220 + 260 | `runSeen`, `readRun`; 5,700 bytes of room |
| `slice/run-kinds` | `WordsOf` gets `own`, by member: a note that only its author sees; the tool that reads notes is given to `of: "member"`, never unattended | 40 + 50 | `WordsOf` |
| `slice/understanding` | reads its member's own notes to that AI. Takes `nv5rba03s`, `nd9mchpzk` in the same opening (Port's word) | 50 + 60 | `noteToShare`'s neighbor, new; 5,500 bytes |
| `slice/ai-accounts`, `ai-use` | the team's own list doesn't serve a hidden project: left out of `sequenceFor`, answered `no_account`; a look through limited papers (`mayPayFor`) never by the team's list | 40 + 60 | `NoAccount`'s text |
| `slice/case-drafts`, `review-copies`, `case-evidence`, `case-preparation`, `case-checks`, `case-facts` | a read gate beside `entered` / `positionIn`: reads by `gate`, acts as now; who got a copy, their links and comments to who joined; what tells of a source to who joined | 350 + 300 | promise of each read in two contracts (14,600 bytes of room in `review-copies`) |
| `substrate/ties`, `intake/review`, `slice/contradiction` | what was turned down in a run over a hidden project's question stops only the runs that see that project: the project is kept on the row | 60 + 80 | none (`contradiction` has 1 byte) |
| `slice/looks`, `kernel/provenance` | nothing: both ask `runSeen` | 0 | – |
| `slice/network`, `projects`, `find`, `question-keeping`, `docket-inbox`, `inquiry`, `aspirations` | **no code:** they go by sight and by `joinedOf`. Comments that say "administrators", and cases turned round | 40 + 120 | comments only where untrue |
| `ui/projects`, `ui/case`, `ui/question`, `ui/home` | `seesListed` is true for every member (`projects.ts:113`); `outside()` is left for hidden ones; the case page draws without its acts | 150 + 150 | – |
| `ui/ai` | whose AI reads, and "Only you can see this" before a proposal is taken up | 40 + 40 | – |
| `edge/words`, `app/plane` | the words; `aiSightReader` wired; `tools.ts` takes a project other than the run's | 120 + 60 | – |

About 1,650 lines of code and 2,100 of cases, 4.2 apart. The case packages and their page are a quarter of it.

**A hidden project with only the built-in AI** has no AI until a member puts the team's account on its list (Arch). So have a counsel matter and a member's own matter. The refusal says: "No AI works in this project yet. Add one under AI for this project."

## 3.2 Order
1. Credentials, then `of` in `ai-accounts` and `ai-use`, then the assistant's three places. May merge before T.
2. On T's branch, from the bottom: authority; the first table; the second table; screens; words; `app/plane`.
3. **T merges as one pull request.** That is how nothing opens too early, and why authority can stand first on the branch. If it has to be parted, all of 1, 2 and the first table go before, and authority with the gate and the assistant after.

Before the packages begin, the contract changes of all of them stand (1442): authority, `run-kinds`, `plans`, `filing-facts`, `understanding`, `project-journal`, `steps`.

# 4. Who reads what

## 4.1 One open project's own work
"New" marks what T opens. "No" is answered as nothing there, never as something withheld, unless 4.2 says so.

| What | Joined | Member not in it | Administrator not in it | Member's AI | This project's AI | Team's AI |
|---|---|---|---|---|---|---|
| Aim, stage, conclusions, plans, steps, journal, letters in draft | yes | **new** | yes | **new**: as its member | yes | **new** |
| Case drafts, versions, checks, copies for review | yes | **new** | **new** | **new** | yes | **new** |
| Who got a copy, their links and comments | yes | no | no | as its member | yes | no |
| Who takes part and owns it | yes | **new** | yes | none: a session's read | the same | the same |
| Interview; a note shared with the project | yes | no | **no, was yes** | as its member | yes | no |
| A paper limited to it, and what is judged by it | yes | no | no (S) | as its member | yes | no |
| What an open AI proposal had read | by all that it read | the same | the same | the same | the same | the same |
| Requests to join, votes, who left or was removed | as today | no | as today | no | no | no |
| A member's own notes | author | no | no | the author's, attended: **new** | no | no |
| A run to ask, draft or explain | who asked | no | no | that member's | no | no |
| What tells who a source is | as today | as today | as today | **never** | **never** | **never** |

**Hidden projects:** to members nothing changes. A member's AI has those its member joined (**new**: in every run). Another project's AI and the team's have none.
**A project kept from AI:** to members as any other. No AI has its work, or a paper limited to it. What an AI worked out before goes as today.

**Nobody may learn:** that a limited paper, an interview or a shared note exists (each list and count leaves it out, and the page of every such project says that what is kept to its members isn't shown); who a source is; which hidden project an AI's words came from; that an AI proposed something that had read what the reader may not see.

**What they can learn, and it isn't closed:** a member may have typed a source's name into a conclusion, a step or a draft. No program sees that. Until now the participants read it; now the team and every AI do. The sentence at listing says that all can read it. Closing it is notice `nascd1dx1`'s design, not T's.

## 4.2 What an own work says of a limited paper (nbdjf6v51, second half)
**As it is:** an id of a limited paper is withheld from who only reads (`thingsSeen`, all packages with `Eyes`), and the line says that something is left out. **The words beside it are told whole:** the conclusion, the letter's sentence, who was harmed.
Two of Bob's sentences meet: drafts are open to all (1425), and confidential papers "stay closed as they are" (the same item). questions.md has the choice. **Recommended: where an act cites a limited paper, its words are kept too,** and the reader is told that there is a conclusion, by whom and when, and that its words rest on what is kept to the project's members. That is the shape a published case has now (`{ withheld: "limited_material" }`).
- In the code: `project-stances` gets one reader beside `tellsOfSource`, which answers of an act's things whether one is limited and not open to the call. The ten packages that ask `tellsOfSource` where `reads === "opened"` ask it where `reads === "sees"`. 400 lines.
- What was typed with no citation is told. The page says beside the field: "Everyone on the team can read this."

# 5. What ai-sight.md says that isn't so any more
1. "Anything T does with `proposalsTold`": S has built it, in the kernel, for all 27. So also `time`, `gathering`, `bias`, `content`.
2. The flaw of section 2 (administrators and limited papers) is mended by S.
3. `gate.ts:38-40` was to be rewritten for members: no need, two rows for assistants.
4. "P1: a read gate in five case packages": **not built** on the joint (`case-drafts/src/drafts.ts:161`, `review-copies/src/reach.ts:27`, `case-evidence/src/state.ts:119`, `case-preparation/src/state.ts:173`). It is T's now, in Port's packages.
5. `credentials` `ai.ts:91-99` was to open runs over a project for the team: no need. No run of the team's own is over a project.
6. A run over an open project that the member hasn't joined ("may only read"): not needed. Asked over the record, a member's AI now reads all open work.
7. `network` (S mended its limits), `projects`, `find`, `question-keeping`, `docket-inbox` were counted with code: they need none.
8. The notice to owners: nobody to tell (2.6).
9. Q1 and Q2 are both answered: Q1 by Arch, as reading 6 of item 1423; Q2 by Bob, item 1427. `canon questions` shows none open.
10. "Everything that a project's AI may": where a project's list pays for a run over another thing, it counts as the team's (paper-credentials.md).
11. Contract room: `project-stances` 13 bytes, `contradiction` 1, `find` 89, `interpretation` 22.

# 6. What can wait
| Can wait, and nothing leaks | What is missing meanwhile |
|---|---|
| The case packages and `ui/case` (650 + 150 lines) | Drafts of cases stay with participants. **Bob turned down leaving out drafts, so this follows at once and isn't dropped;** until then the rest of 1425 is there |
| A member's own notes to their own AI (`run-kinds`, `understanding`) | 1423's reading 2 in part |
| What was turned down under a hidden question (`ties`, `review`, `contradiction`) | as S leaves it. An AI may be stopped by something it isn't told |
| Words on the run's page for a changed payer | today's sentence stands |
| Runs over an open project that one hasn't joined | nothing that the record run doesn't do |

**Can't wait:** the first table of 3.1, `runSeen`, the assistant's rows (else a step begins anew for ever, or a limited paper goes to the team's AI), `ai-accounts` for hidden projects (else the team's account is chosen for one and the run ends by `barred`), and Bob's answer to 4.2 before authority's part merges.

**For the folds:** as ai-sight.md §4 has them, drawn anew for 2.6 (the new rule under `azpe0j` falls away) and for 4.2. Retitled entries leave about 140 comments stale; each package opened here mends its own, the others are left until opened.

**Not checked:** whether each of the six places that make a one-project sight tells its answer to a reader; the speed of Find and of `aspirations`, which walks every project in sight for each call; `tools.ts` in `app/plane`, for arguments that name only the run's project; how `import` puts a listed project back; and P2's packages, line by line.

# How a large package is built: a proposal to argue

**Draft, 24 December 2026, by Arch #11 for Bob. Nothing here is agreed, and nothing is built by it** (harvest map §6 item 527). Once agreed it goes into [`BUILDERS.md`](BUILDERS.md) and this file goes. Numbers in brackets are items of §6. The figures come from the studies in [`evidence/`](evidence/), which are one reader's judgment, made with hindsight.

## In short

1. The contract and the design are settled together, before code.
2. They are tested by **cases**: situations whose right answer is fixed, each with the text it follows from, by somebody who hasn't seen the design.
3. The design binds the coder where a machine can hold it: the wrong thing doesn't compile, or fails a case.
4. Every mend starts with a new case, so that no later mend can undo it unnoticed.
5. **It won't promise a package without flaws.** It should give one with no *known* flaw, and far fewer unknown ones. How many fewer, nobody can say before a package is built this way.

## The steps

Each step is done by workers, started by a lead who reads no code. Whoever writes a thing doesn't check it.

| | Step | Who | What comes out | It ends when |
|---|---|---|---|---|
| 1 | **Clean the canon** the package rests on: its entries against each other and the later rulings | one worker | contradictions settled by the later ruling; what is Bob's goes to him | each is folded or answered |
| 2 | **Contract and design together** | one designer; for a large package others for its sections, after the first has set what they share | the parts listed below, and the contract mended where the design shows a gap | every promise has a place that keeps it |
| 3 | **Write the cases**, at the same time as 2 | one worker, from contract and canon alone | situations, right answers, the text each follows from | the list of circumstances is used up |
| 4 | **Walk the cases through the design** | a third worker, who isn't shown the right answers | the design's answer to each; every difference is a fault in the design, the contract or the case. The same worker reads each contract change against the canon | all agree, and changed parts have been walked again |
| 5 | **Code the shared part**: the functions that hold facts, the state tables, storage | one worker | code that the sections can't go around | its cases pass |
| 6 | **Code the sections** | one worker each | code for that section alone | its cases pass |
| 7 | **Read the code** once, in parts, for what cases can't show | fresh workers | faults | see "When it may merge" |

**What the design holds:**
- each fact asked for in more than one place, and the one function that answers it;
- each thing that goes through states, with one table of them;
- for each act: its steps in order, what it calls of other packages, what each may refuse, and what happens if it fails midway;
- a list from each promise and canon entry to the function that keeps it. An empty row is a gap.

Thirteen such designs exist. They found some 183 points in contracts that had already been checked. They lack the last item and most of the third, and nobody has checked one.

**Where the cases come from.** A worker asked for "hard cases" writes those it thinks of. In the docket's flaw nobody had thought of everything that can be true of an arrival. So the worker first lists the *circumstances*: every answer another package may give, "unknown" and "none" included, and everything that may happen to a thing afterwards (withdrawn, covered, expunged, put back from a copy). The cases are drawn from that list. The serious faults already found in the held packages are cases too.

## Your requirements, and what meets each

| | What you asked | What meets it | The gap left |
|---|---|---|---|
| 1 | "It makes no sense to merge a package with known flaws" (525) | Nothing merges with a fault open, a "tradeoff" that breaks a promise included | None, as long as nobody hides one. The reader of step 7 judges the coder's own notes too |
| 2 | Find "what is causing the package's builder to not be able to produce a package with no flaws" (525) | Facts worked out anew: one function each. Rules nobody wrote: circumstances and cases. Fixers without the history: a case for each mend. Unjudged tradeoffs: judged | **The largest gap.** Slips in code, about a fifth of the serious faults, have no cause a design can remove. Cases catch some, a reading some |
| 3 | "A load-bearingly correct contract", verified and fixed (527) | Steps 1 to 4 | A contract can be right only for what is known. Of 96 changes studied, 28 came from neighbors or from later rulings |
| 4 | Then a design, "not written", verified and fixed (527) | Steps 2 to 4 | I join it with the contract (point A below) |
| 5 | Code in "1, 2, or perhaps several increments" (527) | Steps 5 and 6: by section, not by item. 79 of 121 faults crossed items or sections | The sections must be joined; the shared part must be right first |
| 6 | Enough context, "both global about the package and specific to the current implementation task" (527) | Each coder holds the whole contract, its canon entries and the design, then its section's code. For the largest measured, about 110,000 tokens | More than "a map and a packet" (526), which was the plan that failed on paper |
| 7 | What is held true "must really be the truth", or workers "ping-pong" (526) | A case's answer cites its text. Without one it is open, and goes to the canon or to you. Nobody changes a case to make code pass | A case and a design can share one misreading, and then nothing shows it |
| 8 | No compaction (482); at 50% a worker "could 'resign'" (527) | The limit of 500,000 tokens. The successor gets contract, design, cases and code, so a handover needs only what is unfinished | Shown so far in one build, the docket's: nobody was compacted, the highest at 447,000 |
| 9 | Ask providers "the right question - with enough context" (483) | Asked in the design, where the purpose is known, and written there as calls in order | A provider may behave otherwise than its contract says. A coder who meets that stops, and the design is mended |
| 10 | Every test and check worth its cost (447), no layer upon layer (440) | One reading of the code in place of three or four. Cases serve twice: on the design, then as tests | **It adds two things, which need your word:** the walk of step 4, and cases written by somebody other than the coder |
| 11 | "A solution that works", not "just try again" (481); no trial on hope (527) | Each step answers a cause that was found, and the table below says what isn't reached | No package has been built this way. That can't be known on paper |
| 12 | Momentum, and nothing "so verbose that it fills up the Port or Arch sessions" (488) | Design, cases and code are files; workers return a few lines | Slower to the first line of code. Several packages can be designed at once |

## What it would have done about the 89 serious faults

| Cause | Faults | What reaches it | How surely |
|---|---|---|---|
| A fact with two holders | 33 | one function, and types that only it can fill | Good where the fact is listed. A list once missed three of seven |
| A slip in code | 17 | cases in part, the reading in part | Weak |
| States spread over files | 14 | the code runs the table instead of imitating it | Good |
| A rule of the canon missed | 12 | the list from promise to function; cases | Fair |
| A gap in the contract | 10 | design and walk | Fair |
| Order of steps, failure midway | 3 | the steps of each act | Fair |

"How surely" is my judgment, not a measurement. What speaks against me: the docket was coded after a design that named its holders, and still had 39 serious faults. That design had no state tables, nobody had checked it, and nothing made the code follow it. Those three are what this proposal changes.

## How the design binds the coder

Written designs were ignored: once a table that stood in the contract itself, once a sentence that said what to weigh. So:
- **Types.** The answer to a shared fact has a type that only its one function can make. An answer to a reader can't be built from a row nobody checked for that reader.
- **Tables.** The state table is data that the code runs.
- **Cases.** The coder gets them as tests and may not change them.
- **The rest is only a rule.** A coder who finds the design wrong stops at that point and reports. The design is mended, its cases walked again, and the coder goes on.

## When a fault is found

1. A case is written for it first, with its ground, and one for each place where the like could happen.
2. It is asked which step should have caught it. If that was the design, the design is mended there, and the code after it.
3. All the package's cases run again. A mend that undoes an older one fails the older one's case.
4. A fact or table that has two serious faults isn't mended again: that part is designed anew.

## When it may merge

All cases pass; the code has been read once, whole; everything found is mended by the four steps above; and somebody else has read the mends. If the reading finds serious faults that the design should have prevented, the process has failed on that package: it stops, and I come to you rather than start another round. How many is a number to fix **before** the first package. My proposal: three.

Reading until nothing is found isn't the measure. None of eleven readings came out clean.

## Where I want you to argue

- **A. Contract and design in one step.** You put the contract first, verified, and the design after. I join them, because the designs found what checking the contracts had missed. A contract declared right before its design would be opened again. *Against me:* whoever does both may bend the contract to an easy design. Every contract change is therefore checked against the canon by somebody else.
- **B. Types and tables before the code.** You said the design is "not written". I would write its types and tables as real declarations, since that is what binds. *Against me:* it is the beginning of code.
- **C. Simpler rules.** Where one rule makes dozens of cases, may the design step propose a simpler one to you? I recommend yes. The docket's flaw was one question answered sixteen times, and each answer met a circumstance nobody had listed. You decide each. *Against it:* more questions for you, and a rule may be tangled because life is.
- **D. "No known flaw" is the promise, not "no flaws".** If you need more than that before a first team uses Civicsmith, it belongs in the one reading for what can't be undone, which you haven't decided.
- **E. Small packages keep the present way.** I would use this only for contracts over 100 KB, and for any package with several facts or states that need one holder. *Against me:* packages on `main` had one reading, and nobody knows what is left in them.

## Not known

- What it costs. No study recorded what a design cost. For a large package I count some 12 to 18 workers, none above 500,000 tokens. The present way's three or four readings and their mends would mostly go.
- Whether a worker can really list the circumstances. Everything rests on step 3. Its weak point is the same as in the paper trial that failed: a list that looks complete and isn't.
- What becomes of the code of the five held packages: mended toward a new design, or written anew. That is decided for each one once its design exists.

# Why the five slices have these faults

Read-only study, 24 December 2026, of `understanding`, `determinations`, `projects`, `case-preparation`, `action` on `origin/claude/s-*`. Nothing was run or changed. Everything about the code was found by reading; no fault was reproduced by running it. The classes in sections 1 and 5 are one reader's judgment.

**None of the five is merged.** But the 14 large slices with code already on `main` (contract over 75,000 bytes: inquiry, docket, steps, content, find, case-drafts, looks, publication, import, registers, following, contradiction, bias, operations) were not checked in halves, and item 473 records that they may hold faults of the same kinds and that they are not checked again for now (Port #8's reading, open to Bob to overturn).

## 1. The 121 defects
understanding 21, determinations 15, projects 29, case-preparation 26, action 30. Five were found by both halves of a package, so about 116 are distinct. The 121 leave out the `gap` and `standard` findings.

| Kind | n |
|---|---|
| Built, but wrongly | 44 |
| A rule applied in some places and not in all | 40 |
| Another package's contract misused | 11 |
| Input not refused, or refused wrongly | 8 |
| Two parts of the package disagree | 7 |
| Two members act at once: decided on what was read before a wait, written after it | 6 |
| Promise not built | 5 |

| Harm if shipped | n |
|---|---|
| Someone learns what they shouldn't | 45 |
| A feature fails or sticks | 26 |
| Something recorded wrongly, or lost | 25 |
| A false statement to a reader | 22 |
| Minor | 3 |

Local to one op 42; crossing ops or sections 79. Depends on another package's behaviour 53; of the 68 others, 38 cross sections inside the package alone.

## 2. Are they real?
31 checked against the code; **all 31 hold by reading**: U 1-5 1-6 1-10 2-1 2-3 2-6; D 1-1 1-4 2-1 2-2 2-4; P 1-3 1-5 1-8 1-9 1-17 2-1 2-4; C 1-1 1-2 1-9 1-14 2-1 2-5; A 1-1 1-3 1-5 1-13 2-19 2-25 2-27. They were chosen to spread over packages and kinds, not at random, so 31 of 31 is no measured rate for the rest.

## 3. Tests
There are tests: 184 cases (50, 28, 41, 19, 46), about 1,250 assertions; 180 of about 185 ops are named in some case.

For the 31:
- **19: a test of that op or promise exists and tries only the easy case**: one page, a reader who sees everything, one document waiting, the full name.
- **2: the assertion is too loose to notice** (U 1-6 asks that the right cause is `included`, and a false one stands beside it; A 2-19 sees the named words go, and never that another text survives).
- **10: no test** (U 1-5 1-10; P 1-9 2-1 2-4; C 1-1 1-9 1-14 2-5; A 1-13).
- No case was found where a test asserts the same misreading as the code.

**Were they run?** understanding and determinations: yes, `pnpm check` passed after their first mend (`account.md`). projects, case-preparation, action: never whole; `left.md` says the tests that need the unbuilt slices never ran. projects tests against a stand-in for understanding, and the writers' scripts (`projects-understood.patch`, `shim.py`) show partial runs with types cast away. Which cases passed is recorded nowhere.

**Does anything list promises against tests?** No.
- Contract promises: nothing. They are sentences in comments, with no names or numbers.
- Canon entries: `canon coverage <package>` does, but nothing runs it by itself (item 419), no instruction to writers or checkers names it, and a citation is not proof. Not run here. A plain search: of 720 canon keys cited in these contracts and sources, 398 are cited by no test (understanding 59 of 123, determinations 30 of 83, projects 87 of 174, case-preparation 142 of 173, action 80 of 167). Some need none.

**What writers are told.** The writer of the code writes its tests, "only when it proves something nothing else proves". Until 23 December 21:56 UTC (`17ece0f8`, item 440) they were told "add tests for every contract item and every refusal code", and the checker reported items "untested or tested weakly". Now "a test that is lacking is no finding". All five were written after that. Honestly, the old rule would have caught few: nearly every op has a test already. What is missing is the hard case: a reader who sees less, a second page, something taken back, two members at once. No instruction names those. The change did remove the one step that looked for weak tests.

## 4. One checker against two halves
understanding: 9 findings by one, then 21 defects (36 findings) by halves, after mending. determinations: 12, then 15 (34).

- **What it missed:** mostly the same rules in other places. It found places where a withheld thing is told, and those were mended; the halves found 17 more leaks in the two packages. It found one false-alarm gate missing; the mend added it and lets the result through when the source is silent (U 2-6).
- **Its instructions:** "find behaviour that breaks a contract promise". The halves were told "go through every promise there, one by one ... and find the code that meets it", and one was told to check what crosses parts. The single checker had neither.
- **Its reading:** the whole contract (86 to 119 KB), all of the source (34,000 to 45,000 words), the tests and every canon entry at once.
- **The mends:** of the lines two defects cite, all are the mend's (U 2-6, and U 1-7's single line); 7 more cite some. Findings were mended where they stood, and the rule not looked for elsewhere.
- Size and instruction changed together, so their shares can't be told apart.

## 5. What would have prevented or caught them
Counts overlap. Each is an upper figure, judged with hindsight; the promise list is flattered, since going one by one is how the halves found these.

| Measure | Of 121 | By it alone |
|---|---|---|
| Promises listed one by one, each with the code and the case that meets it | 81 | 16 |
| One shared mechanism for what a reader may not see and for expunging | 48 | 19 |
| Tests from the contract by somebody other than the writer | 42 | 4 |
| Smaller packages | 11 | 3 |
| One shared way to wait and then write (re-read, compare, write) | 6 | 5 |
| A clearer contract | 2 | 0 |
| None of these | 7 | |

List or shared mechanism: 102. With independent tests: 106. With the shared wait: 111.

- **Shared mechanism.** 37 of the 45 leaks. Today each slice writes its own `sight.ts` (four of these five have their own `Eyes` class, and five merged packages too) and its own expunging (237 to 340 lines each). It helps only if an answer can't be made without it; a helper that must be remembered is what failed. It must also cover refusals' `items`, positions, items and search texts, where many leaks were.
- **Smaller packages.** Defects per KB of contract hardly vary among the three checked once in halves: projects 0.19, case-preparation 0.21, action 0.22. The smallest package, determinations, has more over both checks (0.31) than understanding (0.25), though the first checks' 12 and 9 count findings of every severity. So no sign that size makes faults denser. 53 already come from between packages, and a split turns some of the 38 inside ones into that kind. What narrowing surely helps is the job: a writer's part, a checker's half.
- **Independent tests** without the list would tend to repeat the easy case. Most of what they catch (38 of 42) the list catches too; they give it teeth, since they go on holding after later changes.

## 6. Causes, in order
1. Nobody had to show, promise by promise, what meets it. The contract's promises are prose; a package is "done" when it builds and its own writer's tests pass.
2. The rule on withheld things must be remembered by hand at every answer, list, refusal, item and search text.
3. The writer's tests show the path they had in mind.
4. The single checker was told to look for faults, not to account for every promise; and mends were local.
5. Three packages were written on others that had no code yet, against stand-ins, by a writer whose context was compacted.

# The plan for the open notices

Read 29 December 2026 on `origin/main` at ecc5588c and in the canon: **1,062 notices** (936 of changed entries, 83 of changed contracts, 43 flaws) on 151 packages. Nothing was run, closed or raised. By cause: [groups.md](groups.md), 200 groups (112 of entries, 45 of contracts, 43 flaws). The notices as fetched: `raw/`; the sorting as data: `sort.py`, `python3 run.py` (first `git grep -n -E 'canon:[a-z0-9]{6}' origin/main -- packages > cites.txt`). Not Bob's words anywhere here: readings are a worker's.

| | | Notices | Where |
|---|---|---|---|
| **A** | Nothing to build, closable now | 339 | close-now.md |
| | An old title to bring up to date | 77 | 64 in unit-1.md; 13 in titles-held.md |
| **B** | Small, clear work | 38 | units 1 to 4, 8 |
| **C** | A unit of its own, or a design first | 224 | units 5 to 15 |
| **D** | Closed by a unit in work | 171 | others.md: 6b-2 121, 8b 22, 9b 21, a member's reason 4 (one title with it), the day of an act 2 |
| **E** | Not ours, or left open | 213 | others.md |

**So 416 of them need two things:** another reader's look at close-now.md, and one pull request (unit 1) that carries all the old titles.

## The units, in order

`edge/words` is opened by nearly all: each adds lines of its own, and whoever lands second merges main in. Apart from that no two units that are open together share a package. "After" is by the packages they share.

| | Unit | Closes | Class | When | Size |
|---|---|---|---|---|---|
| 1 | **[The founder, and the reasons in an open vote](unit-1.md)** (1083, 1084), with all old titles and key lists in free packages | 16 + 64 | B | now, first | 200,000 |
| 2 | **[A reset link one administrator makes for another](unit-2.md)** (1097, 1110): today the maker can sign in as the other | 13 | B | after 1 | 250,000 |
| 3 | **[A finding needs something for it](unit-3.md)** (1086) | 4 | B | now | 150,000 |
| 4 | **[A duty whose source ended](unit-4.md)** (1108) | 3 | B | now | 150,000 |
| 5 | **[A list may ask about a part of its norm](unit-5.md)** (1114, the form) | 8 | C, small | now; **6b-2 needs it** for `d738cc` | 200,000 |
| 10 | **[People in a published case](unit-10.md)** (984, 1091): a list of private persons by race goes out uncovered today | 34 | C | first after 6b-2 | 400,000 |
| 8 | **[What a record of actions says; a law that ended](unit-8.md)** (1086, 1108): a case states a member's choice as what the office did | 6 | B, C | after the unit on a member's reason, 8b, 9b, and 4 | 300,000 |
| 11 | **[What a case states is held to evidence](unit-11.md)** (1086) | 19 | C, two workers | after 6b-2 and 10 | 2 × 350,000 |
| 12 | **[What is left out, and the choice of what goes in](unit-12.md)** (1089, 1111, 1112) | 63 | C, two workers | after 11 | 2 × 350,000 |
| 13 | **[Facts and opinion, marked and confirmed](unit-13.md)** (1087, 1088, 1094) | 33 | C | after 12 | 400,000 |
| 14 | **[Every owner agrees before one signs](unit-14.md)** (1090, 1093) | 25 | C | after 13 | 350,000 |
| 9 | **[An outcome names its part, inside the team](unit-9.md)** (1114) | 23 | C | after 5, the day of an act, a member's reason, 6b-2 | 300,000 |
| 7 | **[Limited material shared with more projects](unit-7.md)** (1096) | 13 | C, design first, two parts | after 1 and 2 | 2 × 300,000 |
| 6 | **[An AI account's matters in the queue](unit-6.md)** (`nw7g5vgd9`) | 1 | C, designed | after 6b-2 (`app/plane`) | 200,000 |
| 15 | **[A timestamp over an archive](unit-15.md)** (`n7jbxzpjs`) | 1 | C, design first | after 6b-2, in the line of 10 to 14 | 250,000 |

**What can go at once:** 1, 3, 4 and 5, beside the units in work. Units 3, 4 and 5 open packages in which unit 1 mends titles: only comments meet; if 1 can't be first, leave those packages out of its list (`slice/project-stances`, `slice/question-reading`, `substrate/obligations`).
**The line after 6b-2** is one after another, since each opens `slice/case-document`, `slice/case-judging`, `slice/case-checks` and `ui/case`: 10, 11, 12, 13, 14. The order: what reveals, what misstates, what is left out, the marking, the agreement. Each changes the published form, which is free only until a first case is signed. Beside that line: 2, 7, 8, 9, 6.
**No case may be published before 6b-2, and none should be before 10 and 11 either:** until then a case can carry private persons' race beside their names, and a figure that no evidence holds.

## Say to those in work

- **6b-2** closes 121 in others.md, 38 of them named in its §14, 4; the rest came with 1095, 1114 and 1017 since (`1vvs96`, `d35sdn`, `d738cc`, `m8t6ry`, `ghfdbc`, `q97db6`, `7jqj2r`, `ce2bdn`'s filling). It takes the part of a rule over unit 5's form. Six titles are its own (titles-held.md).
- **8b:** the 19 it names and three more on `slice/escalation` (`n14h1vevz` on `wd1f1s`, `n95001ffr`, `nyqjwe7yp`).
- **9b:** `eaw7h9` (both statements on a sent letter's page, 1101) and, by 1107, that a letter carries the statement only where a case states the same act, norm and part. That stands in the entries of `slice/action` and `slice/action-keeping` too (`jehzrp`, `7tkt9r`): settle in 9b whether the letter alone asks it, or the action as well.
- **A member's reason** (d) opens `slice/action-dates`: let it take `n7tj85p2b` along, the misstatement of unit 8, if it has room. Titles of `slice/action`, `slice/action-keeping`, `slice/action-dates` and `slice/determinations` go with it.

## E, 213: why each stays open

- **Port B's packages, 88:** its session has stopped. Some 25 ask nothing (their notes in others.md begin as those in close-now.md do), and can be closed by whoever holds those packages. `registerSentLetters` (`n3127b7gv`, `nwx14fh45`, and `xr88q9` on `app/plane`) has nothing left to wait for (8c is on main), and until it is called no member can have a passage removed from a sent letter: a small pull request, worth giving to Port #30 beside 9b, since both turn on `sentLetters` of `slice/filings`.
- **After the main chain** (954): [held-to.md](/home/user/civicsmith-next/docs/engineering/slices/port/owed/held-to.md) units 7 and 8, 38; [like-cases.md](/home/user/civicsmith-next/docs/engineering/slices/port/owed/like-cases.md), 20.
- **Later units of the rebuild:** 12a, 17 (the override in `slice/action` and beside it: its retired entries are cited until the bridge comes out); 6c, 8; `ui/action`, 6; one until another team's answers are shown beside ours (`nswf8t7dg`); `ng2cn4z21`, left open on purpose.
- **Wait for Bob's word:** AIs that read poor pages and tables, 17 (1120, 1122: "nothing is begun without his word"); a proposed determination, 10 (1125, 1127); the report of a fault, 2 (1113: just before the first general release).
- **The tests of AI models, 4:** the new rule 14 and rule 24 stand on `claude/ai-first-tests` already; `fleet/agent` on main still tells the old one ("for a member to decide"). It comes in with that branch, or by a unit of its own if Bob says so. No AI is to be called from main meanwhile.

## For Bob

No question for the viewer came up: his rulings settle each design's open point that I met. What waits for him already:

1. **Two websites allowed** in the environment's network settings, `www.calhr.ca.gov` and `grandjury.acgov.org` (his own answer, item 1104). Then `nnnrew9xp` is a small job.
2. **His word** for 1120 and 1122, for 1125 and 1127, and for units 5 to 15, if his "address the notices" of today isn't that word: they are new work, and the prompt for this session stops after 9b.

## Unsure

- `0wm9wa`, `894grr`: whether a draft lets the owners tell of a person by title alone (item 1091 leaves it unchecked). Unit 10 looks first.
- `n9afd50dk`: how much of it 6b-2's part D meets. Unit 11 looks first.
- Unit 3: whether concluding refuses, or only tells. A session's to decide.
- `slice/case-preparation` and `n7t0arnjp`: closable by my reading that `slice/publication` gives the two files itself; the notice asked it of another package.
- Unit 1's titles make a contract a few bytes longer. `slice/contradiction` (100,054) is over the limit of 100,000 already, `substrate/time` (99,960) would pass it by them, and `substrate/norms` (99,929) comes near: shorten a comment in each.
- Notices folded after 02:45 UTC today aren't here.

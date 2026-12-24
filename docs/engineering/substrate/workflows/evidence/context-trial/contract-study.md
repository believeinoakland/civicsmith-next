# Why a contract written before code doesn't hold up

24 December 2026. Read only: no test, build, edit or message. `origin/main` at 90ed3531, the open branches, pull requests 400, 405, 407, 410. Classes and regradings are one reader's judgment; "firm" and "unsure" are marked. Tokens = bytes / 2.8 (`evidence/audit-weight.md`).

## In short

1. **Bob's step 1 was done, but thinly.** Each contract was written in one go (about 15 to 25 minutes), read once by a blind checker who found 9 to 39 things, mended in 11 to 16 minutes, and never read whole again before code.
2. **What later moved in them was mostly not visible in the contract alone.** Of 96 sampled changes: 21 by reading the contract against itself and the canon, 33 by a design, 15 only from a neighbor's needs, 13 from later rulings, 8 only from code or compiler, 6 harmless wording.
3. **Designs do find gaps without code:** about 183 points in 13 contracts, all of them already checked.
4. **But a wrong contract is not what most serious faults came from.** Of 89: about 10 a correct contract would have prevented, about 61 a design might have (38 firmly), about 18 neither.
5. **The nearest trial of "design, then code" failed on quality.** The docket was coded after a design that named its holders: 39 serious faults in six readings of the two halves. The kind it aimed at fell from 10 of 15 to 7 of 39.
6. **Giving a worker one item saves little and hides what matters:** 79 of 121 earlier defects crossed items or sections.

## 1. How the contracts were made

- **By whom, from what.** One Claude session or worker each ("Mode: contract only; no implementation, nothing bound", all `contracts/*-port.md`), from the canon, `SURVEY.md` and a survey report, `RULES.md`, the contracts beneath. The old tests were read by name at most.
- **Time** (branch base to first commit, an upper bound if the branch began there; unsure):

| Contract | Written (22 Dec, UTC) | At most | Blind check: findings (defects) | Mended |
|---|---|---|---|---|
| capture | 06:37, 9d922b4f | 20 min | 29 (11) | +16 min |
| acquisition | 07:46, 4e32691c | 13 | 25 (11) | +13 |
| docket | 20:58, d7ca3b3d | 17 | 20 (8) | +11 |
| inquiry | 17:52, 977da7ef | 23 | 39 (15) | +16 |
| registers | 19:54, 9c322259 | 15 | 31 (15) | +15 |

- **Checked by** one fresh session against the canon, the contracts beneath, `RULES.md` and the task. 17 such reports whose counts I could read: 437 findings, 186 of them defects. I found no second whole reading before code; later checks read changes only (e.g. 19 findings on the four intake contracts, e2694973).
- **Was an implementation thought through? Partly.** The notes list what other packages must offer and "blocks the build", and choices with tradeoffs. They have no tables, holders, order of steps, or calls worked out. The declarations type-check, which proves shapes only.
- **The contracts moved before any code:** 217 items changed, were added or removed in the five between the check's mend and the first code (capture 69, acquisition 66, inquiry 49, registers 27, docket 6), chiefly by neighbors' contracts and rulings of the same day (commit titles).
- `BUILDERS.md` rule 9 now says "The contract stands". The rewrites from it still changed 162 items in three packages.

## 2. What changed once code began

**All changed items** (bindings and imports left out, by script): first build 171 (capture 80, registers 29, inquiry 24, docket 23, acquisition 15); rewrite 162 (capture 63, acquisition 56, docket 43). The rewrite figure for the docket is `p9-docket`; `p11-docket` divides it, so a comparison would only show the move.
**Sample:** 96 of these 333, drawn at random within each package and period (60 and 36), read as differences.

| Class | All | First build | Rewrite | Contract alone | Design | Neighbor's design | Code only | Nobody |
|---|---|---|---|---|---|---|---|---|
| a. Canon asked, contract lacked it | 13 | 8 | 5 | 10 | 3 | | | |
| b. Contradiction or undecided case | 17 | 7 | 10 | 11 | 6 | | | |
| c. A provider, or another package's need | 31 | 27 | 4 | | 13 | 15 | 3 | |
| d. Seen only by designing | 13 | 4 | 9 | | 11 | | 2 | |
| e. Typing or wording | 9 | 6 | 3 | | | | 3 | 6 harmless |
| f. Careless or compacted builder | 0 | 0 | 0 | | | | | |
| g. Canon or ruling changed later | 13 | 8 | 5 | | | | | 13 |
| **All** | **96** | 60 | 36 | **21** | **33** | **15** | **8** | 19 |

Examples:
- a: `QuestionOrigin.parent` may be `null` (sight); a claim's reason can be expunged (`ExpungedPlace`); `citationsMoved.untold` (undetermined is said).
- b: `restateFiling` lacked `filed_already`; refusals "their notes promise" weren't typed (`concludeFor`, `openFor`).
- c: a forgetter gets the hold's answer, since `kernel/store` leaves no tombstone without it; `captureRebuild` and `*_READINGS`, which export asks of everyone; `register_rows`, because registers came to exist; `RowPlaces`, declared by two packages, now by its owner alone.
- d: `CaptureStopped` (failing three times in a row), `LargeArchives` (memory), `interpretCited` answers a promise (its alarm must be awaited), a transcription cut off after it was paid for.
- Code only: the record's 1 MiB bound on a question (`legs_over`); a reason over 500 characters, which "the record refused when probed" while its contract states no number; `LegKey`, a type that could never have a value.
- g: home addresses (`vkn739`: 399, 400, 417), originals that stay (`8rmqvz`), persons looked into (461).

**How sure.** The counts of items: firm. Classes: c and g fairly sure; a, b and d run into each other (expect a quarter arguable). "Design would find it" is hindsight, so an upper figure.
**Against "a careful reading suffices":** a blind check had already read the first contracts and passed over the like of these 21.
**On f:** none in the sample, but the sample can't show it well. A separate reading of the compacted builders' changes found 8 wrong ones in four merges (`port/contract-findings.md`), none in these five packages. In the docket trial, 6 of 13 faults stood in contract additions made during the build (rule 13).

## 3. The thirteen designs (`contracts/*-build.md`)

Points listed under "What the contract contradicts" (labels; several hold more than one; three of filings' that change nothing left out):

| inquiry 12 | following 13 | registers 19 | understanding 13 | projects 16 | determinations 14 | action 16 |
|---|---|---|---|---|---|---|
| **filings 14** | **escalation 13** | **plans 17** | **case-preparation 12** | **case-signing 8** | **assistant 16** | **all: 183** |

- **68 of them in five packages for which I found no code on any branch** (assistant, filings, escalation, plans, case-signing). So code isn't needed to find them. Most say "settle before code": slots nothing can fill, reads that must answer at once and can't, states with no way out, withheld things with no form.
- **inquiry, following and registers** had been checked, built and checked again, and still gave 44. A contract check doesn't converge by being passed once.
- **Size:** 18 to 35 KB, 345 KB in all; 14 to 45 percent of the contract's size, about 6,400 to 12,400 tokens each.
- **Hold:** facts with one function each (8 to 16, 10 to 34 signatures named), state tables, one spelling, pairs of acts, a division into sections with sizes, tests to write first.
- **Lack, against step 2:** (1) most internal functions, only holders are named; (2) provider calls worked out in order with refusals: 11 of 13 end with a list "for the research workers first"; (3) any map from contract item to functions, or from promise to place; (4) order of steps and failure midway for each act, but for tables and pairs; (5) **a check: none was read by a second person.**
- **Cost:** recorded nowhere that I found. The brief's limit is 500,000 tokens each. Twelve were committed between 10:18 and 10:46, assistant at 11:26.
- By its own account the design of inquiry covers "at least 20 of the 32 faults found in the first build". Unproved: no package has been built from one.

## 4. Sizes

| | inquiry | capture (new) | acquisition (new) | docket (p11) | registers |
|---|---|---|---|---|---|
| Contract, KB / exported items / of them callable | 170 / 245 / 72 | 222 / 293 / 99 | 177 / 206 / 56 | 95 / 111 / 31 | 115 / 182 / 49 |
| Item, bytes: median, largest | 438, 5,513 | 541, 4,713 | 517, 8,599 | 562, 4,409 | 427, 3,689 |
| Canon entries cited: callable median, largest; distinct in all | 2, 17; 198 | 2, 12; 216 | 2, 30; 179 | 2, 7; 64 | 1, 3; 72 |
| Other items by type: direct, all the way down (median, largest) | 5; 8, 34 | 4; 5, 35 | 3; 7, 29 | 3; 5, 28 | 3; 17, 41 |
| The same, prose references included | 11, 108 | 61, 192 | 66, 109 | 44, 74 | 31, 127 |
| `canon outline`, KB (one line an item) | 41 | 43 | 35 | 24 | 29 |
| `canon item`, KB: median, largest | 4.5, 9.4 | 2.8, 6.3 | 4.4, 8.5 | 4.2, 7.8 | 3.3, 7.4 |
| Outline + item + its canon, tokens: median, largest | 16,800; 22,200 | 16,900; 20,700 | 14,300; 22,600 | 10,600; 13,000 | 12,000; 14,300 |

`canon item` gives an item with the types it refers to one level deep, the head's general prose and its section's. A canon entry is 585 bytes at the median, 3,038 at most. Outline and `canon item` were run on the contracts of `main`.

- **A packet for one item** (estimate): 11,000 to 23,000 as above, plus 1,000 to 2,000 for design entries, plus 2,000 to 5,000 for provider items (a guess: 5 to 10 items): **about 15,000 to 30,000 tokens.** Four fifths of it is the outline, the same for every item.
- **All of it at once, for inquiry:** contract 60,000 + its 198 entries about 42,000 + design 9,000 = **about 110,000 tokens;** docket about 55,000. A worker can hold the whole truth of a package in a quarter of what it may use. What doesn't fit is code: inquiry is 449 KB of source (160,000 tokens), with tests about 280,000 by its design.
- **"One, two or several increments":** for a large package several, seven sections in inquiry's design. Resigning near half is already rule 6 and the standing practice.
- **Where one item can't be separated:**
  - *Sight:* "every read that gives or counts legs, every act that names one, refusals, search, items" ask one function (inquiry F1). 33 of capture's source imports go to `sight.ts`.
  - *States:* a request, version or filing is moved by many ops; no op's text shows the others.
  - *Expunging, limiting, a copy put back, start:* these touch every table.
  - *Rules in the head* (docket: "how a response came") govern many items at once.
  - Earlier count: **79 of 121 defects crossed ops or sections, 42 were local to one** (`faults-causes.md` §1).

## 5. The 89 serious faults, regraded

Asked of each: would a *correct contract*, a *design*, or *neither* have prevented it? I read the source line of 74 reports, and the table for the 15 of the old docket.

| | Count | Range | Which |
|---|---|---|---|
| Correct contract | **10** | 6 to 15 | old docket 1.8, M1; capture 2 H2-3 (a provider's); acquisition 1 H1-2, H2-4; docket 2 H1-1, H1-4; docket 3 H1-2; signing 2 H1-2; signing 3 H1-1 |
| Design | **61** | 38 firm, 23 doubtful | holders, tables, order, sight |
| Neither | **18** | 15 to 25 | 16 of the 17 marked slips; acquisition 3 H1-1; signing 3 H1-2 |

- **In 72 of 74 reports the checker names the contract as the source that the code breaks, mostly with its words.** So the contract mostly said it. The earlier study agrees: "a clearer contract" would have prevented 2 of 121, none by itself.
- **The first table counts 39 for a design reading; I get 61,** but only 38 firmly. The other 23 need a design as fine as each comparison and column, which none of the thirteen is.
- **A design written down doesn't bind the code:**
  - acquisition 3 H1-1 broke a state table that stood *in the contract* (lines 467 to 471).
  - docket 3 H1-1: `docket-split.md` said to weigh the day and other filings' arrivals; the code took "the only one there is" unasked, and its author wrote that down as a tradeoff.
  - capture 4, after its holder step: 7 serious, three of them facts with two holders that the step hadn't listed.
- **After the design the total didn't fall:** old docket 15 in three readings; docket and signing 39 in six. By kind: two holders 7, slips 12, contract gaps 7, canon rules 6, states 5, order 2. Not a clean comparison: more checkers, more code, a stricter eye; and that design had no state tables.

## 6. What speaks against the proposal, and for it

**Could sink it**
1. **"Correct contract first" has no test that ends.** Every further reading found more (check, build, second check, design). A contract can be firm only for what is known, and 28 of the 96 changes came from neighbors or rulings after it was written.
2. **Contract and design aren't two steps.** Designs are what found the 183. Freezing the contract before the design means mending it again after.
3. **One item at a time is the wrong grain.** It repeats the condition behind most defects: a rule applied here and not there (40 of 121), a fact worked out anew (33 of 89).
4. **Fresh workers inherit code, not only entries.** The third needs the spine and holders that the first wrote; that isn't in the contract or the canon.
5. **Slips stay** (about a fifth), and mends bring faults (15 of 49 later ones). No upstream step touches either; a reading of the code is still needed.

**Speaks for it**
1. The contracts were never given a real chance: minutes to write, one reading.
2. 33 of 96 contract changes and 38 to 61 of 89 faults lie where a design looks. Nothing else reaches as many.
3. Designs are cheap to hold (under 13,000 tokens) and found gaps in five packages that had no code.
4. The kind of fault that the docket's design aimed at did fall, from 10 of 15 to 7 of 39.

**A cheaper way to the same end** (my view; untried)
- **One step, not two:** design and contract mended together, starting from the 13 designs that exist. Add what they lack: provider calls worked out, steps and failure for each act, and a map from each promise and canon entry to the function that keeps it. An empty row is a gap, found without code.
- **Then a second reader for the design,** which none has had. Stop by a fixed amount of work, not by "clean".
- **Divide code by holder and section, not by item:** spine and holders first by one worker, who holds the whole contract, its canon and the design (55,000 to 110,000 tokens). Later workers get the same whole, not a packet; and nothing may answer a held fact except its holder.
- **Try it on `slice/escalation`:** contract 47 KB, design 19 KB, no code. Its first whole reading compared with the 5 to 8 serious faults that first readings of the four found (25 in four) would say more than this study. One package proves little either way.

**Not known:** what each design cost; whether the designs' own points are right (nobody checked them); how many of the 61 would really have been caught.

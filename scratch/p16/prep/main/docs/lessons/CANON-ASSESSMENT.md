# The canon: size, structure, and what it means for the process

18 December 2026, in answer to Bob's question. Measured in the old repository at `b356b42` (read-only).

## Size

| Part | Files | Size | Notes |
|---|---:|---:|---|
| The canon as its own index defines it (`requirements/README.md`, approved 25 September 2026) | 42 | 3.85 MB | Mission and requirements, 16 construct designs (level 1), 25 level-2 designs, Bob's DEC rulings. About a million tokens |
| of which `docs/development/DECISIONS.md` | 1 | 1.18 MB | About 400 DEC rulings, newest amendments quoted in home documents |
| of which the five largest designs | 5 | 1.09 MB | Capability Ladders 307 KB, Content Framework 268 KB, Investigative Session 194 KB, Publication 156 KB, Membership 146 KB |
| The rulings log `build/rulings.md` | 1 | 4.52 MB | 5,409 K-entries, 25 Sep to 27 Oct; Bob's product rulings among mostly process records (late October: 215 of 2,036 were Bob's own) |
| Module requirements `build/requirements/` | 179 | 6.95 MB | One per module, derived from the canon, each citing what it rests on |
| Product rulings by subject `build/rulings-product/` | 9 | 14 KB | |
| Design lanes and working material `build/plan/` | 867 | 20.5 MB | Mixed: drafts, studies, plans, rulings logs; some canon-bearing (the lanes HANDOFF names) |
| Unmerged branches (`design/actions`, `coord`, `lane/ai-design`) | | | Hold later designs and a rulings log (K5429-K5494) that `main` lacks |
| **Specs distilled in `civicsmith-next`** | 24 | 1.34 MB | About a third of the core canon's size and a tenth of all the canon-bearing material; 19% of it is Corrections tables |

## Structure and organisation

The content is serious and rich: a full functional analysis, fifteen design requirements, sixteen construct designs, capability ladders per dimension, and hundreds of dated rulings. Its organisation does not match its scope:

1. **It is organised by document, not by subject.** Each construct design is a versioned narrative, and canon status is declared per part of a document ("whole except §2's action paragraphs", "§3 onward", "the general rules, not the mechanisms"). A rule has no address of its own; it is a passage inside a section of a version of a document.
2. **Change is appended to a chronological log, not folded in.** Amendments live in `DECISIONS.md` and `rulings.md`, and are quoted back into home documents, so one rule can stand in three places in three wordings. Which one governs is found only by dating them, which is why the spec work needed the recency rule, nine contradictions put to Bob, and thirteen places where later delegated entries had overridden his rulings.
3. **Authority is not marked per element.** Bob's rulings, a session's under his delegation and a builder's sit side by side; the verification found misattributions ("nobody sets a grade" passed on as Bob's words).
4. **It is not readable surgically.** `BIO_Publication_v0_1.md` is 156 KB in 744 lines under 21 headings, about 7 KB per heading; 46 lines in the architecture documents exceed 2,000 characters, the longest 16,320. A session must read a whole section, often a whole document, to find one rule, and must also search the rulings for later amendments.
5. **Its boundary is fuzzy.** Level-2 designs, module requirements, design lanes and branches all carry canon-bearing material outside the index.

The specs in `civicsmith-next` are a step toward what Bob describes: one document per construct or dimension, numbered rules that are never renumbered, sources cited, Bob's rulings applied. They are not yet that structure: they are a distillation (rules, not the reasoning, the UX guidance, the coding conventions or the acceptance detail of the module requirements); they have no tree index and no element addresses below the rule number; their granularity is uneven; and their Corrections tables are themselves appended history.

## What this changes in `PROCESS.md`

`PROCESS.md` says a package session reads only `CLAUDE.md`, its contract and its spec. That understates what the work needs. A canon organised as Bob describes (a hierarchy in which every element has its place and an address; new material folded into its branch, appended only as a new branch; a tree index for surgical reads; code and tests citing the elements that govern them) is the foundation the rest of the process stands on: it is what lets a session read narrowly and still be right, what lets a test name the requirement it proves, and what lets a later change find every piece of code it touches.

So the canon tree becomes the first piece of work, ahead of the kernel contracts, and the specs are its starting material rather than its replacement.

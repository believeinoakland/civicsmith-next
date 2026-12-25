# The substrate's contracts

This document is for approving the substrate's contracts as one set. The contracts are `packages/substrate/*/contract.ts`, with no implementation yet. The working notes behind them are in `contracts/` beside this file, the blind verification in `verify/`, and what other packages still owe the set in `contracts/FOLLOW-UPS.md`. Decisions: harvest map §6 items 270-278.

## 1. What the substrate is, and what approving it means

The substrate is the fourteen packages that hold what the record is about: one package per dimension, the entity axis every dimension hangs on, the norms' shared core with its four layers, and the one read that walks across all of them. Each owns its own tables and answers typed reads; none reads another's tables, and none imports a slice above it. What a document says reaches the substrate pushed down by the slice that reads it.

Approving the set means the fourteen contracts merge as they stand, and code is then written to them, level by level, as the kernel's was. From then on each contract is a promise to the packages that use it; a change reaches them as a contract notice.

## 2. How they fit

| Level | Package | What it holds |
|---|---|---|
| 0 | `entities` | The registry of subjects (bodies, offices, people, places, contracts, proceedings...), their aliases and identifiers, and how a document's references resolve to them, graded |
| 0 | `traverse` | The one read across every dimension: walks from a thing to its neighbours, each hop cited and graded, the weakest governing. Holds nothing |
| 1 | `ties` | Connections members assert, connections derived where two documents name one entity, shared identifiers, themes |
| 1 | `time` | Dates documents state, apart from the events they attest; timelines; declared flows and their missing and overdue stages; the local calendar and offices; due dates |
| 1 | `contracts` | One record per contract (franchise, grant, MOU, settlement, debt instrument...): kind, terms as versions and clauses, period. Value and debt service are read from money, never stored |
| 2 | `money` | Money facts, each one source's reading of one amount; never a total the machine asserts. Refuses to add across kinds; reconciles readings; checks and detectors, reaching members only as "Noticed" |
| 2 | `norms` | The shape all four norms share and their storage: in force on a date, whom a norm binds, measures |
| 3 | `organisations` | Bodies and offices as dated, cited lines; who held each post; the people the record is about, never a conclusion about a person; members' declared ties, with their narrow sight |
| 3 | `law`, `standards`, `policies` | Thin layers over the norms core: statutes, regulations and ordinances; codes and their editions; adopted policies and public commitments |
| 4 | `obligations` | The one obligation object: who owes what to whom, by when, under which authority, from a norm, a court's or agency's decision, practice, a dependency or a contract's clause |
| 4 | `judgments` | Court decisions and, by Bob's ruling (item 274), an agency's decisions in a proceeding; treatment by later decisions; standing |
| 5 | `analysis` | Calculations and workbooks, the tables they compute over, frozen sets and draws, the shipped patterns |

Where a lower package needs what a higher one knows (whether a money line is visible, what binds a person, how a table is bound), it declares a slot, and the higher package fills it at startup. There are 25 such slots; each has a named filler (`FOLLOW-UPS.md`, last table). This is the kernel's own pattern, and it is why the levels have no cycle.

## 3. The protections the contracts carry

- **A member's declared ties** are ordinary ties on their own handle, sourced to their declaration, and invisible outside their narrow sight in every read, the cross-dimension read included (item 198).
- **A confidential policy** (captured from a hidden project) is answered as absent, and counted nowhere, to anyone who cannot see that project: its overrides, the adoptions it makes and its versions included. An owner may release it to the team, with a reason, for good (jppjc8).
- **The machine never concludes.** Detectors, patterns and interest checks reach members only as "Noticed"; no stored number comes from a model; obligations are held only by a member's act.

## 4. Rulings of Bob's built in

- Debt instruments are contracts; their covenants are obligations under their clauses; the debt-service schedule is money facts read over the contract (item 277).
- An agency's decision in a proceeding is a judgment, with treatments only an agency decision can receive; an agency's general rules are law or standards; audits and inspector-general reports stay evidence, their duties obligations (item 274).
- A document's origin system: a member's declaration first, else a host the profiles measure as naming one origin (item 275).

## 5. How they were made and checked

Surveyed (`SURVEY.md`), written in three rounds by level, verified blind by three verifiers (70 findings: 25 defects, 33 gaps, 12 standards), fixed (5 rejected with reasons), then made to fit across levels. Every citation names a current canon entry. Typecheck and the suite pass (70 tasks); Biome is clean.

## 6. What is not in this set

`FOLLOW-UPS.md` lists 22 changes owed by the kernel, the foundations and the canon, each with the contract that relies on it and the limit stated until it is made. The weightiest: the record's cascade must learn that an event's date moved, so findings resting on it are flagged (until then, time names every finding it could not reach); a contracts citation source for Oakland's profile (until then, Oakland's contract texts cannot be cited); and the contract of `found/formats` for workbooks. None changes what a contract promises; each is made, with its tests, before the level that relies on it is ported.

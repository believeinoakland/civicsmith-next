# P4. The shape of the work that remains

18 December 2026. What kinds of work are left, in what proportions, what oracle each has, where the old year went wrong, and how much of it needs Bob. Sources: `docs/harvest/HARVEST-MAP.md` §1-§4, §6 (cited "map"); the 24 specs; the old repository read-only at `/home/user/civicsmith-copy` (cited "old:"). **Proven** = read or counted here, with the place; **inferred** = my estimate, marked.

## 1. The kinds of work, by lines and modules

Counted from map §4's 178 rows (my parse reproduces §3's totals exactly). Lines are old source lines drawn on.

| Kind | Modules | Old src lines | Where (wave: modules/lines) |
|---|---:|---:|---|
| A. Kernel contracts + walking skeleton (REDESIGN/RESHAPE in wave 1) | 21 | 76,292 (42.6K without the 33.7K word table) | 1: REDESIGN 16/59,885, RESHAPE 5/16,407 |
| B. REDESIGN outside the kernel | 2 | 6,482 | S2 `standards` → norms core + 4 thin kinds; 7 `affordances` |
| C. REBUILD (re-specify, old tests as oracle) | 9 | 32,608 | 2 acquisition, capture; 4 retrieval; 5 inquiry, citation, basis-versions; 6 publication, ratification, case-authoring |
| D. RESHAPE (port, boundary redrawn) | 60 | 156,800 | 1:16.4K 2:10.1K 3:13.5K 4:17.7K S1:10.4K 5:14.9K 6:25.8K 7:17.3K S2:12.5K U:10.7K I:3.0K dist:4.5K |
| E. LIFT (near-mechanical) | 32 | 60,625 | 0:9.5K 2:5.1K 3:32.1K (readers) S2:9.7K, rest small |
| F. DEFER, unexamined | 53 | 103,500 | assistant 16/30.6K, action 14/34.5K, M 6/11.8K, dist 6/10.7K, U 3/6.9K, C 4/4.7K, later 4/4.4K |
| G. New, no old module | - | 0 (est. 8-15K, inferred) | see below |
| DROP | 6 | 15,603 | test-support, queue producers etc. |

**DEFER, sampled (9 of 53).** Reading each `build/requirements/<m>.md` Purpose, its `uses` in `build/modules.json`, and its foreign-table reads (`measurements/cross-table-sql/RESULT.md`:382-442):
- `run-rules` (2,486; 3 uses; "pure; lifts", map) → **LIFT**. `installer` (3,277; already its own package) → **LIFT**.
- `docket` (1,661; 17 uses; 6 foreign tables, all publication/provenance), `tasks` (1,709; 4 foreign; its inbox grammar unread, HANDOFF "not checked"), `filings` (3,822; **28 uses**, the most of any sampled), `monitoring` (4,262; 24 uses; 7 foreign tables) → **RESHAPE**, the last two heavy.
- `actions` (3,574; 22 uses) → **RESHAPE with storage redesign**: where action records live once "a project is a focus" is spec 16's open item 6.
- `ai-runs` (3,812; 17 uses; the one foreign write) and `agent-model` (1,023; "Anthropic-shaped", map) → **REDESIGN**: §6 item 83 (one AI seam, `kernel/work`, receiving op decides) and provider neutrality change their roles, not just their boundaries.
- Inferred split of the 103.5K: about 20% LIFT, 55-60% RESHAPE, 20-25% REDESIGN. So the real REDESIGN share of the whole programme is larger than §3 shows: about 20-25K more, concentrated in the assistant and action.

**New work with no old module** (map §2, §6 items 44-45; specs' "Settled and open"): `substrate/contracts` (17g; terms, amendments, renewal, termination never designed); regulator and agency judgments (17e:432); the provider catalogue (designed in a plan folder, not built; one contract with file safety or two, open); `kernel/work` (nearest old thing `steps`); the per-package store handle that sees only own and exposed tables, and the check that enforces it; storage scopes (`SPLIT-DESIGN.md`, a proposal); words bound at the edge (inverting 137 importers); per-package test kits replacing `test-support`; the one end-to-end package. Size is my inference: 8-15K lines, but nearly all of it is design-first and sits on the critical path.

**Critical path.** 0 → **1 (kernel contracts: the bottleneck; nothing else can be ported against a contract that does not exist)** → 2 → 3 → 4 → S1 (proves the dimension contract) → 5 → 6, with 7 growing beside 1-6. After S1, S2 and U run in parallel; M once capture and the feed exist; C and I after 6; action after S2's norms and C's case check; dist last. **Hidden edges (proven):** read against the new wave order, the old `uses` lists hold **126 upward edges from 47 non-registry modules** (my script over `build/modules.json`). Examples: `retrieval` (4) uses `standards`, `people`, `duties` (S2); `inquiry` and `strength` (5) use S2 dimensions and `accepted-work` (I); `publication` (6) uses `reevaluation` (U); `monitoring` (M) imports `action-clocks`, `escalation`, `case-import` (old: `bio-plane/src/monitoring/index.mjs:65-68`), and `following` (M) uses `actions`, `action-plans`. The map caught this pattern once (`case-tensions`, item 82) but not for M. Each edge must be cut by registration or a published read when the contract is written, or it reorders the waves. That makes wave-1 contract design, and the dimension contract above all, the gate on parallelism.

## 2. The oracle each kind has

**Do the old tests run? Yes, mostly.** I ran five modules' suites under Node 22 (one minute, no install; it answers whether the "tests first" porting skill has an oracle at all): `civil-time` 70/70, `money` 122/122, `monitoring` 179/179, `promotion` 164/165, `publication` 183/186. All four failures are `ERR_MODULE_NOT_FOUND: miniflare`, not behaviour. The old tree's working copy stayed clean.

| Module (mode) | Test lines | How written (proven) | Survives a narrow-contract boundary (inferred) |
|---|---:|---|---|
| `civil-time` (LIFT) | 1,294 | Pure unit; imports only its own module, `jurisdictions` and `word()` (old: `test/m/civil-time/invariants.test.mjs:7`, `recurrence.test.mjs:6`) | ~100% as code; swap `word()` for codes |
| `money` (RESHAPE) | 2,191 | 19 of 20 files use a fixture that builds a real SQLite with 8 other modules (old: `test/m/money/fixture.mjs:8-16`); 15 files issue raw SQL (e.g. `g55-view.test.mjs:38` inserts into `settings`) | ~75%: scenarios and assertions survive, the 220-line fixture is rewritten against contract fakes |
| `promotion` (REDESIGN) | 5,248 | Mostly unit at the module's interface with doubles (`fixtures.mjs:6-8`); one file starts Miniflare (`write-path.test.mjs:8,31`); 1,006 asserts | ~50% as oracle of behaviour; less as code, since the contract is new |
| `publication` (REBUILD) | 6,317 | 35 of 36 files use a `world` over 19 modules with a hand-made workerd SQL emulation (`fixture.mjs:61-75,115`); 33 files query SQL incl. provenance's `register`; **17 of 36 files are named by tranche** (`t28`…`t51`, 2,207 lines) | ~30% as code; the scenarios are a usable oracle once re-sorted by behaviour |
| `monitoring` (DEFER→RESHAPE) | 5,812 | 21 of 22 files on a fixture over 16 modules including `actions` (`fixture.mjs:18-26`); asserts read `bundle_projection` (retrieval's) and `bundles` | ~40%; the fixture drags in a later wave |

**Across the whole old test tree (proven, by file name and content):** 581K lines in 3,077 `*.test.mjs`; **147K (25%) sit in files named by tranche or finding id** (`t45`, `g54`, `d606`, `k…`), i.e. organised by when a fault was found, not by behaviour; 68K (12%) start Miniflare or a child process; about 58 files read the process's own files (`build/modules.json`, requirements) to check themselves; the composition modules hold 42.8K test lines for 7.2K source (map §1). Inferred: perhaps 40-50% of the 640K is worth carrying as an oracle, and much less as code.

**The oracle's known gap (proven):** the fixtures emulate the platform by hand, and the live walk found what they missed: `retrieval`'s 100-variable bound broke Find live while every suite was green (K5263); Bob ruled that each defect must also explain "why they weren't caught in the fixtures" (K4426). So per-package tests need one thin check against the real runtime's shape at the seams (D1/SQLite limits, workerd), or green will keep meaning less than it says.

By kind: **LIFT** has a full oracle (the old tests, as they are). **RESHAPE** has the old scenarios but needs a new harness per package. **REBUILD** has old scenarios as partial oracle and the spec as the rest. **REDESIGN/kernel** has no oracle but the spec and Bob's rulings; its contracts must be checked by reading, and by the slices that use them. **New work** has only the spec, which for contracts is thin.

## 3. Where the old year went wrong, as `build/rulings.md` records it

5,409 rulings in 33 days (25 Sep to 27 Oct; 4.5 MB). Late October (15-27 Oct, 2,036 entries): **1,711 are the coordinator session's records ("BOB's"), 215 are Bob's own**; titles are dominated by merges (~1,100), job starts (~770), fix rounds and reds (~1,200), and session takeovers (~300, many "at 38-40% context", e.g. K3564, K3734). Characterised:
- **Process overhead, the largest.** K5319 (26 Oct), Bob: "SOMETHING IS WRONG!"; the session's own count for tranche T51: 101 coordinator sessions, 1,320 job sessions over 200 modules, 1,514 rulings, about 35B tokens; causes named: coordinator replaced about every 2 hours, slow manual hand-offs, "one job per requirement and jobs waiting on jobs", "rules accreted instead of tooled", "English-pinned tests". K5036: Bob calls the questions put to him "WAY too low level for me".
- **Model mistakes, frequent but secondary.** K5311: a coordinator "forgot" Bob's freeze of the night before (recorded but never carried into the file it read whole) and opened work Bob had ruled out. K4111, K4426: walks re-finding the same defects ("only fixing some of them so that the others reappear again and again").
- **Architecture, underneath both.** The defect loops trace to whole-product fixtures and platform emulation (K5263), and the one-job-per-module rule met 200 tightly coupled modules (K4271 changed it to one job per cause, touching many modules), which is map §1's four couplings showing up as process cost.

## 4. Bob's role

- Spec work so far: §6 items 1-86 in two days (16-17 Dec), nearly all "as recommended". Of 32 questions put to him in the verification, none was a module detail.
- Still open in the specs' "Settled and open" sections: **about 226 items** (my count of bullets under Open, Still open, Not settled and Questions headings, closed ones excluded), plus `OPEN-QUESTIONS.md` part 5's ~30 design gaps. Most are design calls or "deferred until forced"; in spec 02's 22, about five need Bob's judgment (what counts as a releasing verdict, release in a team of one, a safe view, a restricted tier, who sets a received grade).
- Inferred per wave, at roughly one item in five needing Bob: wave 1 6-8 (storage of project-focused records, atomicity across scopes, alarm shape, exposed kernel tables); 2 ~5; 3 ~3; 4 ~3; S1 ~3; 5 ~2; 6 ~4; 7 ~3; S2 ~8 (contracts' record, regulator judgments, members' labels for norms); U 1; M 2; assistant 2-3; action 3 (spec 16 Questions 3, 4); dist 2. **About 50 decisions in all, front-loaded in wave 1 and S2.** The old process asked about 200 a month and Bob objected to their level; the target is a handful per wave, each with a recommendation.

## 5. What each kind needs from a process

| Kind | Share of old src | Gate before code | Oracle | Bob | Parallelism |
|---|---|---|---|---|---|
| A. Kernel contracts, skeleton | 17% (+ new) | Contract file reviewed against spec and §6; upward edges for its users listed and cut on paper | None but spec; proven by the skeleton's one slice | Highest: 6-8 calls, front-loaded | Low: serial, one designer holding the whole kernel |
| B/C. REDESIGN, REBUILD | 9% (+ ~5% from DEFER) | Contract written against spec; old tests triaged into scenarios | Old scenarios (30-50%) + spec rules | 2-4 per wave | Moderate: one package each, after kernel |
| D. RESHAPE | 36% (+ ~13% from DEFER) | Contract + the package's foreign reads and upward edges resolved | Old tests with a new per-package harness (~40-75% carry) | Rare; design calls delegated | High, once the kernel and dimension contracts freeze |
| E. LIFT | 14% (+ ~5% from DEFER) | None beyond "no word import, no process comments" | Old tests as they are (~100%) | None | Very high; mechanical batches |
| G. New work | ~2-3% | Spec gap filled by design, put to Bob | Spec only (thin for contracts) | Several (S2) | Low |
| End-to-end, platform | - | - | One e2e package; a check against the real runtime at each seam | Accepts the walk | Serial, few |

## What this means for Civicsmith

1. Two thirds of the remaining lines (LIFT and RESHAPE, about 300K with the DEFER share) are porting with a real, runnable oracle: the old tests pass today. A tests-first porting discipline fits this bulk well.
2. The critical path is not porting but design: the kernel contracts and the dimension contract, with 126 old upward edges to cut, and ~8-15K of new work with only a spec as oracle. That part needs one designer with Bob, not parallel workers.
3. Do not port the old test tree whole: a quarter is organised by tranche, an eighth boots a runtime, and the fixtures hide platform limits. Port scenarios, sorted by behaviour, with a thin real-runtime check per seam.
4. Map correction needed: wave M (`monitoring`, `following`) depends on the action wave in the old code; resolve by inversion in its contract or reorder.
5. Bob's load is about 50 decisions, front-loaded in wave 1 and S2. Any process that generates more than a handful per wave repeats K5036 and K5319.
6. Parallelism only pays after wave 1 and S1 freeze their contracts; before that, extra sessions mostly create hand-offs, the old year's largest cost.

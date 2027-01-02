# Civicsmith harvest map

Written 16 December 2026 from `neobobkrause/civicsmith-copy` at commit `b356b42` (main, 4 December 2026). Revised the same day after Bob's review of the open calls, and again after Bob's first architecture notes. This is an analysis, not a decision: every mode, wave and target below is a proposal for Bob to accept, change or strike.

**Status, 17 December 2026:** revised on 17 December 2026 after Bob's rulings of that day (§6 items 48-78) and the corrected specs in `../specs/`. Every change, with where it is, what it said before, what it says now and the ruling or spec behind it, is listed in `MAP-CHANGES.md` beside this file, with the questions the rulings leave for Bob. These changes are proposals for Bob's review like the rest of the map. Figures 1, 2, 3, 4, 5, 7, 8, 9 and 11 were redrawn from that list the same day. The eleventh revision, the same day, applies Bob's rulings on the eight questions that revision raised (§6 items 79-86, "as recommended", checked in `MAP-QUESTIONS.md`); its changes are logged in the same file, and figures 7, 8 and 9 were redrawn for it.

**What changed in this revision**

- A **substrate tier** is added between content and understanding. It holds the bodies of knowledge an investigation traverses (time, money, law, organisations, ties and others). The earlier map deferred most of them; 19 modules move out of "later" into two new waves, S1 and S2.
- A **dimension contract** joins the kernel, so that every dimension has one shape.
- **File safety** moves into the capture wave, as part of the capture boundary.
- **Capture and acquisition** become two halves of one intake package, named in Bob's sense.
- The **assistant** stays after the spine in build order, but the kernel's op contract now carries the requirement that the interface and an assistant are two clients of the same ops.
- `standards` moves out of the Action layer into the substrate.
- A wrong note is corrected: `publication` is not in an import cycle.
- Eight diagrams are added.

**Third revision, 17 December, after Bob's notes on standards and policies**

- **Standards** and **policies** are dimensions of their own, beside laws and judgments. The old `standards` module covers all four under one word, so it now splits four ways and its mode changes from RESHAPE to REDESIGN.
- The eight figures are redrawn as SVG files in `figures/`, with one colour per tier throughout. `figures/build_figures.py` regenerates them.

**Fourth revision, 17 December, after Bob's notes on tables and on the assistant**

- **Tables and interface width.** A package's tables are implementation detail by default. Exposing one widens the interface and must be justified and declared in the contract.
- **The assistant is a package with four jobs**, not only a second client: a provider-neutral interface, a provider catalogue, the move between a member's own AI account and a project's or the team's, and the routing of work to a member or an AI.
- A proposed eleventh kernel package, `kernel/work`, holds the routing contract so that lower packages never import the assistant. Figure 9 is added.

**Fifth revision, 17 December: five open calls investigated in the old code and documents**

- **Cross-table SQL is measured**, not estimated. The headline holds, and nearly all of it is read-only and concentrated on a few kernel tables. Report and scripts are in `measurements/cross-table-sql/`.
- **Storage and scale: the design exists.** Bob's October rulings set three service levels and a record split across objects. It was in `build/`, which the handoff had classed as history.
- **File safety: the old code captures first and scans afterwards.** Figure 6 is redrawn to a receipt-first shape with a gate before use.
- **Laws, standards, policies, judgments: the canon already rules them separate dimensions**, and about four fifths of the `standards` module is one shared core. The packaging proposal changes accordingly.
- **The assistant: only account transition is built.** Provider neutrality and the catalogue are designed in a plan folder; routing between a member and an AI does not exist.

**Sixth revision, 17 December: Bob's decisions on the fifth, and a storage assessment**

- Decided: the receipt-first capture gate; work routing in the kernel; Anthropic as one provider among several; a shared core with thin layers for laws, standards, policies and judgments; tables exposed where the full set of tradeoffs justifies it.
- File safety tools, like AI providers, are chosen by each team from a catalogue.
- The October storage design is an input, not a constraint: storage is re-derived as the architecture changes. `STORAGE-ASSESSMENT.md` beside this file assesses SQLite, Iceberg and Parquet for service levels 2 and 3.

**Seventh revision, 17 December: understanding, the beta, and more decisions**

- **Understanding is defined** in Bob's words: the combined substrate of data, reasoning and experience on which members, with an optional AI, make judgments. A new wave U brings hypotheses, contradictions, re-evaluation and intent out of "later".
- **Every dimension is in before the beta.** S2 and U are now "before the beta", not "after the spine". Figure 7 is redrawn.
- **Corpus export joins the first spine**, in wave 6.
- "Norm" is the word for anything conduct is measured against.
- Storage: the SQLite starting position is accepted; background search and dependence on a Cloudflare product at levels 2 and 3 are both accepted.

**Eighth revision, 17 December: the principles read, and the split designed**

- **`PRINCIPLES.md`** states the founding principles and the ruled relationship between the machine and the member, from the canon and Bob's rulings. Bob pointed out that the map had been drawn without them. Three of the map's proposals contradicted them and are corrected: work routing, the assistant as a caller, and the description of who judges. Figures 5 and 9 are redrawn.
- **`SPLIT-DESIGN.md`** is the design pass Bob asked for. Its main finding is that the record should be split by kind of data, into five scopes, and not per project as the October design had it. The five scopes are that document's proposal; Bob has not ruled on them.

**Ninth revision, 17 December: Bob's answers on the gate, the global record, the beta and measurement**

- **The record is as global as it can be**, from documents through to understanding. A project is a focus on it, and what is strictly per project stays small.
- **Evidence and reasoning are a gate** on what goes into a work product. Design Requirement 12 may need to evolve to say so.
- **The assistant and action are in the beta.** Figure 7 is redrawn.
- **Commits in the owning scope** are favoured for the write path.
- **Measurement is disciplined:** justified, surgically scaled, and done only when the result is a unique and valued input to a material decision. The measurements proposed earlier are re-examined against that.
- **A published case stands by itself,** on its evidence and reasoning; cases are imported read-only and each finding is confirmed by recreating it; a confidential source is graded as one. All three match the canon. The declared lens is shown in a published case as a disclosure that nothing rests on, as the canon has it.
- **Confidential projects and sources stand.** The record is global by default; confidentiality until publication is a project's or a source-holder's choice.
- **The beta's scope is settled:** every dimension, understanding, the assistant, action, case import and distribution. A new wave I holds case import.
- **Design Requirement 12's new wording is approved** (`PRINCIPLES.md` section 5).
- **The open list is empty.** What remains is design work that arises as the contracts are written.
- **"Dimension" replaces "substrate construct"** throughout these documents and figures, at Bob's word. The kernel package is `kernel/dimension`. Earlier revision notes above have been reworded to match. "Construct" now means only the canon's 17 major parts of the system.

**Tenth revision, 17 December: brought to Bob's rulings and the corrected specs** (details in `MAP-CHANGES.md`)

- **The beta holds what its features need.** None of the map's "later" placements was Bob's. Seventeen modules the specs show the beta depends on move out of "later": monitoring, following, the link sweep, the legislative-records reader and the task inbox, with the doorbell and calibration, into a new wave M; the case's account, the docket, the held case check and source disclosure into a new wave C; steps, the investigation module (with the intake interview) and the investigation screens into U; local facts into S1, with time; the wizards into distribution. The stewards' service stayed after the beta pending Bob's ruling on it. About 406K old source lines were then drawn on before the beta, and about 14K after. (Both superseded by the eleventh revision.)
- **The dimensions match Bob's list:** time and events, organisations and people, ties, money, obligations, contracts, analysis, and the four norms. A contracts package is added (item 59) and analysis confirmed (item 58). Obligations are proposed as a package of their own, out of `substrate/law`.
- **The assistant's routing** now routes any work that produces a proposal, including the beta's parts that are not looking (spec 11 rules 6, 6a); authored acts are never routed. Whether asking, drafting and transcribing passed through `kernel/work` was left open (settled by the eleventh revision).
- **Words:** "team" throughout (item 60); the last uses of "construct" in the dimension sense are replaced (item 40).
- **Proposals labelled:** where sections 2 to 4 stated as decided what is the map's or `SPLIT-DESIGN.md`'s proposal, it now says so.

**Eleventh revision, 17 December: Bob's rulings on the map revision's questions** (§6 items 79-86; details in `MAP-CHANGES.md`)

- **Every module but four is in before the beta.** The stewards' service joins distribution (item 79). Case tensions, the publishing part of case inputs, project stage, document cleaning, image covering and source disclosure join wave 6, browsing joins wave 4, and review copies join C (item 82). Those moved into the first spine change from DEFER to RESHAPE, provisional, or stay LIFT. Provenance routes, the publish schedule, network notices and translations stay after the beta, but network notices' weekly seal is carried into C. About 416K old source lines are now drawn on before the beta, and about 4K after.
- **Obligations are a package of their own** in S2; organisations reach them through a registered read, and a contract's clause is a fifth source kind (item 80).
- **Contracts and norms:** a contract's commitment to a standard binds its parties under the contract, not as a norm (item 84); the contracts record is designed with its contract, on a shape shared with the norms that lives below both (item 85).
- **AI calls:** every AI call passes the assistant's one seam; its reads go through its caller class's ops; `kernel/work` routes only work a package asks for; the receiving op decides what enters the record (item 83).
- **The wave names M and C are kept** (item 86).

## 1. What the measurements say

The old tree is not a tangle. Its layering is real, and that is why a harvest is possible at all. What stops it scaling is four kinds of coupling the folder structure does not show.

| Measurement | Result |
|---|---|
| Modules registered in `build/modules.json` | 178, in 11 layers |
| Source lines owned by those modules | 435,503 (about 34K of them a generated word table) |
| Test lines owned by those modules | 639,663 |
| Imports that reach a higher layer | 0 |
| Import cycles between modules, and source imports of a later module in the order | 0 |
| Test files that statically import a later module | 3 of 3,605 |
| Test files that start a Worker runtime (Miniflare) | 154, in 34 modules |
| Test files that spawn a child process | 102, in 40 modules |
| Test lines owned by the last composition modules | `control-plane` 22,760 for 3,006 of source; `store-assembly` 11,793 for 3,780; `plane` 8,225 for 371 |
| Runtime packages from npm | none; Node and Cloudflare built-ins only |
| Tables in the one SQLite database | 619, owned by 87 modules (measured; 5 more in `stewards`' own database) |
| Modules that issue SQL against a table another module owns | 76 of the 103 that issue any table SQL (measured) |
| Module-and-foreign-table pairs | 351 read, 1 write (measured) |
| Tables read from outside their owner | 59, owned by 27 modules; the other 560 are touched only by their owner |
| Most-read foreign tables | `bundles` (record-core) by 66 modules; `register` (provenance) by 35; `content` by 21; `captured_locators` (provenance) by 19; `files` (record-core) by 18 |
| Modules below the interface that import the interface's word list | 137 of 141 |
| Modules imported by the test world (`store-assembly`) | 117 |
| Median exports from a module's `index.mjs` | 23 (widest: `case-grammar`, 210) |
| Median code a module transitively imports | about 116K lines, leaving the word list out |

The cross-table figures were first an estimate from keyword matching. They are now measured by parsing every source file, extracting SQL, and reading table names only in table positions (`measurements/cross-table-sql/RESULT.md`). A check of 25 reported pairs against the code found 25 real. The measurement undercounts in one known way: 41 statements take their table name from a run-time registry, chiefly `record-core`'s purge engine and `corpus-export`'s pager, which reach every table declared to them.

What the measurement adds to the estimate:

- **It is almost all reading.** One foreign write exists, a one-time migration in `ai-runs`. The one write path is intact in the old code.
- **It is concentrated.** Five tables owned by `record-core`, `provenance` and `content` account for most of it. These are the kernel's own records, and they are the first candidates for either read functions or declared exposures.
- **Some modules are already clean.** `duties` reads no foreign table, and `explore` issues no SQL at all: it works entirely through the owners registered with it.
- **The declared dependencies are incomplete.** 30 of the 243 module-to-owner edges are not in the accessing module's `uses` list.
- **`record-core` already has the registration pattern.** Modules declare their tables to its purge engine (88 call sites) so it can remove rows without importing them.

The four couplings:

1. **The shared database.** Every module is handed the same SQLite handle. "Each module owns its tables" is a convention, and 76 modules break it, almost always by reading. A module cannot be understood, tested or changed without knowing the tables of the modules it reads. The storage engine is also unabstracted: about 1,675 direct `sql.exec` calls in 168 source files.
2. **The word list at the bottom.** Refusals are localised where they are raised, so pure libraries such as the PDF reader import the interface's 34K-line word table. This one edge puts the interface underneath everything.
3. **Central registries at the top.** The op table, the capability table, the act pre-flight, the feed producers, the answer envelope and the test world each import most of the product in order to enumerate it. Adding one capability means editing six central modules.
4. **Tests that reach the whole product.** The source order is clean, so the circularity Bob describes is in the tests: early modules prove themselves by starting the built plane or a child process, which no import shows, and the composition modules at the end of the order hold tens of thousands of lines of tests for modules before them.

All four have the same cure: the dependency points the other way. A package declares what it offers and registers it; nothing central imports it.

**Figure 1. The four couplings today, and how each is turned round.** The numbers match the list above. The target panel is the map's proposal (words bound at the edge and central lists built from registrations are not ruled; tables private by default is Bob's, §6 item 5).

![Two panels. Today: module tests boot the whole product, central registries import most of it, 76 modules query tables they do not own, and 137 of 141 import the interface word list. Target: a package is tested alone, reaches only its own tables through the store contract, registers with the kernel, and has words bound to its codes at the edge.](figures/fig-1-couplings.svg)

## 2. The target shape

**The objective** (Bob, 17 December): a cleaner, pared-down, more modular architecture, built around tiers with narrow interfaces and with proper isolation of, and shared access to, tables. Every proposal below is to be judged against that, and against the full set of architectural and operational tradeoffs, not against a rule applied for its own sake.

The first version of this section was my own reading, formed before hearing Bob's. This version reconciles it with Bob's first architecture notes of 16 December. More notes are to come.

### The chain the product is built on

Bob's statement of what rests on what:

> Actions are based on cases. Cases are based on investigations. Investigations are based on understanding. Understanding comes from meaning. Meaning comes from content. Content comes from documents.

The dimensions are the primary source substrate of meaning, and understanding comes from traversing them. By Bob's decisions (§6 items 15, 40, 41, 58, 59) they are: time and events; organisations and people; ties; money; obligations; contracts; analysis; and the four norms, laws and regulations, standards, policies and judgments. Entities are the axis every dimension hangs its records on, not a dimension of their own.

**Figure 2. Bob's chain, and the dimensions meaning is held in.** The small print under each step names the packages that carry it.

![A chain of seven steps: documents, content, meaning, understanding, investigations, cases, actions. Meaning is held in eleven dimensions: time and events, organisations and people, ties, money, obligations, contracts, analysis, and the four norms (laws and regulations, standards, policies, judgments), all hung on the entity axis. Obligations are drawn as the thread joining the others. Understanding, which is data, reasoning and experience brought together, comes from traversing them.](figures/fig-2-chain.svg)

| Step in the chain | Packages in this map | Waves |
|---|---|---|
| Documents | `intake/capture` (transfer, file safety, provenance receipts) | 2 |
| Content | `intake/acquisition` (the reading ladder), `slice/content` | 3 |
| Meaning | the dimensions | 4, S1, S2 |
| Understanding | the dimensions, `substrate/traverse`, `slice/find`, `slice/understanding` | 4, S1, S2, U |
| Investigations | `slice/inquiry`; steps, and the investigation's working material with the intake interview, in `slice/inquiry` and `slice/understanding` | 5, U |
| Cases | `slice/publication`, `slice/bias`, `slice/public-read`, `tool/case-checker`; the case's account, the docket, the held case check and review copies; `slice/import` | 6, C, I |
| Actions | `slice/action` | action |

**What "understanding" means** (Bob, 17 December). Judgment is what comes of bringing perspective, evidence, reasoning, prior knowledge and experience together to reach a sound decision. Experienced people such as journalists, activists and lawyers provide it. Civicsmith does not make the judgment, and neither does an AI: by Bob's ruling the machine may do the looking and the member does the concluding (`PRINCIPLES.md` section 3). Civicsmith, with an optional AI in a supporting role, assembles what a judgment is made from and creates the occasion for a member to make it. "Understanding" is Bob's word for that assembled substrate: data, reasoning, and experience in the form of hunches, leads, contradictions and the like.

**Four parties, not two** (Bob, 17 December). The relationship is not only between the AI and the person. Evidence and reasoning are the third and fourth parties. People tend to insert and over-weight their own bias and narrative. Civicsmith lets a hunch or a bias into an investigation, because an unproven one sometimes turns out to be true, but it grades something as true only when the evidence supports it through solid reasoning. So the member is fenced too: a member concludes and stands behind a conclusion, and the record, not the member, computes what grade it carries. `PRINCIPLES.md` section 3.0 sets this out. That the record computes every grade, and that no op sets one, is the map's reading of Bob's words (§6 items 20, 32, 36), a proposal (`../specs/OPEN-QUESTIONS.md` part 4).

So understanding is not one more tier of data above meaning. It is three things brought together for a person who is about to judge:

| Part | What it is | Where it lives in this map |
|---|---|---|
| Data | what the record holds about the world, cited and graded | the dimensions, content |
| Reasoning | what follows from the data without anyone deciding: paths between things, the weakest link, what was in force, what changed, where the record disagrees with itself | `substrate/traverse`, `slice/find`, strength in `slice/inquiry`, `contradiction`, `reevaluation` |
| Experience | what people bring and the record keeps so it is not lost: hunches, leads, looks that found nothing, the declared lens | `hypotheses`, the leads and absences in `observation-log`, `slice/bias`, `intent`'s discovery loop |

The earlier map mapped understanding to traversal and find and left the old tree's layer of that name deferred. That was too narrow. `hypotheses`, `contradiction`, `reevaluation` and `intent` now form wave U, a `slice/understanding`, due before the beta. Since the tenth revision U also carries the investigation's working parts, which the beta needs (spec 08a): `steps`, `investigation` (milestones, status reports and the intake interview, which Bob's answer of 27 October 2026 puts in the beta) and the investigation screens. Their modes are provisional: I have read their stated purposes, not their code.

Two consequences for the architecture:

- **A judgment is never routed.** Work that produces a proposal can be done by a member or by the assistant: the looking that prepares a judgment (finding, pursuing, extracting, checking), which a package asks for through `kernel/work` (figure 9), and, in the beta, the assistant's other parts (asking, drafting, reading unclear pages, checks and plans, the intake interview, the case's account and the answer to "what does this charge or rule mean"; spec 11 rules 6, 6a). Every AI call passes the assistant's one seam, and the op that receives a result decides whether it enters the record (§6 item 83). The judgment itself is a member's authored act, always.
- **The system proposes and never concludes.** Everything in the reasoning row is derived and labelled as derived; nothing in it is a finding until someone judges it. This is the canon's rule that the machine may find, pursue, extract and check, and never concludes.

One point to confirm: the old `inquiry` module, with `steps` and `investigation` beside it, stands for Bob's "investigations".

### The tiers

**Figure 3. The five tiers and their packages.** A package may import from any tier below its own, never from one above. The colours here mark the same tiers in every later figure.

![Five stacked tiers, imports pointing down only: edges, slices, substrate, kernel, foundations, each with its packages.](figures/fig-3-tiers.svg)

**Foundations.** Pure packages that take bytes or values and return results. No storage, no clock, no words. Formats, recognisers, civil time, calculation, signatures, jurisdiction profiles, and the fleet workers. That the whole tier is pure is the map's proposal: spec 15 notes that the old file scanner keeps signatures in the team's file store and holds the tool catalogue, and the assistant's worker holds state for a run, so where the fleet sits is open. These are not Bob's dimensions: a dimension has tables, sources and record types of its own; a foundation has none.

**Kernel.** Several small packages, not one:

| Package | Owns | Drawn from |
|---|---|---|
| `kernel/grammar` | ids, canonical JSON, front matter, the one hash | `record-grammar` |
| `kernel/store` | the database handle, migrations, transactions, id allocation, leases, history, purge; gives each package a handle that sees only its own tables, plus read access to tables another package has declared as exposed | `record-core` |
| `kernel/record` | the bundle, the one write path, the check gate with a registration seam, and a change feed | `promotion` |
| `kernel/authority` | members, capabilities, the fence, projects | `member-roster`, `membership`, `project-roster` |
| `kernel/credentials` | sessions, passwords, signer keys | `credentials` |
| `kernel/provenance` | the register and receipts | `provenance` |
| `kernel/ops` | how a package declares an act: which classes of caller may call it, its grade, its answer shape, its refusal codes; admission and dispatch | `op-declarations`, `op-capabilities`, `op-grades`, `admission`, `answer-envelope`, `store-door`, `store-request`, `control-plane` |
| `kernel/dimension` | what a dimension declares: its record and relationship kinds, how its records cite and grade, what it publishes for traversal and for find | `connection-grammar` |
| `kernel/work` | how a package asks for work it needs done, which a member or the assistant may do and which returns a proposal, without importing the assistant: looking (find, pursue, extract, check) above all. It routes only work a package asks for (§6 item 83); a member asking the assistant, or having it draft or transcribe, from the interface does not pass through it. An assistant's result is a proposal, and the op that receives it decides whether it enters the record; authored acts are never routed. Routing in the kernel is Bob's (§6 item 9); the package's name and shape are the map's proposal | new; the old tree has no router (`steps` records who did a step but does not choose) |
| `kernel/scheduler` | the clock for periodic work. The map proposes one alarm with consumers registering; `SPLIT-DESIGN.md` proposes one alarm per object with the head holding what is due; and how registration meets the old fixed, weighted order is open (spec 14; `../specs/OPEN-QUESTIONS.md` part 5) | `scheduler` |
| `kernel/instance` | which team, which profiles | `instance-setup` |

**Substrate.** One package per dimension. Each owns its tables and its document kinds, derives its records from content with a citation and a grade, and publishes typed reads as functions. Its tables are private unless it declares one exposed. `substrate/traverse` is the one read across all of them.

| Bob's dimension | Package | Old modules | Wave |
|---|---|---|---|
| (the axis every dimension hangs on) | `substrate/entities` | `entities` | 4 |
| Ties | `substrate/ties` | `connections`, `id-spaces`; people's ties are held in `lines` today | 4, S2 |
| Time and events | `substrate/time` | `events`, `progressions`, `local-facts`; engine in `civil-time` | S1 |
| Money | `substrate/money` | `money`, `money-checks`, `budget-doctypes` | S1 |
| Organisations and people: structures, roles, responsibilities, participants | `substrate/organisations` | `lines`, `people`, `roster-reader` | S2 |
| Obligations (Bob, §6 item 80) | `substrate/obligations` | `duties` | S2 |
| Contracts (Bob, §6 item 59) | `substrate/contracts` | none: new work (spec 17g); the contract entity kind is in `entities` today | S2 |
| (the shape all four norms share) | `substrate/norms` | about four fifths of `standards` | S2 |
| Laws and regulations | `substrate/law` | `standards` (its statute, regulation and ordinance kinds), `law-relations`; profiles in `jurisdictions` | S2 |
| Standards | `substrate/standards` | `standards` (its `standard` kind: editions, adoption by a body, access), and the `incorporates` relation in `law-relations` | S2 |
| Policies | `substrate/policies` | `standards` (its "adopted policy" and "public commitment" kinds) | S2 |
| Court, regulator and agency judgments | `substrate/judgments` | `standards` (its "court decision or order" kind), `court-citations`, `court-doctypes`, and the treatment links in `law-relations` | S2 |
| Analysis (Bob, §6 item 58) | `substrate/analysis` | `calculations`, `workbooks`, `calc-grammar`, `sheet-worker` | S2 |

**Obligations: where they live** (Bob, §6 item 80). The earlier map put `duties` under `substrate/law`. That was the map's placement, never a ruling. The canon holds the obligation as the thread that joins every dimension: "What joins the constructs is the obligation: who owes what, to whom, by when, under which authority" (Capability Ladders §3). It is held once, and every other dimension attaches to it: organisations supply who owes, people who held the office and acted, events what happened, money what was committed and paid, norms the authority, time the due date, and now contracts what a contractor agreed (spec 17g rules 49 to 53). Its sources include a court's order, measured practice and a dependency as well as a law (17d rule 23), so it may rest on any of the four norms or on none. Under law it would make a duty under a contract, a policy or a court order read as a legal duty, which is the confusion Bob's split of the norms, and his ruling that a contract is not a norm, exist to prevent.

So obligations are a dimension package of their own, `substrate/obligations`, in S2, drawn from `duties` (item 80). It reads the norms core for an obligation's authority, organisations for its obligor and obligee, time for its due date and money for what is owed, each through what those packages publish, and none of them reads its tables. It is built after the norms core. In the old code `people` imports `duties` while `duties` reads `lines`, so carried over as they are, organisations and obligations would import each other. The ruling breaks the cycle: obligations depends on organisations, and organisations ask obligations through a registered read, never an import. A contract's clause is a fifth source kind for an obligation, beside the four of spec 17d rule 23 (item 80). An obligation under a contract cites the contract (17g rule 51) through the contract's entity, which exists from wave 4, so obligations and contracts can be built side by side, once a clause's identity is fixed (item 85). In the old code `duties` reads no foreign table (section 1), so it is the easiest of the substrate modules to stand alone.

**Contracts.** Bob ruled contracts a dimension of their own (§6 item 59), and spec 17g gathers what the canon says of them. The canon has no contracts module: a contract is held today as an entity of kind "contract", and every fact about it lives with another owner (17g rule 18). So `substrate/contracts` is new work, in S2, and the spec draws the line between what it holds and what stays where it is:

| What | Where it stays or goes |
|---|---|
| The contract itself: its identity, kind (franchise, grant, memorandum of understanding, settlement agreement, item 78), and what the canon has never designed (terms, value, period, amendments, renewal, termination) | `substrate/contracts`, new; its record is designed with the package's contract, after the norms core (§6 item 85) |
| The registered entity and its aliases | `substrate/entities`, as now |
| Whom it joins, and in what role ("contracts with" lines) | `substrate/organisations` |
| Award, signing and change-order events; the procurement progression and its amount-free junction checks | `substrate/time` |
| Committed against paid, attribution, amount checks, detectors | `substrate/money` |
| What a contractor owes, to whom, by when; a contract's deadline, and a standard a contract commits its parties to, each held as a commitment (items 77, 84) | `substrate/obligations`, citing the contract |
| A policy whose force comes from a contract | `substrate/policies`, citing it |
| Counts, totals and rankings of contracts, a combined measure with its formula (item 71) | `substrate/analysis` |
| Contract and PO numbers as shared identifiers | `found/id-spaces` |

A contract is not a norm (17g rule 15), so nothing in the norms core's `bindsAt` treats a breach of contract as unlawful. The shape contracts and norms share (instrument, version, portion) lives below both packages, not in the norms' storage, so a clause is shaped like a provision without being a norm (item 85). A consent decree is a judgment; the agreement it approves may also be held as a contract (item 78).

**Laws, standards, policies and judgments.** Bob's definitions (17 December):

- A **standard** is a code conduct is measured against: a building code, a fire code and the like.
- A **policy** is a stated principle an administration must follow. Policies are the promises, understandings, messages and other covenants that define an administration's relationships to others, beyond the regulations and judgments it is legally bound to.

The old tree has one module for all of this, `standards`, and uses "standard" for anything a government act is measured against: statute, regulation, ordinance, court decision, adopted policy, public commitment. That is a wider sense than Bob's, and it hides the distinction that matters most to a case. My reading of what separates the four is where the binding force comes from:

| Dimension | Binds because | A departure from it is |
|---|---|---|
| Laws and regulations | a legislature or rule-making body enacted it | unlawful |
| Judgments | a court, regulator or agency ordered or decided it | a breach of an order, or contrary to precedent |
| Standards | a law adopts or incorporates the code, or the administration itself adopts it (a contract's commitment to a code binds its parties under the contract, not as a norm: §6 item 84) | a failure to meet the code, unlawful only where a law adopted it |
| Policies | the administration gave its word | a broken promise, not an unlawful act |

This table is my reading, a proposal, and supersedes nothing, except where Bob has since ruled. Two points in it have moved since. A contract that commits a body to a standard binds the parties as a commitment under the contract, like a contract's deadline (item 77): a failure is a breach of the contract, never presented as unlawful unless a law adopted the standard. A contract's signing is not an adopting act for a norm (spec 17e rule 98a), and the standard's "whom it binds" read (17e rule 66) lists commitments made under contracts (§6 item 84). And a body's own measurable target, which the canon held as a standard, is a policy by Bob's ruling (§6 item 76): "standard" is kept for codes set by others.

**What the old code and canon hold** (read 17 December; evidence in section 7's sources):

- **The canon already rules this.** The Capability Ladders hold policies and standards as dimensions apart from law and courts (its section 6C), kept in one `standards` module for convenience. Bob's four dimensions match the canon; the code never split them.
- **Technical standards are built.** There is a seventh kind, `standard`, with designation and edition, adoption by a body (by reference, voluntary, by accreditation) and an `incorporates` relation from a law to a code. The canon's examples include building and fire codes.
- **Binding is computed, never stored.** `bindsAt` answers, for a body on a date, `binds`, `benchmark` or `undetermined`, by following adoptions, incorporations and impositions. `conformance` already refuses to call a departure from a non-binding standard a violation; it reads "below the benchmark".
- **A policy binds the body that issued it.** So my table's last row needs care: a body departing from its own policy can be found noncompliant with that policy, which is still not the same as acting unlawfully.
- **Regulator and agency judgments are not held.** Only court decisions are, with their links and treatments in `law-relations`. Regulators appear as forums of proceedings, never as the source of a judgment. This is new work.
- **Most of the module is one shared shape.** By an estimate from function ranges, 80 to 85% of `standards` is common to every kind: identity, citation, issuer, period, what was in force on a date, per-provision force, proposals and adoption, `bindsAt`. Its 27 consumers almost always ask "read, in force, binds" without regard to kind.

**The packaging** (agreed by Bob, 17 December: a shared core with thin layers over it). I had first described the core as a small pure library. The evidence is that the shared part is about four fifths of today's module and owns tables, so it is a package, and paring it down is part of the redesign:

- One package, `substrate/norms`, owns the shared shape and its storage, and answers the kind-blind questions the 27 consumers ask.
- Four thin packages, `law`, `standards`, `policies` and `judgments`, each register their kinds with it and own what is particular to them: amendment and codification for law; editions, adoption and access for standards; mandatory and discretionary force, sight and release for policies; links, treatments and standing for judgments, plus the new regulator and agency work.
- To a member and in a case these are four dimensions. To the code that measures conduct they are one interface.

The cross-dimension links (`incorporates`, a court's `requires`, a policy that `implements` a law) and `bindsAt`, which walks all of them, are the reason the core must be shared.

**The seed of this tier.** The old tree already holds it. `connection-grammar` is a registry where each owner of a relationship kind registers, and `explore` is "the one read across every owner of a relationship", each hop cited and graded, the weakest hop governing. That is Bob's traversal, built once. The dimension contract widens that registration from relationship kinds to everything a dimension declares. The dimension contract and its registration are the map's proposal: the canon holds a closed vocabulary of relationship kinds, and whether dimensions register their own kinds instead is open design (`../specs/OPEN-QUESTIONS.md` part 5).

**Figure 4. The dimension contract: four things every dimension does.** The contract is the map's proposal; that nothing in the kernel or traverse changes to admit a dimension depends on the open question of a closed relationship vocabulary.

![One dimension cites content, registers its kinds with kernel/dimension, writes through kernel/record, and publishes typed reads to traverse and find, which inquiry uses.](figures/fig-4-dimension-contract.svg)

**Slices.** Each is one capability end to end: its tables, its rules, its ops, its feed items and its screens. A slice imports kernel contracts, foundations and what the substrate publishes, and other slices only through what they publish.

**Edges.** Words (bound to codes here, by the map's proposal), the interface shell, the composition root, distribution. The assistant is a slice: it owns tables, ops and rules of its own, and the interface presents it. They import slices; nothing imports them.

### Tables and the width of an interface

Bob's rule (17 December, clarified the same day): the aim is narrow package interfaces. The tables a package uses are implementation detail by default. Exposing one outside the package is allowed, but it widens the interface, so each exposure must be justified. An earlier draft of this section read the rule as an absolute ban; that was my overstatement.

What the rule asks of the architecture is that an exposed table is a decision, never an accident:

- **Private by default.** `kernel/store` gives each package a handle that sees only its own tables.
- **Exposure is declared in the contract.** The owning package names the table, the columns it promises to keep stable, and the reason. From then on those columns are interface: changing them is a contract change, reviewed like any other.
- **Access follows the declaration.** The store grants another package read access only to what an owner has declared, and a build check fails SQL against anything undeclared. The 340 module-and-table pairs in the old tree are the same thing done without a declaration.
- **Read-only unless argued otherwise.** I would let an exposed table be read by others and written only by its owner, so the one write path and its checks still hold. A case for shared writing would need its own justification.

The justification is ordinary engineering judgement (Bob, 17 December), weighed on the usual grounds:

| Ground | The question it asks |
|---|---|
| Interface fragility | How likely are these columns to change, and how many packages break when they do? |
| Minimum visible complexity | Does a reader of the contract now have to understand more than a function would have shown them? |
| Execution performance | Is there a measured cost that a function or a read model cannot remove? |
| Encapsulation | What rule of the owning package can a reader of the raw table now get wrong or bypass? |

The cases I would expect to pass are those where a function call per row cannot do the job: a join across many rows for find or traverse, or a bulk read for export. The usual alternatives remain, and each has its own cost: a read function (narrowest, slow for joins), or a consumer-owned read model fed by the change feed (no widening, but the data is held twice).

Bob's direction on these (17 December): decide each on the full complement of architectural and operational tradeoffs, not dogma; a table is exposed where that is justified.

The measurement gives the first cases to decide. `bundles`, `register`, `content`, `captured_locators` and `files` are each read directly by 18 to 66 modules. For each, the choice is a read function or a declared exposure, on the four grounds above. `corpus-export` reads eleven foreign tables through a generic pager; a bulk read for export is a case I would expect to pass.

Two things follow whichever way a case is decided:

- **Tests obey the same line.** A package's tests set up another package's state through its contract, never by writing its rows.
- **Exposed tables bind the storage engine.** A table another package queries must stay in an engine both can reach. That is a cost to weigh when storage at scale is designed, and a reason to keep the list of exposures short.

### The assistant package

Bob's description (17 December) gives the assistant package four jobs:

| Job | What it offers | In the old code (read 17 December) |
|---|---|---|
| A provider-neutral interface | The rest of the system asks for a model turn or a run and never names a provider. Every AI call, conversation included, passes the package's one seam, which applies the payer, the ordered list, disclosure, the estimate, the gate and metering (§6 item 83) | Partly built. Every model turn goes through one seam, `modelCall` and `converse` in `agent-model`, with three callers. The seam is Anthropic-shaped: the request is a Messages API body, and no provider field exists in any table |
| A provider catalogue | As spec 11 states it (Bob's words of 20, 21 and 27 October 2026, provisional): Civicsmith keeps the list, "standardized and controlled by CS", and adding an AI to it or bringing one back is Bob's decision; the first test gate decides which AIs are offered for each part of the assistant, not a member's work (item 50; spec 11 rule 48c); the team's administrator sets which listed AIs its members may use, a project may only narrow that, and a member chooses among those allowed and adds their own accounts, not entries; one adapter per provider, with plans, prices and models as data; a team's own unlisted endpoint reaches the assistant only through the test flow; the latest list is reachable whatever the release schedule. Ops in this package let the interface show and narrow it | Designed in drafts on the `lane/ai-design` branch, never adopted; not built. Bob's provisional answers of 20-27 October 2026 settle the catalogue's control (corrected 17 December 2026; was "add to the list ... boundary design not started") |
| Account transition | The move from a member's own AI account to one a project or the team provides, and which account pays for an act | Built, for Anthropic. `ai-accounts` picks the first account that is held and on, in the order project, member's own, team. There is no migrate act: the order does the moving |
| Routing | Through `kernel/work`: functions other packages use so that work they ask for, which returns a proposal, is presented to a member or handed to an AI, without the asking package knowing which; a member's authored act is never routed (§6 item 83) | Absent. The old model is the reverse: lower modules know. 92 source files import the test for a machine identity, and machine work arrives through separate proposal ops |

Three things from the reading that shape the new package:

- **A second provider touches a known list of places:** an adapter behind the one seam, a provider field on four account tables, a neutral request and usage shape, a model and price table per provider, and the member-facing wording (194 lines of the word table name Claude or Anthropic). `ai-use`, `ai-runs`, the harness and the account-choice rule look reusable as they stand.
- **There is a built precedent for the catalogue.** File safety already has a provider catalogue for outside tools, with an administrator's screen to choose and add one. The AI catalogue can take the same shape.
- **The nearest thing to routing is `steps`,** which records a step as done by a member or by the system through one op. It records who did the work; it does not choose. The canon states the principle "with and without the assistant" as paired ops, not as a router. So routing is new design. It does not remove the distinction those 92 files test for: that distinction is ruled and must stay visible in the record. It moves the enforcement into the kernel, so packages declare which ops look or propose and which are authored, and do not test identity themselves.

Anthropic is one provider of the multi-AI design (Bob, 17 December). The AI design lane's charter, which says it is excluded, is out of date on that point.

**Where the routing contract lives** (agreed by Bob, 17 December: in the kernel). The contract sits one tier lower than the assistant. If a substrate or kernel package called a function in the assistant package, it would import upward, and it would stop working in a team that has no assistant. So the contract is a kernel package, `kernel/work` (the package and its name are the map's proposal; the kernel placement is Bob's).

**What may be routed, corrected against the canon and Bob's rulings.** An earlier draft had a member's answer and an AI's answer return "the same way either time". That contradicted the ruled boundary: a machine's output is a proposal and a member's is an authored act, and they are different kinds of thing (`PRINCIPLES.md` sections 3 and 4). A later draft then said that only looking is routed. That was my derivation, not Bob's ruling: Bob's words route "work between a member and an AI" (§6 items 6, 9), and the beta's assistant includes parts that are not looking (spec 11 rule 6a, Bob, 27 October 2026). The contract is therefore:

- A package declares a kind of **work that produces a proposal** that it asks for: what is asked and the shape of what comes back. Looking is the main kind: finding, pursuing, extracting, checking. The beta's assistant also offers, as proposal-producing work: answering a member's question, drafting, reading an unclear page, working through checks and plans, conducting the intake interview, drafting a case's account, and answering "what does this charge or rule mean" (spec 11 rule 6a). Investigating, extracting and exploring by the assistant stay behind their test bars until an AI clears them (rules 6a, 48).
- **Three properties, each enforced once** (Bob, §6 item 83). Every AI call, conversation included, passes the assistant package's one seam, which applies the payer, the ordered list, disclosure, the estimate, the gate and metering. Every read the assistant makes goes through the ops its caller class may reach, which apply keep-away and the reading limits (spec 11 rules 20, 43). `kernel/work` routes only work a package asks for, which a member or the assistant may do and which returns a proposal; a member asking the assistant, or having it draft or transcribe, from the interface uses the assistant directly, through the same seam and the same ops. Whether anything enters the record is decided by the op that receives it, which holds what the assistant sends as a labelled proposal (spec 11 rule 12a; §6 item 53). Edge cases are settled when the `kernel/work` and assistant contracts are written.
- Routes register. The interface registers the member route and is always present. The assistant package registers its route when a team enables it.
- The assistant's route is open only when a member's act has started the run (these conditions are applied at the assistant's one seam, item 83), an account can pay, and the material is not kept from AI. The paying account is the project's, else the member's own, else the team's. A limit reached refuses, unless the account's owner has declared an ordered list of accounts; then the work moves along that list at a step boundary, item by item, and the member is asked only when the payer changes; a move to another account of the same owner goes ahead, is shown, and can be stopped. A use its owner switched off always refuses, and a member's own subscription never serves anyone else (spec 11 rules 40 to 42; Bob, 21 and 27 October 2026, provisional; corrected 17 December from "it never passes the work on").
- What the assistant returns is a **proposal**: labelled as the assistant's, graded only as the record can earn, held apart from the record. A draft is never a reason: no generated text stands as a member's justification (spec 11 rule 13), and which draft kinds count as justification is open.
- **A member's act decides.** The member takes the proposal as proposed, edits it, or writes their own, and the record keeps which.
- Never routed, on any route, because each is a member's authored act: a conclusion, an authored reason, a determination, adopting or accepting, an attestation, a signature, publication, and the capture itself.

So the asking package receives a member's authored act either way, which is what Bob asked for: it need not know who did the work. It can always tell a proposal from an act, which is what the canon requires.

**Figure 9. Work a package asks for, which ends in a proposal, may be done by a member or by the assistant; deciding is always a member's act.** Every AI call passes the assistant's one seam (§6 item 83).

![A package asks kernel/work for work that produces a proposal, looking above all (find, pursue, extract, check); kernel/work routes only work a package asks for, and a member asking the assistant, or having it draft or transcribe, uses it directly. One route is a member doing it through the interface. The other is the assistant doing it, in a run a member started, only if AI is enabled, an account can pay (or the work moves along its owner's ordered list, the member asked when the payer changes) and the material is not kept from AI; every AI call, conversation included, passes the assistant's one seam (payer, ordered list, disclosure, estimate, gate, metering), and its reads go through the ops its caller class may reach. Its result is a proposal, labelled as the assistant's and held apart from the record; the op that receives it decides whether it enters. Both routes lead to a member's act, which decides: the member takes the proposal as proposed, edits it, or writes their own. The record takes only the member's authored act. A conclusion, a reason, a determination, an adoption, an attestation, a signature, publication and a capture are never routed to the assistant.](figures/fig-9-work-routing.svg)

Figures 5 and 9 are the two halves of Bob's duality. Figure 5 is inbound: who may call which ops. Figure 9 is outbound: the system needing work done that ends in a proposal.

### Two clients, one set of ops

Bob's requirement: every capability is fully reachable through the interface without AI, and an enabled assistant, from any provider, is a click away throughout. The assistant is optional and central at once.

This is a constraint on `kernel/ops` from the first contract, not a feature added later. There is one set of ops and no private path: the canon has the assistant work "through the owners' services, cited and graded like a member, never by a separate path". But the assistant is not a second member. It is a named non-member with a credential class of its own, which "has no member behind it and therefore holds no capabilities" and sees no more than its principal member. An op declares which classes of caller may call it, and the assistant's class reaches only ops that look or propose. A team that never enables AI loses no capability, and a team that does gets no second architecture.

**Figure 5. One set of ops; the assistant is a narrower class of caller.** The scheduler runs periodic work; whether by one alarm (the map's proposal) or one alarm per object (`SPLIT-DESIGN.md`'s) is open.

![A member uses the interface and may ask the assistant. The interface, the assistant, a stranger and the scheduler each reach kernel/ops as a class of caller, the assistant's class being limited to looking and proposing; admission then dispatch lead to the same ops declared by slices and dimensions.](figures/fig-5-two-clients.svg)

The canon's rules become admission rules on the assistant's caller class, stated once in the kernel and enforced by refusal, because "a skill is instructions; a fence is code": it holds no op that accepts; it never attests or ratifies, and an attested act is delivered only by a person's own signed-in session; it requests a capture and never performs one; it never travels on a member's token. `PRINCIPLES.md` section 3 has the full set.

### The capture boundary

Bob's threat model: Civicsmith's work threatens finances, ambitions and standing, so attempts to discredit or sabotage the record, the members and the product are to be expected from the first beta member. File safety is therefore part of how a document enters, not a neighbouring feature.

Capture and acquisition are two halves of one intake package, named in Bob's sense. Capture is the evidentiary transfer of a document into the store. Acquisition is parsing what a captured document contains. The old code uses the names differently: its `capture` and `acquisition` are both the transfer side, and its parsing is `reading-pipeline` and `extraction`.

**What the old code does** (read 17 December):

- **It captures first and scans afterwards.** Bytes are hashed, stored and receipted at once. File safety listens for the receipt and queues a scan, which the scheduler runs later. A document is in the record before it is scanned.
- **A verdict gates only the opening of the original.** A threat found puts a hold on opening or downloading the bytes; a safe view (an image-only copy) stays available. Reading, search, promotion and publication are not gated. The requirement says a threat found "does not yet" take a file out of reading or search, so this was a known gap.
- **Evidence is never altered.** No scan deletes or changes captured bytes. The Intake Doctrine's stance is "discovery-then-action, not pre-screening": admission requires provenance, never relevance, and the only removal is a named member's expunging of material that may not lawfully be held.
- **Uploads are trusted less than fetches.** Only a file this instance fetched itself can be graded low. An upload, or a public submission a member pulls in, always opens in safe view first.
- **The scanner is ClamAV** in an isolated container with no internet access, plus the system's own structure check for macros, embedded files, external targets and encryption. Outside services are opt-in, and those that share samples are refused.

**The shape proposed.** An earlier draft of this section put the scan before the receipt and refused anything that failed. That is wrong for this product on two counts: a malicious file sent to a team is itself evidence and would never be kept, and a scanner outage would stop all intake. The old order is right about evidence and wrong about use. So:

- Capture keeps the old order: hash, store, receipt, at once and unconditionally.
- A gate is added after capture. Nothing is read, searched, cited or published until it has a scan verdict.
- A threat found, or no verdict, leaves the bytes held as evidence and out of use. The original opens only in safe view, as now.

This closes the gap the old requirements name without discarding evidence. Bob agreed this shape on 17 December: true file safety, without discarding evidence unless necessary. Its cost is latency between capture and first use. When there is no verdict, including when the scanner is down, the document stays held and the member is told why.

**File safety tools are chosen by the team.** As with AI providers, a team selects which file safety tools to use, according to the licences it already holds and what it can afford to add (Bob, 17 December). The old code has this already: a catalogue of outside scanners, rebuilders, sandboxes and reputation services, each opt-in with a stated data-handling declaration, an administrator's screen to choose and add one, and a refusal of any service that shares samples. ClamAV is the default that needs no licence.

That makes two provider catalogues with the same shape: AI providers and file safety tools. I would define the catalogue once, as a small kernel contract (an entry, its declaration of what data leaves the team, who may enable it, and the credentials it needs), and let the assistant and intake each register their kind of provider. Bob's answer (17 December): if appropriate. So it is decided when both catalogues are designed, on whether one contract really fits both without bending either.

**Figure 6. The intake package: kept as evidence at once, used only after a verdict.**

![A source feeds capture, which hashes and stores the bytes and writes a receipt to the provenance register at once. The receipt queues a file safety scan. Only a clear verdict releases the document across a gate to acquisition, where it is read into graded readings and comes into use as content, in search and in cases. A threat found, or no verdict, leaves the bytes held as evidence and out of use. No scan ever deletes anything.](figures/fig-6-intake.svg)

Two smaller findings. `file-safety` imports `capture` to serve original bytes, which inverts the layering and goes away when both are one package. And `doc-clean`, the metadata stripper, is not part of intake: its only caller makes a cleaned copy when a member's file travels out in a case.

### Storage and scale

**The split is now designed on paper in `SPLIT-DESIGN.md`.** Its finding: the bulk of the record (captures, text, the meaning layer) is team-wide, so the October cut "per project" would move the small data and leave the large. It proposes five scopes by kind of data (head, corpus, meaning, project, published), with no transaction spanning two. The scopes are its proposal, not a ruling; Bob has ruled the record global and a project a focus (§6 items 22, 29), and inclined to commits in the owning scope (item 25), but not the five scopes themselves. Wherever this map names a scope below, it is that proposal.

**The record is global; a project is a focus** (Bob, 17 December). The intention is to keep the record, from documents through to understanding, as global as possible. People draw on all of their past experience to act in the moment, and a team's record should serve it the same way. What is strictly per project should be small. Bob named the tension this creates: a global context has great value, and the task in front of a member needs focus. Finding the balance is part of project-based research and case development.

For the architecture that means two different things are not to be confused:

- **Where data lives:** globally, in what `SPLIT-DESIGN.md` proposes as the corpus and meaning scopes. A project owns its stances, working material, drafts, plans and determinations, and little else.
- **What a member is looking at:** a project is a focus on the global record. It holds the selection of what bears on its objective, by reference and never by copy, and search, traversal and the assistant work inside that selection first, with the rest of the record one deliberate step away. Stepping outside the focus is always possible and always visible, so that the wider context informs the work without flooding it.

How wide the default focus is, and how the step outside it is offered, is a design question for the interface and for find. It should be tried on real investigations, not settled on paper. Bob agreed the idea on 17 December.

**Confidentiality is a separate matter from focus.** Civicsmith supports confidential sources and confidential projects, so that work can be kept confidential until publication. Focus decides what a member sees first; confidentiality decides what a member may see at all. The record is global by default, and a project or a source's holder may choose otherwise. Existing decisions on confidential sources and secrets stand.

**Status of what follows** (Bob, 17 December): the October design reflects the storage element as it stood then. The re-architecture changes the workflow's structure, and storage, like every other element, is to be re-derived as that work proceeds. Whether SQLite can carry levels 2 and 3, and what role Iceberg or Parquet might have, is assessed in `STORAGE-ASSESSMENT.md`. Bob accepted its starting position on 17 December: the record stays in SQLite and scales by splitting; Iceberg or Parquet are for bulk data only.

The design work Bob referred to exists. It is not in `docs/architecture/`; it is in `build/rulings.md`, `build/plan/next.md` and a study at `build/plan/lane-performance/service-levels.html`.

**Bob's rulings of 22 and 23 October 2026:**

- One Durable Object per team now, with a measured storage gauge and stated warnings.
- For the beta, after a capacity study: the record split across objects, with bulk tables in R2.
- Three service levels:

| Level | For | Shape |
|---|---|---|
| 1 Team | a team on Workers Paid | one object |
| 2 Organization | a larger body | the record split per project, bulk text in file storage; about 10 GB of database per project, hundreds of GB in total |
| 3 Coalition or institution | Enterprise | Level 2, with very busy tables split further and reads cached |

- Every document is held whole and searchable, but not all content is interpreted.
- The realistic size of a record depends on four things Bob named: the team's Cloudflare plan and budget, its willingness to pare the record, the search latency it tolerates when searches run in the background, and the platform's real limits.
- Moving from Level 1 to Level 2 must be an upgrade step a copy runs on its own data.

**Numbers already measured:** 10 GB per object; a test team's record is 416 MB for 496 documents; the database runs at about 19% of captured bytes, so one object fills at roughly 8,000 to 12,000 documents; about 30 calls per second per object, or 15 to 25 members working at once. A development note adds that nothing is ever evicted, because evicting a capture would break the citations that rest on it.

**Not found anywhere:** Iceberg, Parquet, R2 SQL, R2 Data Catalog or any second engine beyond "bulk tables in R2". If Iceberg was discussed, it was not written down in this repository.

**What this asks of the kernel.** Level 2 is the load-bearing case, and it bears directly on `kernel/store`:

- The store contract cannot assume one database. A package's handle is scoped, and the package must not be able to tell whether two scopes share an object.
- Private tables make the split possible: a package whose tables no one else reads can be partitioned without anyone noticing. Each exposed table is a table that must be split in step with its readers, which is the concrete cost of an exposure.
- Anything that spans projects (find across the whole record, the members' feed, authority) needs a home that is not a project's object, or a read model that gathers from several.
- "Not all content is interpreted" belongs in the intake contract as a stated choice, not as an optimisation.

### Rules I would hold from the first commit

These are my proposals. Where a rule rests on a decision of Bob's, the §6 item is named; a rule marked "(proposal)" is the map's own, or `SPLIT-DESIGN.md`'s, and Bob has not ruled on it.

- A package's contract is one short file. Other packages and their sessions read the contract, never the source. (Proposal.)
- A contract holds ops, functions, events and registrations. It holds a table only where the exposure is justified, and then the exposed columns are declared in it. (§6 items 5, 26.)
- No package issues SQL against a table it does not own unless the owner's contract declares that table exposed. A check enforces it. (§6 item 5; the check is a proposal.)
- Packages return codes; words are bound at the edge. (Proposal; spec 05 notes that a recogniser's label a member can read must be reconciled with it.)
- Central lists are assembled from registrations, never hand-written. (Proposal. How registration meets the old fixed, weighted registry order, and whether relationship kinds stay a closed vocabulary, are open: `../specs/OPEN-QUESTIONS.md` part 5.)
- Every package is fully tested by its own tests, which run alone without booting the plane. Whole-product walks live in one end-to-end package at the top, and prove only that the parts are wired. (Proposal.)
- Storage is reached through the store package's contract, never by a raw engine call. No package may assume the whole record is in one database. (§6 items 12, 13, 22; the shape of the scopes is `SPLIT-DESIGN.md`'s proposal.)
- Every capability is an op. The interface and the assistant are two clients of the same ops. (§6 item 1.)
- A package that needs work done that ends in a proposal asks `kernel/work`. It never imports the assistant. Any work that produces a proposal may be routed; a member's authored act never is; the assistant's result is a proposal, and a member's act decides. Every AI call, conversation included, passes the assistant's one seam; every read the assistant makes goes through the ops its caller class may reach; the op that receives a result decides whether it enters the record, as a labelled proposal. (§6 items 6, 9, 19, 83; spec 11 rules 6, 6a.)
- The machine may do the looking; the member does the concluding. No machine credential reaches an op that accepts, attests, ratifies or captures. (§6 item 19; `PRINCIPLES.md` section 3.)
- Only conclusions and findings supported by evidence through sound reasoning go into a work product. Narrative enters only as declared bias, and bias is kept out of what a published case and its action options rest on. This is a gate, and it is meant to be one. (§6 items 23, 36.)
- A hunch or a bias may be part of an investigation, and is graded as true only when the evidence supports it through solid reasoning; it is held, labelled, and never counted as support. A confidential source's grade in a published case cannot equal a named source's. (§6 items 20, 32, 36.) That grades and strength are computed by the record, and that no caller of any class, member or machine, has an op that sets one, is my proposal from those items, which the writers' brief once passed on as Bob's wording (`../specs/OPEN-QUESTIONS.md` part 4).
- Every capture is kept as evidence at once and never altered. Nothing captured is read, searched, cited or published before it has a scan verdict. (§6 item 7.)
- A dimension is added by writing a package that meets the dimension contract. No kernel or traversal change. (Proposal; see the closed-vocabulary question above.)
- A size budget per package, with the split made when it is reached. (Proposal.)
- A measurement is made only when its result is a unique and valued input to a material decision, its time and cost are justified, and it is scaled to answer that question and no more (Bob, 17 December, §6 item 28). Each proposed measurement names the decision it informs.

## 3. Modes

| Mode | Meaning |
|---|---|
| LIFT | Move nearly as is. Remove the word-list import and the process history in comments. Port a trimmed set of tests. |
| RESHAPE | Keep the behaviour and most of the code. Redraw the boundary: narrow contract, no foreign SQL, register instead of being enumerated. |
| REDESIGN | Design the contract fresh, then fill it using the old code as reference. Used for the kernel and the central registries. |
| REBUILD | Re-specify from the canon and build fresh on the new kernel, with the old tests run as an oracle where they apply. |
| DEFER | Not in the first spine. Stays in the old repo until its turn, then gets its own mode. |
| DROP | Do not carry. The need is met another way. |

The substrate modules moved in this revision are marked RESHAPE as a default. I read each one's stated purpose but not its code, so each mode is provisional until its turn comes.

### The waves

Waves 0 to 7 with S1 are a proposed first spine. A team can install nothing yet, but a member can sign in, capture a document safely, read it, find it, hold what it says about time and money, traverse that, ask a question that rests on it, publish a signed case, with its declared bias, that a stranger can verify, and leave with a verifiable copy of the record.

**What the beta holds** (Bob, 17 December): every dimension, because the full set is central to reaching viable conclusions in an inquiry; understanding; the assistant; action; case import, so that another team's published case can be an evidentiary basis for further work; and distribution. So S2, U, I, the assistant, action and distribution are not later work; they are the second half of the road to the beta.

**What the beta's features need** (tenth and eleventh revisions). The earlier map left monitoring, following, the docket and similar work for after the beta. None of those placements was Bob's (`../specs/verification/RECENCY-VERDICTS.md`, "Modules placed after the beta"), and the corrected specs show the beta's own features resting on them. So they move before the beta. The tenth revision moved seventeen; Bob's rulings on the map revision's questions (§6 items 79 and 82) placed eight more and corrected one. A module that moves after the first spine keeps its mode. A module that moves into the first spine (waves 0 to 7 with S1) changes from DEFER, which means "not in the first spine", to RESHAPE, provisional; one already LIFT stays LIFT:

| Moved | To wave | Why the beta needs it |
|---|---|---|
| `monitoring`, `following`, `link-sweep`, `legistar-reader` | M | Standing intent: following a question or a body, watching held policies and sweeping listing pages is how documents keep arriving for every dimension (spec 10). The legislative-records reader "comes with following and events" |
| `tasks` | M | The task inbox: captures with undetermined authority raise tasks (spec 14 rules 52 to 63), and capture is in the spine. Without it nothing in the beta holds those rules (spec 14, "A gap in the beta"). The queue's four producer modules stay dropped, but every feed item they derived must be registered by its owning slice before the beta (spec 12) |
| `doorbell` | M | The inbox for callers who are not members: a source's consent or withdrawal, a subject's docket response and a review recipient's comment wait there until a member records it, and a withdrawal waiting there holds publication (§6 items 53, 69) |
| `calibration` | M | An OCR, conversion or AI transcription step carries a letter only with a calibration behind it (spec 05 rule 94); without it every such step's cap stays undetermined, and reading unclear pages is a beta part of the assistant |
| `case-account` | C | The case's account is a beta part of the assistant (spec 11 rule 6a), and the sentence-by-sentence check against the evidence, final for statements of fact (§6 item 49; spec 13 rule 29), lives here |
| `docket`, `case-check` | C | Withdrawal and the docket are what an importing team's re-evaluation rests on (spec 13 rules 125 to 129, 146), and case import is in the beta; a determination in Action may rest on a case checked for publication and held unsigned (`case-check`) |
| `review` | C | Review copies: §6 item 69 rules how a review-copy recipient's comment enters, which presumes them (item 82) |
| `network-notices`' weekly seal (R14) | C | Each week's acts for every open project are sealed with independent timestamps; a week left unsealed can never be sealed later (item 82). The rest of the module, and its lines, stay after the beta |
| `sources` | 6 | What of a source may be published, and a source's consent and withdrawal (§6 items 32, 69; spec 01 rule 134a). The tenth revision put it in C, but `case-carriage` (wave 6) imports it (item 82). RESHAPE, provisional |
| `case-tensions` | 6 | `publication` creates it and calls it inside its own acts; its tensions read waits for `contradiction`, in U (item 82). RESHAPE, provisional |
| `case-inputs` | 6 | Its publishing part (what changed in a new edition, acknowledgements), which `case-authoring` imports; open requests and carried outcomes wait for action's contract, and its import of `publish-schedule` is cut (item 82). RESHAPE, provisional |
| `project-stage` | 6 | `link-sweep`, in M, reads it, and M comes before C (item 82). RESHAPE, provisional |
| `doc-clean`, `image-cover` | 6 | `case-carriage` imports both; published photos are covered copies without camera details (spec 13 rule 67; DEC-180) (item 82). Both stay LIFT |
| `retrieval-browse` | 4 | The old `retrieval` imports it; each kind of browsing lands with its dimension (item 82). RESHAPE, provisional |
| `steps`, `investigation`, `screens-investigate` | U | Steps, milestones, status reports and the intake interview (Bob, 27 October 2026; spec 08a, spec 11 rule 6a); the investigation screens are each dimension's tools beside a question, and every capability must be reachable through the interface (§6 item 1) |
| `local-facts` | S1 | Time's member-confirmed local calendar and offices, which deadlines need; every dimension is in before the beta (§6 item 15) and time comes before inquiry (item 27; spec 17a). It is the one move into the first spine, so its mode changes from DEFER, which means "not in the first spine", to RESHAPE, the map's default for substrate modules, provisional |
| `wizard-scripts`, `screens-wizards` | dist | The three required wizards (setup and claim, welcoming a new member, the publication ceremony) are ruled, and distribution and publication are in the beta (spec 12) |
| `stewards` | dist | The civicsmith.org listing the stewards police ships with the site, in distribution; the stewards' address is named (K5298, 26 October 2026), so whether the beta is a public release no longer decides it (item 79) |

**The stewards' service** is in the beta, in the distribution wave (§6 item 79). It runs apart from every team's copy, with its own database, and needs only wave 1 modules.

Four modules remain after the beta (§6 item 82): `provenance-routes`, whose one use by `retrieval` is a route marker; `publish-schedule`, since publishing at a set time is optional (spec 13 rule 61); `network-notices`, all but its weekly seal; and `translations`, provided the word list keeps stable keys from wave 1.

That puts about 416K of the old tree's 435K source lines in play before the beta, and leaves about 4K for after it. The assistant, action and distribution modules, and the modules moved above after the first spine (all but the legislative-records reader, which is LIFT), keep the mode DEFER in section 4 only because none has been examined yet; each gets a real mode when its turn comes. Those moved into the spine are RESHAPE, provisional, or LIFT where they were already.

The sequencing choice among the dimensions, agreed by Bob on 17 December as the left column below: time and money before inquiry, the rest between inquiry and the beta. The tradeoffs were:

| | Two dimensions before inquiry, the rest after (proposed) | Every dimension before inquiry |
|---|---|---|
| The dimension contract | Proven on two unlike dimensions, then frozen; the rest are written once against a stable contract | Each dimension written while the contract is still moving; a change is paid for once per dimension |
| Inquiry's assumptions | Risk that inquiry, strength or the screens assume something only time and money happen to share | Inquiry sees the full variety from the start |
| First end-to-end walk | Early: every tier is exercised before most of the code is written | Late: about 36K more lines of old source to bring over before anything runs end to end |
| Parallel work | After S1 the remaining dimensions are independent packages and can be built side by side | Little to parallelise until the contract settles |
| Beta date | Same: everything is in before the beta either way | Same |

I recommend the left column, with one safeguard against its risk: before S1 is declared done, each remaining dimension's contract (obligations and contracts included) is written out on paper and checked against the dimension contract, so that anything time and money do not exercise (adoption and binding in norms, identity claims in organisations) is found before inquiry is built. Time is mostly derivation over an engine and money is table-heavy with its own document kinds, which is why those two.

**Figure 7. Build order to the beta.** Line counts are the old source each wave draws on.

![The first spine runs through waves 0, 1, 2, 3, 4, S1, 5 and 6, with wave 7, the interface, growing beside waves 1 to 6. Before the beta come S2, the remaining dimensions, obligations and contracts among them; U, understanding with the investigation's steps, working material and intake interview; M, monitoring, following, the task inbox, the doorbell and calibration; C, the case's account, the docket, the held case check, review copies and the weekly seal of network notices; the assistant; action; case import; and distribution with the required wizards and the stewards' service. Wave 4 now includes browsing, and wave 6 case tensions, case inputs' publishing part, project stage, source disclosure, and the cleaning and covering of copies. S2 and U can be built in parallel once S1 has fixed the dimension contract; M can start once capture and the feed exist; C follows publication. About 416K old source lines are drawn on before the beta, and about 4K wait until after.](figures/fig-7-build-order.svg)

**Figure 8. Old source lines by mode.** The exact figures are in the table below.

![Bar chart of old source lines by mode: LIFT 60,625 in 32 modules; RESHAPE 156,800 in 60; REDESIGN 66,367 in 18; REBUILD 32,608 in 9; DEFER 103,500 in 53; DROP 15,603 in 6.](figures/fig-8-modes.svg)

### Totals by mode

| Mode | Modules | Source lines | Test lines |
|---|---:|---:|---:|
| LIFT | 32 | 60,625 | 63,349 |
| RESHAPE | 60 | 156,800 | 242,548 |
| REDESIGN | 18 | 66,367 | 90,529 |
| REBUILD | 9 | 32,608 | 64,133 |
| DEFER | 53 | 103,500 | 153,501 |
| DROP | 6 | 15,603 | 25,603 |
| **All** | 178 | 435,503 | 639,663 |

### Totals by wave

| Wave | What | Modules | Old source lines | Old test lines |
|---|---|---:|---:|---:|
| 0 | Foundations that need nothing | 5 | 9,453 | 13,016 |
| 1 | Kernel, with the dimension contract | 21 | 76,292 | 101,880 |
| 2 | Capture: evidentiary transfer, with file safety | 9 | 24,728 | 44,436 |
| 3 | Acquisition (parsing) and content | 16 | 45,615 | 62,980 |
| 4 | Find (with browsing), entities and ties | 7 | 20,880 | 29,113 |
| S1 | Substrate, first two dimensions: time (with its local facts) and money, plus traversal | 7 | 11,484 | 13,769 |
| 5 | Inquiry slice | 8 | 23,762 | 38,856 |
| 6 | Publication slice, with declared bias and export; case tensions, the publishing part of case inputs, project stage, source disclosure, and the cleaning and covering of copies that travel out | 18 | 39,338 | 68,869 |
| 7 | Interface shell, feed, journeys (grows with each slice) | 7 | 20,334 | 36,507 |
| S2 | Substrate, remaining dimensions: organisations and people, the norms core, law, standards, policies, judgments, obligations, contracts (new, no old module), analysis | 13 | 25,788 | 23,515 |
| U | Understanding: hypotheses, contradictions, re-evaluation, intent; and the investigation's steps, working material, intake interview and screens | 7 | 17,627 | 25,652 |
| M | Operations and standing intake: monitoring, following, the link sweep, the legislative-records reader, the task inbox, the doorbell, calibration | 7 | 12,342 | 17,453 |
| C | The case's working parts: the account and its check, the docket and withdrawal, the held case check, review copies; and the weekly seal of network notices (its lines counted under "later") | 4 | 4,736 | 8,636 |
| I | Case import: confirm and accept another team's published case | 2 | 2,964 | 5,213 |
| dist | Distribution, with the required wizards and the stewards' service | 7 | 15,175 | 24,688 |
| assistant | Assistant and AI runs | 16 | 30,562 | 49,001 |
| action | Action layer | 14 | 34,470 | 44,164 |
| later | After the beta: provenance routes, the publish schedule, network notices (all but its weekly seal), translations (§6 item 82) | 4 | 4,350 | 6,312 |
| - | Dropped | 6 | 15,603 | 25,603 |

Waves 0 to 7 with S1, the first spine, together draw on 271,886 old source lines and 409,426 old test lines. Everything due before the beta (the spine, S2, U, M, C, case import, the assistant, action and distribution) draws on 415,550 and 607,748. The four modules left for after the beta draw on 4,350 and 6,312.

## 4. Every module

Importers and imports count other modules, from the actual import statements. Sizes are lines in files each module owns.

### Old layer 1: Foundations

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `setup-words` | 33,655 | 505 | 165 | 0 | REDESIGN | 1 | edge/words | Imported by 137 of 141 modules below the interface. Keep the word data; invert the dependency so packages return codes and words are bound at the edge. The inversion is the map's proposal. |
| `record-grammar` | 2,650 | 2,244 | 120 | 1 | RESHAPE | 1 | kernel/grammar | Ids, canonical JSON, front matter, the one hash. 60 exports and 120 importers: narrow it before anything builds on it. |
| `jurisdictions` | 3,853 | 5,341 | 40 | 2 | LIFT | 0 | found/jurisdictions | Profiles as data plus validator. |
| `civil-time` | 1,514 | 1,294 | 44 | 2 | LIFT | 0 | found/civil-time | Pure engine. |
| `calc-grammar` | 1,441 | 1,083 | 15 | 3 | LIFT | S2 | found/calc | Pure engine; comes with calculations. |
| `connection-grammar` | 709 | 957 | 18 | 3 | REDESIGN | 1 | kernel/dimension | Registry where each owner of a relationship kind registers. The seed of the dimension contract: widen it from "relationship kinds" to everything a dimension declares (a proposal; whether relationship kinds stay a closed vocabulary is open). |
| `test-support` | 3,634 | 2,640 | 0 | 1 | DROP | - | - | Replace with a small test kit per package. Carry the ZIP writer only if a reader test needs it. |
| `runtime-limits` | 561 | 1,094 | 36 | 1 | LIFT | 0 | found/runtime-limits | CPU and byte accounting a Worker cannot get otherwise. |
| `signatures` | 917 | 1,901 | 14 | 1 | LIFT | 0 | found/signatures | SSHSIG and timestamp statements. |
| `bundler` | 4,525 | 6,860 | 8 | 3 | RESHAPE | dist | dist/bundler | Keep verify-what-you-ship; lean on esbuild for the rest. Its tests reach nine later modules. |
| `court-citations` | 4,535 | 398 | 1 | 1 | LIFT | S2 | found/court-citations | Vendored reporter and court data; comes with judgments. |
| `id-spaces` | 714 | 1,071 | 4 | 2 | LIFT | S2 | found/id-spaces | Pure judgement of shared identifiers; comes with ties breadth. |
| `subresources` | 1,620 | 745 | 11 | 2 | LIFT | 2 | found/html-capture | Pure over fetched bytes. |
| `ooxml` | 2,608 | 3,386 | 12 | 1 | LIFT | 0 | found/formats-container | Dependency-free ZIP and XML container reader. |
| `csv-reader` | 1,338 | 1,978 | 2 | 2 | LIFT | 3 | found/formats | Reader. |
| `office-readers` | 4,730 | 4,088 | 5 | 5 | LIFT | 3 | found/formats | DOCX, PPTX, XLSX readers. |
| `odf-reader` | 2,903 | 2,647 | 4 | 5 | LIFT | 3 | found/formats | ODT, ODS, ODP reader. |
| `pdf-reader` | 5,765 | 5,964 | 7 | 3 | LIFT | 3 | found/formats-pdf | 5.8K lines in one file; split on the way in. |
| `format-registry` | 505 | 1,373 | 6 | 5 | LIFT | 3 | found/formats | The one place a format is known; already an inversion point. |
| `text-chain` | 2,085 | 2,150 | 12 | 2 | LIFT | 3 | found/text-chain | Transcription provenance chain rules. |
| `site-profiles` | 1,127 | 971 | 2 | 2 | LIFT | 3 | found/recognisers | Host-stack recogniser. |
| `docprofile` | 1,420 | 2,209 | 10 | 3 | LIFT | 3 | found/recognisers | Content-type recogniser and layered change. |
| `doctypes` | 4,291 | 3,069 | 2 | 4 | LIFT | 3 | found/recognisers | Document kinds. |
| `legistar-reader` | 526 | 560 | 3 | 2 | LIFT | M | found/readers-civic | Comes with following and events; moved before the beta with following (tenth revision). |
| `roster-reader` | 1,122 | 840 | 1 | 2 | LIFT | S2 | found/readers-civic | Comes with organisations. |
| `court-doctypes` | 877 | 640 | 1 | 3 | LIFT | S2 | found/readers-civic | Comes with judgments. |
| `budget-doctypes` | 1,067 | 683 | 1 | 2 | LIFT | S1 | found/readers-civic | Comes with money. |
| `image-codecs` | 3,584 | 3,953 | 2 | 2 | LIFT | 3 | found/images | Pure decoders; needed by the OCR tier. |
| `pdf-pixels` | 1,757 | 3,042 | 3 | 4 | LIFT | 3 | found/images | Page to pixels; shares a package folder with pdf-worker today, separate them. |
| `image-cover` | 1,348 | 1,766 | 2 | 3 | LIFT | 6 | found/images | Redaction for published copies. Moved into wave 6 (§6 item 82): published photos are covered copies without camera details (spec 13 rule 67; Bob, 8 October 2026, DEC-180), and `case-carriage` and `doc-clean` import it. |
| `doc-clean` | 1,157 | 1,530 | 1 | 5 | LIFT | 6 | found/images | Metadata stripping for member documents. Moved into wave 6 (§6 item 82): `case-carriage` imports it to make the cleaned copy when a member's own file travels out in a case. |
| `pdf-worker` | 404 | 1,121 | 0 | 4 | LIFT | 3 | fleet/pdf-worker | Already its own package. |
| `ocr-worker` | 2,183 | 2,394 | 0 | 4 | LIFT | 3 | fleet/ocr-worker | Already its own package. |
| `sheet-worker` | 968 | 1,000 | 1 | 3 | LIFT | S2 | fleet/sheet-worker | Already its own package; comes with workbooks. |
| `file-scanner` | 3,049 | 3,161 | 1 | 3 | LIFT | 2 | fleet/file-scanner | Already its own package; travels with file safety. |

### Old layer 2: Record and authority

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `member-roster` | 2,959 | 4,421 | 5 | 2 | REDESIGN | 1 | kernel/authority | One concept split three ways for size; design the authority contract once. |
| `record-core` | 2,505 | 5,393 | 99 | 2 | REDESIGN | 1 | kernel/store | The centre of the hidden coupling: `bundles` is read directly by 66 other modules and `files` by 18. New store hands each package only its own tables; what others need, the owner offers as functions, or as a declared and justified exposed table. Its purge engine already takes table registrations. |
| `membership` | 1,681 | 5,367 | 100 | 4 | REDESIGN | 1 | kernel/authority | 100 importers. See member-roster. |
| `project-roster` | 1,726 | 3,639 | 15 | 5 | REDESIGN | 1 | kernel/authority | Projects as working teams; minimal first, votes and rescue later. |
| `ai-accounts` | 2,215 | 3,847 | 13 | 4 | DEFER | assistant | slice/assistant | Built for Anthropic only: picks the paying account in the order project, member's own, team. Needs a provider field. |
| `credentials` | 2,799 | 5,171 | 17 | 5 | RESHAPE | 1 | kernel/credentials | Sessions, passwords, signer keys now; AI credentials and security tally later. |
| `promotion` | 4,000 | 5,248 | 48 | 6 | REDESIGN | 1 | kernel/record | The one write path and the check gate. Keep the rule, add a registration seam so slices contribute checks without the kernel importing them. |

### Old layer 3: Intake and provenance

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `host-governor` | 464 | 1,351 | 9 | 1 | LIFT | 2 | intake/capture | Small, self-contained pacing. |
| `provenance` | 3,385 | 5,835 | 43 | 7 | RESHAPE | 1 | kernel/provenance | Trust root: register and receipts. `register` is read directly by 35 other modules and `captured_locators` by 19; decide function or declared exposure. |
| `attestation` | 603 | 1,122 | 9 | 6 | RESHAPE | 2 | intake/capture | Timestamps and co-archive. |
| `provenance-routes` | 1,233 | 1,510 | 3 | 6 | DEFER | later | intake/capture | Route reconstruction and assessment. Stays after the beta (§6 item 82): `retrieval` uses it only for a route marker, and the chain rules the beta needs are `provenance`'s, wave 1. |
| `capture-sources` | 2,909 | 3,445 | 7 | 5 | RESHAPE | 2 | intake/capture | Start with direct fetch and upload; Drive, archive and rendered pages follow. |
| `acquisition` | 4,485 | 10,031 | 13 | 17 | REBUILD | 2 | intake/capture | In the old code this is the fetch act (fetch, hash, store, receipt), not parsing. Rebuild with `capture` as the evidentiary-transfer half of the intake package. |
| `capture` | 5,027 | 10,597 | 23 | 13 | REBUILD | 2 | intake/capture | See acquisition. 24 tables. |
| `doorbell` | 1,206 | 2,509 | 7 | 6 | DEFER | M | intake/capture | Public intake without an account. Moved before the beta: it is the inbox where what a non-member sends waits until a member records it (§6 items 53, 69). |
| `file-safety` | 3,411 | 4,925 | 3 | 14 | RESHAPE | 2 | intake/capture | Part of the capture boundary by Bob's decision (16-17 Dec): capture is unconditional, and nothing captured is used before a scan verdict, from the first beta member (corrected 17 December from "nothing enters the record unscanned"). 14 imports to narrow. |
| `sources` | 1,095 | 1,847 | 8 | 6 | RESHAPE | 6 | intake/capture | Source disclosure history, and what of a source may be published: a source's consent and withdrawal, and a withdrawal holding publication (§6 items 32, 69; spec 01 rule 134a). In wave 6 (§6 item 82), correcting the tenth revision's wave C: `case-carriage` (wave 6) imports it. Mode RESHAPE, provisional; was DEFER. |

### Old layer 4: Content

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `calibration` | 1,048 | 1,098 | 4 | 4 | DEFER | M | intake/acquisition | Engine fidelity measurements. Moved before the beta: a conversion or AI transcription step carries a letter only with a calibration (spec 05 rule 94). |
| `reading-pipeline` | 4,546 | 12,085 | 2 | 9 | RESHAPE | 3 | intake/acquisition | The tier ladder: the parsing half of the intake package (Bob's "acquisition"). 88 exports; publish the ladder, hide the rest. |
| `extraction` | 4,989 | 10,623 | 22 | 15 | RESHAPE | 3 | intake/acquisition | Stores readings. Its tables are read directly from 27 places. |
| `content` | 3,988 | 5,313 | 29 | 11 | RESHAPE | 3 | slice/content | The unit everything cites. Small sharp contract: extent grammar and content address. |

### Old layer 5: Meaning, bias and retrieval

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `entities` | 2,642 | 4,370 | 32 | 11 | RESHAPE | 4 | substrate/entities | The entity axis every dimension hangs its records on, including the contract entity kind. Registry and aliases first; bias subject registry later. |
| `events` | 2,828 | 3,080 | 23 | 12 | RESHAPE | S1 | substrate/time | Happenings held apart from the dates documents state; timelines and three-valued sequence. |
| `lines` | 1,018 | 1,265 | 12 | 11 | RESHAPE | S2 | substrate/organisations | Structure of bodies and offices, who held each post, and people's ties, each dated, cited and graded. |
| `local-facts` | 1,516 | 1,995 | 13 | 10 | RESHAPE | S1 | substrate/time | Member confirmation of local calendar and offices; comes with deadlines. Moved before the beta and into S1 with time: every dimension is in before the beta (§6 item 15) and time comes before inquiry (item 27; spec 17a). Mode RESHAPE by the map's default for substrate modules, provisional; was DEFER. |
| `connections` | 3,081 | 4,173 | 19 | 12 | RESHAPE | 4 | substrate/ties | Member-recorded connections between records. Needed early because strength rests on the weakest connection. |
| `observation-log` | 3,128 | 2,352 | 17 | 7 | RESHAPE | 4 | slice/find | Recording that a look found nothing is core doctrine; keep it in the first spine. |
| `law-relations` | 933 | 1,140 | 2 | 4 | RESHAPE | S2 | substrate/law | How one instrument bears on another: amendment, repeal, incorporation, and later decisions' treatment of a decision. Incorporation is how a standard such as a building code comes to bind. |
| `standards` | 3,623 | 4,021 | 19 | 17 | REDESIGN | S2 | substrate/law, standards, policies, judgments | Its "standard" means anything an act is measured against: statutes, regulations, ordinances, court decisions and orders, adopted policies, public commitments. Bob (17 Dec) holds laws, standards, policies and judgments as four dimensions, so this module splits four ways; the contract is designed fresh. |
| `progressions` | 2,248 | 2,753 | 11 | 14 | RESHAPE | S1 | substrate/time | Declared flows and the stages real documents thread through; missing and overdue stages derived on read. |
| `money` | 1,643 | 2,191 | 15 | 13 | RESHAPE | S1 | substrate/money | Money facts with their axes; refuses sums across axes. The table-heavy dimension that proves the contract beside time. |
| `money-checks` | 1,026 | 1,336 | 4 | 8 | RESHAPE | S1 | substrate/money | Checks that raise questions, never verdicts. |
| `duties` | 2,224 | 2,479 | 13 | 18 | RESHAPE | S2 | substrate/obligations | Obligations, prohibitions and powers: who owes what, to whom, by when, under which authority. Proposed as a dimension package of its own, not under law: the canon holds the obligation as the thread joining every dimension (spec 17d; section 2). Reads no foreign table today. |
| `people` | 2,320 | 2,605 | 9 | 15 | RESHAPE | S2 | substrate/organisations | The people the record is about; never concludes about a person. |
| `explore` | 1,156 | 1,731 | 2 | 7 | RESHAPE | S1 | substrate/traverse | The one read across every registered owner, each hop cited and graded, the weakest governing. This is the traversal Bob describes; it proves the dimension contract. |
| `bias` | 1,922 | 2,044 | 11 | 6 | RESHAPE | 6 | slice/bias | In the first spine by Bob's decision (16 Dec): undeclared bias is the danger, and a case should not publish without its declared lens. |
| `query-language` | 3,028 | 2,124 | 3 | 7 | RESHAPE | 4 | slice/find | Grammar and compiler; pure once it stops reading other tables. |
| `retrieval-browse` | 1,449 | 2,319 | 1 | 13 | RESHAPE | 4 | slice/find | "Find in this" and browsing. Moved into wave 4 (§6 item 82): the old `retrieval` imports it; each kind of browsing lands with its dimension. Mode RESHAPE, provisional; was DEFER. |
| `retrieval` | 3,177 | 5,763 | 16 | 12 | REBUILD | 4 | slice/find | Reads 22 tables owned by other modules. Rebuild as an index fed by what packages publish. |
| `calculations` | 4,281 | 5,066 | 10 | 14 | RESHAPE | S2 | substrate/analysis | Numbers a finding can rest on. Analysis is a dimension (Bob, §6 item 58); a workbook is a calculation with two engines (item 54). |
| `workbooks` | 1,732 | 1,907 | 2 | 8 | RESHAPE | S2 | substrate/analysis | A member's spreadsheet analysis, recomputed by a second engine. |

### Old layer 6: Inquiry and the assistant

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `inquiry-grammar` | 2,056 | 2,013 | 14 | 9 | RESHAPE | 5 | slice/inquiry | Document grammar and checks; registers with the kernel gate. |
| `accepted-work` | 263 | 863 | 10 | 6 | RESHAPE | I | slice/import | The importing team's reasoned act of accepting an edition, so an accepted finding may support its own work. Mode provisional. |
| `leg-earning` | 1,407 | 1,462 | 8 | 13 | RESHAPE | 5 | slice/inquiry | Rule engine. |
| `inquiry` | 3,851 | 6,105 | 26 | 17 | REBUILD | 5 | slice/inquiry | The central working object. Rebuild on the new kernel with the old tests as oracle. |
| `hypotheses` | 1,132 | 2,174 | 2 | 9 | RESHAPE | U | slice/understanding | Hunches held as hypotheses. Part of the experience a member judges from; mode provisional. |
| `steps` | 1,715 | 1,514 | 9 | 11 | DEFER | U | slice/inquiry | Records a step as done by a member or the system through one op: the nearest old thing to work routing. Moved before the beta: steps are how an investigation is worked (spec 08a). |
| `citation` | 2,148 | 3,544 | 4 | 11 | REBUILD | 5 | slice/inquiry |  |
| `basis-version-grammar` | 1,128 | 970 | 1 | 6 | RESHAPE | 5 | slice/inquiry |  |
| `basis-versions` | 2,855 | 4,904 | 21 | 12 | REBUILD | 5 | slice/inquiry |  |
| `strength` | 3,081 | 4,955 | 17 | 16 | RESHAPE | 5 | slice/inquiry | Derived, never stated; mostly arithmetic over published reads. |
| `contradiction` | 3,834 | 4,469 | 11 | 15 | RESHAPE | U | slice/understanding | Where the record disagrees with itself. Part of understanding; mode provisional. |
| `run-rules` | 2,486 | 1,921 | 15 | 3 | DEFER | assistant | slice/assistant | Pure; lifts when the assistant comes. |
| `ai-use` | 1,310 | 1,801 | 7 | 9 | DEFER | assistant | slice/assistant |  |
| `ai-runs` | 3,812 | 4,760 | 13 | 17 | DEFER | assistant | slice/assistant |  |
| `run-productions` | 2,239 | 2,196 | 4 | 17 | DEFER | assistant | slice/assistant |  |
| `capture-requests` | 2,599 | 3,817 | 9 | 15 | DEFER | assistant | slice/assistant |  |
| `reading-guides` | 1,156 | 1,285 | 4 | 6 | DEFER | assistant | slice/assistant |  |
| `skills` | 2,913 | 3,216 | 4 | 10 | DEFER | assistant | slice/assistant |  |
| `question-explorer` | 1,159 | 1,400 | 3 | 17 | DEFER | assistant | slice/assistant |  |
| `answers` | 1,930 | 2,358 | 9 | 12 | DEFER | assistant | slice/assistant |  |
| `agent-harness` | 1,875 | 898 | 1 | 3 | DEFER | assistant | fleet/agent | Pure control tables; lifts. |
| `agent-model` | 1,023 | 1,604 | 2 | 1 | DEFER | assistant | fleet/agent | The one seam every model turn passes through, with three callers. Anthropic-shaped today; the provider adapter goes behind it. |
| `agent-runner` | 1,160 | 2,609 | 0 | 2 | DEFER | assistant | fleet/agent | Already its own package. |
| `agent-steps` | 1,700 | 3,087 | 1 | 6 | DEFER | assistant | fleet/agent |  |
| `agent-worker` | 2,642 | 13,687 | 0 | 7 | DEFER | assistant | fleet/agent | Already its own package; 13.7K test lines for 2.6K of source. |

### Old layer 7: Understanding

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `intent` | 2,276 | 3,238 | 7 | 13 | RESHAPE | U | slice/understanding | Goals and objectives, and the discovery loop by which unasked-for findings arrive as proposals a member adopts or sets aside. Mode provisional. |
| `investigation` | 1,583 | 1,274 | 5 | 15 | DEFER | U | slice/understanding | Milestones, status reports, the intake interview, planning proposals. Moved before the beta: the intake interview is a beta part (Bob, 27 October 2026; spec 11 rule 6a; spec 08a). |
| `reevaluation` | 3,469 | 5,104 | 10 | 18 | RESHAPE | U | slice/understanding | Says which findings are affected when something they rest on changes. Fed by the change feed; mode provisional. |

### Old layer 8: Publication

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `case-grammar` | 3,185 | 4,907 | 14 | 4 | RESHAPE | 6 | slice/publication | 210 exports, the widest surface in the tree. Decide the contract first. |
| `corpus-export` | 1,126 | 1,146 | 3 | 9 | RESHAPE | 6 | slice/publication | In the first spine by Bob's decision (17 Dec): a team that cannot leave can be held. Reads 11 foreign tables through a generic pager, a likely justified exposure. |
| `case-carriage` | 1,756 | 3,715 | 7 | 13 | RESHAPE | 6 | slice/publication | Fold into publication. |
| `case-tensions` | 980 | 1,090 | 9 | 10 | RESHAPE | 6 | slice/publication | Which editions a finding serves, flags when a pinned finding is revised, the attribution level a member chooses. Moved into the first spine (§6 item 82): `publication` creates it and calls it inside its own acts. Its R4 tensions read imports `contradiction` (wave U), so R4 waits for U. Mode RESHAPE, provisional; was DEFER, which means "not in the first spine". |
| `publication` | 3,842 | 6,317 | 17 | 16 | REBUILD | 6 | slice/publication | The one irreversible act. Not in an import cycle: `publication/worker.mjs` sits in this folder but belongs to `public-read`, which is what made it look like one. Separate the folders. |
| `publish-schedule` | 682 | 1,171 | 7 | 7 | DEFER | later | slice/publication | Publishing at a set time. Stays after the beta (§6 item 82): it is optional (spec 13 rule 61); `case-inputs`' import of it is cut. |
| `docket` | 1,661 | 2,698 | 9 | 17 | DEFER | C | slice/publication | The docket and withdrawal (spec 13 rules 109 to 130). Moved before the beta: re-evaluation of an imported case rests on withdrawal, and case import is in the beta. |
| `public-read` | 4,220 | 11,094 | 10 | 10 | RESHAPE | 6 | slice/public-read | Unauthenticated reads; keep it a separate package with its own door. |
| `project-stage` | 381 | 605 | 3 | 6 | RESHAPE | 6 | slice/publication | A project's stage; owns no table. Moved into the first spine (§6 item 82): `link-sweep` (wave M) reads it, and M comes before C. Mode RESHAPE, provisional; was DEFER. |
| `network-notices` | 1,408 | 2,056 | 6 | 13 | DEFER | later | slice/network | Signed "working on" notices, an activity level, weekly seals. Stays after the beta (§6 item 82), except its weekly seal (R14), which is carried into wave C: the seals carry independent timestamps, so a week left unsealed can never be sealed later, and the proof of activity (spec 13 rule 153) is worth more the earlier it starts. Its lines are counted here, after the beta. |
| `case-catalogue` | 1,015 | 377 | 2 | 4 | RESHAPE | 6 | slice/publication | Well-formedness checks; registers with the gate. |
| `ratification` | 4,102 | 8,886 | 7 | 27 | REBUILD | 6 | slice/publication | Imports 27 modules. Minimal two-signature ceremony first. |
| `case-checker` | 2,243 | 3,207 | 6 | 12 | RESHAPE | 6 | tool/case-checker | A pure function a stranger can run. Keep it standalone. Its table access is unmeasured: the checker is a 6 MB embedded program string. |
| `case-import` | 2,701 | 4,350 | 6 | 16 | RESHAPE | I | slice/import | In the beta by Bob's decision (17 Dec). Imports another team's case into a read-only project and confirms each finding by recreating it. 21 tables; mode provisional. |
| `case-disclosures` | 2,447 | 4,225 | 4 | 28 | RESHAPE | 6 | slice/publication | Minimal disclosures in the first spine; imports 28 modules today. |
| `case-account` | 925 | 1,800 | 5 | 11 | DEFER | C | slice/publication | The case's account, the system's labelled drafts, and the sentence-by-sentence check (spec 13 rule 29; §6 item 49). Moved before the beta: the case's account is a beta part (spec 11 rule 6a). |
| `case-inputs` | 1,602 | 2,586 | 7 | 11 | RESHAPE | 6 | slice/publication | Split (§6 item 82). Its publishing part, spec 13's "what changed" in a new edition and the statement's acknowledgements, is in wave 6, because `case-authoring` imports it to publish; its open requests for comment and carried outcomes wait for action's contract. Its import of `publish-schedule` is cut. Mode RESHAPE, provisional; was DEFER. |
| `case-authoring` | 3,121 | 7,986 | 5 | 28 | REBUILD | 6 | slice/publication | Minimal preparation of a case. |
| `review` | 1,727 | 3,281 | 3 | 15 | DEFER | C | slice/publication | Review copies and a recipient's comments. Moved before the beta, into wave C (§6 item 82): item 69 rules how a review-copy recipient's comment enters, which presumes review copies exist. |
| `case-check` | 423 | 857 | 4 | 7 | DEFER | C | slice/publication | A case checked for publication and held unsigned. Moved before the beta: a determination in Action may rest on it. |

### Old layer 9: Action

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `conformance` | 2,740 | 4,425 | 10 | 19 | DEFER | action | slice/action |  |
| `consequences` | 2,140 | 2,983 | 6 | 18 | DEFER | action | slice/action |  |
| `action-grammar` | 2,578 | 2,366 | 10 | 6 | DEFER | action | slice/action | Pure grammar; lifts. |
| `action-records` | 1,049 | 1,296 | 3 | 10 | DEFER | action | slice/action |  |
| `actions` | 3,574 | 3,743 | 12 | 22 | DEFER | action | slice/action |  |
| `action-holds` | 1,315 | 2,058 | 6 | 12 | DEFER | action | slice/action |  |
| `action-clocks` | 2,162 | 2,757 | 8 | 16 | DEFER | action | slice/action |  |
| `action-replies` | 690 | 904 | 3 | 7 | DEFER | action | slice/action |  |
| `filing-templates` | 1,939 | 2,455 | 7 | 6 | DEFER | action | slice/action |  |
| `filings` | 3,822 | 5,162 | 7 | 28 | DEFER | action | slice/action |  |
| `escalation` | 2,350 | 4,194 | 7 | 13 | DEFER | action | slice/action |  |
| `action-plans` | 3,395 | 3,589 | 6 | 19 | DEFER | action | slice/action |  |
| `plan-work` | 1,427 | 1,419 | 5 | 15 | DEFER | action | slice/action |  |

### Old layer 10: Operations

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `monitoring` | 4,262 | 5,812 | 8 | 24 | DEFER | M | slice/operations | Moved before the beta (spec 10): standing intent is how documents keep arriving. |
| `following` | 2,359 | 3,241 | 5 | 20 | DEFER | M | slice/operations | Moved before the beta (spec 10), with the legislative-records reader. |
| `link-sweep` | 1,232 | 1,474 | 4 | 12 | DEFER | M | slice/operations | Moved before the beta with monitoring, from which it was split; a project owner ratifies a sweep (§6 item 48). |
| `scheduler` | 1,047 | 4,008 | 5 | 28 | REDESIGN | 1 | kernel/scheduler | One alarm and a consumer registry is the map's proposal; `SPLIT-DESIGN.md` proposes one alarm per object, and registration against the old fixed, weighted order is open. Today it imports 28 modules; consumers should register with it. |

### Old layer 11: Interface and distribution

| Module | Src | Tests | Importers | Imports | Mode | Wave | Target | Note |
|---|---:|---:|---:|---:|---|---|---|---|
| `wizard-scripts` | 2,903 | 4,185 | 10 | 8 | DEFER | dist | ui/wizards | Moved before the beta: the three required wizards (setup and claim, welcoming a new member, the publication ceremony) are ruled (spec 12). |
| `op-grades` | 3,689 | 3,710 | 3 | 1 | RESHAPE | 1 | kernel/ops | Each op's grade belongs beside the op that declares it. |
| `affordances` | 2,859 | 7,690 | 5 | 40 | REDESIGN | 7 | kernel/ops | Act pre-flight imports 40 modules. Each slice should declare its own acts. |
| `tasks` | 1,709 | 2,759 | 4 | 10 | DEFER | M | ui/feed | The task inbox: tasks from captures whose authority is undetermined. Moved before the beta (spec 14 rules 52 to 63). |
| `machinery-producers` | 1,209 | 1,206 | 2 | 15 | DROP | - | - | Each slice registers its own feed items, before the beta (spec 12). |
| `action-producers` | 1,571 | 1,884 | 2 | 16 | DROP | - | - | Same; action's feed items registered by `slice/action` before the beta. |
| `queue-producers` | 3,707 | 4,616 | 2 | 28 | DROP | - | - | Same; reads 11 foreign tables. Its requirements are unread; read them before the feed's contract. |
| `notice-producers` | 1,702 | 3,464 | 2 | 25 | DROP | - | - | Same. |
| `queue` | 3,550 | 6,345 | 4 | 16 | RESHAPE | 7 | ui/feed | Feed core with a producer registry. |
| `translations` | 1,027 | 1,575 | 4 | 8 | DEFER | later | edge/words | Team translations sit on the new words package. Stays after the beta (§6 item 82), provided the word list keeps stable keys from wave 1. |
| `instance-setup` | 3,884 | 6,102 | 8 | 25 | RESHAPE | 1 | kernel/instance | 24 tables; first spine needs identity and profile choice only. |
| `op-capabilities` | 927 | 128 | 1 | 0 | REDESIGN | 1 | kernel/ops | Central table of every op. Replace with per-package declaration. |
| `op-declarations` | 3,469 | 6,939 | 8 | 3 | REDESIGN | 1 | kernel/ops | 111 exports. Same. |
| `admission` | 1,653 | 3,107 | 4 | 8 | REDESIGN | 1 | kernel/ops | Who may call an op, judged before it runs: keep the rule. |
| `answer-envelope` | 903 | 1,766 | 5 | 88 | REDESIGN | 1 | kernel/ops | One answer shape is right; today it imports 88 modules to decorate refusals. |
| `store-door` | 715 | 2,171 | 1 | 20 | REDESIGN | 1 | kernel/ops |  |
| `signin-door` | 343 | 515 | 3 | 2 | DEFER | assistant | slice/assistant |  |
| `store-assembly` | 3,780 | 11,793 | 1 | 117 | DROP | - | - | Imports 117 modules to build the world. A small composition root plus per-package test kits replaces it, with its 11.8K lines of tests. |
| `store-request` | 559 | 4,184 | 1 | 8 | REDESIGN | 1 | kernel/ops |  |
| `interface-assets` | 192 | 546 | 4 | 0 | LIFT | 7 | ui/assets | Frozen design data. |
| `interface-shell` | 3,439 | 8,555 | 2 | 6 | RESHAPE | 7 | ui/shell | Page, frame, session and routing. |
| `screens-entry` | 1,198 | 2,754 | 1 | 0 | RESHAPE | 7 | ui/screens | Screens already reach the plane only through ops, which is the right boundary. Carry each with its slice. |
| `screens-wizards` | 941 | 2,301 | 1 | 1 | DEFER | dist | ui/screens | Travels with the wizard scripts. |
| `screens-settings` | 5,483 | 7,776 | 2 | 0 | RESHAPE | 7 | ui/screens | Members and account first. |
| `screens-intake` | 3,160 | 9,059 | 2 | 0 | RESHAPE | 2 | ui/screens | Travels with the intake package. |
| `screens-daily` | 4,375 | 8,012 | 1 | 2 | RESHAPE | 4 | ui/screens | Home and find; travels with the find slice. |
| `screens-inquiry` | 7,236 | 14,903 | 1 | 4 | RESHAPE | 5 | ui/screens | 7.2K lines; travels with the inquiry slice, assistant panel later. |
| `screens-investigate` | 3,618 | 7,879 | 1 | 1 | DEFER | U | ui/screens | Each dimension's tools beside a question. Moved before the beta: every dimension is in it, and every capability must be reachable through the interface (§6 items 1, 15). |
| `screens-publish` | 3,796 | 5,541 | 1 | 0 | RESHAPE | 6 | ui/screens | Travels with the publication slice. |
| `screens-action` | 5,289 | 6,813 | 1 | 1 | DEFER | action | ui/screens |  |
| `control-plane` | 3,006 | 22,760 | 1 | 34 | REDESIGN | 1 | kernel/ops | The HTTP door. 22.8K test lines against 3K of source, most of them whole-product walks. |
| `plane` | 371 | 8,225 | 0 | 24 | REDESIGN | 1 | app/plane | Composition root; should stay a few hundred lines. |
| `installer-steps` | 2,182 | 2,697 | 1 | 3 | DEFER | dist | dist/installer | Lifts when distribution comes. |
| `installer` | 3,277 | 7,174 | 0 | 7 | DEFER | dist | dist/installer | Already its own package. |
| `site` | 468 | 618 | 0 | 2 | DEFER | dist | dist/site | Trivial lift. |
| `stewards` | 879 | 853 | 0 | 2 | DEFER | dist | dist/stewards | Moved before the beta, into the distribution wave (§6 item 79): the civicsmith.org listing it polices ships with the site in distribution (spec 15 rule 86), and the stewards' address is named (K5298, 26 October 2026), so whether the beta is a public release no longer decides it. It runs apart from every team's copy, with its own database, and needs only wave 1 modules. |
| `journey-check` | 3,613 | 2,841 | 0 | 1 | RESHAPE | 7 | e2e/journeys | End-to-end walk; grows one journey per slice. |

## 5. Assets that are not code

| Asset | Size | Proposal |
|---|---|---|
| `docs/architecture/` canon | 25 files, 19K lines | The most valuable thing in the repo. Distil into one product brief plus one spec per construct, with ruling ids and amendment history removed. Keep the originals in the old repo. |
| `build/requirements/<module>.md` | 179 files, 27K lines | Mine for behaviour when a module's turn comes. Do not carry: each line is tied to old boundaries and its own history. |
| Bob's product rulings (`build/rulings-product/`, DEC series) | 9 subject files | Fold the ones still in force into the construct specs as plain statements. `PRINCIPLES.md` is a first digest of the founding ones; it does not replace reading them. |
| `docs/development/ux-substrate/` and `words.json` | 133 files | Carry as design input to the interface edge. |
| Old tests | 640K lines | An oracle, not cargo. Run the relevant ones against a lifted module once, then write fewer tests named for behaviour. The 425 files named for a tranche and the 62 that boot the whole plane do not carry. |
| `build/rulings.md`, `build/plan/next.md`, and design lanes under `build/plan/` | part of about 12,000 files | Not all history. They hold live product decisions: the storage and scale rulings and service levels (`lane-performance`), the multi-AI design (`lane-ai-design`), and open items such as what happens when a record fills. Mine them for Bob's rulings on the product; leave the process records. |
| `build/jobs`, `process/`, and the process records in `build/plan` | most of those 12,000 files | Stay in the old repo as history. |
| `docs/development/measurements/` | 76 files | Keep reachable: these are facts about real documents and platform limits that were expensive to learn. |
| Fixtures (PDFs, spreadsheets, captured pages) | several hundred files | Carry only those a ported test uses. |

## 6. Decisions and open calls

**Where an item is.** Each item has a file of its own, `rulings/NNN.md`, with its number in three digits: "§6 item 7" is [`rulings/007.md`](rulings/007.md), and "§6 item 372 (6)" is part (6) of [`rulings/372.md`](rulings/372.md). This section is their index: number, title, date (all 2026), and who decided it. The file is the record. To search every item, search the folder (`grep -rn <word> docs/harvest/rulings`). Where an item states no date, the index gives that of the work it records. Where a heading and a line differ on who decided or when, the line holds. There is no item 307. Under item 528, items 484, 492, 501 and 517 were removed, and 482, 483, 486, 488 to 490, 494, 496, 497, 510, 515, 521, 523 and 525 to 527 were cut; their numbers aren't used again, and Git keeps the texts.

**A new item** (from item 384 on) is one new file and one line here, after the highest number. Aim for 1,200 characters: Bob's exact words, what he was asked, readings marked as such, and the main tradeoff. Longer reasoning stays in the unit's report, which the item names. Take the number from the discussion session first. An item already recorded is not shortened or reworded; a later item corrects it.

### Decided by Bob (16 December)

- **1** [The assistant](rulings/001.md). 16 December, Bob
- **2** [Declared bias](rulings/002.md). 16 December, Bob
- **3** [File safety](rulings/003.md). 16 December, Bob
- **4** [One authority package](rulings/004.md). 16 December, Bob
- **5** [Narrow interfaces; tables private by default](rulings/005.md). 17 December, Bob
- **6** [The assistant package has four jobs](rulings/006.md). 17 December, Bob
- **7** [The capture gate](rulings/007.md). 17 December, Bob
- **8** [File safety tools are chosen by the team](rulings/008.md). 17 December, Bob
- **9** [Work routing lives in the kernel](rulings/009.md). 17 December, Bob
- **10** [Anthropic is one provider of the multi-AI design](rulings/010.md). 17 December, Bob
- **11** [Laws, standards, policies and judgments: a shared core with thin layers](rulings/011.md). 17 December, Bob
- **12** [Storage is re-derived with the architecture](rulings/012.md). 17 December, Bob
- **13** [Storage starting position](rulings/013.md). 17 December, Bob
- **14** [Background search is acceptable](rulings/014.md). 17 December, Bob
- **15** [Every dimension is in before the beta](rulings/015.md). 17 December, Bob
- **16** ["Norm"](rulings/016.md). 17 December, Bob
- **17** [Understanding](rulings/017.md). 17 December, Bob
- **18** [Corpus export is in the first spine](rulings/018.md). 17 December, Bob
- **19** [An AI's judgment may not stand on its own](rulings/019.md). 17 December, Bob
- **20** [Evidence and reasoning are parties to the relationship](rulings/020.md). 17 December, Bob
- **21** [The split is designed before the kernel contracts](rulings/021.md). 17 December, Bob
- **22** [The record is as global as it can be](rulings/022.md). 17 December, Bob
- **23** [Evidence and reasoning gate what enters a work product](rulings/023.md). 17 December, Bob
- **24** [The assistant and action are in the beta](rulings/024.md). 17 December, Bob
- **25** [The write path commits in the owning scope](rulings/025.md). 17 December, Bob
- **26** [The first exposure cases are decided as the work reaches them](rulings/026.md). 17 December, Bob
- **27** [Time and money come before inquiry;](rulings/027.md). 17 December, Bob
- **28** [Measurement discipline](rulings/028.md). 17 December, Bob
- **29** [A project is a focus on the record, not a container for part of it](rulings/029.md). 17 December, Bob
- **30** [A published case stands by itself](rulings/030.md). 17 December, Bob
- **31** [Cases are imported read-only](rulings/031.md). 17 December, Bob
- **32** [Confidential sources and projects are supported until publication](rulings/032.md). 17 December, Bob
- **33** [The declared bias is shown in a published case as a disclosure](rulings/033.md). 17 December, Bob
- **34** [Case import is in the beta](rulings/034.md). 17 December, Bob
- **35** [Distribution is in the beta](rulings/035.md). 17 December, Bob
- **36** [Design Requirement 12 evolves](rulings/036.md). 17 December, Bob
- **37** [One extra hop per call at level 2](rulings/037.md). 17 December, Bob
- **38** [A project's default focus is tuned on real investigations](rulings/038.md). 17 December, Bob
- **39** [Traversal and search start with the narrowest option](rulings/039.md). 17 December, Bob
- **40** ["Dimension"](rulings/040.md). 17 December, Bob
- **41** [Standards and policies are dimensions of their own](rulings/041.md). 17 December, Bob

### Decided by Bob after the spec verification (17 December)

Bob ruled on the nine canon contradictions in `../specs/OPEN-QUESTIONS.md` part 1 "as recommended", and answered four of its open questions. The recommendation each ruling adopts is quoted in full in that file.

- **48** [Who takes part](rulings/048.md). 17 December, Bob
- **49** [The override and "send anyway"](rulings/049.md). 17 December, Bob
- **50** [Gate 1](rulings/050.md). 17 December, Bob
- **51** [The stewards](rulings/051.md). 17 December, Bob
- **52** [The producing team](rulings/052.md). 17 December, Bob
- **53** [Constrained endpoints](rulings/053.md). 17 December, Bob
- **54** [A workbook is a calculation](rulings/054.md). 17 December, Bob
- **55** [A combined measure](rulings/055.md). 17 December, Bob
- **56** [The domain's fourth verdict, `undetermined`](rulings/056.md). 17 December, Bob
- **57** [What publication opens](rulings/057.md). 17 December, Bob
- **58** [Analysis is a dimension](rulings/058.md). 17 December, Bob
- **59** [Contracts are a dimension](rulings/059.md). 17 December, Bob
- **60** ["Team", not "group"](rulings/060.md). 17 December, Bob
- **61** [Rulings asked for and never given](rulings/061.md). 17 December, Bob

### Decided by Bob on the questions the rulings raised (17 December)

Bob ruled on `../specs/OPEN-QUESTIONS.md` part 2 "as recommended", except item 2.2.1, which he gave in his own words.

- **62** [Looks inside a hidden project are fenced](rulings/062.md). 17 December, Bob
- **63** [No credence, reputation or trust score](rulings/063.md). 17 December, Bob
- **64** [Every credential minted for live verification is minted locked to scratch](rulings/064.md). 17 December, Bob
- **65** [Advancing and stopping an escalation have their own refusal sentences](rulings/065.md). 17 December, Bob
- **66** [What a hidden project's publisher may open](rulings/066.md). 17 December, Bob
- **67** [The publisher](rulings/067.md). 17 December, Bob
- **68** [An escalation's opener must have joined the determination's project](rulings/068.md). 17 December, Bob
- **69** [People who are not members reach the record through an inbox](rulings/069.md). 17 December, Bob
- **70** [Website keys and join links](rulings/070.md). 17 December, Bob
- **71** [A combined measure may order things other than people](rulings/071.md). 17 December, Bob
- **72** [Listing and withdrawal](rulings/072.md). 17 December, Bob
- **73** [A reading guide](rulings/073.md). 17 December, Bob
- **74** [Contracts get their own spec](rulings/074.md). 17 December, Bob
- **75** [The readings applied under recency](rulings/075.md). 17 December, Bob
- **76** [A body's own measurable target is a policy](rulings/076.md). 6 October, Bob
- **77** [A contract's deadline is a commitment](rulings/077.md). 17 December, Bob
- **78** [Franchises, grants, memoranda of understanding and settlement agreements are contracts](rulings/078.md). 17 December, Bob

### Decided by Bob on the map revision's questions (17 December)

Bob ruled on the eight questions in `MAP-QUESTIONS.md` "as recommended". The recommendation each ruling adopts is stated in full there, with its evidence in `../specs/verification/MAPQ-*.md`.

- **79** [The stewards' service is in the beta](rulings/079.md). 26 October, Bob
- **80** [Obligations are a dimension package of their own](rulings/080.md). 17 December, Bob
- **81** [Local facts are in S1](rulings/081.md). 17 December, Bob
- **82** [The modules after the beta, placed](rulings/082.md). 17 December, Bob
- **83** [Every AI call passes the assistant package's one seam](rulings/083.md). 17 December, Bob
- **84** [A contract that commits a body to a standard](rulings/084.md). 17 December, Bob
- **85** [The contracts package's record](rulings/085.md). 17 December, Bob
- **86** [The wave names M and C](rulings/086.md). 17 December, Bob

### Decided by Bob on the development process and the canon index (18 December)

Bob's words are quoted from the session of 17-18 December 2026; the research behind them is in `../lessons/`.

- **87** [Superpowers is not adopted](rulings/087.md). 18 December, Bob
- **88** [The harvest map is the source of truth for the architecture](rulings/088.md). 18 December, Bob
- **89** [The canon is indexed before porting starts](rulings/089.md). 18 December, Bob
- **90** [No pilot and no placement measurement](rulings/090.md). 18 December, Bob
- **91** [The indexes are in a database, hosted on Cloudflare](rulings/091.md). 18 December, Bob
- **92** [The sequence](rulings/092.md). 18 December, Bob

### Decided by Bob on the canon's organization and the gates (18 December)

- **93** [The canon tree's organization is locked in](rulings/093.md). 18 December, Bob
- **94** [The gates are adopted](rulings/094.md). 18 December, Bob
- **95** [A background audit during a build](rulings/095.md). 18 December, Bob
- **96** [The audit is optional](rulings/096.md). 18 December, Bob
- **97** [The index design's open points](rulings/097.md). 18 December, Bob
- **98** [The empty tree, as recommended](rulings/098.md). 18 December, Bob
- **99** [The population plan, as recommended](rulings/099.md). 18 December, Bob
- **100** [Operational principle 7 names no community](rulings/100.md). 18 December, Bob
- **101** [An administrator records a pattern's false-alarm rate](rulings/101.md). 18 December, Bob
- **102** [The vocabulary of relationship kinds stays closed](rulings/102.md). 18 December, Bob
- **103** [Expunging reaches history](rulings/103.md). 18 December, Bob
- **104** [A member's grade letter, where a rule allows one, is bounded by a ceiling the record computes](rulings/104.md). 18 December, Bob
- **105** [An AI credential's principal may be the team or a member](rulings/105.md). 19 December, Bob
- **106** [One notice goes to each holder for each pairing of a reference and a newer capture](rulings/106.md). 19 December, Bob
- **107** [Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone](rulings/107.md). 19 December, Bob
- **108** [A mixed document's cap is undetermined unless every part is measured](rulings/108.md). 19 December, Bob
- **109** [A member joined to the project declares, changes or withdraws its bar, with a reason](rulings/109.md). 19 December, Bob
- **110** [A hunch carries no grade and counts for nothing in any strength reading](rulings/110.md). 19 December, Bob
- **111** [Counts of a member's leads and of indeterminate-marker reads are not published; the log's other tallies are narrowed only by the fence](rulings/111.md). 19 December, Bob
- **112** [A session never plants a request: the assistant proposes one and a member writes it](rulings/112.md). 19 December, Bob
- **113** [Members see the classes as "To do", "Noticed" and "Status", and "obligation" is kept for a public body's duty](rulings/113.md). 19 December, Bob
- **114** [A second audience costs a new kind of output act and a rendering, never a field on the case](rulings/114.md). 19 December, Bob
- **115** [A task goes to an active owner of a project the document bears on, else to an administrator, else it is unassigned](rulings/115.md). 19 December, Bob
- **116** [Multiple platforms; none essential](rulings/116.md). 19 December, Bob
- **117** [No figure is shown as measured before it is measured; an unmeasured level is offered with its figures marked not yet measured](rulings/117.md). 19 December, Bob
- **118** [Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way](rulings/118.md). 19 December, Bob
- **119** [Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands](rulings/119.md). 19 December, Bob
- **120** [Authority is assigned at capture where it can be; otherwise marked for a person or an AI](rulings/120.md). 19 December, Bob

### Decided by Bob on the coding standard and the indexes (18 and 19 December)

The proposal and the research are `../engineering/CODING-STANDARD-PROPOSAL.md` and `../engineering/INDEXING-RESEARCH.md`. The proposal's eight decisions were ruled "as recommended" (items 127-134); the research's seven "as recommended" in items 126 and 135-140.

- **121** [What the coding standard must meet](rulings/121.md). 18 December, Bob
- **122** [Consistency by process, not cross-checks](rulings/122.md). 19 December, Bob
- **123** [Turborepo, with its cache in Bob's Cloudflare account](rulings/123.md). 19 December, Bob
- **124** [Consistency rests on a rigorously followed process](rulings/124.md). 19 December, Bob
- **125** [The port and the work after it are two processes](rulings/125.md). 19 December, Bob
- **126** [Cross-package uses are made visible by the kernel's own calls](rulings/126.md). 19 December, Bob
- **127** [TypeScript, strict](rulings/127.md). 19 December, Bob
- **128** [A test is rerun only when its inputs change](rulings/128.md). 19 December, Bob
- **129** [Biome](rulings/129.md). 19 December, Bob
- **130** [When code owes a citation](rulings/130.md). 19 December, Bob
- **131** [The tier-order check is kept](rulings/131.md). 19 December, Bob
- **132** [Three of §2's proposals join the standard](rulings/132.md). 19 December, Bob
- **133** [Where the standard lives](rulings/133.md). 19 December, Bob
- **134** [The proposal's supersessions](rulings/134.md). 19 December, Bob
- **135** [Citations attach to declarations, not lines](rulings/135.md). 19 December, Bob
- **136** ["Needs building" means some package `implements` the entry](rulings/136.md). 19 December, Bob
- **137** [Coverage is computed on demand](rulings/137.md). 19 December, Bob
- **138** [The indexes are built by a small extraction of our own in `canon`](rulings/138.md). 19 December, Bob
- **139** [The viewer shows each entry's citations and coverage](rulings/139.md). 19 December, Bob
- **140** [Update notices](rulings/140.md). 19 December, Bob
- **141** [Only a hunch the case leans on holds its publication](rulings/141.md). 19 December, Bob
- **142** [Recording the team's web domain is an administrator's act](rulings/142.md). 19 December, Bob
- **143** [A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed](rulings/143.md). 19 December, Bob
- **144** ["Precedes" is a cited order a member records only where the dates leave the order undetermined](rulings/144.md). 19 December, Bob
- **145** [Detectors run on their own only where switched on for a project; off until a member taking part switches one on](rulings/145.md). 19 December, Bob
- **146** [Members see "obligation" for a duty or a prohibition, and "power" for what an office may do](rulings/146.md). 19 December, Bob
- **147** [A connection's one letter is the weaker end's, held as the first part, each end in the second](rulings/147.md). 19 December, Bob
- **148** [Until reading figures from PDFs is measured and passed, a PDF figure enters as a typed transcription attested by a second member](rulings/148.md). 19 December, Bob
- **149** [A pattern's result is labelled the machine's, in the hypothesis layer, shown as "Noticed", and switchable off per project](rulings/149.md). 19 December, Bob
- **150** [A shared script is approved by the importing team before use](rulings/150.md). 19 December, Bob
- **151** [The mark: the wordmark with a plumb bob](rulings/151.md). 19 December, Bob
- **152** [Suggested options come from reasoning over the matter, the profile's routes and the team's earlier plans; there is no fixed catalogue](rulings/152.md). 19 December, Bob
- **153** [Supply a source login so a refused capture can succeed](rulings/153.md). 19 December, Bob
- **154** [Connect your own AI account](rulings/154.md). 19 December, Bob
- **155** [If your team will pay for the assistant, choose “Your team, with one API key” and paste the key](rulings/155.md). 19 December, Bob
- **156** [A project scope, one per project, holds the project's own thinking](rulings/156.md). 19 December, Bob
- **157** [The id ledger stays in the head, and an id is minted before the commit that uses it](rulings/157.md). 19 December, Bob
- **158** [`fleet/agent`: the assistant's worker, and the one seam every model turn passes](rulings/158.md). 19 December, Bob
- **159** [Mission and the stance](rulings/159.md). 19 December, Bob
- **160** [Evolves through documented practice and broad consensus](rulings/160.md). 19 December, Bob
- **161** [One citation form, everywhere](rulings/161.md). 19 December, Bob
- **162** [The title travels with the key](rulings/162.md). 19 December, Bob
- **163** [Comments never restate the canon](rulings/163.md). 19 December, Bob
- **164** [Every contract item is documented where it is declared](rulings/164.md). 19 December, Bob
- **165** [No process text, no old ids and no `TODO` in comments](rulings/165.md). 19 December, Bob
- **166** [Tests cite what they prove](rulings/166.md). 19 December, Bob
- **167** [Entries that govern a whole package are cited once, in its `CLAUDE.md`](rulings/167.md). 19 December, Bob
- **168** [Ported code is recommented, not lifted](rulings/168.md). 19 December, Bob
- **169** [Where the commenting standard lives](rulings/169.md). 19 December, Bob
- **170** [The assistant may request capture of any public address it discovered while working the question](rulings/170.md). 19 December, Bob
- **171** [Detectors, patterns and interest checks run by default in every project; a member taking part may switch any one off](rulings/171.md). 20 December, Bob
- **172** [Bias is declared](rulings/172.md). 20 December, Bob
- **173** [Keys](rulings/173.md). 20 December, Bob
- **174** [Every published work product carries the standard metadata](rulings/174.md). 20 December, Bob
- **175** [Development releases may be signed under a separate test key that only a test instance accepts](rulings/175.md). 20 December, Bob
- **176** [An outcome is graded once as an event, a notice or routine, and whether it is meaningful is derived from that grade](rulings/176.md). 20 December, Bob
- **177** [A document over the measured size bound is recorded as text undetermined, never silently truncated](rulings/177.md). 20 December, Bob
- **178** [Get ready: a plain guide, one numbered step each, with a button to the exact provider page](rulings/178.md). 20 December, Bob
- **179** [A format the system cannot read is still captured, and the record says its content could not be inspected](rulings/179.md). 20 December, Bob
- **180** [Civicsmith's own words are written in American English](rulings/180.md). 20 December, Bob
- **181** [Retitled citations are rewritten lazily, with the next change to the package](rulings/181.md). 20 December, Bob
- **182** [Refusal codes are listed once, in the contract's type](rulings/182.md). 20 December, Bob
- **183** [The key list in a package's `CLAUDE.md` is generated by `canon`](rulings/183.md). 20 December, Bob
- **184** [Merging a branch raises any notices it missed](rulings/184.md). 20 December, Bob
- **185** [`canon from <old id or passage>` finds the entries recorded as coming from it](rulings/185.md). 20 December, Bob
- **186** [Every code has words, by construction](rulings/186.md). 20 December, Bob
- **187** [Every change to a package's tables ships with its migration](rulings/187.md). 20 December, Bob
- **188** [Comment-only edits rerun tests, for now](rulings/188.md). 20 December, Bob
- **189** [Logs carry codes, keys, ids and measured numbers only](rulings/189.md). 20 December, Bob
- **190** [Stale citation titles are found by one database query](rulings/190.md). 20 December, a session, under Bob's delegation
- **191** [A merge is not halted for the notices it raises](rulings/191.md). 20 December, a session, under Bob's delegation
- **192** [The repository may be public, and protections are added only against sessions' shortcomings, never at a meaningful cost to velocity](rulings/192.md). 20 December, Bob
- **193** [Documents reach `main` through pull requests, merged automatically once `ci` passes](rulings/193.md). 20 December, Bob
- **194** [The repository's rules, applied by Bob in GitHub's web interface](rulings/194.md). 20 December, Bob applied them; a session's record
- **195** [Themes are held by `substrate/ties`](rulings/195.md). 20 December, Bob
- **196** [Machine-proposed readings and connections are split by entry](rulings/196.md). 20 December, Bob
- **197** [The audit is held by `kernel/record`](rulings/197.md). 20 December, Bob
- **198** [Members are treated like anyone else as subjects; their declared ties are ordinary ties in `substrate/organisations`](rulings/198.md). 20 December, Bob
- **199** [The skills](rulings/199.md). 20 December, Bob
- **200** [Every tier is stable before the tier above it is ported](rulings/200.md). 20 December, Bob
- **201** [The old code is a reference for how, in every mode](rulings/201.md). 20 December, Bob
- **202** [A package may depend on packages in its own tier, without a cycle; the port is gated by dependency level](rulings/202.md). 20 December, Bob

### Decided on the kernel survey and the port's order (21 December)

- **203** [`kernel/ops` owns the call's shapes; authority and credentials plug into it](rulings/203.md). 21 December, a session, under Bob's delegation
- **204** [`kernel/instance` holds only which team and which profiles](rulings/204.md). 21 December, a session, under Bob's delegation
- **205** [`kernel/store`'s contract names the five scopes now](rulings/205.md). 21 December, a session, under Bob's delegation
- **206** [Scheduler consumers register themselves, each stating its own due and phase; one alarm, each registration naming its scope](rulings/206.md). 21 December, a session, under Bob's delegation
- **207** [The foundations are ported first](rulings/207.md). 21 December, Bob
- **208** [Technical questions are decided by the session; only product, values, trust, Foundation and rulings questions go to Bob](rulings/208.md). 21 December, Bob

### Decided by the session under item 208 (21 December)

The technical questions the foundations' port and the kernel's contracts raised, each routed by item 208's line, decided, checked blind by a second agent (fifteen challenged; six moved to Bob in whole or part, nine corrected), folded and answered. Seventeen questions remain open for Bob.

- **209** [The signature statements guard only the line's shape; the notice and docket packages judge that an id is a real record id](rulings/209.md). 21 December, a session, under Bob's delegation
- **210** [No module-level memo in a foundation; the composition root gives combine a request-scoped memo](rulings/210.md). 21 December, a session, under Bob's delegation
- **211** [The record keeps bundle tables in every scope, and a package's handle may join a transaction open in the same scope](rulings/211.md). 21 December, a session, under Bob's delegation
- **212** [Two to six words binds a new slug; an id already written is read whatever its slug's length](rulings/212.md). 21 December, a session, under Bob's delegation
- **213** [Each rule of Writers, callers and leases is implemented by the package that can enforce it](rulings/213.md). 21 December, a session, under Bob's delegation
- **214** [SQL written through the handle's tag meets the rule; the title reads "no package issues SQL directly"](rulings/214.md). 21 December, a session, under Bob's delegation
- **215** [Gated deletion is implemented by kernel/record; the store keeps the accretive store, expunging, tombstones, purge and holds](rulings/215.md). 21 December, a session, under Bob's delegation
- **216** [Annotation rules are implemented by kernel/record; the store keeps the append-only primitives](rulings/216.md). 21 December, a session, under Bob's delegation
- **217** [Producing-team rules are implemented by kernel/instance and kernel/record; the grammar keeps the front-matter grammar](rulings/217.md). 21 December, a session, under Bob's delegation
- **218** [`kernel/instance` owns the team's time zone, beside its profiles](rulings/218.md). 21 December, a session, under Bob's delegation
- **219** [Sight carries a second list: the projects the caller sees only as a skeleton](rulings/219.md). 21 December, a session, under Bob's delegation
- **220** [Issuing and withdrawing a member's one-time reset link is on an administrator's closed list](rulings/220.md). 21 December, a session, under Bob's delegation
- **221** [slice/inquiry keeps a project's selection in the project scope and implements the focus](rulings/221.md). 21 December, a session, under Bob's delegation
- **222** [A team's active profiles combine by union of lists; a fact they disagree on is withheld as undetermined](rulings/222.md). 21 December, a session, under Bob's delegation
- **223** [The engine's `due` answers four basis kinds; the other side's stated deadline stays with an action's clocks](rulings/223.md). 21 December, a session, under Bob's delegation
- **224** [EDTF seasons 21-24 are read as the union of the northern meteorological and astronomical bands, until a southern profile is held](rulings/224.md). 21 December, a session, under Bob's delegation
- **225** [Where a source leaves an extension's start open, both readings are counted and the due is uncertain](rulings/225.md). 21 December, a session, under Bob's delegation
- **226** [The trace belongs to answers counted on a rule or read from a profile; value operations stay bare, and a caller that stores one records the versions](rulings/226.md). 21 December, a session, under Bob's delegation
- **227** [The operator's bearer token reaches the ops as a fifth class, the operator's; a probe's class is left open](rulings/227.md). 21 December, a session, under Bob's delegation
- **228** [What an act needs is published per object as the refusals the act's own checks find; argument-dependent refusals come from the dry run](rulings/228.md). 21 December, a session, under Bob's delegation
- **229** [The website key and the join link reach the ops through the stranger's class, checked by the invitation op as arguments](rulings/229.md). 21 December, a session, under Bob's delegation
- **230** [The scheduler's memory is one value beside the alarm, kept by kernel/store and reached through the store's handle](rulings/230.md). 21 December, a session, under Bob's delegation
- **231** [The one accepting act is one shape, which each receiving package offers as its own act](rulings/231.md). 21 December, a session, under Bob's delegation
- **232** [Find's read shape is designed with `slice/find`'s contract and added to kernel/dimension then](rulings/232.md). 21 December, a session, under Bob's delegation
- **233** [A dimension's relationship kinds are a closed list of their own, registered with kernel/dimension, apart from the record's edge kinds](rulings/233.md). 21 December, a session, under Bob's delegation
- **234** [Each package that registers a dimension also implements the dimensions' Shared rules](rulings/234.md). 21 December, a session, under Bob's delegation
- **235** [Each package that registers a scheduler consumer also implements the rules of recovery and of a consumer's work](rulings/235.md). 21 December, a session, under Bob's delegation
- **236** [The rules on the assistant's work that bind other packages are implemented by those packages, child by child](rulings/236.md). 21 December, a session, under Bob's delegation
- **237** [tokens.mjs goes to kernel/credentials and store-place.mjs to kernel/store; the platform figures become measured Platform facts; the capped child uses 128 MB](rulings/237.md). 21 December, a session, under Bob's delegation
- **238** [The alpha figure only bounds inline reading and never refuses a file; a light kind over its inline figure is read in the background](rulings/238.md). 21 December, a session, under Bob's delegation
- **239** [Published size limits count a megabyte as 2^20 bytes, and a file's size is stated in the same unit as its limit](rulings/239.md). 21 December, a session, under Bob's delegation
- **240** [The frozen clock, the CPU limit and the CPU cut become measured Platform entries](rulings/240.md). 21 December, a session, under Bob's delegation
- **241** [ZIP is among the archives opened on capture](rulings/241.md). 21 December, a session, under Bob's delegation
- **242** [Civicsmith recognizes an OpenDocument package strictly; a ZIP that claims no type is a plain ZIP, one that claims a type it does not prove is undetermined](rulings/242.md). 21 December, a session, under Bob's delegation

### Re-read under item 243 (21 December)

- **243** [Before a question goes to Bob, the session checks whether it can answer it properly itself](rulings/243.md). 21 December, Bob
- **244** [Installed copies only verify a release; the release signer never ships](rulings/244.md). 21 December, a session, under Bob's delegation
- **245** [The recovery key stays trusted; 'a second key' means a second release key](rulings/245.md). 21 December, a session, under Bob's delegation
- **246** [A hop's confidence is its evidence and its binding, with no scale of its own](rulings/246.md). 21 December, a session, under Bob's delegation
- **247** [Weight is its three parts side by side, never combined, read by one shared function](rulings/247.md). 21 December, a session, under Bob's delegation
- **248** [A cross-check against a posted copy is a member's recorded act, called corroboration](rulings/248.md). 21 December, a session, under Bob's delegation
- **249** [The scheduler sees every project; a team AI credential sees only the team-wide record](rulings/249.md). 21 December, a session, under Bob's delegation
- **250** [Only administrators correct the team's time zone after the founder sets it](rulings/250.md). 21 December, a session, under Bob's delegation
- **251** [Joined participants holding contribute change a project's selection, each change their act](rulings/251.md). 21 December, a session, under Bob's delegation
- **252** [A profile fact's basis is a dated reading of its source or the entry recording its ruling](rulings/252.md). 21 December, a session, under Bob's delegation
- **253** [A time rule is due for re-reading 12 months after its source was read, and still applies once due](rulings/253.md). 21 December, a session, under Bob's delegation
- **254** [An act with no rung states one of four grounds: machinery, who may act, your own settings, an observation](rulings/254.md). 21 December, a session, under Bob's delegation
- **255** [No bearer token in a member's name reaches the ops, for now](rulings/255.md). 21 December, a session, under Bob's delegation
- **256** [Asked-for work goes to a member first; the assistant works only in a run a member started](rulings/256.md). 21 December, a session, under Bob's delegation
- **257** [A dimension's facts are graded on three scales: capture, connection and testimony](rulings/257.md). 21 December, a session, under Bob's delegation
- **258** [JSON and XML count as text, at 100 MB](rulings/258.md). 21 December, a session, under Bob's delegation
- **259** [A macro project is read for names only and never run](rulings/259.md). 21 December, a session, under Bob's delegation
- **260** [A text whose encoding is unnamed is read from its bytes and recorded as assumed](rulings/260.md). 21 December, Bob
- **261** [The kernel's contracts are approved by the session, and merged](rulings/261.md). 21 December, Bob
- **262** [Packages that run in Workers are tested in workerd through Miniflare 5, driven from `node:test`](rulings/262.md). 21 December, a session, under Bob's delegation
- **263** [`kernel/grammar`'s building decisions](rulings/263.md). 21 December, a session, under Bob's delegation
- **264** [`kernel/store`'s building decisions](rulings/264.md). 21 December, a session, under Bob's delegation
- **265** [`kernel/ops`'s building decisions](rulings/265.md). 21 December, a session, under Bob's delegation
- **266** [Level 3's building decisions: `kernel/record`, `authority`, `instance`, `dimension`, `work` and `scheduler`](rulings/266.md). 21 December, a session, under Bob's delegation
- **267** [Level 4's decisions: `kernel/credentials` and `kernel/provenance`](rulings/267.md). 21 December, a session, under Bob's delegation
- **268** [A member's own hidden project is one nobody but its creator has ever joined](rulings/268.md). 21 December, Bob
- **269** [Level 4's completion choices](rulings/269.md). 21 December, a session, under Bob's delegation

### Decided on the substrate survey (21 December)

- **270** [The substrate's dependency levels, and how its cycles are cut](rulings/270.md). 21 December, a session, under Bob's delegation
- **271** [Foundations the substrate needs first, and one new foundation](rulings/271.md). 21 December, a session, under Bob's delegation
- **272** [Kernel contract changes the substrate needs](rulings/272.md). 21 December, a session, under Bob's delegation
- **273** [The substrate's design choices from the survey](rulings/273.md). 21 December, a session, under Bob's delegation

### Decided by Bob in the discussion session (21 December)

- **274** [A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum](rulings/274.md). 21 December, Bob
- **275** [A document's origin system: a member's declaration first, else a host the profiles measure as naming one origin, else undetermined](rulings/275.md). 21 December, Bob
- **276** [The kernel's changes for the substrate: the grade order and the restricted bundle's limits](rulings/276.md). 21 December, a session, under Bob's delegation
- **277** [A debt instrument is a contract; its debt-service schedule is money facts read over it](rulings/277.md). 21 December, Bob
- **278** [The substrate's contracts: the choices made writing, verifying and fitting them](rulings/278.md). 21 December, a session, under Bob's delegation
- **279** [Members' declared ties keep their narrow sight; a machine conflict check runs over them, and a member may disclose one to a project before publication](rulings/279.md). 21 December, Bob
- **280** [The substrate's contracts are approved by the session, and merged](rulings/280.md). 21 December, Bob
- **281** [Levels may overlap: a level's code may be written while the level below is still being checked; merging still waits for the gate](rulings/281.md). 21 December, Bob
- **282** [The kernel's follow-ups for the substrate: row-held facts, passages, the cascade's new causes, the team's fiscal year, the contribute read; and the open notices taken](rulings/282.md). 21 December, a session, under Bob's delegation
- **283** [The canon folds the substrate's contracts owe](rulings/283.md). 21 December, a session, under Bob's delegation
- **284** [The foundations the substrate needs, ported: `found/id-spaces`, `found/calc`, `found/court-citations`](rulings/284.md). 21 December, a session, under Bob's delegation
- **286** [The substrate's level 0: `traverse` and `entities`](rulings/286.md). 21 December, a session, under Bob's delegation
- **285** [Any jurisdiction's public sources are reached with no, or minimal, member or administrator intervention; the assistant, whichever provider runs it, meets a refusal constructively](rulings/285.md). 21 December, Bob
- **287** [A search or capture presents as the act of the member behind it](rulings/287.md). 21 December, Bob
- **288** [Public records are searched, identified and captured on a member's direction, sweeps included; the platform-terms limit is for private platforms](rulings/288.md). 21 December, Bob
- **289** [A private platform is gathered from only when legitimately signed in with a member's or the team's valid account](rulings/289.md). 21 December, Bob
- **290** [A private platform is used as journalists use it: searched to identify people, a profile's facts taken into the record, and what is used captured as evidence](rulings/290.md). 21 December, Bob
- **291** [The research is a person's; the tools are theirs](rulings/291.md). 21 December, Bob
- **292** [The substrate's level 1: `ties`, `time`, `contracts`](rulings/292.md). 21 December, a session, under Bob's delegation, in part Bob
- **293** [`kernel/record`: a row kind's resolver judges the call's context; reads reach every team-wide scope](rulings/293.md). 21 December, a session, under Bob's delegation
- **294** [`found/passages`' code](rulings/294.md). 21 December, a session, under Bob's delegation
- **295** [The level-1 follow-ups: contracts held from captured text where a body publishes no number; time's holidays due from 1 November](rulings/295.md). 21 December, a session, under Bob's delegation
- **296** [The substrate's level 2: `money`](rulings/296.md). 21 December, a session, under Bob's delegation
- **297** [The substrate's level 2: `norms`, the shape all four norms share](rulings/297.md). 21 December, a session, under Bob's delegation
- **298** [The substrate's level 3: the norm layers `law`, `standards`, `policies`, and a norms-core follow-up](rulings/298.md). 21 December, a session, under Bob's delegation
- **299** [The substrate's level 3: `organisations`](rulings/299.md). 21 December, a session, under Bob's delegation
- **300** [The substrate's level 4: `obligations`, `judgments`, and their follow-ups](rulings/300.md). 22 December, a session, under Bob's delegation
- **301** [The substrate's level 5: `analysis`, and `found/calc`'s points deferred to it](rulings/301.md). 22 December, a session, under Bob's delegation
- **302** [A layer's relation detail may name what it rests on, passages or events, and the core withholds each from a caller who may not see it](rulings/302.md). 22 December, the discussion session, under Bob's delegation
- **303** [The remaining foundations are ported in parallel with the substrate](rulings/303.md). 22 December, Bob
- **304** [Only the member who made a connection, attached a source or placed material in a theme withdraws it; an administrator does not](rulings/304.md). 22 December, Bob
- **305** [Three viewer answers of 21 December applied, and where a theme declarer's cover comes from](rulings/305.md). 21 December, Bob, in part the discussion session, under Bob's delegation
- **306** [The remaining foundations, first group: `found/readers-civic`, `found/text-chain`, `found/recognisers`](rulings/306.md). 22 December, a session, under Bob's delegation
- **308** [The last two foundations: `found/formats-pdf` and `found/html-capture`](rulings/308.md). 22 December, a session, under Bob's delegation
- **309** [Bob reads a plain-words summary of intake and the slices; the session approves their technical contracts](rulings/309.md). 22 December, Bob
- **310** [Intake and the slices, three questions: confidential material, a fetch whose member has left, and AI's part in a published case](rulings/310.md). 22 December, Bob
- **311** [The survey of intake and the slices: the packages, their levels, and what must change below them](rulings/311.md). 22 December, a session, under Bob's delegation
- **312** [The fleet's four workers that read files, and the document readers](rulings/312.md). 22 December, a session, under Bob's delegation
- **313** [Every way of connecting an AI account goes into the first build together: subscriptions, API keys and Cloudflare's built-in AI](rulings/313.md). 22 December, Bob
- **314** [Three entries brought into line with the contracts of `slice/basis` and `slice/case-document`](rulings/314.md). 22 December, a session, under Bob's delegation
- **315** [The slices' level 0: its technical questions, and the entries brought into line with its six contracts](rulings/315.md). 22 December, a session, under Bob's delegation
- **316** [The contracts of the published record: their technical questions, and the entries brought into line with them](rulings/316.md). 22 December, a session, under Bob's delegation
- **317** [PDFs over 64 MiB, and captures held in parts](rulings/317.md). 22 December, a session, under Bob's delegation
- **318** [`slice/basis` and `slice/case-document`: four technical questions of their code](rulings/318.md). 22 December, a session, under Bob's delegation
- **319** [Looks stay expungeable; the founder's choice and archive saves made exact; "in their own browser" brought up to date](rulings/319.md). 22 December, a session, under Bob's delegation
- **320** [The weekly seal's format is a package of its own, `slice/seal-format`; and a domain check our own pace holds back is no verdict](rulings/320.md). 22 December, a session, under Bob's delegation
- **321** [The kernel's and the substrate's second wave below the slices](rulings/321.md). 22 December, a session, under Bob's delegation
- **322** [Captures: one home for the same bytes in each circle of readers, and what a paid result's address keeps](rulings/322.md). 22 December, a session, under Bob's delegation
- **323** [File safety: a file from a bad site, a warning, a release taken back, a waiting file, and administrators' acts](rulings/323.md). 22 December, a session, under Bob's delegation
- **324** [The doorbell, the inbox and sources](rulings/324.md). 22 December, a session, under Bob's delegation
- **325** [Reading a document](rulings/325.md). 22 December, a session, under Bob's delegation
- **326** [A password asked again, and a proposal set aside](rulings/326.md). 22 December, a session, under Bob's delegation
- **327** [The rewordings items 311 and 321 left unfolded, and a postponed meeting](rulings/327.md). 22 December, a session, under Bob's delegation
- **328** [A published case and its checker](rulings/328.md). 22 December, a session, under Bob's delegation
- **329** [What of this is Bob's, and the readers' three questions](rulings/329.md). 22 December, a session, under Bob's delegation
- **330** [Nothing in the canon speaks of AI programs outside Civicsmith](rulings/330.md). 22 December, Bob
- **331** [What intake needs below it: redacted copies, archives, several homes for the same bytes, the security level, and what a removal tells](rulings/331.md). 22 December, a session, under Bob's delegation
- **332** [An AI token is a secret Civicsmith's software never has access to; and the first use of a token tells the provider's AI how it was entered and will be used](rulings/332.md). 22 December, Bob
- **333** [A subscription connects through its provider's own program wherever the provider has one; the keyholder serves the rest](rulings/333.md). 22 December, Bob
- **334** [No written answer from a provider is waited for where its published conditions are met; the Assistant is developed on providers other than Anthropic](rulings/334.md). 22 December, Bob
- **335** [OpenAI is Civicsmith's founding AI provider](rulings/335.md). 22 December, Bob
- **336** [The research on AI providers covers what each one's terms open and limit, by one standard, objectively](rulings/336.md). 22 December, Bob
- **337** [Civicsmith's own fetches can be made signed in, on sites with a sign-in form included; and the lower grade of what a browser extension brings in is kept](rulings/337.md). 22 December, Bob
- **338** [The published record's code](rulings/338.md). 22 December, a session, under Bob's delegation
- **339** [Level 0's code](rulings/339.md). 22 December, a session, under Bob's delegation
- **340** [Content, monitoring, sweeps, finding, following and questions: the contracts and their folds](rulings/340.md). 22 December, a session, under Bob's delegation
- **341** [A browser of the team's own, in a container, for signed-in fetches and page rendering; and logins a site sees as remembered](rulings/341.md). 22 December, Bob
- **342** [What the kernel, the readers, intake's contracts and the substrate decided on 22 December](rulings/342.md). 22 December, a session, under Bob's delegation
- **343** [A published case with an unnamed source carries only the timestamp asked after the day had ended](rulings/343.md). 22 December, a session, under Bob's delegation
- **344** [Budgets for each member on project and team AI accounts, and work going on with the member's next account](rulings/344.md). 22 December, Bob
- **345** [The browser's contract](rulings/345.md). 22 December, a session, under Bob's delegation
- **346** [Testing AIs: the gate, the tester, the list's service, and a program that scores](rulings/346.md). 22 December, a session, under Bob's delegation
- **347** [A test's key is kept by the keyholder, and the tester never holds one](rulings/347.md). 22 December, a session, under Bob's delegation
- **348** [Six answers given in the viewer: failed captures, sites with only `http`, leads in an export, the built-in AI's cost, withdrawing a team's guide, and the words of a published case](rulings/348.md). 22 December, Bob
- **349** [How AI accounts connect: the keyholder, the program host, and `slice/ai-accounts` on both](rulings/349.md). 22 December, a session, under Bob's delegation
- **350** [Procedure guides, expunging a guide, and the order of norms](rulings/350.md). 22 December, a session, under Bob's delegation
- **351** [Six more answers given in the viewer: deleting a published edition, grades in a search, redacted originals, confidential files and security companies, limiting material afterward, and Word and Excel before 1993](rulings/351.md). 22 December, Bob
- **352** [Public registers: the contract of `slice/registers`](rulings/352.md). 22 December, a session, under Bob's delegation
- **353** [What the packages below content, find, following and inquiry decided](rulings/353.md). 22 December, a session, under Bob's delegation
- **354** [The order in which the open notices are settled](rulings/354.md). 22 December, Bob
- **355** [A member may lend their own API account to a project](rulings/355.md). 22 December, Bob
- **356** [Putting a copy back, large archives, and very large documents](rulings/356.md). 22 December, a session, under Bob's delegation
- **357** [Five more answers given in the viewer: a browser tool, files no scanner can clear, a member who leaves, an order on a whole edition, and who requires privacy checks](rulings/357.md). 22 December, Bob
- **358** [What five contracts of intake and the slices decided: intake's next three, steps, contradictions, a case's drafts, and importing a case](rulings/358.md). 22 December, a session, under Bob's delegation
- **359** [Civicsmith's own browser tool is in the first build](rulings/359.md). 22 December, Bob
- **360** [What the open notices, the leaks of hidden rows and intake's capture decided, and four answers they left](rulings/360.md). 22 December, a session, under Bob's delegation
- **361** [Six more answers given in the viewer: the keyholder mechanism, which plans are offered, captured documents in a member's language, marks on Civicsmith's AI list, and support for litigation](rulings/361.md). 22 December, Bob
- **362** [Our own browser, in a container, as built](rulings/362.md). 22 December, a session, under Bob's delegation
- **363** [What seven units of AI accounts, exports, published cases, understanding and the docket decided](rulings/363.md). 22 December, a session, under Bob's delegation
- **364** [A limit on a lent AI account is on what teammates spend, not on the lender's own work](rulings/364.md). 22 December, the discussion session, under Bob's delegation
- **365** [The keyholder Civicsmith wrote counts as a "similar mechanism"](rulings/365.md). 22 December, Bob
- **366** [An order to delete one document is ground for deleting each edition that carries it](rulings/366.md). 22 December, the discussion session, from Bob's words in item 351
- **367** [Six more answers given in the viewer: a confidential source in a published case, limiting material a hidden project relies on, who gets in first after a copy is put back, waiting steps, the mark of a driven browser, and teams' names on test results](rulings/367.md). 22 December, Bob
- **368** [The contracts of projects and of preparing a case, and how the oldest Word and Excel files are read](rulings/368.md). 22 December, a session, under Bob's delegation
- **369** [Providers' own programs, with no token in our hands, as built](rulings/369.md). 22 December, a session, under Bob's delegation
- **370** [The keyholder itself starts and runs AI providers' own programs, so that no other program of ours can reach a sign-in](rulings/370.md). 22 December, Bob
- **371** [A later edition keeps a member's level of credit for the very same observation; and what "notes" a publisher may open](rulings/371.md). 22 December, the discussion session, under Bob's delegation
- **372** [What a published case says of a contradiction, the contracts of inquiry, operations, signing, determinations and action, how the keyholder runs providers' programs, and the assistant, AI accounts, filings, escalation and plans](rulings/372.md). 22 December, a session, under Bob's delegation
- **373** [Google is the default search tool; an administrator may change it, a member may choose their own, and an AI with a search of its own uses that](rulings/373.md). 22 December, Bob
- **374** [The assistant may ask for the capture of an address it found in a document the team already holds, unless the document is confidential](rulings/374.md). 22 December, Bob
- **375** [Limiting material afterward, sources and the inbox, fetching through the team's own browser, and Civicsmith's browser tool](rulings/375.md). 22 December, a session, under Bob's delegation
- **376** [Whether unattended work is allowed is a property of every supported plan, judged objectively; Civicsmith refuses it only where the terms unambiguously rule it out](rulings/376.md). 22 December, Bob
- **377** [Civicsmith's browser tool is listed in no browser's store until Bob confirms it is ready for general release](rulings/377.md). 22 December, Bob
- **378** [No plan is refused for unattended work at present: two blind readers found none whose terms unambiguously rule it out](rulings/378.md). 22 December, the discussion session, under Bob's delegation
- **379** [Whoever finds a question for Bob raises it in the canon viewer](rulings/379.md). 23 December, Bob
- **380** [When a member marks one of the assistant's answers right or wrong, the team keeps only the verdict and the cause of the error](rulings/380.md). 23 December, Bob
- **381** [After a team's copy is put back, the founder gets in first, but another present administrator may be named, with a reason](rulings/381.md). 23 December, Bob
- **382** [An AI with no search of its own searches the web with Exa, through the team's own Cloudflare account](rulings/382.md). 23 December, Bob
- **383** [The log keeps that the assistant searched the web, never the words it searched with](rulings/383.md). 23 December, Bob
- **384** [One file for each item of §6, and a handoff of one page](rulings/384.md). 23 December, Bob
- **385** [The second round against leaks, and a team's name on its test](rulings/385.md). 22 December, a session, under Bob's delegation
- **386** [Putting a team's copy back whole, as built](rulings/386.md). 23 December, a session, under Bob's delegation
- **387** [Unattended work as a property of every plan, keys given to providers' own programs, and nine more programs](rulings/387.md). 23 December, a session, under Bob's delegation
- **388** [Which package asks the engines that search the web, and how](rulings/388.md). 23 December, a session, under Bob's delegation
- **389** [How a team's copy put back asks who gets in first](rulings/389.md). 23 December, a session, under Bob's delegation
- **390** [How a captured file is judged fit to use, as built](rulings/390.md). 23 December, a session, under Bob's delegation
- **391** [The porting session starts its own successor at about half its context, to a depth of 6, and only one porting session works at a time](rulings/391.md). 23 December, Bob
- **392** [What a captured document contains, as built](rulings/392.md). 23 December, a session, under Bob's delegation
- **393** [The first drafts of the starter letters may be offered before review, labeled as needing competent review before filing, until a lawyer has reviewed them](rulings/393.md). 23 December, Bob
- **394** [The assistant searches the web freely, with words it read in confidential material too, and the screen says so](rulings/394.md). 23 December, Bob
- **395** ["If this finding holds, what could we do, and what else would have to be true?" waits until a team asks for it](rulings/395.md). 23 December, Bob
- **396** [What the record can cite, as built](rulings/396.md). 23 December, a session, under Bob's delegation; what (a) says of documents that donor rows came from is replaced by 399
- **397** [A run's web search in the log of looks, as built](rulings/397.md). 23 December, a session, under Bob's delegation
- **398** [A copy of a team's documents is made usable again by capture itself, and tells what it can't carry](rulings/398.md). 23 December, a session, under Bob's delegation
- **399** [A case is limited in what it uses and documents only by what the law dictates; donor lists are not held back](rulings/399.md). 23 December, Bob
- **400** [No phone number of a person is kept, and of a home address only the town, ZIP code and neighborhood](rulings/400.md). 23 December, Bob
- **401** [New files are scanned first, but a virus re-scan that is four weeks late gets a share of each batch](rulings/401.md). 23 December, Bob
- **402** [Standing intake, monitoring and sweeps, as built](rulings/402.md). 23 December, a session, under Bob's delegation
- **403** [Finding what the record holds, as built](rulings/403.md). 23 December, a session, under Bob's delegation
- **404** [Questions, their evidence and their conclusions, as built](rulings/404.md). 23 December, a session, under Bob's delegation
- **405** [A member's standing questions, as built](rulings/405.md). 23 December, a session, under Bob's delegation
- **406** [Following, as built](rulings/406.md). 23 December, a session, under Bob's delegation
- **407** [What a source tells of where people live, and the late re-scan's share, as built](rulings/407.md). 23 December, a session, under Bob's delegation
- **408** [The starter letters for Oakland, as built](rulings/408.md). 23 December, a session, under Bob's delegation
- **409** [An adapter for each way of a plan, and what else the assistant needs of AI accounts, as built](rulings/409.md). 23 December, a session, under Bob's delegation
- **410** [What import, limiting and expunging need below them, as built](rulings/410.md). 23 December, a session, under Bob's delegation
- **411** [Steps, as built](rulings/411.md). 23 December, a session, under Bob's delegation
- **412** [Drafts of a case and their readers, as built](rulings/412.md). 23 December, a session, under Bob's delegation
- **413** [Where the record disagrees with itself, as built](rulings/413.md). 23 December, a session, under Bob's delegation
- **414** [Who knows a withheld source, what shows a document genuine, and when a workbook's cell agrees, as built](rulings/414.md). 23 December, a session, under Bob's delegation
- **415** [The packages that make Civicsmith deployable move up, and start now](rulings/415.md). 23 December, Bob
- **416** [One cache of passed checks in Cloudflare, and a build process that doesn't run them again](rulings/416.md). 23 December, Bob
- **417** [A home address printed in a document is covered in a published case, unless a member leaves it visible and gives a reason](rulings/417.md). 23 December, Bob
- **418** [While a litigation hold covers a case, its draft and each saved version after it are kept; otherwise a draft keeps no history](rulings/418.md). 23 December, Bob
- **419** [What of the build system runs only when somebody asks, and what isn't built](rulings/419.md). 23 December, Bob
- **420** [A builder looks up the items of a contract that it uses, and doesn't read the whole](rulings/420.md). 23 December, Bob
- **421** [No new package work until the process updates are done; then the open notices, lowest tier first](rulings/421.md). 23 December, Bob
- **422** [No secret scanning by GitHub](rulings/422.md). 23 December, Bob
- **423** [Where Oakland's neighborhoods and council districts are, as built](rulings/423.md). 23 December, a session, under Bob's delegation
- **424** [Taking in another team's case, as built](rulings/424.md). 23 December, a session, under Bob's delegation
- **425** [A case's docket, as built](rulings/425.md). 23 December, a session, under Bob's delegation
- **426** [Public registers, as built](rulings/426.md). 23 December, a session, under Bob's delegation
- **427** [The assistant's worker, and an adapter for each AI provider, as built](rulings/427.md). 23 December, a session, under Bob's delegation
- **428** [The browser tool, as built](rulings/428.md). 23 December, a session, under Bob's delegation
- **429** [The composition root, as built](rulings/429.md). 23 December, a session, under Bob's delegation
- **430** [The words, as built](rulings/430.md). 23 December, a session, under Bob's delegation
- **431** [The interface: its shell, its look, its feed and its screens' division](rulings/431.md). 23 December, a session, under Bob's delegation
- **432** [How a release is made, and what installs it](rulings/432.md). 23 December, a session, under Bob's delegation
- **433** [What is covered in a published case, and drafts kept under a hold, as built](rulings/433.md). 23 December, a session, under Bob's delegation
- **434** [What rests on a document in the substrate, and a source's later row, as built](rulings/434.md). 23 December, a session, under Bob's delegation
- **435** [What a kept pass rests on, and who keeps it](rulings/435.md). 23 December, a session, under Bob's delegation
- **436** [How the agreed checks of the build are carried out](rulings/436.md). 23 December, a session, under Bob's delegation
- **437** [How the contract lookup reads a contract](rulings/437.md). 23 December, a session, under Bob's delegation
- **438** [A package's tests rest on the contracts beneath it; the walk is made once everything is built](rulings/438.md). 23 December, Bob
- **439** [No package reads another package's code, its tests included; and no check is added that Bob hasn't asked for](rulings/439.md). 23 December, Bob
- **440** [Fewer tests, one worker for a small unit, fewer notices and no build reports](rulings/440.md). 23 December, Bob
- **441** [An event at a home keeps its place as the document states it](rulings/441.md). 23 December, Bob
- **442** [That a member knows who a source is, is shown to that member and to whoever prepares a case](rulings/442.md). 23 December, Bob
- **443** [A team's template made from a starter letter keeps the warning until a lawyer has reviewed that template](rulings/443.md). 23 December, Bob
- **444** [A home address in a response: the sender's own is published as sent once they were told; anyone else's is asked to be left out](rulings/444.md). 23 December, Bob
- **446** [A finger held on a button explains it, and the help says so](rulings/446.md). 23 December, Bob
- **447** [Four broad rules: what a test, a check, a measurement, a deployment and a walk must be worth, and when they are run](rulings/447.md). 23 December, Bob
- **448** [Open notices are cleared in batches; a type check goes on resting on the code beneath](rulings/448.md). 23 December, Bob
- **449** [No kept pass expires by its age; one is deleted only when no live version of its package has its fingerprint](rulings/449.md). 23 December, Bob
- **450** [A device's key or a security key is advised for signing a case, never required; a passphrase stays allowed](rulings/450.md). 23 December, Bob
- **451** [Acts that give someone access or can't be undone ask for the password again, and all administrators are told of the first](rulings/451.md). 23 December, Bob
- **452** [Members are told what a browser add-on can do, and see and end each place they are signed in](rulings/452.md). 23 December, Bob
- **453** [A new Civicsmith comes with no AI provider's program; whoever installs it ticks those the team wants](rulings/453.md). 23 December, Bob
- **454** [One trial installation may be made in the account that holds the canon, and is removed afterward](rulings/454.md). 23 December, Bob
- **455** [A screen in the browser may ask for an act by its name, held by a test](rulings/455.md). 23 December, Bob
- **456** [A contract is one file with an outline, and has no set length](rulings/456.md). 23 December, a session's reading of Bob's words
- **457** [The trial installation is made once everything is built, and walked in rounds until a complete walk finds no new flaw; the full installation follows](rulings/457.md). 23 December, Bob
- **458** [The first screens are built beside the first wave of the slices still to be built](rulings/458.md). 23 December, Bob
- **459** [After the full installation and a clean walk, Bob registers two to five AI providers, and an AI-assisted investigation is walked](rulings/459.md). 23 December, Bob
- **460** [A personal key opened by a passphrase is the ordinary way to sign a case; a device is advised once, where a key is registered](rulings/460.md). 23 December, Bob
- **461** [The 23 rules every AI is told when it works for a team are approved](rulings/461.md). 23 December, Bob
- **462** [The password is asked again for a loss for good and for what goes outside the team, not for every act that can't be undone](rulings/462.md). 23 December, Bob
- **463** [The password is asked at the door, by what an act declares](rulings/463.md). 23 December, a session, under Bob's delegation
- **464** [What a register's extract states of an answer that lost something, and a feed of guides' words expunged under a hold](rulings/464.md). 23 December, a session, under Bob's delegation
- **465** [A home address in a response, as built](rulings/465.md). 23 December, a session, under Bob's delegation
- **466** [A member's own checked words, and the label of a starter letter, as the contracts have them](rulings/466.md). 23 December, a session, under Bob's delegation
- **467** [Three choices made as the open notices of the lower tiers were settled](rulings/467.md). 23 December, a session, under Bob's delegation
- **468** [Bob is told of a mark on the list of AIs by the list's own acts](rulings/468.md). 24 December, a session, under Bob's delegation
- **469** [Whoever changes a contract says which packages must act on it, and contract notices go to those alone](rulings/469.md). 24 December, Bob
- **470** [Large `ci` runs over four machines, no reruns for a contract's comments, shorter reading, no waiting workers](rulings/470.md). 24 December, Bob
- **471** [Every screen is built to the approved design's drawing of it](rulings/471.md). 24 December, Bob
- **472** [What a worker wrote is kept though its context was compacted, and is checked in halves](rulings/472.md). 24 December, Bob
- **473** [Large packages are checked in halves, compacted or not](rulings/473.md). 24 December, Bob
- **474** [How the program holds the limits of rules 11 and 12](rulings/474.md). 24 December, a session, under Bob's delegation
- **475** [How a member's signing key is kept and used in their browser](rulings/475.md). 24 December, a session, under Bob's delegation
- **476** [How a device's or a security key's signature is taken and checked](rulings/476.md). 24 December, a session, under Bob's delegation
- **477** [What the entry screens read and keep in the kernel](rulings/477.md). 24 December, a session, under Bob's delegation
- **478** [The screens met before a member is at work](rulings/478.md). 24 December, a session, under Bob's delegation
- **479** [The interface joined and bundled](rulings/479.md). 24 December, a session, under Bob's delegation
- **480** [A signing key's passphrase has at least 12 characters](rulings/480.md). 24 December, Bob
- **481** [Code with known faults isn't accepted: five slices are thrown out, and a way of building that works comes before another try](rulings/481.md). 24 December, Bob
- **482** [What a compacted builder wrote isn't trusted, and nothing is rewritten before there is a plan for keeping builders from compaction](rulings/482.md). 24 December, Bob
- **483** [A builder holds its own package alone, what every package does alike stands in a template, and the faults known on `main` are mended](rulings/483.md). 24 December, Bob
- **485** [What each weight of an act means, where the canon's words leave a choice](rulings/485.md). 24 December, a session, under Bob's delegation
- **486** [The workflow is the standard way to build a package, and every worker is checked for compaction](rulings/486.md). 24 December, Bob
- **487** [A member's document on a case's public docket goes as a cleaned copy, and the entry says so](rulings/487.md). 24 December, Bob
- **488** [Building is described in the repository and not in handoffs, and keeps its momentum](rulings/488.md). 24 December, Bob
- **489** [A unit changes at most five packages, and small mends to a large package go by the workflow](rulings/489.md). 24 December, Bob
- **490** [While Bob is away the porting and the discussion sessions go on with the whole plan, and each refreshes itself at half its context](rulings/490.md). 24 December, Bob
- **491** [`dropCarried` is kept, mended and checked again, though a worker finished it past a refused step](rulings/491.md). 24 December, Bob
- **493** [The entry screens look right, and the other screens go on](rulings/493.md). 24 December, Bob
- **494** [While Bob is away a session follows its own recommendation, and asks him afterward whether he agrees](rulings/494.md). 24 December, Bob
- **495** [What is written anew is what a compacted builder wrote, by who wrote the lines](rulings/495.md). 24 December, a session, under 494; put to Bob
- **496** [Nothing is added to a built package before its design is read against the whole contract](rulings/496.md). 24 December, the session, under 494; put to Bob
- **497** [The docket is divided in two, and first each fact that its faults turned on gets one holder](rulings/497.md). 24 December, the session, under 208 and 494; put to Bob
- **498** [How limiting a document, and a page from a member's own browser, are read where their contracts leave a choice](rulings/498.md). 24 December, a session, under Bob's delegation
- **499** [How a team's own AI is asked by its key, and how a key in a provider's program is lent](rulings/499.md). 24 December, a session, under Bob's delegation
- **500** [What counts as resting on a document about to be limited, where the substrate's contracts leave a choice](rulings/500.md). 24 December, a session, under Bob's delegation
- **502** [Expunging standing words, and what a public page may show or be believed on](rulings/502.md). 24 December, a session, under Bob's delegation
- **503** [The working frame, and the kit the screens are drawn from](rulings/503.md). 24 December, a session, under Bob's delegation
- **504** [What cites many ids is read 1,000 ids at a time](rulings/504.md). 24 December, a session, under Bob's delegation
- **505** [A device's key is made and used in `ui/signing` by the browser's own Web Authentication, and the page is never given its private half](rulings/505.md). 24 December, a session, under Bob's delegation
- **506** [One picture beside a document's text is taken out by the worker, then read as a picture file is](rulings/506.md). 24 December, a session, under Bob's delegation
- **507** [What a calculation keeps for a case, and what analysis withholds](rulings/507.md). 24 December, a session, under Bob's delegation
- **508** [An older office file is turned to the next form and read by the reader there is; what can't be told is stated](rulings/508.md). 24 December, a session, under Bob's delegation
- **509** [Keys and nine more of the providers' own programs](rulings/509.md). 24 December, a session, under Bob's delegation
- **510** [How capture keeps what is said of an arrival, and how large archives are read](rulings/510.md). 24 December, a session, under Bob's delegation; put to Bob in part
- **511** [What a court order names is derived, and judged by document](rulings/511.md). 24 December, a session, under Bob's delegation
- **512** [The screens by which material comes in](rulings/512.md). 24 December, a session, under Bob's delegation
- **513** [What a look took from a document goes with the document](rulings/513.md). 24 December, a session, under Bob's delegation; put to Bob in part
- **514** [A web page's link says which paragraph it stands in, and one in furniture is listed too](rulings/514.md). 24 December, a session, under Bob's delegation
- **515** [How `intake/acquisition` reads documents, written anew](rulings/515.md). 24 December, a session, under Bob's delegation; put to Bob in part
- **516** [The screens of a document, and of two in tension](rulings/516.md). 24 December, a session, under Bob's delegation
- **518** [Who gave an arrival, and whether they took it back, has one holder](rulings/518.md). 24 December, a session, under Bob's delegation; put to Bob in part
- **519** [A reader says itself whether text may be lost, and an agenda's item says where it begins](rulings/519.md). 24 December, a session, under Bob's delegation
- **520** [The screens of settings](rulings/520.md). 24 December, a session, under Bob's delegation
- **521** [What was decided on the designs of the large packages still to be written, before their code](rulings/521.md). 24 December, the session, under 208, 243 and 494; put to Bob in part
- **522** [The screens of finding](rulings/522.md). 24 December, a session, under Bob's delegation
- **523** [The docket may be mended and checked again](rulings/523.md). 24 December, Bob
- **524** [Sessions merge finished pull requests that the permission check had refused](rulings/524.md). 24 December, Bob
- **525** [A package with known flaws isn't merged, and the question is why its builder can't produce one without them](rulings/525.md). 24 December, Bob
- **526** [A tradeoff that lets a promise of the contract fail is a fault](rulings/526.md). 24 December, Bob
- **527** [The canon is cleaned where packages are built, and the folding is measured once on a sample](rulings/527.md). 24 December, Bob
- **528** [Every package whose contract passes 100 KB is split until the standard workflow can build it without compaction; the other way of building is dropped](rulings/528.md). 24 December, Bob
- **529** [All 25 packages over 100 KB are split before the first installation, those already on `main` included](rulings/529.md). 24 December, Bob
- **530** [Capture, acquisition and the docket are written anew by the standard process; the held code isn't moved](rulings/530.md). 24 December, Bob
- **531** [Every known flaw on `main` stands as a notice, and the notice says when it is mended](rulings/531.md). 24 December, Bob
- **532** [Nine flaws whose mends hang on later waves are mended by the job that splits or changes their package](rulings/532.md). 24 December, Bob
- **533** [A flaw that can be mended at once is mended at once; a notice is for what can't be](rulings/533.md). 24 December, Bob
- **534** [When an administrator adds an AI that isn't listed and pastes a key for it, Civicsmith itself tells the team's gateway of its address](rulings/534.md). 24 December, Bob
- **535** [The installer tells the team's gateway of the listed AI providers it doesn't know, at an install and at an update](rulings/535.md). 24 December, a session, under Bob's delegation
- **536** [A new name of a package that is being split is a contract with nothing but items passed on, and is known by that](rulings/536.md). 24 December, a session, under Bob's delegation
- **537** [The names cut from `intake/capture` and `intake/acquisition` pass on what `main` has, and their handles are named for what each does](rulings/537.md). 24 December, a session, under Bob's delegation
- **538** [What the readers of files decided when they were joined, beyond items 508, 514 and 519](rulings/538.md). 24 December, a session, under Bob's delegation
- **539** [What destroys for good inside the record is `terminal` and says that it can never be undone](rulings/539.md). 24 December, a session, under Bob's delegation
- **540** [How a docket entry says that it carries a cleaned copy](rulings/540.md). 24 December, a session, under Bob's delegation
- **541** [A contract job checks its package's canon entries where that is necessary, and never where it is already clear that it isn't](rulings/541.md). 24 December, Bob
- **542** [Sessions have Bob's standing permission to merge everything related to Civicsmith's development, and don't ask him](rulings/542.md). 24 December, Bob
- **543** [A member sees their own cover on Your account, in their own signed-in session alone](rulings/543.md). 25 December, Bob
- **544** [The People list by name stays as built for now; accented letters among the plain ones are the next step](rulings/544.md). 25 December, Bob
- **545** [Signing with a device or a security key is built now, beside the passphrase key](rulings/545.md). 24 December, Bob
- **546** [When a response is withdrawn before it is published, the public docket says that a posting was withdrawn](rulings/546.md). 24 December, Bob
- **547** [What one item of a trigger source started, and what an obligation's short name is made of](rulings/547.md). 24 December, a session, under Bob's delegation
- **548** [The act that tied a product to a step takes it back, and a member's own tie outlasts it](rulings/548.md). 24 December, a session, under Bob's delegation
- **549** [How a page of the directory of entities is read, and what its position holds](rulings/549.md). 24 December, a session, under Bob's delegation
- **550** [What waits for a member, read from `kernel/authority` and `kernel/credentials`](rulings/550.md). 24 December, a session, under Bob's delegation
- **551** [What money tells the packages above it](rulings/551.md). 24 December, a session, under Bob's delegation
- **552** [`substrate/time` is divided into time and `substrate/calendar`, and calendar reads time only through its contract](rulings/552.md). 25 December, a session, under Bob's delegation
- **553** [An AI that a team adds is told to its gateway under a name of its own, and taken away there only once its keys are out and no ask can still arrive](rulings/553.md). 25 December, a session, under Bob's delegation
- **554** [`intake/fetch` is divided into four, and an address is covered to be read more widely than to be captured](rulings/554.md). 25 December, a session, under Bob's delegation
- **555** [Every tie of one product to a step is kept and shown, and a member can take back their own at any time](rulings/555.md). 25 December, a session, under Bob's delegation
- **556** [A team's copy is of two kinds: a complete one, signed for by an administrator, with its sources locked, and a reduced one without](rulings/556.md). 25 December, Bob
- **557** [The code of the AI accounts is moved into its three pieces, on conditions, and not written anew](rulings/557.md). 25 December, a session, on Bob's word
- **558** [Five answers in the viewer, each as recommended: which arrival a response came by, an archive's copy of the same day, what stays in the log of looks, and a response whose sender nobody recorded](rulings/558.md). 25 December, Bob
- **559** [When a document must go from a published case, it is removed there with a note; the edition's conclusions aren't changed, and copies elsewhere aren't Civicsmith's to reclaim](rulings/559.md). 25 December, Bob
- **560** [How names are put in order with accented letters among the plain ones](rulings/560.md). 25 December, a session, under Bob's delegation
- **561** [How the published case is drawn for a stranger](rulings/561.md). 25 December, a session, under Bob's delegation
- **562** [`intake/addresses` holds what a public address is, and `intake/fetch` passes it on](rulings/562.md). 25 December, a session, under Bob's delegation
- **563** [What `kernel/passages` needs of the record is three items, and the record holds its writes to what its contract promises](rulings/563.md). 25 December, a session, under Bob's delegation
- **564** [How People and Person read the record](rulings/564.md). 25 December, a session, under Bob's delegation
- **565** [A page is sent the screens and words its address needs, and the rest later](rulings/565.md). 25 December, a session, under Bob's delegation
- **566** [`substrate/time` answers what the whole team sees, and keeps what gave an event's day when it was put off](rulings/566.md). 25 December, a session, under Bob's delegation
- **567** [The keyholder tells the gateway of a team's own AI by making and deleting, never by changing](rulings/567.md). 25 December, a session, under Bob's delegation
- **568** [`kernel/passages` stands on two packages of the record's family, and has test support of its own](rulings/568.md). 25 December, a session, under Bob's delegation
- **569** [Whether members are told when a document leaves an edition that their work cites: see item 727](rulings/569.md). 25 December, Bob
- **570** [What setup says of a screen that doesn't stand yet](rulings/570.md). 24 December, a session, under Bob's delegation
- **571** [How deep a case's public page may nest](rulings/571.md). 24 December, a session, under Bob's delegation
- **572** [An expunging is `terminal` in the five slices that keep words, observations and guides](rulings/572.md). 24 December, a session, under Bob's delegation
- **573** [A file that the store did not give says nothing of the file, and what was not read says what it costs](rulings/573.md). 24 December, a session, under Bob's delegation
- **574** [How the contracts of `kernel/members` and `kernel/authority` are cut](rulings/574.md). 24 December, a session, under Bob's delegation
- **575** [How the contracts of the three pieces of `slice/case-document` are cut](rulings/575.md). 24 December, a session, under Bob's delegation
- **576** [How the contracts of the three pieces of `kernel/record` are cut](rulings/576.md). 24 December, a session, under Bob's delegation
- **577** [What packages tell the record at startup is a package of its own, `kernel/record-declared`](rulings/577.md). 25 December, a session, under Bob's delegation
- **578** [Who the members are stands in `kernel/members`, below `kernel/authority`](rulings/578.md). 25 December, a session, under Bob's delegation
- **579** [`kernel/authority` after the split: a project's lifecycle, the caller's own projects and a clone's origin](rulings/579.md). 25 December, a session, under Bob's delegation
- **580** [What a finding in a case rests on has a package of its own, `slice/case-facts`](rulings/580.md). 25 December, a session, under Bob's delegation
- **581** [`slice/ai-catalog` has its code, moved out of `slice/ai-accounts`](rulings/581.md). 25 December, a session, under Bob's delegation
- **582** [The published case's document stands apart from what judges it, and is mended before the first case is signed](rulings/582.md). 25 December, a session, under Bob's delegation
- **583** [The key of a feed put back without one is drawn from the randomness the program is given](rulings/583.md). 25 December, a session, under Bob's delegation
- **584** [The Timeline, How this date was worked out and Proceeding stand in `ui/subjects`](rulings/584.md). 25 December, a session, under Bob's delegation
- **585** [`intake/attestations` and `intake/member-sign-ins` are started before their code moves](rulings/585.md). 25 December, a session, under Bob's delegation
- **586** [What judges a case stands apart from the case, in `slice/case-judging`](rulings/586.md). 25 December, a session, under Bob's delegation
- **587** [What lets others verify a capture has its code in `intake/attestations`](rulings/587.md). 25 December, a session, under Bob's delegation
- **588** [What the gateway was told of a team's own AI is kept by the installation that told it](rulings/588.md). 25 December, a session, under Bob's delegation
- **589** [The feed and the task inbox stand in `ui/feed`](rulings/589.md). 25 December, a session, under Bob's delegation
- **590** [A date a member finds is held for them alone, and a grade earned later is kept beside what was first read](rulings/590.md). 25 December, a session, under Bob's delegation
- **591** [`substrate/organisations` is divided in three, and what is held of a person beside lines is `substrate/people`](rulings/591.md). 25 December, a session, under Bob's delegation
- **592** [Connecting an AI account asks for the password at the door, and a loan ends of a lender who left, back or not](rulings/592.md). 25 December, a session, under Bob's delegation
- **593** [`intake/capture` is divided in five, and the bytes of what is captured are `intake/captured-files`](rulings/593.md). 25 December, a session, under Bob's delegation
- **594** [`substrate/calendar` is started before its code comes, and answers time's handle](rulings/594.md). 25 December, a session, under Bob's delegation
- **595** [`substrate/calendar` holds its own code, and `substrate/time` passes nothing on](rulings/595.md). 25 December, a session, under Bob's delegation
- **596** [The streets that agendas, minutes and staff reports print stay in the lists of what they name](rulings/596.md). 25 December, Bob
- **597** [A member who left a project still gets the assistant's answer they hadn't collected, without what rests on the project's documents](rulings/597.md). 25 December, Bob
- **598** [A litigation hold also covers what prompted it, and an escalation can end with "no breach"](rulings/598.md). 25 December, Bob
- **599** [What came overdue is worked out for each reader, from what the scan found](rulings/599.md). 25 December, a session, under Bob's delegation
- **600** [Each act that asks for an archive save is judged by itself](rulings/600.md). 25 December, a session, under Bob's delegation
- **601** [A browser kept from before a member left is used for nothing, and every way of forgetting reaches it](rulings/601.md). 25 December, a session, under Bob's delegation
- **602** [Money trail, Calculation and Standard stand in `ui/subjects`](rulings/602.md). 25 December, a session, under Bob's delegation
- **603** [The use of AI accounts asks of accounts by one door](rulings/603.md). 25 December, a session, under Bob's delegation
- **604** [`substrate/norms` is divided in two, and whom a norm binds is `substrate/norm-binding`'s](rulings/604.md). 25 December, a session, under Bob's delegation
- **605** [`substrate/people` is a name first, and its users take their items from it](rulings/605.md). 25 December, a session, under Bob's delegation
- **606** [A document in a published case that must be destroyed goes alone, and the edition stays](rulings/606.md). 25 December, Bob
- **607** [An administrator's unused invitation stops working once somebody else becomes an administrator](rulings/607.md). 25 December, Bob
- **608** [`kernel/instance` lists the deadline rules and the kinds of proceeding of the places chosen](rulings/608.md). 25 December, a session, under Bob's delegation
- **609** [`substrate/analysis` is divided in three: `substrate/datasets`, `substrate/analysis` and `substrate/patterns`](rulings/609.md). 25 December, a session, under Bob's delegation
- **610** [`intake/captured-files`: how bytes are put, made whole and removed](rulings/610.md). 25 December, a session, under Bob's delegation
- **611** [A day that a law or an order states is held as law's, and every stated day is told as whose it is](rulings/611.md). 25 December, a session, under Bob's delegation
- **612** [`intake/fetch` says whether the source was asked, what a fetch is for, and why a run covers no address](rulings/612.md). 25 December, a session, under Bob's delegation
- **613** [A rule and a kind of proceeding are chosen on rows, from the lists of the team's places](rulings/613.md). 25 December, a session, under Bob's delegation
- **614** [The users of capture take four handles before its code lands](rulings/614.md). 25 December, a session, under Bob's delegation
- **615** [The use of AI accounts has its own tables, and what a purged project's account paid still counts](rulings/615.md). 25 December, a session, under Bob's delegation
- **616** [`slice/publication` is divided in two: `slice/public-docket` and `slice/publication`](rulings/616.md). 25 December, a session, under Bob's delegation
- **617** [`substrate/norm-binding` is started before its code moves, and tests start norms by one starter](rulings/617.md). 25 December, a session, under Bob's delegation
- **618** [`intake/sources` is divided in three: `intake/inbox`, `intake/sources` and `intake/source-parts`](rulings/618.md). 25 December, a session, under Bob's delegation
- **619** [The users of `substrate/norms` take the handle of `substrate/norm-binding` before the code moves](rulings/619.md). 25 December, a session, under Bob's delegation
- **620** [`intake/acquisition` is divided in three: `intake/text`, `intake/interpretation` and `intake/acquisition`](rulings/620.md). 25 December, a session, under Bob's delegation
- **621** [An order is held as an obligation from Proceeding, and what sets a date is chosen from cards](rulings/621.md). 25 December, a session, under Bob's delegation
- **622** [The interest checks read whole and keep each match once](rulings/622.md). 25 December, a session, under Bob's delegation
- **623** [`slice/content` is divided in two: `slice/content` and `slice/renditions`](rulings/623.md). 25 December, a session, under Bob's delegation
- **624** [`slice/operations` is divided in three: `slice/standing-acts`, `slice/operations` and `slice/sweeps`](rulings/624.md). 25 December, a session, under Bob's delegation
- **625** [A table may leave a team only locked, and a copy says so of it](rulings/625.md). 25 December, a session, under Bob's delegation
- **626** [The pieces of wave 5 are started before their code moves, and tests start each of the three families by one starter](rulings/626.md). 25 December, a session, under Bob's delegation
- **627** [A passphrase makes its lock in the member's browser, and the program only seals under it](rulings/627.md). 25 December, a session, under Bob's delegation
- **628** [What a refusal tells beyond its code is a list of named facts](rulings/628.md). 25 December, a session, under Bob's delegation
- **629** [`slice/operations` and `slice/following` take the handles of capture's pieces, and a stop of our own is no failure of the source](rulings/629.md). 25 December, a session, under Bob's delegation
- **630** [A roster's name ends before the mark that sets off its title](rulings/630.md). 25 December, a session, under Bob's delegation
- **631** [A link that Civicsmith wrote is withdrawn from every page that holds it, whoever sees the page](rulings/631.md). 25 December, a session, under Bob's delegation
- **632** [What is held of a person beside their lines is a package of its own](rulings/632.md). 25 December, a session, under Bob's delegation
- **633** [A copy says its kind from its beginning, and a table that leaves only locked is never taken open](rulings/633.md). 25 December, a session, under Bob's delegation
- **634** [`slice/following` is divided in three: `slice/follow-readings`, `slice/following` and `slice/watches`, over `found/row-changes`](rulings/634.md). 25 December, a session, under Bob's delegation
- **635** [Files, sources, acquisition, content and registers take the handles of capture's pieces](rulings/635.md). 25 December, a session, under Bob's delegation
- **636** [The docket, the public door and the drafts take the public docket and the inbox by handles of their own](rulings/636.md). 25 December, a session, under Bob's delegation
- **637** [An event is read from the attestations a call may see, and a merge drops none of their statements](rulings/637.md). 25 December, a session, under Bob's delegation
- **638** [The docket, finding, importing, questions and contradictions take the handles of capture's pieces](rulings/638.md). 25 December, a session, under Bob's delegation
- **639** [A file altered in storage is put again from the next arrival of the same bytes](rulings/639.md). 25 December, a session, under Bob's delegation
- **640** [`slice/inquiry` is divided into `slice/question-keeping`, `slice/inquiry`, `slice/question-reading` and `slice/citing`](rulings/640.md). 25 December, a session, under Bob's delegation
- **641** [Whom a norm binds, and what is proposed of norms, have their code in `substrate/norm-binding`](rulings/641.md). 25 December, a session, under Bob's delegation
- **642** [A clock that a package's test cases keep ends a timer only once nothing is left to do](rulings/642.md). 25 December, a session, under Bob's delegation
- **643** [The other tests' worlds start wave 5's families by their starters, and an imported docket's new kind of entry is refused as a format not read here](rulings/643.md). 25 December, a session, under Bob's delegation
- **644** [`slice/case-drafts` is divided into `slice/case-drafts` and `slice/review-copies`](rulings/644.md). 25 December, a session, under Bob's delegation
- **645** [`slice/contradiction` is divided into `slice/contradiction` and `slice/contradiction-acts`](rulings/645.md). 25 December, a session, under Bob's delegation
- **646** [`slice/registers` is divided into `found/register-files`, `slice/registers` and `slice/register-imports`](rulings/646.md). 25 December, a session, under Bob's delegation
- **647** [`slice/import` is divided into four, not three: `slice/import-keeping`, `slice/import`, `slice/import-arrivals` and `slice/import-lens`](rulings/647.md). 25 December, a session, under Bob's delegation
- **648** [What a refusal of money or of an obligation tells is a code of the package, and the first text at fault](rulings/648.md). 25 December, a session, under Bob's delegation
- **649** [The last users of capture's pieces take their handles: `slice/case-drafts`, `slice/steps` and the tests of `slice/restore`](rulings/649.md). 25 December, a session, under Bob's delegation
- **650** [A browser test fails by name when its page or its browser is gone](rulings/650.md). 25 December, a session, under Bob's delegation
- **651** [What a refusal of ties, of judgments or of an interest check tells is a code of the package, and the place of what was wrong](rulings/651.md). 25 December, a session, under Bob's delegation
- **652** [A follow that isn't being read says so in the same words wherever these screens list it](rulings/652.md). 25 December, a session, under Bob's delegation
- **653** [A roster's line that prints a name surname first is kept whole, and divided only where a staff title is set off](rulings/653.md). 25 December, a session, under Bob's delegation
- **654** [Whether stored bytes are still those captured is judged by `intake/file-safety` alone, by reading them](rulings/654.md). 25 December, a session, under Bob's delegation
- **655** [Law, standards and policies hand on whatever facts the norms core tells with a refusal](rulings/655.md). 25 December, a session, under Bob's delegation
- **656** [The tests of every package take one clock, `tools/clock`, which rests on `kernel/store` alone](rulings/656.md). 25 December, a session, under Bob's delegation
- **657** [When an archive took what a page loaded is told only where the archive itself said it of that load](rulings/657.md). 25 December, a session, under Bob's delegation
- **658** [An expunged line is not written again from its source, and an office's state is its latest act](rulings/658.md). 25 December, a session, under Bob's delegation
- **659** [The caller of an address's cut names the redacted copies it reaches](rulings/659.md). 25 December, a session, under Bob's delegation
- **660** [`slice/understanding` is divided into three: `slice/understanding`, `slice/reevaluation` and `slice/aspirations`](rulings/660.md). 25 December, a session, under Bob's delegation
- **661** [`slice/docket` is divided into three: `slice/docket`, `slice/docket-inbox` and `slice/docket-signing`](rulings/661.md). 25 December, a session, under Bob's delegation
- **662** [The pieces that acquisition's names will move to are started before any code moves](rulings/662.md). 25 December, a session, under Bob's delegation
- **663** [The folder of a document that no act captured is read from the archives' index in nobody's name](rulings/663.md). 25 December, a session, under Bob's delegation
- **664** [The queue tells of each copy begun, each lead left out and each naming of who gets in first](rulings/664.md). 25 December, a session, under Bob's delegation
- **665** [Content, contradiction and inquiry take the handles of acquisition's family before its code lands](rulings/665.md). 25 December, a session, under Bob's delegation
- **666** [How the rows of a text are found, and when two versions can't be compared](rulings/666.md). 25 December, a session, under Bob's delegation
- **667** [A restoration is closed over several calls, and keeps how far it has come](rulings/667.md). 25 December, a session, under Bob's delegation
- **668** [A page a worker failed on is owed, and what the same build would do again is settled](rulings/668.md). 25 December, a session, under Bob's delegation
- **669** [The browser gives what an archive says beside each load, and a part whose instant isn't told says so in its chain](rulings/669.md). 25 December, a session, under Bob's delegation
- **670** [Whom a source is leaves a team's copy locked, and in no other way](rulings/670.md). 25 December, a session, under Bob's delegation
- **671** [A failing follow's reason is read from its looks, and a revision asks the places' lists only for what is new](rulings/671.md). 25 December, a session, under Bob's delegation
- **672** [A web page's table is compared with the one read before only where the page shows that they are one](rulings/672.md). 25 December, a session, under Bob's delegation
- **673** [Find, following and operations take the handles of acquisition's family before its code lands](rulings/673.md). 25 December, a session, under Bob's delegation
- **674** [`slice/projects` is divided into three: `slice/project-stances`, `slice/project-journal` and `slice/projects`](rulings/674.md). 25 December, a session, under Bob's delegation
- **675** [The worlds of docket, import, case-drafts, steps and standing take the starter of acquisition's family](rulings/675.md). 25 December, a session, under Bob's delegation
- **676** [Find tells a flag's expunged note before `slice/watches` does](rulings/676.md). 25 December, a session, under Bob's delegation
- **677** [`slice/question-reading` and `slice/citing` are started before their code moves, and tests start inquiry's family by one starter](rulings/677.md). 25 December, a session, under Bob's delegation
- **678** [`slice/case-preparation` is divided into three: `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation`](rulings/678.md). 25 December, a session, under Bob's delegation
- **679** [`slice/action` is divided into four: `slice/action-keeping`, `slice/action`, `slice/litigation-holds` and `slice/action-dates`](rulings/679.md). 25 December, a session, under Bob's delegation
- **680** [`substrate/analysis` is three packages in code: `substrate/datasets`, `substrate/analysis` and `substrate/patterns`](rulings/680.md). 25 December, a session, under Bob's delegation
- **681** [The users of inquiry's family take the handle of the package each item will come from, and a conclusion on what became a hunch is refused already](rulings/681.md). 25 December, a session, under Bob's delegation
- **682** [`slice/case-signing` publishes while its signer is there, and keeps what tells of a withheld source by digest](rulings/682.md). 25 December, a session, under Bob's delegation
- **683** [`slice/determinations` is cut in two, with `slice/success-records` above it, and what fell and was put back waits for a look](rulings/683.md). 25 December, a session, under Bob's delegation
- **684** [The ties of a step's product stand in its row, and each is taken back by whoever made it](rulings/684.md). 25 December, a session, under Bob's delegation
- **685** [`slice/contradiction-acts` is started before its code moves, and tests start contradiction's family by one starter](rulings/685.md). 25 December, a session, under Bob's delegation
- **686** [In `slice/escalation` a reply waits until a judgment names it, and an escalation has two endings](rulings/686.md). 25 December, a session, under Bob's delegation
- **687** [What stands overdue is worked out as it is asked, and what was done to an obligation is a feed of its own](rulings/687.md). 25 December, a session, under Bob's delegation
- **688** [The users of `slice/operations` take the handle of `slice/standing-acts` before its code moves, and tests start the family by one starter](rulings/688.md). 25 December, a session, under Bob's delegation
- **689** [Letters and counsel's packets are two packages, and a letter tells no reader what is hidden from them](rulings/689.md). 25 December, a session, under Bob's delegation
- **690** [Tests start the family of `slice/following` by one starter](rulings/690.md). 25 December, a session, under Bob's delegation
- **691** [A note is cut out of history by expunging each version and adding it again under its own key](rulings/691.md). 25 December, a session, under Bob's delegation
- **692** [A plan and what is proposed for it are two packages, and a plan tells no reader what is hidden from them](rulings/692.md). 25 December, a session, under Bob's delegation
- **693** [What falls due before its trigger is looked for two years ahead](rulings/693.md). 25 December, a session, under Bob's delegation
- **694** [`intake/capture` is four packages in code, `intake/capture`, `intake/gathering`, `intake/review` and `intake/withholding`, each written anew from its contract](rulings/694.md). 25 December, a session, under Bob's delegation
- **695** [The assistant is four packages, and an answer keeps for each reader only what they may still see it rest on](rulings/695.md). 25 December, a session, under Bob's delegation
- **696** [A public register's file is read from any place in it by `found/register-files`, which alone says where a record ends](rulings/696.md). 25 December, a session, under Bob's delegation
- **697** [What a look took from a document goes with the document, and what the team asked stays](rulings/697.md). 25 December, a session, under Bob's delegation
- **698** [The published record is two packages in code, and what an order reaches is judged by the document](rulings/698.md). 25 December, a session, under Bob's delegation
- **699** [A window of an entity's events is found by the days each event covers](rulings/699.md). 25 December, a session, under Bob's delegation
- **700** [The inbox and the sources are two packages in code, and no part of an older copy brings back what was expunged](rulings/700.md). 25 December, a session, under Bob's delegation
- **701** [`slice/docket-inbox` is started before its code, and passes on what `slice/docket` has](rulings/701.md). 25 December, a session, under Bob's delegation
- **702** [A document of a published case is destroyed alone, in code](rulings/702.md). 25 December, a session, under Bob's delegation
- **703** [A tab inside a cell parts no cells, and what a workbook hides comes with its structure](rulings/703.md). 25 December, a session, under Bob's delegation
- **704** [What was taken from a published edition is told in its place, and a copy put back says what it may lack](rulings/704.md). 25 December, a session, under Bob's delegation
- **705** [The source part of a team's copy is a package in code, and whether its parts stand is settled at one moment](rulings/705.md). 25 December, a session, under Bob's delegation
- **706** [A reason that is a paid result's address alone is cut back in a match, and refused where no cut reaches](rulings/706.md). 25 December, a session, under Bob's delegation
- **707** [A package draws a request's id before it asks for the work](rulings/707.md). 25 December, a session, under Bob's delegation
- **708** [The words of a register's headings stand with their language](rulings/708.md). 25 December, a session, under Bob's delegation
- **709** [A copy put back is told of in the call that completes it, with the instant its export began](rulings/709.md). 25 December, a session, under Bob's delegation
- **710** [An office read in its corrected place, copies of a declared stake expunged, how long a call to an AI may last, and a held copy suggested once](rulings/710.md). 25 December, a session, under Bob's delegation
- **711** [A page says who was asked for it, and a PDF's links, active parts and properties come with its reading](rulings/711.md). 25 December, a session, under Bob's delegation
- **712** [A complete copy is signed for first, then begun, and its locked parts are taken last](rulings/712.md). 25 December, a session, under Bob's delegation
- **713** [Two files of a public register: different periods stand side by side, and two states of the same data are both kept in the order of their own dates](rulings/713.md). 25 December, Bob
- **714** [One rule for all figures: each is held as its source wrote it, and whether two count as one is judged when they are used, at the resolution asked for](rulings/714.md). 25 December, Bob
- **715** [Where the team already holds the better document, a lesser one of the same data comes in with a reason](rulings/715.md). 25 December, Bob
- **716** [No act removes all of a follow for good: what stands at an address on the internet is public](rulings/716.md). 25 December, Bob
- **717** [A judgment that an act broke a rule which turns out not to have applied reads "undetermined" until a member looks again](rulings/717.md). 25 December, Bob
- **718** [A plan's phase starts by what happens, and by no act](rulings/718.md). 25 December, Bob
- **719** [After a copy was put back, the warning stands where a giver or an agreement is stated, and a consent in doubt is settled on the source's page](rulings/719.md). 25 December, a session, under Bob's delegation
- **720** [An administrator confirms an office or says which it really is, on Places and offices, and confirms the list at setup](rulings/720.md). 25 December, a session, under Bob's delegation
- **721** [A purge ends a copy being taken by clearing its mark, and a permission for a copy is one exact text](rulings/721.md). 25 December, a session, under Bob's delegation
- **722** [A sample, a table and a spreadsheet's acceptance are read back from the record, and never kept by the screen](rulings/722.md). 25 December, a session, under Bob's delegation
- **723** [A draft's words and the copy its readers are given are two packages, and what a copy covers is judged at each opening](rulings/723.md). 25 December, a session, under Bob's delegation
- **724** [A question is held in one package, which alone writes it, and one in an earlier form is read and never changed](rulings/724.md). 25 December, a session, under Bob's delegation
- **725** [Every note about a document's text is shown, also where no words are missing](rulings/725.md). 25 December, Bob
- **726** [Any member who may put items in a stage may take any out, with a reason](rulings/726.md). 25 December, Bob
- **727** [Court-ordered removals: published editions don't change, and Civicsmith has no need to handle a court demanding that something be removed](rulings/727.md). 25 December, Bob
- **728** [To correct an office that a member named is to say which office it really is](rulings/728.md). 25 December, Bob
- **729** [A complete copy goes by one table of its states, and whether its locked parts stand is settled as it is sealed](rulings/729.md). 25 December, a session, under Bob's delegation
- **730** [The papers of the registers take in the rule on a register's files, and `slice/registers` is cut again](rulings/730.md). 25 December, a session, under Bob's delegation
- **731** [Words that would have to be destroyed in a published edition's own text: Civicsmith doesn't support that](rulings/731.md). 25 December, Bob
- **732** [A day that a report recommends is held as a commitment, and told as the report's](rulings/732.md). 25 December, Bob
- **733** [A member may accept a spreadsheet that Civicsmith found to differ, or couldn't work out; what was found is kept and shown](rulings/733.md). 25 December, Bob
- **734** [Court orders against something published are taken out: the canon in part and the papers now, the code and its rules together later](rulings/734.md). 25 December, a session, under Bob's delegation
- **735** [Files still waiting in the inbox stay behind when a team's copy is made](rulings/735.md). 25 December, Bob
- **736** [The key by which sources' secrets are known goes along in a complete copy, locked](rulings/736.md). 25 December, Bob
- **737** [How the key by which sources' secrets are known goes along](rulings/737.md). 25 December, a session, under Bob's delegation
- **738** [How two periods are compared, and which day a week begins on](rulings/738.md). 25 December, a session, under Bob's delegation
- **739** [Which of two tables is the later is worked out at each read, from the dates their documents state](rulings/739.md). 25 December, a session, under Bob's delegation
- **740** [How `intake/text` keeps and gives what was read](rulings/740.md). 25 December, a session, under Bob's delegation
- **741** [How `intake/interpretation` finds, ties, proposes and compares](rulings/741.md). 25 December, a session, under Bob's delegation
- **742** [How `intake/acquisition` reads, waits and measures](rulings/742.md). 25 December, a session, under Bob's delegation
- **743** [How `intake/text`, `intake/interpretation` and `intake/acquisition` stand together](rulings/743.md). 25 December, a session, under Bob's delegation
- **744** [A complete copy's locked pages are listed in a working table and given twice, and a part is let go only once all of it was read](rulings/744.md). 25 December, a session, under Bob's delegation
- **745** [What was not read of a text is told wherever it is found, cited, compared or watched](rulings/745.md). 25 December, a session, under Bob's delegation
- **746** [A figure's standing in contradiction's two contracts](rulings/746.md). 25 December, a session, under Bob's delegation
- **747** [A member may confirm a passage of which only a part was read, for the words given](rulings/747.md). 25 December, Bob
- **748** [The history of a page may name who limited a document it linked to](rulings/748.md). 25 December, Bob
- **749** [The warning about missing withdrawals never ends once a copy was put back](rulings/749.md). 25 December, Bob
- **750** [Nobody is told that a hidden project relies on a watch](rulings/750.md). 25 December, Bob
- **751** [A question that another rests on may be deferred, and not dismissed](rulings/751.md). 25 December, Bob
- **752** [A rejected account doesn't keep a private question shut](rulings/752.md). 25 December, Bob
- **753** [In a complete copy, words that may name who gave something are locked too](rulings/753.md). 25 December, Bob
- **754** [Any member who may contribute can withdraw a mistaken match, with a reason](rulings/754.md). 25 December, Bob
- **755** [A document is evidence only once it is captured; of a link alone nothing can be said but that it is the link](rulings/755.md). 25 December, Bob
- **756** [A person's home address or phone number is never published; any other may be](rulings/756.md). 25 December, Bob
- **757** [Of a removed link between a source and a person a fingerprint is kept too](rulings/757.md). 25 December, Bob
- **758** [The fingerprint of a removed link is keyed, with a key held outside the database](rulings/758.md). 25 December, a session, under Bob's delegation
- **759** [Whoever sent a response takes it back by writing to the team in any way, and a member records it](rulings/759.md). 25 December, Bob
- **760** [What only a project's members may see is brought into a project begun from it](rulings/760.md). 25 December, Bob
- **761** [Eight things decided while he was away stand](rulings/761.md). 25 December, Bob
- **762** [Two packages may be divided as drawn](rulings/762.md). 25 December, Bob
- **763** [After a new judgment: how it reads, where the harm stands, what a case tells, and how an escalation ends](rulings/763.md). 25 December, Bob
- **764** [A lead set aside as two states of one fact still counts as a false conflict, and Bob is asked anew about that reason](rulings/764.md). 25 December, a session, under Bob's delegation
- **765** [Only somebody who can see what a letter rests on can send it](rulings/765.md). 25 December, Bob
- **766** [Five things about judgments, letters and plans decided while he was away stand](rulings/766.md). 25 December, Bob
- **767** [How the words that may name who gave something are locked in a complete copy](rulings/767.md). 25 December, a session, under Bob's delegation
- **768** [Four more things decided while he was away stand](rulings/768.md). 25 December, Bob
- **769** [Eight more things decided while he was away stand](rulings/769.md). 25 December, Bob
- **770** [Four packages may be divided as drawn](rulings/770.md). 25 December, Bob
- **771** [The date of a register's file that Civicsmith reads itself, and how a difference between two files is cited](rulings/771.md). 25 December, Bob
- **772** [One document in a published case that is unlawful to possess can still be destroyed](rulings/772.md). 25 December, Bob
- **773** [Two amounts for one payment, and a preliminary count beside the final one, stand as decided while he was away](rulings/773.md). 25 December, Bob
- **774** [Two more things decided while he was away stand: a name in a member's own account, and a page of a scan read later](rulings/774.md). 25 December, Bob
- **775** [The contracts of `intake/file-safety`'s three pieces](rulings/775.md). 25 December, a session, under Bob's delegation
- **776** [What a document says of its data, and which of two is the later state](rulings/776.md). 25 December, a session, under Bob's delegation
- **777** [A list that several members read, and the question for a reason, never tell of a more final document that somebody may not see](rulings/777.md). 25 December, a session, under Bob's delegation
- **778** [What a table's source says of its data is held beside the table, and a member's word goes before what its cells were read as](rulings/778.md). 25 December, a session, under Bob's delegation
- **779** [What each act on the record is asked and answers is a package beneath the record](rulings/779.md). 25 December, a session, under Bob's delegation
- **780** [Where a reason that begins with a web address is refused, once every package that gives the record one is counted](rulings/780.md). 25 December, a session, under Bob's delegation; one reading not settled
- **781** [How who gave a document leaves locked and comes back](rulings/781.md). 25 December, a session, under Bob's delegation
- **782** [A match taken back: whose the acts are, and what is told of them](rulings/782.md). 25 December, a session, under Bob's delegation
- **783** [How a removed link's fingerprint is kept and tested](rulings/783.md). 25 December, a session, under Bob's delegation
- **784** [How a stranger's note leaves locked, and what a document says without it](rulings/784.md). 25 December, a session, under Bob's delegation
- **785** [What the contracts of money and of its sums say of a figure in several states](rulings/785.md). 25 December, a session, under Bob's delegation
- **786** [What becomes of an investigation's source that the member may not see](rulings/786.md). 25 December, a session, under Bob's delegation; one reading settled by 799
- **787** [A body's fiscal year that is withheld is never read as every body's](rulings/787.md). 25 December, a session, under Bob's delegation
- **788** [How an account's words, and those that show a document genuine, leave locked and come back](rulings/788.md). 25 December, a session, under Bob's delegation
- **789** [How `substrate/money-sums` begins](rulings/789.md). 25 December, a session, under Bob's delegation
- **790** [A member's reason that begins with a web address is refused wherever nothing can cut it later](rulings/790.md). 25 December, a session, under Bob's delegation; a reading, for Bob to overturn
- **791** [What a complete copy says of the words that may name who gave something](rulings/791.md). 25 December, a session, under Bob's delegation
- **792** [Why a document is here though the team holds a better one: how that is worked out, and who is told](rulings/792.md). 25 December, a session, under Bob's delegation
- **793** [How a reason beside a norm that begins with a web address is refused](rulings/793.md). 25 December, a session, under Bob's delegation
- **794** [How the program takes a complete copy](rulings/794.md). 25 December, a session, under Bob's delegation
- **795** [What a member is told of a watch judged against a document they may not see](rulings/795.md). 25 December, a session, under Bob's delegation; one decision settled with 799
- **796** [The federal limit on campaign finance data, and the words of registers' file names, stand in the profiles](rulings/796.md). 25 December, a session, under Bob's delegation; its tradeoff (1) replaced by 804
- **797** [The safe view has its package, `intake/safe-views`](rulings/797.md). 25 December, a session, under Bob's delegation
- **798** [How a complete copy is signed for and opened on the screens](rulings/798.md). 25 December, a session, under Bob's delegation
- **799** [Three more things stand as recommended: a watch that goes on over a withheld source, no new citing of a withdrawn edition, and no removing of a whole import](rulings/799.md). 25 December, Bob
- **800** [The documents behind a calculation, and a cut list of connections](rulings/800.md). 25 December, a session, under Bob's delegation
- **801** [What counts as a member's reason, in the eight packages of the substrate that were mended first](rulings/801.md). 25 December, sessions, under Bob's delegation
- **802** [How money facts are held and counted, now that `substrate/money` is two](rulings/802.md). 25 December, a session, under Bob's delegation
- **803** [`substrate/obligations` cut in two, and a member's reason there](rulings/803.md). 25 December, a session, under Bob's delegation
- **804** [The federal limit on campaign finance data is told to every team, whatever its profiles state](rulings/804.md). 25 December, a session, under Bob's delegation
- **805** [The outside security tools have their package, `intake/file-tools`](rulings/805.md). 25 December, a session, under Bob's delegation
- **806** [An import given again under its caller's mark is told what it wrote](rulings/806.md). 25 December, a session, under Bob's delegation
- **807** [What counts as a member's reason in the last four packages of the substrate](rulings/807.md). 25 December, a session, under Bob's delegation
- **808** [What is found is listed where a better document is held, by the words of its link](rulings/808.md). 25 December, a session, under Bob's delegation
- **809** [A lesser document stands behind the later one on its page, and says why it is here](rulings/809.md). 25 December, a session, under Bob's delegation
- **810** [What a member sees and chooses of a figure's standing and states](rulings/810.md). 25 December, a session, under Bob's delegation; how a fiscal year is asked for is a flaw to mend
- **811** [How a choice reaches a contract's money, and a table's standing its facts](rulings/811.md). 25 December, a session, under Bob's delegation
- **812** [How the question family does what its contracts say](rulings/812.md). 25 December, a session, under Bob's delegation
- **813** [The later states of a list of documents are read together, each document once](rulings/813.md). 25 December, a session, under Bob's delegation
- **814** [Which documents stand behind a calculation, and how a norm stands where no call asks](rulings/814.md). 25 December, a session, under Bob's delegation
- **815** [What the marks of what a held case rests on tell](rulings/815.md). 25 December, a session, under Bob's delegation
- **816** [Which figures a calculation counts, and how it says so](rulings/816.md). 25 December, a session, under Bob's delegation
- **817** [How a member chooses a calculation's figures, and what a published case tells of them](rulings/817.md). 25 December, a session, under Bob's delegation
- **818** [What a figure of harm or of success rests on](rulings/818.md). 25 December, a session, under Bob's delegation; on paper
- **819** [Sums of a check on money over a fiscal year, and one holder of whether an adjustment counts](rulings/819.md). 26 December, a session, under Bob's delegation
- **820** [A file that was cut short is held as altered, and each change at a source flags once](rulings/820.md). 26 December, a session, under Bob's delegation
- **821** [A meeting that was moved or canceled is no absence, and an address tells its versions by when each came](rulings/821.md). 26 December, a session, under Bob's delegation
- **822** [How `slice/follow-readings` reads what is followed](rulings/822.md). 26 December, a session, under Bob's delegation
- **823** [How `slice/following` keeps what members follow](rulings/823.md). 26 December, a session, under Bob's delegation
- **824** [How `slice/watches` keeps watches, plans, marks and flags](rulings/824.md). 26 December, a session, under Bob's delegation
- **825** [How following's family lands, and what a followed portal lists](rulings/825.md). 26 December, a session, under Bob's delegation
- **826** [A conflict, its two sides and how it stands are kept apart from the acts on it](rulings/826.md). 26 December, a session, under Bob's delegation
- **827** [An imported case is kept by one package, and what went from it stays gone while more comes](rulings/827.md). 26 December, a session, under Bob's delegation
- **828** [How the contracts of waves 11 to 14 stand in their places before any code](rulings/828.md). 26 December, a session, under Bob's delegation
- **829** [An act that is for good only on this object, and a word asked only once it is needed](rulings/829.md). 26 December, a session, under Bob's delegation
- **830** [What a team writes on an imported case goes with the case, and what brings a case in stands above what a team makes of it](rulings/830.md). 26 December, a session, under Bob's delegation
- **831** [What a source says of a figure is quoted without a telephone number or a street address, and how settled a figure is goes out with every rendering of money](rulings/831.md). 26 December, a session, under Bob's delegation
- **832** [A question can be marked and flagged, by a reader of `slice/question-reading`](rulings/832.md). 26 December, a session, under Bob's delegation
- **833** [A declared table and a member's workbook hold no telephone number and no street address, unless a member says of a column that they are nobody's own](rulings/833.md). 26 December, a session, under Bob's delegation
- **834** [How a sentence of an AI's is borne out](rulings/834.md). 26 December, a session, under Bob's delegation
- **835** [What each part of the assistant may use](rulings/835.md). 26 December, a session, under Bob's delegation
- **836** [How hypotheses and what was noticed are kept](rulings/836.md). 26 December, a session, under Bob's delegation
- **837** [A reading guide in a language that its check can't read is kept from the assistant, and members use it as ever](rulings/837.md). 26 December, Bob
- **838** [The packets for counsel, and what is proposed for a plan, are packages of their own, on `main` as contracts](rulings/838.md). 26 December, a session, under Bob's delegation
- **839** [An act on evidence that only some members may see is told to them alone](rulings/839.md). 26 December, a session, under Bob's delegation
- **840** [A telephone number is found with what is joined to it, and neither a sheet's name nor a heading holds one](rulings/840.md). 26 December, a session, under Bob's delegation
- **841** [Conflicts to disclose are told in the system's own call, and a tension on any part of what a finding cites reaches it](rulings/841.md). 26 December, a session, under Bob's delegation
- **842** [How aspirations are kept, and what a judgment of two shows](rulings/842.md). 26 December, a session, under Bob's delegation
- **843** [The copies that other packages made of a publisher's words go with them](rulings/843.md). 26 December, a session, under Bob's delegation
- **844** [How the check tells that it can't read a guide, and what it withholds when in doubt](rulings/844.md). 26 December, a session, under Bob's delegation
- **845** [What the record answers of an entity, and three flaws beside it](rulings/845.md). 26 December, a session, under Bob's delegation
- **846** [How the list of public registers, and their files and rows, are held](rulings/846.md). 26 December, a session, under Bob's delegation
- **847** [How rows are brought in from a public register, and what its screen asks](rulings/847.md). 26 December, a session, under Bob's delegation
- **848** [What the docket's three pieces decided together](rulings/848.md). 26 December, a session, under Bob's delegation
- **849** [How the docket keeps and judges a filing](rulings/849.md). 26 December, a session, under Bob's delegation
- **850** [How what is sent to the docket, and what the assistant suggests for it, is kept](rulings/850.md). 26 December, a session, under Bob's delegation
- **851** [How the docket's entries are placed, what an owner is told is owed, and how a document is deleted](rulings/851.md). 26 December, a session, under Bob's delegation
- **852** [What went with court orders and with a home left visible, beneath the docket](rulings/852.md). 26 December, a session, under Bob's delegation
- **853** [What went with court orders and with a home left visible, above the published record](rulings/853.md). 26 December, a session, under Bob's delegation
- **854** [How a conflict that was purged is still told from another](rulings/854.md). 26 December, a session, under Bob's delegation
- **855** [An office's acts are told by a mark, not a feed](rulings/855.md). 26 December, a session, under Bob's delegation
- **856** [When an event's date has moved, and who is told](rulings/856.md). 26 December, a session, under Bob's delegation
- **857** [A cited register row is known by its id, and a corrected period tells each row that loses something](rulings/857.md). 26 December, a session, under Bob's delegation
- **858** [A sentence of an AI's tells every word of what bears it out](rulings/858.md). 26 December, a session, under Bob's delegation
- **859** [How what moved under a finding is worked out and told](rulings/859.md). 26 December, a session, under Bob's delegation
- **860** [How a team's copy tells which tables don't stand at one moment](rulings/860.md). 26 December, a session, under Bob's delegation
- **861** [A project's stances are worked out from its acts, and each reader is told only what they may see of what moved](rulings/861.md). 26 December, a session, under Bob's delegation
- **862** [How a project's journal is kept, and what can be named in it](rulings/862.md). 26 December, a session, under Bob's delegation
- **863** [The open web in a run of the assistant's](rulings/863.md). 26 December, a session, under Bob's delegation
- **864** [A case's evidence is read twice, and nothing it can't tell is taken for nothing](rulings/864.md). 26 December, a session, under Bob's delegation
- **865** [A workbook's results are the cells that nothing in the file takes further, and no member is asked to name them](rulings/865.md). 26 December, a session, under Bob's delegation
- **866** [How a determination stands is worked out at each read, and every look pins what it was shown](rulings/866.md). 26 December, a session, under Bob's delegation
- **867** [A flow's current definition is answered at once, within a transaction too, and with no sight applied](rulings/867.md). 26 December, a session, under Bob's delegation
- **868** [Digits that may be a telephone number are found unless the text calls them a parcel's](rulings/868.md). 26 December, a session, under Bob's delegation
- **869** [A document answers for a litigation hold by every project it was ever limited to, and by those of the document it came from](rulings/869.md). 26 December, a session, under Bob's delegation
- **870** [Once a document is expunged, time tells of each date that moved, and then removes what it read there](rulings/870.md). 26 December, a session, under Bob's delegation
- **871** [Only a document that is unlawful to hold is destroyed in what is published, and the kernel itself refuses any other ground](rulings/871.md). 26 December, a session, under Bob's delegation
- **872** [What is told of a part of a sentence, of a denied cause and of one that breaks off](rulings/872.md). 26 December, a session, under Bob's delegation
- **873** [The shared cache's patience is real time, and what it wasn't given is offered once more at the end](rulings/873.md). 26 December, a session, under Bob's delegation
- **874** [After a copy is put back, no act lets an owner say which docket entry a response is](rulings/874.md). 26 December, Bob
- **875** [The check of an answer looks at the next sentence where it points back, at a heading, and at a thing's state and notes](rulings/875.md). 26 December, Bob
- **876** [What a copy put back lacks of the docket is found again from the public docket, or said not to be known](rulings/876.md). 26 December, a session, under Bob's delegation
- **877** [A flow's basis follows the sight of what it cites, and every dimension follows an expunging one way](rulings/877.md). 26 December, a session, under Bob's delegation
- **878** [A part of a source's sentence is told alone only where the rest is known to leave it whole](rulings/878.md). 26 December, a session, under Bob's delegation
- **879** [Only lookups use up the shared cache's patience, and no run waits for a write](rulings/879.md). 26 December, a session, under Bob's delegation
- **880** [The one-time measurement of the folding is dropped](rulings/880.md). 26 December, Bob
- **881** [A telephone number that looks just like figures stays readable where nobody has said what it is](rulings/881.md). 26 December, Bob
- **882** [Civicsmith is to tell a correction of a paywalled standard from a new edition of it](rulings/882.md). 26 December, Bob
- **883** [A telephone number of any country is found by a word beside it or by its shape](rulings/883.md). 26 December, a session, under Bob's delegation
- **884** [Asked for help, a `canon` command prints it and does nothing else](rulings/884.md). 26 December, a session, under Bob's delegation
- **885** [What was read out of an expunged document may be taken out of a bundle's files too](rulings/885.md). 26 December, a session, under Bob's delegation
- **886** [How a project's state is worked out and told](rulings/886.md). 26 December, a session, under Bob's delegation
- **887** [`canon` refuses an option that the command doesn't have](rulings/887.md). 26 December, a session, under Bob's delegation
- **888** [A case names the findings beneath its own, and says how far they were looked through for contradictions](rulings/888.md). 26 December, a session, under Bob's delegation
- **889** [The build cache's connections get five seconds before another address is tried](rulings/889.md). 26 December, a session, under Bob's delegation
- **890** [A case is judged by composing it again, by one table of checks](rulings/890.md). 26 December, a session, under Bob's delegation
- **891** [A rule that changed is marked beside a judgment that still stands](rulings/891.md). 26 December, Bob
- **892** [The duties adopted from a law's text stay once the team's copy of it is expunged](rulings/892.md). 26 December, Bob
- **893** [What a caller is told of a determination on a standard whose text is kept inside the team](rulings/893.md). 26 December, a session, under Bob's delegation
- **894** [What a copy put back can't tell of a docket is told as not known, by one table](rulings/894.md). 26 December, a session, under Bob's delegation
- **895** [What is done to a flow's stages is told by a feed](rulings/895.md). 26 December, a session, under Bob's delegation
- **896** [Digits beside an abbreviation that means a telephone are a number, however round they are](rulings/896.md). 26 December, a session, under Bob's delegation
- **897** [The public page of a case and its review copy say how far contradictions were looked for, as the signed page does](rulings/897.md). 26 December, a session, under Bob's delegation
- **898** [A void of a prepared case is written by whoever first tells it](rulings/898.md). 26 December, a session, under Bob's delegation
- **899** [A document's own words may fill a letter's blank for what was done, and go once that document is removed](rulings/899.md). 26 December, Bob
- **900** [What norms, judgments and contracts read from an expunged document goes from their bundles, in their history too](rulings/900.md). 26 December, a session, under Bob's delegation
- **901** [The order of work follows a project's amounts and connections by their feeds](rulings/901.md). 26 December, a session, under Bob's delegation
- **902** [The duties adopted from a contract's clauses stay too, once the team's copy of it is expunged](rulings/902.md). 26 December, Bob
- **903** [Whom a moved day is told to is kept with the move](rulings/903.md). 26 December, a session, under Bob's delegation
- **904** [Whether a conclusion is a finding against an office is asked as it is written](rulings/904.md). 26 December, Bob
- **905** [A removed document's passage goes from the team's own copy of a letter already sent too](rulings/905.md). 26 December, Bob
- **906** [The words of a standard kept inside the team are withheld by where they stand, by one rule](rulings/906.md). 26 December, a session, under Bob's delegation
- **907** [A request for records goes by the law of the body that is asked](rulings/907.md). 26 December, a session, under Bob's delegation
- **908** [A document that only a void case rests on can be limited at once](rulings/908.md). 26 December, a session, under Bob's delegation
- **909** [Digits beside any word that can mean a telephone are a number, whatever else the word means](rulings/909.md). 26 December, a session, under Bob's delegation
- **910** [What a case is given of the team's determinations, and how a held case learns that one reads otherwise](rulings/910.md). 26 December, a session, under Bob's delegation
- **911** [A place in a paid standard that was named by mistake stays closed to the assistant where the correction was missed](rulings/911.md). 26 December, Bob
- **912** [The build cache is given up only for failures, not for late answers](rulings/912.md). 26 December, a session, under Bob's delegation
- **913** [A records request's deadline is counted by the rules of the body asked, and gives two days where its start isn't known](rulings/913.md). 26 December, a session, under Bob's delegation
- **914** [Every read that quotes a document asks `keptFrom` by where its words stand](rulings/914.md). 26 December, a session, under Bob's delegation
- **915** [Whether an event's day moved is judged for each reader there can be, not for each set of limits](rulings/915.md). 26 December, a session, under Bob's delegation
- **916** [Only the entry that directly replaces another, and says that it corrects it, opens a place named by mistake](rulings/916.md). 26 December, a session, under Bob's delegation
- **917** [A name counts as it is written, and a connection is judged by how it stands now](rulings/917.md). 26 December, a session, under Bob's delegation
- **918** [How a team's actions are held](rulings/918.md). 26 December, a session, under Bob's delegation
- **919** [The feed of determinations tells what each rests on, as of each change](rulings/919.md). 26 December, a session, under Bob's delegation
- **920** [A request waits on the closed days of the office that receives it, and an office's own rule doesn't move the law's date](rulings/920.md). 26 December, a session, under Bob's delegation; (2) is Bob's too
- **921** [A kept text stays kept in the other copies of an expunged document's file](rulings/921.md). 26 December, a session, under Bob's delegation
- **922** [A name never tells whose an office is](rulings/922.md). 26 December, a session, under Bob's delegation
- **923** [What members do with an action](rulings/923.md). 26 December, a session, under Bob's delegation
- **924** [How litigation holds are kept](rulings/924.md). 26 December, a session, under Bob's delegation
- **925** [After an expunging no plain digest of the content stays, neither as a mark nor as a key](rulings/925.md). 26 December, Arch #16, under Bob's delegation
- **926** [How the dates of an action are kept, and what is proposed for it](rulings/926.md). 26 December, a session, under Bob's delegation
- **927** [Minutes, fiscal years and closed offices go by the body they are of](rulings/927.md). 26 December, a session, under Bob's delegation
- **928** [Which links a call may see is answered for links taken back too](rulings/928.md). 26 December, a session, under Bob's delegation
- **929** [A profile says which of its offices a kind of action is brought to](rulings/929.md). 26 December, a session, under Bob's delegation
- **930** [A letter the team sent isn't kept when it is brought in again after a passage went from it](rulings/930.md). 26 December, Bob
- **931** [What is told where a passage went from a letter the team sent](rulings/931.md). 26 December, Arch #16, under Bob's delegation
- **932** [The last six readers of a kept text ask where its words stand](rulings/932.md). 26 December, a session, under Bob's delegation
- **933** [What the dimensions read out of an expunged document goes with it](rulings/933.md). 26 December, a session, under Bob's delegation
- **934** [A covered copy goes by the finder's own answer of what a telephone number is](rulings/934.md). 26 December, a session, under Bob's delegation
- **935** [A word in a column's heading counts as beside the number](rulings/935.md). 26 December, a session, under Bob's delegation
- **936** [The key by which the marks of removed material are read goes along in both kinds of a team's copy](rulings/936.md). 26 December, Bob
- **937** [An outsider's reply that holds a whole standard that is sold is listed as received, without its text](rulings/937.md). 26 December, Bob
- **938** [How a finding against an office says that it cites no rule or duty](rulings/938.md). 26 December, a session, under Bob's delegation
- **939** [How an escalation stands is read off its acts](rulings/939.md). 26 December, a session, under Bob's delegation
- **940** [A document that holds a sold standard travels only as the passages relied on, whatever leads the case to it](rulings/940.md). 26 December, a session, under Bob's delegation
- **941** [A call of any class reads when the state of a duty's occurrence changed](rulings/941.md). 26 December, a session, under Bob's delegation
- **942** [A look or a register's import gives an assistant no words of a kept text, and confirms no guess of them](rulings/942.md). 26 December, a session, under Bob's delegation
- **943** [How a conclusion is asked whether it is a finding against an office](rulings/943.md). 26 December, a session, under Bob's delegation
- **944** [Whom a kept text names, and what is kept of a pair over it, is told to members alone](rulings/944.md). 26 December, a session, under Bob's delegation
- **945** [What moved under a determination is told change by change, by the sight of each change](rulings/945.md). 26 December, a session, under Bob's delegation
- **946** [No plain digest of what a prepared case rests on is kept, nor of its text](rulings/946.md). 26 December, a session, under Bob's delegation
- **947** [A note that comes to be kept leaves the search by the feeds of capture](rulings/947.md). 26 December, a session, under Bob's delegation
- **948** [A case states a finding against an office from its legs, and gives no words of a kept text by a search](rulings/948.md). 26 December, a session, under Bob's delegation
- **949** [The screens of a project and of the themes](rulings/949.md). 27 December, a session, under Bob's delegation
- **950** [A text kept inside the team is kept along the line of copies](rulings/950.md). 27 December, a session, under Bob's delegation
- **951** [What was taken out of a theme, and a change of owners that waits, are told by the ops beneath the screens](rulings/951.md). 27 December, a session, under Bob's delegation
- **952** [The lowest parts of the assistant may be tried with a real AI before Civicsmith is complete, with limits and budgets first](rulings/952.md). 27 December, Bob
- **953** [The screen of a question](rulings/953.md). 27 December, a session, under Bob's delegation
- **954** [The comparison of like cases is built before the trial installation](rulings/954.md). 27 December, Bob
- **955** [One fall of a strength has one id, whoever asks and whoever meets it first](rulings/955.md). 27 December, a session, under Bob's delegation
- **956** [How the comparison of like cases is divided among packages](rulings/956.md). 27 December, a session, under Bob's delegation
- **957** [A city's policy holds for all its departments, and its uneven use can itself be the finding](rulings/957.md). 27 December, Bob
- **958** [The fourth value names all that our government is bound by](rulings/958.md). 27 December, Bob
- **959** [That a body never took on a widely accepted standard may itself be the issue](rulings/959.md). 27 December, Bob
- **960** [A finding against an office never rests on a rule that didn't apply](rulings/960.md). 27 December, Bob
- **961** [What a city adopted or passed as law holds for its departments, as its policies do](rulings/961.md). 27 December, a session, under Bob's delegation
- **962** [A page's picture goes to an AI by its own media type, and four things about AI accounts are told](rulings/962.md). 27 December, a session, under Bob's delegation
- **963** [Every file that a PDF holds is told, and so are bytes joined to it](rulings/963.md). 27 December, a session, under Bob's delegation
- **964** [A search always says that what only a text kept inside the team would find is left out](rulings/964.md). 27 December, a session, under Bob's delegation
- **965** [The screens of AI](rulings/965.md). 27 December, a session, under Bob's delegation
- **966** [Every table's cells are searched for telephone numbers with their headings, and where no heading can be read the member is told](rulings/966.md). 27 December, a session, under Bob's delegation
- **967** [Captures that wait for somebody to vouch for them don't reach the queue](rulings/967.md). 27 December, a session, under Bob's delegation
- **968** [The home, the queue, and where to look something up](rulings/968.md). 27 December, a session, under Bob's delegation
- **969** [A to-do that names no act is marked done, and an invitation is a to-do](rulings/969.md). 27 December, a session, under Bob's delegation
- **970** [A file written in a document's own characters is told by its first bytes, and never opened](rulings/970.md). 27 December, a session, under Bob's delegation
- **971** [A whole copy of a sold standard isn't published on a docket, and a file that can't be told waits for a member's look](rulings/971.md). 27 December, a session, under Bob's delegation
- **972** [A team's own wizard scripts](rulings/972.md). 27 December, a session, under Bob's delegation
- **973** [People may be compared by race, ethnicity, sex, age or the like inside the team, and outside it only anonymized or as figures](rulings/973.md). 27 December, Bob
- **974** [An owner whose removal is voted on votes like any other, and all owners see the same](rulings/974.md). 27 December, Bob
- **975** [A scan of a sent letter too poor to read gives way to the letter's approved words, without the removed lines](rulings/975.md). 27 December, Bob
- **976** [A finding against an office names what the office is measured against](rulings/976.md). 27 December, Bob
- **977** [A file with something joined to it is graded high, since not all of it was looked through](rulings/977.md). 27 December, a session, under Bob's delegation
- **978** [A web page's attributes are found as browsers find them](rulings/978.md). 27 December, a session, under Bob's delegation
- **979** [A member's word on sold text speaks for just the files it was given for, those that can't be opened included](rulings/979.md). 27 December, a session, under Bob's delegation
- **980** [An owner signs the case they prepared, and it is published as soon as its files are carried](rulings/980.md). 27 December, a session, under Bob's delegation
- **981** [Once a passage goes from a letter the team sent, all that was read from its old file goes too, and whoever may know is told](rulings/981.md). 27 December, a session, under Bob's delegation
- **982** [How an open vote to remove an owner is shown and counted](rulings/982.md). 27 December, a session, under Bob's delegation
- **983** [A cell that names a value's kind says that the next is a telephone number only where that one's heading names nothing of its own](rulings/983.md). 27 December, a session, under Bob's delegation
- **984** [In the published copy of a document that lists private persons by race or the like, what tells who they are is covered, and the race stays](rulings/984.md). 27 December, Bob
- **985** [An administrator whose removal is voted on votes like any other, and all administrators see the same](rulings/985.md). 27 December, Bob
- **986** [A sent letter that is itself limited, brought in again as it was sent, is refused to whoever can see it and kept for whoever can't](rulings/986.md). 27 December, Bob
- **987** [That a rule applied to what an office did is the member's word, asked by itself and stated in the case as the team's](rulings/987.md). 27 December, a session, under Bob's delegation
- **988** [The digest of a removed document goes from the receipts of whatever was made from it](rulings/988.md). 27 December, a session, under Bob's delegation
- **989** [Preparing, signing and answering for a case, on five screens](rulings/989.md). 27 December, a session, under Bob's delegation
- **990** [A member never claims that anybody broke a rule; only Civicsmith states it](rulings/990.md). 27 December, Bob
- **991** [Two cases on the same issue never contradict each other, so Civicsmith itself states whether a rule was followed](rulings/991.md). 27 December, Bob
- **992** [No check is repeated without need](rulings/992.md). 27 December, Bob
- **993** [Each thing is worked out once while Civicsmith answers a member](rulings/993.md). 27 December, a session, under Bob's delegation
- **994** [Only a list that Civicsmith publishes, the same for everybody, gives a verdict on whether a rule was followed](rulings/994.md). 27 December, a session, under Bob's delegation
- **995** [The evidence decides whether a rule was broken, never a member; and Civicsmith comes to state it right after filings](rulings/995.md). 27 December, Bob
- **996** [A member's device keeps what was said with the assistant for 30 days, or until the project publishes, whichever comes first](rulings/996.md). 27 December, Bob
- **997** [Once a register's file is expunged as a document, no fingerprint of it stays, and a case that cites its rows says so](rulings/997.md). 27 December, a session, under Bob's delegation
- **998** [A payment, a table's edition or a duty's match that went with a letter is told where an answer rested on it](rulings/998.md). 27 December, a session, under Bob's delegation
- **999** [What a place's records law asks of an office is told, and a watch says that other work relies on it](rulings/999.md). 27 December, a session, under Bob's delegation
- **1000** [What readers sent on a draft and still waits is answered by one look, to everybody who has joined the project](rulings/1000.md). 27 December, a session, under Bob's delegation
- **1001** [The founder of a team can be voted out as an administrator like any other](rulings/1001.md). 27 December, a session, while Bob is away; overturned by Bob, item 1083
- **1002** [What waits on a case's docket is read by its case, and a filing whose words are gone can be stated anew](rulings/1002.md). 27 December, a session, under Bob's delegation
- **1003** [`slice/filings` has its code: the texts a team sends, and what goes from them and from what was sent](rulings/1003.md). 27 December, a session, under Bob's delegation
- **1004** [`found/rule-questions` has its entry in the canon, and three wordings on what the evidence shows of a rule are settled](rulings/1004.md). 27 December, a session, under Bob's delegation
- **1005** [Before a pull request with code merges, whoever lands it looks whether code has come onto `main` since its `ci` ran](rulings/1005.md). 27 December, a session, under Bob's delegation
- **1006** [The screens say that something read in a letter was removed](rulings/1006.md). 27 December, a session, under Bob's delegation
- **1007** [Sixteen slices hand on that something read in a letter was removed](rulings/1007.md). 27 December, a session, under Bob's delegation
- **1008** [Every open vote says who began it, why and who has voted, and whoever it is about votes too](rulings/1008.md). 27 December, a session, under Bob's delegation
- **1009** [A PDF made to keep the reader at work, or to fill its memory, is read within bounds and says what it didn't come to](rulings/1009.md). 27 December, a session, under Bob's delegation
- **1010** [An escalation ends as restored by a cure alone, and a new determination of the same act can only show that there was no breach; and `slice/norm-answers` has its entry in the canon](rulings/1010.md). 27 December, a session, under Bob's delegation
- **1011** [A records law says what it rests on, and a kind of action what its place calls it](rulings/1011.md). 27 December, a session, under Bob's delegation
- **1012** [An imported edition is read as its publisher laid it out, with what each finding rests on](rulings/1012.md). 27 December, a session, under Bob's delegation
- **1013** [Whether a policy or a standard binds a body is undetermined where nothing is recorded](rulings/1013.md). 27 December, a session, under Bob's delegation
- **1014** [An act that the office itself undid is a cure too, told as "undone" and never as "followed"](rulings/1014.md). 27 December, a session, while Bob is away; his answer is open
- **1015** [What a letter carries of Civicsmith's statement, and to whom; and the templates are a package of their own](rulings/1015.md). 27 December, a session, under Bob's delegation
- **1016** [The checks a case is held to are two packages: what they find is worded in `slice/case-check-forms`](rulings/1016.md). 27 December, a session, under Bob's delegation
- **1017** [What a case carries for the outcomes it states, and what voids it while held](rulings/1017.md). 27 December, a session, under Bob's delegation
- **1018** [A member's own words never say whether an office or an official followed a rule](rulings/1018.md). 27 December, a session, under Bob's delegation; his answer on "followed" is open
- **1019** [What a breach did, and what cured it, are a package of their own: `slice/breach-effects`](rulings/1019.md). 27 December, a session, under Bob's delegation
- **1020** [What the evidence shows of a rule is worked out by fixed steps, and is not known wherever a word of a passage isn't](rulings/1020.md). 27 December, a session, under Bob's delegation
- **1021** [Every answer of the substrate says when something it rests on went with a letter's old file](rulings/1021.md). 27 December, a session, under Bob's delegation
- **1022** [A PDF is redacted with its objects read as they are asked for, and what is held of it has a bound](rulings/1022.md). 27 December, a session, under Bob's delegation
- **1023** [A case is silent about a rule only where something that counts for its own project, and can't be published, matters to the outcome](rulings/1023.md). 27 December, a session, under Bob's delegation; `qkm4h3vs8` and `qfyvrj1mv` are open
- **1024** [The team's templates are kept by `slice/filing-templates`, and nobody is told or refused anything else than before](rulings/1024.md). 27 December, a session, under Bob's delegation
- **1025** [A rule finds its list of questions by its exact words and its citation, and a list judges only the bodies it was made for](rulings/1025.md). 27 December, a session, under Bob's delegation; `qfa275cgc` is open
- **1026** [Within one call each thing is worked out once, and any write empties what was kept](rulings/1026.md). 27 December, a session, under Bob's delegation
- **1027** [A passage goes from a sent letter wherever it stands, changed or misread too, and a scan that can't tell gives way to the approved words](rulings/1027.md). 27 December, a session, under Bob's delegation; `qvd0sm1xw` is open
- **1028** [A document limited to named projects never goes into a case uncited, and an outcome that needs it isn't stated](rulings/1028.md). 27 December, a session, under Bob's delegation; `q37s8m4vz`, `qfyvrj1mv` and `qkm4h3vs8` are open
- **1029** [The docket offers, as the one responding, each office whose act a case states a determination of](rulings/1029.md). 27 December, a session, under Bob's delegation
- **1030** [Whoever presses a breach is told what went of it, and whoever prepares a case, what went of an event](rulings/1030.md). 27 December, a session, under Bob's delegation
- **1031** [A case states a rule's outcome in Civicsmith's own sentences with all it was worked out from, and of a missing outcome only that there is none](rulings/1031.md). 27 December, a session, under Bob's delegation; `qfyvrj1mv` and `qk0wcfwf2` are open
- **1032** [Three of the templates' six entries leave `slice/filings`; the three it still carries out stay](rulings/1032.md). 27 December, a session, under Bob's delegation
- **1033** [A small hostile PDF is cleaned or refused, and no longer ends the process](rulings/1033.md). 27 December, a session, under Bob's delegation
- **1034** [A stranger works out again from the case file alone whether a rule was followed](rulings/1034.md). 27 December, a session, under Bob's delegation; `qfyvrj1mv` is open
- **1035** [A passage tells how legible the page was of each part that a machine read](rulings/1035.md). 27 December, a session, under Bob's delegation
- **1036** [Tests come to a determination by one place](rulings/1036.md). 27 December, a session, under Bob's delegation
- **1037** [A case file carries the questions and the calendar each stated rule was worked out by](rulings/1037.md). 27 December, a session, under Bob's delegation; `qk0wcfwf2` is open
- **1038** [An office file's parts are read when they are come to, and words that redaction left in a copy go](rulings/1038.md). 27 December, a session, under Bob's delegation; the like in PDFs, web pages and mailboxes is open (`njx2k57rv`)
- **1039** [Words that a rule was followed are found as those that it was broken are, and a quotation passes only where its words are given](rulings/1039.md). 27 December, a session, under Bob's delegation; `qfa275cgc` is open
- **1040** [What went with a document that is expunged is told to whoever could see it as it went](rulings/1040.md). 27 December, a session, under Bob's delegation
- **1041** [What keeps an archive out of a case says whether it passes by itself](rulings/1041.md). 27 December, a session, under Bob's delegation
- **1042** [The pages say what went, wherever an answer beneath them tells it](rulings/1042.md). 27 December, a session, under Bob's delegation; a question's strength in a project is still silent (`n676jnt0t`)
- **1043** [No test above the determinations makes one by itself any more](rulings/1043.md). 27 December, a session, under Bob's delegation; a letter that can't be approved after a purge is open (`n3nhg41ev`)
- **1044** [A case states no member's yes that an office broke a rule, and discloses a tie to the office whose act it judges](rulings/1044.md). 27 December, a session, under Bob's delegation
- **1045** [A redacted copy of a web page or a text holds only what was read of it, and what can't be told is refused](rulings/1045.md). 27 December, a session, under Bob's delegation; mailboxes are refused
- **1046** [A packet for the team's lawyer says no more than a letter does on whether a rule was followed](rulings/1046.md). 27 December, a session, under Bob's delegation; `qg10p41t7`, `qr4zaw5t4` and `qfa275cgc` are open
- **1047** [A redacted PDF holds only what its pages lead to, and where it can't be told what something says, no copy is made](rulings/1047.md). 27 December, a session, under Bob's delegation
- **1048** [What was recorded for an office counts for the one it was corrected to, and a correction can undo what rested on it](rulings/1048.md). 27 December, a session, under Bob's delegation; `nx7zavxde` is open
- **1049** [California's eight rule lists stand in code as drafts, which no person has checked and nothing that runs reads](rulings/1049.md). 27 December, a session, under Bob's delegation; `qgd915vf8` is open
- **1050** [The published page and the review copy show each rule, its questions, what answers each, and what Civicsmith states or that it states nothing](rulings/1050.md). 27 December, a session, under Bob's delegation; `qfyvrj1mv` and `qk0wcfwf2` are open
- **1051** [A letter that cites a determination can be approved again once the act's paper was purged](rulings/1051.md). 27 December, a session, under Bob's delegation; `ny2tzx20h` is open
- **1052** [A question's strength on a project says what went of all that it is read through, in a rerun too](rulings/1052.md). 27 December, a session, under Bob's delegation
- **1053** [What organizations' acts and reads are asked and answer is a package of its own](rulings/1053.md). 27 December, a session, under Bob's delegation
- **1054** [A packet for the team's lawyer says how each thing stands, and nowhere in a member's words that a rule was broken](rulings/1054.md). 27 December, a session, under Bob's delegation; `qg10p41t7` is open
- **1055** [A search about an office finds what was recorded for each office read as the same one](rulings/1055.md). 27 December, a session, under Bob's delegation
- **1056** [What the evidence shows of a rule is worked out from what members lay before its questions, and what is missing or removed leaves it not known](rulings/1056.md). 27 December, a session, under Bob's delegation; `qkm4h3vs8`, `qfyvrj1mv` and `qfa275cgc` are open
- **1057** [How like cases are recorded, set side by side and counted](rulings/1057.md). 27 December, a session, under Bob's delegation
- **1058** [What an office is held to, and how the uneven use of a policy is counted](rulings/1058.md). 27 December, a session, under Bob's delegation
- **1059** [The forms of organizations stand in a contract of their own, and nobody who uses them changes a line](rulings/1059.md). 27 December, a session, under Bob's delegation
- **1060** [Two cases of signing put a copy back step by step, no longer in one write](rulings/1060.md). 27 December, a session, under Bob's delegation
- **1061** [What is proposed in analysis is a package of its own, and the assistant says of no rule whether it was followed](rulings/1061.md). 27 December, a session, under Bob's delegation
- **1062** [A stray quote in a file hides no words, and a marked picture stays in a redacted copy in no other form](rulings/1062.md). 27 December, a session, under Bob's delegation
- **1063** [Nobody who concludes is asked whether an office broke a rule, and a conclusion that says so in its own words is refused](rulings/1063.md). 27 December, a session, under Bob's delegation; `qfa275cgc` and `njh17h8dw` are open
- **1064** [A duty arises only where its source was in force on the day that sets it off](rulings/1064.md). 27 December, a session, under Bob's delegation; `qs9wxebng` is open
- **1065** [Each shape of an older office drawing is a drawing of its own](rulings/1065.md). 27 December, a session, under Bob's delegation
- **1066** [What the assistant proposes in a run over a project belongs to that project, in ten packages](rulings/1066.md). 27 December, a session, under Bob's delegation; `nwd92j0qk` is open
- **1067** [The answer whether an office broke a rule is no longer kept with a conclusion](rulings/1067.md). 27 December, a session, under Bob's delegation
- **1068** [What the assistant proposes for an action or a letter belongs to its run's project](rulings/1068.md). 27 December, a session, under Bob's delegation
- **1069** [The screen on one act beside its rules has its package, and the assistant's panel shows what Civicsmith states of a rule apart from the assistant's words](rulings/1069.md). 27 December, a session, under Bob's delegation
- **1070** [What is proposed in analysis has its own package on main, and the assistant is told which open proposals are its own](rulings/1070.md). 27 December, a session, under Bob's delegation
- **1071** [A suggestion that a member had taken up already says so, and no machine's draft justifies a statement in a bias set](rulings/1071.md). 27 December, a session, under Bob's delegation
- **1072** [A determination takes no outcome any more: each rule reads as the evidence shows](rulings/1072.md). 27 December, a session, under Bob's delegation
- **1073** [An action carries Civicsmith's own statement of what the evidence shows of a rule](rulings/1073.md). 27 December, a session, under Bob's delegation
- **1074** [A file cut from an archive is told by what confirms that archive, and what the archive lacks is asked for again](rulings/1074.md). 27 December, a session, under Bob's delegation; merged by Bob's word
- **1075** [In five more packages a member's reason takes no mark of a machine's draft](rulings/1075.md). 27 December, a session, under Bob's delegation
- **1076** [The assistant is built: what it may use, say and propose](rulings/1076.md). 27 December, a session, under Bob's delegation
- **1077** [How the assistant's panel shows, keeps and waits](rulings/1077.md). 27 December, a session, under Bob's delegation
- **1078** [A cure is a later act that followed the rule, or the act itself undone; and harm goes by what the evidence shows now](rulings/1078.md). 27 December, a session, under Bob's delegation; `qxq2d4wdk` is open
- **1079** [A case's record of actions, and what a member is told before starting one, go by Civicsmith's own statement](rulings/1079.md). 27 December, a session, under Bob's delegation
- **1080** [Matter: one act of an office beside its rules, with what the evidence shows of each](rulings/1080.md). 27 December, a session, under Bob's delegation; `qea7gb1zf` is open
- **1081** [On Matter a member brings evidence to a rule's question, leaves something out or asks for what is missing, and never gives the outcome](rulings/1081.md). 27 December, a session, under Bob's delegation
- **1082** [No screen asks whether a rule was broken: a question, two documents in tension, a rule and the queue lead to Matter](rulings/1082.md). 27 December, a session, under Bob's delegation
- **1083** [The founder of a team can never be voted out as an administrator](rulings/1083.md). 27 December, Bob
- **1084** [While a vote on a removal is open, nobody may remove for good the reasons given in it](rulings/1084.md). 27 December, Bob
- **1085** [The canon follows what was built on 27 December, and the system never offers the reason for opening an escalation](rulings/1085.md). 27 December, a session, under Bob's delegation
- **1086** [Everything in a published case is supported by the evidence, and the member has the final say on what goes in](rulings/1086.md). 27 December, Bob
- **1087** [A published case holds two kinds of content, clearly declared: what is based on facts, and opinion](rulings/1087.md). 28 December, Bob
- **1088** [Civicsmith checks how a case marks its facts and opinions, and then the publisher confirms](rulings/1088.md). 28 December, Bob
- **1089** [Evidence that points the other way may be left out only if the case says so, and no conclusion conflicts with it](rulings/1089.md). 28 December, Bob
- **1090** [All owners of a project agree on what goes into its case, and one of them signs](rulings/1090.md). 28 December, Bob
- **1091** [A person's part stays in a case, and the publication chooses between name and title](rulings/1091.md). 28 December, Bob
- **1092** [Bias is declared and its impact shown in all publications](rulings/1092.md). 28 December, Bob
- **1093** [A hidden project's internal thinking may be published along with its case if the publisher agrees](rulings/1093.md). 28 December, Bob
- **1094** [Rule 14 that every AI is told is reworded, and a 24th is added on opinions](rulings/1094.md). 28 December, Bob
- **1095** [A case may claim no broken rule; where it cites one and can state no outcome it gives the reason, and the owner is warned first](rulings/1095.md). 27 December, Bob
- **1096** [Whoever holds material limited to some projects is told which other projects could use it, and can share it with those](rulings/1096.md). 27 December, Bob
- **1097** [A reset link that an administrator makes for another reaches only the one who lost their password](rulings/1097.md). 27 December, Bob
- **1098** [No outcome goes out of the team on a withheld source's document that nothing shows to be genuine](rulings/1098.md). 27 December, Bob
- **1099** [An act that the office undid counts as putting the breach right](rulings/1099.md). 27 December, Bob
- **1100** [Where a law asks that a letter name the breach, the letter keeps the law's heading, and no sentence says that a rule was broken](rulings/1100.md). 27 December, Bob
- **1101** [A letter already sent shows that Civicsmith's statement has changed, and nobody has to write again](rulings/1101.md). 27 December, Bob
- **1102** [Where a new edition states another outcome than an earlier one, Civicsmith says so beside the rule](rulings/1102.md). 27 December, Bob
- **1103** [A member doesn't say in their own words that a rule was followed, either](rulings/1103.md). 27 December, Bob
- **1104** [The sessions may read two more websites, so that two offices' deadlines can show one day](rulings/1104.md). 27 December, Bob
- **1105** [A short passage goes from a sent letter only where Civicsmith filled it in, and the member is told](rulings/1105.md). 27 December, Bob
- **1106** [A packet for the team's defense quotes word for word what the team said and is attacked for](rulings/1106.md). 28 December, Bob
- **1107** [A case comes first: a letter says that a rule was broken only once a case states it](rulings/1107.md). 27 December, Bob
- **1108** [A law that expired has expired, and what rests on it is worked out anew](rulings/1108.md). 28 December, Bob
- **1109** [Other numbers by race or the like over the same acts are published only where nobody can be singled out](rulings/1109.md). 28 December, Bob
- **1110** [A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before](rulings/1110.md). 28 December, Bob
- **1111** [The owners may leave an event out of a case's timeline, and a statement of what was left out may say the same as the last edition's](rulings/1111.md). 28 December, a session, under Bob's delegation
- **1112** [A published case is bound by its claims: it is complete about them, and about nothing else](rulings/1112.md). 28 December, Bob
- **1113** [A fault in what Civicsmith ships is reported by a short standard description, dropped to civicsmith.dev; it is built just before the first general release](rulings/1113.md). 28 December, Bob
- **1114** [An outcome names the part of the rule it speaks of, whichever way it comes out, and what wasn't looked at stands beside it](rulings/1114.md). 28 December, Bob
- **1115** [Civicsmith learns by one process how to talk to each AI model, and grades what the model can do, or concludes that it isn't capable](rulings/1115.md). 28 December, Bob
- **1116** [One map says which AI model is right for which of Civicsmith's jobs, for the team that builds it and for members](rulings/1116.md). 28 December, Bob
- **1117** [The session directs the shape of the map of AI models, the process and the order of its steps, and the tests are kept cheap](rulings/1117.md). 28 December, Bob
- **1118** [The session goes on with the tests of AI models without asking at each step, while the costs are watched; they are developed in stages](rulings/1118.md). 28 December, Bob
- **1119** [Two standards: one by which an AI is offered for a kind of work, and a stricter one for what is published](rulings/1119.md). 28 December, Bob
- **1120** [A page too poor for ordinary text recognition is read by two AIs of different makers where the team has both, and where they differ the member decides](rulings/1120.md). 28 December, Bob
- **1121** [The groups in the map of AI models fold, and each carries its overall figures, since a model may come to be assigned to a group](rulings/1121.md). 28 December, Bob
- **1122** [Scanned pages that seem to hold a table are read by the team's AIs too, by default, and an administrator can turn that off](rulings/1122.md). 28 December, Bob
- **1123** [The AI tests' results are kept in the store, the tests of all 41 jobs are confirmed, and one workflow for each model runs what is missing, from several accounts at once](rulings/1123.md). 28 December, Bob
- **1124** [The store for the AI tests is built into the canon's own system, and its code goes on `main`](rulings/1124.md). 28 December, Bob
- **1125** [An AI may determine that a rule was broken, as a proposed interpretation with all the evidence for and against, which a member must explicitly agree to](rulings/1125.md). 28 December, Bob
- **1126** [Rule 14 of those every AI is told has new words, so that an AI may propose that a rule was broken, and it is told while the AI looks too](rulings/1126.md). 29 December, Bob
- **1127** [The evidence for and against a determination, proposed or agreed to by a member, is evidence of the project's own record, and an AI only helps with what Civicsmith does without one](rulings/1127.md). 29 December, Bob
- **1128** [An AI counts no days itself: a function of the program does, and an AI may call it](rulings/1128.md). 29 December, Bob
- **1129** [Eight answer keys of the AI tests are mended, although each mend lets some answers pass that failed](rulings/1129.md). 29 December, Bob
- **1130** [Eight more places in the AI tests are mended, although each mend lets some answers pass that failed](rulings/1130.md). 29 December, Bob
- **1131** [Five more places in the AI tests are mended, although each mend lets some answers pass that failed](rulings/1131.md). 29 December, Bob
- **1132** [Seven more kinds of places in 22 AI tests are mended, although each mend lets some answers pass that failed](rulings/1132.md). 29 December, Bob
- **1133** [The limits for the AI tests are raised, to $8 for Anthropic and $7 for OpenAI](rulings/1133.md). 29 December, Bob
- **1134** [Arch #26 is the lead Arch, and gives out the numbers of items](rulings/1134.md). 29 December, Bob
- **1135** [No AI model is tested until the AI tests have themselves been tested, debugged and corrected](rulings/1135.md). 29 December, Bob
- **1136** [Four more places in six AI tests are mended, although each mend lets some answers pass that failed](rulings/1136.md). 29 December, Bob
- **1137** [Port and Port B each refresh themselves at half their context](rulings/1137.md). 29 December, Bob
- **1138** [While Bob is away no session stops to ask him: its questions wait in the viewer](rulings/1138.md). 29 December, Bob
- **1139** [The day of an act is told in the place's own time](rulings/1139.md). 29 December, a session, under Bob's delegation
- **1140** [The founder is never voted out, and the reasons in an open vote stay, as built](rulings/1140.md). 29 December, a session, under Bob's delegation
- **1141** [A duty whose law has ended is owed no more, as built](rulings/1141.md). 29 December, a session, under Bob's delegation
- **1142** [An administrator's reset link does nothing for whoever made it, as built](rulings/1142.md). 29 December, a session, under Bob's delegation
- **1143** [Whoever concludes is told when nothing for the finding counts, and isn't refused](rulings/1143.md). 29 December, a session, under Bob's delegation
- **1144** [The assistant can propose in analysis, from what a member hands over and nothing else](rulings/1144.md). 29 December, a session, under Bob's delegation
- **1145** [A counsel packet reads as moved when the evidence shows something else of a rule](rulings/1145.md). 29 December, a session, under Bob's delegation
- **1146** [An escalation begins, goes on and ends by what the evidence shows, as built](rulings/1146.md). 29 December, a session, under Bob's delegation
- **1147** [Whoever holds limited material can share it with more projects that they pick](rulings/1147.md). 29 December, a session, under Bob's delegation
- **1148** [Whoever holds limited material is told, once for each question, which projects it may bear on](rulings/1148.md). 29 December, a session, under Bob's delegation
- **1149** [A member's reason for an act takes no mark of a machine's draft](rulings/1149.md). 29 December, a session, under Bob's delegation
- **1150** [A passage goes from a sent letter for real, and with it what an AI had made of the letter's old file](rulings/1150.md). 29 December, a session, under Bob's delegation
- **1152** [The reason of a voter who left stays while the vote on a removal is open](rulings/1152.md). 29 December, a session, under Bob's delegation
- **1153** [A letter never says in the team's own words whether a rule was followed, and an act's day in it is the place's own](rulings/1153.md). 29 December, a session, under Bob's delegation
- **1154** [An outcome names the part of the rule it speaks of, and what was not looked at: how it was built](rulings/1154.md). 29 December, a session, under Bob's delegation
- **1155** [A letter or a filing carries Civicsmith's own statement whole or not at all, and "not followed" waits for a case that says so](rulings/1155.md). 29 December, a session, under Bob's delegation
- **1156** [A case states the rules that its owners put there, each whole, and names one left out that points the other way](rulings/1156.md). 29 December, a session, under Bob's delegation
- **1157** [A case says exactly which act it speaks of](rulings/1157.md). 29 December, Bob
- **1158** [A case may describe a law's ambiguity, and suggest that an office isn't following the law's spirit](rulings/1158.md). 29 December, Bob
- **1159** [Whoever is asked to agree to a new administrator is told where an administrator's link was used on that member's account in the last 90 days](rulings/1159.md). 29 December, Bob
- **1160** [`slice/plans` never waited for Bob's word, and no session says that he said what he didn't](rulings/1160.md). 29 December, Bob
- **1161** [An AI looks by itself through members' private documents for those that bear on another project's question; for everybody else it goes by names](rulings/1161.md). 29 December, Bob
- **1162** [A duty whose law ended first has no due day in a case, and its own page says that the law ended, and when](rulings/1162.md). 29 December, a session, under Bob's delegation
- **1163** [A letter can say that a rule was not followed once a case of the team states the same](rulings/1163.md). 29 December, a session, under Bob's delegation
- **1164** [Whoever pays for the AI's own look through private documents sees only the total, without names](rulings/1164.md). 29 December, Bob
- **1165** [A packet for the team's lawyer carries Civicsmith's own statement whole, or says why there is none](rulings/1165.md). 29 December, a session, under Bob's delegation
- **1166** [An answer keeps what still stands when a document goes, and a change to a duty is told to who sees only a part by their own reading](rulings/1166.md). 29 December, a session, under Bob's delegation
- **1167** [An administrator agrees to make a member one too on Members alone, where the links used on that account are told first](rulings/1167.md). 29 December, a session, under Bob's delegation
- **1168** [When a law that an action goes under ends, its later dates go, and whoever answers for the action is told once](rulings/1168.md). 29 December, a session, under Bob's delegation
- **1169** [The papers that Civicsmith's own statement was worked out from are exhibits of a packet for the team's lawyer](rulings/1169.md). 29 December, a session, under Bob's delegation
- **1170** [The page on an act says which days an outcome goes by, and which papers of a search weren't read whole or checked](rulings/1170.md). 29 December, a session, under Bob's delegation
- **1171** [What waits for the owner of an AI account, and an act of theirs can settle, is in their queue](rulings/1171.md). 29 December, a session, under Bob's delegation
- **1172** [What finds the columns that tell who is on a list of private persons by race or the like is built, and nothing uses it yet](rulings/1172.md). 29 December, a session, under Bob's delegation
- **1173** [Private material is matched to questions by every name but a government's](rulings/1173.md). 29 December, a session, under Bob's delegation
- **1174** [A list of questions names words that the law gives no measure for as not looked at, beside what can be checked](rulings/1174.md). 29 December, a session, under Bob's delegation
- **1175** [What a case covers of a home address, a telephone number or a member's mark is gone from the copy's file and from its text](rulings/1175.md). 29 December, a session, under Bob's delegation
- **1176** [Which AI models Civicsmith learns and tests follows what teams come with](rulings/1176.md). 29 December, Bob
- **1177** [A plan is built: its matters, options, scenarios and replies, and what it shows follows the evidence](rulings/1177.md). 29 December, a session, under Bob's delegation
- **1178** [A member can ask for the assistant's work in analysis, and the assistant can ask the program for a due date](rulings/1178.md). 29 December, a session, under Bob's delegation
- **1179** [Speech to text isn't planned, and what was learned of it stays on record](rulings/1179.md). 29 December, Bob
- **1180** [A published case mentions a person's race, gender, ethnicity, age or the like where it is material to the case, and otherwise not](rulings/1180.md). 29 December, Bob
- **1181** [Where an AI's provider marks its final answer, only that is the answer](rulings/1181.md). 29 December, Bob
- **1182** [Rules 15 and 16 are told to an AI while it looks through the record too, and not only when it writes](rulings/1182.md). 29 December, Bob
- **1183** [In the tests of AIs, an answer that the program failed and a reader has cleared counts as right](rulings/1183.md). 29 December, Bob
- **1184** [An action's dates ask whether their law has ended only once their day is over](rulings/1184.md). 29 December, a session, under Bob's delegation
- **1185** [Where a private person's race or the like is material to the case, the case may name that person beside it, where its owners say why](rulings/1185.md). 29 December, Bob
- **1186** [The store judges a statement's text once, and not at every run](rulings/1186.md). 29 December, a session, under Bob's delegation
- **1187** [Thanks name the rule that was followed, the part of it, and what wasn't looked at](rulings/1187.md). 29 December, a session, under Bob's delegation
- **1188** [The page on an act shows what came of a breach, what put it right, and what the team does about it](rulings/1188.md). 29 December, a session, under Bob's delegation
- **1189** [Work that a member asks for is kept, and stands in the queue of the member who asked](rulings/1189.md). 29 December, a session, under Bob's delegation
- **1190** [The members of a project see a request for work, and the first who takes it has it](rulings/1190.md). 29 December, Bob
- **1191** [No test is run unnecessarily, and that must be true whenever he asks](rulings/1191.md). 29 December, Bob
- **1192** [What is proposed in analysis is decided on Calculation, and an AI is told once what an argument is](rulings/1192.md). 29 December, a session, under Bob's delegation
- **1193** [The tests of `slice/success-records` ask as a case asks, and read their rules once a call](rulings/1193.md). 29 December, a session, under Bob's delegation
- **1194** [A published list of questions is judged once for its place, and not at each reading of a norm](rulings/1194.md). 29 December, a session, under Bob's delegation
- **1195** [Options are proposed for a plan, a recorded reply says what it will set going, and a plan has one line of time](rulings/1195.md). 29 December, a session, under Bob's delegation
- **1196** [That a duty ended or came overdue is told to each member by the documents they may see, and to nobody else](rulings/1196.md). 29 December, a session, under Bob's delegation
- **1197** [Work that a team's AI can't do is told with the AIs that can](rulings/1197.md). 29 December, a session, under Bob's delegation
- **1198** [A plan says that the portion of a law it rests on has ended, and tells it to nobody who may not see that](rulings/1198.md). 29 December, a session, under Bob's delegation
- **1199** [An AI's own look through limited documents is built, and is on for nobody](rulings/1199.md). 29 December, a session, under Bob's delegation
- **1200** [A member starts the assistant on work that stands in their queue](rulings/1200.md). 29 December, a session, under Bob's delegation
- **1201** [On a matter's page members record what changed for the better, and carry it into a case](rulings/1201.md). 29 December, a session, under Bob's delegation
- **1202** [A letter quotes the team's own words as nobody else's, and lists only exhibits that stand](rulings/1202.md). 29 December, a session, under Bob's delegation
- **1203** [Work asked for in a project is shared with its members, and the first who takes it has it](rulings/1203.md). 29 December, a session, under Bob's delegation
- **1206** [A request whose run has ended can be given to the assistant again](rulings/1206.md). 29 December, a session, under Bob's delegation
- **1204** [A published case and a review copy treat a document by whether it was public](rulings/1204.md). 29 December, a session, under Bob's delegation
- **1207** [What a public document says of people isn't hidden in a published case](rulings/1207.md). 29 December, Bob
- **1208** [The paid run of the AI tests may begin, with `gpt-6-luna` and `claude-haiku-5-5`, within $8 for OpenAI and $9 for Anthropic](rulings/1208.md). 29 December, Bob
- **1209** [The three mended AI modules go to `main` now, before the paid run](rulings/1209.md). 29 December, Bob
- **1210** [The three mended AI modules are on `main`](rulings/1210.md). 29 December, a session, under Bob's delegation
- **1211** [How the use of a policy is counted, and how numbers by race or the like are told outside the team](rulings/1211.md). 29 December, a session, under Bob's delegation
- **1212** [An office's reliance on a policy, and an office outside a rule, are recorded](rulings/1212.md). 29 December, a session, under Bob's delegation
- **1213** [A duty can be kept to acts whose amount lies within limits](rulings/1213.md). 29 December, a session, under Bob's delegation
- **1214** [What an office said and decided on one act is held in its documents' words](rulings/1214.md). 29 December, a session, under Bob's delegation
- **1215** [A date whose duty rests on one provision of a law says that the provision ended, not the whole law](rulings/1215.md). 29 December, a session, under Bob's delegation
- **1216** [A photo that was public is shown as it is, a list that wasn't public isn't published, and nobody has to confirm that a document was public](rulings/1216.md). 29 December, Bob
- **1217** [How a photo goes into a published case: a public one as it is, and of any other it is asked whether it shows a list of private persons](rulings/1217.md). 30 December, a session, under Bob's delegation
- **1218** [A home address that a public document itself prints may stay in sight in the case's copy](rulings/1218.md). 29 December, Bob
- **1219** [What was asked for stands on the page where it was asked, and the assistant can be started again from the queue](rulings/1219.md). 29 December, a session, under Bob's delegation
- **1220** [What the parts of a table are is a package of its own](rulings/1220.md). 29 December, a session, under Bob's delegation
- **1221** [A member freezes what an office did into a table, with the reason, the decision and whom it concerned](rulings/1221.md). 29 December, a session, under Bob's delegation
- **1222** [What decides whether tests run again after a change of code is the package, and nothing finer](rulings/1222.md). 29 December, Bob
- **1223** [A case's owners choose on its page which rules it states, and alone see what they are warned of; every member of the project reads what the case says of each](rulings/1223.md). 29 December, a session, under Bob's delegation
- **1224** [The black over words in a PDF tells no width where it can, and lists where it can't; and an owner is told when a duty's day rests on something hidden](rulings/1224.md). 30 December, a session, under Bob's delegation
- **1225** [The pages of a rule, an office and a duty show and take what items 1212 and 1213 record](rulings/1225.md). 29 December, a session, under Bob's delegation
- **1226** [In a covered table only the address or the telephone number goes from a cell, and a workbook's formulas and charts lose what could tell it](rulings/1226.md). 30 December, a session, under Bob's delegation
- **1227** [What only the AI has suggested speaks against a claim is shown to the owners before they sign, and the case doesn't mention it](rulings/1227.md). 29 December, Bob
- **1228** [A suggestion that was set aside stays visible in the project, marked and in a place of its own, and counts for nothing there](rulings/1228.md). 29 December, Bob
- **1229** [How a suggestion that was set aside is kept, shown and taken up later](rulings/1229.md). 29 December, a session, under Bob's delegation
- **1230** [Whether an office was part of a body on a day is answered from the lines that the record holds](rulings/1230.md). 29 December, a session, under Bob's delegation
- **1231** [What an office's acts are measured by, and which of these numbers may leave the team](rulings/1231.md). 29 December, a session, under Bob's delegation
- **1232** [Every kind of suggestion that is set aside stays visible in the project, a member's as well as an AI's](rulings/1232.md). 29 December, Bob
- **1233** [The published ratio of what the AI proposed to what members cited still counts a suggestion that was set aside](rulings/1233.md). 29 December, Bob
- **1234** [Before signing, each owner is told how many suggestions against the case's claims were set aside, of those that they may see](rulings/1234.md). 29 December, Bob
- **1235** [A published case names each suggestion against its claims that was set aside, with the reason where one was given](rulings/1235.md). 29 December, Bob
- **1236** [When a suggestion that was set aside is taken up later, the record keeps both acts](rulings/1236.md). 29 December, Bob
- **1237** [A placement in a theme that was set aside is proposed again only where the theme's test or the document has changed since](rulings/1237.md). 29 December, Bob
- **1238** [Of what a member asks of the public registers for a project, only a search in their own words stays theirs alone](rulings/1238.md). 29 December, a session, under Bob's delegation
- **1239** [Before a case is signed, an owner decides on each AI suggestion against a claim that nobody has taken up](rulings/1239.md). 29 December, Bob
- **1240** [What holds for a city holds for its parts, an office is held to a policy it relied on, and one recorded as outside isn't](rulings/1240.md). 30 December, a session, under Bob's delegation
- **1241** [A power of an office has a page of its own, with the acts that used it and what documents say of each](rulings/1241.md). 29 December, a session, under Bob's delegation
- **1242** [A duty's page says which event met it, and a duty is withdrawn there](rulings/1242.md). 30 December, a session, under Bob's delegation
- **1243** [What was set aside in fourteen packages of the questions and the cases stays readable, and can be taken up later](rulings/1243.md). 30 December, a session, under Bob's delegation
- **1244** [Before a case is signed, the owners also decide on each other answer that an AI suggested to the same question, and say whether it speaks against the claim](rulings/1244.md). 29 December, Bob
- **1245** [In the tests of AIs, three marks that counted a right answer as wrong are put right, and two questions are made plainer](rulings/1245.md). 29 December, Bob
- **1246** [A copy of any letter the team sent is no source's words, and a leg on a duty with limits counts by its amounts too](rulings/1246.md). 30 December, a session, under Bob's delegation
- **1247** [Every owner of a project agrees to a prepared case before one of them signs it](rulings/1247.md). 30 December, a session, under Bob's delegation
- **1248** [A text may itself give the number of days within which something is due, and what was said to have met a duty can be taken back](rulings/1248.md). 30 December, a session, under Bob's delegation
- **1249** [What was set aside is shown at the foot of its own kind, with the act that takes it up, and the project has a list of it all](rulings/1249.md). 30 December, a session, under Bob's delegation
- **1250** [On a docket somebody may say where anybody can get a document; the last three kinds set aside can be read and taken up; and suggestions that name something gone can be removed](rulings/1250.md). 30 December, a session, under Bob's delegation
- **1251** [The action screens: a letter and a packet carry Civicsmith's own statement, whole or not at all, and no member says that a rule was broken](rulings/1251.md). 30 December, a session, under Bob's delegation
- **1252** [Members compare what an office did under its powers, over all the acts linked to them and none picked](rulings/1252.md). 30 December, a session, under Bob's delegation
- **1253** [A member enters what a rule asks of an office or a body, on its own page](rulings/1253.md). 30 December, a session, under Bob's delegation
- **1254** [A member asks what one document says of an office's acts, and the assistant may answer](rulings/1254.md). 30 December, a session, under Bob's delegation
- **1255** [Two screen packages first, then the open notices from the bottom up, then a first internal walk without the case; the AI measurements go on apart](rulings/1255.md). 30 December, Bob
- **1256** [What a case states is held to the evidence that it carries](rulings/1256.md). 30 December, a session, under Bob's delegation
- **1257** [What an AI suggested against a case is decided on before signing, and the case says what it leaves out](rulings/1257.md). 30 December, a session, under Bob's delegation
- **1258** [In a case a person is told of by name, by title or by both, as its owners choose](rulings/1258.md). 30 December, a session, under Bob's delegation
- **1259** [The three AI models reviewed so far aren't capable of any stage of the assistant; more capable ones are reviewed next](rulings/1259.md). 30 December, Bob
- **1260** [The test `hard_history` tells the AI that quotation marks are only for a page's own words](rulings/1260.md). 30 December, Bob
- **1261** [An AI's own words of why are shown only to whoever may see all that it had read](rulings/1261.md). 30 December, a session, under Bob's delegation
- **1262** [The action plan has its screen](rulings/1262.md). 30 December, a session, under Bob's delegation
- **1263** [Civicsmith's own wizards walk a member through the real screens, and a team can record its own](rulings/1263.md). 30 December, a session, under Bob's delegation
- **1264** [A covered address in a PDF is no longer told by the width of its gap](rulings/1264.md). 30 December, a session, under Bob's delegation
- **1265** [Each member is told what a duty comes to by what they may see, and a calculation meets a duty only by the duty's own rule](rulings/1265.md). 30 December, a session, under Bob's delegation
- **1266** [A law that is renumbered or recodified hasn't ended: from that day it is undetermined at its old place, naming the new one](rulings/1266.md). 30 December, a session, under Bob's delegation
- **1267** [Every AI is told to put in quotation marks only words that a source has](rulings/1267.md). 30 December, Bob
- **1268** [How a rule stood is asked on every day of the act on which it may turn](rulings/1268.md). 30 December, a session, under Bob's delegation
- **1269** [A case says that the law behind a duty it cites had ended, and its owners may leave an event out of the timeline](rulings/1269.md). 30 December, a session, under Bob's delegation
- **1270** [No action claims on a member's word that a rule was broken](rulings/1270.md). 30 December, a session, under Bob's delegation
- **1271** [`gpt-6.2-sol` is tried on the assistant's jobs, within a limit that Bob set](rulings/1271.md). 30 December, Bob
- **1272** [Another rule displaces a duty only for an office that it is shown to bind](rulings/1272.md). 30 December, a session, under Bob's delegation
- **1273** [What met a duty counts only once its day has come](rulings/1273.md). 30 December, a session, under Bob's delegation
- **1274** [On a question's page the run that raised it is shown to nobody](rulings/1274.md). 30 December, a session, under Bob's delegation
- **1275** [An adoption of a standard ends on the day the act that made it is repealed or withdrawn](rulings/1275.md). 30 December, a session, under Bob's delegation
- **1276** [A repealed section of a law that imposes a standard no longer binds from its repeal](rulings/1276.md). 30 December, a session, under Bob's delegation
- **1277** [A law that takes in one part of a standard makes only that part bind](rulings/1277.md). 30 December, a session, under Bob's delegation
- **1278** [How a case marks its facts and its opinions is looked through, and whoever prepares it confirms it](rulings/1278.md). 30 December, a session, under Bob's delegation
- **1279** [The installer asks Cloudflare, checks an account, puts a copy up and removes one](rulings/1279.md). 30 December, a session, under Bob's delegation
- **1280** [That a calculation is stale is told to each member from the day on which they came to read its figures otherwise](rulings/1280.md). 30 December, a session, under Bob's delegation
- **1281** [In a covered PDF, a font that lost letters is written anew from one list of what may stand in it](rulings/1281.md). 30 December, a session, under Bob's delegation
- **1282** [Every owner reads a case that another owner prepared, and agrees to it or says what they object to](rulings/1282.md). 30 December, a session, under Bob's delegation
- **1283** [That a calculation went stale is told to each from the day on which it did for them](rulings/1283.md). 30 December, a session, under Bob's delegation
- **1284** [The browser tool can be loaded in a browser, and no store is given it](rulings/1284.md). 30 December, a session, under Bob's delegation
- **1286** [An end of a duty's law that only a paper not open to all the project shows is stated in the case as a conflict with a record not shown](rulings/1286.md). 30 December, a session, under Bob's delegation
- **1287** [A member can record one provision of a law on the rule's page, and what was done to it alone](rulings/1287.md). 30 December, a session, under Bob's delegation
- **1288** [A paper that not everybody may see takes a duty away only for whoever sees it, and a case with that duty can be prepared](rulings/1288.md). 30 December, a session, under Bob's delegation
- **1289** [A rule whose enacting vote was reversed or amended no longer reads "in force"](rulings/1289.md). 30 December, a session, under Bob's delegation
- **1290** [A figure is "met" or "not met" only by a limit that is known to have stood for the body on every day measured](rulings/1290.md). 30 December, a session, under Bob's delegation
- **1291** [The wizard "Build a timeline" says on Case that an event can be left out](rulings/1291.md). 30 December, a session, under Bob's delegation
- **1292** [An AI's own words on a conflict, a response for a docket and a duty are told only to whoever may see all that it had read](rulings/1292.md). 30 December, a session, under Bob's delegation
- **1293** [A section of a law or a judgment is read with its parts, and a covered PDF of InDesign's keeps its font](rulings/1293.md). 30 December, a session, under Bob's delegation
- **1294** [An AI's own words in the draft of a case are told only to whoever may see all that it had read, and Case shows what the record holds against each claim](rulings/1294.md). 30 December, a session, under Bob's delegation
- **1295** [A due date by a line between offices that isn't known to hold is counted with it and without it](rulings/1295.md). 31 December, a session, under Bob's delegation
- **1296** [Whoever isn't told an AI's words on an action or a letter can't remove them, nor learn that they went](rulings/1296.md). 30 December, a session, under Bob's delegation
- **1298** [An AI's own words in a question it raises, an account it suggests and a step it proposes are told only to whoever may see all that it had read](rulings/1298.md). 31 December, a session, under Bob's delegation
- **1299** [An AI's own words as it suggests a hypothesis, something to follow, a standing request, a sweep or a guide are told only to whoever may see all that it had read](rulings/1299.md). 31 December, a session, under Bob's delegation
- **1300** [On a case's docket a document that only a member calls public goes with its home addresses covered](rulings/1300.md). 30 December, Bob
- **1301** [The team itself makes the lasting Cloudflare key by which its AI keys are stored, when it first pastes one](rulings/1301.md). 30 December, Bob
- **1302** [Five flaws of the AI tests are mended, although some answers then count as right that didn't](rulings/1302.md). 30 December, Bob
- **1303** [No AI model is tried now](rulings/1303.md). 30 December, Bob
- **1304** [A case says beside a rule that a record not shown is in conflict with how the rule stood](rulings/1304.md). 31 December, a session, under Bob's delegation
- **1305** [That a vote was taken back, or two events merged, is told at once to what rests on it](rulings/1305.md). 31 December, a session, under Bob's delegation
- **1306** [No Port session starts until the protocol with the Assistant's AIs is settled](rulings/1306.md). 30 December, Bob
- **1307** [What the talk on the protocol with the Assistant's AIs aims at](rulings/1307.md). 30 December, Bob
- **1308** [Anthropic allows Civicsmith's members to sign in directly with their own Claude subscription](rulings/1308.md). 30 December, Bob
- **1309** [Nobody needs to contact Anthropic, or get anything in writing from it, to use a Claude subscription](rulings/1309.md). 30 December, Bob
- **1310** [AI models are tested through the module that members' runs use for the exchange](rulings/1310.md). 30 December, Bob, and decided by the session at his word
- **1311** [The exchange with an AI has four stages, and an answer gets codes](rulings/1311.md). 31 December, Bob
- **1312** [A small first version of the exchange is built, and tried on Luna](rulings/1312.md). 31 December, Bob
- **1313** [Both Port sessions run again, and keep off what the exchange with an AI will change](rulings/1313.md). 31 December, Bob
- **1314** [What goes back to an AI is only what code can prove and can't mend](rulings/1314.md). 31 December, Bob
- **1315** [How a task is worded to an AI is the session's to decide](rulings/1315.md). 31 December, a session, after a question of Bob's
- **1316** [Tests may tell an AI other rules; the approved rules change only at the end](rulings/1316.md). 31 December, Bob
- **1317** [For evidence for and against a claim, an AI is asked twice and the answers are compared](rulings/1317.md). 31 December, Bob
- **1318** [A letter to an authority doesn't say that a record not shown disagrees; only an approving member who may see it is warned](rulings/1318.md). 31 December, Bob
- **1319** [The second version of the exchange is tried once on Luna](rulings/1319.md). 31 December, Bob
- **1320** [Fresh questions are written for the test of the exchange, and Cloudflare's list of permissions is read once](rulings/1320.md). 31 December, Bob
- **1321** [Two changes to the test runner come first](rulings/1321.md). 31 December, Bob
- **1322** [The first walk may begin while some flaws are being mended, but none that would affect what it shows](rulings/1322.md). 31 December, Bob
- **1323** [The exchange is tried once on Luna with fresh questions](rulings/1323.md). 31 December, Bob
- **1324** [The first walk runs on a fixed commit, and workflows are walked side by side](rulings/1324.md). 31 December, a session, at Bob's suggestion
- **1325** [The program adds up, arguable questions are made plainer, and code builds the next question from a flawed answer](rulings/1325.md). 31 December, Bob, with what the session makes of it
- **1326** [The exchange's new steps are tried once on Luna with fresh questions](rulings/1326.md). 31 December, Bob
- **1327** [The new way of asking an AI is built into the product for three jobs](rulings/1327.md). 31 December, Bob
- **1328** [The mends for evidence and for tables are tried once on Luna with fresh questions](rulings/1328.md). 31 December, Bob
- **1329** [What the design of the three jobs left open for whoever builds them](rulings/1329.md). 31 December, the session
- **1330** [Working from a table joins the jobs asked in the new way; evidence for and against fell short again](rulings/1330.md). 31 December, by the measures of item 1328
- **1331** [The questions on evidence go to Haiku first](rulings/1331.md). 31 December, Bob
- **1332** [Evidence for and against a claim joins the jobs asked in the new way: Haiku reached the mark](rulings/1332.md). 31 December, by the measures of item 1328
- **1333** [An answer whose form the program put right counts as one without fault](rulings/1333.md). 31 December, Bob
- **1334** [The session works toward the best architecture for every model without being prompted, and Opus 5.6 is tested](rulings/1334.md). 31 December, Bob
- **1335** [A provision can be withdrawn, and what only another project's paper tells of a rule counts for nothing in a project](rulings/1335.md). 31 December, a session, under Bob's delegation
- **1336** [What a litigation hold kept of an AI's words goes for good a day after the last hold ended](rulings/1336.md). 31 December, a session, under Bob's delegation
- **1337** [No further rounds of test questions until the questions are free of bias](rulings/1337.md). 31 December, Bob
- **1338** [How the first five AI jobs reach a member, put right against the code](rulings/1338.md). 31 December, a session, under Bob's delegation
- **1339** [The name a person reads of a place is borne out by the place's own fields, or worked out from them](rulings/1339.md). 31 December, a session, under Bob's delegation
- **1340** [A button may do reversible acts on the way to its own, and a press that breaks says so](rulings/1340.md). 31 December, a session, under Bob's delegation
- **1341** [What a hold keeps of an AI's words in follows, letters and sweeps, and a file's property covered under every name it has](rulings/1341.md). 31 December, a session, under Bob's delegation
- **1342** [What a member sees of the first five AI jobs where an answer falls short or nothing fits](rulings/1342.md). 31 December, a session, under Bob's delegation
- **1343** [Three things that members were told though they may not know them](rulings/1343.md). 31 December, a session, under Bob's delegation
- **1344** [An AI job larger than one message is done in parts](rulings/1344.md). 31 December, a session, under Bob's delegation
- **1345** [What follows from Bob's blind judgments of 18 test questions](rulings/1345.md). 31 December, a session, under Bob's delegation
- **1346** [Only a member named to read a source's stored detail records that the source agreed to its being shown](rulings/1346.md). 31 December, Bob
- **1347** [Bob settled the seven test questions on which he and the key differed](rulings/1347.md). 31 December, Bob
- **1348** [A certificate that an office handed to a member counts as the office's word once a second member agrees](rulings/1348.md). 31 December, Bob
- **1349** [A litigation hold goes by what the dispute is about](rulings/1349.md). 31 December, Bob
- **1350** [Evidence and rules wait for people's judgments, and the next AI run is on tables and editions alone](rulings/1350.md). 31 December, Bob
- **1351** [What rests on a paper that is gone is told to whoever could see the paper as it went](rulings/1351.md). 31 December, a session, under Bob's delegation
- **1352** [A session is refreshed at 50% of its context](rulings/1352.md). 31 December, Bob
- **1353** [Opus is asked the new test questions first, on the subscription](rulings/1353.md). 31 December, Bob
- **1354** [Six steps of four guides are worded and ordered to match the page](rulings/1354.md). 31 December, Bob
- **1355** [Of a sentence worded otherwise a member always sees the words that differ, and an AI says only what a reader would now do or believe otherwise](rulings/1355.md). 31 December, a session, under Bob's delegation
- **1356** [What an AI can't be asked in one message is asked in parts, and a member is told which papers were read together](rulings/1356.md). 31 December, a session, under Bob's delegation
- **1357** [That a body issued a standard, an order or a judgment doesn't by itself bind it](rulings/1357.md). 1 January 2027, a session, under Bob's delegation
- **1358** [What a member reads in a paper is told as the paper's only where it stands there, and two records as one person only by what the record says of them](rulings/1358.md). 1 January 2027, a session, under Bob's delegation
- **1359** [Of a sentence that differs between two editions an AI says in one line what a reader would now do or believe otherwise, or nothing](rulings/1359.md). 1 January 2027, a session, under Bob's delegation
- **1360** [Luna and Haiku are asked the new questions on tables and on two editions, once each](rulings/1360.md). 1 January 2027, Bob
- **1361** [Five mends of our own words and forms, after Luna and Haiku were asked](rulings/1361.md). 1 January 2027, a session, under Bob's delegation
- **1362** [Our own faults are mended before an AI is asked, a second round follows once Opus passes, and every area is to come as close to 100% as can be](rulings/1362.md). 1 January 2027, Bob
- **1363** [Two members together take the locked copies of a litigation hold out for a lawyer, and a complete copy of the team carries them sealed](rulings/1363.md). 1 January 2027, Bob
- **1364** [The wizard "Set up and claim" names the choice as its page does: "Somewhere else"](rulings/1364.md). 1 January 2027, Bob
- **1365** [Who stops being an administrator is told so, and so are the administrators who are left](rulings/1365.md). 1 January 2027, Bob
- **1366** [What tells who a protected source is stays out of a lawyer's file, as in a newsroom](rulings/1366.md). 1 January 2027, Bob
- **1367** [The jobs on tables and on two editions are built in the words of the second round, and the program tells which column was taken](rulings/1367.md). 1 January 2027, a session, under Bob's delegation
- **1368** [The order in which the seven areas of AI work are brought near 100%](rulings/1368.md). 1 January 2027, Bob
- **1369** [Nobody judges test answers for now that no program can judge](rulings/1369.md). 1 January 2027, Bob
- **1370** [Why table questions are answered wrongly, and what the program proves by itself](rulings/1370.md). 1 January 2027, a session, under Bob's delegation
- **1371** [Of the locked copies only the taking out for a lawyer is built, and a complete copy doesn't carry them](rulings/1371.md). 1 January 2027, Bob
- **1372** [A reply that is recorded ends the words "no reply", and never the date; what is put off for the team can be brought back](rulings/1372.md). 1 January 2027, a session, under Bob's delegation
- **1373** [Most teams will have one AI account with one cheap model: an expensive one comes in judiciously, and a choice put to a member is one that a 9th grader can make](rulings/1373.md). 1 January 2027, Bob
- **1374** [The expensive model comes before the member: a member gets involved only if it can't answer correctly](rulings/1374.md). 1 January 2027, Bob
- **1375** [A member can readily adjust what an AI decided, so that the work corrects itself](rulings/1375.md). 1 January 2027, Bob
- **1376** [Luna and Haiku answer the 24 table questions of the second round a second time](rulings/1376.md). 1 January 2027, Bob
- **1377** [A member who asks the record gets the papers' own sentences](rulings/1377.md). 1 January 2027, Bob
- **1378** [The cheap model isn't asked twice; when the expensive one is asked about a table](rulings/1378.md). 1 January 2027, a session, under Bob's delegation
- **1379** [What nobody has said of a figure is told as not known, and a declared tie and its source are one step](rulings/1379.md). 1 January 2027, sessions, under Bob's delegation
- **1380** [What can be changed is changed where it stands in the data, and not from a list](rulings/1380.md). 1 January 2027, Bob
- **1381** [The quiet dot stays at the one spot where the program has a sign of doubt](rulings/1381.md). 1 January 2027, Bob
- **1382** [The search alone is tried on 200 questions made by a program, in a large record, with no AI asked](rulings/1382.md). 1 January 2027, Bob
- **1383** [What isn't known is never told as none or as "no", and one line of a PDF's page can be cited](rulings/1383.md). 1 January 2027, a session, under Bob's delegation
- **1384** [While Bob is away the work goes on, and the notices and the walk come first](rulings/1384.md). 1 January 2027, Bob
- **1385** [The order of the open notices, and what had to be settled for it](rulings/1385.md). 1 January 2027, a session, under Bob's delegation
- **1386** [What members said stands where it is looked for, nobody is late by a day that wasn't found, and an AI's work on a table or two editions rests on the program](rulings/1386.md). 1 January 2027, a session, under Bob's delegation
- **1387** [A case says whose word its papers rest on, a litigation hold refuses only whoever may see it, and what was joined or entered by mistake is undone](rulings/1387.md). 1 January 2027, a session, under Bob's delegation
- **1388** [The second walk: most works, and what it found goes to one builder by weight](rulings/1388.md). 1 January 2027, a session, under Bob's delegation
- **1389** [The search finds the page in 92 to 93 of 100 drawn questions, a large record hardly hurts it, and its one common fault is mended](rulings/1389.md). 1 January 2027, a session, under Bob's delegation
- **1390** [A figure or a day that its paper doesn't have is told as a member's, nothing covered stays readable unasked, and what a hidden paper changed is told to nobody who can't see it](rulings/1390.md). 1 January 2027, a session, under Bob's delegation
- **1391** [A certificate that two members vouched for still counts after the team has shrunk to one member](rulings/1391.md). 1 January 2027, Bob
- **1392** [A paper that a member was handed can stand in a case, an event entered by mistake is withdrawn, and the team's own words call nobody corrupt or a liar](rulings/1392.md). 1 January 2027, a session, under Bob's delegation
- **1393** [The case is walked from its first paper to its withdrawal: it holds together, and what it says wrongly or loses is mended first](rulings/1393.md). 1 January 2027, a session, under Bob's delegation
- **1394** [Whoever ought to know of something, or to act on it, is told; a case says why it leaves an outcome out; and a figure that its source doesn't have is told as a member's](rulings/1394.md). 1 January 2027, a session, under Bob's delegation
- **1395** [Nobody is late by a day that isn't in its paper, what went with a withdrawn event is said where a member looks for it, and a figure is tied to its event afterward](rulings/1395.md). 1 January 2027, a session, under Bob's delegation
- **1396** [What a case, a letter, a docket and a file say is so, and nobody learns by them what they may not](rulings/1396.md). 1 January 2027, a session, under Bob's delegation
- **1397** [An owner who knows what put a breach right is sent to the letter that leaves it out, and an office is named by its published number wherever Civicsmith states what the evidence shows](rulings/1397.md). 1 January 2027, a session, under Bob's delegation
- **1398** [After an act the page says that it is being read again, leaving asks before something is lost, a tick tells which person is meant, and a button's mark says what the act really weighs](rulings/1398.md). 1 January 2027, a session, under Bob's delegation
- **1399** [A letter goes out only as its writer has looked at it, and an edition's owners are told of every outcome that the team stands by no longer, or that its record leaves undetermined](rulings/1399.md). 2 January 2027, a session, under Bob's delegation
- **1400** [Two events that were joined: each member is told only by the id they knew (landed with item 1418); the page on which events are joined comes with landing B2](rulings/1400.md). 2 January 2027, a session, under Bob's delegation
- **1401** [No more walks for now: the interface to AI models and the open notices come first, for a clean build](rulings/1401.md). 1 January 2027, Bob
- **1402** [Addresses, phone numbers and email addresses that an investigation needs are kept in the record, and published only where they are public already and material to the case](rulings/1402.md). 1 January 2027, Bob
- **1403** [A member may not call a person or an office corrupt, a liar, a crook or the like in a conclusion, a bias statement in force, or words that leave the team](rulings/1403.md). 1 January 2027, Bob
- **1404** [Three steps in the guides say what the page shows](rulings/1404.md). 1 January 2027, Bob
- **1405** [A letter and a lawyer's packet don't count as published: they may give a person's home address, phone number or email address](rulings/1405.md). 1 January 2027, Bob
- **1406** [An AI is given again only what it may still have, an AI that declines is told as that, and that nothing was found is said in one closed form](rulings/1406.md). 1 January 2027, a session, under Bob's delegation
- **1407** [The new way of asking an AI is built for one job from end to end: a member's question is answered by the papers' own sentences. No team is offered it](rulings/1407.md). 1 January 2027, a session, under Bob's delegation
- **1408** [Whoever lands a change names the packages that it asks something of, and only those get a notice](rulings/1408.md). 1 January 2027, Bob
- **1410** [Until the weekly quota resets, what is begun is finished, nothing new is begun, and the rest goes into the code/AI interface](rulings/1410.md). 1 January 2027, Bob
- **1411** [With people's addresses, phone numbers and email addresses Civicsmith does what most newsrooms do](rulings/1411.md). 1 January 2027, Bob
- **1412** [The new way of asking an AI lands as soon as it is built and read; then Opus is tried through it](rulings/1412.md). 1 January 2027, Bob
- **1413** [Answering from the record, first trial: Opus named the right lines in all 69 questions, and what was idle in the answers came from Civicsmith](rulings/1413.md). 1 January 2027, a session, under Bob's delegation
- **1414** [No trial runs while known flaws could affect its results, and an earlier trial isn't run again after changes that improve on it](rulings/1414.md). 1 January 2027, Bob
- **1415** [Answering from the record: what two trials showed is mended, and what was missing is built. No team is offered it](rulings/1415.md). 1 January 2027, a session, under Bob's delegation
- **1416** [Answering from the record, second trial, on real public papers: 43 of 60 answers without fault, 9 right but too long, 2 incomplete, 2 misleading](rulings/1416.md). 1 January 2027, a session, under Bob's delegation
- **1417** [Both porting sessions open new items again and work through the notices, lowest layer first, before the quota resets](rulings/1417.md). 1 January 2027, Bob
- **1418** [Each member knows a joined event by the id they knew, and the rules and money tell what wasn't found in the paper, which vote counts no more and when an order can't be told, and nothing that must not be done is called overdue](rulings/1418.md). 2 January 2027, a session, under Bob's delegation
- **1419** [The session decides the order of the landings; the AI part of B3 goes before B2](rulings/1419.md). 1 January 2027, Bob
- **1420** [Haiku is asked the next trial first, on the subscription; what it shows is mended, and only then is Opus asked](rulings/1420.md). 1 January 2027, Bob
- **1421** [An AI may read whatever in the record isn't marked confidential, and a published case unless it is marked otherwise; the work done in a project kept from AI stays closed to it](rulings/1421.md). 1 January 2027, Bob
- **1422** [A project that isn't hidden can be read by an AI, as can any other of the team's work](rulings/1422.md). 1 January 2027, Bob
- **1423** [An AI sees what whoever it belongs to can see: a member's AI what the member can, a project's what the project can, the team's what the team can](rulings/1423.md). 1 January 2027, Bob
- **1424** [A lawyer's file of locked copies waits a day after the administrator's yes, and whoever placed the hold and every administrator can stop it](rulings/1424.md). 1 January 2027, Bob
- **1425** [Every member may read the work of a project that isn't hidden; joining is needed only to act in it](rulings/1425.md). 1 January 2027, Bob
- **1427** [What tells who a source is stays closed to every AI, a member's own too](rulings/1427.md). 2 January 2027, Bob
- **1429** [A concerted focus on how AI models are used, beside clearing the notices: the cheap model first, the stronger one where needed, the member asked where the situation calls for it, and what is wrong changed where it stands](rulings/1429.md). 2 January 2027, Bob
- **1431** [Members of the team may know that there is a legal dispute, as long as nothing confidential shows](rulings/1431.md). 2 January 2027, Bob
- **1432** [The stronger model answered 77 of 78 questions rightly; it is given one small question, and the search is mended](rulings/1432.md). 2 January 2027, a session (Arch #48)
- **1433** [Where a part of a question stays open though the program has read on, the whole question goes to the stronger AI too](rulings/1433.md). 2 January 2027, Bob
- **1435** [A PDF page with words laid over it says that it wasn't read whole, and the PDF worker is asked for every page that it could better](rulings/1435.md). 2 January 2027, a session, under Bob's delegation
- **1437** [A stronger AI looks once more at what came from an AI's answer when a member takes it into a case or a letter](rulings/1437.md). 2 January 2027, Bob
- **1438** [The search is counted once after its mend, question by question and without any AI](rulings/1438.md). 2 January 2027, Bob
- **1439** [That a source named only in somebody's own words can still reach the lawyer's file is said beforehand, and whoever removes a text is asked each time whether it tells who a source is](rulings/1439.md). 2 January 2027, Bob
- **1440** [The search is counted once more, and by it one part of its mend is taken out again](rulings/1440.md). 2 January 2027, Bob
- **1441** [What rests on a changed kernel is tested once: 1426, P2 and S land as one joint after P1](rulings/1441.md). 2 January 2027, Bob's question, a session's decision
- **1442** [Lower contracts are settled before higher modules are begun, and a changed contract runs only the tests that a notice concerns](rulings/1442.md). 2 January 2027, Bob
- **1443** [Before a case is signed, an owner decides with one press on each thing that the stronger AI found beside its evidence](rulings/1443.md). 2 January 2027, Bob
- **1444** [A job on a module addresses every notice on that module; why that wasn't followed, and what changes](rulings/1444.md). 2 January 2027, Bob

### Leaning, not yet firm

- **42** [Capture and acquisition](rulings/042.md). 17 December, not yet firm

### Settled by reading the old repository (17 December)

- **43** [The cross-table SQL count](rulings/043.md). 17 December, read from the old repository
- **44** [Provider neutrality and the catalogue](rulings/044.md). 17 December, read from the old repository
- **45** [Regulator and agency judgments](rulings/045.md). 17 December, read from the old repository
- **46** [Where the storage and scale design is](rulings/046.md). 17 December, read from the old repository
- **47** [How file safety is sequenced](rulings/047.md). 17 December, read from the old repository

### Open

Nothing waits on a ruling. The rest is design work that arises as the contracts are written (`../specs/OPEN-QUESTIONS.md` part 5): whether any write must stay atomic across scopes, which of the five most-read kernel tables are exposed, whether one provider catalogue fits both AI and file safety, and the modes of the modules not yet examined.

## 7. What was examined, and what was not

**Examined for the fifth revision,** each by a separate read-only investigation whose report I have not independently re-verified line by line:

| Question | What was read | Weakest part |
|---|---|---|
| Cross-table SQL | Every source file parsed; 25 pairs checked by hand, all real | 41 statements with run-time table names are not resolved |
| The assistant | `agent-model`, `ai-accounts`, `admission`, `steps`, `run-productions`, the AI design lane | `queue`, `tasks`, `question-explorer`, `answers`, `skills`, `credentials` not read in depth |
| Norms | `standards`, `law-relations`, `conformance`, `jurisdictions`, Capability Ladders section 6C and 7 | The 80 to 85% share is an estimate from function ranges; `consequences` and `escalation` only searched |
| Storage and scale | A wide search of `docs/`, `build/` and `requirements/` | The study's figures were quoted, not re-derived |
| File safety | `file-safety`, `file-scanner`, `acquisition`, `capture` and their requirements | Requirements marked "not yet met" were not confirmed as implemented; nothing was run |

**Not examined:**

- The interface's quality and whether the deployed product works end to end.
- The `process4` and `neoprocess` repositories.
- The contents of the fixtures and the measurement files.
- Whether old tests pass in full: three modules were run (497 of 498 passed, on Node 22 rather than the pinned 26).
- The code of the substrate modules other than `standards` and `law-relations`: their modes rest on stated purposes only.
- `case-checker`'s embedded program, and the `consequences` and `escalation` modules.

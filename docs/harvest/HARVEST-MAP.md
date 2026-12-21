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

### Decided by Bob (16 December)

1. **The assistant.** The spine works without AI, and the assistant is optional. It is also central to the workflow: every capability is fully reachable through the interface, and an enabled assistant from any provider is a click away throughout. The kernel treats an AI as a class of caller from the first contract (section 2, figure 5).
2. **Declared bias.** In the first spine, in wave 6 with publication.
3. **File safety.** Crucial from the first beta member. Moved to wave 2 with the scanner, as part of the capture boundary.
4. **One authority package.** Agreed.
5. **Narrow interfaces; tables private by default** (17 December). A table may be exposed outside its package where that is justified, and the exposure is then part of the interface. The grounds are the usual ones: interface fragility, minimum visible complexity, execution performance, encapsulation.
6. **The assistant package has four jobs** (17 December): a provider-neutral interface, a provider catalogue, account transition, and routing of work between a member and an AI.
7. **The capture gate** (17 December). Capture is unconditional and keeps evidence; nothing is used before a scan verdict.
8. **File safety tools are chosen by the team** from a catalogue, as AI providers are (17 December).
9. **Work routing lives in the kernel** (17 December).
10. **Anthropic is one provider of the multi-AI design** (17 December).
11. **Laws, standards, policies and judgments: a shared core with thin layers** (17 December).
12. **Storage is re-derived with the architecture** (17 December). The October design is an input.
13. **Storage starting position** (17 December): the record stays in SQLite and scales by splitting across objects; Iceberg or Parquet are additions for bulk data only. See `STORAGE-ASSESSMENT.md`.
14. **Background search is acceptable** for questions that span a whole large record, and **a level 2 or 3 deployment may depend on a Cloudflare product** that level 1 does not use (17 December).
15. **Every dimension is in before the beta** (17 December).
16. **"Norm"** is the word for anything conduct is measured against: a law, a standard, a policy or a judgment (17 December).
17. **Understanding** is the combined substrate of data, reasoning and experience on which members, with an optional AI, make judgments (17 December).
18. **Corpus export is in the first spine** (17 December).
19. **An AI's judgment may not stand on its own** (17 December, restating DEC-24). The machine may do the looking; the member does the concluding. `PRINCIPLES.md` holds the full set of rules.
20. **Evidence and reasoning are parties to the relationship** (17 December). A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning.
21. **The split is designed before the kernel contracts** (17 December). Done on paper in `SPLIT-DESIGN.md`.
22. **The record is as global as it can be,** from documents through to understanding; what is strictly per project is small; a project is a focus on the global record (17 December).
23. **Evidence and reasoning gate what enters a work product.** Narrative enters only as bias, and bias is factored out of the published case and the action options (17 December).
24. **The assistant and action are in the beta** (17 December).
25. **The write path commits in the owning scope** (17 December, "I tend to favor").
26. **The first exposure cases are decided as the work reaches them,** on the full tradeoffs (17 December).
27. **Time and money come before inquiry;** the other dimensions between inquiry and the beta (17 December).
28. **Measurement discipline** (17 December): justified, surgically scaled, and only where the result is a unique and valued input to a material decision.
29. **A project is a focus on the record, not a container for part of it** (17 December).
30. **A published case stands by itself,** like a scientific paper: all its supporting evidence and reasoning are in it (17 December; the canon's complete edition and case file).
31. **Cases are imported read-only** and can be an evidentiary basis for further work; each finding is confirmed on import (17 December; the canon's "recreating is not endorsing").
32. **Confidential sources and projects are supported until publication,** and existing decisions on them stand. A confidential source's grade in a published case cannot equal a named source's (17 December; DEC-102, DEC-112, DEC-119).
33. **The declared bias is shown in a published case as a disclosure** (17 December; DEC-20, D-84 stand). Nothing in the case rests on it, and every hunch is cleared before publication.
34. **Case import is in the beta** (17 December).
35. **Distribution is in the beta** (17 December).
36. **Design Requirement 12 evolves** to the wording in `PRINCIPLES.md` section 5 (approved 17 December): no tool and no person gates a member's work or who takes part; the one gate is the record's own evidence check.
37. **One extra hop per call at level 2** is accepted: to the head, then to the owning scope (17 December).
38. **A project's default focus is tuned on real investigations** (17 December).
39. **Traversal and search start with the narrowest option,** read functions through each owner's contract, and are measured only if the first two dimensions show a problem (17 December).
40. **"Dimension"** is the word for what Bob's notes first called a construct: time, money, organisations, ties, laws, standards, policies, judgments and the like (17 December). "Construct" keeps the canon's sense, the 17 major parts of the system.
41. **Standards and policies are dimensions of their own** (17 December), beside laws and judgments, in the substrate. This also settles that `standards` leaves the Action layer.

### Decided by Bob after the spec verification (17 December)

Bob ruled on the nine canon contradictions in `../specs/OPEN-QUESTIONS.md` part 1 "as recommended", and answered four of its open questions. The recommendation each ruling adopts is quoted in full in that file.

48. **Who takes part.** Design Requirement 12 is narrowed: no one outside a team decides who may form a team or who belongs to one; within a team, membership and project membership are the team's own acts, recorded and attributed. Administrators invite and set capabilities, owners decide who joins a project, and a project owner ratifies a sweep.
49. **The override and "send anyway".** The override for a missing determination stays, on its two grounds. "Send anyway" for a sentence the record contradicts is withdrawn: the evidence check is final for statements of fact in any medium.
50. **Gate 1.** Its method is transparent: the sets of test items, scoring code, thresholds, every result, retired items with their answers, and the real-matters set are published. Only the current challenge items' answers stay private.
51. **The stewards.** Their reach is Civicsmith's own shared services. Work products in the directory are flagged and left visible, never withdrawn. Grounds are closed (fabricated evidence, harassment, impersonation). Each withdrawal's reason is published, and a request for reconsideration is decided by a different steward.
52. **The producing team.** The store's recorded producing team is stamped, whatever a caller wrote; only where the store records none is a caller's statement kept, and a creation stating none is refused.
53. **Constrained endpoints.** An operation reachable by a caller who is not an authenticated member takes no caller-supplied value that becomes record state; what it sends is material held in an inbox until a member acts. A member's act may carry content and is held to the record's own checks.
54. **A workbook is a calculation:** one `CALC-` object with two engines (recipe, workbook), keyed by its captured file, not its project.
55. **A combined measure** with a stated formula and cited inputs is a computed fact, shown with its formula. It is never a grade, never stands for a judgment, never orders people; a composite across different kinds of link is refused.
56. **The domain's fourth verdict, `undetermined`,** is settled, not provisional.
57. **What publication opens.** Publishing a case opens what the case carries. Whether it also opens the rest of a hidden project's thinking (lines ruled out, hunches cleared, notes) is an option the publisher chooses, with a default of no.
58. **Analysis is a dimension** ("a valuable one").
59. **Contracts are a dimension** of their own ("also valuable").
60. **"Team", not "group"**, in these documents as in what members read. Code identifiers keep `group` (Bob, 15 October 2026).
61. **Rulings asked for and never given** are to be explained clearly, each, for Bob to rule on (`../specs/OPEN-QUESTIONS.md` part 2).

### Decided by Bob on the questions the rulings raised (17 December)

Bob ruled on `../specs/OPEN-QUESTIONS.md` part 2 "as recommended", except item 2.2.1, which he gave in his own words.

62. **Looks inside a hidden project are fenced.** A row about a person, office or organisation is shown only when the documents or project it came from are ones the viewer may see; otherwise the answer is as though no row existed.
63. **No credence, reputation or trust score** is kept for a source or a piece of content, computed or authored, shared or a team's own. Bob's own ruling.
64. **Every credential minted for live verification is minted locked to scratch.** Naming scratch on each call, with the counter check, stays only for the dashboard credentials, which cannot be locked.
65. **Advancing and stopping an escalation have their own refusal sentences.** A suspended escalation can be stopped directly.
66. **What a hidden project's publisher may open** (Bob's words): the options are keep closed, open to the team, or open to the public. The default is closed.
67. **The publisher** is the owner whose signature commits the case.
68. **An escalation's opener must have joined the determination's project,** for now; revisited with the storage design for project-focused records.
69. **People who are not members reach the record through an inbox.** A source's consent or withdrawal, and a review-copy recipient's comment, wait there until a member records it. A withdrawal waiting there holds any publication that names the source.
70. **Website keys and join links** are credentials an administrator issued; using one is a member-side act.
71. **A combined measure may order things other than people** (contracts, agencies, budget lines), with its formula shown beside the ranking.
72. **Listing and withdrawal:** the listing rule says who may be listed; the three grounds say when a listing may be withdrawn. Both stand.
73. **A reading guide** is the team's when its author adopts it; another member's review is a recorded reading shown beside it, not an approval.
74. **Contracts get their own spec,** `17g-contracts.md`, written from the canon's sources.
75. **The readings applied under recency** (`../specs/OPEN-QUESTIONS.md` part 3) are to be confirmed against the canon.
76. **A body's own measurable target is a policy** (a commitment), carrying its metric, threshold and period; "standard" is kept for codes set by others. This moves self-set targets out of standards, where the Capability Ladders of 6 October placed them (17 December, "as recommended").
77. **A contract's deadline is a commitment,** cited to the contract and its parties, binding on them, and never presented as a legal deadline unless a law or order makes it one (17 December, "as recommended").
78. **Franchises, grants, memoranda of understanding and settlement agreements are contracts.** A consent decree is a court's order, so a judgment (a norm); the agreement it approves may also be held as a contract (17 December, "as recommended").

### Decided by Bob on the map revision's questions (17 December)

Bob ruled on the eight questions in `MAP-QUESTIONS.md` "as recommended". The recommendation each ruling adopts is stated in full there, with its evidence in `../specs/verification/MAPQ-*.md`.

79. **The stewards' service is in the beta,** in the distribution wave, because the civicsmith.org listing it polices ships there; whether the beta is a public release no longer decides it, the address having been named (K5298, 26 October 2026).
80. **Obligations are a dimension package of their own,** `substrate/obligations`, in S2. Organisations read obligations through a registered read, so the two packages do not import each other; a contract's clause is a fifth source kind for an obligation.
81. **Local facts are in S1** with time, RESHAPE, provisional.
82. **The modules after the beta, placed:** `case-tensions`, `case-inputs` (its publishing part; open requests and carried outcomes wait for action's contract), `project-stage`, `doc-clean`, `image-cover` and `sources` in wave 6; `retrieval-browse` in wave 4; `review` in wave C; `stewards` in dist (item 79). `provenance-routes`, `publish-schedule`, `network-notices` and `translations` stay after the beta, except that the weekly seal of `network-notices` (its R14) is carried into wave C, since a week left unsealed can never be sealed later.
83. **Every AI call passes the assistant package's one seam** (payer, ordered list, disclosure, estimate, gate, metering), conversation included; every read the assistant makes goes through the ops its caller class may reach (keep-away, reading limits); `kernel/work` routes only work a package asks for, which returns a proposal; the op that receives a result decides whether it enters the record, as a labelled proposal.
84. **A contract that commits a body to a standard** binds the parties as a commitment under the contract, like a contract's deadline (item 77): a failure is a breach of the contract, never presented as unlawful unless a law adopted the standard. A contract's signing is not an adopting act for a norm; the standard's "whom it binds" read lists commitments made under contracts.
85. **The contracts package's record** (terms, value, period, amendments, renewal, termination) is designed with its contract, after the norms core. The shape contracts and norms share (instrument, version, portion) lives below both packages, not in the norms' storage; a clause's identity is fixed before obligations are adopted from contracts.
86. **The wave names M and C** are kept.

### Decided by Bob on the development process and the canon index (18 December)

Bob's words are quoted from the session of 17-18 December 2026; the research behind them is in `../lessons/`.

87. **Superpowers is not adopted.** "Superpowers is not up to Civicsmith-scale development." Improvements to Claude Code development come "without adding a process layer on top", using "CC's native build architecture together with a lightweight skill set".
88. **The harvest map is the source of truth for the architecture:** "the document that we should consider to be the source of truth that describes a more modern Civicsmith architecture that compartmentalizes the organizational architecture of tier, packages, and modules."
89. **The canon is indexed before porting starts,** with the old canon documents made obsolete by it. Two indexes share one key: the canon (what is needed during development) and the record (history: deciding authority, date, the old rule). Justification is in the canon index, not only in the record: "Mission, principles, priorities, objectives, designs, requirements, experiences, screens, journeys. All provide important context necessary so that every change is the right change." The organization "should be self-evident."
90. **No pilot and no placement measurement:** "We don't need a pilot. ... We just need to plan well, think big picture, think efficiency and scale." Validation is built into population instead: "confirming at each step that the index and source documents map properly."
91. **The indexes are in a database, hosted on Cloudflare.** Folding is a session's judgment (find the key; decide whether a change modifies, adds, removes, or combines), applied through the tool. Keys: Bob is "open to guids".
92. **The sequence** (Bob's steps): evolve the index design to meet the requirements and be "super lightweight"; propose, evolve and lock in a self-evident organization; write the tool; build the empty tree; plan iterative population "using a folding process that allows for backing out of mistakes", starting from the low-level canon documents and working up to higher-level documents, then rules and decisions; then a coding standard, a commenting standard that uses index references "rich enough that all constraints and requirements can be readily understood", and an exploration of whether interfaces and uses can be indexed; then porting into the harvest map's architecture.

### Decided by Bob on the canon's organization and the gates (18 December)

93. **The canon tree's organization is locked in** as proposed in `../canon-index/ORGANIZATION.md`: the nine organizing rules (to be the canon's first entries), the eight top branches and their second level, experience as its own branch following the member's view, and facts about particular places kept outside the canon as reference data. Bob's overlay rule: "the construct holds how it works; common ground holds only what every other part must respect"; the constructs and the common ground "are like overlays. That must be understood by the builders so that everything is properly interpreted." Screens live in their frames; "the journeys should be a link to the screen in its frame." Every entry, groups included, carries metadata (kind, standing, its reason), with optional properties from a vocabulary defined in the canon.
94. **The gates are adopted** as revised in `../canon-index/GATES.md`: one environment, the role stated per session; gates in the canon Worker (structure, duplicates, `guarded: bob`, Bob's authority only through his own approval in the viewer) and in CI on a protected `main`; one allow rule for the `canon` command; no deny rules or Stop hooks in sessions. Skills "must be seen for what they are: skills, not gates", and kept very small.
95. **A background audit during a build** (Bob's proposal): "a fairly lightweight audit session that runs in the background during a build. Its purpose would be to confirm that every edit does indeed conform to the canon references in the source. When it finds a lapse it informs. It doesn't edit." It answers a builder settling a requirements question on its own and burying the answer in code.

96. **The audit is optional,** "an optional construct that runs at my direction when lapses in conformance have been identified" (Bob), not a standing part of every build.
97. **The index design's open points:** the link kinds as proposed (`because`, `serves`, `meets`, `part_of`, `applies_to`, `implements`, `see`); six-character random keys with no prefix; the database and Worker in the Cloudflare account `biocloudflare@neologic.com`; retired old canon passages kept in the record as a pointer into the old repository, not as full text.
98. **The empty tree, as recommended** (Bob, 18 December 2026, "As recommended", on `../canon-index/skeleton/PROPOSAL.md`): the skeleton of `skeleton/SKELETON.md` (115 entries: the eight branches, the locked-in second level, a third level only where `ORGANIZATION.md` names one, the nine organizing rules, five conventions); overlays (`applies_to`) at the level of groups for now, replaced by links from specific entries during population where they prove noisy; `guarded = bob` on the foundation only; six properties (`guarded`, `tier`, `audience`, `in_beta`, `acceptance`, `measure`), `risk_tier` left out until defined; two folds, the second (the foundation, its rules and the guard) applied by Bob's own approval in the viewer.
99. **The population plan, as recommended** (Bob, 18 December 2026, on `../canon-index/population/PLAN.md`): the 24 specs as the low-level source, the old documents read directly only for what the specs did not absorb; Bob's order with the foundation's distilled form entered first (wave 0); dynamic workflows for waves 1 to 7; facts about one place in `docs/reference/`. On contradictions, Bob: "It's important to appreciate that the documents taken as a body may contain contradictions. That will almost certainly be the case when importing rules and decisions. A screen that may help resolve some of the conflicts is that the most recently made edit is likely the correct stance."
100. **Operational principle 7 names no community** (Bob, 18 December 2026): it "should say 'No team speaks for the framework'", in place of "No team speaks for Believe in Oakland", raised by the wave 0 verifier (`../canon-index/population/verification/wave0.md`, finding 4) because the framework is location-neutral.
101. **An administrator records a pattern's false-alarm rate** (Bob, 18 December 2026, "As recommended", answering the canon's challenge on entry `v5ew0a`): confirmed as an administrator's act, beside the custodial powers over membership; it gates no member's work.
102. **The vocabulary of relationship kinds stays closed** (Bob, 18 December 2026, "As recommended", challenge on `8cyw13`): a new kind exists only when a reviewed package registers it with its meaning, and the gate rejects any kind not registered; registration is how the closed list is revised. The mechanism is the architecture wave's.
103. **Expunging reaches history** (Bob, 18 December 2026, "As recommended", challenge on `2tmbhk`): expunging removes the expunged rows from live state and from history and its manifest, leaving the tombstone (table, key, ground, member, instant, never the content) in their place; past published editions still stand. The built behaviour (declared tables only, never history) is superseded.
104. **A member's grade letter, where a rule allows one, is bounded by a ceiling the record computes** (Bob, 18 December 2026, "As recommended", challenge on `x1cjnm`): his ruling of 26 September and 5 October 2026 stands; "nobody, member or machine, sets a grade" was a session's proposal (see the handoff's misattribution) and is not adopted. Grades are earned, never set above what the evidence carries.
105. **An AI credential's principal may be the team or a member** (Bob, 19 December 2026, in his own words, answering the canon's challenge `q9sb8vjdc` on entry `fpr392`, raised by w1-11-fix): "It's self-evident that an AI credential acts for the principal it was minted for. A credential minted for an individual acts for only that individual. A credential minted for an organization acts for anybody within that organization. A challenge is that some AI providers don't encode the scope in the credential. This leaves it to the principal to properly convey that scope when adding it to the Civicsmith record."
106. **One notice goes to each holder for each pairing of a reference and a newer capture** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qm4dpt7wj` on entry `07z04q`, raised by w2-04). The recommendation adopted: keep both, and read rule 73 as forbidding a stored answer, not a computed one: when a newer capture is admitted, the system computes the answer for each pinned reference, sends the notice where it is affected or undetermined, and stores only the notice (which reference, which newer capture, that it was sent), never the grade; the member's own asking at the citation computes the answer afresh. The entry stays provisional until you rule.
107. **Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q6wxk9y0h` on entry `8989en`, raised by w2-06). The recommendation adopted: accept the later side. It applies your own rule that only administrators see cover and handle together, and it keeps the fence's purpose, that no theme is anonymous.
108. **A mixed document's cap is undetermined unless every part is measured** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q8zrryb6m` on entry `xzdsjw`, raised by w2-05). The recommendation adopted: accept the later side. It is what is built, it keeps the safe direction (the weakest part governs), and it keeps the one guard the earlier text was written for: an unmeasured part is never resolved into another part's letter.
109. **A member joined to the project declares, changes or withdraws its bar, with a reason** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qb69dagaj` on entry `7zybq2`, raised by w2-08). The recommendation adopted: keep the earlier side. The bar decides which findings a case may present as load-bearing, and the publisher of a case must be an owner; letting any joined member move the bar the owners publish against reads as a widening the build made without a ruling, not a decision.
110. **A hunch carries no grade and counts for nothing in any strength reading** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qkbjnmf6b` on entry `trfjmv`, raised by w2-08). The recommendation adopted: accept the later side. It keeps what your ruling protects, since such a leg counts for nothing and blocks publication, and it lets a member see a hunch where it sits in the argument rather than lose it; your delegated session read it as what your ruling asks.
111. **Counts of a member's leads and of indeterminate-marker reads are not published; the log's other tallies are narrowed only by the fence** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q50dzf2cz` on entry `1ddnn4`, raised by w2-09). The recommendation adopted: accept the later side. It says the same as the earlier one for every case the earlier one names, and it also covers the named exceptions to shared evidence that the earlier side was written before, so the product keeps one rule for every count.
112. **A session never plants a request: the assistant proposes one and a member writes it** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qxcqwjcja` on entry `crkvxx`, raised by w2-10). The recommendation adopted: accept the later side. It matches your ruling of 17 December (harvest map §6 item 48) that a machine never adds, changes or ratifies a sweep, so a request, the narrower form, is not left as the one door by which a session writes standing intent.
113. **Members see the classes as "To do", "Noticed" and "Status", and "obligation" is kept for a public body's duty** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q6ekhcy23` on entry `0pz5dx`, raised by w2-10). The recommendation adopted: accept "Status". It follows from your own ruling of 5 October that "signal" means a judgment score, and spec 12 and the built queue already use "Status".
114. **A second audience costs a new kind of output act and a rendering, never a field on the case** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qkyr97zsk` on entry `q68aq6`, raised by w2-13). The recommendation adopted: accept the later side. It is the same direction as the earlier observation, made sharper and falsifiable, and the one audience difference already built (addressing, answered by the review copy you ruled on 17 September) was built exactly that way, as an act beside publication with no field added to the case.
115. **A task goes to an active owner of a project the document bears on, else to an administrator, else it is unassigned** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q1k9vm2cj` on entry `6jk15z`, raised by w2-14). The recommendation adopted: accept the later side. It keeps your owner-then-administrator order and only says how the project is chosen; the administrator limits apply your own rule on hidden projects. Settle "filed in" separately.
116. **Multiple platforms; none essential** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qf8hy8hr1` on entry `0htgeb`, raised by w2-15). The recommendation adopted: accept the later side. Every installer, release and service level you have ruled on since October assumes a Cloudflare account, and a team can still leave with a verifiable copy of its record whatever hosts the instance.
117. **No figure is shown as measured before it is measured; an unmeasured level is offered with its figures marked not yet measured** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q9r8wwrka` on entry `8mfjb4`, raised by w2-15). The recommendation adopted: accept the later side. Your own ruling of the same day (K5444) lets a team choose its level at install, which needs each level offered with some account of what it can do; marking the estimates as not yet measured keeps the honesty your earlier ruling protected.
118. **Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qegd827zj` on entry `zvg7vw`, raised by w2-16). The recommendation adopted: accept the later side. It only widens what can be kept for a dispute, rejects no member's work, and a project being a focus on the record makes the project hold the natural way to keep a whole matter.
119. **Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qrfnpdzvp` on entry `rtryvj`, raised by w2-16). The recommendation adopted: accept the later side. A hold that let held material be published or cleared would defeat its purpose, and the other parts of the canon already rely on the wider effect.
120. **Authority is assigned at capture where it can be; otherwise marked for a person or an AI** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qx41hnpkm` on entry `z9awmb`, raised by w2-02-fix). The recommendation adopted: accept the later side. Your same-day ruling sends the task to a person, and the canon already holds that the machine looks and the member concludes (gsqe8q); "a human or an AI" then reads as who may do the looking, not who decides.

### Decided by Bob on the coding standard and the indexes (18 and 19 December)

The proposal and the research are `../engineering/CODING-STANDARD-PROPOSAL.md` and `../engineering/INDEXING-RESEARCH.md`. The proposal's eight decisions were ruled "as recommended" (items 127-134); the research's seven "as recommended" in items 126 and 135-140.

121. **What the coding standard must meet** (Bob, 18 December 2026):
    - "no unnecessary tests. no tests that have passed are run again";
    - whether "the structured, consistent, and standardized use of Typescript" is justified (asked, not ruled);
    - the standard "would need to be followed by builders during updates. once code conforms to the standard, other functions, such as those that index provider contracts and uses, could rely on code being conformant";
    - "conformance must be consistent. source that lacks the proper key references can't be assured that to be properly updated."
122. **Consistency by process, not cross-checks** (Bob, 19 December 2026). Proposed cross-checks are "overly cautious and unnecessary"; the risk "can be avoided entirely by defining processes that keep code and references consistent". The cost of confirming compliance at every merge must be justified, since a package's contract and code may be extensive while the change merged is modest. "Canon entries are never deleted, though their content may evolve. So there's no need to check key references in either direction." Every requirement that needs building should be cited by some code and some test, and how to ensure that is "an area for further research". Not every op or contract item cites a key: some contract items provide support that is purely technical, not related to a functional requirement.
123. **Turborepo, with its cache in Bob's Cloudflare account** (Bob, 19 December 2026, "TurboPro seems like the right tool for the job. The cache can be kept in my Cloudflare account."): it decides which tests and checks run, by a hash of their inputs, so a test that has passed is not run again (item 121).
124. **Consistency rests on a rigorously followed process** (Bob, 19 December 2026): "The consistency of the indexes, code, and contracts [rely] on a rigorously followed process that keeps all of these references up to date and consistent in a dynamically evolving development environment. This greatly reduces the overall cost of updates."
125. **The port and the work after it are two processes** (Bob, 19 December 2026). The port is done from the bottom tier up. After it, changes to the canon cause packages to be marked as needing an update: new contract items for new requirements, changed requirements, or removed requirements (which may affect the contract or the implementation). A package is also notified when a provider's contract item it uses changes, and when a contract item of its own is found to be flawed, by a failing test, an unexpected walk result or a user's trouble report. The research's section 5 sets out how the indexes route each notice.
126. **Cross-package uses are made visible by the kernel's own calls** (Bob, 19 December 2026, "Record and update docs", on the recommendation answering his question how the rule would be enforced, and whether a citation key could be a required parameter):
    - Calling an op, subscribing to an event and reading an exposed table each take a typed handle as a required parameter, never a name. A handle exists only where the owning package declares the item in its contract, and a package gets one only by importing that contract. So no op is called by name, and the compiler rejects a missing or made-up handle.
    - The required parameter is the provider's contract item, not a canon key: a key would prove only that some key was passed, would force keys onto technical uses, and says why where the handle says what. Citations stay in comments.
    - One lint rule, on changed files only, bans casting to a handle type, `any` and `@ts-ignore` around handles.
    - At startup, the kernel binds each package's access to its identity and refuses a handle from a package it has not declared as a dependency.
127. **TypeScript, strict** (Bob, 19 December 2026, "as recommended", decision 1 of `../engineering/CODING-STANDARD-PROPOSAL.md`): every product package in TypeScript with `strict`, `noUncheckedIndexedAccess` and `verbatimModuleSyntax`; ES modules; no `any` in a contract; outside data enters as `unknown`; ids have distinct types (rule A).
128. **A test is rerun only when its inputs change** (Bob, 19 December 2026, "as recommended", decision 2): its package's code and tests, the code of the packages it depends on, directly or not, the lockfile, and the toolchain and runtime versions (rule G2).
129. **Biome** formats and lints, on changed files only (Bob, 19 December 2026, "as recommended", decision 3; rule H).
130. **When code owes a citation** (Bob, 19 December 2026, "as recommended", decision 4): code cites a canon key where a change to that entry would require a change to this code; a test cites the requirement it proves; technical code cites nothing (rule F).
131. **The tier-order check is kept** (Bob, 19 December 2026, "as recommended", decision 5): it reads only the `package.json` of changed packages.
132. **Three of §2's proposals join the standard** (Bob, 19 December 2026, "as recommended", decision 6): a contract is one short file; packages return codes and words are bound at the edge; each package is tested alone, with one end-to-end package at the top (rules B, D, G3).
133. **Where the standard lives** (Bob, 19 December 2026, "as recommended", decision 7): its rules as entries under Engineering, each with its reason; its settings (`tsconfig`, `biome.json`, `turbo.json`) at the repository root.
134. **The proposal's supersessions** (Bob, 19 December 2026, "as recommended", decision 8): `GATES.md`'s CI row on citations gives way to items 122 and 124 (coverage is research); its CI row on package reach becomes construction (rules B and C) plus the tier-order check, and the folder check is dropped; `DESIGN.md`'s "deleted only when nothing cites it" and the Worker's rule that a cited entry cannot be retired are removed; §2's build check on SQL becomes rule C, the store's handle.
135. **Citations attach to declarations, not lines** (Bob, 19 December 2026, "as recommended", recommendation 2 of `../engineering/INDEXING-RESEARCH.md`): a citation belongs to the function, op or test it sits in, so it survives refactoring and joins a canon key to the contract item that contains the citing code; a constraint on the commenting standard. Recommendation 1 of the same list was already ruled as item 126.
136. **"Needs building" means some package `implements` the entry** (Bob, 19 December 2026, "as recommended", recommendation 3 of `../engineering/INDEXING-RESEARCH.md`), filtered by `in_beta` for the beta; it is decided in the canon by architecture, not inferred from code.
137. **Coverage is computed on demand** (Bob, 19 December 2026, "as recommended", recommendation 4 of `../engineering/INDEXING-RESEARCH.md`): at wave boundaries, before the beta and after a large fold, never at every merge; it reports architecture, build and proof gaps.
138. **The indexes are built by a small extraction of our own in `canon`** (Bob, 19 December 2026, "as recommended", recommendation 5 of `../engineering/INDEXING-RESEARCH.md`), on the TypeScript compiler, beside `canon cites`; not SCIP or another service.
139. **The viewer shows each entry's citations and coverage** (Bob, 19 December 2026, "as recommended", recommendation 6 of `../engineering/INDEXING-RESEARCH.md`), published to the canon database after merges to `main`, incrementally by package (`sync-cites` becomes incremental).
140. **Update notices** (Bob, 19 December 2026, "as recommended", recommendation 7 of `../engineering/INDEXING-RESEARCH.md`): a record per package in the canon database (trigger, source, the keys or contract items it touches, state), raised by folds, merged contract changes and flaws found, shown in the viewer by package and given to builders by `canon notices <package>`; who takes a notice, batching, and tier order are settled when the skills are written.
141. **Only a hunch the case leans on holds its publication** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qtmyvv5f3` on entry `vhkcwf`, raised by w2-13-fix). The recommendation adopted: keep the earlier side. A case cannot be published while any hunch it leans on is uncleared; the refusal lists every leg concerned. The Publication draft's "every hunch is cleared before publication" is not adopted; `vhkcwf` is retired and `h3n85m` stands.
142. **Recording the team's web domain is an administrator's act** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q0307t75e` on entry `y830vm`, raised by w2-13-fix). The recommendation adopted: accept the later side. "Record the team's web domain" joins the administrator's closed list beside the display name and logo; rule 91's silence on the actor read as a slip.
143. **A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q9zxf036q` on entry `e2accy`, raised by w2-16-fix). The recommendation adopted: accept spec 16's wording. It agrees with the common ground's cascade, where a re-evaluation flag clears only by a recorded re-evaluation (a7tmjt), and a determination is a member's statement, so a mechanical re-run should not restore it alone.
144. **"Precedes" is a cited order a member records only where the dates leave the order undetermined** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qytwf1g32` on entry `rbda4a`, raised by w3-17a). The recommendation adopted: accept the later side. It keeps what the earlier line protects (nothing computed from dates is stored, and dates always govern once they speak), and it lets the record hold an order a document states, which is otherwise lost as "undetermined".
145. **Detectors run on their own only where switched on for a project; off until a member taking part switches one on** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q47g39ny0` on entry `wj61f9`, raised by w3-17c). The recommendation adopted: accept the later side. It is the requirement in force and the built behaviour, it keeps the machine from raising unasked "Noticed" items in a project nobody chose to watch, and the gate on false alarms (rule 59a) still applies once a detector is on. If you prefer one default for people and money alike, say which, and the interest checks entry will follow.
146. **Members see "obligation" for a duty or a prohibition, and "power" for what an office may do** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q1xgk8pv5` on entry `7x50zn`, raised by w3-17d). The recommendation adopted: keep the earlier side's reach. DEC-107 was deciding that the members' own tasks are never called "obligation"; a duty that a law or a franchise puts on a person or a contractor is the same object, and a second word would split one object in two in the members' view.
147. **A connection's one letter is the weaker end's, held as the first part, each end in the second** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qaxsas4xf` on entry `nyrrff`, raised by w3-17b-fix). The recommendation adopted: keep the earlier side, and read "first part" as the first thing shown: the weaker end's letter heads the presentation and each end's grade follows, as spec 06 rule 28 says. That reconciles the one letter with the two-part grade without moving who asserts out of the first part.
148. **Until reading figures from PDFs is measured and passed, a PDF figure enters as a typed transcription attested by a second member** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qgf6dgp7p` on entry `gf8az9`, raised by w3-17c-fix). The recommendation adopted: accept the later side, worded as above. It matches how the canon already treats a member's transcription (j7dqx8) and the jurisdiction-rule precedent where others' confirmations are shown, never a condition; the safeguard against misread PDF figures survives as a lower grade until attested. If you answer this one, qxct054ne needs no separate answer.
149. **A pattern's result is labelled the machine's, in the hypothesis layer, shown as "Noticed", and switchable off per project** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qzbmrz3de` on entry `m659tj`, raised by w3-17f-fix). The recommendation adopted: answer this together with q47g39ny0, so that every pattern the machine runs on its own has one default; analysis's patterns and money's detectors share one gate (no more than 20% false alarms on a gold set) and one "Noticed" layer, and two defaults for the same kind of thing would confuse members. Whichever side you choose there, this entry follows.
150. **A shared script is approved by the importing team before use** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qhc3xn32g` on entry `qb6wyp`, raised by w4-12). The recommendation adopted: keep the earlier side, read as the team's own act on material from outside it, not an approval of a member's work; Design Requirement 12 itself names the team's own recorded acts as allowed. Spec 12 reads it the same way.
151. **The mark: the wordmark with a plumb bob** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qmqyhyhyh` on entry `rjceq5`, raised by w4-principles). The recommendation adopted: accept the later side and settle the entry. DEC-126 follows DEC-125 on the same day, quotes your own words, and the visual language two days later builds on it.
152. **Suggested options come from reasoning over the matter, the profile's routes and the team's earlier plans; there is no fixed catalogue** (Bob, 19 December 2026, in his own words, answering the canon's challenge `qd1zftdes` on entry `t5hfra`, raised by w4-audiences-fix): "keep the later side."
153. **Supply a source login so a refused capture can succeed** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q1d08p5an` on entry `drdgpk`, raised by w4-audiences-fix). The recommendation adopted: accept the later side, keeping from the earlier what agrees with it: a member may supply their own credential for a retry they ask for, held encrypted, never shown back, and withdrawable, and the capture marked as fetched with it and not reproducible by the public. Team and project scopes would let a fetch run on a credential that is not the acting member's, which the later rules for every account-gated source refuse.
154. **Connect your own AI account** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qr7pg55h2` on entry `ycy6d8`, raised by w4-journeys). The recommendation adopted: accept the later side, as entered: the canon describes the product from the first beta on, and the steps' substance (optional, serves only the member, sealed key, own limit, suggestions off by default, disconnect any time) is unchanged.
155. **If your team will pay for the assistant, choose “Your team, with one API key” and paste the key** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qy7y3pagg` on entry `08g75k`, raised by w4-journeys-fix). The recommendation adopted: accept the later side, and answer this the same way as qr7pg55h2: only the provider's name changes, and every step's substance is unchanged.
156. **A project scope, one per project, holds the project's own thinking** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q3gpmgnrf` on entry `vkf4bz`, raised by w5-storage). The recommendation adopted: keep the earlier side. It rests on your rulings that the record is global and only a project's own thinking is per project, and the split design's own §1 already counts workbooks among the small per-project data only by the old code's tables, not by a ruling; where a record is stored is design (`wt0wed`), and its sight should follow the canon's rule.
157. **The id ledger stays in the head, and an id is minted before the commit that uses it** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qhmcmctps` on entry `d6fmy1`, raised by w5-storage-fix). The recommendation adopted: accept the later side if the scopes are adopted: an unused id harms nothing, since ids are never reissued, and it keeps the ledger in the one place every call already visits. Until the scopes are adopted, `5dx1qg` stands as written.
158. **`fleet/agent`: the assistant's worker, and the one seam every model turn passes** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `qtz00svsx` on entry `5h706m`, raised by w5-architecture-fix). The recommendation adopted: keep the earlier side. It is your ruling, and the §4 row reads as a description of where the old module's code goes, not a decision about where the seam's checks live.
159. **Mission and the stance** (Bob, 19 December 2026, "As recommended", answering the canon's challenge `q6sgxfx55` on entry `ntsc8t`, raised by w6-mission-fix). The recommendation adopted: keep it as the first community's preamble, quoted as written, and settle the entry: the sources give its wording only for Oakland, and a location-neutral form would be new wording that only you can make.
160. **Evolves through documented practice and broad consensus** (Bob, 19 December 2026, in his own words, answering the canon's challenge `qxarkqzbw` on entry `jwxktq`, raised by w6-mission-fix): "This remains an open question to be defined through practice."
161. **One citation form, everywhere** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 1 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): `// canon:key — Title`, a line comment directly above the declaration, test or statement it is about; the extraction attaches it to the nearest enclosing declaration (rule 1).
162. **The title travels with the key** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 2 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): and the `canon` tool rewrites it in the citations when an entry is retitled, as part of the fold's work list (rule 2).
163. **Comments never restate the canon** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 3 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): richness comes from the citations naming every governing entry, one `canon show` call for the rest, and the contract's promises (rule 3).
164. **Every contract item is documented where it is declared** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 4 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): its doc comment says what it takes, returns and each refusal code it can answer with, and it carries a citation where it serves an entry (rule 4).
165. **No process text, no old ids and no `TODO` in comments** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 5 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): a requirements gap becomes a canon question, owed work a notice; comments say how and why, never what the code plainly does or words a member reads (rule 5).
166. **Tests cite what they prove** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 6 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): the citation sits directly above the test; the test's name says in plain words what it shows (rule 6).
167. **Entries that govern a whole package are cited once, in its `CLAUDE.md`** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 7 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): which names the contract and lists the keys the package `implements` (rule 7).
168. **Ported code is recommented, not lifted** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 8 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): old ids become canon keys through `canon find` and the canon's source rows, and process text is dropped (rule 8).
169. **Where the commenting standard lives** (Bob, 19 December 2026, "I agree with all recommendation[s]", decision 9 of `../engineering/COMMENTING-STANDARD-PROPOSAL.md`): its rules as entries under Engineering › The commenting and citation standard, beside `jjnbmj` (decision 9).
170. **The assistant may request capture of any public address it discovered while working the question** (Bob, 19 December 2026, in his own words, answering the canon's challenge `q5qzevpj5` on entry `rf0e22`, raised by leftovers; the same rule was challenged on `fz5105` (`qs8c7ke37`) and `3r3zkk` (`qtcgdkhx8`)): "Keep the earlier side: the assistant may request capture of any public address it discovered while working the question. Guard against leaks by requiring the address to appear verbatim in a search result or page the system fetched during the run, not one the assistant composed." This keeps his rulings K102 and K1880 and replaces the delegated held-address rule (K1899, capture-requests R49).
171. **Detectors, patterns and interest checks run by default in every project; a member taking part may switch any one off** (Bob, 20 December 2026, in his own words in the session, on the canon's question `qbghr1h3r` on entry `7a88x9`): "If a conflict of interest about a named person is more sensitive, knowing about the conflict is not something to be careful about, being careful about the release of unsubstantiated claims of conflict is where we need to be careful." Asked whether to record and apply a return to his 5 October default (K1491, "C8: B"), reversing items 145 and 149, so that money's detectors, analysis's patterns and interest checks over people all run by default in every project, a member taking part may switch any one off, the latest act governing, and the false-alarm gate and the "Noticed" layer stay: "Yes, record it and apply it." Items 145 and 149 are superseded; K1787's "no act being off" is superseded.
172. **Bias is declared** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `q9g6ccpcs` on entry `ft70ch`, raised by s6oq). The recommendation adopted: accept the later side. It is your most recent ruling on the point, the common ground already holds it (h3n85m, j08amc), and the foundation should not state a stricter rule than the one the product enforces.
173. **Keys** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `q15jcz7xg` on entry `2f53y2`, raised by s6oq). The recommendation adopted: accept the later side. It is your most recent ruling, it matches how changes now reach code (by notices, item 140), and the key itself is never reused or lost, so no citation is ever left pointing at nothing.
174. **Every published work product carries the standard metadata** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `qqzjpchg0` on entry `2cw2bn`, raised by k3000). The recommendation adopted: keep the removal, as the session read it: it matches what you decided in July and what was built in October, and the classification of material at intake already says what kind each source is.
175. **Development releases may be signed under a separate test key that only a test instance accepts** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `qg0w9x9ra` on entry `mp168w`, raised by k3000). The recommendation adopted: accept the later side. It was your last word that day, it keeps a single root of trust in what an installed copy accepts, and nothing a real team installs needed the test key.
176. **An outcome is graded once as an event, a notice or routine, and whether it is meaningful is derived from that grade** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `qcnm8r1hq` on entry `w40nt5`, raised by k1). The recommendation adopted: keep the earlier side. It is your own ruling, the later text only carried an older design's word forward without deciding anything about it, and one meaning per word is what members see and what the canon's naming rule asks for.
177. **A document over the measured size bound is recorded as text undetermined, never silently truncated** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `qsky9pf45` on entry `rvqh7x`, raised by fix-k4500). The recommendation adopted: keep the earlier side. Your rulings are the decisions; the spec's rule predates the published per-kind limits and was not brought to them, and keeping a file while leaving it unread is what K5447 defers because it can mislead.
178. **Get ready: a plain guide, one numbered step each, with a button to the exact provider page** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `q1eyze0vn` on entry `98qqtz`, raised by fix-k4500). The recommendation adopted: keep the earlier side. It is your later ruling, written after you walked the account set-up yourself, and it addresses non-technical founders directly; the links stay, so nothing of DEC-415's guide is lost.
179. **A format the system cannot read is still captured, and the record says its content could not be inspected** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `qbpdqn2er` on entry `xjdx5a`, raised by fix-product). The recommendation adopted: accept the later side. The capture gate already keeps a dangerous file from being used, and a program or archive sent to a team may be exactly the evidence it needs to keep.
180. **Civicsmith's own words are written in American English** (Bob, 20 December 2026, "As recommended", answering the canon's challenge `q5e1v38eh` on entry `fz0wsb`, raised by fix-dec1). The recommendation adopted: accept the later side. The teams Civicsmith serves are American, one spelling chosen once ends the mix, and it is what your comment pointed to.
181. **Retitled citations are rewritten lazily, with the next change to the package** (Bob, 20 December 2026, "As recommended", amendment A1 of `../engineering/STANDARDS-REVIEW.md`; amends item 162). Bob asked whether the index holds an authoritative list of an entry's citations, so that a database search could find the stale titles in a package when a builder opens it, making updates surgical rather than reading and comparing every citation; the answer proposed is not yet ruled.
182. **Refusal codes are listed once, in the contract's type** (Bob, 20 December 2026, "as recommended", amendment A2; amends item 164): each code's meaning is a doc comment on its own declaration; an item's doc comment says what it promises and does not enumerate the codes.
183. **The key list in a package's `CLAUDE.md` is generated by `canon`** (Bob, 20 December 2026, "as recommended", amendment A3; amends item 167), from the package's `implements` links and the entries' titles, between markers. Bob asked what the titles add over keys alone.
184. **Merging a branch raises any notices it missed** (Bob, 20 December 2026, "as recommended", amendment A4): when CI publishes a merged change's citations, a notice is raised for each newly cited entry that changed after the branch left `main`. Bob asked whether the merge is then halted and retried once the notices are processed; the answer proposed is not yet ruled.
185. **`canon from <old id or passage>` finds the entries recorded as coming from it** (Bob, 20 December 2026, "as recommended", amendment A5), searching the canon's source rows; built 20 December.
186. **Every code has words, by construction** (Bob, 20 December 2026, "as recommended", amendment A6; adds to item 132): the edge binds words through a map typed over every code a contract declares, so a code without words fails to compile.
187. **Every change to a package's tables ships with its migration** (Bob, 20 December 2026, "as recommended", amendment A7): forward only, in the owning package, run through `kernel/store`, tested against the previous shape; an exposed table's declared columns change only as a contract change.
188. **Comment-only edits rerun tests, for now** (Bob, 20 December 2026, "as recommended", amendment A8), on Bob's condition that the issue is revisited explicitly if Turborepo proves not to support the chaining of tasks that hashing comment-free source would need. To check when the Turborepo setup is built.
189. **Logs carry codes, keys, ids and measured numbers only** (Bob, 20 December 2026, "as recommended", amendment A9): never a secret, a member's words or captured content.
190. **Stale citation titles are found by one database query** (decided by the session under Bob's delegation (Bob, 20 December 2026: "Regarding A1 and A4: you decide using tradeoffs that justify your decision overall."); refines item 181). The citation index records each citation's title as written, beside its key, package and declaration; `canon stale <package>` compares those titles with the entries' current titles and lists exactly the stale citations, so a builder opening a package rewrites only those. Citations on an unmerged branch are compared by the local extraction. *Tradeoffs:* one column and one indexed query, against reading and comparing every citation in the package at each change; it also lets the viewer show stale titles. Built with the citation extraction (item 138).
191. **A merge is not halted for the notices it raises** (decided by the session under Bob's delegation (Bob, 20 December 2026: "Regarding A1 and A4: you decide using tradeoffs that justify your decision overall."); refines item 184). The merged code met the entry as it stood when written; the notices route the update to the package next, as after any fold. *Tradeoffs:* a halt would be a gate with no measured failure behind it (`../canon-index/GATES.md`), would hold finished work while unrelated canon changes are processed, and could repeat as further folds land; the cost of not halting is a short window in which merged code awaits its notice, which is the same window every package has after a fold. Revisit only if a measured failure shows such code shipping unconformed.
192. **The repository may be public, and protections are added only against sessions' shortcomings, never at a meaningful cost to velocity** (Bob, 20 December 2026). He agreed to make `civicsmith-next` public ("There's absolutely no reason civicsmith-next can't be as well"; `civicsmith-copy` is already public). Out-of-band processes and manual changes to the repository or the store need no safeguard; secrets are kept from sessions and so from the repository and the store; strangers opening issues or pull requests is not a concern. Branch protection and rulesets "necessary in order to protect against Claude's many shortcomings should be added so long as they don't meaningfully negatively impact development velocity or test running efficiency." Only the root `CLAUDE.md` and `.claude/settings.json` need his final merge (as Claude Code's auto mode already requires); every other file, a package's `CLAUDE.md` included, is unrestricted.
193. **Documents reach `main` through pull requests, merged automatically once `ci` passes** (Bob, 20 December 2026, "agreed"), replacing the direct push of 18 December; the change to the root `CLAUDE.md` is his to merge.
194. **The repository's rules, applied by Bob in GitHub's web interface** (a session's record of 20 December 2026, not a ruling; it carries out items 192 and 193 and `../lessons/process4/GATES-AND-GITHUB.md` §6A). The rules, each with an empty bypass list, enforcement active, exact payloads in `../lessons/process4/rulesets/`:
   - **"main"** (`~DEFAULT_BRANCH`): a pull request required with 0 approvals, no code-owner review; merge commits only; required check `ci` from GitHub Actions (app 15368), branches not required to be up to date.
   - **"branches"** (`~ALL` branches) and **"tags"** (`~ALL` tags): no deletion, no force-push.
   - **Settings:** allow auto-merge on.

   *State, read live on 20 December:* the repository is public; no ruleset or branch protection exists; `allow_auto_merge` is false; `ci` has reported on main (success, from `github-actions`, app 15368), so the order in GATES-AND-GITHUB §6A is met. `CIVICSMITH_ADMIN_TOKEN` works for reads and has admin on the repository. *Not applied:* the session's own proxy refused all four writes before they reached GitHub ("Write access to this GitHub API path is not permitted through this proxy"; for the settings, "Repository settings writes are not permitted through this proxy"). That is a policy refusal, so it was not retried. Until the rules are applied by Bob, or from a session whose proxy permits these paths, nothing on GitHub enforces them, and auto-merge (item 193) cannot be turned on; sessions merge their own pull requests once `ci` passes.
   *Applied, 20 December:* Bob created the three rulesets and turned on Allow auto-merge in the web interface. Read back the same day: "main" (also blocks deletion and force-push of `main`), "branches" and "tags" are active as listed above, each with an empty bypass list; "main" has `strict` off and GitHub's Copilot-only extra-approval option off; a working branch carries `deletion` and `non_fast_forward`; `allow_auto_merge` is true. Squash and rebase stay allowed in the repository's general settings, which the "main" ruleset overrides for `main`. Sessions may now turn on auto-merge for their own pull requests (item 193). The ruleset files differ from what is applied only in that "main" also holds `deletion` and `non_fast_forward`.
   *Also verified:* the bare `node tools/canon/cli/canon.mjs ls` is accepted by the allow rule (permission decision `subcommandResults`, not `classifier`); the same call with `2>&1 | head` went to the classifier.
195. **Themes are held by `substrate/ties`** (Bob, 20 December 2026, "As recommended", answering the canon's question `qaqmpakch` on group `714f6d`, raised by architecture-gap; evidence `ARCHITECTURE-GAP.md` §1). The recommendation adopted: widen `substrate/ties`. It is where the old code had them, it reuses the connection grade, and it comes in wave 4, before the beta, at little cost. (Ties gains the theme tables and ops and a published theme-reference check for the leg grammars; when porting, the old code's grade C on a machine's proposed placement is dropped, by item 110.)
196. **Machine-proposed readings and connections are split by entry** (Bob, 20 December 2026, "As recommended", answering the canon's question `qa6z4w6gd` on group `kw4ngg`, raised by architecture-gap; evidence `ARCHITECTURE-GAP.md` §2). The recommendation adopted: split by entry. It keeps the grade with the package that owns the readings and the text chain, and keeps a machine proposal out of coverage by design. (Proposed readings, `ex1kd2` and `hptb16`, go to `intake/acquisition` in a table of their own; agenda membership and explicit links, `ypddrk` and `fdx1z9`, to `substrate/ties`; `f5jk3n` stays with `kernel/work`.)
197. **The audit is held by `kernel/record`** (Bob, 20 December 2026, "As recommended", answering the canon's question `q1dgyv1pf` on group `we5tkh`, raised by architecture-gap; evidence `ARCHITECTURE-GAP.md` §3). The recommendation adopted: widen `kernel/record`. Put a minimal pass (the gate's checks and the register check) in the beta, because without it a claim about a missing file can sit unnoticed until publication. Design the full pass (`fhybxm`) as part of `kernel/record`'s contract. (`kernel/provenance` adds the register check through the same seam; `ui/feed` shows findings as Noticed items.)
198. **Members are treated like anyone else as subjects; their declared ties are ordinary ties in `substrate/organisations`** (Bob, 20 December 2026, in his own words, answering the canon's question `qm6j8p0km` on group `pm1rn5`, raised by architecture-gap; evidence `ARCHITECTURE-GAP.md` §4): "Members are treated like anyone else as subjects. Store a member's declared ties as ordinary ties in substrate/organizations, attached to their handle, sourced to their own declaration; keep the narrow visibility and the disclosure and attestation duties as rules on those ties." The question stated that `qwpc7p` (which package owns a person's ties) is answered the same way, by `substrate/organisations`.
199. **The skills** (Bob, 20 December 2026, "As recommended", on `../engineering/SKILLS-PROPOSAL.md` as revised after his comments of the same day). The recommendations adopted: four skills in `.claude/skills/` (`architecture`, `building`, `porting` (temporary), `audit`, invoked only by name); the notice decisions left by item 140 (one builder session per package started for its open notices; all of a package's open notices taken in one change; a lower tier's notice before those it causes above; a flaw raised as a notice on the owning package; what a builder reads; a notice carrying its own diff); no fixed context budget ("make best effort to bring in the information when needed, but not bring in sections which there's not an identified need", with workers where appropriate); and porting by a workflow per tier: port, verify blind, fix.
200. **Every tier is stable before the tier above it is ported** (Bob, 20 December 2026, in his own words in the session: "I wonder whether all notices should be handled for packages of the current tier and all lower tiers before beginning work on the next tier. This is ensure that every tier is stable before a tier above it is ported."; on the session's answer, "yes, make those changes"). The next tier starts only when no notice is open on a package at or below the current tier and their tests pass. Within a tier, a module that needs a change in a lower tier waits while that package takes the notice, and the rest of the tier goes on. So notices (`canon notices`, the diff each carries, raising one) and the citation and uses indexes they route by are built before the port, not after it. The port and the work after it share one notice mechanism. This refines item 125.
201. **The old code is a reference for how, in every mode** (Bob, 20 December 2026, in his own words in the session: "While the earlier civicsmith code needs to be rewritten, there are many lessons learned embodied in that code relating to design and UX that it could serve the port well to refer to when uncertain about how to proceed during the port."; on the session's answer, "yes, make those changes"). When uncertain how to proceed, a session reads how the old code and its tests did it. The canon decides what: a product choice the old code makes and the canon does not is raised as a question, recommending the old behaviour where it looks right, and anything borrowed is checked against the entries it touches, since the old code also holds decisions later reversed. This holds for building as well as porting.
202. **A package may depend on packages in its own tier, without a cycle; the port is gated by dependency level** (Bob, 20 December 2026, in his own words in the session: "yes, amend the standard and gate by dependency level", on the session's recommendation: "amend the coding standard to 'a package depends only on packages in tiers below its own, or on packages in its own tier, without a cycle', and make item 200's gate apply per dependency level: no open notices and tests passing at or below a level before the next level starts"). The coding standard's "a package depends only on packages in tiers below its own" (rule B, `pg6v0z`) contradicted the architecture, whose rule (`r5xmbv`) forbids only importing from above: `kernel/record` writes through `kernel/store`, and `substrate/obligations` reads organisations, time and money. Dependency levels are computed from each package's declared dependencies (level 0 depends on nothing in its own tier; project references refuse a cycle, so the levels always exist). All packages of one level may be ported at once. Refines items 125 and 200.

### Decided on the kernel survey and the port's order (21 December)

203. **`kernel/ops` owns the call's shapes; authority and credentials plug into it** (decided by the session under Bob's delegation (Bob, 21 December 2026, on the kernel survey's questions: "kernel questions 1-4: you're better qualified to make these decisions as you have more complete context than I"); `../engineering/kernel/SURVEY.md` §1.2 A, question 1). Ops owns the op declaration types, the four caller classes and the call context's shape (caller, class, sight). `kernel/authority` registers the producer of sight and `kernel/credentials` the resolver from credential to caller class, through a seam in ops; ops imports neither, and refuses every call while either is unregistered. *Tradeoffs:* eleven packages and one contract for every package to declare through, by the registration pattern the record's gate already uses (item 197), against splitting ops in two, which adds a twelfth package and a second contract every package imports. The cost is one startup wiring step, which the end-to-end package proves.
204. **`kernel/instance` holds only which team and which profiles** (decided by the session under Bob's delegation (Bob, 21 December 2026, on the kernel survey's questions: "kernel questions 1-4: you're better qualified to make these decisions as you have more complete context than I"); survey §1.2 C, question 2). Authority, credentials and the scheduler read it; installing the first administrator and arming the alarm are each the owning package's own install act, called in order by `app/plane`. *Tradeoffs:* it matches "identity and profile choice only" (map, wave 1 row for `setup.mjs`) and keeps instance at level 3 with no cycle, against an instance that composes installation and sits above the packages it installs, whose reads of its choices would become startup values.
205. **`kernel/store`'s contract names the five scopes now** (decided by the session under Bob's delegation (Bob, 21 December 2026, on the kernel survey's questions: "kernel questions 1-4: you're better qualified to make these decisions as you have more complete context than I"); survey question 3; `x5344y`). Head, corpus, meaning, project and published are named in the contract and all map to one object at level 1; every package declares its scope from its first commit. *Tradeoffs:* naming them now costs nothing at level 1, since the store already hides whether scopes share an object; adding the enumeration later would be a contract change on every package. `SPLIT-DESIGN.md` stays a proposal: a later change to the five is a store contract change with notices, as any other.
206. **Scheduler consumers register themselves, each stating its own due and phase; one alarm, each registration naming its scope** (decided by the session under Bob's delegation (Bob, 21 December 2026, on the kernel survey's questions: "kernel questions 1-4: you're better qualified to make these decisions as you have more complete context than I"); survey questions 4 and 5; answers the canon's open entries `4ec1yr`, `cfey59` and `ef105m`). Every consumer registers at start, states its own next due (a consumer with none must state one: the scheduler holds no cadence, `xpmx3r`) and its place by a declared phase; order within a phase is by the consumer's name, so it never depends on the order packages start in. One alarm stands; each registration names its scope, so a split into one alarm per object needs no consumer change. *Tradeoffs:* the scheduler imports none of its consumers, as `q64nkj` requires, and a fixed list inside the scheduler would put every consumer's existence in one package; phases keep the order that the fixed list's position carried (`v685eg`). Designing one alarm per object now would design for level 2 before it is accepted.
207. **The foundations are ported first** (Bob, 21 December 2026, in his own words in the session: "Port the foundation packages first"). The foundations are the bottom tier; wave 0 (`jurisdictions`, `civil-time`, `runtime-limits`, `signatures`, `ooxml` into `found/formats-container`) is ported, its tests passing and no notice open, before the kernel's code. The kernel's contracts are written meanwhile, citing the foundation contract items they use; the foundation contracts merge first. (Corrects the handoff's "the first tier is the kernel".)
208. **Technical questions are decided by the session; only product, values, trust, Foundation and rulings questions go to Bob** (Bob, 21 December 2026, in his own words in the session: "Yes, delegate the technical ones as you proposed"; he had asked "Are you certain that I'm the right person to be answering all of these 45 questions? They're technical in nature and seem to demand quite a bit of context that you have better access to."). The proposal adopted: a session decides technical and engineering canon questions itself (where code lives, interfaces and data shapes, units, caching, internal mechanics, and readings of the canon that change nothing a member sees), records each here as "decided by the session under Bob's delegation" with its tradeoffs, folds it and marks the question answered. Bob is brought only questions that change what members or teams see, can do or are refused; the product's values, principles or trust posture; the Foundation; or a place where the canon would override a ruling of his. Those come to him in one batch, each with its context, both options and a recommendation. Everything decided stays visible here and in the viewer, for him to overturn.

### Leaning, not yet firm

42. **Capture and acquisition.** Bob can see them packaged together. This map now shows one intake package with two halves named in his sense. I read "together" as one package family with one published contract and two parts inside, because the two halves together draw on about 26K old source lines before the readers and screens, which is past any sensible size budget for a single package.

### Settled by reading the old repository (17 December)

43. **The cross-table SQL count.** Measured: 76 modules, 351 read pairs, 1 write pair, 59 tables read from outside. Section 1.
44. **Provider neutrality and the catalogue.** One Anthropic-shaped seam exists; the catalogue is designed in a plan folder and not built. Section 2, the assistant package.
45. **Regulator and agency judgments.** Not held in the old code; only court decisions. New work.
46. **Where the storage and scale design is.** Found, with Bob's October rulings. Section 2, storage and scale.
47. **How file safety is sequenced.** Capture first, scan afterwards, opening gated only. Section 2, the capture boundary.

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

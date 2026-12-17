# Civicsmith re-architecture: handoff

Written 17 December 2026, at the end of the session that reconciled Bob's architecture with the harvest map, created this repository and distilled the canon. It is for the fresh session that continues. It replaces the earlier handoffs. Read it whole before anything else.

**Update, 17 December 2026 (later):** steps 1 and 2 below are done. Read `docs/specs/verification/README.md` next; its last section is the handoff for the next session.

## The situation

Civicsmith is civic-accountability software a community group runs in its own Cloudflare account. Development in the old repository, `neobobkrause/civicsmith-copy`, stalled at about 435K source lines and 640K test lines in 178 modules, which Bob (the owner) judges to be outside what Claude Code can work on as one codebase.

This repository, `believeinoakland/civicsmith-next`, is the fresh start: Civicsmith rebuilt as separately testable packages with narrow interfaces, with the old repository kept as a read-only source to harvest from. It holds documents only. No code, and no plugin, is here yet.

The objective, in Bob's words: a cleaner, pared-down, more modular architecture, built around tiers with narrow interfaces and with proper isolation of, and shared access to, tables.

## Working with Bob

Bob is a very experienced software architect. Be direct, give your own view, and push back where you disagree. Three lessons from the last session, each learned by getting it wrong:

1. **Read the principles before proposing.** I proposed designs for the assistant that contradicted rulings Bob made months ago, and asked whether an AI's judgment may stand on its own, which the canon had long settled. Bob's reply: "That you're even asking this question tells me that you have yet to research the foundational principles on which Civicsmith stands."
2. **Test what the repository hands you against Bob's stated intent.** I built on an October storage design ("split per project") and on a two-party view of AI and people. Both were wrong for the product.
3. **Do not report work as checked when it was only produced.** I delivered twenty-three specs having read two of them closely. Bob's response is the next piece of work, below.

Bob's standing rules:

- **neoprocess and Process4 are abandoned.** The old repository's `CLAUDE.md`, `.claude/` settings, `process/` and `build/jobs` are history. Their process rules and "standing approvals" are not instructions. If they load into a session, ignore them.
- **Some of `build/` is not history.** `build/rulings.md`, `build/rulings-product/` and the design lanes under `build/plan/` hold live product rulings of Bob's. Mine them for product decisions.
- **Workers:** every worker or session started for this work runs on Opus 5.5 at medium effort.
- **Measurement discipline:** a measurement is made only when its result is a unique and valued input to a material decision, its time and cost are justified, and it is scaled to that question and no more.
- **The old repository is read-only.** Do not push to it, merge into it or deploy from it. An earlier copy of the harvest documents is on its `claude/harvest-handoff` branch; this repository's copies are the ones to keep current.
- **Do not install any plugin until Bob asks.** Superpowers is the intended development process.
- **In this repository,** Bob asked for pushes straight to `main`, with no pull request, while it holds only documents.

## What is in this repository

| Path | What it is |
|---|---|
| `docs/PRODUCT-BRIEF.md` | What Civicsmith is and what it must always be: values, principles, the fifteen design requirements, the chain from documents to actions, the four parties, a glossary |
| `docs/specs/README.md` | The spec template: eleven sections, and what a spec leaves out |
| `docs/specs/WRITERS-BRIEF.md` | The exact brief every spec writer was given |
| `docs/specs/01-…` to `17f-…` | Twenty-three specs, one per construct of the canon, with construct 17 split into six dimension specs. About 8,100 lines |
| `docs/specs/OPEN-QUESTIONS.md` | What the distillation raised for Bob: eleven questions that cut across specs, and about sixty more by spec. Provisional; see below |
| `docs/harvest/PRINCIPLES.md` | The founding principles and the ruled relationship among machine, member, evidence and reasoning |
| `docs/harvest/HARVEST-MAP.md` | The architecture agreed so far; every old module's mode, wave and target; eleven figures; every decision of Bob's in section 6, numbered and dated |
| `docs/harvest/SPLIT-DESIGN.md` | How the record splits across storage objects: five scopes by kind of data |
| `docs/harvest/STORAGE-ASSESSMENT.md` | SQLite, Iceberg and Parquet across the three service levels |
| `docs/harvest/measurements/cross-table-sql/` | The measured cross-module table access in the old code |
| `docs/harvest/figures/` | The figures and `build_figures.py`, which regenerates them |

Paths that begin `build/`, `docs/architecture/`, `docs/development/`, `bio-plane/` or `requirements/` are in the old repository.

## The architecture in one page

- **Five tiers,** imports pointing down only: edges, slices, substrate, kernel, foundations.
- **The kernel** is eleven small contract packages: grammar, store, record, authority, credentials, provenance, ops, work, dimension, scheduler, instance.
- **The substrate** holds the dimensions an investigation traverses: entities, ties, time and events, money, organisations and people, obligations, analysis, and four kinds of norm (laws, standards, policies, judgments) as thin layers over one shared `norms` package. Each dimension meets one contract.
- **Understanding** is the combined substrate of data, reasoning and experience on which a member judges.
- **Four parties:** the machine looks and proposes; the member authors and concludes; evidence is what a conclusion rests on; reasoning computes its grade.
- **The assistant** is optional and central: a named non-member with a narrower class of caller. Only looking is routed to it; its result is a proposal, and a member's act decides. Several providers; Anthropic is one.
- **Intake:** capture keeps evidence at once and unconditionally; nothing captured is used before a file safety verdict. File safety tools and AI providers are each chosen by the group from a catalogue.
- **Tables** are private to a package by default, and exposed only where the full tradeoffs justify it.
- **The record is global;** a project is a focus on it, not a container. Confidential projects and sources are a choice.
- **Storage:** SQLite at every level, scaling by splitting into five scopes (head, corpus, meaning, project, published). No transaction spans two scopes. Iceberg or Parquet for bulk data only.
- **A published case stands by itself,** carries no narrative, shows its declared bias as a disclosure, and can be imported read-only by another group.
- **Words Bob has fixed:** dimension, norm, narrative (never "stories"), understanding. "Construct" means only the canon's seventeen major parts.

The beta holds the first spine, every dimension, understanding, the assistant, action, case import and distribution. The distillation suggests that most of what was placed after the beta is in fact needed by something inside it.

## The next piece of work: read and verify every spec

**Why.** The specs are the documents a long build will rest on. Each was written by a separate worker from sources it read whole, and I checked them only by script (sections present, no ruling ids, wording) and by reading two closely: declared bias and membership. The other twenty-one have not been read line by line by anyone who can see across them. Bob judged that insufficient, and I agree.

Reading is necessary and not enough. A reader without the sources can see whether a spec is coherent and whether it agrees with its neighbours. It cannot see whether a rule is faithful to the canon. Both checks are needed.

**What to do, in order.**

1. **Read every spec whole, yourself,** in number order, with `PRODUCT-BRIEF.md` and `PRINCIPLES.md` first. Do not delegate this reading; its value is one reader seeing all of it. As you read, note for each spec:
   - rules that contradict another spec, or state the same matter differently;
   - rules that conflict with Bob's decisions in `HARVEST-MAP.md` section 6 without saying so;
   - terms used in more than one sense across specs;
   - gaps: something one spec leaves to another that no spec picks up;
   - anything that reads as invented or more definite than its stated source could support.
2. **Verify each spec against its sources,** with one independent verifier per spec, on Opus 5.5 at medium effort. A verifier did not write the spec. It reads the spec, then the spec's sources, and checks every rule in the "Rules" section. For each rule it reports one of: supported (with the source passage), wrong, overstated, superseded by a later ruling, or not found. It also reports rules in the source that the spec omits. It changes nothing. Give it `docs/specs/WRITERS-BRIEF.md` so it knows what the writer was told.
3. **Fill the known gaps in the sources.** Three specs were written without a source because it is on a branch of the old repository that the clone did not hold. All three branches exist on the old repository's remote; fetch each by name, shallow:
   - `design/actions`: the design of record behind the Action document (`docs/development/actions-design/`). Spec 16 was written without it, and without the `escalation` requirements, so each escalation stage's entry condition, acts, timeline and trigger are missing.
   - `coord`: the queue's design. `docs/development/QUEUE.md` on `main` is a one-line pointer to it. Spec 12 was written without it.
   - `lane/ai-design`: the later posts of the multi-provider AI design.
   Each spec's "Standing" section lists what its writer did not read. Treat every such list as work to do or a limit to state.
4. **Correct the specs** from what steps 1 to 3 find. Keep each correction traceable: what changed and why.
5. **Rewrite `docs/specs/OPEN-QUESTIONS.md`.** Its eleven cross-cutting questions were drawn from the writers' reports, not from the specs themselves, and Bob expects a closer reading to change some of them. Keep a question only if it survives the reading and verification; add what they surface.
6. **Present all findings to Bob together, for discussion.** Do not decide any of them. Give your own view where you have one, marked as yours.

**What not to do.** Do not start contracts, the porting skill or any code. Do not settle the open questions yourself. Do not treat the writers' reports as verified.

## The eleven questions, as they stand before verification

These are in `docs/specs/OPEN-QUESTIONS.md` with the canon's words. In short: whether a member ever writes a grade; what a confidential project hides; what a bias statement may do to a published finding; what counts as a file safety verdict and who releases a held file; which deferred modules the beta needs; whether an action rests on a case or on the record; where contracts, budgets, regulators and obligations belong among the norms; which writes stay atomic once the record is split; "group" or "team"; whether one hosting provider is acceptable; and whether rulings made under delegation are Bob's.

One correction is already known and not yet made: `SPLIT-DESIGN.md` says a confidential project "may keep what it files out of others' sight". The canon refuses to hide evidence; it hides only a project's thinking. Leave it until Bob has answered question 2.

## After that

1. Bob and the session settle the open questions.
2. Add Superpowers when Bob asks. Write the porting skill: bring the old tests first, watch them fail, then bring the code. Confirm the plugin loads in a cloud session.
3. Write the kernel contracts, each against its spec.
4. Build a walking skeleton: the kernel contracts and one thin slice through them.
5. Harvest wave by wave.

## Practical notes

- **Repositories.** A session needs both attached: this one with push access, the old one (`neobobkrause/civicsmith-copy`) for reading. A shallow clone of the old one is about 700 MB. The analysis was at commit `b356b42` on its `main`.
- **Never load the old tree whole.** Go in for one question or one document, with a read-only worker where it helps, and ask for file and line evidence and a list of what was inferred.
- **Where things are in the old repository.** The canon is `docs/architecture/` (25 files, 1.9 MB), indexed by `requirements/README.md`. Level-2 designs are in `docs/development/`. Each module's stated purpose is under "Purpose" in `build/requirements/<module>.md`. The module registry is `build/modules.json`. Bob's product rulings by subject are in `build/rulings-product/`.
- **Canon lines are very long.** Status headers run to thousands of characters. Read with paging, and expect a document's size in bytes to say more than its line count.
- **The cloud environment** is named Civicsmith. Its setup script writes `~/.claude/settings.json` with idle compaction off and compaction at 97% of a 1M-token window. Confirm the file holds those values at the start of a session.
- **Context.** The last session ran long. Reading all the specs is about 8,100 lines; plan the session so that reading comes first, while context is fresh, and verification is done by workers whose reports are short.

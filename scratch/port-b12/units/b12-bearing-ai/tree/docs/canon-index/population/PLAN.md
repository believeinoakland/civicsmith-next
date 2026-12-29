# Populating the canon: plan for Bob's review

18 December 2026. Step 5 of Bob's sequence (harvest map §6 item 92): "plan iterative population using a folding process that allows for backing out of mistakes, starting from the low-level canon documents and working up to higher-level documents, then rules and decisions." The tree is in place (item 98). Approved by Bob as recommended, 18 December 2026 (harvest map §6 item 99).

## What goes in, and from where

| Source | What it gives the canon | Size |
|---|---|---|
| The 24 specs (`docs/specs/`) | The domain requirements and designs of every construct and dimension, verified rule by rule and brought to the most recent rulings (17 December) | about 2,900 numbered rules, 150 "How it works" sections, 480 terms; 1.4 MB |
| The UX substrate in the old repository (`docs/development/ux-substrate/`, `ux/`), which spec 12 left almost unread | Experience: the nine principles, voice, visual language, 21 audiences, 172 use cases, 27 journeys, 23 wizards, 91 screens, and the visual assets | about 6 MB of source; the 16 MB of generated output is not read |
| `HARVEST-MAP.md`, `SPLIT-DESIGN.md`, `STORAGE-ASSESSMENT.md` | Architecture and platform: tiers, packages, tables, storage, measured limits | three documents |
| `PRODUCT-BRIEF.md`, `PRINCIPLES.md`, and the old level-0 and level-1 documents (Roadmap, System Design, Design Requirements, Content Framework, Technical Architecture, Capability Ladders) | The foundation, and the reasoning the specs carry only in part | about ten documents |
| Rulings: harvest map §6, `OPEN-QUESTIONS.md`, `build/rulings-product/`, `DECISIONS.md` (DEC-1 to DEC-453), Bob's lines in `build/rulings.md` | A check that every entry stands at the most recent ruling; each ruling as a source in the record of the entries it governs | §6 items 1-98; DEC-1 to DEC-453; of `build/rulings.md`'s 5,409 lines, about 210 quote Bob alone and about 730 quote or cite him (inventory I3 §6) |

**What stays out** (organizing rules 6 and 7): process and build state, status lines, superseded wording, mechanisms of the old implementation that the harvest map replaces, and facts about one place. Superseded material goes to the record as a pointer (item 97). Facts about one place go to `docs/reference/`, outside the canon.

## How a source becomes entries

1. **One unit, one disposition.** Every unit of a source (a numbered rule, a "How it works" section, a term, a "Why it matters" paragraph, a screen, a journey) gets one of two dispositions:
   - entered, with the keys of its entries; or
   - not entered, with the reason: superseded, process, mechanism, reference, or the same as an existing key.
   The worker writes these to a map file, one per source: `population/map/<source>.tsv`. The map files are how the index and the sources are shown to map properly (item 90).
2. **Placement by the organizing rules.** A rule goes to the highest level where it holds without exception. Within a construct it goes into a subject group, and the specs' own subject headings ("Identity", "The one write path") are the natural groups. Each group has 3 to 12 entries.
3. **One statement per entry, in the product's words.** The entry's `why` comes from the spec's "Why it matters" or the rule's stated reason. Ruling ids are kept out of entries; they go to the record as sources. Where a spec uses an old implementation's word (for example "bundle") and neither the spec's Terms nor the harvest map gives the product's word, the entry keeps the spec's word and a question is posed on it.
4. **Links as the worker goes.** These are written while the worker has the context:
   - `meets` from a design to the requirements it meets;
   - `serves` and `because` up to the foundation;
   - `see` across constructs;
   - `applies_to` from a common-ground entry to where it bears, replacing the group-level overlays wherever they prove too broad (item 98).
5. **Sources in the record.** Every entry gets a `source` row for its spec and rule number. Each ruling the spec's Corrections or Standing cite for that rule gets a row too.
6. **Standing.** An entry is `settled` where the spec states it as ruled. It is `provisional` where the spec marks it as a proposal or a builder's choice. Each gap in the spec's "Settled and open", and in part 5 of `OPEN-QUESTIONS.md`, becomes an `open` entry in place.
7. **Folds sized for backing out.** One fold covers one subject group, usually 5 to 30 operations, with a reason naming the source and its rules. A mistake is backed out by its change id without touching its neighbours.

## Order: Bob's sequence, with one change for him to rule on

Bob's order is low-level documents first, then higher-level documents, then rules and decisions. I keep it, with one change: **the foundation's distilled form goes in first.** That means the mission, values, principles, the fifteen design requirements and the success measures, as `PRODUCT-BRIEF.md` and `PRINCIPLES.md` state them after the December rulings.

**Why.** Every lower entry's reasons link up to the foundation. A worker reading a spec has those reasons in hand, and can link them then and there. If the foundation comes last, a second pass must re-read all 2,900 rules just to add the links.

**What it costs.** Bob approves about seven foundation folds at the start, one per foundation group. The old high-level documents still come after the low-level ones, as Bob ordered. They fill in the foundation's reasoning, and anything the brief left out.

| Wave | Sources | Into | Workers |
|---|---|---|---|
| 0 | `PRODUCT-BRIEF.md` §§1-4, 7, 9; `PRINCIPLES.md` | Foundation: mission, values, principles, design requirements, objectives and measures, priorities (pending Bob's approval) | this session |
| 1 | Specs that home the common ground: 01 membership, 03 the record, 07 declared bias, 11 the assistant; the "every dimension" block of the 17-series | Common ground; The dimensions › Shared rules; the construct-specific remainder into its construct | 4 |
| 2 | Specs 02, 04, 05, 06, 08, 08a, 09, 10, 13, 14, 15, 16 | The work | 12 |
| 3 | Specs 17a to 17g | The dimensions | 7 |
| 4 | Spec 12 and the UX substrate | Experience (visual assets to R2 through the `asset` operation) | 5, by part: principles and standards; audiences and use cases; frames and screens; journeys and wizards; words |
| 5 | Harvest map, split design, storage assessment | Architecture (packages with `implements` links), Platform; Engineering only for the map's settled code rules | 2 |
| 6 | Old level-0 and level-1 documents | Foundation (reasoning, and anything the brief left out; folds wait for Bob), with the common ground's doctrine checked against them | 3 |
| 7 | Rulings, newest first | A recency check of every entry; rulings not cited by any spec become record sources, and contradictions go to Bob | 4, by ruling source |

Wave 1 comes before wave 2 so that the construct workers find the common ground already in place and link to it. If two workers reach for the same rule at once, the Worker's duplicate check refuses the second, which must then link to the first.

## Contradictions (Bob, item 99)

The sources, taken as a body, contradict one another, and the rulings and decisions will most of all. Every worker and verifier is told so, and works the same way:

1. **Date both sides.** `build/rulings.md` dates every K-number; DEC entries, §6 items and the specs' Corrections tables carry dates. Record who made each side: Bob; a session under his delegation; a builder.
2. **Screen by recency.** The most recently made edit is likely the correct stance (Bob, items 99 and earlier, `docs/specs/README.md`). Enter it; the earlier side goes to the record as a source of the entry, marked superseded.
3. **Raise it instead where the screen does not settle it.** Raise it when:
   - dating cannot decide, because the two sides have the same date or one side has none;
   - the later side is only a proposal or an unadopted draft;
   - a later delegated or builder's entry overrides an earlier ruling of Bob's. These are applied by recency but listed for Bob, as `OPEN-QUESTIONS.md` part 4 did;
   - the later side looks like a slip rather than a decision (for example, a summary that dropped a clause).

   Each raised case gets a question on the entry (`canon ask --kind challenge`), with both sides quoted and a recommendation. The entry stays `provisional` until Bob rules.
4. **A worker never settles a contradiction silently.** Its map file lists every contradiction it met, how the screen settled it, or that it was raised.

## Checking each step (item 90: "confirming at each step that the index and source documents map properly")

1. **By script, after every worker:**
   - every unit of the source appears in its map with a disposition;
   - every key in the map is current and has a source row pointing back to that unit;
   - no entry body holds a ruling id or an old document's name;
   - "group" appears only in identifiers;
   - group sizes and depth stay within the bounds.

   The script, `population/check.mjs`, is written in wave 0.
2. **By reading, after every worker.** A read-only verifier, given the source and the worker's map but not its reasoning, compares each unit with `canon show` of its entries. It reports meaning lost, changed or over-claimed, and misplacement. The worker folds the fixes or backs out. Verifier digests are saved under `population/verification/`.
3. **What reaches Bob:**
   - one short report per wave: counts, what was left out and why, questions;
   - true contradictions only, each with both versions quoted and a recommendation (handoff, "Working with Bob");
   - the foundation folds to approve.

## How it runs

- **Every populating worker is an architecture-role session** (`--as architect`), on Opus 5.5 at medium effort. Each fold records the worker's session and delegated authority. Verifiers only read.
- **Dynamic workflows** (§6 discussion of 18 December). Each wave from 1 to 7 is a natural workflow: one worker per source, and each worker's verifier starts as soon as that worker finishes. I recommend running each wave as a workflow, but it needs Bob's go-ahead, because it starts many agents at once. Without it, I start the same workers one wave at a time with the Agent tool. That is slower, and the result is the same.
- **Scale.** 37 workers and as many verifiers across waves 1 to 7. The final size is an estimate only, resting on the specs' 2,900 rules less merges into the common ground, plus about 500 UX entries and the groups: roughly 3,000 to 4,000 entries. Nothing turns on the figure.
- **Commits.** Map files, digests and wave reports go straight to `main` as they arrive.

## For Bob

1. **Sources:** the 24 specs as the low-level source, with the old documents behind them, and the old documents read directly only for what the specs did not absorb (the UX, the reasoning, acceptance detail). Recommended, because the specs are already verified and brought to the rulings; going back to the old documents would redo that work and bring superseded material back.
2. **Order:** your sequence, with the foundation's distilled form entered first (wave 0), so that reasons are linked as each spec is read. Recommended.
3. **Dynamic workflows** for waves 1 to 7. Recommended.
4. **Facts about one place** go to `docs/reference/` in this repository. Recommended.

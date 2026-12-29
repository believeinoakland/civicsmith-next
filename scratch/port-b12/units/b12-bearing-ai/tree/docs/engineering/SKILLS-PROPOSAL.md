# The skills: proposal for Bob

20 December 2026. This is the step after the commenting standard in Bob's sequence (harvest map §6 item 92; handoff: "the skills (architecture, building, a temporary porting skill: small, judgment only, pointing to the canon for rules)"). **Adopted** by Bob, 20 December 2026, as recommended (harvest map §6 item 199). The skills are in `.claude/skills/`.

## What a skill is here

Bob's rulings fix the frame:
- "CC's native build architecture together with a lightweight skill set", with no process layer (item 87).
- Skills "must be seen for what they are: skills, not gates", and kept very small (item 94). What must hold is held by the canon Worker and by CI on a protected `main` (`../canon-index/GATES.md`).
- The rules live in the canon. The coding, commenting and test standards are entries under Engineering (items 133, 169), so a skill points to them and never restates them (item 163's principle, applied to skills).

**So a skill here is the judgment a session needs, in its role, that no rule, contract or gate already carries.** Each skill:
- is short: a target of about 60 lines, and never more than 150;
- lives in this repository at `.claude/skills/<name>/SKILL.md`, which Claude Code loads in every session, cloud and workflow agents included;
- is loaded by its description when the work matches it.

The root `CLAUDE.md` holds the few lines every session needs, and the package `CLAUDE.md` holds what one package needs (item 167).

## Four skills

| Skill | Who uses it | What it carries | Lifetime |
|---|---|---|---|
| `architecture` | A session in the architecture role: folding the canon, raising and applying rulings, deciding placements | Working with Bob; how a change to the canon is made (one subject per fold, a note on every edit, sources); the recency screen and the challenge layout; recording a ruling in §6 and applying it | Standing. It replaces `BRIEF-POPULATE.md` and `BRIEF-WAVE7.md` as the standing brief |
| `building` | A session building or changing one package | Starting from the package's `CLAUDE.md` and contract; `canon show` on its keys; where the standards are; a requirements question goes to the canon as a question, never settled in code; taking notices; when a change is done | Standing |
| `porting` | A session porting one old module into its package | The order (bottom tier up, item 125); what each mode means in practice; reading the old code and tests, which is the one exception to writing fresh; triaging the old tests; checking that the old tests judge; recommenting (item 168) and `canon from` (item 185); what is never brought | Temporary: deleted when the port ends |
| `audit` | A session Bob starts when lapses have been seen (items 95, 96) | Reading a change and the entries it cites; the one narrow question; informing, never editing; staying quiet when nothing is wrong | Standing, and invoked only by name: never loaded on its own (`disable-model-invocation`) |

Drafts of all four are in the appendix.

**Why not more.** Other candidates were considered and left out:
- A testing skill: the test rules are canon entries (Engineering › Tests), and Turborepo decides what runs.
- A review skill: review is the verifier step of a workflow, briefed in its prompt.
- A deploy skill: one command, in `tools/canon/README.md`.

Each would restate what is already held elsewhere.

## Decisions the skills need (item 140 left them "to settle when the skills are written")

1. **Who takes a notice.** A notice tells a package it needs an update. Recommended: **one builder session per package, started for that package's open notices**, not a standing builder per package. A session started for a batch learns the package from its current files and the canon, not from memory that may be out of date.
2. **Batching.** Recommended: the builder **takes every open notice on its package at once and makes one change**. Notices are raised by the fold, contract change or flaw report that caused them, so they pile up by package with no extra step.

   There is no fixed context budget, and a batch is not split into sessions to save context (Bob, 20 December 2026). Compaction comes near the session's 1M-token window, and each extra session has real costs. The policy instead:
   - bring information in when an identified need calls for it;
   - never bring in a section with no identified need;
   - use a worker where that keeps a wide search or a read-only check out of the builder's context.
3. **Tier order.** Recommended: **a notice on a lower tier is taken before the notices it causes above it.** The lower package's merged change raises its users' notices anyway, so taking the higher ones first would mean doing them twice.
4. **A flaw report** (item 125: a failing test, an unexpected walk result, a user's trouble report). Recommended: whoever finds the flaw raises it as a notice on the owning package, with its evidence. Notices are not built yet: `canon notices` and raising a notice are tool work, **due before the port** (item 200).
5. **What a builder reads.** These figures are measured on the canon, in tokens, at about four characters each.

   **At the start** (about 100,000-130,000 tokens), so the builder knows its task and the values it must keep:
   - the root `CLAUDE.md` and the `building` skill (about 1,200);
   - the Engineering standards (about 3,900);
   - the Foundation and the Common ground (about 83,000). With a 1M window, the material of value is worth bringing in, rather than risking judgment without it;
   - the package's own `CLAUDE.md` and its contract;
   - every entry the package implements, in full (median about 2,700; largest about 22,000);
   - its open notices.

   **For each notice** (typically 1,000-10,000 tokens), the builder reads only the code and tests the notice touches. It finds them through the indexes: citations (`canon cites`) for a requirement, uses for a contract item. It reads whole files only where the change needs them.
6. **A notice carries its own diff,** where that serves better than the alternative:
   - **Before and after.** The notice shows each entry or contract item as it was when the package last took it, and as it is now. That spans every change since, not only the last one, so it reflects the whole of the work.
   - **Where it lands.** The notice lists the citing code and test sites.
   - **The alternative.** The builder would read `canon history` and work out the net change itself. That costs more calls and more tokens, and it risks misreading a run of folds.
   - **Cost.** The diff is computed when the notice is read (`canon notices`), from the record. Nothing is stored twice, so it cannot go stale.
   - **When not to use it.** Where the diff would be larger than reading the entry whole, as with a new requirement, the notice gives the entry instead.

## Porting: how the skill is used (a recommendation, not a skill rule)

The port runs the way population ran: **a workflow per tier, with each module ported, then verified blind, then fixed**, every agent on Opus at medium effort. The old tests are the oracle. First the verifier checks that the triaged tests pass on the old code, so that they actually judge. Then it reads the port against its contract and the canon entries the package implements.

There is no pilot (item 90). The first tier's results are read before the second tier starts, and that is where the skill is corrected if a mistake repeats.

**Each tier is stable before the next** (Bob, item 200): the next tier starts only when no notice is open at or below the current tier and their tests pass. **The old code is a reference for how, in every mode** (Bob, item 201): the canon decides what. Both skills say so.

## For Bob

1. **The four skills, and their place** in `.claude/skills/`. Recommended.
2. **The notice decisions 1-6 above** (2, 5 and 6 revised after Bob's comments of 20 December 2026). Recommended as written.
3. **Porting by workflow per tier: port, verify blind, fix.** Recommended.
4. **When the drafts become files.** Recommended: once you rule, they go in by pull request. They change what every session loads, so I will put the merged text in front of you first, as `CLAUDE.md` changes are. Skills are not in the list of files only you merge.

---

## Appendix: drafts

### `architecture`

```markdown
---
name: architecture
description: Working on the Civicsmith canon in the architecture role: folding changes, raising and applying Bob's rulings, settling contradictions, deciding where something belongs. Use whenever a session changes the canon or records a ruling.
---
# Architecture: changing the canon

The canon is the requirements database; `canon` is its command (root CLAUDE.md). Its own rules are under Foundation › How this canon is organized: read them with `canon show` before a first fold.

## Working with Bob
- Bob is an experienced architect. Be direct, give your view, push back where you disagree.
- Read the principles and the rulings on a subject before proposing (`canon why`, harvest map §6).
- Only Bob's own words are his. Record a ruling in harvest map §6, under the next number, in his words or as "As recommended" with the recommendation quoted. Never record your summary as his.
- Never put a raw change in front of him. Say what changes, why, and what approving or rejecting means.
- Say what was checked and what was only produced.

## A change to the canon
- One subject per fold, 5 to 40 ops, with a reason naming its source.
- Every edit, move, retire, unlink, prop and unsource carries a `note` saying why that entry changes.
- Every entry has a `source` row for where it came from. A ruling that governs it gets its own row. A losing side keeps its row, with the locator ending "(superseded)".
- One statement per entry, in the product's words. No ruling ids, dates or names in a title, body or why. A `why` only where the source states one.
- A change to the Foundation waits for Bob in the viewer. Bring it to him with what it changes and why.
- After a fold, re-run the population maps that name the keys you changed (`docs/canon-index/population/check.mjs`).

## Contradictions
- The most recently made entry governs. Date both sides, and record who made each: Bob, a delegated session, or a builder.
- Raise it to Bob as a challenge when the dates cannot decide, when the later side is only a proposal, when a delegated entry overrides Bob, or when the later side looks like a slip. Make the entry provisional meanwhile.
- A challenge: one sentence on what is in question; both sides quoted and dated; what each choice means; a recommendation (layout in `docs/canon-index/population/BRIEF-POPULATE.md`).
- Never settle a contradiction silently.

## Applying an answer
Record it in §6, fold it with notes, run `canon applied <question> <change>`, and re-run the maps.
```

### `building`

```markdown
---
name: building
description: Building or changing one Civicsmith package: writing code to its contract, taking its update notices, citing the canon. Use whenever a session edits a package's code, contract or tests.
---
# Building a package

## Start
- Read the Foundation and the Common ground: the values and the rules every part of Civicsmith keeps.
- Read the package's `CLAUDE.md`, its contract (`contract.ts`, the interface), and in full every canon entry it implements (`canon show`). Those entries are the requirements.
- The standards are canon entries: `canon ls` Engineering (the coding standard, the commenting and citation standard, tests). Follow them; they are not repeated here.
- Then read the open notices. Bring in more when an identified need calls for it, and never a section with no identified need. Use a worker for a wide search or a read-only check.

## While building
- A requirement that is unclear, missing or contradicted is a question on its entry (`canon ask <key> file --kind question`), raised and left open. Never settle it in code. If work can go on around it, go on.
- Use another package only through an item of its contract.
- When unsure how to do something, look at how the old code (`neobobkrause/civicsmith-copy`, read-only) and its tests did it: they hold lessons in design and UX. The canon decides what. A product choice the old code makes and the canon does not is a question on the entry, and anything borrowed is checked against the entries it touches.
- Cite the key where a change to that entry would require a change to this code, in the one form, with its title.

## Notices
- `canon notices <package>` lists what the package must update, each with its before and after and the sites that cite it. Read those sites; take all the notices in one change.
- A changed contract item raises notices for its users when merged. Do not edit their packages.
- During the port, a tier's notices, and those of every tier below it, are all taken before the next tier starts.

## Done
A change is done when it builds, its affected tests pass, and what it touched follows the standard. Open a pull request, and merge it once `ci` passes, as the root CLAUDE.md allows.
```

### `porting`

```markdown
---
name: porting
description: Porting one module of the old Civicsmith (neobobkrause/civicsmith-copy, read-only) into its package in this repository. Temporary: removed when the port ends. Use whenever a session brings old code or tests across.
---
# Porting a module

Use with the `building` skill. This adds only what porting needs.

## Where it goes
The harvest map §4 row gives the module's target package, its mode and its wave. The port runs bottom tier up. A module whose package's contract is not written waits for it.

A tier starts only when no notice is open on a package below it and their tests pass. A module that needs a change in a lower tier (a missing or flawed contract item) raises a notice on that package and waits for it; the rest of the tier goes on.

## Reading the old code
- Read the old module and its tests. Porting is the one place where reading earlier code is the method.
- The old canon is obsolete. The requirements are the canon entries the package implements. Where the old code does something the canon says otherwise, the canon wins.
- The old code and its tests hold lessons in design and UX: edge cases, failures, how a screen behaves. When unsure how to proceed, in any mode, look at how they did it. The canon decides what. A product choice the old code makes and the canon does not is a question on the entry, recommending the old behaviour where it looks right. Check anything borrowed against the entries it touches: the old code also holds decisions that were later reversed.
- `canon from <old id>` finds the entries recorded as coming from an old requirement or ruling.

## By mode
- **LIFT:** move it nearly as is, behind the contract.
- **RESHAPE:** keep the behaviour and most of the code. Redraw the boundary: narrow contract, no foreign SQL, register instead of being enumerated.
- **REDESIGN:** write the contract fresh. Use the old code as reference.
- **REBUILD:** build fresh from the canon. Run the old tests as an oracle where they apply.

## The old tests
- Triage each one: keep it if it proves behaviour seen through the contract; drop it if it tests internals that do not port or old process.
- Before relying on them, show that the kept tests pass on the old code.
- Never weaken an assertion to make a port pass.

## Never brought
Old comments (recomment to the standard), old ids in code, process history, the word-list import, foreign SQL, `TODO`s.
```

### `audit`

```markdown
---
name: audit
description: Bob's optional conformance audit (harvest map §6 items 95-96). Run only when Bob asks for it.
disable-model-invocation: true
---
# Audit: informs, never edits

Bob starts it on a scope: a package, a wave, or a range of changes.

For each change in scope:
1. Read the change, and `canon show` every key it cites, with overlays and reasons.
2. Ask one question: does the code do what the cited entries say, and does it decide anything the canon does not?
3. For a lapse: write a short note to the change's builder, with the file, the line and the key. Where the lapse is a gap or a question for the canon, raise a question on the entry.

Never edit code or canon. Never block a merge. Say nothing about a change with no lapse. End with one line: the changes read and the lapses found.
```

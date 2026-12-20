# The skills: proposal for Bob

20 December 2026. This is the step after the commenting standard in Bob's sequence (harvest map §6 item 92; handoff: "the skills (architecture, building, a temporary porting skill: small, judgment only, pointing to the canon for rules)"). It is a proposal. Nothing here is adopted until Bob rules.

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

1. **Who takes a notice.** A notice tells a package it needs an update. Recommended: **one builder session per package, started for that package's open notices**, not a standing builder per package. Standing sessions idle and lose context. A session started per batch reads the package fresh.
2. **Batching.** Recommended: the builder **takes every open notice on its package at once and makes one change**. Notices are raised by the fold, contract change or flaw report that caused them, so they pile up by package with no extra step.
3. **Tier order.** Recommended: **a notice on a lower tier is taken before the notices it causes above it.** The lower package's merged change raises its users' notices anyway, so taking the higher ones first would mean doing them twice.
4. **A flaw report** (item 125: a failing test, an unexpected walk result, a user's trouble report). Recommended: whoever finds the flaw raises it as a notice on the owning package, with its evidence. Notices are not built yet: `canon notices` and raising a notice are tool work, due before the work after the port, not before porting.

## Porting: how the skill is used (a recommendation, not a skill rule)

The port runs the way population ran: **a workflow per tier, with each module ported, then verified blind, then fixed**, every agent on Opus at medium effort. The old tests are the oracle. First the verifier checks that the triaged tests pass on the old code, so that they actually judge. Then it reads the port against its contract and the canon entries the package implements.

There is no pilot (item 90). The first tier's results are read before the second tier starts, and that is where the skill is corrected if a mistake repeats.

## For Bob

1. **The four skills, and their place** in `.claude/skills/`. Recommended.
2. **The notice decisions 1-4 above.** Recommended as written.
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
- Read the package's `CLAUDE.md`: its contract and the canon keys it implements, with titles.
- `canon show` those keys, with their overlays and reasons. They are the requirements. The contract (`contract.ts`) is the interface.
- The standards are canon entries: `canon ls` Engineering (the coding standard, the commenting and citation standard, tests). Follow them; they are not repeated here.

## While building
- A requirement that is unclear, missing or contradicted is a question on its entry (`canon ask <key> file --kind question`), raised and left open. Never settle it in code. If work can go on around it, go on.
- Use another package only through an item of its contract.
- Cite the key where a change to that entry would require a change to this code, in the one form, with its title.

## Notices (after the port)
- `canon notices <package>` lists what the package must update. Take them all in one change.
- A changed contract item raises notices for its users when merged. Do not edit their packages.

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

## Reading the old code
- Read the old module and its tests. Porting is the one place where reading earlier code is the method.
- The old canon is obsolete. The requirements are the canon entries the package implements. Where the old code does something the canon says otherwise, the canon wins. Where it does something the canon does not say, raise a question.
- `canon from <old id>` finds the entries recorded as coming from an old requirement or ruling.

## By mode
- **LIFT:** move it nearly as is, behind the contract.
- **RESHAPE:** keep the behaviour and most of the code. Redraw the boundary: narrow contract, no foreign SQL, register instead of being enumerated.
- **REDESIGN:** write the contract fresh. Use the old code as reference only.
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

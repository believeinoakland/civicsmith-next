# Claude Code's weaknesses at Civicsmith's scale, under Superpowers: synthesis

> Superseded where they differ by `PROCESS.md` (18 December 2026), which recommends not adopting Superpowers.

17 December 2026. Drawn from the six research reports in `research/` (R1-R6), which checked the 110 weaknesses in `WEAKNESSES.md` against the skills of Superpowers as of commit `522986d` (11 December 2026). The key Superpowers claims below were re-read in the skill files before being written here. Estimates are marked as such; nothing was measured.

## The bottom line

Superpowers counters the weaknesses of *one session doing one piece of work*: patching symptoms, guessing causes, claiming done without evidence, stopping mid-plan, fixing findings one at a time. It does nothing for the weaknesses of *many sessions over a long harvest*: coordination, continuity across containers, documents that grow, your word kept distinct from a session's. And in three places it works directly against what you learned:

1. **Its testing skill forbids porting.** "Write code before the test? Delete it. Start over. … Don't keep it as 'reference' … Don't look at it" (`test-driven-development/SKILL.md` 37-45). Porting is bringing old code and reading it.
2. **It re-runs tests that passed.** Not in the red-green cycle itself, but through its rules to verify before claiming done, to run the whole project's suite, and to verify again at the end of a branch. Without a record of a pass, one unchanged tree can be tested five or six times (R1; the count is an estimate).
3. **It stops for you between plans,** by rule: design approval, plan review, how to run it, worktree consent, the merge menu. With one plan per module and you often away, that is several hundred idle waits over the harvest (R4; an estimate).

All three are fixable cheaply, because Superpowers itself says "User instructions (CLAUDE.md, AGENTS.md …) take precedence over skills" (`using-superpowers/SKILL.md` 65). Most of what follows is a short `CLAUDE.md` and the porting skill, which is already planned.

Two smaller frictions: Superpowers labels the agent's own decisions "Ruling:" (`subagent-driven-development/SKILL.md` 19-23), the word this project keeps for yours; and those rulings are reported only in the session's final message before the plan's workspace is deleted (`references/final-review.md` 44-55), so in a cloud container they are lost unless committed.

## What to do, cheapest first

Each item names the weaknesses it pays for. Nothing here adds a gate, test pass, review or question without a named failure behind it.

1. **A `CLAUDE.md` for `civicsmith-next`** (it has none; all six reports converge here). About thirty lines:
   - Your standing rules and the "Working with Bob" lessons, moved from `HANDOFF.md`, which then holds only work in flight.
   - **Standing answers to Superpowers' seams:** plans are shown, not awaited; worktree and branch policy fixed; finishing a package means a pull request merged by the coordinator; you are asked only where a port departs from the map, the specs or §6, and then with options and a recommendation, bottom line first, in plain words.
   - **Words:** "ruling" and §6 are yours alone; a session's own calls are "Call:", and every call is copied into the pull request or a committed log before the plan's workspace is deleted.
   - **Claims:** say what is proven and what is inferred, in documents as in code; quote you only from §6 or another record of your words.
   - **Caution:** no step, gate or measurement without a named failure (§6 items 28 and the list's first lesson).
   Pays for: stopping with nothing calling for it, formal decisions for routine choices, fabricating your words, a session's word taken as yours, claiming more than was checked, caution growing the process.

2. **The porting skill,** written with these overrides:
   - Your standing exception to the delete rule for ports, stated once.
   - Red redefined: one run per package against the new contract with every function stubbed to throw "not implemented"; that planned failure does not start a debugging round.
   - Done defined: every old test file accounted for in a manifest a script checks; tests kept only where they prove a spec rule; the spec wins over an old test.
   - The read for one module named exactly: contract, spec rules, old requirements, old tests, old source, in that order.
   - The design already approved: the map, the specs and §6 stand in for Superpowers' brainstorming on a mapped module.
   - A size budget you set, with new traps folded in rather than appended.
   Pays for: testing more than needed, catching problems in advance, scanning instead of reading, acting ahead of your agreement, documents that only grow.

3. **A pass record keyed to the package's contents.** A recorded green run on unchanged code is the evidence; no re-run. About a day's work. Pays for every re-run entry in the testing section, and makes your rule mechanical ("Rules aren't followed. Gates must be.").

4. **Review by the strength of the oracle, not by default** (R6). Copied-over (LIFT) packages: none, the old tests are the bar. RESHAPE: one final review at the package boundary. REDESIGN, REBUILD and the kernel: Superpowers' full subagent review. Contract files: reviewed by the coordinator. Process4's ban on one session reviewing another's work stays. R6 estimates the full review at 1.3-1.6 times an unreviewed run, against a measured median of 10.6M cache-read tokens per one-module job in the old metrics; limiting it to the tier that needs it cuts the extra cost to about a quarter. Check the ratio on the first package that runs it.

5. **Contracts as the coordination mechanism, checked by CI** (R6). Dependents computed from declared dependencies; only a contract change that fails a dependent's checks tells anyone; a pull request that touches another package's folder fails. This replaces Process4's notices with structure. It does not catch a behaviour change behind an unchanged signature, so the kernel contracts are frozen after the walking skeleton. Cost: a dependency-aware test runner and a path check, written once.

6. **Fold this repository's own documents before porting starts** (R2). The specs' Corrections tables (19% of 1.34 MB) move to the verification record; the map's revision preamble goes, since `MAP-CHANGES.md` logs it; the handoff keeps only work in flight. Then a package session reads `CLAUDE.md`, its contract and its spec, nothing else. One worker pass.

7. **Continuity across containers.** Push after each task; keep a short committed log per wave (decisions, deferred findings, what failed and why), so faults that recur show across modules. Superpowers lets the repository commit the workspace's `.gitignore` to keep its ledger in git (R3); the committed log is the simpler of the two.

## What needs you

1. **The delete-rule exception for ports.** *Recommendation:* grant it once, in the porting skill: a port reads the old code and tests and brings them; the rule against looking at pre-written code does not apply to the old repository.
2. **The standing answers in `CLAUDE.md`** (item 1 above). *Recommendation:* approve the list as written; I draft the file for you to see before it is committed, since it governs every session.
3. **Review tiers** (item 4). *Recommendation:* as above.
4. **Folding the documents before porting** (item 6). *Recommendation:* yes, before the porting skill is written, so it is written against the folded set.
5. **How code reaches `main`.** The handoff says push straight to `main` while the repository holds only documents. Once code exists, R6 recommends one coordinator merging green pull requests from package branches. *Recommendation:* adopt that from the first package; keep direct pushes for documents.

Not raised as questions, because they are mine to settle when the work reaches them: the pass record's format, the manifest's format, the wave log's shape, the branch naming.

## Then

Add Superpowers, write the porting skill against the folded documents, confirm both load in a cloud session, then the kernel contracts and the walking skeleton, as the handoff orders.

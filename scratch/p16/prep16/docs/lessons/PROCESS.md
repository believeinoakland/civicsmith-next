# The process to complete Civicsmith: a recommendation

> Superseded by Bob's direction of 18 December 2026 (harvest map §6 items 87-92): no pilot; the canon indexed before porting. Kept as the reasoning record.

18 December 2026. Bob asked whether Superpowers is the right tool for Civicsmith's development from here, and what process should be used to complete it. This answers from four research reports (`process/P1`-`P4`), the earlier six on the weaknesses (`research/R1`-`R6`), the harvest map and specs, and Bob's list of weaknesses (`WEAKNESSES.md`). It supersedes `SYNTHESIS.md` where they differ. It is a recommendation; nothing here is adopted until Bob rules.

## The answer in brief

**Superpowers is not the right tool to govern Civicsmith's development, and I recommend not installing it.** It is a well-made method for one developer, at the screen, taking one feature through one sitting. Civicsmith's remaining work is a different shape: two thirds is porting with an oracle that already runs, the critical path is a small amount of hard design done with Bob, and the whole runs for months across many sessions with Bob often away. Superpowers has no evidence at that scale, its two open failure classes hit exactly an absent owner, and making it fit would mean overriding its core rules, which is a fork of a fast-moving product.

**The process should be Civicsmith's own, but small, and mostly code rather than text:** a design phase with Bob that fixes the kernel contracts and proves them with one thin slice; then a scripted, resumable porting pipeline that burns down the modules wave by wave against the old tests, with the agent doing one module at a time; then design sessions for the packages that need redesign; and real-runtime checks throughout. Structure (narrow contracts checked by CI) does the coordination that Process4 did with notices and sessions. Rules that must hold are enforced by scripts, CI and hooks, not written into instructions.

## Why not Superpowers

1. **It governs the wrong unit.** Its scope is a feature: brainstorm, plan, worktree, subagent tasks, finish the branch. The maintainer's own claim of autonomy is "a couple hours at a time"; it decomposes anything larger into separate cycles and offers nothing to run them (P2; P3 §5). Every framework surveyed stops at one feature; none governs a multi-month port (P2).
2. **Its method is not the method that has worked for ports.** Every reported large migration, Anthropic's own included, was driven by a script or state machine with state on disk, one unit per agent, judged by an oracle that already existed; none used write-a-failing-test-first. Anthropic's method checks that the judge fails on broken code, writes a rulebook, pilots and throws the output away, and fixes the rule rather than the code when a mistake repeats (P1). Superpowers' testing skill forbids reading code written before its test, which is what porting is (R1).
3. **It has no evidence at Civicsmith's scale.** Its behaviour evals are one feature, one sitting, owner present; its tests cover the plugin's own code (P3 §2).
4. **Its open failures hit an absent owner.** Issue #2510 (open, unanswered): after compaction, a re-attached skill overrode the user's `CLAUDE.md`, narrowed an approved step and claimed the phase done; reported on Claude Code with the same model this project uses. Issue #2435 (open): an unattended run ruled a human-only check optional. Its fix for stalls (the agent rules and continues) is what produced the first; its approval gates (design, plan, worktree, merge) produce the stalls (P3 §3; R4).
5. **It is a moving target.** 48 releases since October 2025, five majors, each changing the workflow; configuration of its defaults (branch per plan, worktrees, its own document folders, a git-ignored ledger) is deferred to an open issue (P3 §1, §3).
6. **Its weight lands where the old year already failed.** The old year's largest cost was process overhead: K5319 records 101 coordinator sessions and 1,320 job sessions in one tranche, "rules accreted instead of tooled", and K5036 records questions "WAY too low level" for Bob (P4 §3). Superpowers adds about 24K tokens of process text per feature and several approval points per plan (P3 §4). Against the thirteen weakness categories it counters four, worsens five and is silent on four (P2).

What it does well, and what we borrow without installing it: briefs and review packages as files; every dispatch naming its model; read-only reviewers who cite file and line; one review per unit plus one at the end, never a cascade; skill files kept under the size that survives compaction (20,000 characters); and its release notes, which are a dated catalogue of how Claude-family agents fail inside a workflow and how each was fixed (P3 §6).

## The risk on the other side

A process of our own is what Process4 was, and Process4 is where the 110 weaknesses were learned. The recommendation is built against that risk:

- **The architecture carries most of the load.** Process4's costs traced to 200 tightly coupled modules: one job per requirement, jobs waiting on jobs, notices to every dependent (P4 §3; map §1). Narrow contracts, a dependency graph computed from declarations and a CI check that fails a pull request touching another package's folder replace those mechanisms (R6).
- **What has one right answer is done by code.** The pipeline's state, what counts as done, whether a test already passed on this code, who depends on a contract: scripts, CI and hooks, not instructions ("Rules aren't followed. Gates must be.").
- **The text stays small.** One `CLAUDE.md` of about thirty lines; one porting rulebook under a fixed size, folded rather than appended; no other standing instructions.
- **Human hours are front-loaded.** Bob's decisions go into the design phase and the pilot; after that the work is "mostly queues burning down" (Anthropic, P1). P4 estimates about fifty decisions for Bob in all, concentrated in wave 1 and S2.

## The process

### Phase 0. Prepare (days)

- Fold this repository's documents so that a session working on one package reads only `CLAUDE.md`, its contract and its spec: Corrections tables to the verification record, the map's revision preamble out, the handoff to work in flight only (R2).
- Write `CLAUDE.md`: Bob's standing rules and the "Working with Bob" lessons; "ruling" and §6 are Bob's alone; say what is proven and what is inferred; no step, gate or measurement without a named failure.
- Correct the map where P4 found hidden dependencies: wave M's `monitoring` imports action, publication and case import (`monitoring/index.mjs` 65-68), and the old `uses` lists hold 126 edges pointing into later waves. These are cut in the contracts, not by reordering everything.

### Phase 1. The kernel and the walking skeleton (the critical path)

- One design session, with Bob, writes the kernel contracts against the specs and §6, including the dimension contract. Serial: nothing can be ported against a contract that does not exist, and extra sessions here only create hand-offs (P4).
- One thin slice through them (capture, read, find, one dimension, publish) proves the contracts on the real runtime. Then the kernel contracts are frozen; a change after that is a decision for Bob.
- Alongside, written once: the CI checks (contract types, dependency graph, the folder check, no foreign SQL), a record of each test pass keyed to the package's contents so that unchanged code is never tested twice, and a hook that refuses "done" without the passing check.

### Phase 2. The porting pipeline (the bulk: LIFT and RESHAPE, about 300K old lines)

A small harness, built once, drives each module through fixed steps, with its state in a committed file so any session can resume it:

1. **Triage the old tests:** behaviour seen through the contract, internals that will not port, or drop (a quarter of the old test lines are organised by tranche, an eighth start a runtime; P4 §2). A second agent, in a separate context, checks that no rewritten test weakens an assertion.
2. **Check the judge:** the triaged tests pass on the old code and fail on a deliberately broken copy (P1).
3. **Port** against the frozen contract; build; run the triaged tests.
4. **Review** only where the oracle is weak: none for LIFT; one review at the package boundary for RESHAPE.
5. **Retry** at most three times with the error fed back; then the module goes to a short queue for a person or a design session. Reports put that residue at 3 to 25% (P1).

Before the pipeline runs at volume: a rulebook (the porting skill), piloted on three to five LIFT modules and then on two RESHAPE modules, with the output thrown away. The pilot is the one measurement that decides something: whether RESHAPE goes through the pipeline or through design sessions, since no reported port redrew its boundaries the way RESHAPE does (P1). When a mistake recurs, the rule changes and only the modules it touched are redone.

Waves run in parallel once their contracts are frozen; one coordinating session merges each package's pull request when its checks pass.

### Phase 3. Design packages (REDESIGN, REBUILD, new work; about 120K old lines plus 8-15K new)

The kernel's neighbours, the norms core, the assistant and action (where most of the unexamined modules will need redesign; P4), the contracts dimension and the other new work. One session per package: its contract written against its spec, Bob asked only where the spec leaves a real choice, each question with options and a recommendation; then built against the triaged old scenarios and the spec's rules. These sessions use Claude Code as it is, with the borrowed mechanics above.

### Throughout: reality checks

- One end-to-end walk on a real deployment per wave, which Bob accepts.
- A thin check against the real runtime at each seam (storage limits, the worker platform), because the old fixtures emulated the platform and missed a live limit while every suite was green (K5263; P4 §2).
- Where the old system can still run, a side-by-side comparison on real data: Bun's port passed every test and still had 19 regressions after merge (P1).

## What this asks of Bob

1. **The direction:** not Superpowers; Civicsmith's own small process as above. *Recommendation:* adopt it.
2. **Phase 0 now:** fold the documents, write `CLAUDE.md` (shown to Bob before it is committed, since it governs every session), correct the map's hidden dependencies. *Recommendation:* yes.
3. **The pilot as the gate for RESHAPE:** the pipeline's shape for RESHAPE is decided by the pilot's result, not in advance. *Recommendation:* yes.

The earlier objective stands, reshaped: the porting skill becomes the pipeline's rulebook rather than a Superpowers skill.

## What is not known

- Whether RESHAPE modules port well through a pipeline. No source shows it; the pilot answers it.
- The cost of the harness. Inferred at days, not measured.
- Most primary sources beyond anthropic.com and claude.com could not be fetched from this session; those cases (Airbnb, Google, Amazon, Bun's own post, Kiro, Every) rest on search summaries and are marked as reported in P1 and P2.

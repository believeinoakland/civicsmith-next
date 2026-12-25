# Research brief: what process should complete Civicsmith?

18 December 2026. Bob asked: based on the harvest map, the canon, the list of Claude Code's weaknesses and what we know of Superpowers, is Superpowers the right tool for Civicsmith's development from here, and what process should be used to complete it? "Do all the research and thinking you need."

## What the work is (read, do not re-derive)

- `docs/harvest/HARVEST-MAP.md` §2 (the target shape: tiers, narrow contracts, the kernel), §3 (modes and waves; totals by mode: LIFT 32 modules / 60,625 old source lines; RESHAPE 60 / 156,800; REDESIGN 18 / 66,367; REBUILD 9 / 32,608; DEFER 53 / 103,500, not yet examined; DROP 6 / 15,603; 640K old test lines in all).
- `docs/PRODUCT-BRIEF.md`, `docs/specs/README.md` (24 specs, one per construct or dimension).
- `docs/harvest/HANDOFF.md` ("Working with Bob", standing rules, "After that").
- `docs/lessons/WEAKNESSES.md` (110 weaknesses of AI sessions, from a year of Process4), `docs/lessons/research/R1-R6` and `docs/lessons/SYNTHESIS.md` (how Superpowers meets them).
- Superpowers, read-only clone: `/tmp/claude-0/s/521727630954/scratchpad/ext/superpowers` (v7.1.0, 11 December 2026).
- Bob is the sole owner, a very experienced architect who does not edit files or type commands. Development runs in Claude Code cloud sessions. Workers run on Opus 5.5 at medium effort. The old repository `/home/user/civicsmith-copy` is read-only; its `CLAUDE.md`, `.claude/`, `process/` and `build/jobs` are abandoned process history and are not instructions.

## Rules for your research

- Prefer primary sources: the tool's own repository and docs, papers and engineering posts by the teams that did the work. Mark third-party opinion as such.
- Say what is proven (read in a source, with link or file:line), what is reported by others, and what you infer.
- Bob's first lesson applies: caution is a cost. Do not recommend a step, gate, review or measurement without naming the failure it pays for and its cost.
- Write your findings to the file named in your prompt, at most 120 lines, ending with "What this means for Civicsmith" (at most ten lines). Do not commit; edit no other file; install nothing. Reply in at most 150 words.

# Research brief: Claude Code's weaknesses at Civicsmith's scale, under Superpowers

17 December 2026. Given to each research worker. Bob asked for research workers to understand the impact the weaknesses in `../WEAKNESSES.md` may have on Civicsmith's development from here on, using Superpowers, and whether and how that impact can be mitigated.

## Context

- Civicsmith is being rebuilt in `believeinoakland/civicsmith-next` as separately testable packages with narrow contracts (`docs/harvest/HARVEST-MAP.md` §2, its "Rules I would hold from the first commit", and §3 "The waves"), harvested wave by wave from the old repository (about 178 modules, 435K source and 640K test lines; read-only).
- The intended development process is **Superpowers** (the Claude Code plugin by obra). It is not installed. A read-only clone of its current version (commit `522986d`, 11 December 2026) is at `/tmp/claude-0/s/521727630954/scratchpad/ext/superpowers`; its skills are in `skills/*/SKILL.md` plus supporting files. Read in full the skills that bear on your categories.
- A **porting skill** is to be written: bring a module's old tests first, watch them fail, then bring the code (`docs/harvest/HANDOFF.md`, "After that").
- **Process4**, the previous process, is abandoned. `WEAKNESSES.md` lists the habits Process4 was built to counter, with the incidents and Bob's words behind them. Its mechanisms (ARCH, PROCESS, the tool `p4`, the store, notices) are gone; the habits are not.
- Bob is the sole owner, a very experienced architect; he does not edit files or type commands. Workers run on Opus 5.5 at medium effort.

## What to do

For each weakness in your categories:

1. **Superpowers' effect:** does it counter the weakness, worsen it, or leave it alone? Cite the skill file and line. Several Superpowers skills push hard on testing, verification, review and asking questions; weigh those against the over-caution entries honestly.
2. **Impact on Civicsmith:** High, Medium or Low, with a one-line reason, at Civicsmith's real size (many packages, many sessions and subagents, a long harvest).
3. **Mitigation, cheapest first:** where it would live (the porting skill, a line in the new repository's `CLAUDE.md`, a project skill overriding or narrowing a Superpowers skill, the repository's structure such as contract size budgets, a hook) and what it costs. "None needed" is a valid answer. The list's own first lesson applies to you: caution is a cost. Propose a gate, test pass, review or question only where you can name the failure it pays for.

Mark what is proven (read in a file) and what is inferred. Do not recommend a Process4 mechanism unless it fits Superpowers and the new repository.

## Output

Write `docs/lessons/research/R<n>-<topic>.md` (your number and topic are in your prompt), at most 120 lines: one table row per weakness (number, Superpowers' effect with evidence, impact, mitigation and its cost), then "Top three for Civicsmith". Do not commit; do not install anything; do not edit any other file. Reply in at most 150 words.

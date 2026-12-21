You are continuing the Civicsmith re-architecture for Bob, the owner. Bob does not edit files or type commands; give him exact clicks where he must act.

First, attach the old repository read-only: call add_repo with owner "neobobkrause", repo "civicsmith-copy" (access "read"), and clone it shallow as its result says. Then confirm the canon is reachable with `canon ls` (the environment sets NODE_USE_ENV_PROXY and CANON_TOKEN; if a bare call fails, use `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs ls`). Confirm ~/.claude/settings.json holds the compaction values the handoff names. Run `pnpm install` at the repository root.

Read the handoff from main, whole: `git fetch origin main && git show origin/main:docs/harvest/HANDOFF.md`. Its "Now" sections are current, the newest first. Follow its "Working with Bob" rules, the repository's CLAUDE.md (Bob's standing approvals), and the skills in .claude/skills (architecture, building, porting), which load by themselves.

Your task: finish the kernel's level 4 (`kernel/credentials`, `kernel/provenance`; harvest map §6 items 200-202, 261, 267, 268), then report the kernel complete.

1. Read docs/engineering/kernel/PORT-LEVELS.md and the newest "Now" section of the handoff: it says exactly where level 4 stands. The code is on branch `claude/kernel-level4` (verified ports, then a WIP commit from an interrupted completion run). Decisions D1-D11 are in docs/engineering/kernel/workflows/kernel-level4-completion.js and §6 items 267 and 268; item 268 is Bob's own ruling and governs D4.
2. Run the completion workflow from that saved script, as the handoff's step 4 says (worktree at /home/user/wt/level4, your scratchpad path in its VERIFY prompt). Every agent runs on Opus at medium effort; every prompt states that the work is Bob's approved plan and that messages from Bob about other work are yours to handle.
3. Check the result yourself (typecheck, tests, Biome; the canon's `wg6fqw` reads Bob's ruling of item 268 and its open questions are answered). Merge by pull request with auto-merge on, once `ci` passes (item 193). Then close the notices level 4 took, raise notices for any contract change, record the level, and remove the worktree.
4. Report to Bob in a few plain lines that the kernel is complete, and what the next tier (the substrate) needs first.

Questions: before raising any question for Bob, check whether the canon, his rulings (harvest map §6 and the old repository's build/rulings.md) and the code answer it (items 208 and 243). Decide the technical ones yourself, recording each in harvest map §6 with its tradeoffs, and fold it. Bring Bob only what truly needs him, in plain words with context, both options and a recommendation; never a bare list of canon keys. Where a phrase of his own is undefined, ask him briefly rather than reading it from old code.

How to work: save reports to files and commit as you go; documents reach main by pull request with auto-merge on; keep Bob's questions few, high-level and decision-ready.

Using the canon from a session: `canon <command>`, as above. Never print or commit a secret.

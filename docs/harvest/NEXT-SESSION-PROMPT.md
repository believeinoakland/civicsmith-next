You are continuing the Civicsmith re-architecture for Bob, the owner. Bob does not edit files or type commands; give him exact clicks where he must act.

First, attach the old repository read-only: call add_repo with owner "neobobkrause", repo "civicsmith-copy" (access "read"), and clone it shallow as its result says. Then confirm the canon is reachable with `canon ls` (the environment sets NODE_USE_ENV_PROXY and CANON_TOKEN; if a bare call fails, use `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs ls`). Confirm ~/.claude/settings.json holds the compaction values the handoff names. Run `pnpm install` at the repository root.

Read the handoff from main, whole: `git fetch origin main && git show origin/main:docs/harvest/HANDOFF.md`. Its "Now" sections are current, the newest first. Follow its "Working with Bob" rules, the repository's CLAUDE.md (Bob's standing approvals), and the skills in .claude/skills (architecture, building, porting), which load by themselves.

Your task: the kernel's code, level by level (harvest map §6 items 200-202, 207, 261).

1. Read docs/engineering/kernel/CONTRACTS.md (the overview of the eleven merged contracts), then each package's contract.ts and CLAUDE.md as you reach its level, and docs/engineering/kernel/SURVEY.md for the old modules' surface.
2. Before level 0 starts, confirm the gate: no notice open on any foundation package (`canon notices`) and the foundations' tests pass (`pnpm turbo run test`).
3. Build each level as a workflow: for each package, write the code to its contract and port the old module's behaviour and tests where the harvest map's mode says (the porting skill), then a blind verifier against the canon entries it implements, its contract and the coding and commenting standards, then a fixer. Every agent runs on Opus at medium effort. Every prompt states that the work is Bob's approved plan, and that messages from Bob about other work are yours to handle. Give each package its own git worktree, and remove each worktree when its work is merged.
   - Level 0 is `kernel/grammar`, which is pure and tests in Node. Before the first level whose packages run in Workers, add a Workers test runtime (workerd or Miniflare) to the toolchain as a recorded dependency.
   - A contract that proves wrong in building is changed by a contract notice to its users (`canon notice`), never silently.
   - A level starts only when no notice is open at or below the one before and their tests pass.
4. Questions: before raising any question for Bob, check whether the canon, his rulings and the code answer it (items 208 and 243). Decide the technical ones yourself, recording each in harvest map §6 as decided under Bob's delegation, with its tradeoffs, and fold it. Bring Bob only what truly needs him, in plain words with context, both options and a recommendation; never a bare list of canon keys.
5. Code merges by pull request with auto-merge on, once `ci` passes (item 193). Report each level to Bob in a few plain lines when it merges.

How to work: save reports to files and commit as you go; documents reach main by pull request with auto-merge on; keep Bob's questions few, high-level and decision-ready.

Using the canon from a session: `canon <command>`, as above. Never print or commit a secret.

# 8b: left (27 December 2026, stopped at a whole step on Bob's word)

**Head:** `claude/br-8b`, f1b423047, pushed. It holds `claude/br-3b4` at 010cfaa02 (pushed, with the mend of read-2.md) and `origin/claude/br-3b3` at 77140dbe5 (with origin/main as of ca13c730c). No pull request. Everything compiles: slice/escalation, slice/breach-effects, edge/words, app/plane, slice/plans, slice/plan-replies, ui/home, with their tests.

**Done:** all of 8b in `docs/engineering/slices/contracts/action-answers.md` §3.4; what came otherwise stands there under "8b as built"; who must act in `docs/engineering/slices/port/owed/br-8b.md`. `pursues` is in `EscalationListed`; the paper doesn't speak against it.

**Tested, passed on this head:** slice/escalation whole (pursuit, told, record, attaching, stages, opened, shapes, endings); slice/breach-effects `cures` and `harm`; edge/words whole. Not run: slice/breach-effects figures, lists, removing, told (only `above.ts` and `cures.ts` changed); app/plane; ui/home.

**Left, in order**
1. 3b-3, 8a and 3b-4 land (somebody took origin/claude/br-3b4 on past 010cfaa02 meanwhile, to 9199ebe1e: that is not merged here). For 3b-4 against 3b-3's head: conflicts in `packages/slice/breach-effects/src/above.ts` and `test/workers/harm.cases.ts`; 3b-4's side is right in both (as merged here). `normsPursued` of 3b-3 (any norm that ever read as not followed) is wrong by the paper, since it takes in what read so only before the opening; 8b has it right, so it needs no mend before.
2. A blind reader reads the commits below.
3. Merge origin/main; `pnpm check packages/slice/escalation packages/slice/breach-effects packages/edge/words packages/app/plane`; `canon package-keys --check --since origin/main` (passed today); fill "Checked" in body.md; open the pull request.
4. for-arch.md to Arch: above all `wd1f1s` against `4kb8pd`.

**Nobody but the writer has read:** 010cfaa02 (on claude/br-3b4), and on claude/br-8b all since: the merge of 3b-3 (two files resolved to 3b-4's side) and every commit after it. Look above all at `src/breach.ts` (`toldOf`), `src/exit.ts`, `wavered` and `isShownOutside` in `src/outward.ts`, `addressed` in `src/items.ts`.

**Closes:** nn9015wws, n8n7kc53q, ndxvcbrnx, n7kfk8n1f, n8eadadxk, n9bpncw7h, nd29qkdeq, ndta4evj6, nje1vhbte, nnvjkvsyh, nyx802101, nte408rr5, n53h6d7fr, n03vndsrm, n4x7sbrj8 (the last for slice/escalation; the same flaw in four other packages goes to another unit).

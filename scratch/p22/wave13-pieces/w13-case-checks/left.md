# w13-case-checks: waits to land, for pull request 883 (written 26 December 2026, 16:21 UTC)

Finished and pushed. No pull request is open for it, and main isn't merged in yet. Nothing was run in this part.

**What holds it.** 883 (claude/sm-22-g2, `ci` green, no auto-merge) changes `tools/world/src/substrate-policies.ts`, as this branch does. No other open pull request changes a file of this branch: 886 shares none. Look again at the start.

**Once 883 is on main**
1. Merge origin/main in, once. Two conflicts are known:
   - `tools/world/src/substrate-policies.ts`. 883 registers a stand-in layer `substrate-standards` whose kind keeps every text; this branch starts the real package, which registers the same layer, so both can't stand. Keep the real one (`startStandards`, `standardsOf`) and drop the stand-in. The real kind keeps a text only where the norm's detail has `access` `reading_room` or `paywalled` (`keptInTeam`, packages/substrate/standards/src/detail.ts). So `norm(..., "standard")` in packages/slice/determinations/test/workers/support.ts, which gives `detail: null`, has to give such a detail, in the form that the validators there take. Mend 883's comment in the file and the line of docs/engineering/slices/port/owed/fl22-g2.md that says standards are stood in for. This follows from reading; it wasn't run.
   - `tools/world-stances/src/reevaluating.ts`: main (866 on) splits `reevaluatingOf` into `started`, with `importingOf` beside it; this branch changed the same starter and gives `docketSigningOf` and `importingOf` too. Keep one `importingOf`.
2. `pnpm install`, `pnpm typecheck` (there were conflicts), and `pnpm check` for app/plane, edge/words, slice/case-checks and slice/determinations.
3. `canon package-keys --check --since origin/main`; `canon merged --dry-run`; biome.
4. `canon notices --below slice/case-checks,slice/case-evidence,slice/review-copies,app/plane,edge/words`. All 47 that it named at 16:17 were read, and the description names each. Read only what is new.
5. Open the pull request with pr-body.md, beside this file, as its description. Fill in @@CHECKED@@ (what was run), @@WHEN@@ (the time of step 4) and @@FAULT@@ (the coordinator's word on n8k331wqm). Unsubscribe from its notices at once. Neither merge nor turn on auto-merge.

**Notices to close**
- The description has the list. nf6xb9f2p was closed by the discussion session by mistake; ne8n4vd3r stands in its place and is closed here instead. Page and description say so.
- n7e1g96ge, nx91ycmhc and nnzwed7d9 (open on slice/case-preparation) are given to slice/case-checks by w13-names.md, line 38, and no account of this unit names them. Each speaks of what a slot gives: which acts are public, when a determination reads undetermined, what an outcome names. By that they seem to ask nothing more of the code here, but it wasn't checked in the code. The next worker reads contract.ts at the slots against 62dj9f, e2accy and c4q48b, and adds them to the list or says why not.
- n87qzr6va: each of the three packages for its own tables (export classes; j69h1r). Nobody's account says that case-checks' tables were read for it. Read their declarations against the entry.

**For the coordinator**
- n8k331wqm, a known fault that this unit raised: a case tells its reader nothing of how deep conflicts were looked for. The mend is in slice/case-document, at its next change of format. May the branch land past it? Recommended: yes, since the branch doesn't touch that package, and no case can be published before case-preparation and case-signing land.
- `composeCase` "writes nothing", but for the secrets for `AsShown` (H2-18): the contract's comment was changed beside canon k69p2v; to confirm.
- One unit for a read that answers a feed's end, in twelve packages (the page, "Owed by others").

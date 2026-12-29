# w6-starts: done and pushed, waits to land

Held back by pull request 585 (claude/w4-norms), which changes the same files: packages/app/plane/src/compose.ts, packages/app/plane/src/own.ts, pnpm-lock.yaml. Its `ci` failed at 08:30 UTC on 25 December ("share 2"), so somebody mends it first. `origin/main` was merged in up to 583; 584 came after and touches nothing here.

## What is left

1. When 585 has merged: `git fetch origin`, merge origin/main in; keep both sides (585: norms' starts, `bindingResting`, `RESTING`; this unit: `startText`, `startInterpretation` after `startAcquisition`, the two packages in `PACKAGES` and `READINGS`). `pnpm install` for the lock file.
2. `canon package-keys --check --since origin/main` (was right on 25 December); `pnpm check packages/app/plane`; `pnpm typecheck` if there were conflicts; `pnpm exec biome check` on what a conflict touched.
3. `canon notices --below packages/intake/text,packages/intake/interpretation,packages/app/plane,packages/ui/feed`: compare with the list below, all of it read; none asks anything of this unit.
4. Open pull request, title "intake/text and intake/interpretation are started, and tests start acquisition's family by one starter", with the description below; unsubscribe from its activity. Neither merge nor auto-merge.

Look at the open pull requests by FILE. At 08:31 UTC only 585 and the held ones (396, 400, 401, 403, 405, 406, 407, 410) were open.

## Description

**What it does.** `intake/text` and `intake/interpretation` get their declaration, their readings (no table yet), their start and their handle, which is acquisition's own until the code lands; the rest is passed on as before. `app/plane` starts both after acquisition, has them in its lists, and gives `registerTextReader` and `registerRegisterFiles` the handle of text and `registerPurposeWords` that of interpretation. The new `tools/world-acquisition` holds `startAcquisitionFamily`, the one starter of the three for tests' worlds, with the lists a world spreads into its own. `tools/world` uses it: `textKeepingOf` and `interpretingOf` beside `acquiringOf`. The plan of the splits says how wave 6 goes. No promise changes. How a world takes the starter, who takes which handle and what is left to the landing: `docs/engineering/slices/port/owed/w6-starts.md`.

**How it was checked.** `pnpm check` of intake/text, intake/interpretation, app/plane, tools/world-acquisition, tools/template and ui/feed passed; after main was merged in (583), app/plane and tools/template again. (Add what is run after 585.) No test was added: the starts are proved by `names.test.ts` and the program's own start, the starter by the tests of tools/template and ui/feed, which run on tools/world. No test was run on a world of the next units.

**Contract changes, and who must act.** `intake/text` and `intake/interpretation`: new items (`TEXT_PACKAGE`, `TEXT_READINGS`, `TextStart`, `startText`; `INTERPRETATION_PACKAGE`, `INTERPRETATION_READINGS`, `InterpretationStart`, `startInterpretation`); `TextKeeping` and `Interpreting` are the types they were. Nobody must act. `canon merged --dry-run`: "The merge would raise no contract notice."

**Decisions** (text for harvest map §6). Wave 6's names are started before any code (a session, technical, under items 208 and 529). (a) Both starts take what their papers give them and `acquiring` besides, and answer acquisition's handle; they refuse nothing. (b) `work` of `InterpretationStart` is left out, since `kernel/work` binds a kind to the package whose op receives it, which is acquisition until the landing. (c) `startAcquisitionFamily` asks a world for its makers of holds and for what is true in it, by the names that hold after the landing, so that the landing changes that package alone and no world; the tradeoff is that a world is asked today for holds the first two don't use. (d) The slots (`textReader`, the index, the listener, the registers' files, the purposes' words) stay the world's, since some worlds leave one empty on purpose; so each world still writes those lines. (e) `ACQUISITION_FAMILY_FORGETTERS` stands apart from the list of declarations: a package named among capture's forgetters that never registers lets no document be expunged, so it names acquisition alone until the landing. (f) `tools/world`'s helper is `textKeepingOf`, since `textOf` is an op of acquisition. Readings, all: Bob ruled on none of them.

**Changed for a line beyond the packages named:** the `turbo.json` and the tests' `tsconfig.json` of `ui/feed` and `tools/template`, whose tests run on `tools/world`; the list of tools in `move-imports.mjs`; the pattern of `ci.yml`.

**Left open.** What the page lists under "Owes": the next units and the landing. No question for Bob. **Known faults:** none.

**Open notices it lands past** (item 533), each read:
- on the two packages, all theirs to the landing of their code, since this unit adds starts alone: intake/text nkjmwtz1a, n29rdg0dz, n3jc3t3vb, nbs09pxrx, nhr1jhs38, nm5sxraqa, nmtf0g3gw, nn21brz42, nnx6csvfh, npfnty8qa, ns1zftr11, nwjv0pbqz; intake/interpretation nf9yehsb4, n286kmfyc, n2dsxymen, n3ec45zjm, n3y8gyrc7, n7ew9xpbm, n7j5zk36k, n9xgr4svz, n9z39cw1c, na3v7dy9v, ncg7yh7c5, ncrrwb9n9, nj190f7e7, nmqdxgxfq, np3hc0qhv, npjxhbwzj, nt8deptd8, nx6bshbqg, nyk9znq5d.
- on intake/acquisition, likewise the landing's: nr3kac6vw, nnht6tt7j, n1n934d00, n3rkpvz5n, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt7g2rpeq, nzg5cefm2.
- on packages that app/plane or ui/feed only start or use, whose code this branch doesn't touch: n37hemscx, nc94tqyb9, n98w20rpg, njxj772mg, nacj7yq2f, nsebscrpg, n67v3w6ae, ne355a6s9, nnc7r9c5w, nc81j0dzq, nzc2vycb5, nc9mbjwqb, np4yqcjs2, n3f7kadte, ng9whkjat, nmdz5sztv, naj2pg6qt, nmf4hxn43, nmwjpwrxa, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4, nnzb0y2g2, n049b2t3n, neqnpx95g, n4spg3m3e, na2d546sp, njmxs004w, nacsc5zn1, npm2gc6pc, nyx6sqxfa.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn


DONE 25 December, 09:50 UTC: pull request 616 is open, main merged in up to 611. Nothing is left but ci and the merge (the workflow's).

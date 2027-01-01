# Pull request 550 is open (25 December), main merged in, nothing left but ci and the merge. If main conflicts later, merge it again as above.
# w4-norms-starts: built, checked, pushed; waits to land

Branch claude/w4-norms-starts (pushed), worktree /home/user/w4-norms-starts. All of (a) to (d) is done. No pull request is open yet.

**Waits for (25 December, 06:11 UTC):** pull request 547 (claude/w3-ai-use) to merge, by step b. It changes code of packages/app/plane (compose.ts, own.ts), packages/edge/words (test/unmet-types.ts) and packages/slice/restore (package.json, test/workers/tsconfig.json, whole.ts), which this unit changes too. Its ci had passed at 3d64687b2; a new commit, 770538979, came at 06:08, so ci runs again. claude/w4-capture-starts (546) has merged. The other open pull requests (396, 400, 401, 403, 405, 406, 407, 410) are held on purpose and hold nobody.

The second worker changed nothing and did not merge main in: main is merged once, after 547. A trial merge (`git merge-tree`) of origin/main as of 645332e4f conflicts in: ci.yml, biome.json, move-imports.mjs, ui/feed's test/workers/tsconfig.json and turbo.json, pnpm-lock.yaml, pnpm-workspace.yaml, tools/template's README.md, test/workers/tsconfig.json and turbo.json, tools/world/package.json. compose.ts, own.ts and unmet-types.ts merge by themselves against that main.
Main has also gained harvest map items 606 to 608 and the merges of 540 to 546.
Look at the open pull requests once more before merging: another of the family of organisations or of capture's users may have opened.

## What the next worker does

1. `git fetch origin main`, merge it in once. Expected conflicts, all "keep both":
   - `pnpm-workspace.yaml`, `biome.json`, `move-imports.mjs`: both `tools/world-capture` and `tools/world-norms`.
   - `.github/workflows/ci.yml`: `(workers-test|world|world-capture|world-norms|template|...`.
   - `packages/ui/feed/turbo.json`, `tools/template/turbo.json`: both inputs. Its line is `tools/world-capture/**`, ours `tools/world-norms/src/**`: leave each.
   - the tests' tsconfig.json of `tools/template` and `ui/feed`: both references; `tools/world/package.json`: both dependencies.
   - `tools/template/README.md`: two paragraphs that begin "A world that isn't made of these starters": keep both, one for capture and one for norms.
   - `packages/app/plane/src/compose.ts`, `own.ts`: different packages started; keep both.
   - `pnpm-lock.yaml`: `pnpm install`.
2. `docs/engineering/slices/splits/ORDER.md` names `tools/world-capture` as standing: true once capture's unit is in. Its line "*Capture:* ... through one starter in `tools/world`" may be reworded by that unit; keep its words.
3. `pnpm check` for the packages both sides changed: `packages/app/plane tools/template packages/ui/feed` (and `packages/slice/restore`, `packages/edge/words` if main changed them); `pnpm typecheck` if there were conflicts; biome on the changed folders.
4. `canon package-keys --check --since origin/main`, `canon merged --dry-run`, `canon notices --below substrate/norm-binding,app/plane,slice/restore,substrate/policies,edge/words,ui/feed`.
5. Open the pull request with the description below, unsubscribe from it, and stop.

## Checked on 25 December, before the merge

`pnpm check packages/substrate/norm-binding packages/substrate/policies packages/app/plane packages/slice/restore packages/edge/words packages/ui/feed tools/template tools/world-norms`: 147 tasks, 0 failed. Biome clean. Key lists right. `merged --dry-run`: no notice would be raised.

## Description of the pull request

Title: substrate/norm-binding is started, and tests start norms by one starter

**What it does.** The first of the two jobs before `substrate/norms` is divided (harvest map §6 items 528, 529 and 604).
- `substrate/norm-binding` declares itself and is started, while it goes on passing its items on: `NORM_BINDING_PACKAGE`, `NORM_BINDING_READINGS`, `NormBindingStart`, `startNormBinding`, `BindingFactId`. It keeps no table, provides no op, and answers norms' own handle.
- `app/plane` starts it after norms and before the layers, has it in its lists, and gives `bindings` to `registerCommitmentsReader`. `slice/restore`'s test lists it among what is kept. `edge/words`' test knows its `RegistrationRefused`.
- `tools/world-norms` is new: `startNormsFamily`, the one starter of both packages for tests' worlds. `tools/world` and the world of `substrate/policies` use it. No case is added, dropped or weakened.
- The plan of the splits says how norms' users move. `docs/engineering/slices/port/owed/w4-norms-starts.md` says step by step how the thirteen other worlds take the starter, and what is left to the landing.

**How it was checked.** `pnpm check` on norm-binding, policies, app/plane, restore, edge/words, ui/feed, tools/template and tools/world-norms: all passed. The shape the slices will use was tried on `slice/inquiry`'s world, which compiled, and was taken back. [Add the run after the merge.]

**Contract changes, and who must act.** `substrate/norm-binding` only: new items, and `NormBindings` written as an alias of the same type. Nobody must act.

**The technical decisions, as the text of a harvest map §6 item:**

**`substrate/norm-binding` is started before its code moves, and tests start norms by one starter** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). By items 528, 529 and 604 the users move before the code. (1) `startNormBinding` registers nothing and answers norms' own handle, as `startCalendar` did. *Tradeoff:* until the landing the compiler doesn't tell the two handles apart, so a user that takes the wrong one is found only then. (2) `NormBindingStart` has no `work`: `kernel/work` binds a kind only to the package whose op receives it, and `proposeToNorms` is still norms'. *Tradeoff:* the start changes once more, in `app/plane` and in the starter. (3) The starter is a package of its own, `tools/world-norms`, not a file of `tools/world` as the contracts' page had it, since that rests on packages whose own tests need it, and Turborepo refuses the circle. *Tradeoff:* a third folder for worlds to know. (4) It asks a world for its makers of holds, by a package's declaration, and says itself which bundles and kinds of work each gets, so the landing changes the starter and no world. (5) It answers norms still open: each world registers its own layers and calls `openNorms`. (6) A package that takes it names its source among the inputs of its tests, so a change to the starter runs them again. *Tradeoff:* the landing runs the tests of all who use it, which it would anyway.

**Left open.** The next job: the four users that take `bindings`, and the thirteen worlds. The landing: named in the unit's page.

**Known faults:** none.

**Notices.** This closes, each asking nothing of a package that only passes items on, once its key list is what the canon says: n20w66ky0, nbwvtfgmb, nkw076475, nqx561bc3, nw2sz7z02, nwqtkzvdv, nzkweyz8m.
The branch lands past these, and touches none of what they ask:
- the landing of the two pieces of norms: nq7rqpe67, nh928y9xq, nz7s7ft7h, nea4jgh47, nrk73m5m0;
- the two kinds of a team's copy (item 556), wave 5: n2ajsad55, npkpqvx27, n049b2t3n, neqnpx95g, nrm72yf4t, nyrt5zb4p, nzk02016z, n6c5b8h02, nth26ce81, n7amrn1aa;
- a published document destroyed alone (item 606), on what restore and the store do: nx7776de0, nr81awws3;
- a test of restore that failed once under load, cause unknown: n23gykytp;
- every other one that `notices --below` names is on a package that these only use, with its own job.

Ends with:
🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

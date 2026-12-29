`tools/clock` (`@civicsmith/clock`) is the clock that `intake/file-safety` had since #589: it counts everything the platform answers later, and ends a timer only once nothing is left to do, with no span of real time in it. `tools/world` and the tests of `intake/fetch`, `intake/attestations`, `intake/member-sign-ins`, `slice/find`, `slice/standing` and `slice/steps` take it, and their seven copies are gone. No code that ships changes.

- `really`, a wait in real time that the older copies had, isn't in it: none of these cases used it. No case had to be mended.
- `src/world.ts` of `tools/world` passes `DAY`, `START` and the like on as before, and the type `TestClock`, without which the types that `ui/feed` and `tools/template` infer from the world can't be named. These two declare `tools/clock` in `turbo.json` and `tsconfig.json`; their tests are as they were.
- It is listed in `pnpm-workspace.yaml`, `biome.json`, the pattern of `ci.yml` that lists the folders of `tools/`, and `move-imports.mjs`. The root's `tsconfig.json` lists only folders of tests, none of a tool's starters, so nothing was added there. `tools/world` has no README of its own: the template's is its page, and says where the clock is.

**Checked.** `pnpm check` of `tools/clock`, the six packages, `ui/feed` and `tools/template`, one after another, on a machine at load 15 to 25: 0 failed at the end. One failure on the way, the type named above. No test is added.

**Contract changes.** None, so nobody must act.

**For harvest map §6.** *(Technical, decided by a session under items 208 and 243.)* **The tests of every package take one clock, `tools/clock`, which rests on `kernel/store` alone.** It is the clock of item 642, and a package keeps no copy. It is a package of its own beside `tools/world`, since most users make their world without that one, and not a part of `tools/workers-test`, since a change there runs every package's tests anew. Each user declares it in three places: `devDependencies`, the references of its tests' `tsconfig.json`, and the `inputs` of its test tasks. *Tradeoff:* a change to the clock runs the tests of all who take it, twenty packages once the last copy is gone; that is wanted, since each rests on how it ends a wait. It offers no wait in real time (`really`): three packages that still keep a copy use one (`slice/content`, `slice/inquiry`, `slice/docket`), and replace it with a wait on the clock when they take it. *Tradeoff:* a case that rested on real time is mended then, not carried over. The copies left are taken away by the units that open those tests anyway, so their tests don't run twice; until then those cases can still lose to a timer on a loaded machine (`nfbztdag1`).

**Left open.** `nfbztdag1` is met in part and stays open: `intake/file-safety`'s copy, which is the same clock, goes in the next pull request of this branch, since #599 merged only as this one was opened; the other twelve are left to the units that `docs/engineering/slices/port/owed/fb-clock.md` names. `canon` has no command that adds a line to a notice, so that page alone says who does which.

**Known faults.** The one that `nfbztdag1` names, in the copies this branch doesn't touch. This branch brings none.

**Notices passed.** This branch changes tests alone, so it touches none of these:
- the two kinds of a team's copy (item 556): `nayrfd9vb`, `nddaazns5`, `nc81j0dzq`, `nzc2vycb5`;
- flaws in `intake/fetch`'s contract and code: `nsw2rrypj`, `nbcbp264x`, `n72edy8ab`;
- flaws, and requirements of splits still to be built, of packages it only uses: `nckq250j3`, `n64q7711z`, `n1stn6078`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`, `nee07ts06`, `nc9mbjwqb`, `nxztk9rnq`, `njkw330j4`, `nwn652cc4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `n67v3w6ae`, `ne355a6s9`, `nnc7r9c5w`.

`n5msa3v3d` (`slice/steps`, only a reason reworded) asks nothing of the code and is closed by this pull request.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

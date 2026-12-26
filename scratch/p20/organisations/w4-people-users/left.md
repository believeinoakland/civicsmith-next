# w4-people-users: what is left (25 December 2026)

Branch `claude/w4-people-users`, pushed, in worktree /home/user/w4-people-users. Written, checked against main at 699620134 (`pnpm check` of the 11 packages it changes passed: 154 tasks), biome clean, key lists up to date, `canon merged --dry-run` raises no notice. No pull request yet, on purpose.

**It waits for** claude/p14-subjects-3 (533). claude/w3-member-sign-ins (534) merged on 25 December at 05:02 UTC, after this branch was cut, so main isn't merged in yet.

## To land
1. Once 533 is on main, merge origin/main (brings 534 too). Conflicts to expect: ui/subjects (package.json, tsconfig.json, src/ops.ts, imports, test), tests' worlds, pnpm-lock.yaml (`pnpm install`).
2. `node docs/engineering/substrate/workflows/move-imports.mjs . --write ui/subjects`, then by hand what is ODD there: in `src/ops.ts` the ops of people are picked from `typeof people` (claimIdentity, identityOf, personAt, personFactsOf, recordPersonFact, samePersonCandidates, withdrawIdentityClaim, withdrawPersonFact); `expunge` stays organisations'. In the test they come in as `personActs`, since `people` is a screen there. Then `pnpm exec biome check --write packages/ui/subjects`.
3. New places that start export need `people` in `ExportStart` (`git grep -n "startExport("`).
4. move-imports.mjs without --write still names, and rightly:
   - `substrate/obligations`: 3 items (`Binding`, `BindingReader` in contract.ts and src/handle.ts). DON'T move them, nor run --write on obligations: the paper passes both on, they stay declared in organisations, and obligations is to use nothing of people in its code. Said in the unit's page and people's CLAUDE.md, rule 3.
   - `ui/published`: 3 items to `slice/public-docket`. That stood on main before this unit, whose task doesn't name the package. Left for the coordinator.
   - The ODD lines: contracts taken whole.
5. `pnpm check` on what both sides changed: ui/subjects, app/plane, edge/words, slice/restore, and others the merge touches. `canon package-keys --check --since origin/main`; `canon merged --dry-run`; the notices; then the pull request.

## For the description
Contract changes: `slice/export` `ExportStart` gets `people` (must act: none; app/plane, slice/restore's and tool/team-copy's tests give it here). New contract `substrate/people`, 39 items and the handle, all passed on.

Known faults brought in by the unit: none. Questions for Bob: none.

Technical decisions:
- `RegistrationRefused` is not passed on: it belongs to the start, which is divided, as in substrate/norm-binding. `SlotClosed`, `Candidate`, `Binding`, `BindingReader` are, since the paper has them. Tradeoff: move-imports.mjs goes on naming obligations.
- In ui/subjects the script also moved 10 items to the names of earlier waves (intake/review, slice/follow-readings, substrate/norm-binding), which it can't leave out.
- edge/words has people only as a development dependency, which its test asks of every package; no words changed.
- `peopleOf` of tools/world is organisations' starter by another type. No test uses it yet: the three worlds named start organisations by hand and give that handle.
- slice/restore (2 files) and tool/team-copy (1 file) are changed by one line each in their test worlds, or they wouldn't type-check.

## Notices (read 25 December; `canon notices --below` exits 1)
On packages it changes, none touched by a change of imports:
- Item 556, a job of its own (two kinds of copy, the locked part): slice/export n3f7kadte n3vnae3ns nabnj6w2t nap4j8g1v ng9whkjat njswq6e80 nmdz5sztv ntq0d6rf9 nxv0wrp77; slice/restore n049b2t3n neqnpx95g nrm72yf4t nyrt5zb4p nzk02016z n6c5b8h02; tool/team-copy n5qwgj44g nbjhtb5sp; app/plane n2ajsad55 npkpqvx27; substrate/analysis ncn421v2n; kernel/store nth26ce81.
- Item 596, vkn739 reworded (streets stay in the lists): slice/export ny1p0m2f8, ui/find n6s06fgp4. Nothing here renders, lists or takes an address.
- substrate/analysis nsj5sx3s1 ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0: wave 5. substrate/obligations n1f8brdc2: the job on the day an order states. For both only tests change here.
- slice/restore n23gykytp (flaw on 56px7a): only one line of its test world changes here.
- ui/subjects n0p066v33 nv42rfdrc nyg4ps1p1: 533's.
On substrate/organisations, which it doesn't change: flaws n210vpge2 nb4vpjd8x n6tqctckp n3vszsy56, mended by the units that move the code; the 15 of fold cj32kxbjg; nwdcwq305 (vkn739).
Those of other packages that app/plane, edge/words and the screens only use: in below.txt beside this file. Only the ids on the changed packages and on organisations were read one by one; read the rest at landing, with any raised since.

# Landed as far as asked: main merged in, pull request 537 open, unsubscribed. The workflow merges.

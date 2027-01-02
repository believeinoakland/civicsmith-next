# w6-users-find: done and committed, not pushed (branch claude/w6-users-find, worktree /home/user/w6-users-find)

Starts from claude/w6-users-content at eb1411a80 (itself not merged yet), merged in with what it holds of origin/main (up to 616 and 618). An earlier attempt had written nearly all of it when the machine restarted; this one read it through, merged, and ran what had been cut off.

## Done
- (a) `slice/find` takes `text` and `interpreting` beside `acquiring` (left for `textStatesOf` alone). `slice/operations` takes `text` and `interpreting`, `slice/following` `text`, both in place of `acquiring`; neither has `intake/acquisition` in package.json or tsconfig now, but `dependsOn` still names it, since `compareCaptures` is its op until the landing. `app/plane` gives them; its object `intake` holds `acquiring` no longer. The worlds of the four take `startAcquisitionFamily`.
- (b) "Find in this": of a document whose reader has not run (`text_waiting`) and of a register's file (`text_not_read`) the items aren't known yet, never "nothing found". `current` makes the units that stand the new reading's in the same commit, so they stay found; an index being made anew goes on being made. One case each (finding.cases.ts, passages.cases.ts).
- (c) What is marked "After" is left where it stands.
- Wave 7: the worlds of `slice/find` and `slice/registers` give `startContent` no `derived`, `capturing`, `scheduler`.
- `NothingReads` still comes from `intake/acquisition`: `intake/text` doesn't have it before the landing (the page says so).
- Beyond the packages named, or they don't compile: the worlds of `slice/standing` (find) and `slice/import` (operations) give `text: acquiring` and `interpreting: acquiring` until their own unit.
- Key list of `slice/registers` brought up to date; the others were right.

## Checked
`pnpm check` of following, operations and registers after the merge: 0 failed. And of find and app/plane: 0 failed.
Type checks pass: import, standing, steps, docket, case-drafts, restore, tools/world, edge/words. The tests of import and standing were not run; `ci` does. Biome is clean. `canon merged --dry-run`: no contract notice.

## Contract changes
- `slice/find` `FindStart` (two fields more), `slice/operations` `OperationsStart` (two in place of one), `slice/following` `FollowingStart` (one in place of one). Users in step: app/plane and every world that starts them.
- Comments alone: `slice/find` `startFind`, `forgetFound`, `NotReadFor`; the declarations name the packages whose handles are taken. A refused text index is told as `@civicsmith/intake-text`'s, and edge/words needed nothing.
- "Must act": none, in docs/engineering/slices/port/owed/w6-users-find.md.

## Notices, for whoever lands (close with `canon notices-done <ids> --by <number>`)
Each read, and asks nothing of the code:
- find: nayrfd9vb. operations: n3np5ve7y, nb9q994hh, n59vp8q4c (what a web archive's copy must be: operations offers the first route alone), n62a6ha0b, nbdxxkz0a, ndhgz3kmj, nmf4hxn43, nmwjpwrxa, npkjmhp06, nr2m970fa, nsyap5815.
- following: n4s597928, n4xy4nd6h, n61cbh9n0, n79zcpkv1, n7c4rk6me, ndzxnx8hv, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqe4c3vyb, nqy6zn6pr, ntcb6n2te, nz0dwfz22.
- registers: nbaka9n47, nwjcac1yq, nnzb0y2g2 (streets stay in the lists of what documents name, which registers doesn't make), ne3tezdp4, n86xc76wj, njjx3d36g, nvh6jw4jr.
Stay open, other jobs' flaws: operations n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt; following n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x; registers n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv (its refusals' facts: "this package's own next job"; only the world of registers was opened here, by this unit's task).

## Decisions, all technical
- The units that stand are made the new reading's by one UPDATE in `current`, and not found by whichever reading they came with. It holds with both contracts, since `drop` names what is gone. Cost: one write per standing unit when pages are read again.
- An index being made anew when `current` comes is taken from its start again (`owes` stays 2, `brought` goes). Cost: batches already brought are brought twice.
- A register's file is told `none`, the word its other kinds have already, and no new code. Cost: the reason that its rows are kept elsewhere is told by its text's own state alone.
- The case of the standing units tells `textIndex` itself, by src/state.ts and src/text-index.ts, because main's acquisition gives the standing units again. Cost: it rests on two inner names; after the landing it can go by the op (on the page, "Owes").

## Left for the landing of this unit
After claude/w6-users-content has merged: merge main in, `pnpm install`, and type-check what conflicted. What each package owes on the day of the landing and after it is on the page, under "Owes".

Questions for Bob: none. Known faults: none beyond the open notices above.

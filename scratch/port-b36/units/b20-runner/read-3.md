# Third reader: SOUND after two mends (b62f3583c9; head 2a6f1425db, main taken in: documents only)

`pnpm check tools/build-cache` once, after the mends: types and suite, 2 ran, 0 failed.

## Mended
1. beneath.ts, cli.ts: a list replaced and put back while the dry run took its second was not seen. It could leave a wrong pass, not only a wrong drop: with `all` writing its lists in between and a third run putting them back, a suite whose files had each passed by themselves got its pass under the hash of `all`, which counts all the code beneath. `writeBeneath` now also compares when the list was written. After the run writes its lists again before Turborepo starts, it compares with that writing. One old case of beneath.test.ts holds it.
2. single.ts (as on main before this unit): `pnpm once` kept a file's pass, under the hash taken at its start, on a suite's pass looked up later. After an edit in between, that was a pass for the older code. It now counts only where nothing the file rests on changed. By reading; no new case.
pr.md, decisions 4 and 6, say both.

## Found right
- `writeBeneath` again before Turborepo: writes only what differs. If the code changed since, the watch sees that and the pass is dropped.
- `it === undefined`: its pass and failure are dropped if anything changed or a list was replaced after the last writing. Otherwise the hash is of the run's own lists and the pass is right.
- suiteHash undefined: `withAll` answers false. The file runs, or is held by its own hash; no mark or pass comes of it. At worst a file runs again although its suite's failure on this code was remembered. Nothing hangs or fails.
- 50%: Turborepo 2.11.17's source (turborepo-run-opts) takes max(1, processors * percent / 100), cut to a whole number: 1, 1, 1 and 2 for 1, 2, 3 and 4 processors. A dry run on each of these gave one and the same hash for this package's type check. The flag is no input of a hash. No old test expects 100%.
- README and pr.md are true.

## Left
- Another run that replaces a list in the instant between the last writing and Turborepo's own hashing: neither pass nor failure is kept, as before. Turborepo may then show as passed what passed under that other list; nothing wrong is kept.

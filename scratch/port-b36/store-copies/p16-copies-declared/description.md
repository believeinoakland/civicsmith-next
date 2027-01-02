Harvest map §6 item 556: a source's records leave the team only in a complete copy, locked. This sorts the tables of source links accordingly and offers what will lock them. No complete copy can be made yet, nothing calls it, and no row leaves that didn't before.

## What it does

- `substrate/people`: `source_link` and `source_link_replaced` have the class `leaves_locked`. The new `peopleLocked(people)` gives the `OwnerLocked` of `kernel/store`: a member's part holds the links that name them, the replaced links of those pairs that named them too, and, of each expunged link that ever named them, an opaque id and whom it named. Nobody else, the assistant among them, is answered anything.
- Put back, the latest link of a pair governs, whatever the order in which parts are opened. What was expunged here, or in any opened part, stays out. A row whose id is another link's here is left out and counted.
- `tools/workers-test`: `takeCopy` passes over a table that leaves only locked, as it does one that never leaves.
- What others owe stands in `docs/engineering/slices/port/owed/p16-copies-declared.md`.

## How it was checked

`pnpm check packages/substrate/people` passed on the branch (28 tasks) before `main`, with 623's change to `kernel/store`, was merged in; it was not run again after, since `main` changed nothing of this package and the merge had no conflict, so `ci` is its first run on the two together. It has new cases for what each member's part holds, putting back in either order, parts put back twice, and expunging. A blind check found eight points: seven are mended, and the eighth is stated in the contract and asked of Bob (below).

## Contract changes

- `substrate/people` `PEOPLE_EXPORT_CLASSES`: `source_link` is `leaves_locked`, and there is a new key `source_link_removed`. `peopleLocked` is new. Must act: none.
- Comments alone: `PEOPLE_PACKAGE`, `PEOPLE_READINGS`, `expungeOfPerson`. Must act: none.
- `canon merged --dry-run`: the merge would raise no contract notice.

## Technical decisions, as the text of a harvest map §6 item

**Whom a source is leaves a team's copy locked, and in no other way** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). In `substrate/people`, for item 556. (1) Each source link has an opaque id of its own, which the parts carry; the id its pair shares, by which it is expunged, leaves in no part, so that no part tells of links its member may not see. (2) *Reading* of `j3d8gp`: of an expunged link are kept its opaque id and who could read it, told in those members' parts alone. *Tradeoff:* their names stand beside that id for good, a purge included, as a tombstone does. **Bob's answer to `qe286610v`, open in the viewer, governs.** (3) After a part is opened, the latest link that nothing says was replaced governs, by when it was made, so that the order of opening doesn't matter. (4) A replaced link goes to a member only where it named them and the governing one still does. *Tradeoff:* one whose readers were all dropped is in nobody's part and is lost in a copy put back. (5) A replaced link holds what stands over it, no longer its place, by whom or when it was replaced, which told of links a member may not see. (6) The tables changed in their first migration, since nothing is installed (item 311).

## Open

- `qe286610v`, on `3jyfzs`: what may be kept of an expunged source link, so that an older copy doesn't bring it back. Built as its option 2. An expunging reaches the links of its pair that were held; an earlier one that only a part still closed holds comes back with that part. `peopleLocked` says so, and `edge/words` owes the sentence that tells members.
- The tables that wait for `qs50tj6m6` are listed in the page.

## Notices

- Met: `n2jwbxa3a`.
- Landed past: `nxztk9rnq` on `substrate/entities`, home addresses in the lists of what agendas name, which this branch doesn't touch.
- Raised by this unit: `nv22nhc78` on `intake/capture`. On `main` a stranger's note and an account's words with their signature are exported; the code of wave 4 mends it. This branch doesn't touch them.

Known faults of this unit: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

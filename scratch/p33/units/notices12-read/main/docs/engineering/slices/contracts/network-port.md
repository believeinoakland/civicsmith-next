# `slice/network`: report of the contract round

22 December 2026, branch `claude/contract-network`, from `claude/contracts-pub`.

## Done

- `packages/slice/network` did not exist. It is scaffolded as `slice/publication` is: `contract.ts`, `CLAUDE.md` with its keys generated from the canon, `package.json`, `tsconfig.json`, `test/tsconfig.json`; the root `tsconfig.json` and the lock file name it. There is no `src/`: the round is a contract with no implementation.
- The contract holds the weekly seal only (harvest map §6 item 82): one consumer, the format of a seal and of its opening, the feed of openings, what a signer is told, and the pure check.
- The choices, the limits a member would meet, what other packages must change and the questions are in `network.md`.

## Checks

- The package and what it depends on type-check, and Biome is clean on its folder and the root `tsconfig.json`.
- No test was run, ported, dropped or added.
- Every citation's title was compared with the canon today; four cited entries are provisional.
- `intake/fetch`'s `timestampMade`, as it stands on `claude/contracts-l0`, was compiled against `TimestampAsker` in a scratch file, since removed: it fits, save that its codes are now to be branded (see Fixes, V21).

## Contract changes and notices

- No other package's contract was changed, and no package uses this one, so no notice is needed.
- Open notices on `slice/network`: none.

## What blocks the build

1. `kernel/record` gives one projector, to `slice/find`. Network needs its own.
2. `kernel/record`'s `Change` does not say whether a write was mechanical.
3. `kernel/authority` has no reader of every project without a call's context.
4. `found/signatures` does not read a timestamp token by itself.

## Departures from survey E

| Survey | Here | Why |
|---|---|---|
| `changesForProjection` on each project's hold | a projector | a head package cannot open a project's hold, and `claude/below2` removes that read |
| only the project's own scope counts | also team-wide records that name the project as focus | plans, workbooks and actions live there |
| a leaf for each act, with its instant | a line for each record | no working hours published |
| salts never exported | for administrators alone | a team that moves would lose every seal |
| depends on `intake/fetch` | a function given by the composition root | fetch is on another branch; one act needed |

## Tests the build owes

One for each refusal and fault code, and these:

- each kind of change that counts and that does not: the assistant's, a scheduled, a mechanical and a flagged one; a focus named, none and unknown;
- no salt, unopened line, private id or other project's id in any answer, searched for by planted values;
- the same work sealed twice gives different roots, and one line, nine and 5,000, and one project and 300, give openings of the same shape;
- a week sealed once, after stops at each step and with two runs at once; weeks missed while the copy was off; a project created or closed within the week;
- projects that cannot be read: nothing is sealed, and it is asked again;
- timestamps refused, held back by a host, then given;
- openings: only what the text names, up to the week of publication; the present week's once sealed; a second edition; a naming an order withholds; more lines than `OPENING_LINES`;
- an idle copy asks for no wake; one with a change wakes at the week's end;
- a purge of a record clears its lines and leaves the openings;
- `weeksToOpen` for a project unseen, only invited to, and absent;
- an opening altered in each field; a text that is not one;
- weeks at a year's turn;
- the tests named in "Fixes" below.

Old tests worth porting then: `network-notices/seals.test.mjs`, nine of its thirteen: R14 (four), R15 (two), R16, R18, and R30's rule that nothing else is asked of the network. Its other four, on R17, test the call from signing that the feed replaces; their cases are in the list above. `ratification/seals.test.mjs` tests that call too and is dropped. `activity.test.mjs` waits for the notices, but its R8 and R28 cases say what a member's act is.

## Questions

Three, in `network.md`: work on shared questions and the seals in an export, both technical; and whether the open checker reads openings in this port, which is Bob's.

## Fixes

22 December 2026, from `network-verify.md`: 22 findings, 21 fixed, one (V17) fixed in part and put to Bob, none rejected. There is no code, so no test was run or written: each line ends with the test the build owes that would have caught it.

| Finding | Outcome | Why, and the test owed |
|---|---|---|
| V1 | fixed | Lines come from the week's changes and the versions they wrote; a team-wide record changed since is left out. *Test:* an edge added in week 30 is in no line of week 1 sealed after it |
| V2 | fixed | `cited` needs a write that changed the citing record, and says only that it cites. *Test:* a comment and a change of state give no `cited` line |
| V3 | fixed | The digest is gone, so no guess can be tested, and an expunging has nothing to reach. *Test:* an opening holds no digest that any file of the record gives |
| V4 | fixed | Every tree has `SEAL_DEPTH` levels, and an empty branch is one random digest. *Test:* 1 line and 5,000 give openings of one shape |
| V5 | fixed | Whatever is in the way has a later instant of its own, and a waiting edition has none. *Test:* with the real scheduler, the consumer is never held while each thing is wanting |
| V6 | fixed | `armWeeklySeal`, called by the composition root. *Test:* another consumer's later alarm set, the first change of a week pulls it to the week's end |
| V7 | fixed | The week waits three days for a focus, then says what it left out. *Test:* a reader that throws once loses no work |
| V8 | fixed | A token is kept only once read, over the week's statement and stating an instant. *Test:* a token over other bytes is asked for again |
| V9 | fixed | A named record the context does not see names nothing, only a member's own session is answered, and the notes no longer say that nobody is. *Test:* an unseen record and an absent one answer the same |
| V10 | fixed | `WeeksToOpen.through`. *Test:* an ended week not sealed is after `through` |
| V11 | fixed | The slug is in the timestamped text, and the comments say the case and edition are bound by nothing. *Test:* another slug in an opening gives `timestamp_differs` |
| V12 | fixed | Said on `Opening`, in limit 6, and owed by `slice/public-read`. A chain of statements was not taken: it helps only if every week's is published, which would show in which weeks the team, a hidden project included, worked at all. *Test:* the specification states it |
| V13 | fixed | `sealHealth`. *Test:* it names the oldest week and the cause for each thing wanting |
| V14 | fixed | The asker's `until` always holds. *Test:* no request before it, though it is days off |
| V15 | fixed | A page holds at most 1 MiB of text, and an opening 100 lines. *Test:* a page of the largest openings |
| V16 | fixed | `opening_malformed` covers each, and a text's length. *Test:* one for each |
| V17 | in part | `openingSpecification` lets a stranger check with ordinary tools now. Whether the open checker reads openings too needs a new package and canon entry: question 3, for Bob, with its cost. *Test:* a check written from the specification alone agrees |
| V18 | fixed | No line names the project, and work on its own record does not count. *Test:* a rename alone seals nothing |
| V19 | fixed | Stated on `startNetwork` and in the notes. *Test:* the reads of a wake are counted |
| V20 | fixed | What was opened is exported under its edition, week and part. *Test:* an imported copy opens nothing again |
| V21 | fixed | The refusal is a `ForeignCode`. The function stays only until fetch's contract is merged, since a handle cannot be imported before; the notes say so |
| V22 | fixed | Each constant has its own promise, and the project's salt is described |

### Contract changes

All in `packages/slice/network/contract.ts`. No package's contract uses this one, so none is affected and no notice is owed.

- Added: `armWeeklySeal`, `sealHealth`, `SealHealth` and its codes (`ProjectsUnread`, `TeamUnrecorded`, `FocusUnsaid`, `TimestampUnusable`), `SEAL_DEPTH`, `OPENING_BYTES`, `OPENINGS_PAGE_BYTES`, `WeeksToOpen`, `openingSpecification`, `NetworkStart.team`, `Opening.team`.
- Changed: `TimestampAsker` refuses by `ForeignCode`; `TimestampGiven` states no instant; `Opening.timestamp.states` is never `null`; `weekStatement` takes the slug; `weeksToOpen` returns `WeeksToOpen`; `OPENING_LINES` is 100.
- Removed: `SealedWork.sha256`, `SEAL_PLACES`, `WEEK_PLACES`.

### What now also blocks the build

`kernel/record` must let a projector read a bundle as a given version held it (V1), and should tell a missing focus reader from one that failed (V7). Both are in the table in `network.md`.

### Checks

The package type-checks and Biome is clean on its folder. `timestampMade`'s codes are strings, so the composition root brands them as `ForeignCode`.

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
- `intake/fetch`'s `timestampMade`, as it stands on `claude/contracts-l0`, was compiled against `TimestampAsker` in a scratch file, since removed: it fits.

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
- the same work sealed twice gives different roots, and one line and nine have as many places;
- a week sealed once, after stops at each step and with two runs at once; weeks missed while the copy was off; a project created or closed within the week;
- projects that cannot be read: nothing is sealed, and it is asked again;
- timestamps refused, held back by a host, then given;
- openings: only what the text names, up to the week of publication; the present week's once sealed; a second edition; a naming an order withholds; more lines than `OPENING_LINES`;
- an idle copy asks for no wake; one with a change wakes at the week's end;
- a purge of a record clears its lines and leaves the openings;
- `weeksToOpen` for a project unseen, only invited to, and absent;
- an opening altered in each field; a text that is not one;
- weeks at a year's turn.

Old tests worth porting then: `network-notices/seals.test.mjs`, nine of its thirteen: R14 (four), R15 (two), R16, R18, and R30's rule that nothing else is asked of the network. Its other four, on R17, test the call from signing that the feed replaces; their cases are in the list above. `ratification/seals.test.mjs` tests that call too and is dropped. `activity.test.mjs` waits for the notices, but its R8 and R28 cases say what a member's act is.

## Questions

Three, all technical, in `network.md`: work on shared questions, the seals in an export, and a stranger's checker reading openings.

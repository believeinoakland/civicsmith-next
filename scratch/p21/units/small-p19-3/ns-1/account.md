WAITS: the landing, for claude/ds-1 on main (not there yet; its head 93db87ba9 is in this branch). The unit itself is done: claude/ns-1 at 2c706f6f4, pushed, no pull request opened. Before it: the blind check of the whole branch since claude/ds-1.

DONE
- kernel/record `bundleHeld(hold, bundle)`, new: whether a bundle is held live, with no context and no sight. `false` alike for one deleted, expunged, purged, purged with a copy put back, never held, the id of a row, and one in another project's scope. It shares `bundleSeen` (src/held.ts) with `heldAndVisible`, `null` standing for no sight, so both look in the same places.
- substrate/time `eventDateHeld` and substrate/norms `normHeld`, `NormHeld` (built earlier): with no sight, `sees` in src/state.ts of both now asks `bundleHeld` in place of `purgedBundle`. That mends V1 and V2 of the blind check: a document no longer held is left out of `documents`, an end it states counts as not stated, and an attestation resting on it dates nothing. A norm whose own bundle was removed answers `null`.
- V3: `documents` stand in the order of the text's passages (a0c023b89).
- No context is made up in either package. What ends a version is worked out in `endingOf` alone, for a call and with no sight.
- origin/main merged in at 1c9e29bfb. "Awaited before the landing" is out of the unit's page.

CONTRACT CHANGES AND USERS
- kernel/record: `bundleHeld`, new, used by substrate/norms and substrate/time here. No other item changed.
- substrate/time: `eventDateHeld`, new, used by substrate/norms here.
- substrate/norms: `normHeld`, `NormHeld`, new, no user on main; slice/following (claude/w8-following) takes them up.
- `canon merged --dry-run`: no contract notice. It lists only ds-1's comment changes in substrate/analysis.
- Sizes: norms 93,966 bytes (limit now 95,000), time 84,548 (84,800), record 66,237.

NOTICES
- The pull request closes n9b2p9a74 and ng382tvjs. n4ekap81t, open on substrate/time, is claude/ds-1's. nah3sb9hc (time) and n4jare94k (norms), requirement notices on nj9e72 after items 810 and 811, came in while this was built: neither package cites nj9e72 and I changed nothing for them. I did not close them.

TESTS
- New today: one in kernel/record (rebuilt.cases.ts: every kind of bundle no longer held, through four holds, in the open transaction, and in a copy put back), one in norms (reads.cases.ts) and one in time (sight.cases.ts), each for a deleted document. The case in each of time and norms that the task names was there already.
- `pnpm check` of the three packages passes: 26 tasks, none failed. An earlier run failed on one missing type name in norms' test support, mended since. biome is clean.
- kernel/record's tests ran twice, once alone and once in the check.

TECHNICAL DECISIONS
1. `bundleHeld` answers `false` for everything through a project-scoped hold opened on no project, as `readBundle` and `heldAndVisible` do, where `purgedBundle` still looks in the team-wide scopes. Its comment says so. Cost: such a package must open its hold on a project first.
2. `bundleHeld` cites no canon key: it is a technical item, and no entry's change would change it. Cost: none found.
3. The case for a purged document in a copy put back is in kernel/record alone. Norms and time ask only `bundleHeld`, so a case there would prove the same again.
4. `ended` is `true` also where the start excludes the date (a norm repealed before it began), where `versionInForce` names the start. The contract says so. The start of a version that rests on two captures needs receipts, which only a context reads. Cost: there slice/following would end a watch earlier than its present code does.
5. "No sight" is a named value and not `null`, so that a context missing by mistake is not taken for it. Cost: the same few lines in two packages.
6. norms' test support gained a caller, Dee, who sees a second project, and `removed`, which deletes a captured document.

FOR WHOEVER LANDS IT
- If main has changed substrate/time's contract, look at its size first: 252 bytes are left of its limit.
- slice/following: "For the landing of slice/following" in docs/engineering/slices/port/owed/ns-1.md says what src/policies.ts takes up.

QUESTIONS FOR BOB: none.

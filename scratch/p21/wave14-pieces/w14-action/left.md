# slice/action after writer 1 (part 1 whole; commit 7b9fbf140, pushed)

FIRST, a gap beneath: `changeIn` with a change of `seeks` can't be judged as promised, since `substrate/calendar` has no
item that answers a flow's stages at once (`readProgression` is an op and waits). Page, "Owed by others", with the
recommended `progressionOf(calendar, key)`. The coordinator decides whether it is added there. Until then give `writeChange`
one stand-in for `flows` (an empty Map refuses every flow as `progression_unknown`) and name it.

CONTRACT: no promise, signature or comment changed. 14 items bound: ACTION_PACKAGE, startActions, ACTION_TEXT_MAX,
ACTION_MAX, judgeAddressee, suggestOffices, actionKinds, judgeStated, createAction, createFor, changeAction,
changeWithReason, moveAction, linkMatter. The rest is `export declare` still, ACTION_ITEMS, ACTION_READINGS and
actionRebuild among them. "Must act" is `none`.

origin/main (848) is merged in; origin/claude/w14-action-keeping was at 255a7e1c5. The last writer fetches and merges it again.

WHERE (packages/slice/action/src; the tables of facts and of states are in its CLAUDE.md, for all parts)
- state.ts: `State` (`given`, slots `lawCites` and `copied`, `handle`), `actRefused`, `projectRefused`, `actionSeen`, `acting`,
  `writes(state, tx, ctx, action, write, [codes])` = writeAction narrowed to the op's codes (another code throws), `today`.
- linking.ts: `actingOnEntry(state, ctx, entry)` gives {held, entry}, for every act on an entry; `link`, for linkArisen too.
- values.ts: `refuse`, `atField(field, ...ids)`, `overBound`, `listRefused`, `told` (a code as a fact, with our owner), texts
  (`lineOf`, `wordingOf`, `wordingOrNull`, `roleOf`), checks for parsers, `Field`: every field name a refusal tells.
- basis.ts: `isDocument`, `restsOf`, `claimRefused`, `groundOf`, `dayOf(given, field, from)`.
- addressees.ts, kinds.ts (`kindKeys` is what actionKindReader answers), stated.ts, changing.ts (`writeChange`,
  `writeReasoned`: what changeIn calls; `flowsOf`), parsing.ts (`CHANGE_CHECKS` for changeIn), declare.ts, start.ts,
  for-above.ts (functions over the handle), tables.ts (`TYING`: to_tie, tied, given_up; the row of entry '' holds the feed's
  position in `position`).
- test/workers/world.ts starts slice/action-keeping over tools/world-actions, then this package, with `own.items([])`: give
  it ACTION_ITEMS. `above(w, who, work)` runs in a package above's transaction; `writingOf` writes what has no op yet (above.cases.ts
  records entries so: use entryIn/receivedIn there once they are bound).
- tools/world-actions is untouched.

PART 2 has to: bind the rest; register ACTION_ITEMS' producer and the consumer `action-step-products` in start.ts (nothing is
registered yet, and nothing arms the scheduler); fill registerLawCites (one line on `state.lawCites`) and registerWordsCopied;
then app/plane, edge/words (facts told: `field` with each name of `Field`, `size`, `bound`, `ground` with legal_deadline and
irreversible_act). Under way = not ended (planned too), as `openWithOffice` has it.

TESTS run and green, each file alone: claims (3), stating (4), changing (6), above (2); type-check and biome clean. The
package was not run whole (last writer: `pnpm check packages/slice/action`).

NOTICES on slice/action, none closed yet, by whom: nn8yq0343 (takeBackEntry: part 2, productWithdrawn), nbce22kt2 (ACTION_ITEMS:
part 2), n90awym4h (our share is done: the one table is `never`, and names no source). n5w9a03y0 is slice/action-keeping's;
nzpr2d8jd, ndrs78cyg, nrc1mh7ag, nmqkbtvdv, nneeqyyyj, n0kawkytq are litigation-holds'; nk3xv3mer, n6bf59vwn, na19nd85d
are action-dates' (w14-contracts.md, "Owes").

DECIDED, each with its tradeoff: docs/engineering/slices/port/owed/w14-action.md (part 2 adds to it, and keeps its two other
"Owed by others": words expunged from a law or a partner, on slice/action-keeping; a kind's office, on found/jurisdictions).
Questions for Bob: none seen.

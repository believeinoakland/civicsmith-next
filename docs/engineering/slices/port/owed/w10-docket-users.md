# `w10-docket-users`: `slice/docket-inbox` is started, `ui/published` takes its two items there, and one starter holds what stands beneath the docket

`slice/docket-inbox` is new: it has its declaration, its readings, which name no table yet, its start and its handle, which is `slice/docket`'s own until the code lands, and passes on the 25 items of its paper that today's docket has. A tests' world of the docket or of one of its pieces begins over `startBeneathDocket` of `tools/world-docket`.

## Met

From [`w10-docket-contracts.md`](w10-docket-contracts.md), "Owed by others" and the first job under "In what order":

- `ui/published`: `src/docket-ops.ts`, `src/docket.ts` and `test/published.test.ts` take `docketDoor` and `sendToDocket` from `slice/docket-inbox`. No screen changes.
- `app/plane`: starts `slice/docket-inbox` after `slice/docket`, and has it in its lists of packages and of readings.
- `slice/docket`: its tests' world is the starter with the docket started over it. Its cases are as they were.
- `edge/words`: names the new package among its `devDependencies`, as its test asks of every package. Its words change with the landing.

## Owes

**How a piece's world takes the starter,** for the three writers of the landing; `slice/docket`'s `test/workers/world.ts` shows it in forty lines. In `package.json`, `"@civicsmith/world-docket": "workspace:*"` among the `devDependencies`, with the packages that the tests' own files name and no others, since the starter's imports are found from its own folder; then `pnpm install`. In `turbo.json`, `"$TURBO_ROOT$/tools/world-docket/src/**"` among the `inputs` of `test` and of every `test:<part>`, beside those of `tools/clock` and of the starters it is made of, as `slice/docket` lists them. In the `tsconfig.json` of `test/workers`, a reference to `../../../../../tools/world-docket`. Then `const ABOVE = aboveOf([DOCKET_PACKAGE, …])`, the declarations of the pieces this world starts, and `const w = await startBeneathDocket(state, env, { above: ABOVE, resting: [DOCKET_PACKAGE.name] })`; `resting` names the pieces that say what of theirs rests on a document, and a reader of each is registered with `intake/withholding` before the world opens, since without it no document can be limited. Each piece is started with `{ ...w.gives, ...w.holds(X_PACKAGE), record: w.recordOf(X_PACKAGE), work: w.workOf(X_PACKAGE, […]), items: w.itemsOf(X_PACKAGE, […]) }`, as far as its start asks, with the handles of the pieces beneath it; each maker is asked once a package. `gives` has every field that the starts of the three papers name but those, by their names: `publicDocket`, which `slice/docket` alone takes as `docket`, and `renditions`, which is content's handle until `slice/renditions` has its own. Last comes `await w.open()`; before it nothing falls due, and `gives.whole` throws. What a test does is on `w` (`done`, `refused`, `ask`, `atDoor`, `settle`, `pass`, `read`, `brought`, `fetched`, `limit`, `hold`, `claimed`, `paper`, `entity`, `keyOf`); what is true, and may be changed, is `w.here`; who calls is `CallerName`, `guest-1` and so on being senders from outside. `published`, `publish`, `asCoveredCopy` and `fileOf` are of `@civicsmith/world-docket/cases`; keys and signatures of `@civicsmith/world-published/publishers`.

**Left where they were, being the docket's own:** in `slice/docket`'s `test/workers/support.ts`, what files, signs and places, the items it puts before members, and the look into its own tables. Whoever writes a piece writes those for its own.

**Left out of the start of `slice/docket-inbox`,** since it can't be given truly today: `work` and `items`, for a kind of work or of item is bound to the package whose op receives it or which produces it, and that is `slice/docket`. The start refuses nothing yet, so `RegistrationRefused` isn't in its contract either. `DOCKET_ITEMS` is passed on whole, with the docket's other kinds of item.

**Left to the landing of the three, by name:**

- `slice/docket-inbox`: its handle becomes a brand of its own; its start gets `work`, `items` and its refusals; the declaration names its tables and what its code depends on, and the readings those tables; `DOCKET_ITEMS` keeps the first kind alone; and what its paper has and this contract doesn't: `ResponseTold`, `takeBackSubmission`, `StillToRecord`, `settleTakingBack`, `fileSubmission`, `FileThere`, `claimsSetAside`, `DocketInboxPlace`, `expungeFromDocketInbox`, `DocketInboxPosition`, `docketInboxExpungedUnderHold`.
- `slice/docket`: the 25 items go.
- `app/plane`: `src/compose.ts` gives `startDocketInbox` the holds bound with `RESPONSE_WORK` and `DOCKET_ITEMS` for `DOCKET_INBOX_PACKAGE`, and the handle it answers gets a name there once a package takes it; the rest is under "Owed by others" of the contracts' page.
- `tools/world-docket`: `renditions` by `slice/renditions`' own start, where that has landed; and what the three pieces find lacking.
- `edge/words`: `src/words/codes/slice-docket.ts` in three, and the imports of `refusals.ts` and `outside/refusals.ts`, as the contracts' page has it.
- `ui/published`: the three new things a sender is told, and the form by which they take back what they sent.
- The notices on `slice/docket`, all of them: this unit changed no promise that they speak of.

## Must act

- `slice/docket-inbox` * -> none: the package is new; `ui/published` and `app/plane` take from it here, and nobody else needs an item of it yet.

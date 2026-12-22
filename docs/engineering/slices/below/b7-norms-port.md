# A norm's opaque id, and an order for its lists: report

22 December 2026, branch `claude/s-norms-ids`, from `claude/below6`. Decision 1 and "In no unit yet" row 1 of `integration-below6.md`. Code changed in `substrate/norms` only. `law`, `judgments`, `policies` and `standards` changed in comments and test names, not in code. No new dependency, no table changed.

## What was done

1. **The id** (`dcw5xt`, `a7ncz0`). `NORM_ID` is opaque. An id in the old record's form still reads and is never made. The old code wrote `STD-2026-0001-policy`, a sequence and a slug (`bio-plane/src/standards/index.mjs`, `#write`), so that is the earlier form declared. The contract had called the old form plain sequential, which refused every such id.
2. **The order.** `normsIn`, `normsOfKinds`, the search and "what is recorded at a passage" go in the order the norms were declared, by the store's own `write_order`, as `versionsOf` did already. That number counts hidden norms, so it is never answered. A position stays the id of a norm the call was shown.
3. **A hidden norm's id as a position** is refused `position_malformed`, as one never issued (`8vc2p7`). Before, the lists took it, which told that it exists. The search does the same in its own order.
4. **Who else relied on the order of ids.** Read: `law` (`laws`, `addresses`), `judgments` (`scan`, `reads`, `proceedings`), `policies` (`listed`), `standards` (`standardsWhere`, `editionsOf`). All page through `normsOfKinds` and hand its position back; none compares or sorts norms' ids, so they keep the order of declaring. `obligations` sorts its own ids and its events', never norms'; `analysis` reads single norms. `slice/basis` reads both forms already.

## Tests

- **Ported from the old code:** none. Its tests hold the counted id, which the canon now rules out.
- **Added, 3:** the old form read and never made (`start`); both lists paged past hidden norms, a hidden id refused (`reads`); the same for the search (`find`).
- **Changed because the contract says otherwise:**
  - `start`: `NORM_ID.form` is `opaque`.
  - `declare`: the id's pattern is sixteen letters and digits.
  - `find`, "each field orders an answer": three expectations with ties took the order of making for the order of ids. Ties are now expected by id, as `t144kd` says.
- **Set-up only, assertions untouched:** `binding` (the refusing reader knew the first norm by an id ending in 1) and `facts` (a row written before its norm needs the norm's id, so the test fills the store's draw; `world` gained `draws`).
- **Runs:** the package once, type check and tests: 175 tests, all passing but the last two above. Those two files were corrected and run again, 26 of 26 passing. The package type-checks, and Biome is clean on all five.
- **Not run:** the four layers' tests, since their code did not change, and the users' type checks, since no type changed. `ci` runs both.

## Contract changes

No signature changed.

| Item | Change and reason | Users |
|---|---|---|
| norms `NORM_ID` | opaque; the earlier form has a slug | `kernel/record` and `kernel/store`, by the declaration; no package imports it |
| norms `normsOfKinds` | the order is stated; a position is a norm the context may see | law, judgments, policies, standards |
| norms `normsIn` | the same | none in code |
| norms `openNorms` | the order of a look; a position of a hidden norm refused | `slice/find`, through `kernel/dimension` |
| law `laws`; judgments `judgmentsIn`, `ProceedingRead` | "in id order" is now "in the order they were declared" | none in code |
| policies `policiesInFamily`, `targetsOf`; standards `standardsByDesignation` | the order is stated, which it was not | none in code |

## Notices

Norms' twelve are those `b6-kernel-port.md` lists as ready to close. `ntyay36en` (`t144kd`) is met here in the test that had it wrong. The other eleven need nothing from this change. The layers' open notices were not taken, since their code is untouched.

## Decisions (technical)

1. **Order by when a norm was written, not by `declaredAt` and then id.** *For:* it is exact within one instant, and a norm declared while someone pages always comes later, so none is missed. *Tradeoff:* a position must be looked up, so one whose norm the caller can no longer see is refused, and they start again.
2. **Only the slugged earlier form is read,** since the grammar allows one earlier form for each kind. *Tradeoff:* `STD-2026-0001`, which this package wrote until today, is `id_malformed`. Nothing is installed, so no such id is held.
3. **The year stays in the id,** as in every opaque id. It tells when, not how many.

## For others

- **The coordinator:** `BELOW.md` ("To do", `STD`) and `integration-below6.md` ("In no unit yet", 1) can be marked done.
- **`substrate/norms`, seen and left, both older than this change:**
  - The walk's read of a norm's neighbours gives `write_order` as its position, a number that counts relations the caller may not see. Only `substrate/traverse` receives it, and it passes none on. An id would be safer.
  - `relationsOf` and `proposals` take as a position the id of a row the caller may not see. That tells someone who already holds such an id that the row exists.
- **Kinds still counted,** not examined here against `dcw5xt`: `ENT`, `REL`, `CTR`, `MSR`, `THEME`, `CHK`, and `GUD` (`slice/guides`). Whether a caller may be refused sight of one decides each.
- **Port #4's packages:** nothing to change. `slice/case-document` reads both forms.

## Questions

None.

## Fixes

After the blind verification (`b7-norms-verify.md`), 22 December 2026. All eight fixed, none rejected. This supersedes the "seen and left" items under "For others".

| id | outcome | why |
|---|---|---|
| V1 | fixed | The position after a page of neighbours is the id of the last relation answered; the write order is looked up from it and never answered. |
| V2 | fixed | `relationsOf` reads its position through `relationSeen` (`placeAfterRelation`), so a hidden relation's id is refused as one never made. |
| V3 | fixed | `proposals` reads its position through `proposalSeen`, as `time`, `money`, `obligations` and `organisations` already do. |
| V4 | fixed | The doc comment limits the refusal to the order of declaring; the case now also holds that, in a field's order, a hidden norm's position and an absent one's answer the same. |
| V5 | fixed | A case replays a norm under `STD-2025-0412-code-of-ordinances` and reads, lists, pages after, searches, relates and supersedes it. |
| V6 | fixed | `normsOfKinds` and `normsIn` cite `8vc2p7`; so do `openNorms`, `relationsOf` and `proposals`, which make the same promise. |
| V7 | fixed | The fixtures in `slice/basis` and `substrate/standards` name norms by opaque ids. |
| V8 | fixed | `POSITION_MALFORMED` is in `src/outcome.ts` alone, for both reads registered with `kernel/dimension`. |

**Contract changes,** in doc comments and citations only; no signature or code changed: `openNorms` (V4), `relationsOf` and `proposals` (their position and its refusal, V2 and V3), `normsOfKinds` and `normsIn` (citation). Users in contracts: none import `relationsOf`, `proposals` or `normsIn` of norms; `law`, `judgments`, `policies` and `standards` name `openNorms`, and need nothing.

**Tests.** Added: the pages of a norm's relations past hidden ones, by both reads (`sight`); the earlier-form norm (`reads`). Extended: `proposals` and `find`. The cases for V1 to V3 were seen to fail on the code before the fix (V2's by the same case as V1's, which stopped at V1's assertion). `substrate/norms`: type check and 177 tests, all passing. The three fixture files in `slice/basis` and `substrate/standards`: 35 tests, all passing, and both packages type-check. Biome is clean on all three.

**Left as they are:** many cases name an absent norm `STD-2026-9999`, which is not in the id's form either. Each asserts only that nothing is held under it.

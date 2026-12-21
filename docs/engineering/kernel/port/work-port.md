# Port report: `kernel/work` (level 3)

Mode REBUILD: the old tree has no router. Built from `y3drm9`, `p4f8rw`, `k45v2e` and the entries the contract cites, with the old `record-grammar/acceptance` and `steps` (proposals) read for reference. Branch `claude/kernel-work`.

## What was built

- `src/kinds.ts`: `declareWorkKind` (name grammar; the receiver's nature read again at run time), `parseWorkRequestId`, the drawing of request ids.
- `src/kernel.ts`: `createWork`, `bindWorkPackage`, `registerRoute`, `askForWork`, and the one `HandOver`.
- `src/uptake.ts`: `judgeUptake`. `src/grade.ts`: `machineConnectionGrade`.
- Lesson kept from the old code: the three forms of the one accepting act, the same for every kind. Not brought: the acceptance record's `by`/`at` and its machine-identity check (the receiving package's accepting op and ops' fences now), the shared refusal row and its words, steps' proposal tables.

## Tests

Old tests shown passing on the old code: `test/m/record-grammar/acceptance.test.mjs`, 5 of 5 (`node --test`).

- **Kept and ported (1 of 10):** acceptance R52 "every form, for any kind" becomes "for a kind that does not vouch, every uptake passes as given".
- **Dropped (9):** acceptance's frozen form list (the compiler proves `Uptake`), the `ACCEPT_MUST_REAUTHOR` row and its words and `where` text (two tests; words are the edge's), the record's field refusals (`by`, `at`, `kind`: the accepting op's record, not work's); `steps/proposals.test.mjs` (5): steps' own tables and counts.
- **Added (23):** kinds 4, uptake 1, grade 2, kernel 16. Every contract item and every refusal code (`work_kind_malformed`, `work_request_id_malformed`, `work_package_bound`, `work_kind_not_owned`, `work_kind_taken`, `route_registered`, `kind_not_asked`, `route_absent`, `run_not_members`, `assistant_absent`, `own_words_required`, and a route's own code passed through from both routes) is tested. 24 pass in plain Node; contexts are made through ops' `admitCaller`.

## Contract changes

None. Each `declare function` became `export const name: <declared type> = nameImpl`; no signature or doc comment changed.

## Decisions taken in building (technical, for the coordinator to fold under item 208)

- **Request id form:** `work-` and 32 lower-case hex characters, 128 bits from the randomness given. Unique by chance, not by a ledger: work keeps no state after startup, so it cannot remember ids. Tradeoff: no store dependency, at a collision chance of about 2^-64 after 2^32 requests.
- **One hand-over per kernel, not per request.** The member's route may keep a request durably and hand it over in a later call (another isolate), where the function given with the first request is gone. Tradeoff: the hand-over cannot check that a request is one work made; the assistant's route and the receiving op's parser see what it is.
- **Registration closes at the first request:** a later `bindWorkPackage` or `registerRoute` throws as a defect (`kr2j97`), as ops closes at its first admission.
- **A kind is matched by name, receiver and vouching**, not by object identity, for `kind_not_asked`; a look-alike with another receiver is refused.
- **What is asked is copied and frozen** into the request, keys defined (an own `__proto__` key stays a key), so the route keeps plain data the asker cannot change afterwards.
- **Defects throw `TypeError`:** a kernel, hold or kind not made by work; an authored receiver passed past the types; a route of no known kind; an uptake or link of no known form.
- **`bindWorkPackage` checks every kind before registering any**, so a refusal leaves the kernel as it was; a name twice in one list is `work_kind_taken` naming the binding package.
- **A machine-proposed reading linked by the source is B** (A capped, per `f5jk3n` and `ex1kd2`); every other link grades the same for a reading.

## Divergence from the old code, noted

The old acceptance let an owner refuse only `as_proposed` where accepting vouches, so an edit passed. The contract (`judgeUptake`, from `eg4sh8`) refuses `edited` too. Followed the contract: the canon decides what.

## Questions

None raised. The receiving op's class list is not checked: a receiver that does not admit the assistant's class would refuse the assistant's results at the door. Recommendation (technical): leave it to the receiving packages' tests, as no entry requires work to check it.

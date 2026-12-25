# w2-record: `kernel/record` after the split

`packages/kernel/record` has the contract that stood on paper, word for word, each function bound to its code. Beside it stand, as they were, the two sections that go up to `kernel/passages` in the next unit, each with one line that says so; with them the contract is 106,662 bytes, for that one merge. New are `openVersionReader`, `seenOutside` and `citedOutside`. The code of the two sections asks the record by those three alone.

## Met

- `kernel/record`: "its paper still stands for the next unit" and "how it finds its own from a hold" (whether the reader of versions was given is kept in the record's own object).
- `kernel/record`: "`restrictBundles` and `citedOutside` share one body, and `seenOutside` the predicate they use".
- `kernel/passages`: "how a call finds its readers": the two places, what is asked of them and in what order, and `heldFor` taken off a version before the passage reader is shown it, are done in the modules named below.

## Owes

- `kernel/passages`: what to move, unchanged but for its imports (`../contract.ts` becomes `kernel/record`, its own contract, and `found/passages` as now): `src/passages.ts`, `src/newer.ts`, `src/bounds.ts` and `src/outside.ts` of `kernel/record`. They use nothing else of its `src/` but `accept` and `refuse` of `outcome.ts`. The words of their errors begin with `record:`.
- `kernel/record`: once they are gone, its contract loses the two sections, `ExtentBounds`, `PassageRef` as an import and the four modules' bindings, and is then its paper bound; `docs/engineering/slices/splits/contracts/kernel-record.ts` goes then. `found/passages` leaves its dependencies and its `tsconfig.json`, though `test/workers/support.ts` names `ExtentBounds` for the passages' cases.
- `kernel/record`: `seenOutside` is proved by the case of `documentOutside` in `test/workers/restrict.cases.ts`, "a bundle stands outside by its own sight", and `citedOutside` by the one of `restingOutside`. As those go up, what they ask stays here, asked of the two items themselves. `test/workers/versions.cases.ts` stays.
- `edge/words`: `DocumentNotInUse`, `ObservationWithdrawn`, `PassageUnknown`, `PassagesUnreadable`, `NotCitableYet`, `StandsOutside` and the two `…ReaderRegistered` go from `kernel/record` to `kernel/passages` in `test/read.ts` and `test/unmet-types.ts` with the code. `VersionReaderTaken` stays.

## Must act

- `kernel/record` `recordRebuild` -> none: it now also gives a feed whose key the copy did not carry a new one, and is registered and called as before.
- `kernel/record` `wholeRestriction`, `purgedBundle`, `deleteBundle` -> none: their comments say more exactly what they answer today, and nothing they answer has changed; the fault of `slice/inquiry` with a purged thing has its notice (`n67v3w6ae`).
- `kernel/record` * -> none: the other items promise what they did, and the new ones are for `kernel/passages` alone, whose unit is next.
- `kernel/grammar` `readDocument`, `writeDocument` -> none: a number is written in digits however small or large, where some threw before, and one of more digits than any number holds is read as its text. Nobody is to change anything; the test of numbers that `kernel/record` made itself is gone.

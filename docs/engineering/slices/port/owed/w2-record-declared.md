# w2-record-declared: what packages tell the record as it starts

`packages/kernel/record-declared` has the code and the contract that stood on paper, each function bound to its code. Its words are the paper's but for one sentence of `RecordPlace`: no call leaves what is kept at a place changed (it said that no call changes it, which the record's guard against a row resolver asking again about its own row does while the resolver runs). `kernel/record` passes its 136 items on, and no user changes. The record's contract is just within the limit of 100,000 bytes, its head and two of its headings shortened for that; `kernel/passages` takes its own items out of it in the next unit of the family.

## Owes

- `kernel/record`: its paper (`../../splits/contracts/kernel-record.ts`) still stands for the next unit: `openVersionReader`, `seenOutside` and `citedOutside`, and the words its other items take there. `src/kernel.ts` has the record's one place; whether the reader of versions was given is kept there too.
- `kernel/passages`: its two readers are registered in the record still, and kept in the record's own object (`passageReader`, `newerDocuments` of `Kernel`), which goes with them. `standsOutside` tells a row's kind by `rowKinds` already.
- `edge/words`: the words of `uses_unreadable` stand under `kernel/record-declared`. `kernel/record`'s own vocabulary leads to them, because three places of `ui/document` and `ui/find` ask for the words of a document held out of use by that package's name.

## Must act

- `kernel/record` * -> none: what is passed on now from `kernel/record-declared` promises what it did, under the same names, and nothing else has changed.
- `kernel/record-declared` `RecordPlace` -> none: `kernel/record` alone uses it, and its guard already leaves what is kept there as it was.

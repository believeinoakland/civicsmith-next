# w2-record-declared: what packages tell the record as it starts

`packages/kernel/record-declared` has the code and the contract that stood on paper, word for word, each function bound to its code: 63,919 bytes. `kernel/record` passes its 136 items on, and no user changes. The record's contract comes to 100,169 bytes, just over the limit, until `kernel/passages` takes its own, which is the next unit of the family.

## Owes

- `kernel/record`: its paper (`../../splits/contracts/kernel-record.ts`) still stands for the next unit: `openVersionReader`, `seenOutside` and `citedOutside`, and the words its other items take there. `src/kernel.ts` has the record's one place; whether the reader of versions was given is kept there too.
- `kernel/passages`: its two readers are registered in the record still, and kept in the record's own object (`passageReader`, `newerDocuments` of `Kernel`), which goes with them. `standsOutside` tells a row's kind by `rowKinds` already.
- `edge/words`: the words of `uses_unreadable` stand under `kernel/record-declared`. `kernel/record`'s own vocabulary leads to them, because three places of `ui/document` and `ui/find` ask for the words of a document held out of use by that package's name.

## Must act

- `kernel/record` * -> none: what is passed on now from `kernel/record-declared` promises what it did, under the same names, and nothing else has changed.

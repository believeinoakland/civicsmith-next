# w2-passages: `kernel/passages` gets its code

`packages/kernel/passages` has the contract that stood on paper, word for word, each function bound to its code, and the four modules that answer it, moved up from `kernel/record`. `kernel/record`'s contract is its paper, whole (89,053 bytes). Both papers are out of `splits/contracts/`, and no user of the 25 items changes.

## Met

- `kernel/passages`, of `w2-record.md`: "how a call finds its readers", "what to move", and of `w2-record-contracts.md`: "the passages' cases of `kernel/record`'s tests go with the code".
- `kernel/passages`, of `w2-record-declared.md`: "its two readers are registered in the record still".
- `kernel/record`, of `w2-record.md`: "once they are gone, its contract loses the two sections", and "`seenOutside` is proved by the case of `documentOutside`": the record's tests now ask `seenOutside`, `citedOutside` and `openVersionReader` themselves.
- `kernel/record`, of `w2-record-declared.md`: "its paper still stands for the next unit".
- `edge/words`, of `w2-record.md`: the eight types that go from `kernel/record` to `kernel/passages`.
- `kernel/passages`, of `w2-record-contracts.md`: "`tools/template/README.md`, point 4".
- `kernel/passages` (`5x2y68`), of `w2-record-contracts.md`: its last sentence on passing on is gone from the canon, and its list of keys is the canon's.

## Must act

- `kernel/record` `readPassage` -> `substrate/entities`: two comments of its contract and its `CLAUDE.md` call it `kernel/record`'s; it is `kernel/passages`'. No code changes.
- `kernel/record` `standsOutside` -> `substrate/ties`, `substrate/analysis`: comments of their contracts, and the `CLAUDE.md` of `substrate/ties`, call it `kernel/record`'s; it is `kernel/passages`'. No code changes.
- `kernel/record` `restingOutside` -> `intake/capture`: a comment of its contract calls it `kernel/record`'s; it is `kernel/passages`'. No code changes.
- `kernel/record` `registerPassageReader` -> `slice/content`, `found/passages`: comments of their contracts (`slice/content`'s start and `passageReader`; `found/passages`' check of an extent) say that `kernel/record` is given the passage reader and asks it; it is `kernel/passages`. No code changes.
- `kernel/record` `NotCitable` -> `kernel/ops`: the comment of `RefusedWhy` says that `kernel/record` answers why a document cannot be cited now; `kernel/passages` does, and `kernel/record` still answers why one is held out of use. No code changes.
- `kernel/record` `NewerDocument` -> `substrate/norms`: the comment of `PassageStanding` calls it `kernel/record`'s; it is `kernel/passages`'. No code changes.
- `kernel/record` `readPassage` -> `substrate/time`, `substrate/ties`: the `CLAUDE.md` of each says that every act that cites asks `kernel/record` first; of a passage it asks `kernel/passages`. No code changes.
- `kernel/record` * -> none: the 25 items stand in `kernel/passages`, from which every user takes them already, and the others are as they were.
- `kernel/passages` * -> none: each item has the name, the signature and the promise it had when it was passed on.

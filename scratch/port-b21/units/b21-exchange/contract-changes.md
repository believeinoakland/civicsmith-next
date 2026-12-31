# `found/ai-exchange`: where the contract differs from `paper.md` §1 and `paper-read.md`
## In its first push (for the writer of `found/ai-jobs`)
1. **`Later.told` stands on the `Later` itself** and no longer in what `asks` returns, since the state's `mark` has to cover it (`paper-read.md` §3.2) without the question being made. `asks` returns `{ said, elements } | null`.
2. **Counts of repairs, not lists** (`Repairs = { [R in Repair]?: number }`), in `Version`, a round and `Counts`: a hostile reply with 100,000 fields would else put 100,000 words into the state. `Job.mend` still returns a list.
3. **`Version.keeps`:** the version from which the program kept parts, so that `putRight` still counts what was put right in those.
4. `Job.asks` gives a `string`. `Counts` is `{ made, ended, tries, codes, repairs }`. `kept_as_it_stood` is a `Repair`, but neither a `FormRepair` nor a `SourceRepair`. `CODES` isn't exported.
5. Said of values, so that a check needs no guard: a `sentences` value is always a list, a `text` always a text (or `null` with `orNone`), a `parts` value always has all its parts; a `choice` is `null` where nothing usable came. An element without any usable answer isn't in `Values`.
6. `known` and `cite` are asked of any text that a reply holds: look in a `Map` or a `Set`, never in a plain object.
## After the first push (commit 2): comments only, no type changed
1. `orNone` is for a part alone: an element that is `null` has no answer, and isn't in `Values`.
2. `mend` is asked of the elements of a `Later` too, and an answer put right once comes back the same.
3. A list that `Later.takes` gives with an id that this reply didn't answer isn't taken.
4. `check` never gives `held_against_proof`.
## What a job must keep to, and no type says
`asks` and `check` are asked again and again of the same state, and must come out the same to the letter: the message that waits is made anew each time, and a state whose message comes out otherwise is begun anew. A `Later`'s own message ends in `formOf(elements, "first")` or a form of its own.

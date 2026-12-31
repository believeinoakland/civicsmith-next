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

## By the first reader (no type changed)
1. **`inLine` leaves out signs that nobody sees** (`\p{DI}`) where it made a space of them: "per\u200bmit" is now "permit". In `found/ai-jobs`, `test/laid.test.ts` expects `"a per mit."`: it has to be `"a permit."`.
2. `standsIn`: "30" doesn't stand in "30.5", nor "300" in "1,300". Parts of a day as "26.2.2041" do.
3. One text in place of an answer's parts is the first part's only where no other part (texts aside) could be it: else `not_offered`. "same" for a label is read as before.
4. An element whose whole shape is `text` has no answer (`left_out`) where `null` or an empty text came. In a part it is `""` as before.
5. A sentence's number is never a bare decimal ("3.10").
## By the second reader (no type changed): see `base-changes.md`, 4

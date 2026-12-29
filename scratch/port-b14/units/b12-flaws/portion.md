Found by the reading of pull request 1211 (slice/plans); by reading, no run was made.

What goes wrong: a phase waits for the first occurrence of a duty that rests on a portion of a law, and that portion alone ended before anything set the duty running. No occurrence says so, and nothing else does: the phase waits for ever without a word, on the page and in the item `plan_source_ended`.

Where: `src/phases.ts` asks `normEnded` of `substrate/obligations`, which asks of the whole norm. Where the whole law ended it is told.

What to do: ask whether the portion the duty names has ended. That wants an answer by portion from `substrate/obligations`, which is to be looked for there first.

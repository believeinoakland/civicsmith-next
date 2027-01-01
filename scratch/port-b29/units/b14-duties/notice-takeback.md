A match made by mistake can't be taken back. Read in the code of `main` on 29 December 2026; nothing was run.

What goes wrong: `matchOccurrence` takes one of an event, an exception or a payment, and refuses a call with none of them (`src/matching.ts:51`). So a member can put another event in the place of a wrong one, and can't say that none met the duty after all.

Example: a member chooses a letter of 20 February as the report that a court ordered by 1 March. It was about something else, and no report was filed. The duty reads "met" for good. Withdrawing the whole duty is the only way out, and then it is asked of nobody.

What it breaks: `nee22w`, a match is "correctable by a later act that keeps the earlier one".

Nobody meets it before a page sends a match (`n6fm377m1`).

What to do: a call with none of the three takes back the match that the caller sees govern, with a reason, and keeps it. It names what it takes back, so that a match which the caller can't see stands for whoever can. Drawn in docs/engineering/slices/port/owed/like-cases-duties.md, with its contract in docs/engineering/slices/contracts/like-cases-duties.diff.

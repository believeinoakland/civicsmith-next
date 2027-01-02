# P2, B: reading f723e461b0 with fresh eyes (the fourth reading)
NO TEST WAS RUN. **Nothing of weight 1 or 2, and nothing mended:** f723e461b0 is right as it stands, and no commit of B is unread now.

| The days say that the letter is | Edition, who sees all | Edition, who sees less | A letter, before it goes |
|---|---|---|---|
| older, by the open days and by all held | `not_after` | `not_told`, if a day is kept from them | nothing; "may have been put right" to one whose own days differ |
| older by the open days, left open by a paper of ann's | ann `order_untold` | bo `undetermined` | may have |
| older by ann's paper alone | ann `order_untold` | bo `undetermined` | ann nothing; bo may have |
| later, or of the same day | as before | as before | as before |

- **`isUndoingBefore`** needs both sights to say "earlier". Its two callers: `over.ts` (the project's sight) and `cures-beside.ts` (the whole record; what the call itself sees differently comes by `withheld` first). The contract's comment, the rule "what goes with a breach outside a case" and the table in `over.ts` all say what is done.
- **`isDateWithheld`** compares three answers. Who reads `withheld` of a cure: `over.ts` (by `Showing`) and `cures-beside.ts`, no other. A cure that stands reads as before.
- **order-told, by hand.** First case: `apart` is 0 (the cure stands for all), 1 (one day: undetermined, nothing withheld), 0 (1 September: both sights older). The one event that ties the letter to the office is found by its kept id, so the later act's day doesn't hide it. Second case, after `placedAt` 1 September and ann's paper of 4 August: of an event's dates the latest chosen governs, and for bo the latest chosen that he sees (`datedInOrder` of substrate/time), so bo and the project read 1 September, ann and the whole record 4 August: `order_untold` and `undetermined`, as the case expects. Without the mend ann would read `not_after`. "4 August 2024" stands in the paper's words, so the day counts. Third case: unchanged.
- `successesOf(w)` is taken inside the running world there: `world` started it before (`starts = successesOf`), as in told-until and joined-cure.

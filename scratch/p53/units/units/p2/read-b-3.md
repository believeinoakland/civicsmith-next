# P2, B: reading bcb7605a08, 98cf19eba2, d399a2c818 with fresh eyes
NO TEST WAS RUN. Type checks (nice) pass for slice/breach-effects and success-records, tests with them; biome passes. Mended in f723e461b0, which nobody but this reader has read.

## 1. My own table, by the types (`CureShown.because`, `withheld`; `OutcomeOver.why`)
"All" sees all that is held; "less" sees the cure, but a day is kept from them; "none" doesn't see the letter or the later act. Draft: `whyOver`. Letter: `apart` of `curesBeside`.
| What fell | Edition: all | less | none | Draft | Letter |
|---|---|---|---|---|---|
| a letter, its day the act's own or unknown | order_untold, open | undetermined, same key | null | order_untold | may have been put right |
| a letter, older by what all the project sees AND all that is held | not_after | not_told, same key | null | order_untold ("don't show any more", true) | **was: may have; now: nothing** |
| a letter, older by the project's days; a hidden paper leaves it open | **was not_after, untrue for who sees the paper; now order_untold** | **was not_after; now undetermined** | null | order_untold | may have |
| a letter, older by a hidden paper alone | order_untold | undetermined | null | order_untold | nothing to who sees it; may have to the other |
| a later act, earlier by all held, or the very same act | not_after | not_told | null | order_untold | was: may have; now nothing, unless a day is withheld |
| days that no longer tell of a later act | stands | nothing | null | holds | stands beside |
| the letter isn't told as the office's own | not_the_office, open | (nothing is withheld) | null | not_the_office | may have |
| its event withdrawn | event_withdrawn, to who could see that | the same | null | event_withdrawn | breach not stated |
| the letter removed for good | document_removed | undetermined | null | over, shown no more | may have |
| joined events | by the id by which the letter's own word came | the same | null | | |
| link ended | link_ended | not_told | null | cure_ended | nothing |

## 2. Each guard that was taken out
| Guard | A path by the types that still needs it? |
|---|---|
| `isLinkedSince` (eyes.ts) | no. A link needs `ownBy` by the linker's sight, an attestation whose dated fact and passage are both the letter's. Who sees the letter sees it. Linked while the letter was limited and opened since: then the word is open too |
| last clause of `isCarriedSince` | no. It asked for `not_the_office` to the call and not to the whole record: only where the letter's own word is out of the call's sight, and then `cureSeen` is null already |
| `isSince` for a letter (cures-beside.ts) | no. A letter limited to others falls to `isSeenByAll` and is told apart |
| `shownIn` of `undoingOf` | nobody else read it |

## 3. `not_after`
Every switch over the reasons: `LEFT_OPEN` (late.ts, not in it: right), `OPEN` (over.ts, not in it: right), the vocabulary of edge/words (typed over the union, so complete), `outcome-over.cases`. No screen lists them. The words are true of both kinds, the very same act included.

## 4. Findings
| | Weight | What | Mended |
|---|---|---|---|
| A | **2, public, of an office; narrow** | `isUndoingBefore` went by the project's days alone. Where the paper by which the act's day goes now is one that only some owners see, and leaves the order open, every owner, those too, was told "The record shows now that ... didn't come after it", and asked to say in public that the team stands by the undoing no more. Both must say so now | f723e461b0 |
| B | 3 | The member with less read no `withheld` on that cure, though a day was kept from them (`isDateWithheld` compared "later or not" alone); the contract of `CureShown.withheld` asks for it. It compares all three answers now, by which both owners owe one entry | f723e461b0 |
| C | 5 (left-b 4) | The letter's "may have been put right" where the days show that what was linked is the older | f723e461b0 |
Nothing outside, so no notice. Tradeoff of A: who sees only the open days reads "undetermined" where these alone would say older, and so learns that a day is withheld, as the cure's own page says by rule.

## 5. Cases, traced by hand
The seven rewritten ones hold as they stand: joined-own (2), withdrawn-removed (2), line-told, withdrawn-holds, withdrawn-since. order-told: all three hold; the first has a letter's answer more, the second the case of finding A (open days 1 September, ann's paper 4 August; of the days hidden from bo the next chosen governs for him, `datedInOrder`). New acts, `placedAt` and `askForDate`, are those the case had already. breach-effects cures.cases 247-256 (the one that holds `withheld`) reads the same after B.
Held against read-b-2.md: its decisions in 1 and 2 stand; its row "alike to all" for `isUndoingBefore` was finding A.

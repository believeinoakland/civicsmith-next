# An act undone, carried to a case: each state, what the case says, who is told
Judged by the whole record and by what may go, so alike for whoever prepares. The breach is stated in every row in which its rule is chosen and reads not_followed.
| State | Judged in | The case says of the undoing | Told |
|---|---|---|---|
| All holds | undone.ts `undoingIn` | the words, the day, the document listed | - |
| The breach's rule isn't chosen, or reads otherwise by what may go | `isOfBreach` | nothing | breach_not_stated, to who sees the cure |
| The document may not go (limited, held, unlawful, not looked through where that bars it) | `mayGo(document, null)` | nothing; it holds back nothing of the breach | the same |
| Only passages of it may go (a paid text) | `asCarried` null (`isKept`) | nothing | the same |
| Its copy is still to come | `asCarried` "waits" | the case waits; the document is brought, so that a copy is asked for | the want of a copy |
| The copy covers the day, or all of the passage | `givesAlone`, a letter or figure left | nothing | breach_not_stated |
| The copy covers something else in the passage | - | stated, the cover in sight | the publisher reads it before signing |
| A machine read it and nobody checked | `wordsHeld` "machine" | nothing | breach_not_stated |
| Dated by a month or a year, by two days, on or before the last day of the act; or the rule knows no day of the act | `undoingHeld`, `undoingIn` | nothing | breach_not_stated |
| No capture letter | `listed().copy` null | nothing | breach_not_stated |
| Its document was removed for good | `isShownNoMore` | nothing | shown_no_more |
| The link was ended, or no longer the office's own, or the order isn't told | `outcomeStands`, `outcomeRefused` | nothing | over |
| The breach rests on a held finding | `outcomeStands` null | nothing | waits_for_publication |
| Whoever prepares may not see the document | `#isKept` | nothing yet; the case waits for an owner who may | in_your_sight, which names nothing |
| A member who may not see the document asks what waits | `outcomeSeen` by `cureOf` in their sight | - | nothing at all |
A held case is void once the words, their being checked, or the day moves (moved.ts, sealed).

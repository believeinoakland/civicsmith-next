`readNormAnswers` works an outcome out for the first and the last day that the act's documents give, each a day of the zone of the list's place (rule: the day of the act), and tells neither the days nor that zone. No other op does: `readEvent` gives the event's `when` by the attestation that governs, which this contract says the outcome doesn't go by, and `daysOfAct` is internal and counts in the team's zone.

So whoever shows an outcome can't say of which day it is. An act held as an instant, `2026-03-11T04:30:00` in UTC, is of 10 March in Oakland; the assistant's panel (`ui/ai`, `dayOf` in `src/stated.ts`) can only show that instant with its time. Where two documents give two days, or none is known, it can't say that either, though the outcome may turn on it. `ui/matter` meets the same.

What is asked: `NormRead` tells the act's first and last day as the outcome was worked out, and the zone or the place they are days of; `null` where no day is known, or where no list gives a place; and, as the rest of the read does, `null` where a document that gives a day is withheld from the call, with `withheld` saying so. `actHeld(...).days` and `list.zone` hold both already. No promise of the contract fails today, so this is no flaw: it is something the contract doesn't give yet.

Raised by Port B #9, from claude/sm-b9-panel.

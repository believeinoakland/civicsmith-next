# From reader D, for pr.md (reader C edits it)
Takes in read-b.md's "For pr.md". Each stands in place of the ruling of that number.

- **Ruling 12:** "A payment dated by an event that was withdrawn has no day, and is dated neither by its accounting period nor by a later event that it concerns: the duty it met is undetermined, and an amount of a debt stands in no row of its schedule (`no_dated_event`). Where another part of the payment is surely still to come, the duty is overdue as before. *Tradeoff:* the payment has to be matched or recorded anew where nobody brings the event back."
- **Ruling 14, last two sentences:** "The measure of lateness counts no case as late in an instance that holds a withdrawn item in the late stage, for everybody alike; a withdrawn meeting leaves the others counted. *Tradeoff:* one withdrawn item of the late stage leaves every late case of that instance untold until it is taken out."
- **Ruling 16, add:** "It goes by what each reader saw: whoever never saw the event is told of the calculation as before. Only what was withdrawn since the calculation was made counts."
- **Ruling 17:** "its two users keep or count by it alone" -> "its one user, the calendar's scan, keeps by it alone".
- **New, 23** (21 in read-b.md, a number since taken): "A duty set off by an event that was withdrawn is gone, with the changes recorded of it, until the event is brought back; the duty doesn't say so, the event's page does. *Tradeoff:* who withdraws the event takes the duty out of sight, lateness and all."
- **New, 24, only once from-d-ids-seen.patch is in:** "What was matched to a duty before its event was joined with another goes on counting for whoever could see what was withdrawn of that event, so that no duty is overdue for it."
- **New, 25:** "An amount tied to an award or a change order that was withdrawn counts no more as committed, and is told apart. *Tradeoff:* what was paid may read as more than what was committed until the event is brought back or the amount is tied anew."
- **Until the patch is in, ruling 4 isn't wholly true**, and the description can't claim it.
- Sizes: `substrate/analysis`'s contract stands at 99,994 bytes too.

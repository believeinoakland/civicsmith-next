# What rests on an event that was lost (B withdrawn for Bo, A joined into it since)
One helper: `eventLost` of substrate/time. Each state asks it beside its own `seesEvent` (`isLost`), which stays "no": a place that
isn't mended errs to "not there" and never to A's day or id.

| Who | Before the joining | Now | After |
|---|---|---|---|
| norms, a bound at B | stated, B, no day: undetermined, `eventUndated` B | not stated | `{stated: false, removed: [], withdrawn: true}`: undetermined, `noVersionDecides` [the norm] |
| norms, a relation from B | there, undated | not there | there, `effective` null (a temporal one has none else), undetermined |
| norms, an override until B | may be over, undetermined | not there | there, `until {withdrawn: true}`, its end undetermined |
| norms, enactment at B | B, which decides nothing | none | none (the contract has it so for one not seen) |
| norm-binding, adoption at or from B | `date_undetermined` | not there | there, `act`/`from` `{withdrawn: true}`, `date_undetermined` |
| norm-binding, reliance for B | `date_undetermined` | not there | there, `decision` null, `date_undetermined` |
| obligations, forceBehind | B among `withdrawn` | none: overdue | the kept ids (`normEvents`, `factEvents`) asked `isLost`: undetermined |
| analysis, a calculation by B | there, doesn't say that it was met | not there: overdue | there, `withdrawn` holds B, for the package that asks alone |
| analysis, countsByWithdrawn | B | none | B, the same way |
| datasets, a table | there | not there | there where B is no row of it; else withheld |
| organisations, a line bounded by B | there, its bound with no day | not there | there, the bound not stated, by which it can't be told either |

Why not `boundNotStated`: slice/following reads from "end" that a policy had begun and stands. `noVersionDecides` says only that it can't be told.
Why `withdrawn` on the bound: "not stated" alone is told of a text that says nothing, and of one kept from the call, by which a
known-through record decides. By this one nothing decides.
Not by this: a detail's part, a proposal, or a table's row that names B stays withheld, since its words would have to be changed.
A table's key is the hash of its rows, so a row can't be shown with its event left out. What it would take: a doubt for a duty
measured by such a table, told without the table (about 60 lines in analysis and datasets).

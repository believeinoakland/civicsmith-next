A rule judged by a whole norm reads in force though a portion of it was repealed, amended or overridden by the day of the act. Found by reading the code on main and on claude/ui-action, not by a run.

`forceOn` (src/list.ts) asks `inForce` of `substrate/norms` with `path: null`, which leaves the portions out, rightly, since it says whether the law is in force; and `displacing` returns nothing where the pair has no portion. The rule asked may lie in that very portion, so an act can be told as "not followed" falsely.

To mend: of a pair with no portion, where a temporal relation or an override stands on any portion of the norm by the act's days, it isn't known whether the rule stood so.

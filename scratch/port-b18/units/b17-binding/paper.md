# On which days it is asked whether a rule bound an office (norm-binding's part of n98e54kzd)

By reading; nothing was run. Branch claude/sm-b17-binding, on claude/sm-b17-why-rest.

## The rule
Whether a norm binds an office may turn on a day by four things: a line by which the office is part of another; a record of it as outside;
whether the norm, or one that incorporates it, was in force; whether each law that imposes one of these was. The first two are in
`BindingTurnsOn.days` already. The last two come in now. So: **every day on which one of the four may turn, and the day before each.**
Asked on the first day, the last and these between, where two answers differ it can't be told.

An adoption gives no day. It only ever begins to hold (not begun, perhaps begun, begun), and nothing takes it away again but one of the four.
So within a stretch in which none of the four turns, what comes of it shows at the stretch's end. That is why the end must be asked,
which is the day before the next turn. A reliance turns on no day.

## The days
In `bindingTurnsOn`, for each norm that leads to the one asked about:
- `inForceTurns` (`path: null`) of that norm, and of each of its `laws`, each by itself;
- as today, the turns of its lines and of its records of being outside;
- and, in one place for all, the day before each. Until now that stood for the outside alone (`outsideTurns`), which now gives turns only.
What is no calendar day (the day after 9999-12-31) is left out first, since no day before it can be reckoned.

`versionInForce`, by which `binds` reads force, is asked of the whole norm, so `path` is `null`. `inForceTurns` holds a few days more
(other versions): a needless day changes no answer. Sight is the call's own, by the functions that `binds` reads by.
Every known-through record gives a day, so an answer from which one is left out is right as well.

## Who reads them
- slice/norm-answers `daysBinding` (list.ts, then.ts; on claude/br-every-day `daysInForce` too, for a norm that overrides), and
  slice/case-checks `boundOver`: both by `daysToAsk`. Not a changed line; they ask on more days and become less firm, never firmer.
- slice/determinations leaves `days` out of what it pins (norms.ts, on main since #1304), so no document's day is kept. success-records
  reads the facts, laws and events alone.
- substrate/obligations, analysis and standards ask `binds` of one day; nothing to do.

## The form
Unchanged: more days in the same field, and its comment. So it isn't agreed anew with Port; it asked for these days itself (1268).
The comment says also that a day is never kept or shown, as `inForceTurns` says.

## Cases
| Act "in 2024" | Until now | Now |
|---|---|---|
| Two laws impose the rule, to 31 March and from 1 July | binds | undetermined |
| A law imposes it from April to June, the office else outside | asks nothing | undetermined |
| A law known in force through March, an adoption from June | binds | undetermined (April and May not known) |
| Two bylaws take the rule in, one after the other with a gap | binds | undetermined |
| The office is outside; it adopts the rule on 30 June, its last day | asks nothing | undetermined |
| Two laws, one ending the day before the other begins | binds | binds |

One new test file asks each on every day of the year, and holds that no answer is given on a day that `daysToAsk` doesn't also bring out.
Old cases to bring up to date: the exact `days` in binding.cases.ts (one) and held-to.cases.ts (two).

## Found beside it, not mended here
An imposition names the portion of the law that imposes (`by.path`), but `binds` asks whether the whole law was in force. Where that
section alone was repealed, the rule still reads as binding. To be raised as a flaw notice on `substrate/norm-binding`.

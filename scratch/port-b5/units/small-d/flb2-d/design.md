# flb2-d: whose body a count is for

1. `RuleQuery.level: OfficeLevel | "unknown"`, required; `officeLevels` / `OfficeLevel` are the five levels that `Profile` names (`lawLevels` lacks `district`). It stands in `RuleHead` too, so the trace says for whom it was counted. `DueQuery`'s rule form takes it through `RuleQuery`; a dependency has none (it starts from an act).
2. A venue's cutoff and receipt rule hold: `yes` where its `bodies` have the level or it states none; `no` where they lack it (the count is from the day given); `open` where the level is unknown, unless the bodies hold every level that the kind's laws bind (Profile's own rule).
3. `open`: both readings, by the package's own form (`candidates`, `anchorDay` as a pair), with a new note `receipt_rule_open`. Same due day by both: one date.
4. `start_delay`: anchor days run from the receipt to the last day the count may start; trace `startDelay` {days, count, when, citation, from, to}, note `start_may_be_later`. Bad form, or on a rule of hours: `rule_invalid`, `rule_start_delay`.
5. Two starts always for FOIA: a day passed over is traced once; `extension_start_open` only where the rule itself leaves the start open, not where the due day is uncertain already.
6. That a rule binds a body of the level stays the caller's (`Profile`: slice/action-dates leaves such rules out); said in the contract.
7. Users: recognisers, calendar (level from the profile's counterparties by the office's name or body, or a venue's one level), obligations, edge/words (new codes).

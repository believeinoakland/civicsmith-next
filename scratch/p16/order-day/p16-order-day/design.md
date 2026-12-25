# A day that a law or an order states, and one that a report recommends

## Types
found/civil-time
  StatedBy = "law" | "report" | "body" | "team"        whose a stated day is; law = "a law or an order" (f1g411, xvngna)
  DueSetBy = {rule, lawSet true} | {rule, lawSet true, statedBy law} | {commitment, false, statedBy body|report}
           | {window, false, statedBy team} | {dependency, false}
  setBy(asked: {basis rule, statedBy? law} | {basis commitment, statedBy? report} | {basis window} | {basis dependency}) => DueSetBy
  DueQuery += {basis rule, statedBy law, date, citation} ; += {basis commitment, statedBy report, date, citation}
  StatedTrace: basisKind rule|commitment|window ; + statedBy
  DueAnswer: counted rule as it was ; stated rule: StatedTrace ; commitment/window + statedBy ; undetermined/refused & DueSetBy
substrate/calendar
  DueAsk += {basis rule, statedBy law, anchor {at}, cites} ; += {basis commitment, statedBy report, date, cites}
  NothingOwed = {nothingOwed} & DueSetBy
substrate/obligations
  DueBasis += {basis rule, statedBy law, date|null, cites} ; += {basis commitment, statedBy report, date|null, cites}
  Derivation + statedBy? (absent where counted), basis/lawSet/statedBy copied from the occurrence's own due
  StatedDayRefused = "stated_day_refused" on declare, revise, accept, propose

## Points
1. One holder: setBy (civil-time) alone works out kind, whose and lawSet. due, calendar's settled answers and
   obligations' undetermined ones take it; Derivation copies the answer. No `=== "rule"` for lawSet elsewhere.
2. Four kinds stay. statedBy stands beside the kind on every answer about a stated day (refused, undetermined, nothing owed too)
   and in the trace. Absent on a counted one, so `"statedBy" in` tells the two apart and counted answers are byte for byte as before.
3. The report's day: commitment, statedBy report, lawSet false. rule would call it law's (fgdedr); window the team's; dependency has no
   event. commitment is the one cited stated kind that sets no law. The canon calls it "the body's own": question for Bob on f1g411.
4. What is asked of the source, on the whole of the fields (declare, revise, accept, propose):
   law: source norm or court whose norm's kind is statute, regulation, ordinance, court, agency. Never a clause (008vds), a policy,
   a commitment, a standard, practice, dependency, recommendation. report: source recommendation. Else stated_day_refused.
   A proposal whose norm is itself still proposed is judged by that proposed norm's kind, and again at uptake by the norm held.
   That the passage states the day is the member's to say, as of every citation.
   The body's own date (commitment) may still be held under any source: a body may state its own day under an order.
5. date null = the trigger's own, as for commitment and window.
6. Event canceled: nothing owed, told with setBy. Put off: undetermined where date is null; a day stated stands. `"date" in due`.
   The order no longer in force: the day and lawSet stand; InForceRead beside it says it isn't in force (as for a counted rule).
7. Places by name: passagesCited `"cites" in due`; entitiesNamed `"office" in due`; ruleHeld `"rule" in due`; timedFromTrigger
   `!("date" in due) || date null`; askOf each case; dueOf by setBy; find: `basis` keeps four, new closed field `stated_by`,
   shown so that a report's isn't read as the body's own; model-uses both; copy: fields are JSON of the version, whole.
   calendar: parser by exact keys; factsDue skips what has no rule/lead; rulesDue skips what has no rule.
8. Users: slice/following takes Extract<DueAsk,{basis:"rule"}>["anchor"]: the law's ask names its day as `anchor: {at}`, so the
   extract keeps its type. slice/action: DueAsk in a union, compiles. DueAsk["basis"] keeps four, so ui/subjects' record stands.
9. ui/subjects: due-working: the counted steps only for a rule not stated; what sets it: the code's words for law and report;
   due-date: the passage by "cites" in due.
10. words: StatedBy in civil-time's vocabulary; obligations takes them from there; refusal stated_day_refused.
11. Met on the way: a lead that is an amount ({amount, count}) is refused amount_held by the net for sums of money: mended.

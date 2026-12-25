import re
p='src/overdue-now.ts'; s=open(p).read()
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep('''through backward, a stretch of days at a time, and only until those found are sure to come before all that is left.
''','''through backward, a stretch of days at a time, and only until those found are sure to come before all that is left, or
// the call has gone through as many as one call takes, and its page then ends where it has got to.
''')
cut('const DAY_MS','/** An obligation\'s trigger as','''const DAY_MS = 86_400_000;
/** The first stretch of days gone through at once, and the longest: each is twice the one before where that held few. */
const STRETCH_DAYS = 31;
const STRETCH_MAX = 124;
const STRETCH_FEW = 100;
/** How many instances of triggers a call goes through before it ends its page where it has got to; a stretch counts as
 *  one more, so that many obligations with nothing to derive end a page too. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
const LOOK_MAX = 200;
/** How far ahead of the day a trigger is looked for whose due date comes before it, in days: two years. */
const AHEAD_DAYS = 731;
/** How many days a due date counted from a day alone may lie off one counted from an event of that day: by its hour, by
 *  a time that starts only on the next open day, or by offices that close on other days. */
const MARGIN_DAYS = 14;
/** How many days further on a due date is looked for that bounds the earlier ones, where none is counted from a day. */
const FURTHER_DAYS = [0, 30, 120, 360];

/** The days whose triggers one text of a rule counts: those before `before`, or from `from` on. A later trigger is never
 *  due earlier among them, though it may be under the text that follows. */
type Text = { readonly from: string | null; readonly before: string | null };

''')
rep('''/** An obligation's trigger as it is gone through: the days''','''/** An obligation's trigger as it is gone through, over the days that one text of its rule counts: the days''')
rep('''  readonly inForce: InForceRead;
  readonly from: string;
  readonly seen''','''  readonly inForce: () => InForceRead;
  readonly text: Text;
  readonly from: string;
  readonly seen''')
cut('/** The moment at which what a trigger on the day starts','/** Goes one stretch','''/** What a due date counted from the day comes to: the moment it passes, `null` where that is not to be told of a day
 *  alone; and, where it can't be counted for a reason that is not the day's own, that reason. */
type Counted = { readonly passed: number | null; readonly why: string | null };

const NOT_COUNTED: Counted = { passed: null, why: null };

/** What is counted from the day as a day; or from its noon, where a rule counts hours and a day gives it none. */
function countedOn(state: ObligationsState, ctx: CallContext, fields: ObligationFields, day: string): Counted {
  const { due } = fields;
  const zone = state.zone();
  let counted = NOT_COUNTED;
  for (const when of [
    { value: day, precision: "day", zone },
    { value: `${day}T12:00`, precision: "minute", zone },
  ] as const) {
    let answer: DueDate;
    // Calendar counts a lead before an event it holds alone, so here civil time counts it back from the day.
    if (due.basis === "dependency")
      answer = civilDue({ ...due, lead: due.lead as Lead, precedes: when, jurisdiction: state.jurisdiction() });
    else {
      const ask = askOf(fields, { kind: "date", ref: day, when, label: null });
      if (ask === null) return NOT_COUNTED;
      const read = dueDate(state.calendar, ctx, ask);
      if (!read.ok) return { passed: null, why: read.code };
      answer = read.value;
    }
    const isOfDay =
      "undetermined" in answer && (answer.code === "anchor_undetermined" || answer.code === "rule_not_applicable");
    const why = "undetermined" in answer && !isOfDay ? canonical([answer.code, answer.why]) : null;
    counted = { passed: passedAt(answer), why };
    if (!("undetermined" in answer && answer.code === "anchor_undetermined")) return counted;
  }
  return counted;
}

/** The moment at which what a trigger on the day starts comes overdue, or `null` where that is not to be told of a day
 *  alone, or the day is so near the other text's that it may be counted by that. A later trigger's is never earlier. */
function passedOn(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  { from, before }: Text,
  day: string,
): number | null {
  if (before !== null && day >= addDays(before, -MARGIN_DAYS)) return null;
  if (from !== null && day <= addDays(from, MARGIN_DAYS)) return null;
  return countedOn(state, ctx, fields, day).passed;
}

/** The latest moment at which anything started on the day or before it, and counted by the text, comes overdue. */
function latestBy(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  text: Text,
  day: string,
): number {
  const after = addDays(day, MARGIN_DAYS);
  for (const further of FURTHER_DAYS) {
    const passed = passedOn(state, ctx, fields, text, addDays(after, further));
    if (passed !== null) return passed;
  }
  // What must come before an event is due before it.
  return fields.due.basis === "dependency" ? Date.parse(`${after}T00:00:00Z`) : Number.POSITIVE_INFINITY;
}

/** The latest day, of those from the first to the last, on which something started may have come overdue by the moment;
 *  `null` where there is none. */
function lastDayBy(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  text: Text,
  first: string,
  last: string,
  until: number,
): string | null {
  const mayHave = (day: string): boolean => {
    const passed = passedOn(state, ctx, fields, text, addDays(day, -MARGIN_DAYS));
    return passed === null || passed <= until;
  };
  if (!mayHave(first)) return null;
  let [low, high] = [0, Math.round((Date.parse(last) - Date.parse(first)) / DAY_MS)];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (mayHave(addDays(first, middle))) low = middle;
    else high = middle - 1;
  }
  return addDays(first, low);
}

/** The day from which the text of the rule the due date is counted by reads otherwise, or `null` where none is held. A
 *  time that starts from that day on is counted by the later text, which may end one sooner than an earlier one. */
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
function textChangesOn(state: ObligationsState, { due }: ObligationFields): string | null {
  if (!("rule" in due)) return null;
  const { deadlines } = state.jurisdiction().view;
  const rule = (Array.isArray(deadlines) ? deadlines : []).find((one) => isObject(one) && one.rule === due.rule);
  if (!isObject(rule) || !isObject(rule.amended)) return null;
  return isCalendarDateText(rule.amended.from) ? rule.amended.from : null;
}

/** Where the walks through an obligation's trigger begin, for what came overdue by the moment: one, or one for each text
 *  of its rule. A due date counted from the trigger may come before it, so days ahead are looked in too. There is none
 *  where no due date can be counted, for the same reason on the first day and the last. */
function walksOf(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  asOf: Instant,
  until: number,
): readonly Walk[] {
  const fields = fieldsOf(held);
  const today = dayOf(state, asOf);
  const from = windowStart(state, held, today);
  const ahead = timedFromTrigger(fields.due) ? addDays(today, AHEAD_DAYS) : today;
  const changes = textChangesOn(state, fields);
  const texts: readonly Text[] =
    changes === null
      ? [{ from: null, before: null }]
      : [
          { from: null, before: changes },
          { from: changes, before: null },
        ];
  let read: InForceRead | null = null;
  const inForce = (): InForceRead => {
    read ??= inForceOn(state, ctx, fields, today, periodOf(state, ctx, fields));
    return read;
  };
  const shared = { held, id: text(held.row.id) as ObligationId, fields, inForce, seen: new Set<string>() };
  return texts.flatMap((one) => {
    const first = one.from !== null && one.from > from ? one.from : from;
    const last = one.before !== null && one.before <= ahead ? addDays(one.before, -1) : ahead;
    if (first > last) return [];
    const { why } = countedOn(state, ctx, fields, first);
    if (why !== null && why === countedOn(state, ctx, fields, last).why) return [];
    const to = lastDayBy(state, ctx, fields, one, first, last, until);
    if (to === null) return [];
    const left = latestBy(state, ctx, fields, one, to);
    return [{ ...shared, text: one, from: first, to, days: STRETCH_DAYS, left }];
  });
}

''')
rep('''/** Goes one stretch of days further back, and answers what stands overdue of it as of the instant.''','''/** Goes one stretch of days further back, and answers what stands overdue of it as of the instant, and how many
 *  instances it went through.''')
rep('): Promise<readonly OverdueOccurrence[]> {','): Promise<{ readonly found: readonly OverdueOccurrence[]; readonly looked: number }> {')
rep('''  walk.days = Math.min(walk.days * 2, STRETCH_MAX);
  walk.left = walk.to === null ? Number.NEGATIVE_INFINITY : latestBy(state, ctx, fields, walk.to);
''','''  walk.left = walk.to === null ? Number.NEGATIVE_INFINITY : latestBy(state, ctx, fields, walk.text, walk.to);
''')
rep('''  unread.forEach(miss);
  const version''','''  unread.forEach(miss);
  if (items.length < STRETCH_FEW) walk.days = Math.min(walk.days * 2, STRETCH_MAX);
  const version''')
rep('asOf, walk.inForce, rests','asOf, walk.inForce(), rests')
rep('''  }
  return found;
}

/** An overdue''','''  }
  return { found, looked: items.length };
}

/** An overdue''')
rep('''/** The place a position names,''','''/** The position of a place: of the last occurrence answered; or, where the page ended before it was full, of the moment
 *  all was looked for down to, which comes before every occurrence overdue since it. */
const positionAt = ({ since, obligation, key }: Place): string => canonical([since, obligation, key]);

/** The place a position names,''')
rep('''  return instantOf(since) === null || typeof obligation !== "string" || !isKey(key) ? null : { since, obligation, key };''','''  if (instantOf(since) === null || typeof obligation !== "string") return null;
  return isKey(key) || (key === "" && obligation === "") ? { since, obligation, key } : null;''')
rep('''/** A page of the occurrences that stand overdue as of now. Each round goes back to a moment twice as far as the last,
 *  in every obligation, and all that came overdue after that moment is then found. A position is what the last
 *  occurrence answered says of itself, so it holds though that one was met since. */''','''/** A page of the occurrences that stand overdue as of now. Each round goes further back in the obligation where the
 *  latest may still be found, and all that came overdue after that moment is then known. The page ends once it is full,
 *  or once enough was gone through and it has got past where the last one ended. A position is a moment, or what the
 *  last occurrence answered says of itself, so it holds though that one was met since. */''')
rep('''    const isOne = after !== null && (ask.obligation === null || ask.obligation === after.obligation);
    if (!isOne || seenHeld(state, ctx, after.obligation) === null) return refuse("position_malformed");
''','''    if (after === null) return refuse("position_malformed");
    const isOne = ask.obligation === null || ask.obligation === after.obligation;
    if (after.obligation !== "" && (!isOne || seenHeld(state, ctx, after.obligation) === null))
      return refuse("position_malformed");
''')
i=s.index('  const walks = adopted('); s=s[:i]+'''  const walks = adopted(state, ctx, named).flatMap((held) => walksOf(state, ctx, held, asOf, until));
  const found: OverdueOccurrence[] = [];
  let looked = 0;
  for (;;) {
    const next = walks.reduce<Walk | null>(
      (most, one) => (one.to === null || (most !== null && most.left >= one.left) ? most : one),
      null,
    );
    const back = next === null ? Number.NEGATIVE_INFINITY : next.left;
    const sure = found.filter(
      (one) => Date.parse(one.since) > back && (after === null || inOrder(after, placeOf(one)) < 0),
    );
    const isFull = sure.length > limit;
    const isPart = next !== null && looked >= LOOK_MAX && back < until;
    if (next !== null && !isFull && !isPart) {
      const stretch = await step(state, ctx, next, asOf, miss);
      found.push(...stretch.found);
      looked += stretch.looked + 1;
      continue;
    }
    const items = sure.sort((a, b) => inOrder(placeOf(a), placeOf(b))).slice(0, limit);
    const last = items.at(-1);
    const end = isFull && last !== undefined ? placeOf(last) : null;
    const reached = isPart ? { since: secondOf(Math.floor(back / 1000) * 1000), obligation: "", key: "" } : null;
    const place = end ?? reached;
    return accept({ asOf, items, next: place === null ? null : positionAt(place), unread });
  }
}
'''
rep('import { addDays, canonical, pageLimit, secondOf, text }','import { addDays, canonical, isCalendarDateText, isObject, pageLimit, secondOf, text }')
open(p,'w').write(s)

p='contract.ts'; s=open(p).read()
rep('''as `overdueNoticed` leaves them. The position is what the last occurrence answered says of itself: it holds though that
 *  one was met since, and is refused where it is not of this form or its obligation is not the call's to see. Read by
 *  `slice/understanding`, for what it shows as "Noticed". */''','''as `overdueNoticed` leaves them. One call goes through some hundreds of the instances that start occurrences and no
 *  more, so a page may hold fewer than the limit, or none, and still give a position to go on from: all is read once
 *  that is `null`. The position is what the last occurrence answered says of itself, or the moment looked back to: it
 *  holds though that one was met since, and is refused where it is not of this form or its obligation is not the call's
 *  to see. Read by `slice/understanding`, for what it shows as "Noticed". */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts''')
open(p,'w').write(s)

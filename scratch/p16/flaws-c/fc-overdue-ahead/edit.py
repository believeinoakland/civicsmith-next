import re
def rd(p): return open(p).read()
def wr(p,s): open(p,'w').write(s)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]); return s.replace(a,b)

o=rd('src/occurrences.ts')
# --- move the reads out
i=o.index('/** An instant from outside at the second')
j=o.index('/** Takes an obligation, the instant it is read as of and the window')
instant=o[i:j]
reads=o[j:]
o=o[:j]
o=sub(o,'''/** The days before a window's last that 24 months from its first always reach past. */
const EXPANDED_DAYS = 729;
/** The most matters one `arisingIn` takes. */
const MATTERS_MAX = 200;
''','''/** The days before a window's last that 24 months from its first always reach past. */
const EXPANDED_DAYS = 729;
/** How many days of a recurrence are expanded at once where one expansion can't hold them all: fewer than the engine
 *  gives in one, whether it stops at 24 months or at 500 instances. */
export const PIECE_DAYS = 480;
''')
o=sub(o,'''/** The instances of the obligation's trigger in the window, with the sources''','''/** The inclusive local days an obligation's trigger is looked for in; and, where they go on past the present, the day it
 *  falls on, after which a recurrence is expanded apart, so that what is ahead takes none of the bounds of what was. */
export type Days = { readonly from: string; readonly to: string; readonly today?: string };

/** The windows a recurrence is expanded in to cover the days. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
function expandedIn({ from, to, today = to }: Days): readonly (readonly [string, string])[] {
  if (to <= today) return [[from, to]];
  const out: (readonly [string, string])[] = from <= today ? [[from, today]] : [];
  for (let first = later(from, addDays(today, 1)); first <= to; first = addDays(first, PIECE_DAYS)) {
    const last = addDays(first, PIECE_DAYS - 1);
    out.push([first, last < to ? last : to]);
  }
  return out;
}

/** What an obligation's trigger gives over some days: its instances, the sources that could not answer, and what each
 *  event's rests on beside its date. */
export type Triggers = {
  readonly items: readonly OccurrenceTrigger[];
  readonly unread: readonly SourceUnread[];
  readonly resting: ReadonlyMap<string, EventRests>;
};

/** The instances of the obligation's trigger in the window, with the sources''')
a=o.index('export async function triggersOf('); b=o.index('  const t = fields.trigger;',a)
o=o[:a]+'''export async function triggersOf(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  fields: ObligationFields,
  days: Days,
  events: EventsRead = "paged",
  withUndated = true,
): Promise<Triggers> {
  const { from, to } = days;
'''+o[b:]
o=sub(o,'''    const expanded = expansion(t, from, to);
    if ("refused" in expanded || "undetermined" in expanded)
      unread.push({ source: "recurrence", why: "refused", code: null });
    else {
      for (const one of expanded.instances)
        items.push({
          kind: "recurrence",
          ref: one.value,
          when: { value: one.value, precision: one.precision, zone: one.zone },
          label: null,
        });
      if (expanded.truncated) unread.push({ source: "recurrence", why: "truncated", code: null });
    }
''','''    for (const [first, last] of expandedIn(days)) {
      const expanded = expansion(t, first, last);
      if ("refused" in expanded || "undetermined" in expanded) {
        unread.push({ source: "recurrence", why: "refused", code: null });
        break;
      }
      for (const one of expanded.instances)
        items.push({
          kind: "recurrence",
          ref: one.value,
          when: { value: one.value, precision: one.precision, zone: one.zone },
          label: null,
        });
      if (expanded.truncated) unread.push({ source: "recurrence", why: "truncated", code: null });
    }
''')
a=o.index('export async function instancesOf(')
o=o[:a]+sub(sub(sub(o[a:],'''  from: string,
  to: string,
): Promise<{
  readonly refs''','''  days: Days,
): Promise<{
  readonly refs'''),'fields, from, to, "concerning")','fields, days, "concerning")'),'isPlacedIn(event.value, from, to)','isPlacedIn(event.value, days.from, days.to)')
o=sub(o,'''/** The occurrences of a held obligation in the window, as of the instant. */''','''/** The occurrences that what a held obligation's trigger gave started, as of the instant. */''')
a=o.index('export async function deriveAll('); b=o.index('  const inForce = inForceOn(',a)
o=o[:a]+'''export function deriveAll(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  { items, unread, resting }: Triggers,
  asOf: Instant,
  period: ContractPeriod | null,
): {
  readonly occurrences: readonly Occurrence[];
  readonly unread: readonly SourceUnread[];
  /** Whether every instance of the trigger was read, whatever evidence was not. */
  readonly whole: boolean;
} {
  const fields = fieldsOf(held);
  const id = text(held.row.id);
  const version = Number(held.row.version);
'''+o[b:]
o=sub(o,'  const rests = new Map<string, Rests>();\n','  const seen = new Set<string>();\n')
o=sub(o,'''    if (rests.has(one.occurrence.key)) continue;
    rests.set(one.occurrence.key, one.rests);''','''    if (seen.has(one.occurrence.key)) continue;
    seen.add(one.occurrence.key);''')
o=sub(o,'whole: unread.length === 0, rests };','whole: unread.length === 0 };')
wr('src/occurrences.ts',o)

r=reads
r=sub(r,'''  const to = args.value.to ?? dayOf(state, asOf);
  const from = args.value.from ?? windowStart(state, held, to);
  if (from > to) return refuse("date_malformed");
  const period = periodOf(state, ctx, fieldsOf(held));
  const derived = await deriveAll(state, ctx, held, from, to, asOf, period);
''','''  const fields = fieldsOf(held);
  const from = args.value.from ?? windowStart(state, held, args.value.to ?? dayOf(state, asOf));
  if (args.value.to !== null && from > args.value.to) return refuse("date_malformed");
  const { to, given } =
    args.value.to === null
      ? await triggersBy(state, ctx, held, from, asOf, "paged")
      : { to: args.value.to, given: await triggersOf(state, ctx, text(held.row.id), fields, { from, to: args.value.to }) };
  if (from > to) return refuse("date_malformed");
  const derived = deriveAll(state, ctx, held, given, asOf, periodOf(state, ctx, fields));
''')
r=sub(r,'''      const today = dayOf(state, asOf);
      const derived = await deriveAll(state, ctx, held, windowStart(state, held, today), today, asOf, period, events);
''','''      const from = windowStart(state, held, dayOf(state, asOf));
      const { given, arisen } = await triggersBy(state, ctx, held, from, asOf, events);
      const derived = deriveAll(state, ctx, held, { ...given, items: arisen }, asOf, period);
''')
head='''// The reads of an obligation's occurrences over days: those of one obligation, and those of all that arise in a matter.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { Arising, Matter, ObligationId, Occurrence, Occurrences, SourceUnread } from "../contract.ts";
import { parseArising, parseOccurrences } from "./declare.ts";
import { judgeMatter } from "./fields.ts";
import { fieldsOf, matterKey, periodOf, seenHeld } from "./held.ts";
import { triggersBy } from "./how-far.ts";
import { dayOf, deriveAll, type EventsRead, instantOf, triggersOf, windowStart } from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { idText, isObject, text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { EVENTS_UNREAD, OBLIGATION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most matters one `arisingIn` takes. */
const MATTERS_MAX = 200;

'''
wr('src/occurrence-reads.ts',head+r)

# --- how-far
n=rd('src/overdue-now.ts')
def cut(s,start,end):
    i=s.index(start); j=s.index(end,i); return s[:i]+s[j:], s[i:j]
n,_=cut(n,'/** How far ahead of the day a trigger','/** How many days further on')
n,texttype=cut(n,'/** The days whose triggers one text','/** An obligation\'s trigger as it is gone')
n,passed=cut(n,'/** The moment from which an occurrence with','/** The latest moment at which anything started')
n,lastby=cut(n,'/** The latest day, of those from the first','/** The day from which the text of the rule')
n,changes=cut(n,'/** The day from which the text of the rule','/** Where the walks through')
wr('/tmp/claude-0/s/952222146101/scratchpad/flaws-c/fc-overdue-ahead/cuts.txt',texttype+passed+lastby+changes)
wr('src/overdue-now.ts',n)
t=rd('src/transitions.ts')
t=sub(t,'''  const instances = await instancesOf(state, ctx, id, fields, windowStart(state, held, today), today);
''','''  const days = { from: windowStart(state, held, today), to: lastAhead(state, fields, today), today };
  const instances = await instancesOf(state, ctx, id, fields, days);
''')
t=sub(t,'''import { askOf, dayOf,''','''import { lastAhead } from "./how-far.ts";
import { askOf, dayOf,''')
wr('src/transitions.ts',t)
m=rd('src/named.ts')
m,_=cut(m,'/** How many days of a recurrence are expanded','/** The most pieces')
m=sub(m,'fields, from, to);','fields, { from, to });')
m=sub(m,'  occurrenceKey,\n','  occurrenceKey,\n  PIECE_DAYS,\n')
m=sub(m,'import { fieldsOf, type Held } from "./held.ts";\n','import { fieldsOf, type Held } from "./held.ts";\nimport { AHEAD_DAYS } from "./how-far.ts";\n')
wr('src/named.ts',m)
s=rd('src/start.ts'); s=sub(s,'import { arisingRun, occurrencesRun } from "./occurrences.ts";','import { arisingRun, occurrencesRun } from "./occurrence-reads.ts";'); wr('src/start.ts',s)
h=rd('src/handle.ts'); h=sub(h,'import { allMet, dayOf } from "./occurrences.ts";','import { allMet } from "./occurrence-reads.ts";\nimport { dayOf } from "./occurrences.ts";'); wr('src/handle.ts',h)

// The occurrences that stand overdue as a call is made. No due date is held, so each is derived at the read, under the
// call's own sight, and none is taken from what was recorded. The instances of each obligation's trigger are gone
// through backward, a stretch of days at a time, and only until those found are sure to come before all that is left, or
// the call has gone through as many as one call takes, and its page then ends where it has got to.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { DueDate } from "@civicsmith/substrate-calendar";
import { isOccurrenceKey, occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import type * as C from "../contract.ts";
import type { ObligationFields, ObligationId, OverdueOccurrence, SourceUnread } from "../contract.ts";
import { matchCame } from "./came.ts";
import { forceReader } from "./force.ts";
import { fieldsOf, type Held, seenHeld } from "./held.ts";
import {
  countedOn,
  lastAhead,
  lastDayBy,
  MARGIN_DAYS,
  momentOn,
  passedAt,
  type Text,
  textChangesOn,
} from "./how-far.ts";
import {
  dayOf,
  deriveOccurrence,
  governingMatch,
  instantOf,
  isDuty,
  type SourceForce,
  timedFromTrigger,
  traced,
  triggersOf,
  windowStart,
} from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { addDays, canonical, pageLimit, secondOf, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION } from "./tables.ts";
import { benchmarkedFor } from "./transitions.ts";

/** The first stretch of days gone through at once, and the longest: each is twice the one before where that held
 *  few, and half of it where that held more than a call goes through. */
const STRETCH_DAYS = 31;
const STRETCH_MAX = 124;
const STRETCH_FEW = 100;
/** How many instances of triggers a call goes through before it ends its page where it has got to; a stretch counts as
 *  one more, so that many obligations with nothing to derive end a page too. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
const LOOK_MAX = 200;
/** How many days further on a due date is looked for that bounds the earlier ones, where none is counted from a day. */
const FURTHER_DAYS = [0, 30, 120, 360];

/** An obligation's trigger as it is gone through, over the days that one text of its rule counts: the days still to look
 *  in, how many at the next step, and the latest moment at which an occurrence still to be found may have come overdue. */
type Walk = {
  readonly held: Held;
  readonly id: ObligationId;
  readonly fields: ObligationFields;
  readonly force: SourceForce;
  readonly text: Text;
  readonly from: string;
  readonly seen: Set<string>;
  to: string | null;
  days: number;
  left: number;
};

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
    const passed = momentOn(state, ctx, fields, text, addDays(after, further));
    if (passed !== null) return passed;
  }
  // What must come before an event is due before it.
  return fields.due.basis === "dependency" ? Date.parse(`${after}T00:00:00Z`) : Number.POSITIVE_INFINITY;
}

/** Where the walks through an obligation's trigger begin, for what came overdue by the moment: one, or one for each text
 *  of its rule. There is none where no due date can be counted, for the same reason on the first day and the last. */
function walksOf(state: ObligationsState, ctx: CallContext, held: Held, asOf: Instant, until: number): readonly Walk[] {
  const fields = fieldsOf(held);
  // Nothing falls due under a power or a prohibition, and going through one would only end a page of what does sooner.
  if (!isDuty(fields)) return [];
  const today = dayOf(state, asOf);
  const from = windowStart(state, held, today);
  const ahead = lastAhead(state, fields, today);
  const changes = textChangesOn(state, fields);
  const texts: readonly Text[] =
    changes === null
      ? [{ from: null, before: null }]
      : [
          { from: null, before: changes },
          { from: changes, before: null },
        ];
  const force = forceReader(state, ctx, fields);
  const shared = { held, id: text(held.row.id) as ObligationId, fields, force, seen: new Set<string>() };
  return texts.flatMap((one) => {
    const first = one.from !== null && one.from > from ? one.from : from;
    const last = one.before !== null && one.before <= ahead ? addDays(one.before, -1) : ahead;
    if (first > last) return [];
    const { why } = countedOn(state, ctx, fields, first);
    if (why !== null && why === countedOn(state, ctx, fields, last).why) return [];
    const to = lastDayBy(state, ctx, fields, one, { first, last }, until);
    if (to === null) return [];
    const left = latestBy(state, ctx, fields, one, to);
    return [{ ...shared, text: one, from: first, to, days: STRETCH_DAYS, left }];
  });
}

/** Goes one stretch of days further back, and answers what stands overdue of it as of the instant, and how many
 *  instances it went through. An occurrence the call sees matched is met, met late, discharged or undetermined, and
 *  never overdue, so it is not derived, but where what it is matched to is still to come. An event that gives no date starts one that can be overdue only by a date
 *  stated. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
async function step(
  state: ObligationsState,
  ctx: CallContext,
  walk: Walk,
  asOf: Instant,
  miss: (one: SourceUnread) => void,
): Promise<{ readonly found: readonly OverdueOccurrence[]; readonly looked: number }> {
  const { id, fields, held } = walk;
  const last = walk.to as string;
  const start = addDays(last, 1 - walk.days);
  const first = start > walk.from ? start : walk.from;
  walk.to = first === walk.from ? null : addDays(first, -1);
  walk.left = walk.to === null ? Number.NEGATIVE_INFINITY : latestBy(state, ctx, fields, walk.text, walk.to);
  const { items, unread, resting } = await triggersOf(
    state,
    ctx,
    id,
    fields,
    { from: first, to: last },
    "concerning",
    !timedFromTrigger(fields.due),
  );
  unread.forEach(miss);
  if (items.length < STRETCH_FEW) walk.days = Math.min(walk.days * 2, STRETCH_MAX);
  else if (items.length > LOOK_MAX) walk.days = Math.max(Math.floor(walk.days / 2), 1);
  const version = Number(held.row.version);
  const found: OverdueOccurrence[] = [];
  for (const trigger of items) {
    const key = occurrenceKeyOf(id, trigger.kind, trigger.ref);
    if (walk.seen.has(key)) continue;
    walk.seen.add(key);
    const rests = resting.get(trigger.ref) ?? null;
    const { match } = governingMatch(state, ctx, { obligation: id, trigger, resting: rests }, asOf);
    if (match !== null && matchCame(state, ctx, match, asOf) !== "no") continue;
    const one = deriveOccurrence(state, ctx, id, version, fields, trigger, asOf, walk.force, rests, null);
    if (one.none !== null) continue;
    one.unread.forEach(miss);
    if (one.occurrence.state !== "overdue") continue;
    const passed = passedAt(one.occurrence.due as unknown as DueDate);
    if (passed === null) throw new TypeError("obligations: an occurrence is overdue with no due date that passed");
    const occurrence = traced(state, ctx, id, one.occurrence);
    found.push({ obligation: id, version, occurrence, since: secondOf(passed) as Instant });
  }
  return { found, looked: items.length };
}

/** An overdue occurrence's place in the order they are answered in: what it says of itself. */
type Place = { readonly since: string; readonly obligation: string; readonly key: string };

const placeOf = ({ since, obligation, occurrence }: OverdueOccurrence): Place => ({
  since,
  obligation,
  key: occurrence.key,
});

/** The latest to come overdue first, and those of one moment by their obligations and keys. */
const inOrder = (a: Place, b: Place): number => {
  if (a.since !== b.since) return a.since > b.since ? -1 : 1;
  if (a.obligation !== b.obligation) return a.obligation < b.obligation ? -1 : 1;
  return a.key === b.key ? 0 : a.key < b.key ? -1 : 1;
};

/** The position of a place: of the last occurrence answered; or, where the page ended before it was full, of the moment
 *  all was looked for down to, which comes before every occurrence overdue since it. */
const positionAt = ({ since, obligation, key }: Place): string => canonical([since, obligation, key]);

/** The place a position names, or `null` where it is not of the form this read makes. */
function placeAt(position: string): Place | null {
  let named: unknown;
  try {
    named = JSON.parse(position);
  } catch {
    return null;
  }
  if (!Array.isArray(named) || named.length !== 3) return null;
  const [since, obligation, key] = named;
  if (instantOf(since) === null || typeof obligation !== "string") return null;
  return isOccurrenceKey(key) || (key === "" && obligation === "") ? { since, obligation, key } : null;
}

/** The adopted obligations the call may see, but those of a person under a law that is a benchmark for them today. */
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
function adopted(state: ObligationsState, ctx: CallContext, named: Held | null): readonly Held[] {
  const benchmarked = benchmarkedFor(state, ctx);
  const held =
    named === null
      ? state
          .rows(sql`SELECT id FROM ${OBLIGATION} WHERE withdrawn_at IS NULL ORDER BY id`)
          .flatMap(({ id }) => seenHeld(state, ctx, id) ?? [])
      : [named].filter(({ row }) => row.withdrawn_at === null);
  return held.filter(({ row }) => !benchmarked(text(row.id)));
}

/** A page of the occurrences that stand overdue as of now. Each round goes further back in the obligation where the
 *  latest may still be found, and all that came overdue after that moment is then known. The page ends once it is full,
 *  or once enough was gone through and it has got past where the last one ended, which an obligation whose every due date
 *  is one moment, or can't be told of a day, lets it do only at its end. A position is a moment, or what the
 *  last occurrence answered says of itself, so it holds though that one was met since. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function overdueNowRead(
  state: ObligationsState,
  ctx: CallContext,
  ask: Parameters<typeof C.overdueNow>[2],
): Promise<Outcome<C.OverdueNow, "arguments_malformed" | "obligation_unknown" | "position_malformed">> {
  const limit = pageLimit(ask.limit);
  if (limit === null) return refuse("arguments_malformed");
  const named = ask.obligation === null ? null : seenHeld(state, ctx, ask.obligation);
  if (ask.obligation !== null && named === null) return refuse("obligation_unknown");
  const after = ask.after === null ? null : placeAt(ask.after);
  if (ask.after !== null) {
    if (after === null) return refuse("position_malformed");
    const isOne = ask.obligation === null || ask.obligation === after.obligation;
    if (after.obligation !== "" && (!isOne || seenHeld(state, ctx, after.obligation) === null))
      return refuse("position_malformed");
  }
  const asOf = state.now();
  const until = after === null ? Date.parse(asOf) : Date.parse(after.since);
  const unread: SourceUnread[] = [];
  const miss = (one: SourceUnread): void => {
    if (!unread.some((x) => x.source === one.source && x.why === one.why && x.code === one.code)) unread.push(one);
  };
  const walks = adopted(state, ctx, named).flatMap((held) => walksOf(state, ctx, held, asOf, until));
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

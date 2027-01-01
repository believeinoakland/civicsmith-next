// Powers, read as the instruments that grant them as of a date, never whether an act was within one; and the events
// that use them, linked by members' acts alone, the latest act on an event governing and every earlier kept.
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Actor, append, sql } from "@civicsmith/kernel-store";
import { type AsJson, type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
import { type Event, eventKnownAs, eventOf, keptAt, knownBy } from "@civicsmith/substrate-time";
import type { HeldUse, ObligationId, PowerRead, PowerUse } from "../contract.ts";
import { parseLink, parsePowers, parseUses } from "./declare.ts";
import { hypothesisFence } from "./fields.ts";
import { fieldsOf, inForceOn, periodOf, seenHeld, type UseSeen, useCount, usesSeen } from "./held.ts";
import { usesRemoved } from "./matched.ts";
import { dayOf, placeOf } from "./occurrences.ts";
import { accept, must, refuse } from "./outcome.ts";
import { dayBand, isCalendarDateText, memberReason, pageLimit, text } from "./shapes.ts";
import { inTransaction, isMember, type ObligationsState, runIn } from "./state.ts";
import { OBLIGATION, USE_LINK } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The kinds of event that use a power. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
const USE_KINDS: ReadonlySet<string> = new Set(["discretion", "waiver", "assessment"]);
/** The most held uses `heldUses` answers at once. */
const HELD_USES_MAX = 5000;

/** Takes an office and a date, and answers the powers it holds then, with those whose instrument's force is
 *  undetermined apart, and none whose instrument is not in force or overridden then: read from the powers held with
 *  the office as obligor alone. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:acxg6s — A power is read as the instruments that grant it, as of a date, with any instrument of delegation that is held
// canon:yjypnv — Powers are never read by walking reporting lines as if they were delegation
// canon:hsx9r2 — The system never answers "within powers" or "not within powers"
export async function powersRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly powers: readonly PowerRead[]; readonly undetermined: readonly PowerRead[] },
  "arguments_malformed" | "date_malformed" | "entity_unknown" | "not_an_office"
> {
  const args = parsePowers(given);
  if (!args.ok) return args;
  if (!isCalendarDateText(args.value.at)) return refuse("date_malformed");
  const office = entityOf(state.entities, ctx, args.value.office);
  if (!office.ok) return refuse("entity_unknown");
  if (office.value.kind !== "office") return refuse("not_an_office");
  const powers: PowerRead[] = [];
  const undetermined: PowerRead[] = [];
  for (const row of state.rows(
    sql`SELECT id FROM ${OBLIGATION} WHERE obligor = ${office.value.id} AND modality = 'power' ORDER BY id`,
  )) {
    const held = seenHeld(state, ctx, row.id);
    if (held === null) continue;
    const withdrawn = held.row.withdrawn_at;
    if (withdrawn !== null && dayOf(state, text(withdrawn)) <= args.value.at) continue;
    const fields = fieldsOf(held);
    const inForce = inForceOn(state, ctx, fields, args.value.at, periodOf(state, ctx, fields));
    const read: PowerRead = {
      obligation: text(held.row.id) as ObligationId,
      act: fields.performance.act,
      instrument: fields.source,
      delegation: fields.delegation,
      inForce,
      uses: useCount(state, ctx, text(held.row.id)),
      usesRemoved: usesRemoved(state, ctx, text(held.row.id)),
    };
    // A granting portion another norm overrides on the date is displaced then, as one not in force is: neither held
    // nor undetermined.
    if (!("answer" in inForce) || inForce.answer.answer === "in_force") powers.push(read);
    else if (inForce.answer.answer === "undetermined") undetermined.push(read);
  }
  return accept({ powers, undetermined });
}

/** The power held under the id, as the call may see it, or the code. */
function powerOf(state: ObligationsState, ctx: CallContext, id: unknown) {
  const held = seenHeld(state, ctx, id);
  if (held === null) return "obligation_unknown" as const;
  if (fieldsOf(held).modality !== "power") return "not_a_power" as const;
  return held;
}

/** Whether an event's date can fall within the inclusive days, each open where `null`. */
function eventIn(when: AsJson<DateTime> | null, from: string | null, to: string | null): boolean {
  if (when === null) return true;
  const band = dayBand(when);
  return (
    (from === null || band.latest === null || band.latest >= from) &&
    (to === null || band.earliest === null || band.earliest <= to)
  );
}

/** Where an event falls, for ordering: its earliest instant, or none for one placed nowhere, as one put off or canceled
 *  is. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function startOf(event: Event): number | null {
  const when = placeOf(event);
  if (when === null) return null;
  const span = bounds(when);
  return "refused" in span || span.earliest === null ? null : Date.parse(span.earliest);
}

/** The events a power has acts on that the call may see, dated within the days or placed nowhere (one put off with no
 *  new day known, or canceled, among them), oldest first and those placed nowhere last, each with the latest act on
 *  it. */
function usesOf(
  state: ObligationsState,
  ctx: CallContext,
  power: string,
  from: string | null,
  to: string | null,
): readonly (Pick<UseSeen, "event" | "links"> & { readonly use: PowerUse })[] {
  const out: (Pick<UseSeen, "event" | "links"> & { readonly use: PowerUse; readonly start: number | null })[] = [];
  for (const { event, act, links } of usesSeen(state, ctx, power).values())
    if (eventIn(placeOf(event), from, to))
      out.push({ event, links, use: { event: event.id, ...act }, start: startOf(event) });
  return out.sort((a, b) =>
    a.start === b.start
      ? a.event.id < b.event.id
        ? -1
        : 1
      : a.start === null
        ? 1
        : b.start === null
          ? -1
          : a.start - b.start,
  );
}

/** Takes a power, the days to read, a position and a limit, and answers a page of the uses linked to it that the call
 *  may see, those placed nowhere after the dated, each with the latest act on it. */
// canon:s45pxs — Discretion is followed through the powers an office holds and the events that use them, and patterns across those events are calculations
export async function usesRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<PowerUse> & { readonly removed: readonly RemovedNote[] },
  "arguments_malformed" | "date_malformed" | "obligation_unknown" | "not_a_power" | "position_malformed"
> {
  const args = parseUses(given);
  if (!args.ok) return args;
  const a = args.value;
  const limit = pageLimit(a.limit);
  if (limit === null) return refuse("arguments_malformed");
  for (const day of [a.from, a.to]) if (day !== null && !isCalendarDateText(day)) return refuse("date_malformed");
  const held = powerOf(state, ctx, a.obligation);
  if (typeof held === "string") return refuse(held);
  const uses = usesOf(state, ctx, text(held.row.id), a.from, a.to).map((one) => one.use);
  let start = 0;
  if (a.after !== null) {
    const last = eventOf(state.time, ctx, a.after);
    const at = last.ok ? uses.findIndex((one) => one.event === last.value.id) : -1;
    if (at < 0) return refuse("position_malformed");
    start = at + 1;
  }
  const page = uses.slice(start, start + limit);
  const last = page.at(-1);
  const next = start + limit < uses.length && last !== undefined ? last.event : null;
  return accept({ items: page, next, removed: usesRemoved(state, ctx, text(held.row.id)) });
}

/** Takes a power, an event, whether it is linked or unlinked, and a reason, and records the member's act; an unlink
 *  keeps the link, shown unlinked. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export async function linkRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  PowerUse,
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "obligation_unknown"
  | "not_a_power"
  | "event_unknown"
  | "not_a_use"
  | "act_standing"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseLink(given);
  if (!args.ok) return args;
  const a = args.value;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(a.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", a.reason));
  const fence = hypothesisFence(state, [a.event, reason]);
  if (fence !== null) return fence;
  const held = powerOf(state, ctx, a.obligation);
  if (typeof held === "string") return refuse(held);
  const event = eventOf(state.time, ctx, a.event);
  if (!event.ok) return refuse("event_unknown");
  if (!USE_KINDS.has(event.value.kind)) return refuse("not_a_use");
  const power = text(held.row.id);
  const latest = usesSeen(state, ctx, power).get(event.value.id);
  if ((latest?.act.linked ?? false) === a.linked) return refuse("act_standing");
  const at = keptAt(state.time, ctx, [a.event as Id<string>], state.now());
  const written = inTransaction(state, ctx, (tx) => {
    const [last] = runIn(tx, sql`SELECT MAX(seq) AS seq FROM ${USE_LINK} WHERE obligation = ${power}`);
    const seq = last === undefined || last.seq === null ? 1 : Number(last.seq) + 1;
    must(
      append(tx, USE_LINK, {
        obligation: power,
        seq,
        // By the id that its member knew it by, so that they have it still once two events that were joined are parted.
        event: eventKnownAs(state.time, ctx, a.event as Id<string>),
        linked: a.linked ? 1 : 0,
        reason,
        author: ctx.caller,
        made_at: at,
      }),
      "a use's link",
    );
    return accept(true);
  });
  if (!written.ok) return written;
  return accept({ event: event.value.id, linked: a.linked, by: ctx.caller as Actor, at: at as Instant, reason });
}

/** By which documents the call knew the event of a use as each link that stands was made, where others were joined into it
 *  (`HeldUse.known`): who sees only another of them isn't told that it is a use. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function knownIn(
  state: ObligationsState,
  ctx: CallContext,
  { event, links }: Pick<UseSeen, "event" | "links">,
): Pick<HeldUse, "known"> {
  if (!event.aliases.some((one) => one.startsWith("EVT-"))) return {};
  return { known: links.flatMap(({ id, at }) => knownBy(state.time, ctx, id, at)) };
}

/** The held uses of powers the call may see, of an office or of every one, and of the powers named where any are (one that
 *  is none it sees has none, and isn't told of), oldest first, with whether more were
 *  held: what a member freezes into a table. Events merged into one are one use of the power, though each was linked. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
export function heldUsesRead(
  state: ObligationsState,
  ctx: CallContext,
  ask: {
    readonly office: EntityId | null;
    readonly powers?: readonly ObligationId[];
    readonly from: string | null;
    readonly to: string | null;
    readonly limit: number;
  },
): Outcome<{ readonly uses: readonly HeldUse[]; readonly more: boolean }, "date_malformed" | "entity_unknown"> {
  for (const day of [ask.from, ask.to]) if (day !== null && !isCalendarDateText(day)) return refuse("date_malformed");
  if (ask.office !== null && !entityOf(state.entities, ctx, ask.office).ok) return refuse("entity_unknown");
  const limit = Math.max(1, Math.min(HELD_USES_MAX, Number.isSafeInteger(ask.limit) ? ask.limit : HELD_USES_MAX));
  const rows =
    ask.office === null
      ? state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE modality = 'power' ORDER BY id`)
      : state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE modality = 'power' AND obligor = ${ask.office} ORDER BY id`);
  const found: { readonly use: HeldUse; readonly start: number | null }[] = [];
  const named = ask.powers === undefined ? null : new Set<string>(ask.powers);
  for (const row of rows) {
    if (named !== null && !named.has(text(row.id))) continue;
    const held = seenHeld(state, ctx, row.id);
    if (held === null) continue;
    const office = fieldsOf(held).obligor;
    for (const one of usesOf(state, ctx, text(held.row.id), ask.from, ask.to))
      if (one.use.linked)
        found.push({
          use: {
            ...{ power: text(held.row.id) as ObligationId, office, event: one.event.id, kind: one.event.kind },
            ...knownIn(state, ctx, one),
          },
          start: startOf(one.event),
        });
  }
  found.sort(
    (a, b) =>
      (a.start ?? Number.POSITIVE_INFINITY) - (b.start ?? Number.POSITIVE_INFINITY) ||
      (a.use.event < b.use.event ? -1 : 1),
  );
  return accept({ uses: found.slice(0, limit).map((one) => one.use), more: found.length > limit });
}

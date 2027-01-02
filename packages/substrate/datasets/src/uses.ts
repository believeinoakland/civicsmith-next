// Frozen tables of the held uses of powers: what obligations answers for the member, one row per act, with what the
// office said and decided, and beside it how many such acts are no row and why.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type HeldUse,
  heldUses,
  type ObligationId,
  obligationOf,
  type SeenWith,
  standsOn,
} from "@civicsmith/substrate-obligations";
import type { ActHeld } from "@civicsmith/substrate-office-acts";
import { officesReadAlike } from "@civicsmith/substrate-organisations";
import {
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventKind,
  eventOf,
  eventsConcerning,
} from "@civicsmith/substrate-time";
import type { FrozenOf, FrozenUses } from "../contract.ts";
import { focusAllowed } from "./acts.ts";
import {
  ACTS_MAX,
  type Cell,
  type Cells,
  type Composed,
  daysOf,
  eventCells,
  forceOf,
  holdActs,
  joined,
  mayLieIn,
  provisionOf,
  readThrough,
  saidReader,
} from "./acts-table.ts";
import { classAsked, classesOf, relationships } from "./class-of.ts";
import type { Place } from "./datasets.ts";
import { parseFreezeUses } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { about, over } from "./refusals.ts";
import { idText } from "./shapes.ts";
import { type DatasetsState, isMember } from "./state.ts";
import { idsOf, restedOn, Stated } from "./stated.ts";

/** The kinds of event that use a power. */
const USE_KINDS: readonly EventKind[] = ["discretion", "waiver", "assessment"];

type UsesAsked = Pick<Extract<FrozenOf, { readonly of: "uses" }>, "powers" | "office" | "from" | "to" | "classBy">;

/** How the powers an act used stood on its day: one that was in force is enough, and else one of which that can't be
 *  told. What each answer turned on is held with it. Of several in force any one tells it, each only to whoever sees the days
 *  of all that it passed over, since what some alone must see can't be said of one among several. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export function coveredBy(
  stood: readonly {
    readonly holds: "yes" | "no" | "not_told";
    readonly on: readonly string[];
    readonly beside: readonly SeenWith[];
  }[],
  stated: Stated,
): "yes" | "no" | "not_told" {
  const yes = stood.filter(({ holds }) => holds === "yes");
  if (yes.length > 1) {
    stated.byAny(yes.map(({ on, beside }) => [...on, ...beside.flatMap(({ needs }) => needs)]));
    return "yes";
  }
  for (const { on, beside } of yes.length > 0 ? yes : stood) {
    if (yes.length > 0) stated.byAny([on]);
    else stated.byAll(on);
    for (const one of beside) stated.seenWith(one);
  }
  if (yes.length > 0) return "yes";
  return stood.some(({ holds }) => holds === "not_told") ? "not_told" : "no";
}

/** What tells that an act is a use of a power: any one of these, each the power with what its use is known by. */
const tellingOf = (uses: readonly HeldUse[]): readonly (readonly string[])[] =>
  uses.flatMap(({ power, known = [[]] }) => known.map((documents) => [power, ...documents]));

/** Works out the table of the uses that the call sees. */
export function composeUses(
  state: DatasetsState,
  ctx: CallContext,
  asked: UsesAsked,
  focus: string | null,
): Outcome<
  Composed,
  | "arguments_malformed"
  | "entity_unknown"
  | "obligation_unknown"
  | "date_malformed"
  | "table_unknown"
  | "subject_class_refused"
  | "table_over",
  OffendingItems
> {
  const { office, from, to, classBy } = asked;
  const powers = asked.powers === null ? null : ([...new Set(asked.powers)].sort() as ObligationId[]);
  // Each power once: to read one is to count its uses, and an act's own day is asked of its source alone (`standsOn`).
  const read = new Map<string, ReturnType<typeof obligationOf>>();
  const fieldsOf = (power: string) => {
    const one = read.get(power) ?? obligationOf(state.obligations, ctx, power, state.now().slice(0, 10));
    read.set(power, one);
    return one.ok ? one.value.fields : null;
  };
  const stated = new Stated(state, ctx);
  const places: Place[] = [];
  for (const power of powers ?? []) {
    if (fieldsOf(power)?.modality !== "power") return refuse("obligation_unknown");
    // Its id is told in what the table was asked for, whether or not it has a use.
    stated.by(power);
  }
  const ask = { office: office as EntityId | null, from, to, limit: ACTS_MAX };
  const held = heldUses(state.obligations, ctx, powers === null ? ask : { ...ask, powers });
  if (!held.ok) return refuse(held.code);
  if (from !== null && to !== null && from > to) return refuse("date_malformed");
  // More acts than one table takes are refused, naming the bound, never frozen short.
  // canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
  if (held.value.more) return over("table_over", null, ACTS_MAX);
  const classes = classesOf(state, ctx, classBy, focus, stated, places);
  if ("ok" in classes) return classes;

  // An act that is a use of several powers, or that two links of one power name since a merge, is one row.
  const byEvent = new Map<string, HeldUse[]>();
  for (const use of held.value.uses) byEvent.set(use.event, [...(byEvent.get(use.event) ?? []), use]);
  const acts: { readonly event: Event; readonly uses: readonly HeldUse[] }[] = [];
  let [undated, canceled] = [0, 0];
  for (const [id, uses] of byEvent) {
    const event = eventOf(state.time, ctx, id);
    if (!event.ok) continue;
    if (dateGiven(event.value) !== null) {
      acts.push({ event: event.value, uses });
      continue;
    }
    stated.beside(event.value);
    // That it is a use of a power asked for is told by the number too: whoever sees one such power may be told of it,
    // where its own page tells them of the use.
    stated.byAny(tellingOf(uses));
    if (event.value.status === "canceled") canceled += 1;
    else undated += 1;
  }
  const told = unlinkedOf(state, ctx, { office, powers, from, to }, held.value.uses);
  if (told === null || byEvent.size + told.beside.length > ACTS_MAX) return over("table_over", null, ACTS_MAX);
  const { beside } = told;
  // An act that is neither a row nor in the number would be missed by whoever sees it, so only whoever may be told that it
  // uses such a power may see the table.
  const leftOut = [...told.leftOut].flatMap(([id, uses]) => (byEvent.has(id) ? [] : [uses]));
  for (const uses of leftOut) stated.byAny(tellingOf(uses));
  for (const { event, office: by } of beside) {
    stated.beside(event);
    stated.naming(event, idsOf(state, ctx, by), "subject");
  }

  const askings: ActHeld[] = [];
  const placesOf = acts.map(({ event, uses }) =>
    [...new Set(uses.map((use) => use.office))].map((one) => askings.push({ event: event.id, office: one }) - 1),
  );
  const said = saidReader(state, ctx, askings, stated, places);
  const between = relationships(state, ctx, stated);
  const rows = acts.map(({ event, uses }, i) => {
    const offices = [...new Set(uses.map((use) => use.office))];
    const used = [...new Set(uses.map(({ power }) => power))].sort();
    // Each power says that the act is a use of it, and by which office.
    for (const power of used) stated.by(power);
    // Of an event that others were joined into, that is told to whoever knew it by a link's id, and not by the others' alone.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    for (const { known = [] } of uses) stated.byAny(known);
    const { deciders, subjects, cells } = eventCells(event, offices, stated);
    const { earliest, latest } = daysOf(event);
    const days = { earliest, latest };
    const stood = used.map((obligation) => {
      const { on, beside, sourceInForce } = standsOn(state.obligations, ctx, { obligation, days, occurrence: null });
      return { holds: sourceInForce === null ? ("not_told" as const) : forceOf(sourceInForce), on, beside };
    });
    const provisions = used.flatMap((power) => {
      const fields = fieldsOf(power);
      return fields === null ? [] : [provisionOf(power, fields.source)];
    });
    const more: Cells = {
      provision: joined(provisions),
      covered: coveredBy(stood, stated),
      subject_class: classes.of(event, subjects),
      relationship: between(event, subjects, [...deciders, ...offices]) as Cell,
      ...said(placesOf[i] ?? [], true),
    };
    return { event, cells: { ...cells, ...more } };
  });
  if (classes.metPerson()) return about("subject_class_refused", "class_people");
  return accept({
    frozen: { of: "uses", classBy, undated, canceled, powers, office, from, to, unlinked: beside.length } as FrozenOf,
    acts: rows,
    places,
    ...restedOn(state, ctx, stated, [
      ...(powers ?? []),
      ...[...held.value.uses, ...leftOut.flat()].map(({ power }) => power),
    ]),
  });
}

/** The day so many after one, or that one where none so far can be written. */
function dayAfter(day: string | null, by: number): string | null {
  if (day === null) return null;
  const moved = new Date(Date.parse(day) + by * 86_400_000).toISOString().slice(0, 10);
  return isCalendarDate(moved) ? moved : day;
}

/** The dated acts of a kind that uses a power, by the office asked for or by those whose powers these are, that are
 *  linked to none of the powers asked for, or, where every one is, to no power of its own that the call sees; with the
 *  uses for which others are left out (`leftOut`); `null` where they can't all be read. Where powers are named, a use of
 *  another that the call sees is in the number: left out, it would tell of that power to whoever sees the act alone. One
 *  that was only done to the office is none of its own; an office that was corrected to another is that one. The days are
 *  those of the act's own zone, as a use's are, so the events are read from a day before them to a day after. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
function unlinkedOf(
  state: DatasetsState,
  ctx: CallContext,
  { office, powers, from, to }: Omit<UsesAsked, "classBy">,
  uses: readonly HeldUse[],
): {
  readonly beside: readonly { readonly event: Event; readonly office: EntityId }[];
  readonly leftOut: ReadonlyMap<string, readonly HeldUse[]>;
} | null {
  const offices = new Set<EntityId>(uses.map((use) => use.office));
  if (office !== null) offices.add(office as EntityId);
  else
    for (const power of powers ?? []) {
      const read = obligationOf(state.obligations, ctx, power, state.now().slice(0, 10));
      if (read.ok) offices.add(read.value.fields.obligor);
    }
  for (const one of [...offices]) for (const alike of officesReadAlike(state.organisations, one)) offices.add(alike);
  const found = new Map<string, { readonly event: Event; readonly office: EntityId }>();
  const known = new Map<string, HeldUse[]>();
  const leftOut = new Map<string, readonly HeldUse[]>();
  const ofThese = powers === null ? {} : { powers };
  for (const one of offices) {
    const linked = heldUses(state.obligations, ctx, { office: one, ...ofThese, from, to, limit: ACTS_MAX });
    if (!linked.ok || linked.value.more) return null;
    for (const use of linked.value.uses) known.set(use.event, [...(known.get(use.event) ?? []), use]);
  }
  for (const one of offices) {
    const read = readThrough(
      (window) => eventsConcerning(state.time, ctx, one, USE_KINDS, EVENTS_CONCERNING_MAX, window),
      { from: dayAfter(from, -1), to: dayAfter(to, 1) },
      state.zone(),
    );
    if (!read.ok) return null;
    const ids = idsOf(state, ctx, one);
    for (const event of read.value) {
      if (dateGiven(event) === null || !mayLieIn(event, from, to)) continue;
      const roles = event.participants.filter(({ entity }) => ids.has(entity)).map(({ role }) => role);
      const isDoneTo = roles.includes("subject") && !roles.includes("decider");
      if (isDoneTo) continue;
      const linked = known.get(event.id);
      if (linked === undefined) found.set(event.id, { event, office: one });
      else leftOut.set(event.id, linked);
    }
  }
  return { beside: [...found.values()], leftOut };
}

/** Freezes the uses of powers the member sees into a table, read through obligations' `heldUses`. A machine never
 *  freezes one. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:jxc94a — Policy against what an office does holds the provision at its version beside the measured rate, never storing practice as a norm
export async function freezeUsesRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    FrozenUses,
    | "arguments_malformed"
    | "not_a_member"
    | "entity_unknown"
    | "obligation_unknown"
    | "date_malformed"
    | "focus_refused"
    | "table_unknown"
    | "subject_class_refused"
    | "table_over",
    OffendingItems
  >
> {
  const args = parseFreezeUses(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { focus, from, to, powers } = args.value;
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const office = args.value.office === null ? null : idText(args.value.office);
  if (args.value.office !== null && office === null) return refuse("entity_unknown");
  const classBy = classAsked(args.value.classBy);
  const isListed =
    powers === null ||
    (Array.isArray(powers) &&
      powers.length > 0 &&
      powers.length <= 500 &&
      powers.every((one) => typeof one === "string" && idText(one) !== null));
  if (classBy === undefined || !isListed) return refuse("arguments_malformed");
  const asked = { powers, office, from, to, classBy } as UsesAsked;
  const composed = composeUses(state, ctx, asked, focus);
  return composed.ok ? accept(holdActs(state, ctx, composed.value, focus)) : composed;
}

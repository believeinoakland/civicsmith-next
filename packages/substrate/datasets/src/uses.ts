// Frozen tables of the held uses of powers: what obligations answers for the member, one row per act, with what the
// office said and decided, and beside it how many such acts are no row and why.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type HeldUse,
  heldUses,
  type Obligation,
  type ObligationId,
  obligationOf,
  standsOn,
} from "@civicsmith/substrate-obligations";
import type { ActHeld } from "@civicsmith/substrate-office-acts";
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
  provisionOf,
  saidReader,
} from "./acts-table.ts";
import { classAsked, classesOf, relationships } from "./class-of.ts";
import type { Place } from "./datasets.ts";
import { parseFreezeUses } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { about, over } from "./refusals.ts";
import { idText } from "./shapes.ts";
import { type DatasetsState, isMember } from "./state.ts";
import { idsOf, powersRest, Stated } from "./stated.ts";

/** The kinds of event that use a power. */
const USE_KINDS: readonly EventKind[] = ["discretion", "waiver", "assessment"];

type UsesAsked = Pick<Extract<FrozenOf, { readonly of: "uses" }>, "powers" | "office" | "from" | "to" | "classBy">;

/** An obligation as it is read on a day, each once. */
export function obligationReader(state: DatasetsState, ctx: CallContext) {
  const read = new Map<string, Obligation | null>();
  return (id: string, day: string): Obligation | null => {
    const key = `${id} ${day}`;
    if (!read.has(key)) {
      const one = obligationOf(state.obligations, ctx, id, day);
      read.set(key, one.ok ? one.value : null);
    }
    return read.get(key) ?? null;
  };
}

/** How the powers an act used stood on its day: one that was in force is enough, and else one of which that can't be
 *  told. Of a date that may be one of several days, only what both ends say of one version is said. What each answer
 *  turned on is held with it. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export function coveredBy(
  stood: readonly { readonly holds: "yes" | "no" | "not_told"; readonly on: readonly string[] }[],
  stated: Stated,
): "yes" | "no" | "not_told" {
  const yes = stood.filter(({ holds }) => holds === "yes");
  if (yes.length > 0) {
    stated.byAny(yes.map(({ on }) => on));
    return "yes";
  }
  for (const { on } of stood) stated.byAll(on);
  return stood.some(({ holds }) => holds === "not_told") ? "not_told" : "no";
}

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
  const readAt = obligationReader(state, ctx);
  const today = state.now().slice(0, 10);
  const stated = new Stated(state, ctx);
  const places: Place[] = [];
  for (const power of powers ?? []) {
    if (readAt(power, today)?.fields.modality !== "power") return refuse("obligation_unknown");
    // Its id is told in what the table was asked for, whether or not it has a use.
    stated.by(power);
  }
  const ask = { office: office as EntityId | null, from, to, limit: ACTS_MAX };
  const held = heldUses(state.obligations, ctx, powers === null ? ask : { ...ask, powers });
  if (!held.ok) return refuse(held.code);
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
    // That it is a use of a power asked for is told by the number too: whoever sees one such power may be told of it.
    stated.byAny(uses.map(({ power }) => [power]));
    if (event.value.status === "canceled") canceled += 1;
    else undated += 1;
  }
  const beside = unlinkedOf(state, ctx, { office, powers, from, to }, held.value.uses);
  if (beside === null || byEvent.size + beside.length > ACTS_MAX) return over("table_over", null, ACTS_MAX);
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
    const { deciders, subjects, cells } = eventCells(event, offices, stated);
    const { earliest, latest } = daysOf(event);
    const days = { earliest, latest };
    const stood = used.map((obligation) => {
      const ends = [earliest, latest].map((day) => (day === null ? null : readAt(obligation, day)?.inForce));
      const [first, last] = ends;
      const isOne =
        first != null && last != null && forceOf(first) === forceOf(last) && versionIn(first) === versionIn(last);
      const { on } = standsOn(state.obligations, ctx, { obligation, days, occurrence: null });
      return { holds: isOne ? forceOf(first) : ("not_told" as const), on };
    });
    const provisions = used.flatMap((power) => {
      const read = readAt(power, latest ?? today);
      return read === null ? [] : [provisionOf(power, read.fields.source)];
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
    stated,
    places,
    powers: powersRest(state, ctx, [...(powers ?? []), ...held.value.uses.map(({ power }) => power)]),
  });
}

const versionIn = (read: Obligation["inForce"]): string | null => ("answer" in read ? read.answer.version : null);

/** The dated acts of a kind that uses a power, by the office asked for or by those whose powers these are, that are
 *  linked to no power of its own that the call sees; `null` where they can't all be read. One that was only done to the office is none
 *  of its own. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
function unlinkedOf(
  state: DatasetsState,
  ctx: CallContext,
  { office, powers, from, to }: Omit<UsesAsked, "classBy">,
  uses: readonly HeldUse[],
): readonly { readonly event: Event; readonly office: EntityId }[] | null {
  const offices = new Set<EntityId>(uses.map((use) => use.office));
  if (office !== null) offices.add(office as EntityId);
  else
    for (const power of powers ?? []) {
      const read = obligationOf(state.obligations, ctx, power, state.now().slice(0, 10));
      if (read.ok) offices.add(read.value.fields.obligor);
    }
  const found = new Map<string, { readonly event: Event; readonly office: EntityId }>();
  const known = new Set<string>();
  for (const one of offices) {
    const linked = heldUses(state.obligations, ctx, { office: one, from, to, limit: ACTS_MAX });
    if (!linked.ok || linked.value.more) return null;
    for (const { event } of linked.value.uses) known.add(event);
  }
  for (const one of offices) {
    const read = eventsConcerning(state.time, ctx, one, USE_KINDS, EVENTS_CONCERNING_MAX, { from, to });
    if (!read.ok || read.value.truncated) return null;
    const ids = idsOf(state, ctx, one);
    for (const event of read.value.events) {
      const roles = event.participants.filter(({ entity }) => ids.has(entity)).map(({ role }) => role);
      const isDoneTo = roles.includes("subject") && !roles.includes("decider");
      if (!known.has(event.id) && !isDoneTo && dateGiven(event) !== null) found.set(event.id, { event, office: one });
    }
  }
  return [...found.values()];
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

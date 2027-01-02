// Frozen tables of the acts that one duty or prohibition covers: every dated event that sets it running, with how the
// duty stood to it, as obligations derives that, and never whether the duty was followed.
import { compare, type DateTime } from "@civicsmith/found-civil-time";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { bundlesGaveWay, originalsGone } from "@civicsmith/kernel-record";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import {
  type ObligationId,
  type Occurrence,
  type OccurrenceKey,
  obligationOf,
  occurrenceAt,
  occurrencesFor,
  type SeenWith,
  standsOn,
} from "@civicsmith/substrate-obligations";
import type { ActHeld } from "@civicsmith/substrate-office-acts";
import {
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventWindow,
  eventsConcerning,
} from "@civicsmith/substrate-time";
import type { ClassBy, FrozenOf, FrozenUses } from "../contract.ts";
import { focusAllowed } from "./acts.ts";
import {
  ACTS_MAX,
  type Cells,
  type Composed,
  daysOf,
  eventCells,
  forceOf,
  holdActs,
  mayLieIn,
  provisionOf,
  readThrough,
  saidReader,
} from "./acts-table.ts";
import { classAsked, classesOf, relationships } from "./class-of.ts";
import type { Place } from "./datasets.ts";
import { parseFreezeOccurrences } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { about, over } from "./refusals.ts";
import { idText } from "./shapes.ts";
import { type DatasetsState, isMember } from "./state.ts";
import { idsOf, idsOfRests, restedOn, restsSeen, Stated } from "./stated.ts";

export type OccurrencesAsked = {
  readonly obligation: string;
  readonly asOf: string;
  readonly from: string;
  readonly to: string;
  readonly classBy: ClassBy | null;
};

type Code =
  | "arguments_malformed"
  | "obligation_unknown"
  | "duty_without_acts"
  | "occurrences_unread"
  | "date_malformed"
  | "table_unknown"
  | "subject_class_refused"
  | "table_over";

/** How a duty stood to an act, by the first line that holds: the table at the head of `substrate/dataset-forms`. */
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export function coveredOf(occurrence: Pick<Occurrence, "derivation"> | null): "yes" | "no" | "not_told" | "ended" {
  if (occurrence === null) return "no";
  const { sourceInForce, heldAgainst, sourceEnded } = occurrence.derivation;
  if ("answer" in sourceInForce && sourceInForce.answer.answer === "undetermined") return "not_told";
  if (heldAgainst?.lies === "undetermined") return "not_told";
  return sourceEnded === undefined ? "yes" : "ended";
}

/** The source that reads the changes recorded, which no state here goes by. */
const RECORDED = "transitions";

/** How often a table is worked out again because something went while it was waited for. */
const TRIES = 3;

/** Works out the table of a duty's acts. What obligations derives is waited for first; everything else is read in one
 *  turn after it. Where something that a cell rests on went meanwhile, or a file gave way, it is all worked out again. */
export async function composeOccurrences(
  state: DatasetsState,
  ctx: CallContext,
  asked: OccurrencesAsked,
  focus: string | null,
): Promise<Outcome<Composed, Code, OffendingItems>> {
  const filesGone = () =>
    [...bundlesGaveWay(state.record, ctx)].reduce((sum, one) => sum + originalsGone(state.record, one).length + 1, 0);
  for (let tried = 0; tried < TRIES; tried += 1) {
    const before = filesGone();
    const waited = await derived(state, ctx, asked);
    if (!waited.ok) return waited;
    const composed = composedNow(state, ctx, asked, focus, waited.value);
    if (!composed.ok) return composed;
    if (composed.value === null || filesGone() !== before) continue;
    const told = { ...composed.value, events: [] };
    if (restsSeen(state, ctx, told, state.nowOf(idsOfRests(composed.value.rests)))) return accept(composed.value);
  }
  return refuse("occurrences_unread");
}

/** How a duty stood to one event: an occurrence, none for the source's day, or outside the condition; with what must be
 *  seen to be told so, asked in the turn that answered it. */
type Stood = {
  readonly as: Occurrence | "not_owed" | "outside";
  readonly on: readonly string[];
  readonly beside: readonly SeenWith[];
};

type Derived = {
  readonly version: number;
  readonly asOf: Instant;
  readonly stood: ReadonlyMap<string, Stood>;
  /** Every event that sets the duty running, by id: of the days asked, and with no known day. */
  readonly events: ReadonlySet<string>;
};

/** The events that set a duty running, as the call sees them now, or why they can't be read. */
function eventsOf(state: DatasetsState, ctx: CallContext, asked: OccurrencesAsked) {
  const read = obligationOf(state.obligations, ctx, asked.obligation, state.now().slice(0, 10));
  if (!read.ok) return refuse("obligation_unknown");
  const { modality, trigger } = read.value.fields;
  if (modality === "power" || trigger.kind !== "event") return refuse("duty_without_acts");
  const of = (window: EventWindow) =>
    eventsConcerning(state.time, ctx, trigger.entity, [trigger.eventKind], EVENTS_CONCERNING_MAX, window);
  const [dated, undated] = [readThrough(of, { from: asked.from, to: asked.to }, state.zone()), of({ undated: true })];
  if (!dated.ok && dated.code === "over") return over("table_over", null, ACTS_MAX);
  if (!dated.ok) return refuse(dated.code === "date_malformed" ? "date_malformed" : "occurrences_unread");
  if (!undated.ok || undated.value.truncated) return refuse("occurrences_unread");
  const events = [...new Map([...dated.value, ...undated.value.events].map((one) => [one.id, one])).values()];
  if (events.length > ACTS_MAX) return over("table_over", events.length, ACTS_MAX);
  return accept({ duty: read.value, events });
}

/** What obligations derives of the acts: their occurrences; and which events lie outside its condition, or set off none
 *  for their day. */
async function derived(
  state: DatasetsState,
  ctx: CallContext,
  asked: OccurrencesAsked,
): Promise<Outcome<Derived, Code, OffendingItems>> {
  const { obligation, asOf, from, to } = asked;
  const first = eventsOf(state, ctx, asked);
  if (!first.ok) return first;
  const read = await occurrencesFor(state.obligations, ctx, { obligation, asOf, from, to });
  if (!read.ok) return refuse(read.code);
  const isUnread = (unread: readonly { readonly source: string }[]) => unread.some(({ source }) => source !== RECORDED);
  if (isUnread(read.value.unread)) return refuse("occurrences_unread");
  const given = new Map(first.value.events.map((event) => [event.id as string, event]));
  const stood = new Map<string, Stood>();
  const stands = (id: string, as: Stood["as"]): void => {
    const event = given.get(id);
    if (event === undefined) return;
    const occurrence = typeof as === "string" ? null : as;
    const ask = { obligation: first.value.duty.id, days: daysOf(event), occurrence };
    const { on, beside } = standsOn(state.obligations, ctx, occurrence === null ? { ...ask, event: event.id } : ask);
    stood.set(id, { as, on, beside });
  };
  for (const { trigger } of read.value.outside) stands(trigger.ref, "outside");
  for (const one of read.value.occurrences) stands(one.trigger.ref, one);
  const undated = new Set<string>(read.value.undated.map(({ trigger }) => trigger.ref));
  const { id: duty, withdrawn } = first.value.duty;
  for (const [id, event] of given) {
    if (stood.has(id) || undated.has(id)) continue;
    const when = dateGiven(event) as DateTime | null;
    // The duty asked nothing of one from after it was withdrawn.
    if (withdrawn !== null && when !== null && compare(when, withdrawn.at) === "after") continue;
    const { on, beside, sourceInForce } = standsOn(state.obligations, ctx, {
      obligation: duty,
      days: daysOf(event),
      occurrence: null,
      event: event.id,
    });
    // One of the days asked would have been answered as outside, if it were.
    if (sourceInForce !== null && forceOf(sourceInForce) === "no" && mayLieIn(event, from, to)) {
      stood.set(id, { as: "not_owed", on, beside });
      continue;
    }
    // Any other lies at an end of the days, which its own zone puts outside them. Each is looked for among all that set
    // the duty running, so it is asked by its key only where nothing else tells.
    const occurrence = occurrenceKeyOf(obligation as ObligationId, "event", id);
    const one = await occurrenceAt(state.obligations, ctx, { obligation, occurrence, asOf });
    if (one.ok) {
      if (isUnread(one.value.unread)) return refuse("occurrences_unread");
      stands(id, one.value.occurrence);
      continue;
    }
    if (one.code === "occurrence_unread") return refuse("occurrences_unread");
    if (one.outside !== undefined) stands(id, "outside");
    else if (one.notOwed !== undefined) stands(id, "not_owed");
  }
  return accept({ version: read.value.version, asOf: read.value.asOf, stood, events: new Set(given.keys()) });
}

/** The table by what was derived, read in one turn; `null` where the events are others than when it was derived. */
function composedNow(
  state: DatasetsState,
  ctx: CallContext,
  asked: OccurrencesAsked,
  focus: string | null,
  { version, asOf, stood, events }: Derived,
): Outcome<Composed | null, Code, OffendingItems> {
  const now = eventsOf(state, ctx, asked);
  if (!now.ok) return now;
  const { duty } = now.value;
  if (duty.version !== version) return accept(null);
  if (now.value.events.length !== events.size || now.value.events.some(({ id }) => !events.has(id)))
    return accept(null);
  const obligation = duty.id;
  const [stated, places] = [new Stated(state, ctx), [] as Place[]];
  stated.by(obligation);
  const classes = classesOf(state, ctx, asked.classBy, focus, stated, places);
  if ("ok" in classes) return classes;
  const { trigger } = duty.fields;
  const named = trigger.kind === "event" ? idsOf(state, ctx, trigger.entity) : new Set<string>();
  const count = { outside: 0, canceled: 0, undated: 0 };
  const acts: { readonly event: Event; readonly occurrence: Occurrence | null }[] = [];
  const isDated = (event: Event) => dateGiven(event) !== null;
  const order = (event: Event) => daysOf(event).earliest ?? "";
  const sorted = [...now.value.events].sort((a, b) =>
    order(a) === order(b) ? (a.id < b.id ? -1 : 1) : order(a) < order(b) ? -1 : 1,
  );
  for (const event of sorted) {
    const how = stood.get(event.id);
    const lies = how?.as === "outside";
    // One from after the duty was withdrawn, of which nothing was ever asked, is neither.
    if (!lies && isDated(event) && how === undefined) continue;
    // That it is counted at all tells that it names the one whose act sets the duty running.
    stated.naming(event, named);
    if (!lies && isDated(event)) {
      stated.byAll(how?.on ?? []);
      for (const one of how?.beside ?? []) stated.seenWith(one);
      acts.push({ event, occurrence: typeof how?.as === "object" ? how.as : null });
      continue;
    }
    // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
    stated.beside(event);
    if (lies) {
      stated.byAll(how.on);
      for (const one of how.beside) stated.seenWith(one);
    }
    count[lies ? "outside" : event.status === "canceled" ? "canceled" : "undated"] += 1;
  }
  const askings: readonly ActHeld[] = acts.map(({ event, occurrence }) => ({
    obligation,
    occurrence: occurrence?.key ?? (occurrenceKeyOf(obligation, "event", event.id) as OccurrenceKey),
    startedBy: event.id,
  }));
  const said = saidReader(state, ctx, askings, stated, places);
  const between = relationships(state, ctx, stated);
  const office = duty.fields.obligor;
  const rows = acts.map(({ event, occurrence }, i) => {
    const { deciders, subjects, cells } = eventCells(event, [office], stated);
    const more: Cells = {
      provision: provisionOf(obligation, duty.fields.source),
      covered: coveredOf(occurrence),
      subject_class: classes.of(event, subjects),
      relationship: between(event, subjects, [...deciders, office]),
      state: occurrence === null ? { why: "not_owed" } : occurrence.state,
      // A reason is held of an occurrence, and there is none.
      ...(occurrence === null ? { reason_said: { why: "not_owed" }, reason: { why: "not_owed" } } : said([i], false)),
    };
    return { event, cells: { ...cells, ...more } };
  });
  if (classes.metPerson()) return about("subject_class_refused", "class_people");
  const frozen = { of: "occurrences", obligation, version, asOf, from: asked.from, to: asked.to } as const;
  return accept({
    frozen: { ...frozen, classBy: asked.classBy, ...count } as FrozenOf,
    acts: rows,
    places,
    ...restedOn(state, ctx, stated, [obligation]),
  });
}

/** Freezes the acts that a duty covers into a table. A machine never freezes one. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:4ahvgz — Every read of occurrences names the date it is read as of
export async function freezeOccurrencesRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<FrozenUses, Code | "not_a_member" | "focus_refused", OffendingItems>> {
  const args = parseFreezeOccurrences(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { obligation, asOf, from, to, focus } = args.value;
  const isAllowed = () => focus === null || (idText(focus) !== null && focusAllowed(state, ctx, focus));
  if (!isAllowed()) return refuse("focus_refused");
  const classBy = classAsked(args.value.classBy);
  if (classBy === undefined) return refuse("arguments_malformed");
  const composed = await composeOccurrences(state, ctx, { obligation, asOf, from, to, classBy }, focus);
  if (!composed.ok) return composed;
  if (!isAllowed()) return refuse("focus_refused");
  return accept(holdActs(state, ctx, composed.value, focus));
}

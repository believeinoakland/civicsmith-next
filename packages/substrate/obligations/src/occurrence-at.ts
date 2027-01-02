// One occurrence read by its key, with what its trigger's date and its obligation's source rest on; and those one item
// of a trigger source started.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { clauseAt } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import { isOccurrenceKey } from "@civicsmith/substrate-obligation-forms";
import { datedFactOf, eventOf } from "@civicsmith/substrate-time";
import type {
  EventOutside,
  NotOwed,
  ObligationId,
  OccurrenceGround,
  OccurrenceKey,
  OccurrenceRead,
  OccurrenceTrigger,
  OccurrenceUnread,
  SourceEnded,
  SourceUnread,
  StartedOccurrences,
} from "../contract.ts";
import { parseStartedByEvent } from "./declare.ts";
import { forceReader } from "./force.ts";
import { fieldsOf, type Held, seenHeld } from "./held.ts";
import { itemOf, itemTrigger, ofEvent, triggerNamed } from "./named.ts";
import {
  afterWithdrawal,
  deriveOccurrence,
  type EventRests,
  instantOf,
  isDuty,
  notOwedOf,
  outsideOf,
  traced,
} from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION, VERSION } from "./tables.ts";

/** What the trigger's date rests on, or `null` where the obligation itself states it. */
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
function triggerGround(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  trigger: OccurrenceTrigger,
): OccurrenceGround | null {
  const unknown: OccurrenceGround = { grade: { scale: "capture", letter: null }, passages: [] };
  if (trigger.kind === "event") {
    const event = eventOf(state.time, ctx, trigger.ref);
    const governs = event.ok ? event.value.attestations.find((one) => one.governs) : undefined;
    if (governs === undefined) return unknown;
    const fact = "datedFact" in governs.by ? datedFactOf(state.time, ctx, governs.by.datedFact) : null;
    return { grade: governs.grade, passages: fact === null ? [] : [fact.passage] };
  }
  const fields = fieldsOf(held);
  if (trigger.kind !== "source" || fields.trigger.kind !== "source") return null;
  const grade = itemOf(state, ctx, text(held.row.id), fields.trigger.source, trigger.ref).item?.grade;
  return grade === undefined ? unknown : { grade, passages: [] };
}

/** What the obligation's source rests on, as the call reads it. */
// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:0r5d1h — An obligation from practice or a dependency is always labeled as such
function sourceGround(state: ObligationsState, ctx: CallContext, held: Held): OccurrenceGround {
  const { source } = fieldsOf(held);
  const passages = (held: readonly CitedPassage[], letter: "C" | null = null): OccurrenceGround => ({
    grade: { scale: "capture", letter },
    passages: held.map(({ document, extent }) => ({ document, extent })),
  });
  switch (source.kind) {
    case "norm":
    case "court": {
      if (source.path !== null) {
        const portion = portionOf(state.norms, ctx, source.norm, source.path);
        return passages(portion.ok ? [portion.value.passage] : []);
      }
      const norm = normOf(state.norms, ctx, source.norm);
      return passages(norm.ok && norm.value.held.state === "text" ? norm.value.held.text : []);
    }
    case "clause": {
      const clause = clauseAt(state.contracts, ctx, source.clause);
      return clause.ok ? passages([clause.value.clause.passage], "C") : passages([]);
    }
    case "recommendation":
      return passages([source.cites]);
    case "practice":
      return passages(source.cites);
    case "dependency": {
      const author = held.versions.at(-1)?.by;
      if (author === undefined) throw new TypeError("obligations: an obligation holds no version");
      return { grade: { scale: "testimony", letter: "D", author }, passages: [] };
    }
  }
}

/** The occurrence of a held obligation that an instance of its trigger starts, as of the instant. */
function derivedOf(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  trigger: OccurrenceTrigger,
  resting: EventRests | null,
  asOf: Instant,
) {
  const fields = fieldsOf(held);
  const force = forceReader(state, ctx, fields);
  const { id, version, withdrawn_at } = held.row;
  const withdrawnAt = textOrNull(withdrawn_at);
  const by = [state, ctx, text(id), Number(version), fields, trigger, asOf, force, resting, withdrawnAt] as const;
  const one = deriveOccurrence(...by);
  return { ...one, occurrence: traced(state, ctx, text(id), one.occurrence) };
}

/** Takes an obligation, an occurrence's key and the instant, and answers the occurrence with what it rests on. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:8ghvb1 — Undetermined is a first-class answer
export async function occurrenceAtRun(
  state: ObligationsState,
  ctx: CallContext,
  ask: { readonly obligation: string; readonly occurrence: string; readonly asOf: string },
): Promise<
  Outcome<
    OccurrenceRead,
    "date_malformed" | "obligation_unknown" | "occurrence_unknown" | OccurrenceUnread,
    { readonly unread?: readonly SourceUnread[]; readonly outside?: EventOutside; readonly notOwed?: NotOwed }
  >
> {
  const asOf = instantOf(ask.asOf);
  if (asOf === null) return refuse("date_malformed");
  const held = seenHeld(state, ctx, ask.obligation);
  if (held === null) return refuse("obligation_unknown");
  if (!isOccurrenceKey(ask.occurrence)) return refuse("occurrence_unknown");
  const key = ask.occurrence;
  const found = await triggerNamed(state, ctx, held, key, asOf);
  const { trigger } = found;
  if (trigger === null)
    return found.unread.length > 0
      ? refuse("occurrence_unread", { unread: found.unread })
      : refuse("occurrence_unknown");
  const derived = derivedOf(state, ctx, held, trigger, found.resting, asOf);
  if (derived.none === "outside") return refuse("occurrence_unknown", { outside: outsideOf(derived.occurrence) });
  if (derived.none !== null) return refuse("occurrence_unknown", { notOwed: notOwedOf(derived.occurrence) });
  return accept({
    obligation: text(held.row.id) as ObligationId,
    version: Number(held.row.version),
    asOf,
    occurrence: derived.occurrence,
    trigger: triggerGround(state, ctx, held, trigger),
    source: sourceGround(state, ctx, held),
    unread: derived.unread,
  });
}

/** The obligations whose current version a trigger source sets running, by id. */
const setRunningBy = (state: ObligationsState, source: string) =>
  state.rows(
    sql`SELECT o.id AS id FROM ${OBLIGATION} o JOIN ${VERSION} v ON v.obligation = o.id AND v.version = o.version WHERE json_extract(v.fields, '$.trigger.kind') = 'source' AND json_extract(v.fields, '$.trigger.source') = ${source} ORDER BY o.id`,
  );

/** Whether what a held obligation rests on was over by a day, the portion alone where it names one; nothing of one withdrawn. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
const endedOf = (state: ObligationsState, ctx: CallContext, held: Held, today: string): SourceEnded | null =>
  textOrNull(held.row.withdrawn_at) !== null ? null : forceReader(state, ctx, fieldsOf(held)).ended(today, today);
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function dutyEndedRead(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  today: string,
): SourceEnded | null {
  const held = seenHeld(state, ctx, obligation);
  return held === null ? null : endedOf(state, ctx, held, today);
}
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export const dutiesEndedRead = (
  state: ObligationsState,
  ctx: CallContext,
  source: string,
  today: string,
): readonly ObligationId[] =>
  setRunningBy(state, source).flatMap((row) => {
    const held = seenHeld(state, ctx, row.id);
    return held === null || endedOf(state, ctx, held, today) === null ? [] : [text(row.id) as ObligationId];
  });

/** Takes a trigger source's name, one item of it and the instant, and answers the occurrence it started of each
 *  obligation the call may see that the source sets running, by the obligation's current version. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function startedByRun(
  state: ObligationsState,
  ctx: CallContext,
  source: string,
  ref: Id<string>,
  at: string,
): Outcome<StartedOccurrences, "date_malformed"> {
  const asOf = instantOf(at);
  if (asOf === null) return refuse("date_malformed");
  // Said whatever obligations there are, so that it tells nothing of one the call may not see.
  if (!state.slots.triggers.has(source))
    return accept({ asOf, started: [], unread: [{ source, why: "unregistered", code: null }] });
  const started: StartedOccurrences["started"][number][] = [];
  const unread: SourceUnread[] = [];
  const miss = (one: SourceUnread): void => {
    if (!unread.some((x) => x.source === one.source && x.why === one.why && x.code === one.code)) unread.push(one);
  };
  for (const row of setRunningBy(state, source)) {
    const held = seenHeld(state, ctx, row.id);
    if (held === null) continue;
    const asked = itemOf(state, ctx, text(row.id), source, ref);
    if (asked.unread !== null) miss(asked.unread);
    if (asked.item === null) continue;
    const trigger = itemTrigger(asked.item);
    if (afterWithdrawal(state, ctx, fieldsOf(held), trigger, null, textOrNull(held.row.withdrawn_at))) continue;
    const derived = derivedOf(state, ctx, held, trigger, null, asOf);
    if (derived.none !== null) continue;
    derived.unread.forEach(miss);
    started.push({
      obligation: text(row.id) as ObligationId,
      version: Number(held.row.version),
      occurrence: derived.occurrence,
    });
  }
  return accept({ asOf, started, unread });
}

/** What an event started of each obligation that the call may see, by the obligation's current version: what goes from
 *  the call's sight with the event. Of an obligation that it may not see, nothing. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function startedByEventRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    readonly {
      readonly obligation: ObligationId;
      readonly act: string;
      readonly occurrence: OccurrenceKey;
      readonly overdue: boolean;
    }[],
    "arguments_malformed" | "date_malformed" | "event_unknown",
    OffendingItems
  >
> {
  const args = parseStartedByEvent(given);
  if (!args.ok) return args;
  const asOf = instantOf(args.value.asOf);
  if (asOf === null) return refuse("date_malformed");
  const event = eventOf(state.time, ctx, args.value.event);
  if (!event.ok) return refuse("event_unknown");
  const rows = state.rows(
    sql`SELECT o.id AS id FROM ${OBLIGATION} o JOIN ${VERSION} v ON v.obligation = o.id AND v.version = o.version WHERE json_extract(v.fields, '$.trigger.kind') = 'event' AND json_extract(v.fields, '$.trigger.eventKind') = ${event.value.kind} ORDER BY o.id`,
  );
  return accept(
    rows.flatMap((row) => {
      const held = seenHeld(state, ctx, row.id);
      if (held === null) return [];
      const { trigger, resting } = ofEvent(state, ctx, held, event.value.id);
      if (trigger === null) return [];
      const fields = fieldsOf(held);
      if (afterWithdrawal(state, ctx, fields, trigger, resting, textOrNull(held.row.withdrawn_at))) return [];
      const { none, occurrence } = derivedOf(state, ctx, held, trigger, resting, asOf);
      if (none !== null) return [];
      return [
        {
          obligation: text(held.row.id) as ObligationId,
          act: fields.performance.act,
          occurrence: occurrence.key,
          overdue: isDuty(fields) && [occurrence.state, occurrence.transitions.at(-1)?.state].includes("overdue"),
        },
      ];
    }),
  );
}

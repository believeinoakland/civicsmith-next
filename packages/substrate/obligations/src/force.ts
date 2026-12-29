// Whether what an obligation rests on was in force on the day that sets an occurrence off, and what that answer rests on.
// A norm or an order is asked of its own day, and never of the day of the reading; practice, a dependency, a
// recommendation and a contract's clause are held as what they are, and never said to be in force or not.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, purgedBundle } from "@civicsmith/kernel-record";
import {
  type InForceAnswer,
  knownThroughOf,
  type NormId,
  normOf,
  overridesAt,
  relationsAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { eventOf, limitedTo, seenOrGone } from "@civicsmith/substrate-time";
import type { InForceRead, ObligationFields } from "../contract.ts";
import { attestedIn } from "./behind.ts";
import { actsOn, endingNorms, endReader } from "./ended.ts";
import { type Gone, goneSeen, inForceOn, periodOf } from "./held.ts";
import { type DatedBy, datedBeside, datedBy, eventSeen, idsIn } from "./rests.ts";
import { addDays, isObject } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** Inclusive local days, `null` at an end left open. */
export type Days = { readonly earliest: string | null; readonly latest: string | null };

/** Whether an occurrence's source was in force on the day that sets it off: it was, or it is of a kind that is never
 *  asked (`yes`); it is known not to have been, on every day that may be (`no`); or that can't be told (`unsure`). */
export type Force = { readonly read: InForceRead; readonly holds: "yes" | "no" | "unsure" };

/** How many days that an imprecise date may fall on are asked one by one. */
const EACH_MAX = 366;

// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
const holdsBy = ({ answer }: InForceAnswer): Force["holds"] =>
  answer === "in_force" ? "yes" : answer === "undetermined" ? "unsure" : "no";

/** What answers, for one obligation and one call, whether its source was in force on the days given; and, by `ended`,
 *  whether it had ended before a due date. */
export type ForceReader = ((days: Days) => Force) & { readonly ended: ReturnType<typeof endReader> };

/** What answers, for one obligation and one call, whether its source was in force on the days given. Where they are
 *  several it holds or doesn't only as it does on each. A day asked once isn't asked again. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:8ghvb1 — Undetermined is a first-class answer
export function forceReader(
  state: ObligationsState,
  ctx: CallContext,
  fields: Pick<ObligationFields, "source">,
): ForceReader {
  const period = periodOf(state, ctx, fields);
  const memo = new Map<string, InForceRead>();
  const on = (day: string): InForceRead => {
    const read = memo.get(day) ?? inForceOn(state, ctx, fields, day, period);
    memo.set(day, read);
    return read;
  };
  const over = ({ earliest, latest }: Days): Force => {
    const [first, last] = [earliest ?? latest, latest ?? earliest];
    const one = on(first ?? "0001-01-01");
    if (!("answer" in one)) return { read: one, holds: "yes" };
    const other = on(last ?? "9999-12-31");
    if (!("answer" in other)) return { read: other, holds: "yes" };
    const holds = holdsBy(one.answer);
    if (earliest !== null && earliest === latest) return { read: one, holds };
    const unsure = (): Force => {
      const untold = [one, other].find(({ answer }) => answer.answer === "undetermined");
      const versions = [one, other].flatMap(({ answer }) => answer.version ?? []);
      const removed = [one, other].flatMap(({ answer }) => answer.removed ?? []);
      const answer: InForceAnswer = {
        ...{ answer: "undetermined", reason: { noVersionDecides: [...new Set(versions)] }, version: null },
        ...(removed.length === 0 ? {} : { removed }),
      };
      return { read: untold ?? { source: one.source, answer }, holds: "unsure" };
    };
    if (earliest === null || latest === null || holds === "unsure" || holds !== holdsBy(other.answer)) return unsure();
    // One version of a whole text stands for one stretch of days, so what holds at both ends holds between them.
    const isWhole = "path" in fields.source && fields.source.path === null;
    if (holds === "yes" && isWhole && one.answer.version === other.answer.version) return { read: one, holds };
    let asked = 0;
    for (let day = addDays(earliest, 1); day < latest; day = addDays(day, 1)) {
      const between = on(day);
      asked += 1;
      if (asked > EACH_MAX || !("answer" in between) || holdsBy(between.answer) !== holds) return unsure();
    }
    return { read: one, holds };
  };
  return Object.assign(over, { ended: endReader(state, ctx, fields.source, on) });
}

/** What a recorded change's word on its source rests on: the norm and the days it was asked of; whether it was in force on
 *  them, as the change has it (`no` where it says that nothing was owed for that); whether it says that the source had
 *  ended before the due date (`ended`); and what the answer turned on: the ids
 *  of documents, norms and events, and the events with what gave the day of each. Where the record's answer and the one
 *  that everybody reads part, or had parted, `to` says who alone is told of the change: whoever sees all that it turned on
 *  (`seers`), or everybody else (`others`). Where the two agree again, `parted` holds what had parted them, each apart: who
 *  sees all of one of these was told otherwise by it, and is told of the change, though they don't see the rest, where
 *  what they read of the source themselves gives it too. A later change that both give keeps it, with what the record's
 *  answer turned on then (`whole`), of whom the same is asked. */
export type ForceRests = {
  readonly source: Extract<ObligationFields["source"], { readonly kind: "norm" | "court" }>;
  readonly days: Days;
  readonly holds: Force["holds"];
  readonly ended?: true;
  readonly by: readonly string[];
  readonly events: readonly DatedBy[];
  readonly to?: "seers" | "others";
  readonly parted?: readonly Pick<ForceRests, "by" | "events">[];
  readonly whole?: Pick<ForceRests, "by" | "events">;
};

const withSight = (ctx: CallContext, projects: "all" | readonly []): CallContext =>
  ({ ...ctx, sight: { projects, skeleton: [], administers: false } }) as unknown as CallContext;

/** The call with the sight that everybody has: of no project's own material. */
export const withoutProjects = (ctx: CallContext): CallContext => withSight(ctx, []);

/** What an in-force answer of a norm on the days turns on, as the call sees it: the documents that say it, those that date
 *  an event it goes by among them; the norms, and what else it names, by their ids; and the events. Where it is said, or
 *  isn't, that the source had ended, `withEnd` adds all that this is told by (`endReader`). */
export function forceBehind(
  state: ObligationsState,
  ctx: CallContext,
  source: ForceRests["source"],
  read: InForceRead,
  { earliest, latest }: Days,
  withEnd = false,
): {
  readonly documents: readonly string[];
  readonly norms: readonly string[];
  readonly events: readonly DatedBy[];
} {
  const documents: string[] = [];
  const beside: string[] = [];
  const events = new Set<string>();
  if (!("answer" in read)) return { documents, norms: beside, events: [] };
  const { reason, answer, version } = read.answer;
  const isUnsure = answer === "undetermined";
  const boundBy = "boundBy" in reason ? reason.boundBy : null;
  const dates = [...new Set([earliest, latest])].filter((day) => day !== null);
  const norms = new Set<NormId>([
    source.norm,
    ...(version === null ? [] : [version]),
    ...(normsIn(reason) as readonly NormId[]),
    ...(withEnd ? endingNorms(state, ctx, source.norm).keys() : []),
  ]);
  for (const date of dates) {
    const own = versionInForce(state.norms, ctx, { norm: source.norm, date });
    for (const { id } of own.ok ? own.value.laterVersions : []) norms.add(id);
  }
  for (const id of norms) {
    beside.push(id);
    const norm = normOf(state.norms, ctx, id);
    if (!norm.ok) continue;
    for (const bound of [norm.value.period.start, norm.value.period.end])
      if (bound.stated) {
        if ("event" in bound) events.add(bound.event);
        else documents.push(bound.cites.document);
      }
    const relations = relationsAt(state.norms, ctx, id, "temporal");
    for (const relation of relations.ok ? relations.value : []) {
      const { id: fact, from, to, cites, effective } = relation;
      const isTold = isUnsure || fact === boundBy || (withEnd && actsOn(relation, id, source.path));
      if (to.norm !== id || !isTold) continue;
      documents.push(cites.document);
      beside.push(from.norm);
      if (effective !== null && "event" in effective) events.add(effective.event);
    }
    if ("knownThrough" in reason) {
      const known = knownThroughOf(state.norms, ctx, id);
      for (const one of known.ok ? known.value : [])
        if (one.id === reason.knownThrough) documents.push(one.source.document);
    }
    if (source.path === null || !(isUnsure || answer === "overridden")) continue;
    for (const date of dates) {
      const over = overridesAt(state.norms, ctx, { norm: id, path: source.path, date });
      for (const { override } of over.ok ? over.value : []) {
        documents.push(override.cites.document);
        beside.push(override.by.norm);
        if ("event" in override.until) events.add(override.until.event);
      }
    }
  }
  const dated = [...events].sort().flatMap((id) => {
    const event = eventOf(state.time, ctx, id);
    return event.ok ? [datedBy(event.value)] : [];
  });
  for (const { event, governing, putOffBy } of dated)
    for (const one of [governing, putOffBy]) if (one !== null) documents.push(...attestedIn(state, ctx, event, one));
  return {
    documents: [...new Set(documents)].sort(),
    norms: [...new Set([...beside, ...idsIn(read)])].sort(),
    events: dated,
  };
}

/** The norms that an answer's reason names. */
const normsIn = (reason: unknown): readonly string[] =>
  typeof reason === "string"
    ? reason.startsWith("STD-")
      ? [reason]
      : []
    : Array.isArray(reason)
      ? reason.flatMap(normsIn)
      : isObject(reason)
        ? Object.values(reason).flatMap(normsIn)
        : [];

/** Whether a document was deleted and the call's sight is one that saw it. One that says no more whom it was limited to,
 *  as one purged, was seen by nobody. */
function sawGone(state: ObligationsState, ctx: CallContext, id: string): boolean {
  const document = id as Id<string>;
  if (bundleHeld(state.record, document) || purgedBundle(state.record, document)) return false;
  const to = limitedTo(state.time, document);
  return to.length > 0 && seenOrGone(state.time, ctx, document, to);
}

/** Whether a call sees all that a recorded change's word on its source turned on (`seen`), or saw it before a document of
 *  that was deleted (`saw`), by which it stays on the line it was told; else `hidden`. A norm, an event or an attestation
 *  that nobody sees any longer went with such a document, which then says for it who saw it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function forceSeen(
  state: ObligationsState,
  ctx: CallContext,
  { by, events }: Pick<ForceRests, "by" | "events">,
  gone: ReturnType<Gone>,
): "seen" | "saw" | "hidden" {
  const isNamed = (id: string): boolean => id.startsWith("STD-") || id.startsWith("EVT-");
  const unseen = by.filter((id) => !isNamed(id) && !state.sees(ctx, id) && !goneSeen(state, ctx, gone, id));
  if (!unseen.every((id) => sawGone(state, ctx, id))) return "hidden";
  const isGiven = (one: CallContext, id: string): boolean =>
    id.startsWith("STD-") ? normOf(state.norms, one, id as NormId).ok : eventOf(state.time, one, id).ok;
  const isDated = (one: CallContext, by: DatedBy): boolean => eventSeen(state, one, by.event, datedBeside(by));
  const names = by.filter((id) => isNamed(id) && !isGiven(ctx, id));
  const dated = events.filter((one) => !isDated(ctx, one));
  if (unseen.length + names.length + dated.length === 0) return "seen";
  const whole = withSight(ctx, "all");
  const isGone = !names.some((id) => isGiven(whole, id)) && !dated.some((one) => isDated(whole, one));
  return unseen.length > 0 && isGone ? "saw" : "hidden";
}

/** Whether a call goes by a recorded change, and not only others do (`ForceRests.to`). `leads` is asked whether it is one
 *  to them, who may have kept, by what they read, what neither line said meanwhile. Whoever saw a part of what had parted
 *  the two answers and doesn't see the rest is asked for by `own`: whether what they read of the source themselves gives
 *  that state too. One it doesn't give would take a deadline from them, or give one, by what they may not see, and hint at
 *  that. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isToldOf(
  state: ObligationsState,
  ctx: CallContext,
  force: ForceRests,
  gone: ReturnType<Gone>,
  leads: (by: "line" | "own") => boolean,
): boolean {
  const { to, parted = [], whole = force } = force;
  if (to === undefined && parted.length === 0) return true;
  const sees = (one: Pick<ForceRests, "by" | "events">) => forceSeen(state, ctx, one, gone) !== "hidden";
  if (to === "others") return !sees(force) && leads("line");
  if (!parted.some(sees)) return (to === undefined || sees(force)) && leads("line");
  return leads([whole, ...parted].every(sees) ? "line" : "own");
}

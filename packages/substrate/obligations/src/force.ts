// Whether what an obligation rests on was in force on the day that sets an occurrence off, and what that answer rests on.
// A norm or an order is asked of its own day, and never of the day of the reading; practice, a dependency, a
// recommendation and a contract's clause are held as what they are, and never said to be in force or not.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type InForceAnswer,
  knownThroughOf,
  type NormId,
  normOf,
  overridesAt,
  relationsAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type { InForceRead, ObligationFields } from "../contract.ts";
import { attestedIn } from "./behind.ts";
import { type Gone, goneSeen, inForceOn, periodOf } from "./held.ts";
import { type DatedBy, datedBeside, datedBy, eventSeen, idsIn } from "./rests.ts";
import { addDays, canonical, isObject } from "./shapes.ts";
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
): (days: Days) => Force {
  const period = periodOf(state, ctx, fields);
  const memo = new Map<string, InForceRead>();
  const on = (day: string): InForceRead => {
    const read = memo.get(day) ?? inForceOn(state, ctx, fields, day, period);
    memo.set(day, read);
    return read;
  };
  return ({ earliest, latest }) => {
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
}

/** What a recorded change's word on its source rests on: the norm and the days it was asked of, whether it was in force on
 *  them (`no` where the change says that nothing was owed for that), and what the answer turned on, by which who may see it
 *  is told: the ids of documents and norms, and the events, each with what gave its day. `apart` where it was not in force,
 *  and the change says what stands for whoever may not see that: they are told of it, and nobody else is. */
export type ForceRests = {
  readonly source: Extract<ObligationFields["source"], { readonly kind: "norm" | "court" }>;
  readonly days: Days;
  readonly holds: Force["holds"];
  readonly by: readonly string[];
  readonly events: readonly DatedBy[];
  readonly apart?: true;
};

/** The call with the sight that everybody has: of no project's own material. */
export const withoutProjects = (ctx: CallContext): CallContext =>
  ({ ...ctx, sight: { projects: [], skeleton: [], administers: false } }) as unknown as CallContext;

/** What an in-force answer of a norm on the days turns on, as the call sees it: the documents that say it, those that date
 *  an event it goes by among them, the norms, and the events. */
export function forceBehind(
  state: ObligationsState,
  ctx: CallContext,
  source: ForceRests["source"],
  read: InForceRead,
  { earliest, latest }: Days,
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
    for (const { id: fact, from, to, cites, effective } of relations.ok ? relations.value : []) {
      if (to.norm !== id || !(isUnsure || fact === boundBy)) continue;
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
  return { documents: [...new Set(documents)].sort(), norms: [...new Set(beside)].sort(), events: dated };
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

/** An in-force answer without what one call alone is told went of it. */
const said = (read: InForceRead): string => ("answer" in read ? canonical({ ...read.answer, removed: null }) : "");

/** What a call is told of a recorded change's source: the answer recorded, where the call reads the same itself or sees
 *  all that it rested on; else its own answer for the same days, `own`, since the state recorded doesn't turn on it. It is
 *  `null`, and the change with it, where it does: the source was read, or the call reads it, as not in force. So nobody
 *  misses a change, or is told of one, by what they may not see. Of one held `apart` it is `null` to whoever sees that. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function forceTold(
  state: ObligationsState,
  ctx: CallContext,
  read: InForceRead,
  rests: ForceRests,
  gone: ReturnType<Gone>,
  own: Force,
): InForceRead | null {
  if (!("answer" in read) || (rests.apart !== true && said(own.read) === said(read))) return read;
  const norms = [...rests.by, ...idsIn(read)].filter((id) => id.startsWith("STD-"));
  const documents = rests.by.filter((id) => !id.startsWith("STD-"));
  const isSeen =
    norms.every((id) => normOf(state.norms, ctx, id as NormId).ok) &&
    documents.every((id) => state.sees(ctx, id) || goneSeen(state, ctx, gone, id)) &&
    idsIn(read).every((id) => !id.startsWith("EVT-") || eventOf(state.time, ctx, id).ok) &&
    rests.events.every((one) => eventSeen(state, ctx, one.event, datedBeside(one)));
  if (rests.apart === true ? isSeen : rests.holds === "no" && !isSeen) return null;
  if (isSeen) return read;
  if (own.holds === "no") return null;
  return "answer" in own.read ? { ...own.read, answer: { ...own.read.answer, removed: [] } } : own.read;
}

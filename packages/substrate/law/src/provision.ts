// Reading a provision on a date: the version in force with its answer, the provision's quoted requirements, and, read
// with it, its exceptions, the definitions that apply to it and its cross-references, with the limits of the reading.
import { type PortionPath, portionRelation } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import {
  type InForceAnswer,
  type InForceUndone,
  inForce,
  type NormId,
  normOf,
  portionOf,
  type Relation,
  relationsAt,
  undoneOn,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type CodesOf, isLawKind, parseReadProvision } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { calendarDate, pathOrWhole } from "./shapes.ts";
import type { LawState } from "./state.ts";

/** How a relation's end at the norm bears on the provision: `all` of it, where it is the provision, or what holds it, or
 *  the whole norm; `part`, where it lies in the provision; `unsettled`, where the paths don't say; `null`, not at all. */
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
function bearing(end: Relation["to"], norm: NormId, path: PortionPath): "all" | "part" | "unsettled" | null {
  if (end.norm !== norm) return null;
  if (end.path === null) return "all";
  const relation = portionRelation(end.path, path, true);
  if (relation === "apart") return null;
  return relation === "around" ? "part" : relation === "unsettled" ? "unsettled" : "all";
}

/** How an exception or a definition stands, and what the call is told went of what bears on that. */
type Standing = { readonly stands: "read" | "limited" | "out"; readonly removed: readonly RemovedNote[] };

/** One note for each letter, by its id, with the last day. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** How an exception or a definition stands on the date, by the in-force answer for the provision it lies in: read
 *  with the provision where that provision is in force at its own version; read with a limit where the answer is
 *  undetermined, names another version of its instrument, or cannot be given; not read where it is not in force or is
 *  overridden. One recorded of a whole law may lie in any part of it, so what was done to a part counts (`asRule`). */
// canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
function standing(state: LawState, ctx: CallContext, relation: Relation, date: string): Standing {
  const answered = inForce(state.norms, ctx, { ...relation.from, date, asRule: true });
  if (!answered.ok) return { stands: "limited", removed: [] };
  const { answer, version, removed = [] } = answered.value;
  if (answer === "not_in_force" || answer === "overridden") return { stands: "out", removed };
  if (answer === "in_force" && (version === null || version === relation.from.norm)) return { stands: "read", removed };
  return { stands: "limited", removed };
}

/** What counts no more of what had borne on an in-force answer; none where that can't be given. */
function undoneOf(state: LawState, ctx: CallContext, ask: Parameters<typeof undoneOn>[2]): InForceUndone {
  const undone = undoneOn(state.norms, ctx, ask);
  return undone.ok ? undone.value : [];
}

/** Reads the provision on the date. The version read is the one the in-force read names where it names one of law's
 *  kinds the call may see holding the provision, so the law is read at the version in force on the date; otherwise
 *  the norm asked. */
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
// canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
// canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
// canon:b3280c — The machine proposes laws with their captured text, and never states the law
// canon:tnxf4b — The removal of cited material is never silent
export async function readProvisionRun(
  state: LawState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<C.ProvisionReading, CodesOf<typeof C.readProvision>, OffendingItems>> {
  const args = parseReadProvision(given);
  if (!args.ok) return args;
  const path = pathOrWhole(args.value.path);
  if (path === undefined || path === null) return refuse("arguments_malformed");
  const asked = args.value.norm as NormId;
  const norm = normOf(state.norms, ctx, asked);
  if (!norm.ok) return refuse(norm.code);
  if (!isLawKind(norm.value.kind)) return refuse("not_a_law");
  const portion = portionOf(state.norms, ctx, asked, path);
  if (!portion.ok) return refuse(portion.code);
  if (!calendarDate(args.value.date)) return refuse("date_malformed");
  const answered = inForce(state.norms, ctx, { norm: asked, path, date: args.value.date });
  if (!answered.ok) return refuse(answered.code);
  const answer: InForceAnswer = answered.value;
  let read: { readonly norm: NormId; readonly requires: C.ProvisionReading["requires"] } = {
    norm: asked,
    requires: portion.value.requires,
  };
  if (answer.version !== null && answer.version !== asked) {
    const version = normOf(state.norms, ctx, answer.version);
    const held = portionOf(state.norms, ctx, answer.version, path);
    if (version.ok && isLawKind(version.value.kind) && held.ok)
      read = { norm: answer.version, requires: held.value.requires };
  }
  const kinds = state.kinds();
  const referential = relationsAt(state.norms, ctx, read.norm, "referential");
  const relations = referential.ok ? referential.value : [];
  // An exception or a definition applies on the date only while the provision it lies in does; a cross-reference is
  // the read version's own words, dated with it.
  let limited = false;
  const relatedRemoved: RemovedNote[] = [];
  const relatedUndone = new Map<string, InForceUndone[number]>();
  const onTheDate = (one: Relation): boolean => {
    const { stands, removed } = standing(state, ctx, one, args.value.date);
    relatedRemoved.push(...removed);
    for (const went of undoneOf(state, ctx, { ...one.from, date: args.value.date, asRule: true }))
      relatedUndone.set(went.event, went);
    if (stands === "limited") limited = true;
    return stands !== "out";
  };
  const isRead = (one: Relation): boolean => {
    const bears = bearing(one.to, read.norm, path);
    if (bears === null || !onTheDate(one)) return false;
    // One to a part of the provision doesn't reach all of it, and one whose place isn't known may not reach it.
    if (bears !== "all") limited = true;
    return true;
  };
  // "5(b)", which is an exception to "5", is none to itself; nor may it be to "5(1)", which may lie in it.
  const ownOf = ({ from, to }: Relation): ReturnType<typeof bearing> =>
    from.path !== null && bearing(to, read.norm, from.path) === "all" ? bearing(from, read.norm, path) : null;
  const exceptions = relations.filter((one) => {
    if (one.kind !== kinds.excepts || ownOf(one) === "all" || !isRead(one)) return false;
    if (ownOf(one) === "unsettled") limited = true;
    return true;
  });
  const definitions = relations.filter((one) => one.kind === kinds.defines && isRead(one));
  const references = relations.filter((one) => {
    const bears = one.kind === kinds.refers_to ? bearing(one.from, read.norm, path) : null;
    if (bears === "unsettled") limited = true;
    return bears !== null;
  });
  const limits: C.ReadingLimit[] = [];
  if (answer.answer !== "in_force") limits.push("not_in_force_answered");
  // The record cannot tell which terms a provision uses, so a reading with no definition linked says so.
  if (definitions.length === 0) limits.push("no_definition_linked");
  if (limited) limits.push("related_undetermined");
  const undone = undoneOf(state, ctx, { norm: asked, path, date: args.value.date });
  return accept({
    norm: read.norm,
    path,
    inForce: answer,
    requires: read.requires,
    exceptions,
    definitions,
    references,
    relatedRemoved: oneEach(relatedRemoved),
    ...(undone.length > 0 && { undone }),
    ...(relatedUndone.size > 0 && { relatedUndone: [...relatedUndone.values()] }),
    limits,
  });
}

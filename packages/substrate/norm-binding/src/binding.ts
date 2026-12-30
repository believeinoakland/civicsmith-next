// Whether a norm binds a body on a date, computed from the record at each read and never stored: by the body's issue
// of it, an adoption, a binding norm that incorporates it, or a held law's imposition, each only while the version is
// itself in force; otherwise a benchmark where a member declared it one, and else undetermined. And whom a norm binds, as its read lists it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type ArgumentsMalformed,
  type BesideNorms,
  type DateMalformed,
  type EntityUnknown,
  type InForceAnswer,
  type Norm,
  type NormId,
  type NormUnknown,
  type Relation,
  relationsAt,
  roleKinds,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { parseBindsAt, parseNormArgs, parseOutsideOf } from "./declare.ts";
import { adoptionFrom, benchmarkFrom, impositionFrom, outsideFrom, relianceFrom, rowSeen } from "./facts.ts";
import type { FactKind } from "./feed.ts";
import { accept, must, refuse } from "./outcome.ts";
import { proposalRow } from "./proposal-sight.ts";
import { bindingRemoved, held, listRemoved, oneEach, outsideHeldAt, outsideHeldOf, type Whose } from "./removed.ts";
import { calendarDate, dayBand, json, text } from "./shapes.ts";
import { BindingState } from "./state.ts";
import { CHANGE, TABLE_OF, WITHDRAWAL } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The standing facts of the kind about a norm the call sees, for the body or for any, oldest first: each whose own
 *  norms, passage and events the call may see too. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function standing(state: BindingState, ctx: CallContext, kind: FactKind, norm: string, isBody: Whose): readonly Row[] {
  return held(state, kind, norm, isBody).filter((row) => rowSeen(state, ctx, kind, row));
}

/** The local days an adoption may have started, each `null` where that end cannot be told: both where it starts at an
 *  event with no date the call may read. And whether the event that adopts has no such date, as while it is put off,
 *  since what was to be adopted there is not known to have been. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
function adoptionStart(
  state: BindingState,
  ctx: CallContext,
  row: Row,
): { readonly earliest: string | null; readonly latest: string | null; readonly unadopted: boolean } {
  const start = json<{ date?: string; event?: EventId }>(row.start);
  const when = start.date === undefined ? state.whenOf(ctx, start.event) : null;
  const stated =
    start.date !== undefined
      ? { earliest: start.date, latest: start.date }
      : when === null
        ? { earliest: null, latest: null }
        : dayBand(when);
  const act = json<{ event?: EventId }>(row.act);
  return { ...stated, unadopted: act.event !== undefined && state.whenOf(ctx, act.event) === null };
}

/** One ground on which a norm may bind the body by itself: what the answer names, and whether it holds on the date, or
 *  why that can't be told. */
type Ground = {
  readonly basis: C.BindingBasis;
  readonly holds: boolean;
  readonly unsure: C.BindingUndetermined | null;
};

/** A norm that leads to the one asked about, or that one: whether its own version was in force on the date; its own
 *  grounds, in the order they were recorded, up to the first by which it binds; the standing relations by which others
 *  incorporate it, not read where it binds by itself; and, once worked out, in which round it was found to bind or to
 *  be undetermined (the first being 0). */
type Lead = {
  readonly own: InForceAnswer["answer"];
  readonly grounds: readonly Ground[];
  readonly incorporated: readonly Relation[];
  binds: number | null;
  undetermined: { readonly round: number; readonly why: C.BindingUndetermined } | null;
};

/** What one answer is about, and what counts for nothing in it. */
type Ask = {
  readonly norm: NormId;
  readonly isBody: (body: string) => boolean;
  readonly date: string;
  readonly without: ReadonlySet<string>;
};

/** A norm's own grounds: the body's issue of it, its adoptions, and the impositions by laws the call sees. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function* groundsOf(
  state: BindingState,
  ctx: CallContext,
  norm: Norm,
  { isBody, date, without }: Ask,
  versionOn: (norm: NormId) => InForceAnswer["answer"],
): Iterable<Ground> {
  if ("entity" in norm.issuer && isBody(norm.issuer.entity))
    yield { basis: { issued: true }, holds: true, unsure: null };
  const counted = (kind: "adoption" | "imposition") =>
    standing(state, ctx, kind, norm.id, isBody).filter((row) => !without.has(text(row.id)));
  for (const row of counted("adoption")) {
    if (adoptionEvents(row).some((event) => without.has(event))) continue;
    const { earliest, latest, unadopted } = adoptionStart(state, ctx, row);
    const started = !unadopted && latest !== null && date >= latest;
    const before = earliest !== null && date < earliest;
    yield {
      basis: { adoption: text(row.id) as C.BindingFactId },
      holds: started,
      unsure: started || before ? null : "date_undetermined",
    };
  }
  for (const row of counted("imposition")) {
    const law = versionOn(text(row.by_norm) as NormId);
    yield {
      basis: { imposition: text(row.id) as C.BindingFactId },
      holds: law === "in_force",
      unsure: law === "undetermined" ? "in_force_undetermined" : null,
    };
  }
}

/** The events at which an adoption starts or by which it was made. */
const adoptionEvents = ({ start, act }: Row): readonly EventId[] =>
  [start, act].flatMap((one) => json<{ readonly event?: EventId }>(one).event ?? []);

/** The standing relations the call sees by which others incorporate a norm. */
function incorporating(state: BindingState, ctx: CallContext, norm: NormId): readonly Relation[] {
  const { norms } = state.given;
  const { incorporates } = roleKinds(norms);
  if (incorporates === undefined) return [];
  return must(relationsAt(norms, ctx, norm, "referential"), "a norm's relations").filter(
    (one) => one.kind === incorporates && one.to.norm === norm,
  );
}

/** Gathers the norm asked about and every norm that leads to it by standing incorporations, each once; and what the call
 *  is told went from whether each, or a law that imposes one, was in force, as each of these was asked. */
function gathered(
  state: BindingState,
  ctx: CallContext,
  ask: Ask,
): { readonly leads: ReadonlyMap<NormId, Lead>; readonly removed: readonly RemovedNote[] } {
  const { norms } = state.given;
  const versions = new Map<NormId, InForceAnswer>();
  const versionOn = (norm: NormId) => {
    if (ask.without.has(norm)) return "not_in_force";
    const known =
      versions.get(norm) ??
      must(versionInForce(norms, ctx, { norm, date: ask.date }), "a version's in-force answer").answer;
    versions.set(norm, known);
    return known.answer;
  };
  const leads = new Map<NormId, Lead>();
  const waiting = [ask.norm];
  for (let id = waiting.pop(); id !== undefined; id = waiting.pop()) {
    if (leads.has(id)) continue;
    const norm = state.norm(ctx, id);
    if (norm === null) throw new TypeError("norm-binding: a norm a seen relation runs from is not seen");
    const own = versionOn(id);
    const grounds: Ground[] = [];
    let bound = false;
    for (const ground of groundsOf(state, ctx, norm, ask, versionOn)) {
      grounds.push(ground);
      bound = ground.holds && own === "in_force";
      if (bound) break;
    }
    const incorporated = bound ? [] : incorporating(state, ctx, id);
    leads.set(id, { own, grounds, incorporated, binds: bound ? 0 : null, undetermined: null });
    waiting.push(...incorporated.map((one) => one.from.norm));
  }
  return { leads, removed: [...versions.values()].flatMap((one) => one.removed ?? []) };
}

/** Runs a round over every norm until one changes nothing, each round reading only what the rounds before it found. */
function carried(leads: ReadonlyMap<NormId, Lead>, found: (lead: Lead, round: number) => boolean): void {
  for (let round = 1, more = true; more; round += 1) {
    more = false;
    for (const lead of leads.values()) if (found(lead, round)) more = true;
  }
}

/** Works out which of the norms gathered bind the body, and then which are undetermined: from each one's own grounds,
 *  carried along the incorporations. So the order in which they are read decides nothing, a circle by itself makes none
 *  of its norms bind and leaves none undetermined, and each norm counts on every way that leads from it. A norm out of
 *  force on the date binds by nothing, whatever else can't be told. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function workedOut(leads: ReadonlyMap<NormId, Lead>): void {
  const from = (one: Relation) => leads.get(one.from.norm);
  const boundBefore = (one: Relation, round: number) => {
    const at = from(one)?.binds ?? null;
    return at !== null && at < round;
  };
  carried(leads, (lead, round) => {
    if (lead.binds !== null || lead.own !== "in_force") return false;
    if (!lead.incorporated.some((one) => boundBefore(one, round))) return false;
    lead.binds = round;
    return true;
  });
  for (const lead of leads.values()) {
    if (lead.binds !== null || lead.own === "not_in_force") continue;
    // What would put it in force does, so that it doesn't bind is its own version's doubt.
    const would = lead.grounds.some((one) => one.holds) || lead.incorporated.some((one) => from(one)?.binds != null);
    const why = would ? "in_force_undetermined" : (lead.grounds.find((one) => one.unsure !== null)?.unsure ?? null);
    if (why !== null) lead.undetermined = { round: 0, why };
  }
  carried(leads, (lead, round) => {
    if (lead.binds !== null || lead.undetermined !== null || lead.own === "not_in_force") return false;
    if (!lead.incorporated.some((one) => (from(one)?.undetermined?.round ?? round) < round)) return false;
    lead.undetermined = { round, why: "adoption_undetermined" };
    return true;
  });
}

/** What the norm's answer rests on: its own grounds, and the incorporations, up to the one by which it binds, which is
 *  a norm that was found to bind before it, and so never one that binds by this norm alone. Each norm carries its own
 *  basis where it is first named, reading from the beginning, and `null` where it is named again. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function basisOf(leads: ReadonlyMap<NormId, Lead>, asked: NormId): readonly C.BindingBasis[] {
  const named = new Set<NormId>([asked]);
  const basis = (norm: NormId): readonly C.BindingBasis[] => {
    const lead = leads.get(norm);
    if (lead === undefined) throw new TypeError("norm-binding: a norm named was not gathered");
    const restsOn = lead.grounds.map((one) => one.basis);
    for (const relation of lead.binds === 0 ? [] : lead.incorporated) {
      const from = relation.from.norm;
      const first = !named.has(from);
      named.add(from);
      restsOn.push({ incorporatedBy: { relation: relation.id, norm: from, restsOn: first ? basis(from) : null } });
      const bound = leads.get(from)?.binds ?? null;
      if (lead.binds !== null && bound !== null && bound < lead.binds) break;
    }
    return restsOn;
  };
  return basis(asked);
}

/** Whether the norm binds the body on the date. */
// canon:0b5p2p — Whether a norm binds a body on a date is computed from the record, never stored and never taken from a proposal
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
// canon:tnxf4b — The removal of cited material is never silent
function bindsOf(
  state: BindingState,
  ctx: CallContext,
  given: { readonly norm: string; readonly body: string; readonly date: string },
  without: ReadonlySet<string> = new Set(),
): Outcome<C.BindingRead, NormUnknown | EntityUnknown | DateMalformed> {
  const norm = state.norm(ctx, given.norm);
  if (norm === null) return refuse("norm_unknown");
  const body = state.body(ctx, given.body);
  if (body === null) return refuse("entity_unknown");
  if (!calendarDate(given.date)) return refuse("date_malformed");
  const isAsked = state.isBody(body);
  const isBody = (one: string): boolean => !without.has(one) && isAsked(one);
  const { leads, removed } = gathered(state, ctx, { norm: norm.id, isBody, date: given.date, without });
  workedOut(leads);
  const restsOn = basisOf(leads, norm.id);
  const asked = leads.get(norm.id);
  const ofBody = bindingRemoved(state, ctx, norm.id, [...leads.keys()], isBody, without);
  const answered = (answer: C.Binding) => accept({ ...answer, removed: oneEach([...ofBody, ...removed]) });
  if (asked !== undefined && asked.binds !== null) return answered({ answer: "binds", restsOn });
  if (asked !== undefined && asked.undetermined !== null)
    return answered({ answer: "undetermined", why: asked.undetermined.why, restsOn });
  const benchmarks = standing(state, ctx, "benchmark", norm.id, isBody).map((one) => ({
    benchmark: text(one.id) as C.BindingFactId,
  }));
  if (benchmarks.length > 0) return answered({ answer: "benchmark", restsOn: [...restsOn, ...benchmarks] });
  return answered({
    answer: "undetermined",
    why: "not_recorded",
    restsOn: [...restsOn, { kindDefault: "undetermined" }],
  });
}

export function binds(
  bindings: C.NormBindings,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly body: C.Adoption["body"]; readonly date: string },
): Outcome<C.BindingRead, NormUnknown | EntityUnknown | DateMalformed> {
  return bindsOf(BindingState.of(bindings).serve(), ctx, ask);
}

export const bindsWithout: typeof C.bindsWithout = (bindings, ctx, ask, without) =>
  bindsOf(BindingState.of(bindings).serve(), ctx, ask, without);

export async function bindsAtRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.BindingRead, ArgumentsMalformed | NormUnknown | EntityUnknown | DateMalformed> {
  const args = parseBindsAt(given);
  if (!args.ok) return args;
  return bindsOf(state, ctx, args.value);
}

/** A norm, and then every one that leads to it by standing incorporations the call sees, however far, each once. */
function* leadingTo(state: BindingState, ctx: CallContext, norm: NormId): Iterable<NormId> {
  const leading = new Set([norm]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const id of leading) {
    yield id;
    for (const { from } of incorporating(state, ctx, id)) leading.add(from.norm);
  }
}

/** What it turns on whether a norm binds a body, each norm that leads to it once. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export function bindingTurnsOn(
  bindings: C.NormBindings,
  ctx: CallContext,
  norm: NormId,
  isBody: (body: C.Adoption["body"]) => boolean,
): Outcome<readonly C.BindingTurnsOn[], NormUnknown> {
  const state = BindingState.of(bindings).serve();
  if (state.norm(ctx, norm) === null) return refuse("norm_unknown");
  const found: C.BindingTurnsOn[] = [];
  for (const id of leadingTo(state, ctx, norm)) {
    const its = (kind: FactKind) =>
      standing(state, ctx, kind, id, null).filter((row) => {
        const body = text(row.body) as C.Adoption["body"];
        return isBody(body) || isBody(state.given.readAs(body));
      });
    const [adoptions, impositions] = [its("adoption"), its("imposition")];
    const facts = [...adoptions, ...impositions].map((row) => text(row.id) as C.BindingFactId);
    const laws = impositions.map((row) => text(row.by_norm) as NormId);
    found.push({
      norm: id,
      facts,
      laws: [...new Set(laws)],
      events: [...new Set(adoptions.flatMap(adoptionEvents))],
    });
  }
  return accept(found);
}

/** Every body by which it is told whether a norm binds one: a benchmark counts of the norm asked about alone. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function bodiesBound(
  bindings: C.NormBindings,
  ctx: CallContext,
  norm: NormId,
): Outcome<readonly C.BodyBound[], NormUnknown> {
  const state = BindingState.of(bindings).serve();
  if (state.norm(ctx, norm) === null) return refuse("norm_unknown");
  const found = new Set<string>();
  for (const id of leadingTo(state, ctx, norm)) {
    const issuer = state.norm(ctx, id)?.issuer;
    if (issuer !== undefined && "entity" in issuer) found.add(issuer.entity);
    for (const kind of ["adoption", "imposition"] as const)
      for (const row of standing(state, ctx, kind, id, null)) found.add(text(row.body));
  }
  const compared = new Set(standing(state, ctx, "benchmark", norm, null).map((row) => text(row.body)));
  const told = (bodies: Iterable<string>, binds: boolean) =>
    [...bodies].map((body) => ({ body: body as C.Adoption["body"], binds }));
  return accept([
    ...told(found, true),
    ...told(
      [...compared].filter((body) => !found.has(body)),
      false,
    ),
  ]);
}

/** Whom a norm the call sees binds: its standing adoptions, impositions, reliances and benchmark declarations, and the
 *  offices outside it, or outside all of a body that issued it or by an adoption the call sees adopted it; and apart,
 *  the commitments under contracts through the registered reader. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
// canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
export function whomOf(state: BindingState, ctx: CallContext, norm: NormId): C.WhomItBinds {
  let commitments: C.WhomItBinds["commitments"] = { unread: true };
  let commitmentsRemoved: C.WhomItBinds["commitmentsRemoved"] = [];
  if (state.commitments !== null) {
    const read = state.commitments(ctx, norm);
    commitments = read.ok ? read.value.commitments : { refused: read.code };
    if (read.ok) commitmentsRemoved = read.value.removed;
  }
  const adoptions = standing(state, ctx, "adoption", norm, null);
  const its = state.norm(ctx, norm);
  const from = new Set(adoptions.map((row) => text(row.body)));
  if (its !== null && "entity" in its.issuer) from.add(its.issuer.entity);
  const isFrom = [...from].map((body) => state.isBody(body));
  const outside = its === null ? [] : outsideHeldAt(state, its, (body) => isFrom.some((is) => is(body)));
  const removed = (kind: "adoption" | "imposition" | "reliance") =>
    listRemoved(state, ctx, kind, { of: norm, about: "other" }, () => held(state, kind, norm, null));
  return {
    adoptions: adoptions.map((one) => adoptionFrom(state, ctx, one)),
    impositions: standing(state, ctx, "imposition", norm, null).map((one) => impositionFrom(state, ctx, one)),
    reliances: standing(state, ctx, "reliance", norm, null).map((one) => relianceFrom(state, ctx, one)),
    outside: outside.filter((one) => rowSeen(state, ctx, "outside", one)).map((one) => outsideFrom(state, ctx, one)),
    benchmarks: standing(state, ctx, "benchmark", norm, null).map((one) => benchmarkFrom(state, one)),
    commitments,
    adoptionsRemoved: removed("adoption"),
    impositionsRemoved: removed("imposition"),
    reliancesRemoved: removed("reliance"),
    outsideRemoved: listRemoved(state, ctx, "outside", { of: norm, about: "other" }, () => outside),
    commitmentsRemoved,
  };
}

export async function whomItBindsRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.WhomItBinds, ArgumentsMalformed | NormUnknown> {
  const args = parseNormArgs(given);
  if (!args.ok) return args;
  const norm = state.norm(ctx, args.value.norm);
  return norm === null ? refuse("norm_unknown") : accept(whomOf(state, ctx, norm.id));
}

/** What an office is recorded as outside of, and what the call is told went of it. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:tnxf4b — The removal of cited material is never silent
export async function outsideOfRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly outside: readonly C.Outside[]; readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | EntityUnknown
> {
  const args = parseOutsideOf(given);
  if (!args.ok) return args;
  const body = state.body(ctx, args.value.body);
  if (body === null) return refuse("entity_unknown");
  const rows = outsideHeldOf(state, state.isBody(body));
  return accept({
    outside: rows.filter((row) => rowSeen(state, ctx, "outside", row)).map((row) => outsideFrom(state, ctx, row)),
    removed: listRemoved(state, ctx, "outside", { of: body, about: "party" }, () => rows),
  });
}

/** The standing adoptions of a norm the call may see, each with the local days it may have started, for the layers'
 *  own reads. */
// canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
export function adoptionsOf(
  bindings: C.NormBindings,
  ctx: CallContext,
  norm: NormId,
  body: C.Adoption["body"] | null = null,
): Outcome<readonly C.AdoptionHeld[], NormUnknown> {
  const state = BindingState.of(bindings).serve();
  if (state.norm(ctx, norm) === null) return refuse("norm_unknown");
  return accept(
    standing(state, ctx, "adoption", norm, body === null ? null : state.isBody(body)).map((one) => {
      const { earliest, latest, unadopted } = adoptionStart(state, ctx, one);
      const undated = unadopted || (earliest === null && latest === null);
      return { adoption: adoptionFrom(state, ctx, one), start: undated ? null : { first: earliest, last: latest } };
    }),
  );
}

/** What a search of norms asks of what stands beside them. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const besideNorms = (state: BindingState): BesideNorms => ({
  bodiesOf: (ctx, norm) => {
    state.serve();
    const rows = (["adoption", "imposition", "benchmark"] as const).flatMap((kind) =>
      standing(state, ctx, kind, norm, null),
    );
    return [...new Set(rows.map((row) => text(row.body) as C.Adoption["body"]))];
  },
  recordedOf: (ctx, document: Id<string>) => {
    state.serve();
    // An office outside all of a body names no norm, under which alone a search could tell of it.
    const citing = (kind: "adoption" | "imposition" | "reliance" | "outside") =>
      state
        .rows(
          sql`SELECT t.*, c.position FROM ${TABLE_OF[kind]} t JOIN ${CHANGE} c ON c.subject = t.id AND c.did = 'recorded' WHERE t.norm IS NOT NULL AND instr(t.cites, ${document}) > 0 AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = t.id)`,
        )
        .filter((row) => rowSeen(state, ctx, kind, row))
        .map((row) => ({ row, by: kind === "imposition" ? row.author : row.by }));
    return (["adoption", "imposition", "reliance", "outside"] as const)
      .flatMap(citing)
      .sort((a, b) => Number(a.row.position) - Number(b.row.position))
      .map(({ row, by }) => ({
        norm: text(row.norm) as NormId,
        by: text(by) as C.Adoption["by"],
        at: text(row.at) as C.Adoption["at"],
        passages: [json(row.cites)],
      }));
  },
  proposalSeen: (ctx, proposal) => proposalRow(state.serve(), ctx, proposal) !== null,
});

// Whether a norm binds a body on a date, computed from the record at each read and never stored: by the body's issue
// of a law, a policy or a commitment, an adoption, a binding norm that incorporates it, a held law's imposition, its reliance on it, or as a part of a
// body that issued or adopted it (`src/from-above.ts`), each only while the version is itself in force; otherwise a
// benchmark where the body is recorded as outside it or a member declared it one, and else undetermined. And whom a norm binds, as its read lists it.
import type { PortionPath } from "@civicsmith/found-passages";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type ArgumentsMalformed,
  type BesideNorms,
  type DateMalformed,
  type EntityUnknown,
  type InForceAnswer,
  type InForceUndone,
  inForceTurns,
  type Norm,
  type NormId,
  type NormUnknown,
  type Relation,
  relationsAt,
  roleKinds,
  takenBack,
} from "@civicsmith/substrate-norms";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actSaid, holdsOn, isCounted, laterEditions, stillHolds } from "./adoption-ends.ts";
import { type Walked, walked } from "./bodies-above.ts";
import { parseBindsAt, parseNormArgs, parseOutsideOf } from "./declare.ts";
import { adoptionFrom, benchmarkFrom, impositionFrom, namedBy, outsideFrom, relianceFrom, rowSeen } from "./facts.ts";
import { type AskedOf, adoptionsAbove, fromAbove, isCarried, outsideTurns } from "./from-above.ts";
import type { Ground } from "./grounds.ts";
import { accept, must, refuse } from "./outcome.ts";
import { beside } from "./part-on.ts";
import { proposalRow } from "./proposal-sight.ts";
import { forceOn, provisionsOf, type Said, type Says } from "./provisions.ts";
import {
  adoptionsMadeBy,
  bindingRemoved,
  held,
  listRemoved,
  oneEach,
  outsideHeldAt,
  outsideHeldOf,
} from "./removed.ts";
import { calendarDate, json, text, textOrNull } from "./shapes.ts";
import { adoptionEvents, adoptionStart, madeAt, standing } from "./standing.ts";
import { BindingState, isDecision } from "./state.ts";
import { CHANGE, TABLE_OF, WITHDRAWAL } from "./tables.ts";
import { factReaches, heldPerhaps, relationReaches } from "./taken.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** A norm that leads to the one asked about by a portion of it, or that one: whether its own version was in force on the
 *  date; its own
 *  grounds, in the order they were recorded, up to the first by which it binds; the standing relations by which others
 *  incorporate it, or so much of it as that portion, not read where it binds by itself, each with whether it still did;
 *  and, once worked out, in which round it was found to bind or to
 *  be undetermined (the first being 0). */
type Lead = {
  readonly norm: NormId;
  readonly own: InForceAnswer["answer"];
  readonly grounds: readonly Ground[];
  readonly incorporated: readonly TakenIn[];
  binds: number | null;
  undetermined: { readonly round: number; readonly why: C.BindingUndetermined } | null;
};

/** A norm at a portion of it, or whole for `null`; and what a lead is found by, which tells both. */
type At = { readonly norm: NormId; readonly path: PortionPath | null };
const keyOf = ({ norm, path }: At): string => `${norm} ${path ?? ""}`;

/** A relation by which a norm is taken in: the portion of the other that takes it in, by its lead; whether it takes in the
 *  portion asked about and that one held on the day; and why, where that can't be told, or whether that other binds. */
type TakenIn = {
  readonly relation: Relation;
  readonly from: string;
  readonly says: Says;
  readonly why: C.BindingUndetermined;
};

/** What one answer is about: the norm; whether a body is the one asked about, and none of those that count for nothing;
 *  and the rest that `src/from-above.ts` asks of. */
type Ask = AskedOf & {
  readonly norm: NormId;
  readonly isBody: (body: string) => boolean;
};

/** The grounds on which a norm binds the body by itself, in the order of `BindingBasis`: the body's issue of a law, a
 *  policy or a commitment, never of a standard, an order or a judgment; its adoptions, the impositions by laws the call
 *  sees, its reliances; and then what holds for it as a part of others. An adoption or an imposition that says nothing of the portion asked about is none. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function* groundsOf(state: BindingState, ctx: CallContext, norm: Norm, ask: Ask): Iterable<Ground> {
  const { isBody, force, without, path } = ask;
  if (isCarried(norm) && "entity" in norm.issuer && isBody(norm.issuer.entity))
    yield { basis: { issued: true }, holds: true, unsure: null };
  const counted = (kind: "adoption" | "imposition" | "reliance") =>
    standing(state, ctx, kind, norm.id, isBody).filter((row) => !without.has(text(row.id)));
  for (const row of counted("adoption")) {
    const reach = isCounted(row, without) ? factReaches(state, row, norm, path) : "gone";
    if (reach === "gone") continue;
    const held = holdsOn(state, ctx, row, ask);
    const { started, unsure } = reach === "holds" ? held : heldPerhaps(held);
    yield { basis: { adoption: text(row.id) as C.BindingFactId }, holds: started, unsure };
  }
  for (const row of counted("imposition")) {
    const reach = factReaches(state, row, norm, path);
    if (reach === "gone") continue;
    const says = force.says(imposedBy(row), false);
    const isUnsure = says === "holds" && reach === "not_known";
    yield {
      basis: { imposition: text(row.id) as C.BindingFactId },
      holds: says === "holds" && !isUnsure,
      unsure: isUnsure ? "portion_undetermined" : says === "not_known" ? "in_force_undetermined" : null,
    };
  }
  for (const row of counted("reliance")) {
    // One put off or canceled since, whose date the call may not read or that counts for nothing, is not known to have been made.
    const isKnown = !without.has(text(row.decision)) && state.seesEvent(ctx, text(row.decision), madeAt(row));
    const isDated = isKnown && state.whenOf(ctx, row.decision) !== null;
    yield {
      basis: { reliance: text(row.id) as C.BindingFactId },
      holds: isDated,
      unsure: isDated ? null : "date_undetermined",
    };
  }
  yield* fromAbove(state, ctx, norm, ask).grounds;
}

/** Where a law says that a norm is imposed, and where a norm takes another in. */
const imposedBy = (row: Row): Said => ({
  norm: text(row.by_norm) as NormId,
  path: textOrNull(row.by_path) as Said["path"],
  cites: json(row.cites),
});
const takesIn = ({ from, cites }: Relation): Said => ({ norm: from.norm, path: from.path, cites });

/** The standing relations the call sees by which others incorporate a norm. */
function incorporating(state: BindingState, ctx: CallContext, norm: NormId): readonly Relation[] {
  const { norms } = state.given;
  const { incorporates } = roleKinds(norms);
  if (incorporates === undefined) return [];
  return must(relationsAt(norms, ctx, norm, "referential"), "a norm's relations").filter(
    (one) => one.kind === incorporates && one.to.norm === norm,
  );
}

/** The norms that take one in, or so much of it as the portion asked about, each at the portion that the relation names, and
 *  whole where it names none: that a held portion's passage covers the one cited doesn't show that it is by that portion,
 *  since the next may begin in the same passage. */
const takingIn = (state: BindingState, ctx: CallContext, norm: Norm, ask: Ask) =>
  incorporating(state, ctx, norm.id).flatMap((relation): readonly (TakenIn & { readonly at: At })[] => {
    const reach = relationReaches(state, relation, norm, ask.path);
    if (reach === "gone") return [];
    const said = takesIn(relation);
    const at = { norm: said.norm, path: said.path };
    const section = ask.force.says(said, false);
    const isPerhaps = section === "holds" && reach === "not_known";
    return [
      {
        ...{ relation, at, from: keyOf(at), says: isPerhaps ? "not_known" : section },
        why: isPerhaps ? "portion_undetermined" : "adoption_undetermined",
      },
    ];
  });

/** Gathers the norm asked about and every norm that leads to it by standing incorporations, each once for each portion of it
 *  that does, one too whose section that takes the other in had ended, as an adoption that ended is named. */
function gathered(state: BindingState, ctx: CallContext, asked: Ask): ReadonlyMap<string, Lead> {
  const leads = new Map<string, Lead>();
  const waiting: At[] = [asked];
  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    if (leads.has(keyOf(at))) continue;
    const { norm: id, path } = at;
    const ask = { ...asked, norm: id, path };
    const norm = state.norm(ctx, id);
    if (norm === null) throw new TypeError("norm-binding: a norm a seen relation runs from is not seen");
    const own = ask.force.version(id);
    const grounds: Ground[] = [];
    let bound = false;
    for (const ground of groundsOf(state, ctx, norm, ask)) {
      grounds.push(ground);
      bound = ground.holds && own === "in_force";
      if (bound) break;
    }
    const incorporated = bound ? [] : takingIn(state, ctx, norm, ask);
    leads.set(keyOf(at), { norm: id, own, grounds, incorporated, binds: bound ? 0 : null, undetermined: null });
    waiting.push(...incorporated.map((one) => one.at));
  }
  return leads;
}

/** Runs a round over every norm until one changes nothing, each round reading only what the rounds before it found. */
function carried(leads: ReadonlyMap<string, Lead>, found: (lead: Lead, round: number) => boolean): void {
  for (let round = 1, more = true; more; round += 1) {
    more = false;
    for (const lead of leads.values()) if (found(lead, round)) more = true;
  }
}

/** Works out which of the norms gathered bind the body, and then which are undetermined: from each one's own grounds,
 *  carried along the incorporations. So the order in which they are read decides nothing, a circle by itself makes none
 *  of its norms bind and leaves none undetermined, and each norm counts on every way that leads from it. A norm out of
 *  force on the date binds by nothing, whatever else can't be told. An incorporation carries it only while the section
 *  that makes it held, and as far as it takes in what is asked; where either can't be told, no more than a doubt. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function workedOut(leads: ReadonlyMap<string, Lead>): void {
  const from = (one: TakenIn) => leads.get(one.from);
  const boundBefore = (one: TakenIn, round: number) => {
    const at = from(one)?.binds ?? null;
    return one.says === "holds" && at !== null && at < round;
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
    const would =
      lead.grounds.some((one) => one.holds) ||
      lead.incorporated.some((one) => one.says === "holds" && from(one)?.binds != null);
    const why = would ? "in_force_undetermined" : (lead.grounds.find((one) => one.unsure !== null)?.unsure ?? null);
    if (why !== null) lead.undetermined = { round: 0, why };
  }
  carried(leads, (lead, round) => {
    if (lead.binds !== null || lead.undetermined !== null || lead.own === "not_in_force") return false;
    const mayCarry = (one: TakenIn): boolean =>
      one.says !== "gone" &&
      ((from(one)?.undetermined?.round ?? round) < round || (one.says === "not_known" && from(one)?.binds != null));
    const carrying = lead.incorporated.find(mayCarry);
    if (carrying === undefined) return false;
    lead.undetermined = { round, why: carrying.why };
    return true;
  });
}

/** What the norm's answer rests on: its own grounds, and the incorporations, up to the one by which it binds, which is
 *  a norm that was found to bind before it, and so never one that binds by this norm alone. Each norm carries its own
 *  basis where it is first named for a portion of it, reading from the beginning, and `null` where it is named for that one
 *  again: by another it may bind on other grounds. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function basisOf(leads: ReadonlyMap<string, Lead>, asked: string): readonly C.BindingBasis[] {
  const named = new Set([asked]);
  const basis = (at: string): readonly C.BindingBasis[] => {
    const lead = leads.get(at);
    if (lead === undefined) throw new TypeError("norm-binding: a norm named was not gathered");
    const restsOn = lead.grounds.map((one) => one.basis);
    for (const { relation, from, says } of lead.binds === 0 ? [] : lead.incorporated) {
      const { norm } = relation.from;
      const first = !named.has(from);
      named.add(from);
      restsOn.push({ incorporatedBy: { relation: relation.id, norm, restsOn: first ? basis(from) : null } });
      const bound = leads.get(from)?.binds ?? null;
      if (says === "holds" && lead.binds !== null && bound !== null && bound < lead.binds) break;
    }
    return restsOn;
  };
  return basis(asked);
}

/** Whether the norm, or the portion of it, binds the body on the date; and, for whoever tells it, what counts no more of
 *  what had borne on that. */
// canon:0b5p2p — Whether a norm binds a body on a date is computed from the record, never stored and never taken from a proposal
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
// canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
// canon:tnxf4b — The removal of cited material is never silent
function bindsOf(
  state: BindingState,
  ctx: CallContext,
  given: {
    readonly norm: string;
    readonly path: PortionPath | null;
    readonly body: string;
    readonly date: string;
  },
  without: ReadonlySet<string> = new Set(),
  silent: ReadonlySet<string> = new Set(),
): Outcome<
  { readonly read: C.BindingRead; readonly undone: () => InForceUndone },
  NormUnknown | EntityUnknown | DateMalformed
> {
  const norm = state.norm(ctx, given.norm);
  if (norm === null) return refuse("norm_unknown");
  const body = state.body(ctx, given.body);
  if (body === null) return refuse("entity_unknown");
  if (!calendarDate(given.date)) return refuse("date_malformed");
  const { path } = given;
  const asking = askedOf(state, ctx, { body, path, date: given.date }, without, silent);
  const isBody = (one: string): boolean => !without.has(one) && asking.isAsked(one);
  const leads = gathered(state, ctx, { ...asking, norm: norm.id, isBody });
  workedOut(leads);
  const its = keyOf({ norm: norm.id, path });
  const restsOn = basisOf(leads, its);
  const asked = leads.get(its);
  const isOf = { isBody, isAbove: (one: string) => !without.has(one) && asking.walk().above.has(asking.readAs(one)) };
  const ofBody = bindingRemoved(
    state,
    ctx,
    norm.id,
    [...new Set([...leads.values()].map((one) => one.norm))],
    isOf,
    new Set([...without, ...silent]),
  );
  const answered = (answer: C.Binding) => {
    const ofLines = namesLines(answer.restsOn) ? asking.walk().removed : [];
    const removed = oneEach([...ofBody, ...ofLines, ...asking.force.removed()]);
    return accept({ read: { ...answer, removed }, undone: asking.force.undone });
  };
  if (asked !== undefined && asked.binds !== null) return answered({ answer: "binds", restsOn });
  if (asked !== undefined && asked.undetermined !== null)
    return answered({ answer: "undetermined", why: asked.undetermined.why, restsOn });
  const { outside } = fromAbove(state, ctx, norm, asking);
  const named = new Set(restsOn.flatMap((one) => ("outside" in one ? [one.outside.fact] : [])));
  const byOutside = outside.by.flatMap(({ basis }) =>
    "outside" in basis && !named.has(basis.outside.fact) ? [basis] : [],
  );
  if (outside.is === "not_known")
    return answered({ answer: "undetermined", why: outside.why, restsOn: [...restsOn, ...byOutside] });
  const benchmarks = standing(state, ctx, "benchmark", norm.id, isBody).map((one) => ({
    benchmark: text(one.id) as C.BindingFactId,
  }));
  if (outside.is === "yes" || benchmarks.length > 0) {
    // A record that only cuts the way by which another's law would reach the body doesn't show that it isn't bound by it.
    const showing = new Set(outside.by.flatMap(({ basis }) => ("outside" in basis ? [basis.outside.fact] : [])));
    const own = restsOn.filter((one) => !("outside" in one) || showing.has(one.outside.fact));
    return answered({ answer: "benchmark", restsOn: [...own, ...byOutside, ...benchmarks] });
  }
  return answered({
    answer: "undetermined",
    why: "not_recorded",
    restsOn: [...restsOn, { kindDefault: "undetermined" }],
  });
}

/** What is asked for a body on a day, with the things that count for nothing. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
function askedOf(
  state: BindingState,
  ctx: CallContext,
  { body, path, date }: { readonly body: EntityId; readonly path: PortionPath | null; readonly date: string },
  without: ReadonlySet<string>,
  silent: ReadonlySet<string>,
): AskedOf {
  const read = new Map<string, EntityId>();
  const readAs = (one: string): EntityId => {
    const now = read.get(one) ?? state.given.readAs(one as EntityId);
    read.set(one, now);
    return now;
  };
  let walk: Walked | null = null;
  return {
    path,
    readAs,
    isAsked: (one) => one === body || readAs(one) === readAs(body),
    walk: () => {
      walk ??= walked(state, ctx, body, date, without);
      return walk;
    },
    date,
    force: forceOn(state, ctx, date, without, silent),
    without,
  };
}

/** Whether a basis names a body above or a line, at any depth. */
const namesLines = (restsOn: readonly C.BindingBasis[]): boolean =>
  restsOn.some(
    (one) =>
      "partOf" in one ||
      ("outside" in one && one.outside.lines.length > 0) ||
      ("incorporatedBy" in one && namesLines(one.incorporatedBy.restsOn ?? [])),
  );

export function binds(
  bindings: C.NormBindings,
  ctx: CallContext,
  ask: Parameters<typeof C.binds>[2],
): Outcome<C.BindingRead, NormUnknown | EntityUnknown | DateMalformed> {
  const told = bindsOf(BindingState.of(bindings).serve(), ctx, ask);
  return told.ok ? accept(told.value.read) : told;
}

export const bindsWithout: typeof C.bindsWithout = (bindings, ctx, ask, without, silent) => {
  const told = bindsOf(BindingState.of(bindings).serve(), ctx, ask, without, silent);
  return told.ok ? accept(told.value.read) : told;
};

export async function bindsAtRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.BindsAtTold, ArgumentsMalformed | NormUnknown | EntityUnknown | DateMalformed> {
  const args = parseBindsAt(given);
  if (!args.ok) return args;
  const told = bindsOf(state, ctx, { ...args.value, path: null });
  if (!told.ok) return told;
  const undone = told.value.undone();
  return accept(undone.length > 0 ? { ...told.value.read, undone } : told.value.read);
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

/** The bodies that issued a norm or adopted it, by the standing adoptions given. */
const fromOf = (norm: Norm | null, adoptions: readonly Row[]): ReadonlySet<string> =>
  new Set([
    ...(norm !== null && "entity" in norm.issuer ? [norm.issuer.entity as string] : []),
    ...adoptions.map((row) => text(row.body)),
  ]);

/** The standing records of an office as outside a norm, or outside all of a body that issued or adopted it. */
function outsideAt(state: BindingState, ctx: CallContext, norm: Norm | null, from: ReadonlySet<string>) {
  if (norm === null) return [];
  const isFrom = [...from].map((body) => state.isBody(body));
  return outsideHeldAt(state, norm, (body) => isFrom.some((is) => is(body))).filter((row) =>
    rowSeen(state, ctx, "outside", row),
  );
}

/** The days given on which something turns, and the day before each, in order: so of each stretch between two of them both
 *  ends are asked. That an adoption starts gives no day: between two of these one only ever begins to hold, since every end
 *  of one, and every sign that it may have ended, has its own, and what comes of it then shows at the end of the stretch in
 *  which it does. The day after the last a calendar holds is none. */
const withDayBefore = (turns: readonly string[]): readonly string[] =>
  [...new Set(turns.filter(calendarDate).flatMap((day) => [beside(day, -1), day]))].sort();

/** What it turns on whether a norm binds a body, each norm that leads to it once. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export function bindingTurnsOn(
  bindings: C.NormBindings,
  ctx: CallContext,
  norm: NormId,
  isBody: (body: EntityId) => boolean,
  above: Parameters<typeof C.bindingTurnsOn>[4],
): Outcome<readonly C.BindingTurnsOn[], NormUnknown> {
  const state = BindingState.of(bindings).serve();
  if (state.norm(ctx, norm) === null) return refuse("norm_unknown");
  const eitherOf = (row: Row) => [text(row.body), state.given.readAs(text(row.body) as EntityId)] as EntityId[];
  const isIts = (row: Row) => eitherOf(row).some(isBody);
  const isOf = (bodies: readonly string[]) => above.filter(({ body }) => bodies.includes(body));
  const turnsOf = (ask: Parameters<typeof inForceTurns>[2]) =>
    must(inForceTurns(state.given.norms, ctx, ask), "the days on which a norm's force turns").days;
  const found: C.BindingTurnsOn[] = [];
  for (const id of leadingTo(state, ctx, norm)) {
    const its = state.norm(ctx, id);
    if (its === null) continue;
    const adopted = standing(state, ctx, "adoption", id, null);
    const outside = outsideAt(state, ctx, its, fromOf(its, adopted)).filter(
      (row) => isIts(row) || isOf(eitherOf(row)).length > 0,
    );
    // Whose adoption makes the norm one that an office is outside of, though no line leads to that body.
    const ofAll = new Set(
      outside.flatMap(({ all_of }) => (all_of === null ? [] : state.given.readAs(text(all_of) as EntityId))),
    );
    const isOfAll = (row: Row) => eitherOf(row).some((body) => ofAll.has(body));
    const fromParts = isDecision(its.kind)
      ? []
      : adopted.filter((row) => !isIts(row) && (isOf(eitherOf(row)).length > 0 || isOfAll(row)));
    const adoptions = adopted.filter((row) => isIts(row) || fromParts.includes(row));
    const impositions = standing(state, ctx, "imposition", id, null).filter(isIts);
    const reliances = standing(state, ctx, "reliance", id, null).filter(isIts);
    const facts = (is: C.BindingFact["is"], rows: readonly Row[]) =>
      rows.map((row) => ({
        fact: text(row.id) as C.BindingFactId,
        is,
        body: text(row.body) as EntityId,
        allOf: is === "outside" ? (textOrNull(row.all_of) as EntityId | null) : null,
        document: json<{ readonly document: Id<string> }>(row.cites).document,
      }));
    const issuer = "entity" in its.issuer && isCarried(its) ? its.issuer.entity : null;
    const ways = [
      ...isOf(issuer === null ? [] : [issuer, state.given.readAs(issuer)]),
      ...isOf([...fromParts, ...outside].flatMap(eitherOf)),
    ];
    // What may have ended an adoption: another edition that its body adopted.
    const later = adoptions.flatMap((row) => laterEditions(state, ctx, row));
    const others = [...new Map(later.map(({ row }) => [text(row.id), row])).values()];
    const acts = adoptions.flatMap((row) => actSaid(row) ?? []);
    // Each law's own days: between two that impose the norm there may be days on which none did.
    const laws = [
      ...new Set([
        ...impositions.map((row) => text(row.by_norm) as NormId),
        ...[...adoptions, ...others].flatMap((row) => actSaid(row)?.norm ?? []),
      ]),
    ];
    // What took back a vote by which one of the adoptions, or the norm, a law or an act itself, was made or ended.
    const undone = [
      ...takenBack(
        state.given.norms,
        ctx,
        adoptions.flatMap((row) => adoptionEvents(state, ctx, row)),
      ),
      ...[id, ...laws].flatMap((one) => takenBack(state.given.norms, ctx, one)),
    ];
    const reversals = [...new Map(undone.map((one) => [`${one.relation} ${one.next ?? ""}`, one])).values()];
    const known = (events: readonly string[]) => events.map((one) => state.knownAs(ctx, one));
    const saying = [...impositions.map(imposedBy), ...acts, ...incorporating(state, ctx, id).map(takesIn)];
    const provisions = [
      ...new Map(
        saying.flatMap((said) => provisionsOf(state, ctx, said)).map((one) => [`${one.norm} ${one.path ?? ""}`, one]),
      ).values(),
    ];
    found.push({
      norm: id,
      facts: [
        ...facts("adoption", [...adoptions, ...others]),
        ...facts("imposition", impositions),
        ...facts("reliance", reliances),
        ...facts("outside", outside),
      ],
      lines: [...new Set(ways.flatMap(({ lines }) => lines))],
      days: withDayBefore([
        ...ways.flatMap(({ days }) => days),
        ...outside.flatMap(outsideTurns),
        ...[id, ...laws].flatMap((one) => turnsOf({ norm: one, path: null })),
        ...provisions.flatMap((one) => turnsOf({ ...one, asRule: true })),
        ...[...later, ...reversals].flatMap(({ from }) => from ?? []),
      ]),
      laws,
      provisions,
      events: [
        ...new Set([
          ...known([...adoptions, ...others].flatMap((row) => adoptionEvents(state, ctx, row))),
          ...undone.flatMap(({ event, next, until, link }) =>
            next === null || (until !== undefined && link === undefined) ? [event] : [],
          ),
          ...known(
            reliances
              .filter((row) => !state.isLost(ctx, text(row.decision), madeAt(row)))
              .map((row) => text(row.decision)),
          ),
        ]),
      ],
      reversals: reversals.map(({ relation, event, documents, next }) => ({ relation, event, documents, next })),
    });
  }
  return accept(found);
}

/** The events that adoptions and reliances name as kept, each with when that fact was recorded. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const factEvents: typeof C.factEvents = (bindings, facts) => {
  const state = BindingState.of(bindings).serve();
  return facts.flatMap(({ fact, is }) => {
    if (is !== "adoption" && is !== "reliance") return [];
    return state.rows(sql`SELECT * FROM ${TABLE_OF[is]} WHERE id = ${fact}`).flatMap((row) => {
      const { at, events } = namedBy(is, row);
      return events.map((event) => ({ event: event as EventId, at }));
    });
  });
};

/** The days of a span on which whether a norm binds is asked: its first and last, and each between on which that may turn. */
export const daysToAsk: typeof C.daysToAsk = ({ first, last }, turns) =>
  [...new Set([first, last, ...turns.flatMap(({ days }) => days).filter((day) => first < day && day < last)])].sort();

/** Every body by which it is told whether a norm binds one: a benchmark counts of the norm asked about alone, and by it,
 *  as by a record of an office as outside, the norm binds nobody. That a body only issued a standard settles neither, but an
 *  office may be outside all that this body issues; of who made an order or a judgment nothing turns on that. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function bodiesBound(
  bindings: C.NormBindings,
  ctx: CallContext,
  norm: NormId,
): Outcome<readonly C.BodyBound[], NormUnknown> {
  const state = BindingState.of(bindings).serve();
  if (state.norm(ctx, norm) === null) return refuse("norm_unknown");
  const found = new Set<string>();
  const issuers = new Set<string>();
  const compared = new Set(standing(state, ctx, "benchmark", norm, null).map((row) => text(row.body)));
  for (const id of leadingTo(state, ctx, norm)) {
    const its = state.norm(ctx, id);
    const adopted = standing(state, ctx, "adoption", id, null);
    const from = fromOf(its, adopted);
    if (its !== null && "entity" in its.issuer && !isDecision(its.kind))
      (isCarried(its) ? found : issuers).add(its.issuer.entity);
    for (const row of adopted) found.add(text(row.body));
    for (const kind of ["imposition", "reliance"] as const)
      for (const row of standing(state, ctx, kind, id, null)) found.add(text(row.body));
    for (const row of outsideAt(state, ctx, its, from)) compared.add(text(row.body));
  }
  const told = (bodies: Iterable<string>, binds: C.BodyBound["binds"]) =>
    [...bodies].map((body) => ({ body: body as EntityId, binds }));
  return accept([
    ...told(found, true),
    ...told(
      [...compared].filter((body) => !found.has(body)),
      false,
    ),
    ...told(
      [...issuers].filter((body) => !found.has(body) && !compared.has(body)),
      null,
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
  const isFrom = [...fromOf(its, adoptions)].map((body) => state.isBody(body));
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

/** Each standing record the call sees that an office is outside all of a body. */
export const outsideAll: typeof C.outsideAll = (bindings, ctx) => {
  const state = BindingState.of(bindings).serve();
  return outsideHeldOf(state, () => true).flatMap((row) =>
    row.all_of === null || !rowSeen(state, ctx, "outside", row)
      ? []
      : [
          {
            fact: text(row.id) as C.BindingFactId,
            body: text(row.body) as EntityId,
            allOf: text(row.all_of) as EntityId,
            kinds: row.kinds === null ? null : json<readonly Norm["kind"][]>(row.kinds),
          },
        ],
  );
};

/** An adoption as it is held, with the local days it may have started. */
function adoptionHeld(state: BindingState, ctx: CallContext, row: Row): C.AdoptionHeld {
  const { earliest, latest, unadopted } = adoptionStart(state, ctx, row);
  const undated = unadopted || (earliest === null && latest === null);
  return { adoption: adoptionFrom(state, ctx, row), start: undated ? null : { first: earliest, last: latest } };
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
    standing(state, ctx, "adoption", norm, body === null ? null : state.isBody(body)).map((one) =>
      adoptionHeld(state, ctx, one),
    ),
  );
}

/** The standing adoptions made by one of these norms, whatever they adopt. */
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
export const adoptionsBy: typeof C.adoptionsBy = (bindings, ctx, norms) => {
  const state = BindingState.of(bindings).serve();
  return adoptionsMadeBy(state, norms)
    .filter((row) => rowSeen(state, ctx, "adoption", row))
    .map((row) => text(row.id) as C.BindingFactId);
};

/** The same that may hold for a body on a day: its own, and then those of the bodies above it; none that had ended, and of
 *  each other whether it may have. */
// canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
export const adoptionsFor: typeof C.adoptionsFor = (bindings, ctx, ask) => {
  const state = BindingState.of(bindings).serve();
  const norm = state.norm(ctx, ask.norm);
  if (norm === null) return refuse("norm_unknown");
  const body = state.body(ctx, ask.body);
  if (body === null) return refuse("entity_unknown");
  if (!calendarDate(ask.date)) return refuse("date_malformed");
  const asked = askedOf(state, ctx, { body, path: null, date: ask.date }, new Set(), new Set());
  const own = standing(state, ctx, "adoption", norm.id, asked.isAsked).map((row) => ({ row, through: null }));
  return accept(
    [...own, ...adoptionsAbove(state, ctx, norm, asked)].flatMap(({ row, through }) => {
      const still = stillHolds(state, ctx, row, asked);
      if (still === "gone") return [];
      return [
        {
          ...adoptionHeld(state, ctx, row),
          through,
          ended: still === "holds" ? ("no" as const) : ("not_known" as const),
        },
      ];
    }),
  );
};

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

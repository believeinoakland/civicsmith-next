// The layers' registration and what they write through their holds: relations between norms (the core's two closed
// sets, each role claimed by one layer, and the layers' own sets), overrides and releases; the reads of relations,
// each set apart and each relation answered only to a caller who may see both its ends; and the one neighbours read
// the core registers with `kernel/dimension` at `openNorms`.

import { standardSourceKinds } from "@civicsmith/found-jurisdictions";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import {
  type NeighboursAsk,
  type NeighboursCursor,
  type NeighboursPage,
  type Relationship,
  type RelationshipId,
  type RelationshipKindName,
  registerDimension,
} from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { releaseRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, PositionMalformed } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { acted, citedJudged, holdUndetermined, marked, type Ready, undeterminedOf } from "./cited.ts";
import { NORM_TYPE, PACKAGE_NAME, parseRelationsOf, RELATION_ROLES, TEMPORAL_ROLES } from "./declare.ts";
import { eventSeen } from "./declare-norm.ts";
import { appendRow, judgedDetail, newFact } from "./facts.ts";
import { tell } from "./feed.ts";
import { findDeclared } from "./find.ts";
import { answered, eventsKnown, holdNames, namedEvents, namedPassages, relationDetailSeen } from "./named.ts";
import {
  heldText,
  kindOf,
  normDetail,
  portionRow,
  portionSeen,
  proposalSeen,
  textReadable,
  textStanding,
  withdrawalOf,
} from "./norms.ts";
import { accept, POSITION_MALFORMED, refuse } from "./outcome.ts";
import { textRefused, toldPart } from "./refusals.ts";
import { relationsRemoved } from "./removed.ts";
import {
  calendarDate,
  canonical,
  isObject,
  isWords,
  json,
  memberReason,
  REASON_MAX,
  RELEASE_REASON_MAX,
  text,
  textOrNull,
  within,
} from "./shapes.ts";
import {
  type Asker,
  isMember,
  type KindInfo,
  type Layer,
  madeAt,
  NormsState,
  placeOf,
  ROLE_HUB_BOUND,
} from "./state.ts";
import { OVERRIDE, RELATION, WITHDRAWAL } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** A layer's hold: the core's state and the layer it was given to. */
export class LayerHoldOf {
  readonly state: NormsState;
  readonly layer: Layer;
  constructor(state: NormsState, layer: Layer) {
    this.state = state;
    this.layer = layer;
  }
  static of(value: unknown): LayerHoldOf {
    if (!(value instanceof LayerHoldOf)) throw new TypeError("norms: the hold was not made by registerLayer");
    return value;
  }
}

/** The core's two sets. */
const CORE_SETS: readonly string[] = ["temporal", "referential"];

const setOfRole = (role: C.RelationRole): string =>
  (TEMPORAL_ROLES as readonly string[]).includes(role) ? "temporal" : "referential";

// ---- registration ----

/** A frozen copy of a list of kinds, or `null`. */
const kindsCopied = (kinds: readonly C.NormKind[] | null) => (kinds === null ? null : Object.freeze([...kinds]));

/** A registration as the core holds it: a frozen copy, so nothing the layer still holds changes the core. */
function copied(registration: C.LayerRegistration): C.LayerRegistration {
  return Object.freeze({
    layer: registration.layer,
    kinds: Object.freeze(registration.kinds.map((one) => Object.freeze({ ...one }))),
    roles: Object.freeze(
      registration.roles.map((claim) =>
        Object.freeze({ role: claim.role, from: kindsCopied(claim.from), to: kindsCopied(claim.to) }),
      ),
    ),
    own: Object.freeze(
      registration.own.map((own) => Object.freeze({ ...own, from: kindsCopied(own.from), to: kindsCopied(own.to) })),
    ),
    detail: Object.freeze({ ...registration.detail }),
  });
}

/** Registers a layer: its kinds, the roles it claims and its own kinds, each held by one layer only. */
// canon:5g138k — To a member and in a case, laws, standards, policies and judgments are four dimensions over one shared core
export function registerLayer(
  norms: C.Norms,
  registration: C.LayerRegistration,
): Outcome<
  C.LayerHold,
  C.KindsClosed | C.Claimed | C.RegistrationMalformed,
  { readonly heldBy?: C.LayerRegistration["layer"]; readonly name?: string }
> {
  const state = NormsState.of(norms);
  if (state.opened) return refuse("kinds_closed");
  const malformed = (name: string) => refuse("registration_malformed", { name });
  for (const one of registration.kinds)
    if (!(standardSourceKinds as readonly string[]).includes(one.kind)) return malformed(one.kind);
  for (const claim of registration.roles)
    if (!(RELATION_ROLES as readonly string[]).includes(claim.role)) return malformed(claim.role);
  const twice = (names: readonly string[]) => names.find((name, at) => names.indexOf(name) !== at);
  const repeated =
    twice(registration.kinds.map((one) => one.kind)) ??
    twice(registration.roles.map((claim) => claim.role)) ??
    twice(registration.own.map((own) => own.name));
  if (repeated !== undefined) return malformed(repeated);
  for (const own of registration.own) {
    if (!isWords(own.name)) return malformed(own.name);
    if (!isWords(own.set) || CORE_SETS.includes(own.set)) return malformed(own.set);
    if (!Number.isSafeInteger(own.hubBound) || own.hubBound < 1) return malformed(own.name);
  }
  const held = state.layers.find((one) => one.name === registration.layer);
  if (held !== undefined) return refuse("claimed", { heldBy: held.name, name: registration.layer });
  for (const one of registration.kinds) {
    const other = state.kinds.get(one.kind);
    if (other !== undefined) return refuse("claimed", { heldBy: other.layer.name, name: one.kind });
  }
  for (const claim of registration.roles) {
    const other = state.roles.get(claim.role);
    if (other !== undefined) return refuse("claimed", { heldBy: other.layer.name, name: claim.role });
  }
  const roleNames = new Set(RELATION_ROLES.map((role) => `law_${role}`));
  for (const own of registration.own) {
    const other = state.own.get(own.name);
    if (other !== undefined) return refuse("claimed", { heldBy: other.layer.name, name: own.name });
    if (roleNames.has(own.name)) return refuse("claimed", { heldBy: PACKAGE_NAME, name: own.name });
  }
  const kept = copied(registration);
  const layer: Layer = { name: kept.layer, registration: kept };
  state.layers.push(layer);
  for (const one of kept.kinds) state.kinds.set(one.kind, { layer, registration: one });
  for (const claim of kept.roles) state.roles.set(claim.role, { layer, claim });
  for (const own of kept.own) state.own.set(own.name, { layer, own });
  const hold: object = new LayerHoldOf(state, layer);
  return accept(hold as C.LayerHold);
}

/** Registers the one dimension: the norm bundle type, each claimed role as `law_<role>`, each layer's own kinds, the
 *  neighbours read and the answer to a search; then closes registration. */
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function openNorms(
  norms: C.Norms,
): Outcome<readonly RelationshipKindName[], C.RegistrationRefused | C.KindsClosed, { readonly kernelCode?: string }> {
  const state = NormsState.of(norms);
  if (state.opened) return refuse("kinds_closed");
  const planned: Omit<KindInfo, "name">[] = [];
  const names: string[] = [];
  for (const role of RELATION_ROLES) {
    const claimed = state.roles.get(role);
    if (claimed === undefined) continue;
    names.push(`law_${role}`);
    planned.push({
      set: setOfRole(role),
      layer: claimed.layer,
      from: claimed.claim.from,
      to: claimed.claim.to,
      hubBound: ROLE_HUB_BOUND,
      role,
    });
  }
  for (const [name, { layer, own }] of state.own) {
    names.push(name);
    planned.push({ set: own.set, layer, from: own.from, to: own.to, hubBound: own.hubBound, role: null });
  }
  const registered = registerDimension(state.given.dimension, {
    recordTypes: [NORM_TYPE],
    relationshipKinds: names.map((name, i) => ({
      name,
      graded: true,
      hubBound: planned[i]?.hubBound ?? ROLE_HUB_BOUND,
      class: "evidenced" as const,
    })),
    neighbours: names.length === 0 ? null : (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    removed: names.length === 0 ? null : (ctx, ask) => relationsRemoved(state.serve(), ctx, ask),
    find: findDeclared(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernelCode: registered.code });
  registered.value.forEach((name, i) => {
    const info = planned[i];
    if (info === undefined) throw new TypeError("norms: the registry named more kinds than were registered");
    state.kindInfo.set(name, { ...info, name });
  });
  state.opened = true;
  return accept(registered.value);
}

/** The name `kernel/dimension` gave each claimed role. */
export function roleKinds(norms: C.Norms): Readonly<Partial<Record<C.RelationRole, RelationshipKindName>>> {
  const state = NormsState.of(norms);
  const out: Partial<Record<C.RelationRole, RelationshipKindName>> = {};
  for (const info of state.kindInfo.values()) if (info.role !== null) out[info.role] = info.name;
  return out;
}

// ---- relations ----

/** When a relation takes effect or an override ends, an event by the id by which the call knows it. */
const atKnown = <At extends object>(state: NormsState, ctx: CallContext, at: At): At =>
  "event" in at ? { ...at, event: state.knownAs(ctx, String(at.event)) } : at;
/** Whether that is an event that was lost to the call, by a row (`isLost` of the state). */
const isLostAt = (state: NormsState, ctx: Asker, row: Row, at: unknown): boolean =>
  at !== null && eventAt(json(at)).some((event) => state.isLost(ctx, event, madeAt(row)));
/** The event that it is, or none. */
const eventAt = (at: object | null): readonly string[] => (at !== null && "event" in at ? [String(at.event)] : []);

/** A relation as held, with its withdrawal, its detail as the call may read it. */
export function relationFrom(state: NormsState, ctx: CallContext, row: Row): C.Relation {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    kind: text(row.kind) as RelationshipKindName,
    set: text(row.set_name),
    from: { norm: text(row.from_norm) as C.NormId, path: textOrNull(row.from_path) as PortionPath | null },
    to: { norm: text(row.to_norm) as C.NormId, path: textOrNull(row.to_path) as PortionPath | null },
    cites: json(row.cites),
    effective:
      row.effective === null || isLostAt(state, ctx, row, row.effective)
        ? null
        : atKnown(state, ctx, json(row.effective)),
    detail: relationDetailSeen(state, ctx, id, madeAt(row), json(row.detail)),
    grade: { scale: "connection", letter: "B" },
    proposal: proposalSeen(state, ctx, row),
    by: text(row.by) as C.Relation["by"],
    at: text(row.at) as C.Relation["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id, madeAt(row)),
    withdrawn: withdrawalOf(state, id),
  };
}

/** Whether the call may see both ends of a relation's row, the passage it cites and the event it takes effect at. */
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function relationSeen(state: NormsState, ctx: Asker, row: Row): boolean {
  const effective = row.effective === null ? null : json<{ event?: string }>(row.effective);
  return (
    state.normRow(ctx, row.from_norm) !== null &&
    state.normRow(ctx, row.to_norm) !== null &&
    state.seesPassage(ctx, json(row.cites), madeAt(row)) &&
    (effective?.event === undefined || state.tellsBy(ctx, effective.event, madeAt(row)))
  );
}

/** Where in the order of writing a page after the relation goes on from, or `null` where the call sees no such relation.
 *  The place counts hidden relations too, so it is never answered. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function placeAfterRelation(state: NormsState, ctx: CallContext, id: string): number | null {
  const [row] = state.rows(sql`SELECT * FROM ${RELATION} WHERE id = ${id}`);
  return row === undefined || !relationSeen(state, ctx, row) ? null : placeOf(row);
}

type RelationDetail = { readonly end?: "from" | "to"; readonly layerCode?: string } & OffendingItems;

type RelationCodes =
  | C.NotAMember
  | C.NormUnknown
  | C.PortionUnknown
  | C.RelationKindUnregistered
  | C.RelationEndsRefused
  | C.RelationSelf
  | C.RelationUncited
  | C.EffectiveMissing
  | C.EventUnknown
  | C.DateMalformed
  | C.TextMalformed
  | C.DetailRefused
  | C.DetailNotTaken;

/** An end of a relation from outside, or `null`: a norm's id and a portion's path or `null`. */
function endOf(value: unknown): { readonly norm: string; readonly path: PortionPath | null } | null {
  if (!isObject(value) || typeof value.norm !== "string") return null;
  if (value.path === null || value.path === undefined) return { norm: value.norm, path: null };
  const path = parsePortionPath(value.path);
  return path.ok ? { norm: value.norm, path: path.path } : null;
}

/** An end as a relation's validator is shown it: its kind, its detail and its held text, as the call may read them, a
 *  passage in a document the call may not see left out. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function endJudged(state: NormsState, ctx: CallContext, row: Row): C.RelationEndJudged {
  const detail = normDetail(state, ctx, row);
  const readable = textReadable(state, ctx, kindOf(row), json(row.detail));
  const seen = readable ? (heldText(row) ?? []).filter((one) => state.seesPassage(ctx, one, madeAt(row))) : [];
  return { kind: kindOf(row), detail, text: seen.length > 0 ? seen : null };
}

/** A relation's detail as the layer's validator judges it, with the ends' kinds, details and held texts as the call may
 *  read them, the one judgment a relation's detail meets whether written, proposed or taken up: the detail to hold and
 *  the parts of it that name passages and events, or the refusal. */
export function relationDetailJudged(
  state: NormsState,
  layer: Layer,
  ctx: CallContext,
  kind: C.RelationWrite["kind"],
  from: Row,
  to: Row,
  detail: C.RelationWrite["detail"],
): Outcome<ReturnType<typeof answered>, C.DetailRefused | C.DetailNotTaken, RelationDetail> {
  const judged = judgedDetail(
    layer,
    layer.registration.detail.relation,
    ctx,
    {
      kind,
      from: endJudged(state, ctx, from),
      to: endJudged(state, ctx, to),
      detail,
    },
    detail,
  );
  return judged.ok ? accept(answered(judged.value, "relation")) : judged;
}

/** Writes a relation of a kind the layer claimed or added, or of any where no layer is given, as the caller's act. */
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
// canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
export async function writeRelationAs<K extends string = never>(
  state: NormsState,
  layer: Layer | null,
  ctx: CallContext,
  relation: C.RelationWrite,
  taking: C.NormTaking<K> | null = null,
): Promise<Outcome<C.Relation, RelationCodes | C.CitationRefused | K, RelationDetail>> {
  return acted(state, ctx, taking, () => relationJudged(state, layer, ctx, relation, taking));
}

function relationJudged<K extends string>(
  state: NormsState,
  layer: Layer | null,
  ctx: CallContext,
  relation: C.RelationWrite,
  taking: C.NormTaking<K> | null,
): Ready<C.Relation, RelationCodes | K, RelationDetail> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const info = state.kindInfo.get(relation.kind);
  if (info === undefined || (layer !== null && info.layer !== layer)) return refuse("relation_kind_unregistered");
  const reason = memberReason(relation.reason);
  if (reason === null) return textRefused("reason", relation.reason, REASON_MAX);
  const fromEnd = endOf(relation.from);
  const toEnd = endOf(relation.to);
  const from = fromEnd === null ? null : state.normRow(ctx, fromEnd.norm);
  const to = toEnd === null ? null : state.normRow(ctx, toEnd.norm);
  if (fromEnd === null || toEnd === null || from === null || to === null) return refuse("norm_unknown");
  if (fromEnd.path !== null && !portionSeen(state, ctx, from, portionRow(state, fromEnd.norm, fromEnd.path)))
    return refuse("portion_unknown");
  if (toEnd.path !== null && !portionSeen(state, ctx, to, portionRow(state, toEnd.norm, toEnd.path)))
    return refuse("portion_unknown");
  if (info.from !== null && !info.from.includes(kindOf(from)))
    return refuse("relation_ends_refused", { end: "from" as const, facts: [toldPart("field", "from")] });
  if (info.to !== null && !info.to.includes(kindOf(to)))
    return refuse("relation_ends_refused", { end: "to" as const, facts: [toldPart("field", "to")] });
  if (fromEnd.norm === toEnd.norm && fromEnd.path === toEnd.path) return refuse("relation_self");
  const cites = relation.cites;
  const fromText = textStanding(state, from);
  if (!state.sees(ctx, cites.document) || fromText === null || !within(cites, fromText))
    return refuse("relation_uncited");
  const effective = relation.effective;
  if (info.set === "temporal" && effective === null) return refuse("effective_missing");
  if (effective !== null) {
    if ("date" in effective && !calendarDate(effective.date)) return refuse("date_malformed");
    if ("event" in effective && !eventSeen(state, ctx, effective.event)) return refuse("event_unknown");
  }
  const detail = relationDetailJudged(state, info.layer, ctx, relation.kind, from, to, relation.detail);
  if (!detail.ok) return detail;
  // A passage or an event the detail names is the relation's own: the caller must see each, as it sees the citation.
  const { detail: held, names } = eventsKnown(state, ctx, detail.value);
  if (!namedPassages(names).every((one) => state.sees(ctx, one.document))) return refuse("relation_uncited");
  if (!namedEvents(names).every((one) => eventSeen(state, ctx, one))) return refuse("event_unknown");
  const proposal = relation.proposal;
  return accept({
    cites: [cites, ...namedPassages(names)],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const read = [cites, ...namedPassages(names)].map(({ document }) => document);
        const at = state.readAt(read, ctx, [...eventAt(effective), ...namedEvents(names)]);
        const id = newFact(state, tx, "relation", [fromEnd.norm, toEnd.norm], at);
        appendRow(tx, RELATION, {
          id,
          kind: relation.kind,
          set_name: info.set,
          from_norm: fromEnd.norm,
          from_path: fromEnd.path,
          to_norm: toEnd.norm,
          to_path: toEnd.path,
          cites: canonical(cites),
          effective: effective === null ? null : canonical(atKnown(state, ctx, effective)),
          detail: canonical(held),
          proposal,
          by: ctx.caller,
          at,
          reason,
        });
        holdNames(tx, id, names);
        holdUndetermined(tx, id, undetermined);
        const [row] = state.rowsIn(tx, sql`SELECT * FROM ${RELATION} WHERE id = ${id}`);
        if (row === undefined) throw new TypeError("norms: a relation just written is not read back");
        return marked(tx, taking, id, relationFrom(state, ctx, row));
      }),
  });
}

export async function writeRelation(
  hold: C.LayerHold,
  ctx: CallContext,
  relation: C.RelationWrite,
): Promise<Outcome<C.Relation, RelationCodes | C.CitationRefused, RelationDetail>> {
  const { state, layer } = LayerHoldOf.of(hold);
  return writeRelationAs(state.serve(), layer, ctx, relation);
}

export async function judgeCited(
  hold: C.LayerHold,
  ctx: CallContext,
  passages: readonly CitedPassage[],
): Promise<Outcome<C.PlaceUndetermined, C.PassageUnknown | C.CitationRefused, OffendingItems>> {
  return citedJudged(LayerHoldOf.of(hold).state.serve(), ctx, passages);
}

/** Whether a set is one the core holds or a layer added. */
export function setKnown(state: NormsState, set: string): boolean {
  return CORE_SETS.includes(set) || [...state.own.values()].some((one) => one.own.set === set);
}

/** The standing relations of one set at a norm, either way, the call may see both ends of. */
export function relationsAtRows(state: NormsState, ctx: CallContext, norm: string, set: string): readonly Row[] {
  return state
    .rows(
      sql`SELECT r.* FROM ${RELATION} r WHERE r.set_name = ${set} AND (r.from_norm = ${norm} OR r.to_norm = ${norm}) AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = r.id) ORDER BY coalesce(r.place, r.write_order)`,
    )
    .filter((row) => relationSeen(state, ctx, row));
}

export function relationsAt(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
  set: string,
): Outcome<readonly C.Relation[], C.NormUnknown | C.SetUnknown> {
  const state = NormsState.of(norms).serve();
  if (state.normRow(ctx, norm) === null) return refuse("norm_unknown");
  if (!setKnown(state, set)) return refuse("set_unknown");
  return accept(relationsAtRows(state, ctx, norm, set).map((row) => relationFrom(state, ctx, row)));
}

/** The most relations one page holds. */
const RELATIONS_PAGE_MAX = 200;

/** A page of one set's relations at a norm, on the side asked, withdrawn ones included where asked. */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export async function relationsOfRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly items: readonly C.Relation[]; readonly next: string | null },
  C.ArgumentsMalformed | C.NormUnknown | C.SetUnknown | PositionMalformed
> {
  const args = parseRelationsOf(given);
  if (!args.ok) return args;
  const { norm, set, side, withdrawn, after, limit } = args.value;
  if (side !== "from" && side !== "to" && side !== "both") return refuse("arguments_malformed");
  if (limit < 1 || limit > RELATIONS_PAGE_MAX) return refuse("arguments_malformed");
  if (state.normRow(ctx, norm) === null) return refuse("norm_unknown");
  if (!setKnown(state, set)) return refuse("set_unknown");
  const position = after === null ? 0 : placeAfterRelation(state, ctx, after);
  if (position === null) return refuse("position_malformed");
  const rows = state
    .rows(
      sql`SELECT * FROM ${RELATION} WHERE set_name = ${set} AND (from_norm = ${norm} OR to_norm = ${norm}) AND coalesce(place, write_order) > ${position} ORDER BY coalesce(place, write_order)`,
    )
    .filter(
      (row) =>
        (side === "both" || (side === "from" ? row.from_norm === norm : row.to_norm === norm)) &&
        (withdrawn || withdrawalOf(state, text(row.id)) === null) &&
        relationSeen(state, ctx, row),
    );
  const page = rows.slice(0, limit);
  const items = page.map((row) => relationFrom(state, ctx, row));
  return accept({ items, next: rows.length > limit ? (items.at(-1)?.id ?? null) : null });
}

// ---- overrides ----

/** An override as held, with its withdrawal. */
export function overrideFrom(state: NormsState, ctx: CallContext, row: Row): C.Override {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    by: { norm: text(row.by_norm) as C.NormId, path: text(row.by_path) as PortionPath },
    target: { norm: text(row.target_norm) as C.NormId, path: text(row.target_path) as PortionPath },
    until: isLostAt(state, ctx, row, row.until)
      ? { withdrawn: true }
      : atKnown(state, ctx, json<C.Override["until"]>(row.until)),
    cites: json(row.cites),
    author: text(row.author) as C.Override["author"],
    at: text(row.at) as C.Override["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id, madeAt(row)),
    withdrawn: withdrawalOf(state, id),
  };
}

type OverrideCodes =
  | C.NotAMember
  | C.NormUnknown
  | C.PortionUnknown
  | C.KindNotTheLayers
  | C.RelationSelf
  | C.RelationUncited
  | C.EventUnknown
  | C.TextMalformed;

/** Writes an override by a norm of one of the layer's kinds, as the caller's act. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export async function writeOverride(
  hold: C.LayerHold,
  ctx: CallContext,
  override: Parameters<typeof C.writeOverride>[2],
): Promise<Outcome<C.Override, OverrideCodes | C.CitationRefused, OffendingItems>> {
  const { state, layer } = LayerHoldOf.of(hold);
  state.serve();
  return acted(state, ctx, null, () => overrideJudged(state, layer, ctx, override));
}

function overrideJudged(
  state: NormsState,
  layer: Layer,
  ctx: CallContext,
  override: Parameters<typeof C.writeOverride>[2],
): Ready<C.Override, OverrideCodes> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(override.reason);
  if (reason === null) return textRefused("reason", override.reason, REASON_MAX);
  const by = state.normRow(ctx, override.by.norm);
  const target = state.normRow(ctx, override.target.norm);
  if (by === null || target === null) return refuse("norm_unknown");
  if (state.kinds.get(kindOf(by))?.layer !== layer) return refuse("kind_not_the_layers");
  if (!portionSeen(state, ctx, by, portionRow(state, override.by.norm, override.by.path)))
    return refuse("portion_unknown");
  if (!portionSeen(state, ctx, target, portionRow(state, override.target.norm, override.target.path)))
    return refuse("portion_unknown");
  if (override.by.norm === override.target.norm && override.by.path === override.target.path)
    return refuse("relation_self");
  const byText = textStanding(state, by);
  if (!state.sees(ctx, override.cites.document) || byText === null || !within(override.cites, byText))
    return refuse("relation_uncited");
  const until = override.until;
  if ("event" in until && !eventSeen(state, ctx, until.event)) return refuse("event_unknown");
  const heldUntil = "event" in until ? { event: until.event } : { revision: true as const };
  return accept({
    cites: [override.cites],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const at = state.readAt([override.cites.document], ctx, eventAt(heldUntil));
        const id = newFact(state, tx, "override", [override.by.norm, override.target.norm], at);
        appendRow(tx, OVERRIDE, {
          id,
          by_norm: override.by.norm,
          by_path: override.by.path,
          target_norm: override.target.norm,
          target_path: override.target.path,
          until: canonical(atKnown(state, ctx, heldUntil)),
          cites: canonical(override.cites),
          author: ctx.caller,
          at,
          reason,
        });
        holdUndetermined(tx, id, undetermined);
        const [held] = state.rowsIn(tx, sql`SELECT * FROM ${OVERRIDE} WHERE id = ${id}`);
        if (held === undefined) throw new TypeError("norms: an override just written is not read back");
        return accept(overrideFrom(state, ctx, held));
      }),
  });
}

// ---- release ----

/** Releases a restricted norm of one of the layer's kinds to the team, through the record, as an owner's act. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function releaseNorm(
  hold: C.LayerHold,
  ctx: CallContext,
  release: { readonly norm: C.NormId; readonly reason: string },
): Outcome<
  { readonly norm: C.NormId; readonly by: C.Norm["declaredBy"]; readonly at: C.Norm["at"] },
  | C.NotAMember
  | C.NormUnknown
  | C.KindNotTheLayers
  | C.TextMalformed
  | "release_unrestricted"
  | "release_not_owner"
  | "projects_unreadable",
  OffendingItems
> {
  const { state, layer } = LayerHoldOf.of(hold);
  state.serve();
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(release.reason, RELEASE_REASON_MAX);
  if (reason === null) return textRefused("reason", release.reason, RELEASE_REASON_MAX);
  const row = state.normRow(ctx, release.norm);
  if (row === null) return refuse("norm_unknown");
  if (state.kinds.get(kindOf(row))?.layer !== layer) return refuse("kind_not_the_layers");
  return state.transact(ctx, (tx): ReturnType<typeof releaseNorm> => {
    const released = releaseRestriction(state.record, tx, ctx, { bundle: release.norm as Id<string>, reason });
    if (!released.ok) {
      const code = released.code;
      if (code === "release_unrestricted" || code === "release_not_owner" || code === "projects_unreadable")
        return refuse(code);
      if (code === "bundle_unknown") return refuse("norm_unknown");
      // The record takes one line, and counts its length otherwise than norms count characters.
      if (code === "reason_missing") return textRefused("reason", reason, RELEASE_REASON_MAX, reason.length);
      throw new TypeError(`norms: the record refused a release (${code})`);
    }
    const { by, at } = released.value.entry;
    tell(tx, at, { norm: release.norm, did: "released" });
    return accept({ norm: release.norm, by, at });
  });
}

// ---- the one neighbours read ----

/** The standing relations at the node the call may see, by `relationSeen`, of the kinds asked, each graded B on the
 *  connection scale as an explicit textual reference in a captured document; a temporal relation holds from its
 *  effective date, any other is undetermined at any moment asked. A node whose set of one kind, counting only the
 *  relations the call may see, is past its hub bound answers the set's size. A position is the last relation answered. */
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
// canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
export function neighboursOf(
  state: NormsState,
  ctx: CallContext,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, ForeignCode> {
  const kinds = [...state.kindInfo.values()].filter((info) => ask.kinds === null || ask.kinds.includes(info.name));
  const after = ask.after === null ? 0 : placeAfterRelation(state, ctx, ask.after);
  if (after === null) return refuse(POSITION_MALFORMED);
  const node = ask.node;
  const standingAt = (kind: string) =>
    state.rows(
      sql`SELECT r.* FROM ${RELATION} r WHERE r.kind = ${kind} AND (r.from_norm = ${node} OR r.to_norm = ${node}) AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = r.id) ORDER BY coalesce(r.place, r.write_order)`,
    );
  const rows: Row[] = [];
  for (const info of kinds) {
    const seen = standingAt(info.name).filter((row) => relationSeen(state, ctx, row));
    if (seen.length > info.hubBound) return accept({ items: [], next: null, hub: { setSize: seen.length } });
    rows.push(...seen);
  }
  rows.sort((a, b) => placeOf(a) - placeOf(b));
  const atDay = ask.at === null ? null : String(ask.at).slice(0, 10);
  const items: Relationship[] = [];
  let next: NeighboursCursor | null = null;
  for (const row of rows) {
    if (placeOf(row) <= after) continue;
    const effective = row.effective === null ? null : json<{ date?: string; event?: string }>(row.effective);
    const from = effective?.date ?? null;
    if (atDay !== null && from !== null && atDay < from) continue;
    if (items.length === ask.limit) {
      next = (items.at(-1)?.id ?? null) as NeighboursCursor | null;
      break;
    }
    const cited = json<CitedPassage>(row.cites);
    items.push({
      id: text(row.id) as RelationshipId,
      from: text(row.from_norm) as Id<string>,
      to: text(row.to_norm) as Id<string>,
      kind: text(row.kind) as RelationshipKindName,
      owner: PACKAGE_NAME,
      valid: { valid: { from, to: null, precision: "day" } },
      grounds: { basis: { cites: [cited.document as Id<string>] }, grade: { scale: "connection", letter: "B" } },
      undeterminedAt: ask.at !== null,
    });
  }
  return accept({ items, next, hub: null });
}

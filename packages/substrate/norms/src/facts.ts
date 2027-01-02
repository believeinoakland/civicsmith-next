// The facts a member records beside a norm, each a row of its own with an `NRF` id, and their withdrawal: portions,
// forces per provision, known-through records and readings of a target's limit.
// Each is the member's act, in one transaction; nothing is edited, a wrong fact is withdrawn with a reason.
import { checkPortion, type Portion, type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { acted, holdUndetermined, marked, type Ready, undeterminedOf } from "./cited.ts";
import {
  FACT_ID,
  FORCES,
  parseConfirmLimit,
  parseHoldPortion,
  parseRecordForce,
  parseRecordKnownThrough,
  parseWithdrawFact,
} from "./declare.ts";
import { normRestriction, restrictionCovers } from "./declare-norm.ts";
import { tell } from "./feed.ts";
import {
  answered,
  eventsKnown,
  forceDetailSeen,
  holdNames,
  limitCited,
  namedEvents,
  namedPassages,
  namesOf,
  targetHeld,
} from "./named.ts";
import {
  factIndex,
  heldText,
  inText,
  isKept,
  kindOf,
  limitFound,
  portionPassage,
  portionPassages,
  portionRow,
  portionSeen,
  portionsWithdrawn,
  proposalSeen,
  textKnown,
  textStanding,
  withdrawalOf,
  withdrawnWith,
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { detailRefused, textRefused, toldPart } from "./refusals.ts";
import { lastRetrievalDay } from "./retrieval.ts";
import type { Sees } from "./seen-once.ts";
import { calendarDate, canonical, json, memberReason, passage, passages, REASON_MAX, text, within } from "./shapes.ts";
import { isMember, type Layer, madeAt, type NormsState } from "./state.ts";
import { FACT, FORCE, KNOWN, LIMIT_READ, OVERRIDE, PORTION, RELATION, WITHDRAWAL } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** Allocates a fact's id, indexes it with its kind and the first of the norms it names, which is the one it is about,
 *  and tells it to the feed, in the transaction that records it. */
export function newFact(
  state: NormsState,
  tx: Transaction,
  kind: FactKind,
  norms: readonly [string, ...string[]],
  at: Instant,
): C.FactId {
  const id = allocateId(tx, FACT_ID, state.year(), null);
  if (!id.ok) throw new TypeError(`norms: a fact's id was not allocated (${id.code})`);
  const indexed = append(tx, FACT, { id: id.value, kind, norm: norms[0] });
  if (!indexed.ok) throw new TypeError(`norms: a fact was not indexed (${indexed.code})`);
  tell(tx, at, { fact: id.value, is: kind, norms, did: "recorded" });
  return id.value;
}

/** Appends a row to one of the core's append-only tables; a refusal is a defect here. */
export function appendRow(
  tx: Transaction,
  table: Parameters<typeof append>[1],
  row: Parameters<typeof append>[2],
): void {
  const appended = append(tx, table, row);
  if (!appended.ok) throw new TypeError(`norms: a row was refused (${appended.code})`);
}

/** The judgment of a fact's detail by the layer of the norm's kind: what to hold, or the refusal, which tells the
 *  layer's own code as that layer's. A layer that gives no validator takes no detail. */
export function judgedDetail<J, V extends JsonValue | C.NamedDetail>(
  layer: Layer | undefined,
  validator: ((ctx: CallContext, judged: J) => Outcome<V, string>) | undefined,
  ctx: CallContext,
  judged: J,
  detail: JsonValue,
): Outcome<
  V | null,
  C.DetailRefused | C.DetailNotTaken,
  { readonly end?: "from" | "to"; readonly layerCode?: string } & OffendingItems
> {
  if (layer === undefined || validator === undefined)
    return detail === null ? accept(null) : refuse("detail_not_taken");
  const answer = validator(ctx, judged);
  return answer.ok ? accept(answer.value) : detailRefused(layer, answer.code);
}

// ---- portions ----

type PortionJudgedCodes =
  | C.ArgumentsMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.PassageUnknown
  | C.TextNotHeld
  | C.PortionNotInText
  | C.PortionHeld
  | C.RestrictionRefused;

/** Holds a portion of a norm whose text is held: its path, its passage and its requirements, each within the text. The
 *  path of one that was withdrawn takes the same passages again and no others, though its own were expunged since: what
 *  names it would come to rest on other words. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export async function holdPortionRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.HeldPortion, PortionJudgedCodes | C.CitationRefused> {
  return acted(state, ctx, null, () => portionJudged(state, ctx, given));
}

function portionJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Ready<C.HeldPortion, PortionJudgedCodes, OffendingItems> {
  const args = parseHoldPortion(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const path = parsePortionPath(args.value.path);
  const at = passage(args.value.passage);
  const requires = passages(args.value.requires);
  if (!path.ok || at === null || requires === null || requires.length > 500) return refuse("arguments_malformed");
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  if (![at, ...requires].every((one) => state.sees(ctx, one.document))) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, [at, ...requires], normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  const held = textStanding(state, row);
  if (held === null) return refuse("text_not_held");
  const portion: Portion<DocumentId> = {
    path: path.path,
    passage: at as never,
    requires: requires.map((one) => ({ quoted: one as never })),
  };
  const inText = checkPortion(portion, held as never);
  if (!inText.ok) {
    const { which } = inText;
    const facts =
      which === "passage"
        ? [toldPart("field", "passage")]
        : [toldPart("field", "requirement"), { name: "number", value: which + 1 }];
    return refuse("portion_not_in_text", { facts });
  }
  const norm = text(row.id);
  return accept({
    cites: [at, ...requires],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const isSame = (one: Row) => one.passage === canonical(at) && one.requires === canonical(requires);
        if (
          portionRow(state, norm, path.path, tx) !== null ||
          !portionsWithdrawn(state, norm, path.path, tx).every(isSame)
        )
          return refuse("portion_held");
        const instant = state.readAt(
          [at, ...requires].map(({ document }) => document),
          ctx,
          [],
        );
        const id = newFact(state, tx, "portion", [norm], instant);
        appendRow(tx, PORTION, {
          id,
          norm,
          path: path.path,
          passage: canonical(at),
          requires: canonical(requires),
          by: ctx.caller,
          at: instant,
        });
        holdUndetermined(tx, id, undetermined);
        return accept({
          id,
          path: path.path,
          passage: at,
          requires,
          placeUndetermined: undetermined,
          by: ctx.caller,
          at: instant,
        });
      }),
  });
}

// ---- forces ----

/** A force as the call may read it, with its withdrawal. */
export function forceFrom(state: NormsState, ctx: CallContext, row: Row): C.ProvisionForce {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    path: text(row.path) as PortionPath,
    force: text(row.force) as C.Force,
    cites: json(row.cites),
    detail: forceDetailSeen(state, ctx, id, madeAt(row), json(row.detail)),
    proposal: proposalSeen(state, ctx, row),
    by: text(row.by) as C.ProvisionForce["by"],
    at: text(row.at) as C.ProvisionForce["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id, madeAt(row)),
    withdrawn: withdrawalOf(state, id),
  };
}

type ForceJudgedCodes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.PassageUnknown
  | C.TextNotHeld
  | C.PortionUnknown
  | C.PortionNotInText
  | C.ForceUnknown
  | C.ForceHeld
  | C.DetailRefused
  | C.DetailNotTaken
  | C.RestrictionRefused;

/** Confirms the force of one provision, citing its own words in the norm's held text. */
// canon:knmvac — A force is recorded only on a norm whose text is held, citing a passage of that text
// canon:j5zbxx — A member confirms each force, and a machine's force label is a proposal until then
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
// canon:rv52ck — A provision's force is taken from its own words and cited, and the machine never raises it
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export async function recordForceRun<K extends string = never>(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: C.NormTaking<K> | null = null,
): Answer<C.ProvisionForce, ForceJudgedCodes | C.CitationRefused | K> {
  return acted(state, ctx, taking, () => forceJudged(state, ctx, given, taking));
}

function forceJudged<K extends string>(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
  taking: C.NormTaking<K> | null,
): Ready<C.ProvisionForce, ForceJudgedCodes | K, OffendingItems> {
  const args = parseRecordForce(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const path = parsePortionPath(args.value.path);
  const cites = passage(args.value.cites);
  if (!path.ok || cites === null) return refuse("arguments_malformed");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  if (!state.sees(ctx, cites.document)) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, [cites], normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  const held = textStanding(state, row);
  if (held === null) return refuse("text_not_held");
  const norm = text(row.id);
  const provision = portionRow(state, norm, path.path);
  if (!portionSeen(state, ctx, row, provision)) return refuse("portion_unknown");
  const own = provision === null ? null : portionPassage(provision);
  if (!within(cites, held)) return refuse("portion_not_in_text", { facts: [toldPart("within", "whole_text")] });
  if (own === null || !within(cites, [own]))
    return refuse("portion_not_in_text", { facts: [toldPart("within", "portion_passage")] });
  const force = args.value.force;
  if (!(FORCES as readonly string[]).includes(force)) return refuse("force_unknown");
  const layer = state.kinds.get(kindOf(row))?.layer;
  const judged = judgedDetail(
    layer,
    layer?.registration.detail.force,
    ctx,
    { kind: kindOf(row), force: force as C.Force, provision: own, detail: args.value.detail },
    args.value.detail,
  );
  if (!judged.ok) return judged;
  const detail = eventsKnown(state, ctx, answered(judged.value, "force"));
  // A passage the force's detail names is the norm's own: seen by the caller, and covered by its restriction.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const named = namedPassages(detail.names);
  if (!named.every((one) => state.sees(ctx, one.document))) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, named, normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  return accept({
    cites: [cites, ...named],
    write: (undetermined) =>
      state.transact<C.ProvisionForce, C.ForceHeld | K>(ctx, (tx) => {
        const standing = state.rowsIn(
          tx,
          sql`SELECT f.* FROM ${FORCE} f WHERE f.norm = ${norm} AND f.path = ${path.path} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = f.id)`,
        );
        if (standing.some((one) => isKept(state, [json(one.cites)], one))) return refuse("force_held");
        const at = state.readAt(
          [cites, ...named].map(({ document }) => document),
          ctx,
          namedEvents(detail.names),
        );
        const id = newFact(state, tx, "force", [norm], at);
        appendRow(tx, FORCE, {
          id,
          norm,
          path: path.path,
          force,
          cites: canonical(cites),
          detail: canonical(detail.detail),
          proposal: taking?.proposal ?? null,
          by: ctx.caller,
          at,
          reason,
        });
        holdNames(tx, id, detail.names);
        holdUndetermined(tx, id, undetermined);
        return marked(tx, taking, id, {
          id,
          path: path.path,
          force: force as C.Force,
          cites,
          detail: detail.detail,
          proposal: taking?.proposal ?? null,
          by: ctx.caller,
          at,
          reason,
          placeUndetermined: undetermined,
          withdrawn: null,
        });
      }),
  });
}

// ---- known through a date ----

/** A known-through record as held, with its withdrawal. */
export function knownFrom(state: NormsState, ctx: CallContext, row: Row): C.KnownThrough {
  const id = text(row.id);
  return {
    id: id as C.FactId,
    norm: text(row.norm) as C.NormId,
    through: text(row.through),
    source: json(row.source),
    as: text(row.as_kind) as C.KnownThrough["as"],
    by: text(row.by) as C.KnownThrough["by"],
    at: text(row.at) as C.KnownThrough["at"],
    reason: text(row.reason),
    placeUndetermined: undeterminedOf(state, ctx, id, madeAt(row)),
    withdrawn: withdrawalOf(state, id),
  };
}

type KnownThroughJudgedCodes =
  | C.ArgumentsMalformed
  | C.TextMalformed
  | C.DateMalformed
  | C.NotAMember
  | C.NormUnknown
  | C.PassageUnknown
  | C.TextNotHeld
  | C.ThroughPastRetrieval
  | C.RestrictionRefused;

/** Records that a version whose text is held is known in force through a date, from a passage of a source checked that
 *  day: as retrieved, never past the source capture's latest retrieval day, where it has a receipt; as stated where it
 *  has none. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
export async function recordKnownThroughRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.KnownThrough, KnownThroughJudgedCodes | C.CitationRefused> {
  return acted(state, ctx, null, () => knownThroughJudged(state, ctx, given));
}

function knownThroughJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Ready<C.KnownThrough, KnownThroughJudgedCodes, OffendingItems> {
  const args = parseRecordKnownThrough(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const source = passage(args.value.source);
  if (source === null) return refuse("arguments_malformed");
  const through = args.value.through;
  if (!calendarDate(through)) return refuse("date_malformed");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  if (!state.sees(ctx, source.document)) return refuse("passage_unknown");
  if (!restrictionCovers(state, ctx, [source], normRestriction(state, ctx, args.value.norm)))
    return refuse("restriction_refused");
  if (heldText(row) === null) return refuse("text_not_held");
  const retrieved = lastRetrievalDay(state, ctx, source.document);
  if (retrieved !== null && through > retrieved) return refuse("through_past_retrieval");
  const norm = text(row.id);
  return accept({
    cites: [source],
    write: (undetermined) =>
      state.transact(ctx, (tx) => {
        const at = state.readAt([source.document], ctx, []);
        const id = newFact(state, tx, "known_through", [norm], at);
        const as = retrieved === null ? "stated" : "retrieved";
        appendRow(tx, KNOWN, { id, norm, through, source: canonical(source), as_kind: as, by: ctx.caller, at, reason });
        holdUndetermined(tx, id, undetermined);
        const made = { id, norm: norm as C.NormId, through, source, as, by: ctx.caller, at, reason } as const;
        return accept({ ...made, placeUndetermined: undetermined, withdrawn: null });
      }),
  });
}

// ---- a target's limit, read by a member ----

/** A reading of a target's limit as held, with its withdrawal. */
export const limitReadFrom = (state: NormsState, row: Row): C.LimitRead => ({
  id: text(row.id) as C.FactId,
  norm: text(row.norm) as C.NormId,
  by: text(row.by) as C.LimitRead["by"],
  at: text(row.at) as C.LimitRead["at"],
  reason: text(row.reason),
  withdrawn: withdrawalOf(state, text(row.id)),
});

/** Whether a reading of the limit of the norm's target stands. */
const isLimitRead = (state: NormsState, norm: string): boolean =>
  state.rows(
    sql`SELECT r.id FROM ${LIMIT_READ} r WHERE r.norm = ${norm} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = r.id)`,
  ).length > 0;

type LimitJudgedCodes = C.ArgumentsMalformed | C.TextMalformed | C.NotAMember | C.NormUnknown | C.LimitNotOpen;

/** Records that a member read the limit of a norm's target at the passage cited for it, where it can't be told whether
 *  the words there have it. What those were found to have stays as it was. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export async function confirmLimitRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.LimitRead, LimitJudgedCodes | C.CitationRefused> {
  return acted(state, ctx, null, () => limitJudged(state, ctx, given));
}

function limitJudged(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Ready<C.LimitRead, LimitJudgedCodes, OffendingItems> {
  const args = parseConfirmLimit(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  const norm = text(row.id);
  const target = targetHeld(namesOf(state, norm));
  const cites = target === undefined ? null : limitCited(json(row.detail), target);
  // Nothing is waited for between this, asked again after each wait (`acted`), and the write: one reading stands at most.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (cites === null || limitFound(state, ctx, row) !== null || isLimitRead(state, norm))
    return refuse("limit_not_open");
  return accept({
    cites: [cites],
    write: () =>
      state.transact(ctx, (tx) => {
        const at = state.readAt([cites.document], ctx, []);
        const id = newFact(state, tx, "limit_read", [norm], at);
        appendRow(tx, LIMIT_READ, { id, norm, cites: canonical(cites), by: ctx.caller, at, reason });
        return accept({ id, norm: norm as C.NormId, by: ctx.caller, at, reason, withdrawn: null });
      }),
  });
}

// ---- withdrawal, and a fact's sight ----

/** What a fact beside a norm is. */
export type FactKind = "portion" | "force" | "relation" | "override" | "known_through" | "limit_read";

/** The table that holds each kind of fact. */
export const TABLE_OF: Readonly<Record<FactKind, Parameters<typeof append>[1]>> = {
  portion: PORTION,
  force: FORCE,
  relation: RELATION,
  override: OVERRIDE,
  known_through: KNOWN,
  limit_read: LIMIT_READ,
};

/** The norms a fact names, the one it is about first, and the passages and the events. */
type Named = {
  readonly norms: readonly [string, ...string[]];
  readonly passages: readonly CitedPassage[];
  readonly events: readonly string[];
};

/** The event that a bound of a fact names, or none. */
const eventIn = (value: unknown): readonly string[] => {
  const read = value === null ? null : json<{ event?: string }>(value);
  return typeof read?.event === "string" ? [read.event] : [];
};

/** The norms, the passages and the events a fact's row names. */
export function namedBy(kind: FactKind, row: Row): Named {
  const p = (value: unknown) => json<CitedPassage>(value);
  switch (kind) {
    case "portion":
      return { norms: [text(row.norm)], passages: portionPassages(row), events: [] };
    case "force":
      return { norms: [text(row.norm)], passages: [p(row.cites)], events: [] };
    case "relation":
      return {
        norms: [text(row.from_norm), text(row.to_norm)],
        passages: [p(row.cites)],
        events: eventIn(row.effective),
      };
    case "override":
      return {
        norms: [text(row.by_norm), text(row.target_norm)],
        passages: [p(row.cites)],
        events: eventIn(row.until),
      };
    case "known_through":
      return { norms: [text(row.norm)], passages: [p(row.source)], events: [] };
    case "limit_read":
      return { norms: [text(row.norm)], passages: [p(row.cites)], events: [] };
  }
}

/** Every standing fact's norm, with what its row names, by all of which it is seen, and what its detail names, each
 *  part of which is withheld alone; none that was read in a file that gave way, and no such passage of a detail.
 *  Internal: it applies no sight. */
export function* standingFacts(
  state: NormsState,
): Iterable<{ readonly norm: string; readonly row: Named; readonly detail: Omit<Named, "norms"> }> {
  for (const [kind, table] of Object.entries(TABLE_OF) as [FactKind, typeof FACT][])
    for (const row of state.rows(
      sql`SELECT f.norm AS about, r.* FROM ${table} r JOIN ${FACT} f ON f.id = r.id WHERE r.id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    )) {
      const inDetail = namesOf(state, text(row.id));
      const named = namedBy(kind, row);
      const went = (one: CitedPassage) => state.wentBefore(one.document as Id<string>, madeAt(row));
      if (named.passages.some(went)) continue;
      yield {
        norm: text(row.about),
        row: named,
        detail: { passages: namedPassages(inDetail).filter((one) => !went(one)), events: namedEvents(inDetail) },
      };
    }
}

/** The fact's row and kind, where the core holds it and the call may see every norm it names, each of its passages,
 *  a restriction of its document included, and every event it names; a portion or a force, only where the norm's
 *  text is one the call is told of (`textKnown`), and so a known-through record whose source lies in that text, and a
 *  reading of a limit, which takes all that the target rests on too, since its reason may speak of that; a force
 *  withdrawn with its portion, only where that is seen too, as by `forceSeen`; `null` otherwise. `sees` tells how a
 *  passage and an event are seen: as they stand, or as once (`seenOnce`), when what was read in a file that gave way
 *  could be. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function factSeen(
  state: NormsState,
  ctx: CallContext,
  id: string,
  sees: Sees = {
    passage: (one, at) => state.seesPassage(ctx, one, at),
    event: (one, at) => state.tellsBy(ctx, one, at),
  },
): { readonly kind: FactKind; readonly row: Row } | null {
  const index = factIndex(state, id);
  if (index === null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${TABLE_OF[index.kind]} WHERE id = ${id}`);
  if (row === undefined) return null;
  const named = namedBy(index.kind, row);
  if (!named.norms.every((norm) => state.normRow(ctx, norm) !== null)) return null;
  if (!named.passages.every((one) => sees.passage(one, madeAt(row)))) return null;
  if (index.kind === "force") {
    const isSeen = (portion: Row) => portionPassages(portion).every((one) => sees.passage(one, madeAt(portion)));
    if (!withdrawnWith(state, row).every(isSeen)) return null;
  }
  if (!named.events.every((one) => sees.event(one, madeAt(row)))) return null;
  if (index.kind === "portion" || index.kind === "force" || index.kind === "known_through") {
    const norm = state.normRow(ctx, row.norm);
    if (norm === null) return null;
    const isOfText = index.kind !== "known_through" || inText(state, norm, row);
    if (isOfText && !textKnown(state, ctx, norm)) return null;
  }
  if (index.kind === "limit_read") {
    const norm = state.normRow(ctx, row.norm);
    const target = targetHeld(namesOf(state, text(row.norm)));
    if (norm === null || target === undefined || !textKnown(state, ctx, norm)) return null;
    if (!target.rests.every((one) => sees.passage(one, madeAt(norm)))) return null;
    if (!(target.events ?? []).every((one) => sees.event(one, madeAt(norm)))) return null;
  }
  return { kind: index.kind, row };
}

/** The force confirmed of a portion, while it stands: it was read from the portion's own words. */
const forceOfPortion = (state: NormsState, tx: Transaction, portion: Row): readonly Row[] =>
  state
    .rowsIn(
      tx,
      sql`SELECT f.* FROM ${FORCE} f WHERE f.norm = ${text(portion.norm)} AND f.path = ${text(portion.path)} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = f.id)`,
    )
    .filter((row) => isKept(state, [json(row.cites)], row));

/** Withdraws a standing fact with a reason, kept with who withdrew it and when; and with a portion, its force, which
 *  is told by itself. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
// canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
export async function withdrawFactRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fact: C.FactId; readonly withdrawn: C.Withdrawal },
  C.ArgumentsMalformed | C.TextMalformed | C.NotAMember | C.FactUnknown | C.FactWithdrawn
> {
  const args = parseWithdrawFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason, REASON_MAX);
  const fact = args.value.fact;
  const seen = factSeen(state, ctx, fact);
  if (seen === null) return refuse("fact_unknown");
  const { kind, row } = seen;
  return state.transact(ctx, (tx) => {
    if (state.rowsIn(tx, sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact = ${fact}`).length > 0)
      return refuse("fact_withdrawn");
    const withdrawn = { by: ctx.caller, at: state.now(), reason };
    const withdraw = (is: FactKind, of: Row): void => {
      const id = text(of.id);
      appendRow(tx, WITHDRAWAL, { fact: id, ...withdrawn });
      tell(tx, withdrawn.at, { fact: id, is, norms: namedBy(is, of).norms, did: "withdrawn" });
    };
    withdraw(kind, row);
    if (kind === "portion") for (const force of forceOfPortion(state, tx, row)) withdraw("force", force);
    return accept({ fact: fact as C.FactId, withdrawn });
  });
}

// A norm as every read answers it, built from its row under the call's sight: a supersession link, an inquiry or a
// proposal the call may not see is withheld as absent; a passage in a document it may not see, and an event it may not
// see, are left out, and what rests on them read as if not held; a text kept inside the team is answered to no caller
// that is not a member; and a restricted norm says "Not public" with whose it is to release. The facts beside a norm
// are found here by their ids.
import type { InstrumentKey, InstrumentKeyUndetermined, PortionPath } from "@civicsmith/found-passages";
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { undeterminedOf } from "./cited.ts";
import type { FactKind } from "./facts.ts";
import { normDetailSeen } from "./named.ts";
import { boundRemoved, normRemoved } from "./removed.ts";
import { seenOnce } from "./seen-once.ts";
import { json, text, textOrNull, within } from "./shapes.ts";
import { type Asker, isMember, madeAt, NO_SIGHT, type NormsState } from "./state.ts";
import { FACT, NORM, PORTION, WITHDRAWAL } from "./tables.ts";

/** Whether the caller may read a text the norm's kind keeps inside the team: only a member may, in their own session or
 *  while away. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function textReadable(state: NormsState, ctx: CallContext, kind: string, detail: unknown): boolean {
  const kept = state.kinds.get(kind as C.NormKind)?.registration.textKeptInTeam ?? null;
  return kept === null || isMember(ctx) || ctx.away || !kept(detail as never);
}

/** Whether the norm holds a text that its kind keeps inside the team, by its own detail; `null` where nobody knows. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function textKept(state: NormsState, row: Row): boolean | null {
  const kept = state.kinds.get(kindOf(row))?.registration.textKeptInTeam ?? null;
  return text(row.held_state) === "text" && kept !== null && kept(json(row.detail));
}

/** Whether it is known to. */
export const holdsKept = (state: NormsState, row: Row): boolean => textKept(state, row) === true;

/** Whether the call is told what is held about a norm's text beside it, its portions, forces and known-through records:
 *  who may read the text, and the scheduler, whose asker keeps from its own caller what that one may not see. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const textKnown = (state: NormsState, ctx: CallContext, norm: Row): boolean =>
  ctx.class === "scheduler" || textReadable(state, ctx, text(norm.kind), json(norm.detail));

/** A period as it was declared and is held, which tells of nothing that went. */
export type PeriodHeld = C.DeclarationGiven["period"];
export type BoundHeld = PeriodHeld["start"];

/** A period's bound as the call may read it, of a norm declared at that instant: one resting on a passage or an event it
 *  may not see reads not stated, and at an event that was lost to it (`isLost`) not stated for that. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function boundSeen(state: NormsState, ctx: Asker, bound: BoundHeld, at: Instant): BoundHeld {
  if (!bound.stated) return bound;
  const seen = "event" in bound ? state.seesEvent(ctx, bound.event, at) : state.seesPassage(ctx, bound.cites, at);
  if (seen) return bound;
  const isLost = "event" in bound && state.isLost(ctx, bound.event, at);
  return isLost ? { stated: false, removed: [], withdrawn: true } : { stated: false };
}
/** A bound, and what a norm was enacted by, with the id by which the call knows an event that either is: as it is answered,
 *  and as it is written. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const boundKnown = <B extends BoundHeld>(state: NormsState, ctx: CallContext, bound: B): B =>
  bound.stated && "event" in bound ? { ...bound, event: state.knownAs(ctx, bound.event) } : bound;
export const basisKnown = (state: NormsState, ctx: CallContext, basis: C.VersionBasis | null): C.VersionBasis | null =>
  basis === null || "captures" in basis || !("event" in basis.enactment)
    ? basis
    : { enactment: { event: state.knownAs(ctx, basis.enactment.event) } };

/** A norm's period as the call may read it, each bound by `boundSeen`; one not stated says what the call is told went from
 *  it. */
// canon:tnxf4b — The removal of cited material is never silent
export function periodSeen(state: NormsState, ctx: CallContext, norm: Row): C.Period {
  const period = json<PeriodHeld>(norm.period);
  const read = (name: keyof C.Period): C.PeriodBound => {
    const bound = boundSeen(state, ctx, period[name], madeAt(norm));
    return bound.stated
      ? boundKnown(state, ctx, bound)
      : "withdrawn" in bound
        ? bound
        : { stated: false, removed: boundRemoved(state, ctx, norm, name) };
  };
  return { start: read("start"), end: read("end") };
}

/** A norm's copy as the call may read it: what it says of itself in passages the call may not see left out, and a
 *  current-through date whose passage it may not see read as none. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function copySeen(state: NormsState, ctx: CallContext, norm: Row): C.Copy {
  const copy = json<C.Copy>(norm.copy);
  const through = copy.currentThrough;
  const sees = (one: CitedPassage) => state.seesPassage(ctx, one, madeAt(norm));
  return {
    declared: copy.declared,
    saysOfItself: copy.saysOfItself.filter(sees),
    currentThrough: through !== null && sees(through.cites) ? through : null,
  };
}

/** A norm's basis as the call may read it: `null` where it rests on a passage or an event the call may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function basisSeen(state: NormsState, ctx: CallContext, norm: Row): C.VersionBasis | null {
  const basis = norm.basis === null ? null : json<C.VersionBasis>(norm.basis);
  const sees = (one: CitedPassage) => state.seesPassage(ctx, one, madeAt(norm));
  if (basis === null) return null;
  if ("captures" in basis) return basis.captures.every(sees) ? basis : null;
  const on = basis.enactment;
  return ("event" in on ? state.seesEvent(ctx, on.event, madeAt(norm)) : sees(on)) ? basis : null;
}

/** The proposal that a norm, a force or a relation takes up, where the package beside norms says that the call may see
 *  it. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function proposalSeen(state: NormsState, ctx: CallContext, row: Row): C.ProposalId | null {
  const id = textOrNull(row.proposal) as C.ProposalId | null;
  return id !== null && state.beside?.proposalSeen(ctx, id) === true ? id : null;
}

/** The norm's held state as the call may read it: text passages it may not see left out, all of them
 *  where the text is kept inside the team and the caller is no member; places searched so too, and an answer so
 *  withheld. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function heldSeen(state: NormsState, ctx: CallContext, row: Row): C.Held {
  const held = json<C.Held>(row.held);
  const sees = (one: CitedPassage) => state.seesPassage(ctx, one, madeAt(row));
  if (held.state === "text") {
    const readable = textReadable(state, ctx, text(row.kind), json(row.detail));
    return { state: "text", text: readable ? held.text.filter(sees) : [] };
  }
  if (held.state === "not_found") {
    const { places, request, answer } = held.search;
    return {
      state: "not_found",
      search: {
        places: places.filter((place) => typeof place === "string" || sees(place)),
        request,
        answer: answer !== null && sees(answer) ? answer : null,
      },
    };
  }
  return { state: "cited", citedBy: held.citedBy !== null && sees(held.citedBy) ? held.citedBy : null };
}

/** The id of the norm that supersedes this one, where the call may see it. */
export function successorOf(state: NormsState, ctx: Asker, id: string): C.NormId | null {
  const [row] = state.rows(sql`SELECT id FROM ${NORM} WHERE supersedes = ${id}`);
  return row !== undefined && state.normRow(ctx, row.id) !== null ? (text(row.id) as C.NormId) : null;
}

/** "Not public" with the projects whose owners may release it, while the norm is restricted and not released. */
// canon:dcpr8s — Members' words for such a policy are "Not public", with whose it is to release, never "confidential"
function notPublicOf(state: NormsState, ctx: CallContext, row: Row): C.NotPublic {
  if (Number(row.restricted) !== 1) return null;
  const view = readBundle(state.record, ctx, text(row.id) as Id<string>);
  if (!view.ok || view.value.restrictedTo === null) return null;
  return { releaseBy: view.value.restrictedTo };
}

/** The text passages as read now, each with its document's standing; whether a newer capture is held, and holds it, is
 *  left unread here and filled by `withNewer` where the passage reader can be asked. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
function standings(state: NormsState, ctx: CallContext, held: C.Held): C.PassageStanding[] {
  if (held.state !== "text") return [];
  return held.text.map((one) => {
    const view = readBundle(state.record, ctx, one.document as Id<string>);
    const standing = view.ok ? String(view.value.state) : "unknown";
    return { passage: one, standing, newerCapture: "unread", newerCaptureHolds: null };
  });
}

/** The norm's detail as the call may read it, its named parts withheld by `normDetailSeen`, and whether the limit of its
 *  target was found. */
const detailTold = (state: NormsState, ctx: CallContext, row: Row) =>
  normDetailSeen(
    state,
    ctx,
    text(row.id),
    madeAt(row),
    json(row.detail),
    textStanding(state, row),
    textReadable(state, ctx, text(row.kind), json(row.detail)),
  );

/** Whether the limit of the norm's target was found in the passage cited for it, as the call is told: `undefined` where
 *  there is no target, the call isn't told it, or that was never asked. */
export const limitFound = (state: NormsState, ctx: CallContext, row: Row): boolean | null | undefined =>
  detailTold(state, ctx, row).targetInText;

/** The detail alone: what every validator is shown of it. */
export const normDetail = (state: NormsState, ctx: CallContext, row: Row): JsonValue =>
  detailTold(state, ctx, row).detail;

/** The passages a norm was declared on whose place could not be told, as the call may read them: none of the held text
 *  where that is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function undeterminedSeen(state: NormsState, ctx: CallContext, row: Row): C.PlaceUndetermined {
  const seen = undeterminedOf(state, ctx, text(row.id), madeAt(row));
  const held = textStanding(state, row);
  if (seen.length === 0 || held === null || textReadable(state, ctx, text(row.kind), json(row.detail))) return seen;
  return seen.filter((one) => !within(one, held));
}

/** The norm built from its row, under the call's sight; the row must be one the call may see. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
export function normFrom(state: NormsState, ctx: CallContext, row: Row): C.Norm {
  const id = text(row.id) as C.NormId;
  const held = heldSeen(state, ctx, row);
  const older = textOrNull(row.supersedes);
  const supersedes = older !== null && state.normRow(ctx, older) !== null ? (older as C.NormId) : null;
  const inquiry = textOrNull(row.inquiry);
  const instrument = textOrNull(row.instrument);
  return {
    id,
    kind: text(row.kind) as C.NormKind,
    citation: text(row.citation),
    issuer: json(row.issuer),
    source: json(row.source),
    held,
    instrument:
      instrument !== null
        ? { key: instrument as InstrumentKey }
        : { undetermined: text(row.undetermined) as InstrumentKeyUndetermined },
    copy: copySeen(state, ctx, row),
    period: periodSeen(state, ctx, row),
    basis: basisKnown(state, ctx, basisSeen(state, ctx, row)),
    supersedes,
    corrects: supersedes === null || row.corrects === null ? null : Number(row.corrects) === 1,
    supersededBy: successorOf(state, ctx, id),
    declaredBy: text(row.declared_by) as C.Norm["declaredBy"],
    at: text(row.declared_at) as C.Norm["at"],
    reason: text(row.reason),
    proposal: proposalSeen(state, ctx, row),
    inquiry:
      inquiry !== null && heldAndVisible(state.record, ctx, inquiry as Id<string>).ok ? (inquiry as Id<string>) : null,
    notPublic: notPublicOf(state, ctx, row),
    ...detailTold(state, ctx, row),
    passages: standings(state, ctx, held),
    placeUndetermined: undeterminedSeen(state, ctx, row),
    removed: normRemoved(state, ctx, row),
  };
}

/** The norm with, for each passage, whether a later document of its document's address is held, and whether the newest
 *  holds the passage, judged by the record's passage reader. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
export async function withNewer(state: NormsState, ctx: CallContext, row: Row, norm: C.Norm): Promise<C.Norm> {
  if (norm.held.state !== "text") return norm;
  const all = json<C.Held>(row.held);
  const versions = json<readonly (string | null)[]>(row.text_versions);
  const passages: C.PassageStanding[] = [];
  for (const one of norm.passages) {
    const at = all.state === "text" ? all.text.findIndex((p) => p === one.passage || sameJson(p, one.passage)) : -1;
    const cited = (at >= 0 ? (versions[at] ?? null) : null) as VersionKey | null;
    const read = await readPassage(
      state.record,
      ctx,
      { document: one.passage.document as Id<string>, extent: one.passage.extent as never },
      cited,
    );
    // A version withdrawn from use since it was cited is refused, and the refusal still names the newest later capture.
    const { newer = null, historyRead = false } = read.ok ? read.value : read;
    const newerCapture = newer !== null ? "held" : historyRead ? "none" : "unread";
    passages.push({ ...one, newerCapture, newerCaptureHolds: newer?.holds ?? null });
  }
  return { ...norm, passages };
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The norm's text passages as held, whatever the call's sight, those read in a file that gave way among them. */
export function heldText(row: Row): readonly CitedPassage[] | null {
  const held = json<C.Held>(row.held);
  return held.state === "text" ? held.text : null;
}

/** Those of them read in the file that their document has now: what a portion, a force or a relation is judged within. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const textStanding = (state: NormsState, row: Row): readonly CitedPassage[] | null =>
  heldText(row)?.filter((one) => state.stands(one, madeAt(row))) ?? null;

/** The kind the norm's row names. */
export const kindOf = (row: Row): C.NormKind => text(row.kind) as C.NormKind;

/** Whether every passage that a row made at that instant keeps is one that anybody may still see: its document is held,
 *  and it was read in the file that document has now. What doesn't stand so takes no other's place. */
export const isKept = (state: NormsState, passages: readonly CitedPassage[], row: Row): boolean =>
  passages.every((one) => state.seesPassage(NO_SIGHT, one, madeAt(row)));

/** The portion of the norm at a path: the one that stands, of which there is one at most, or `null`. */
export function portionRow(state: NormsState, norm: string, path: string, tx: Transaction | null = null): Row | null {
  const rows = state.rowsIn(
    tx,
    sql`SELECT p.* FROM ${PORTION} p WHERE p.norm = ${norm} AND p.path = ${path} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = p.id)`,
  );
  return rows.find((row) => isKept(state, portionPassages(row), row)) ?? null;
}

/** The portions of the norm at a path that were withdrawn, those whose passages went since among them. */
export const portionsWithdrawn = (
  state: NormsState,
  norm: string,
  path: string,
  tx: Transaction | null = null,
): readonly Row[] =>
  state.rowsIn(
    tx,
    sql`SELECT p.* FROM ${PORTION} p JOIN ${WITHDRAWAL} w ON w.fact = p.id WHERE p.norm = ${norm} AND p.path = ${path}`,
  );

/** The portion that was withdrawn at a path, where nothing was held there since; else `null`. That its passages went doesn't
 *  bring back what was withdrawn, so whoever could see them as they went is told still; and whoever may not, nothing. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function withdrawnRow(state: NormsState, ctx: CallContext, norm: Row, path: string): Row | null {
  const id = text(norm.id);
  const all = portionsWithdrawn(state, id, path);
  if (all.length === 0 || !textKnown(state, ctx, norm) || portionRow(state, id, path) !== null) return null;
  const sees = seenOnce(state, ctx);
  const others = state
    .rows(
      sql`SELECT p.* FROM ${PORTION} p WHERE p.norm = ${id} AND p.path = ${path} AND NOT EXISTS (SELECT 1 FROM ${WITHDRAWAL} w WHERE w.fact = p.id)`,
    )
    .map(madeAt);
  const isLast = (row: Row): boolean => {
    const at = withdrawalOf(state, text(row.id))?.at;
    return at !== undefined && others.every((one) => one < at);
  };
  const isSeen = (row: Row) => portionPassages(row).every((one) => sees.passage(one, madeAt(row)));
  return all.find((row) => isLast(row) && isSeen(row)) ?? null;
}
/** The path asked about where the portion there was withdrawn, as `withdrawnRow` has it; else `null`. */
export const withdrawnAt = (
  state: NormsState,
  ctx: CallContext,
  norm: Row,
  path: PortionPath | null,
): PortionPath | null => (path !== null && withdrawnRow(state, ctx, norm, path) !== null ? path : null);

/** A portion as held, with its withdrawal, where it was withdrawn. */
export function portionFrom(state: NormsState, ctx: CallContext, row: Row): C.HeldPortion {
  const withdrawn = withdrawalOf(state, text(row.id));
  return {
    id: text(row.id) as C.FactId,
    path: text(row.path) as C.HeldPortion["path"],
    passage: json(row.passage),
    requires: json(row.requires),
    placeUndetermined: undeterminedOf(state, ctx, text(row.id), madeAt(row)),
    by: textOrNull(row.by) as C.HeldPortion["by"],
    at: textOrNull(row.at) as C.HeldPortion["at"],
    ...(withdrawn !== null && { withdrawn }),
  };
}

/** The passage a portion points at. */
export const portionPassage = (row: Row): CitedPassage => json(row.passage);

/** Every passage a portion names: the one it points at, and each it requires. */
export const portionPassages = (row: Row): readonly CitedPassage[] => [
  portionPassage(row),
  ...json<CitedPassage[]>(row.requires),
];

/** Whether the call may see a portion of the norm: the norm's text is one it is told of, and every passage the portion
 *  names is one it may see. `false` for no portion. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function portionSeen(state: NormsState, ctx: CallContext, norm: Row, portion: Row | null): boolean {
  if (portion === null || !textKnown(state, ctx, norm)) return false;
  return portionPassages(portion).every((one) => state.seesPassage(ctx, one, madeAt(portion)));
}

/** The portion with which a force was withdrawn, by one act and one reason; none for a force that stands, or was withdrawn by
 *  itself. */
export const withdrawnWith = (state: NormsState, force: Row): readonly Row[] =>
  state.rows(
    sql`SELECT p.* FROM ${PORTION} p JOIN ${WITHDRAWAL} w ON w.fact = p.id JOIN ${WITHDRAWAL} f ON f.by = w.by AND f.at = w.at AND f.reason = w.reason WHERE f.fact = ${text(force.id)} AND p.norm = ${text(force.norm)} AND p.path = ${text(force.path)}`,
  );

/** Whether the call may see a force on a provision of the norm: the norm's text is one it is told of, and the passage
 *  the force cites one it may see; and of one withdrawn with its portion that portion too, of all of which the reason may
 *  speak. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function forceSeen(state: NormsState, ctx: CallContext, norm: Row, force: Row): boolean {
  return (
    textKnown(state, ctx, norm) &&
    state.seesPassage(ctx, json(force.cites), madeAt(force)) &&
    withdrawnWith(state, force).every((portion) => portionSeen(state, ctx, norm, portion))
  );
}

/** Whether the call may see a known-through record of the norm: its source is a passage the call may see, and lies not
 *  in the norm's own text where that is kept from the caller. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function knownSeen(state: NormsState, ctx: CallContext, norm: Row, known: Row): boolean {
  if (!state.seesPassage(ctx, json(known.source), madeAt(known))) return false;
  return textKnown(state, ctx, norm) || !inText(state, norm, known);
}

/** Whether the source of a known-through record lies in the norm's own text. Where either was read in a file that its
 *  document has no more, or the document was expunged, their places tell nothing, and it lies in it where the document
 *  was part of it. */
export function inText(state: NormsState, norm: Row, known: Row): boolean {
  const source = json<CitedPassage>(known.source);
  const own = (heldText(norm) ?? []).filter(({ document }) => document === source.document);
  const isPlaced = state.stands(source, madeAt(known)) && own.every((one) => state.stands(one, madeAt(norm)));
  return isPlaced ? within(source, own) : own.length > 0;
}

/** The fact's index row: its kind and the norm it is about. */
export function factIndex(state: NormsState, id: string): { readonly kind: FactKind; readonly norm: string } | null {
  const [row] = state.rows(sql`SELECT kind, norm FROM ${FACT} WHERE id = ${id}`);
  return row === undefined ? null : { kind: text(row.kind) as FactKind, norm: text(row.norm) };
}

/** The fact's withdrawal, or `null` while it stands. */
export function withdrawalOf(state: NormsState, id: string): C.Withdrawal | null {
  const [row] = state.rows(sql`SELECT by, at, reason FROM ${WITHDRAWAL} WHERE fact = ${id}`);
  return row === undefined
    ? null
    : { by: text(row.by) as C.Withdrawal["by"], at: text(row.at) as C.Withdrawal["at"], reason: text(row.reason) };
}

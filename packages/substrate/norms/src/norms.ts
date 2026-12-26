// A norm as every read answers it, built from its row under the call's sight: a supersession link, an inquiry or a
// proposal the call may not see is withheld as absent; a passage in a document it may not see, and an event it may not
// see, are left out, and what rests on them read as if not held; a text kept inside the team is answered to no caller
// that is not a member; and a restricted norm says "Not public" with whose it is to release. The facts beside a norm
// are found here by their ids.
import type { InstrumentKey, InstrumentKeyUndetermined } from "@civicsmith/found-passages";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { undeterminedOf } from "./cited.ts";
import type { FactKind } from "./facts.ts";
import { normDetailSeen } from "./named.ts";
import { json, text, textOrNull, within } from "./shapes.ts";
import { type Asker, isMember, type NormsState } from "./state.ts";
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

/** A period's bound as the call may read it: one resting on a passage or an event it may not see reads not stated. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function boundSeen(state: NormsState, ctx: Asker, bound: C.PeriodBound): C.PeriodBound {
  if (!bound.stated) return bound;
  const seen = "event" in bound ? state.seesEvent(ctx, bound.event) : state.sees(ctx, bound.cites.document);
  return seen ? bound : { stated: false };
}

/** A period as the call may read it, each bound by `boundSeen`. */
export const periodSeen = (state: NormsState, ctx: CallContext, period: C.Period): C.Period => ({
  start: boundSeen(state, ctx, period.start),
  end: boundSeen(state, ctx, period.end),
});

/** A copy as the call may read it: what it says of itself in documents the call may not see left out, and a
 *  current-through date whose passage it may not see read as none. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function copySeen(state: NormsState, ctx: CallContext, copy: C.Copy): C.Copy {
  const through = copy.currentThrough;
  return {
    declared: copy.declared,
    saysOfItself: copy.saysOfItself.filter((one) => state.sees(ctx, one.document)),
    currentThrough: through !== null && state.sees(ctx, through.cites.document) ? through : null,
  };
}

/** A version's basis as the call may read it: `null` where it rests on a passage or an event the call may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function basisSeen(state: NormsState, ctx: CallContext, basis: C.VersionBasis | null): C.VersionBasis | null {
  if (basis === null) return null;
  if ("captures" in basis) return basis.captures.every((one) => state.sees(ctx, one.document)) ? basis : null;
  const on = basis.enactment;
  return ("event" in on ? state.seesEvent(ctx, on.event) : state.sees(ctx, on.document)) ? basis : null;
}

/** The proposal that a norm, a force or a relation takes up, where the package beside norms says that the call may see
 *  it. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function proposalSeen(state: NormsState, ctx: CallContext, row: Row): C.ProposalId | null {
  const id = textOrNull(row.proposal) as C.ProposalId | null;
  return id !== null && state.beside?.proposalSeen(ctx, id) === true ? id : null;
}

/** The norm's held state as the call may read it: text passages in documents it may not see left out, all of them
 *  where the text is kept inside the team and the caller is no member; places searched so too, and an answer so
 *  withheld. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function heldSeen(state: NormsState, ctx: CallContext, row: Row): C.Held {
  const held = json<C.Held>(row.held);
  const sees = (one: CitedPassage) => state.sees(ctx, one.document);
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

/** The norm's detail as the call may read it, its named parts withheld by `normDetailSeen`: what every read answers
 *  and every validator is shown of it. */
export const normDetail = (state: NormsState, ctx: CallContext, row: Row): JsonValue =>
  normDetailSeen(
    state,
    ctx,
    text(row.id),
    json(row.detail),
    heldText(row),
    textReadable(state, ctx, text(row.kind), json(row.detail)),
  );

/** The passages a norm was declared on whose place could not be told, as the call may read them: none of the held text
 *  where that is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function undeterminedSeen(state: NormsState, ctx: CallContext, row: Row): C.PlaceUndetermined {
  const seen = undeterminedOf(state, ctx, text(row.id));
  const held = heldText(row);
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
    copy: copySeen(state, ctx, json(row.copy)),
    period: periodSeen(state, ctx, json(row.period)),
    basis: basisSeen(state, ctx, row.basis === null ? null : json(row.basis)),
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
    detail: normDetail(state, ctx, row),
    passages: standings(state, ctx, held),
    placeUndetermined: undeterminedSeen(state, ctx, row),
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

/** The norm's text passages as held, whatever the call's sight: what a portion, a force or a relation is judged
 *  within. */
export function heldText(row: Row): readonly CitedPassage[] | null {
  const held = json<C.Held>(row.held);
  return held.state === "text" ? held.text : null;
}

/** The kind the norm's row names. */
export const kindOf = (row: Row): C.NormKind => text(row.kind) as C.NormKind;

/** A portion of the norm, by its path. */
export function portionRow(state: NormsState, norm: string, path: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${norm} AND path = ${path}`);
  return row ?? null;
}

/** A portion as held. */
export const portionFrom = (state: NormsState, ctx: CallContext, row: Row): C.HeldPortion => ({
  id: text(row.id) as C.FactId,
  path: text(row.path) as C.HeldPortion["path"],
  passage: json(row.passage),
  requires: json(row.requires),
  placeUndetermined: undeterminedOf(state, ctx, text(row.id)),
  by: textOrNull(row.by) as C.HeldPortion["by"],
  at: textOrNull(row.at) as C.HeldPortion["at"],
});

/** The passage a portion points at. */
export const portionPassage = (row: Row): CitedPassage => json(row.passage);

/** Every passage a portion names: the one it points at, and each it requires. */
export const portionPassages = (row: Row): readonly CitedPassage[] => [
  portionPassage(row),
  ...json<CitedPassage[]>(row.requires),
];

/** Whether the call may see a portion of the norm: the norm's text is one it is told of, and every passage the portion
 *  names lies in a document it may see. `false` for no portion. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function portionSeen(state: NormsState, ctx: CallContext, norm: Row, portion: Row | null): boolean {
  if (portion === null || !textKnown(state, ctx, norm)) return false;
  return portionPassages(portion).every((one) => state.sees(ctx, one.document));
}

/** Whether the call may see a force on a provision of the norm: the norm's text is one it is told of, and the passage
 *  the force cites lies in a document it may see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function forceSeen(state: NormsState, ctx: CallContext, norm: Row, force: Row): boolean {
  return textKnown(state, ctx, norm) && state.sees(ctx, json<CitedPassage>(force.cites).document);
}

/** Whether the call may see a known-through record of the norm: its source lies in a document the call may see, and not
 *  in the norm's own text where that is kept from the caller. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function knownSeen(state: NormsState, ctx: CallContext, norm: Row, known: Row): boolean {
  const source = json<CitedPassage>(known.source);
  if (!state.sees(ctx, source.document)) return false;
  return textKnown(state, ctx, norm) || !inText(norm, source);
}

/** Whether a passage lies in the norm's own text. One whose document was expunged has no place there any more, and lies
 *  in it where the document was part of it. */
export function inText(norm: Row, one: CitedPassage): boolean {
  const own = (heldText(norm) ?? []).filter(({ document }) => document === one.document);
  return (one as { readonly extent?: unknown }).extent === undefined ? own.length > 0 : within(one, own);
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

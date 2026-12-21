// A norm as every read answers it, built from its row under the call's sight: a supersession link or an inquiry the
// call may not see is withheld as absent, a text passage in a document it may not see is left out, a text kept inside
// the team is answered to no caller that is not a member, and a restricted norm says "Not public" with whose it is to
// release. The facts beside a norm are found here by their ids.
import type { InstrumentKey, InstrumentKeyUndetermined } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, readBundle, readPassage, type VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { FACT, NORM, PORTION, WITHDRAWAL } from "./tables.ts";

/** Whether the caller may read a text the norm's kind keeps inside the team: only a member may. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function textReadable(state: NormsState, ctx: CallContext, kind: string, detail: unknown): boolean {
  const kept = state.kinds.get(kind as C.NormKind)?.registration.textKeptInTeam ?? null;
  return kept === null || ctx.class === "interface" || !kept(detail as never);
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
  return held;
}

/** The id of the norm that supersedes this one, where the call may see it. */
function successorOf(state: NormsState, ctx: CallContext, id: string): C.NormId | null {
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

/** The text passages as read now, each with its document's standing; whether a newer capture holds it is left `null`
 *  here and filled by `withNewer` where the passage reader can be asked. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
function standings(state: NormsState, ctx: CallContext, held: C.Held): C.PassageStanding[] {
  if (held.state !== "text") return [];
  return held.text.map((one) => {
    const view = readBundle(state.record, ctx, one.document as Id<string>);
    return { passage: one, standing: view.ok ? String(view.value.state) : "unknown", newerCaptureHolds: null };
  });
}

/** The norm built from its row, under the call's sight; the row must be one the call may see. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
export function normFrom(state: NormsState, ctx: CallContext, row: Row): C.Norm {
  const id = text(row.id) as C.NormId;
  const held = heldSeen(state, ctx, row);
  const supersedes = textOrNull(row.supersedes);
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
    copy: json(row.copy),
    period: json(row.period),
    basis: row.basis === null ? null : json(row.basis),
    supersedes: supersedes !== null && state.normRow(ctx, supersedes) !== null ? (supersedes as C.NormId) : null,
    supersededBy: successorOf(state, ctx, id),
    declaredBy: text(row.declared_by) as C.Norm["declaredBy"],
    at: text(row.declared_at) as C.Norm["at"],
    reason: text(row.reason),
    proposal: textOrNull(row.proposal) as C.ProposalId | null,
    inquiry:
      inquiry !== null && heldAndVisible(state.record, ctx, inquiry as Id<string>).ok ? (inquiry as Id<string>) : null,
    notPublic: notPublicOf(state, ctx, row),
    detail: json(row.detail),
    passages: standings(state, ctx, held),
  };
}

/** The norm with, for each passage, whether the document's newest capture after the version the norm was declared
 *  from holds it, judged by the record's passage reader; `null` while none is newer or the reader cannot tell. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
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
    passages.push({ ...one, newerCaptureHolds: read.ok && read.value.newer !== null ? read.value.newer.holds : null });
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
export const portionFrom = (row: Row): C.HeldPortion => ({
  id: text(row.id) as C.FactId,
  path: text(row.path) as C.HeldPortion["path"],
  passage: json(row.passage),
  requires: json(row.requires),
});

/** The fact's index row: its kind and the norm it is about. */
export function factIndex(state: NormsState, id: string): { readonly kind: string; readonly norm: string } | null {
  const [row] = state.rows(sql`SELECT kind, norm FROM ${FACT} WHERE id = ${id}`);
  return row === undefined ? null : { kind: text(row.kind), norm: text(row.norm) };
}

/** The fact's withdrawal, or `null` while it stands. */
export function withdrawalOf(state: NormsState, id: string): C.Withdrawal | null {
  const [row] = state.rows(sql`SELECT by, at, reason FROM ${WITHDRAWAL} WHERE fact = ${id}`);
  return row === undefined
    ? null
    : { by: text(row.by) as C.Withdrawal["by"], at: text(row.at) as C.Withdrawal["at"], reason: text(row.reason) };
}

// A prepared case as members are shown it, and those an op lists.
import { heldDocuments } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import { type DraftWhole, draftFor } from "@civicsmith/slice-case-drafts";
import { observationsNamed } from "@civicsmith/slice-content";
import { questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { inBatches, isObservation } from "./carried.ts";
import { type Composition, compose } from "./compose.ts";
import { CASE_PREPARATION_PAGE_MAX } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { entered, isSession, reasonOf } from "./sight.ts";
import { type Prepared, preparedAt, preparedOf, settle, standsNow } from "./standing.ts";
import { getText, putWords, type Shelf } from "./state.ts";
import { PREPARATION } from "./tables.ts";
import { json, limitOf } from "./values.ts";

/** Whether the call may see everything a prepared case rests on. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function seesAll(shelf: Shelf, ctx: CallContext, { pins }: Prepared): boolean {
  const { inquiries, capturing, contents } = shelf.state.given;
  const ids = pins.documents.map(({ document }) => document);
  const papers = inBatches(
    ids.filter((id) => !isObservation(id)),
    (some) => heldDocuments(capturing, ctx, some),
  );
  const accounts = inBatches(ids.filter(isObservation), (some) => observationsNamed(contents, ctx, some));
  return (
    !papers.includes(null) &&
    !accounts.includes(null) &&
    [...pins.findings.map(({ finding }) => finding), ...pins.beneath].every((id) => questionOf(inquiries, ctx, id).ok)
  );
}

export function shownOf(shelf: Shelf, ctx: CallContext, one: Prepared): C.PreparedShown {
  const { given } = shelf.state;
  const now = draftFor(given.caseDrafts, ctx, shelf.project, one.draft);
  return {
    preparation: one.id,
    draft: one.draft as C.PreparedShown["draft"],
    as: one.at,
    by: one.by,
    at: one.when,
    sha256: one.sha256 as C.PreparedShown["sha256"],
    findings: one.pins.findings.filter(({ finding }) => questionOf(given.inquiries, ctx, finding).ok),
    unseen: !seesAll(shelf, ctx, one),
    opens: one.opens as C.PreparedShown["opens"],
    draftMoved: !now.ok || now.value.seen !== one.seen,
    state: seenState(shelf, ctx, one),
  };
}
/** Where it stands, naming of the findings that moved those the call may see. */
function seenState(shelf: Shelf, ctx: CallContext, one: Prepared): C.HeldState {
  const state = standsNow(shelf, one);
  return state.is === "void"
    ? { ...state, findings: state.findings.filter((id) => questionOf(shelf.state.given.inquiries, ctx, id).ok) }
    : state;
}

// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export const preparedCasesRun: RunOf<typeof C.preparedCases> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("project_unknown");
  const { shelf } = place;
  const list = ["prepared", shelf.project];
  const after = afterIn(list, args.after);
  if (!after.ok) return after;
  const limit = limitOf(args.limit, CASE_PREPARATION_PAGE_MAX);
  const rows = shelf.rows(
    sql`SELECT * FROM ${PREPARATION} WHERE project = ${shelf.project} AND n < ${after.value ?? Number.MAX_SAFE_INTEGER} ORDER BY n DESC LIMIT ${limit + 1}`,
  );
  const page = rows.slice(0, limit).map(preparedOf);
  const last = page.at(-1);
  return accept({
    items: page.map((one) => shownOf(shelf, ctx, one)),
    next: rows.length > limit && last !== undefined ? positionIn(list, last.n) : null,
  });
};

/** The document a prepared case's text is, as it was written. */
export const documentOf = (text: string): CaseDocument =>
  must(readCaseDocument(text), "the reading of a prepared case");

/** The case composed again over the words it was prepared from, as the record stands now; `null` once they are gone. */
// canon:cg6zej — Publication ceremony
export async function composedAgain(shelf: Shelf, ctx: CallContext, one: Prepared): Promise<Composition | null> {
  const words = getText(shelf, `${one.id}:words`);
  if (words === null) return null;
  return compose({
    shelf,
    ctx,
    draft: json<DraftWhole>(words),
    opens: one.opens as C.PreparedShown["opens"],
    publisher: one.by,
    preparedAt: one.when,
    named: one.at,
  });
}

export const readPreparedRun: RunOf<typeof C.readPrepared> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  const one = place === null ? null : preparedAt(place.shelf, args.preparation);
  if (place === null || one === null) return refuse("preparation_unknown");
  const { shelf, isOwner } = place;
  const shown = shownOf(shelf, ctx, one);
  const isThere = shown.state.is === "held" || shown.state.is === "undetermined";
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  const text = isThere && !shown.unseen ? getText(shelf, `${one.id}:text`) : null;
  const now = isOwner && text !== null ? await composedAgain(shelf, ctx, one) : null;
  return accept({
    ...shown,
    text,
    notices: now?.notices ?? null,
    documents: now === null ? null : [...now.materials.stated.values()].map((stated) => stated.shown),
  });
};

// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const endHoldRun: RunOf<typeof C.endHold> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  const one = place === null ? null : preparedAt(place.shelf, args.preparation);
  if (place === null || one === null) return refuse("preparation_unknown");
  const { shelf, isOwner } = place;
  if (!isOwner) return refuse("not_an_owner");
  const { is } = standsNow(shelf, one);
  if (is !== "held" && is !== "undetermined") return refuse("not_held");
  const reason = reasonOf(state, args.reason);
  if (reason === null) return refuse("text_malformed");
  shelf.write(ctx.caller, (tx) => {
    settle(tx, shelf, one, { is: "void", why: ["ended"], findings: [] });
    putWords(tx, shelf, `ended:${one.id}`, reason);
  });
  const ended = preparedAt(shelf, one.id);
  return accept(shownOf(shelf, ctx, ended ?? one));
};

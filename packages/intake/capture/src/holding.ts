// Whom a document is limited to and who holds it: told, limited, opened and handed on; and who is told that it holds
// bytes removed elsewhere.
import { namingOf } from "@civicsmith/intake-captured-files";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { releaseRestriction, restrictBundles, widenRestriction } from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { arrivalRows } from "./arrivals.ts";
import { CAPTURE_PAGE_MAX } from "./declare.ts";
import {
  documentRow,
  Hold,
  heldRow,
  holderOf,
  lastOf,
  limitOf,
  nextOf,
  notAway,
  placeRead,
  placeShown,
  putChanged,
  putDue,
  runIn,
  State,
  seesDocument,
} from "./state.ts";
import { DOCUMENT, HOLDING } from "./tables.ts";
import { accept, must, pageOf, refuse, textOrNull } from "./values.ts";

// ---- told ----

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
function holding(state: State, document: string): C.DocumentHolding {
  const broughtBy = textOrNull(heldRow(state, document).brought_by) as Actor | null;
  const [first] = arrivalRows(state, document);
  if (first === undefined) throw new TypeError("capture: the document has no arrival");
  // Whoever made a redacted copy did not bring it in.
  const receivedBy = first.came === "redacted" ? broughtBy : (first.by ?? broughtBy);
  return { limitedTo: limitOf(state, document), receivedBy, at: first.at, holder: holderOf(state, document) };
}
export const holdingOf: typeof C.holdingOf = (hold, document) => holding(Hold.of(hold), document);

export const limitedHeldBy: typeof C.limitedHeldBy = (hold, member) => {
  const state = Hold.of(hold);
  return state
    .rows(
      sql`SELECT document FROM ${DOCUMENT} WHERE ever_limited = 1 AND document IN (SELECT document FROM ${HOLDING} WHERE holder = ${member}) ORDER BY n`,
    )
    .map((row) => String(row.document) as C.InformationId)
    .filter((document) => holderOf(state, document) === member && limitOf(state, document) !== null);
};

// canon:m3nb22 — A count is a disclosure
export const limitedSeen: typeof C.limitedSeen = (hold, ctx, after, limit) => {
  const state = Hold.of(hold);
  const end = lastOf(state, DOCUMENT);
  const from = after === null ? end + 1 : placeRead(state, "limited", after);
  if (from === null || (after !== null && (from < 1 || from > end))) return refuse("position_malformed");
  const most = pageOf(limit, CAPTURE_PAGE_MAX);
  const seen: { readonly n: number; readonly document: C.InformationId }[] = [];
  for (let before: number | null = from; before !== null && seen.length <= most; ) {
    const batch: typeof seen = state
      .rows(
        sql`SELECT n, document FROM ${DOCUMENT} WHERE ever_limited = 1 AND n < ${before} ORDER BY n DESC LIMIT ${CAPTURE_PAGE_MAX}`,
      )
      .map((row) => ({ n: Number(row.n), document: String(row.document) as C.InformationId }));
    for (const one of batch)
      if (seen.length <= most && limitOf(state, one.document) !== null && seesDocument(state, ctx, one.document))
        seen.push(one);
    before = batch.length < CAPTURE_PAGE_MAX ? null : (batch.at(-1)?.n ?? null);
  }
  const items = seen.slice(0, most);
  const last = items.at(-1);
  return accept({
    items: items.map(({ document }) => document),
    next: last !== undefined && seen.length > most ? placeShown(state, "limited", last.n) : null,
  });
};

// ---- limited, opened and handed on ----

/** Whether a document came by a public way, or was made from one that did. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function isPublic(state: State, document: string): boolean {
  const above = new Set([document]);
  for (const at of above)
    for (const one of arrivalRows(state, at)) {
      if (one.public || one.fetched) return true;
      if (one.from !== null) above.add(one.from);
    }
  return false;
}

/** Whether a member may limit a document: they hold it, or one that it was cut or made from, whoever holds it itself. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function mayLimit(state: State, member: string, document: string): boolean {
  const above = new Set([document]);
  for (const at of above) {
    if (holderOf(state, at) === member) return true;
    for (const { came, from } of arrivalRows(state, at))
      if (from !== null && (came === "unpacked" || came === "redacted")) above.add(from);
  }
  return false;
}

/** Joins the caller's transaction over documents that the caller of a member's own call holds, each once: limited ones;
 *  or open ones, with what was cut or made from them. */
function overHeld(
  hold: C.CaptureHold,
  open: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
  areLimited: boolean,
) {
  const state = Hold.of(hold);
  notAway(ctx);
  const each = [...new Set(documents)];
  for (const document of each) {
    heldRow(state, document);
    if ((limitOf(state, document) !== null) !== areLimited)
      throw new TypeError(`capture: the document is ${areLimited ? "open" : "limited already"}`);
    const isTheirs = areLimited ? holderOf(state, document) === ctx.caller : mayLimit(state, ctx.caller, document);
    if (ctx.class !== "interface" || !isTheirs) throw new TypeError("capture: the caller doesn't hold the document");
  }
  return { state, tx: state.join(open), each };
}
const holdsNow = (
  state: State,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  holder: Actor,
  reason: string,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${HOLDING} (n, document, holder, by_actor, at, reason) VALUES (${nextOf(tx, HOLDING)}, ${document}, ${holder}, ${ctx.caller}, ${state.instant()}, ${reason})`,
  );

export const limitDocuments: typeof C.limitDocuments = (hold, open, ctx, documents, projects, reason) => {
  const { state, tx, each } = overHeld(hold, open, ctx, documents, false);
  if (each.some((document) => isPublic(state, document))) return refuse("public_not_limited");
  const limited = restrictBundles(state.given.record, tx, ctx, {
    bundles: each,
    restrictedTo: projects,
    projects: state.given.everyProject(),
    reason,
  });
  if (!limited.ok) {
    switch (limited.code) {
      case "restriction_cited":
        return refuse(limited.code, { items: limited.citedBy ?? [] });
      case "restriction_malformed":
      case "restriction_unseen":
      case "restriction_not_project":
      case "projects_unreadable":
        return refuse(limited.code);
      default:
        throw new TypeError(`capture: documents could not be limited (${limited.code})`);
    }
  }
  for (const document of each) {
    runIn(tx, sql`UPDATE ${DOCUMENT} SET ever_limited = 1 WHERE document = ${document}`);
    holdsNow(state, tx, ctx, document, ctx.caller, reason);
    putChanged(tx, document);
    putDue(tx, document);
  }
  return accept(true);
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const openDocuments: typeof C.openDocuments = (hold, open, ctx, documents, reason, to) => {
  const { state, tx, each } = overHeld(hold, open, ctx, documents, true);
  if (to?.length === 0) throw new TypeError("capture: documents are shared with at least one project");
  const { record } = state.given;
  for (const document of each) {
    if (to === null) must(releaseRestriction(record, tx, ctx, { bundle: document, reason }), "a document's opening");
    else must(widenRestriction(record, tx, ctx, { bundle: document, projects: to, reason }), "a document's sharing");
    putChanged(tx, document);
    putDue(tx, document);
  }
};

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const passDocuments: typeof C.passDocuments = (hold, open, ctx, documents, to, reason) => {
  const { state, tx, each } = overHeld(hold, open, ctx, documents, true);
  for (const document of each) holdsNow(state, tx, ctx, document, to, reason);
};

// ---- who holds bytes removed elsewhere ----

/** Who may act on a document, as far as they can still see it. */
function tellOf(state: State, document: string): C.HolderTold {
  const { limitedTo, receivedBy, holder } = holding(state, document);
  if (limitedTo === null)
    return receivedBy !== null && state.given.activeMember(receivedBy) === true
      ? { member: receivedBy }
      : "administrators";
  return holder !== null && limitedTo.some((project) => state.given.joined(project, holder))
    ? { member: holder }
    : { ownersOf: limitedTo };
}
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const holdersOf: typeof C.holdersOf = (capturing, capture) => {
  const state = State.of(capturing);
  const holding = new Set(namingOf(state.given.fileHold, capture).map(({ document }) => document as C.InformationId));
  return [...holding]
    .filter((document) => documentRow(state, document) !== null)
    .map((document) => ({ document, tell: tellOf(state, document) }));
};

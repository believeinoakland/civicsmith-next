// Who may act, and who sees what. Each is asked anew at every use and nothing of it is kept, and what a call may not
// see answers in every way as what isn't there.
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, WouldRefuse } from "@civicsmith/kernel-ops";
import { type FocusReader, heldAndVisible, readBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { CAPTURE_REQUEST_ID, documentId, INFORMATION, INFORMATION_ID } from "./ids.ts";
import { rowOf } from "./rows.ts";
import type { State } from "./state.ts";
import {
  ARRIVAL,
  type ArrivalRow,
  DOCUMENT,
  type DocRow,
  PURPOSE,
  type PurposeRow,
  REQUEST,
  type RequestRow,
} from "./tables.ts";
import { accept } from "./values.ts";

// ---- who acts ----

/** Whether the call is a member's own signed-in session. Ops admits the class alone, and a member away has none. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** Why the call may add to the record or change it, for an act that asks for the capability; `null` where it may. */
export function mayContribute(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (!ownSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

// ---- documents ----

/** A document's row, with no sight applied. */
export function docRow(state: State, document: string): DocRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  return row === undefined ? null : rowOf(DOCUMENT, row);
}
/** The one way to a document for a call: one it may not see is not there for it, nor one that was named amiss. */
export function seenDoc(state: State, ctx: CallContext, asked: string): DocRow | null {
  const id = documentId(asked);
  return id !== null && heldAndVisible(state.given.record, ctx, id).ok ? docRow(state, id) : null;
}
/** Every arrival of a document, the first first, with no sight applied: who sees the document sees that each was. */
export const arrivalRows = (state: State, document: string): readonly ArrivalRow[] =>
  state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE document = ${document} ORDER BY n`).map((row) => rowOf(ARRIVAL, row));
/** The arrival by which a document was brought in, `null` for one that is not held: who brought it, and as what, is
 *  that one's to say, whoever brought the same again. */
export const firstArrival = (state: State, document: string): ArrivalRow | null =>
  arrivalRows(state, document)[0] ?? null;
/** What names one arrival of a document: its instant here, or that of its receipt, which provenance knows it by. Neither
 *  names one without its document. */
type ArrivalAsked = { readonly document: string } & ({ readonly at: Instant } | { readonly receiptAt: Instant });
/** The one arrival that is meant; `null` where the document has none so named, and never another of its arrivals. */
export const arrivalOf = (state: State, asked: ArrivalAsked): ArrivalRow | null =>
  arrivalRows(state, asked.document).find((one) =>
    "at" in asked ? one.at === asked.at : one.receipt_at === asked.receiptAt,
  ) ?? null;

/** Where a document stands: its arrivals of an address that is whole, by which it is found, compared and asked for; and
 *  those of one that was cut back, which only says where it came from. */
type Standing = { readonly whole: readonly ArrivalRow[]; readonly cut: readonly ArrivalRow[] };
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function standingAt(arrivals: readonly ArrivalRow[]): Standing {
  const named = arrivals.filter((one) => one.address !== null);
  return { whole: named.filter((one) => !one.cut), cut: named.filter((one) => one.cut) };
}
export const standsAt = (state: State, document: string): Standing => standingAt(arrivalRows(state, document));
/** The arrival whose address a document is told to be of: the first that stands whole, and else the first that was cut. */
export const addressedBy = ({ whole, cut }: Standing): ArrivalRow | null => whole[0] ?? cut[0] ?? null;
/** What the addresses a document stands at are compared by, each once. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const normsOf = ({ whole }: Standing): readonly string[] => [
  ...new Set(whole.flatMap((one) => one.address_norm ?? [])),
];
type Serving = Pick<ArrivalRow, "n" | "document"> & { readonly at: Instant; readonly by: "publisher" | "archive" };
/** When a source or an archive is known to have served what came. What a member says was published says no instant. */
export const servingsOf = (arrivals: readonly ArrivalRow[]): readonly Serving[] =>
  arrivals.flatMap(({ n, document, served_at: at, served_by: by }) =>
    at !== null && (by === "publisher" || by === "archive") ? { n, document, at, by } : [],
  );
/** Every project a document is limited to, `null` for one that is open. It is for judging, and is told to nobody. */
export const limitsOf = (state: State, document: Id<string>): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, document);
/** Whether the projects of two documents are the same, `null` standing for the whole team. */
export const sameLimits = (a: readonly string[] | null, b: readonly string[] | null): boolean =>
  a === null || b === null ? a === b : a.length === b.length && a.every((one) => b.includes(one));
/** Who of those that see one document sees the other too. */
export type AlsoSeen =
  /** Every call does: the other is open, or limited to the very same projects. */
  | "every_caller"
  /** Every member does, the other being limited to more projects than the one; but not a call from which the material
   *  of one of those is kept away. It is enough only where the call itself is asked whether it sees the other. */
  | "members"
  | "no";
// canon:m3nb22 — A count is a disclosure
export function readersAlso(state: State, other: Id<string>, one: Id<string>): AlsoSeen {
  const theirs = limitsOf(state, other);
  const ours = limitsOf(state, one);
  if (theirs === null || sameLimits(theirs, ours)) return "every_caller";
  return ours?.every((project) => theirs.includes(project)) === true ? "members" : "no";
}
/** The projects it is limited to that the call sees, which may be shown it; `null` for one that is open. */
export function limitsShown(state: State, ctx: CallContext, document: Id<string>): readonly Id<string>[] | null {
  const view = readBundle(state.given.record, ctx, document);
  return view.ok ? view.value.restrictedTo : null;
}
/** Why a document the call sees is out of use now, or `null` where it is in use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function inUse(state: State, ctx: CallContext, document: Id<string>): C.HeldFrom | null {
  const held = heldAndVisible(state.given.record, ctx, document);
  if (!held.ok || held.value.held !== "bundle") return "uses_unreadable";
  return held.value.inUse ? null : (held.value.heldFor ?? "uses_unreadable");
}
/** Why a page's part, or a redacted copy that waits, is out of use now, or `null`. The record knows nothing of these,
 *  so it is asked of the package that judges files, a digest at a time. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function partInUse(state: State, document: Id<string>, capture: DocRow["capture"]): C.HeldFrom | null {
  const reader = state.slots.fileUse;
  if (reader === null || capture === null) return "uses_unreadable";
  try {
    const found = reader(document, [capture]);
    return found.use === "released" ? null : found.code;
  } catch {
    return "uses_unreadable";
  }
}

/** The refusals of an act on one document that turn on the caller and that document alone, in their order. */
export function documentStanding(
  state: State,
  ctx: CallContext,
  document: string,
  asks: "contribute" | "session" | "sight",
): readonly WouldRefuse<NotASession | CapabilityMissing | C.DocumentUnknown>[] {
  if (asks !== "sight" && !ownSession(ctx)) return [{ code: "not_a_session" }];
  const refused = asks === "contribute" ? mayContribute(state, ctx) : null;
  if (refused !== null) return [{ code: refused }];
  return seenDoc(state, ctx, document) === null ? [{ code: "document_unknown" }] : [];
}

// ---- requests ----

/** A request's row, with no sight applied. */
export function requestRow(state: State, request: string): RequestRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${REQUEST} WHERE request = ${request}`);
  return row === undefined ? null : rowOf(REQUEST, row);
}

/** The arrival by which a request's document came, or was found held, and which the parts taken up for it come with. */
export function cameBy(state: State, document: string, request: string): ArrivalRow | null {
  const at = requestRow(state, request)?.arrived ?? null;
  return at === null ? null : arrivalOf(state, { document, at });
}

// ---- questions and projects ----

/** Whether the call sees a project in full. An invitation shows a skeleton of one, which is no sight of it. */
export function seesProject(state: State, ctx: CallContext, project: string): boolean {
  if (ctx.sight.projects !== "all") return (ctx.sight.projects as readonly string[]).includes(project);
  // Every project's sight passes any id, so there it is asked whether there is such a project.
  return state.given.owners(project as Id<string>) !== null;
}
/** Whether the call sees a question. No provider names a question's type, so an id of capture's own is told apart. */
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export function seesQuestion(state: State, ctx: CallContext, question: string): boolean {
  if (parseId(INFORMATION_ID, question).ok || parseId(CAPTURE_REQUEST_ID, question).ok) return false;
  const held = heldAndVisible(state.given.record, ctx, question as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.type !== INFORMATION.name;
}
/** Why a member may not name this as what they work for: a half they don't see, or a question the team doesn't share,
 *  such as one in a member's own private matter, though that member sees it. */
// canon:fycvfs — A project's interest in material is a property of the project
export function purposeRefused(
  state: State,
  ctx: CallContext,
  { question, project }: { readonly question: string | null; readonly project: string | null },
): C.PurposeUnknown | null {
  const asked =
    question === null || (seesQuestion(state, ctx, question) && limitsOf(state, question as Id<string>) === null);
  return asked && (project === null || seesProject(state, ctx, project)) ? null : "purpose_unknown";
}
/** A purpose as the call is told it: each half it may not see is left out, with no mark that anything was. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const purposeTold = (state: State, ctx: CallContext, { question, project }: C.Purpose): C.Purpose => ({
  question: question !== null && seesQuestion(state, ctx, question) ? question : null,
  project: project !== null && seesProject(state, ctx, project) ? project : null,
});
/** What a document was captured for, each time it was, with no sight applied. */
export const purposeRows = (state: State, document: string): readonly PurposeRow[] =>
  state.rows(sql`SELECT * FROM ${PURPOSE} WHERE document = ${document} ORDER BY at`).map((row) => rowOf(PURPOSE, row));

/** The projects a litigation hold on which covers a document: each it was captured for, and each it was ever limited to. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const focusReader =
  (state: State): FocusReader =>
  (document, restrictedTo) => {
    const projects = purposeRows(state, document).flatMap(({ project }) => project ?? []);
    return accept([...new Set([...projects, ...(restrictedTo ?? [])])]);
  };

/** Whether a member is active: `null` where it can't be told, which is neither, and is asked again later. */
export const isActive = (state: State, member: Actor): boolean | null => state.given.activeMember(member);
/** Whether a member is known to have left. Of one of whom it can't be told, nobody is told so. */
export const hasLeft = (state: State, member: Actor): boolean => isActive(state, member) === false;

// Filing what a request brought: as what it is stated, and what of the request goes with that in the same transaction.
import {
  type AlreadyHeld,
  addressServings,
  type Captured,
  type DocumentFiling,
  fileUnchanged,
  judgeFiling,
  markUnprotected,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import type { Visit } from "@civicsmith/intake-fetch";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { Observation } from "@civicsmith/kernel-provenance";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { baseOf, type Call, charsetOf, ownAddress } from "./attempt.ts";
import { fileKept, PLAIN } from "./filing.ts";
import { handOn } from "./later.ts";
import { lookFiled, seenBefore } from "./looked.ts";
import type { Came } from "./nothing.ts";
import { wholeness } from "./pages.ts";
import { come, hostOf, type Request, requestOf, requestsOf, type Shown, type Source } from "./requests.ts";
import { rowsIn, type State } from "./state.ts";
import { REQUEST } from "./tables.ts";
import { accept, only, refuse } from "./values.ts";

/** The name a source gave the file; `null` where it gave none that can be kept. */
export function nameOf(headers: Source["observed"]["headers"]): string | null {
  const stated = headers.find(({ name }) => name === "content-disposition")?.value ?? "";
  const [, wide] = /;\s*filename\*\s*=\s*utf-8'[^']*'([^;\s]+)/i.exec(stated) ?? [];
  const [, quoted, plain] = /;\s*filename\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;\s]+))/i.exec(stated) ?? [];
  const name = decoded(wide) ?? quoted?.replace(/\\(.)/g, "$1") ?? plain ?? "";
  const last = name
    .replace(/[\p{Cc}\p{Cs}]/gu, "")
    .replace(/^.*[/\\]/s, "")
    .trim();
  return last === "" || last.length > WORDS_MAX ? null : last;
}
function decoded(escaped: string | undefined): string | null {
  try {
    return escaped === undefined ? null : decodeURIComponent(escaped);
  } catch {
    return null;
  }
}

/** Where a file came from, by the copy that was shown where that is another of the archive's than the one served. */
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
function sourceOf({ source, shown }: Extract<Came, { readonly came: "ready" }>["held"]): Source {
  const { through } = source;
  const archivedAt = shown?.archivedAt ?? null;
  if (through.route !== "archive" || archivedAt === null || Date.parse(archivedAt) === Date.parse(through.archivedAt))
    return source;
  // What the archive claims of the one says nothing of the other.
  return { ...source, through: { ...through, archivedAt, claimedDigest: null } };
}
/** What was observed of how a file came. */
function observationOf({ isNamed }: Call, r: Request, source: Source, shown: Shown | null): Observation {
  const { through, observed } = source;
  const locator = { locator: "address", address: ownAddress(r, source) } as const;
  const { made } = shown ?? source;
  // What a member's own call fetched and another call files was asked for by the request, which that call left.
  const isLater = made.directedBy.directed === "none" && !isNamed;
  const directedBy = { directed: "act", kind: "request", act: r.request } as const;
  const fetch = isLater ? { ...made, directedBy } : made;
  if (through.route === "archive")
    return { route: "archive", locator, fetch, archive: through.archive, archivedAt: through.archivedAt };
  const servedBy = shown === null ? observed.servedBy : hostOf(shown.servedFrom);
  // What the browser couldn't say is not claimed.
  const hostAlone = shown === null || shown.hostAlone === true;
  return { route: "direct", locator, fetch, servedBy, hostAlone, otherOrigins: shown?.otherOrigins ?? [] };
}
/** What is stated of a file that a request brought. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
export function filingOf(call: Call, r: Request, source: Source, shown: Shown | null): DocumentFiling {
  const { through, observed } = source;
  const { onBehalfOf } = (shown ?? source).made;
  const { sent, presented, redirects, servedFrom, status, headers, at } = observed;
  return {
    ...PLAIN,
    name: nameOf(headers),
    mediaType: shown === null ? observed.mediaType : "text/html",
    observed: observationOf(call, r, source, shown),
    transport: { through, sent, presented, redirects, servedFrom, status, headers, at },
    // Whoever takes a request over gives it no weighing: it is the first asker's still.
    weighing: r.weighing === null ? null : { ...r.weighing, by: r.firstMember ?? onBehalfOf },
    purpose: r.purpose,
    asked: r.by === "member" ? r.asked : null,
    member: onBehalfOf === call.ctx.caller ? null : onBehalfOf,
    // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
    archiveSave: r.archiveSave,
    place: r.place,
  };
}

/** The request as it stands, where the call that took it is at it still; `null` where that was cut off, or the request
 *  was withdrawn, ran out or is gone. */
// canon:amzw46 — A claim carries its time and expires by itself
export function mine(tx: Transaction, taken: Request): Request | null {
  const r = requestOf(rowsIn(tx), taken.request);
  return r?.state === "working" && r.until === taken.until ? r : null;
}

type Filed = Outcome<Captured | AlreadyHeld, "gone" | "files_unavailable" | "member_gone" | "document_unknown">;
/** Files what came, whole or as unchanged; the request comes to `captured` in that transaction. `visit` is the leave the
 *  page was served with, where this very call was, by which its parts are asked for. */
export async function fileCame(
  state: State,
  call: Call,
  taken: Request,
  came: Extract<Came, { readonly came: "ready" | "unchanged" }>,
  visit: Visit | undefined,
): Promise<Filed> {
  const { ctx } = call;
  const source: Source =
    came.came === "ready" ? sourceOf(came.held) : { through: { route: "publisher" }, ...came.source };
  const at = (came.came === "ready" ? came.held.shown?.at : undefined) ?? source.observed.at;
  let before: string | null = null;
  const first = (tx: Transaction) => {
    if (mine(tx, taken) === null) return refuse("gone");
    before = seenBefore(state, taken, source);
    return accept(true as const);
  };
  const then = (tx: Transaction, filed: Captured | AlreadyHeld, isUnprotected: boolean): void => {
    const r = mine(tx, taken);
    if (r === null) throw new TypeError("gathering: a request changed within its own transaction");
    lookFiled(state, tx, ctx, r, filed, at, before);
    if (isUnprotected) markUnprotected(state.given.captureHold, tx, filed.document);
    Object.assign(r, { document: filed.document, served: filed.served, failures: 0, stops: 0, refusal: null });
    r.arrival = filed.arrival;
    if (handOn(state, tx, filed.document, r.reason)) r.reason = null;
    if (visit !== undefined) r.visit = visit;
    r.confirmed = filed.outcome === "already_held" ? filed.confirmed : null;
    // Its member is answered in their own call, and told by an item otherwise.
    r.toldByItem = r.by === "member" && ctx.caller !== r.member;
    if (r.place !== null && cameOpenly(state, filed.document)) r.place = null;
    come(state, tx, r, "captured", null);
    pageCame(state, tx, filed.document);
    leaveForLogin(state, tx, r);
  };
  let r = taken;
  for (;;) {
    const filed =
      came.came === "ready" ? await fileWhole(state, call, r, { ...came.held, source }, first, then) : unchanged(r);
    if (filed.ok || filed.code !== "purpose_unknown")
      return filed.ok
        ? filed
        : only(filed, ["gone", "files_unavailable", "member_gone", "document_unknown"], "a filing");
    // What it was captured for is held no more: the capture stands without it.
    if (r.purpose.question === null && r.purpose.project === null)
      throw new TypeError("gathering: no purpose is unknown");
    r = { ...r, purpose: PLAIN.purpose };
  }

  function unchanged(asked: Request) {
    if (came.came !== "unchanged") throw new TypeError("gathering: a file came");
    const filing = filingOf(call, asked, source, null);
    return state.transact(ctx, (tx) => {
      const ours = first(tx);
      if (!ours.ok) return ours;
      const { captureHold } = state.given;
      // `fileUnchanged` refuses only for the document, and throws where the filing wouldn't be taken.
      const judged = judgeFiling(captureHold, ctx, filing);
      if (!judged.ok) return judged;
      const filed = fileUnchanged(captureHold, tx, ctx, came.document, filing);
      if (filed.ok) then(tx, filed.value, false);
      return filed;
    });
  }
}
function fileWhole(
  state: State,
  call: Call,
  r: Request,
  { source, file, shown }: Extract<Came, { readonly came: "ready" }>["held"],
  first: (tx: Transaction) => Outcome<true, "gone">,
  then: (tx: Transaction, filed: Captured | AlreadyHeld, isUnprotected: boolean) => void,
) {
  const isArchived = source.through.route === "archive";
  const told = {
    base: shown === null || isArchived ? baseOf(source) : shown.servedFrom,
    charset: shown === null ? charsetOf(source) : "utf-8",
    request: r.request,
    rendered: shown?.kept ?? null,
  };
  const filing = filingOf(call, r, source, shown);
  const isUnprotected = shown?.unprotected === true;
  return fileKept(state, call.ctx, shown?.file ?? file, told, filing, first, (tx, filed) =>
    then(tx, filed, isUnprotected),
  );
}

/** Whether a document came some other way than signed in, so that its page's parts are asked for so too. */
const cameOpenly = (state: State, document: Captured["document"]): boolean =>
  addressServings(state.given.captureHold, { document }).some(({ signedIn }) => signedIn === false);

/** Whether what is to come of a request's page must be fetched signed in. */
export const isLeftForLogin = (tx: Transaction, { place, document }: Request): boolean =>
  place !== null && document !== null && (wholeness(rowsIn(tx), document)?.outstanding ?? 0) > 0;
/** Leaves a request whose document is in to its asker, where that is so. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export function leaveForLogin(state: State, tx: Transaction, r: Request, until: Instant | null = null): void {
  if (isLeftForLogin(tx, r)) come(state, tx, r, "needs_login", until);
}
/** Brings the requests that waited for a sign-in, or for another member to take them over, to `captured` once nothing of
 *  their page is to come, whichever request brought it in. Called wherever a part of a page may have been settled. */
export function pageCame(state: State, tx: Transaction, document: string): void {
  const rows = rowsIn(tx);
  if ((wholeness(rows, document)?.outstanding ?? 0) > 0) return;
  for (const r of requestsOf(
    rows(sql`SELECT * FROM ${REQUEST} WHERE document = ${document} AND state IN ('needs_login', 'paused')`),
  ))
    come(state, tx, r, "captured", null);
}

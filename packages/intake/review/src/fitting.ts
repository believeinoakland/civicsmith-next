// What `intake/withholding` calls down as a document is limited, opened, expunged, or has its address cut back.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { type AddressShortened, cutEdgeWords, setDocumentEdge, withdrawLinks } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { isCutBack, isSameAddress } from "@civicsmith/kernel-provenance";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import {
  type Actor,
  append,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { dropMade } from "./derive.ts";
import { fitVerdicts, judgeLater, mayName } from "./judging.ts";
import { dueAnew } from "./making.ts";
import { factsOf, runIn, State } from "./state.ts";
import {
  ACCOUNT,
  ACCOUNT_WORDS,
  ASIDE_ACT,
  BESIDE,
  BROUGHT_IN,
  COMPANION,
  FOLDER,
  FURNITURE,
  LINK,
  MATCH_ACT,
  ORIGIN,
  RELEASED_TOGETHER,
  SUGGESTION,
  TO_JUDGE,
  VERDICT,
  VERDICT_RESTS,
} from "./tables.ts";
import { must } from "./values.ts";

/** Every link to a document about to be limited, or shared with more projects just now, is withdrawn, from a page that
 *  the call doesn't see too, and those that may stand are written again from the pages that it does; the consumer writes
 *  the others, as the document falls due. One shared names what isn't, and is named by it, no more until that is too.
 *  Where every page that names one shared goes on naming it, none is written, since each version is told in a page's
 *  history. Those are all there are: whoever sees a limited document sees each page that may name it. */
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
export const fitLinks: typeof C.fitLinks = (handle, open, ctx, documents, within) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const { captureHold: hold, record, linksTo } = state.given;
  const fitted = new Set<string>(documents);
  const limits = (document: string) =>
    fitted.has(document) ? within : (factsOf(state, [document])[0]?.limitedTo ?? null);
  for (const document of fitted) {
    const of = document as Id<string>;
    // What leads to a document that was opened may name it to everybody.
    if (within !== null) {
      const pages = must(dependentsOf(record, ctx, of), "what leads to a document").filter(
        ({ edge }) => edge.kind === linksTo && edge.status !== "severed",
      );
      const isShared = (factsOf(state, [of])[0]?.limitedTo ?? null) !== null;
      if (!isShared || !pages.every(({ from }) => mayName(limits(from), within))) {
        withdrawLinks(hold, tx, ctx, linksTo, of);
        for (const { from } of pages)
          if (mayName(limits(from), within)) setDocumentEdge(hold, tx, ctx, from, linksTo, of, true, null);
      }
    }
    for (const { kind, status, target } of must(
      readBundle(record, ctx, of),
      "a document being limited, shared or opened",
    ).edges)
      if (kind === linksTo && status !== "severed" && !mayName(within, limits(target)))
        setDocumentEdge(hold, tx, ctx, of, linksTo, target, false, null);
  }
};

/** What was read or made of the document's file and is kept as said: words of the file stand in each. */
const OF_THE_FILE = [FURNITURE, SUGGESTION, VERDICT, VERDICT_RESTS] as const;
/** What members said of the document itself. */
const OF_THE_DOCUMENT = [ASIDE_ACT, MATCH_ACT, RELEASED_TOGETHER, ORIGIN, BROUGHT_IN, ACCOUNT, ACCOUNT_WORDS] as const;
/** What members and machines said of the document leaves a tombstone. What is only worked out goes by itself. An act on a
 *  match of another document in hand with this one is that document's, as its edge is, and a verdict of another page that
 *  was given on this one is that page's: each stays, with this one's bare id, and nobody is told of it, since nobody sees
 *  this one any more. Where the file alone goes, the document is there to be seen, and what is of it and not of the
 *  file stays, a verdict of another page that was given on it too. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:59fezs — Verdicts are dated and appended, never overwritten
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetReviewed: typeof C.forgetReviewed = (handle, open, document, ground, by, hold, goes) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const elsewhere = runIn(
    tx,
    sql`SELECT DISTINCT document FROM ${VERDICT_RESTS} WHERE held = ${document} AND document <> ${document}`,
  );
  if (goes === "document")
    runIn(tx, sql`UPDATE ${VERDICT_RESTS} SET capture = NULL WHERE held = ${document} AND document <> ${document}`);
  for (const { document: page } of elsewhere) judgeLater(state, tx, "page", String(page));
  for (const table of goes === "file" ? OF_THE_FILE : [...OF_THE_DOCUMENT, ...OF_THE_FILE]) {
    const gone = expunge(tx, table, { document }, ground, by, hold);
    if (!gone.ok && gone.code !== "nothing_to_expunge") throw new TypeError(`review: an expunging, ${gone.code}`);
  }
  dropMade(tx, document);
  if (goes === "document")
    for (const table of [FOLDER, BESIDE]) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${TO_JUDGE} WHERE of_what = 'page' AND what = ${document}`);
};

/** What members said of a document in an address and nothing more, by table and by column. */
const SAID = [
  [ASIDE_ACT, "reason"],
  [ORIGIN, "reason"],
  [BROUGHT_IN, "reason"],
  [FURNITURE, "reason"],
  [RELEASED_TOGETHER, "alike"],
] as const;
/** Puts the shorter address in the place of the longer wherever words kept here are that one and nothing more, given
 *  with whatever document, seen by the call or not. Where another's public capture keeps the longer whole, only what is
 *  kept of a document cut is reached. A sentence that holds it stays as its author wrote it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutWords(tx: Transaction, cut: AddressShortened, by: Actor, hold: HoldAnswer): void {
  const isIt = (words: unknown): boolean => words !== cut.kept && isSameAddress(String(words), cut.address);
  // The host stands in every spelling of the address but an international one, and few rows hold it.
  const host = /^https?:\/\/(?:[^/?#]*@)?([^/?#:]*)/.exec(normalizeAddress(cut.address))?.[1] ?? "";
  const word = host.includes("xn--") ? "" : host;
  const isAll = cut.wholeElsewhere ? 0 : 1;
  const documents = JSON.stringify(cut.documents);
  for (const [table, column] of SAID) {
    const rows =
      column === "alike"
        ? sql`SELECT * FROM ${table} WHERE document IN (SELECT value FROM json_each(${documents})) OR (${isAll} = 1 AND instr(lower(replace(alike, ' ', '')), ${word}) > 0)`
        : sql`SELECT * FROM ${table} WHERE document IN (SELECT value FROM json_each(${documents})) OR (${isAll} = 1 AND instr(lower(replace(reason, ' ', '')), ${word}) > 0)`;
    for (const { write_order: _, ...row } of runIn(tx, rows)) {
      if (!isIt(row[column])) continue;
      putCut(tx, table, { ...row, [column]: cut.kept }, by, hold);
    }
  }
  const suggested = sql`SELECT * FROM ${SUGGESTION} WHERE document IN (SELECT value FROM json_each(${documents})) OR (${isAll} = 1 AND instr(lower(replace(reason || connects, ' ', '')), ${word}) > 0)`;
  for (const row of runIn(tx, suggested)) {
    const connects = JSON.parse(String(row.connects)) as string[];
    if (!isIt(row.reason) && !connects.some(isIt)) continue;
    const kept = connects.map((one) => (isIt(one) ? cut.kept : one));
    const reason = isIt(row.reason) ? cut.kept : String(row.reason);
    runIn(
      tx,
      sql`UPDATE ${SUGGESTION} SET reason = ${reason}, connects = ${JSON.stringify(kept)} WHERE suggestion = ${row.suggestion ?? null}`,
    );
  }
}

/** The reason of a match, or of its withdrawal, that is the longer address and nothing more, cut back; `null` for any
 *  other. The record takes only a shorter one, and an address written without its scheme, or with characters that the
 *  shorter encodes, may be no longer than that: it is then cut where it says no more than the shorter does, a login left
 *  out. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonCut(reason: string, { address, kept }: AddressShortened): string | null {
  if (!isSameAddress(reason, address) || isCutBack(kept, reason)) return null;
  if (kept.length < reason.length) return kept;
  let own = reason.replace(/[?#].*$/s, "").replace(/^([a-z]+:\/\/)?[^/@]*@/i, "$1");
  const isShort = () => isCutBack(kept, own) || (/\s/.test(own) && isSameAddress(own, kept));
  while (own !== "" && !isShort()) own = own.slice(0, -1);
  own = own.trim();
  return own.length < reason.length ? own : null;
}

/** A row that is only ever added goes with a tombstone, and one of its key takes its place. */
function putCut(tx: Transaction, table: TableDeclaration, row: Row, by: Actor, hold: HoldAnswer): void {
  const { document = null, n } = row;
  const key = n === undefined ? { document } : { document, n };
  must(expunge(tx, table, key, { ground: "confidential" }, by, hold), "the cut of what a member said");
  must(append(tx, table, row), "what a member said, cut");
}
/** Cuts the same words where this package keeps them, in each act on a match of the document, on either side of it. */
function cutMatchActs(tx: Transaction, document: string, cut: AddressShortened, by: Actor, hold: HoldAnswer): void {
  const acts = sql`SELECT * FROM ${MATCH_ACT} WHERE document = ${document} OR posted = ${document}`;
  for (const { write_order: _, ...row } of runIn(tx, acts)) {
    const reason = reasonCut(String(row.reason), cut);
    if (reason !== null) putCut(tx, MATCH_ACT, { ...row, reason }, by, hold);
  }
}

/** The page's copy and links are made anew, since an address that they resolved against the page's own holds what was
 *  cut from it; one written whole on the page is the page's words, and is read again as it stands. What is worked out
 *  is made again, so nothing of it that a hold covers is lost. */
export const cutReviewed: typeof C.cutReviewed = (handle, open, ctx, cut, hold) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const address = normalizeAddress(cut.address);
  for (const { document } of runIn(tx, sql`SELECT DISTINCT document FROM ${LINK} WHERE compared = ${address}`))
    fitVerdicts(state, tx, String(document));
  cutWords(tx, cut, ctx.caller, hold);
  for (const document of cut.documents) {
    cutEdgeWords(state.given.captureHold, tx, ctx, state.matches, document, (words) => reasonCut(words, cut), hold);
    cutMatchActs(tx, document, cut, ctx.caller, hold);
    for (const table of [FOLDER, BESIDE, COMPANION, LINK])
      runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
    dueAnew(state, tx, document);
  }
  if (cut.wholeElsewhere) judgeLater(state, tx, "address", address);
  else runIn(tx, sql`DELETE FROM ${TO_JUDGE} WHERE of_what = 'address' AND what = ${address}`);
};

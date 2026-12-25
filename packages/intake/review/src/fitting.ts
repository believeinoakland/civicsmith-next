// What `intake/withholding` calls down as a document is limited, opened, expunged, or has its address cut back.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { type AddressShortened, cutEdgeWords, setDocumentEdge, withdrawLinks } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { isCutBack, isSameAddress } from "@civicsmith/kernel-provenance";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import { type Actor, append, expunge, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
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
  COMPANION,
  FOLDER,
  FURNITURE,
  LINK,
  ORIGIN,
  RELEASED_TOGETHER,
  SUGGESTION,
  TO_JUDGE,
  VERDICT,
  VERDICT_RESTS,
} from "./tables.ts";
import { must } from "./values.ts";

/** Every link to a document about to be limited is withdrawn, from a page that the call doesn't see too, and those that
 *  may stand are written again from the pages that it does; the consumer writes the others, as the limited document falls
 *  due. */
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
      withdrawLinks(hold, tx, ctx, linksTo, of);
      for (const { from } of pages)
        if (mayName(limits(from), within)) setDocumentEdge(hold, tx, ctx, from, linksTo, of, true, null);
    }
    for (const { kind, status, target } of must(readBundle(record, ctx, of), "a document being limited or opened")
      .edges)
      if (kind === linksTo && status !== "severed" && !mayName(within, limits(target)))
        setDocumentEdge(hold, tx, ctx, of, linksTo, target, false, null);
  }
};

/** What members and machines said of the document leaves a tombstone. What is only worked out goes by itself, and a
 *  verdict of another page that was given on the document with it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetReviewed: typeof C.forgetReviewed = (handle, open, document, ground, by, hold) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const elsewhere = runIn(
    tx,
    sql`SELECT DISTINCT document, n FROM ${VERDICT_RESTS} WHERE held = ${document} AND document <> ${document}`,
  );
  for (const { document: page = null, n = null } of elsewhere) {
    for (const table of [VERDICT, VERDICT_RESTS])
      runIn(tx, sql`DELETE FROM ${table} WHERE document = ${page} AND n = ${n}`);
    judgeLater(state, tx, "page", String(page));
  }
  const said = [
    ASIDE_ACT,
    RELEASED_TOGETHER,
    ORIGIN,
    ACCOUNT,
    ACCOUNT_WORDS,
    FURNITURE,
    SUGGESTION,
    VERDICT,
    VERDICT_RESTS,
  ];
  for (const table of said) {
    const gone = expunge(tx, table, { document }, ground, by, hold);
    if (!gone.ok && gone.code !== "nothing_to_expunge") throw new TypeError(`review: an expunging, ${gone.code}`);
  }
  dropMade(tx, document);
  for (const table of [FOLDER, BESIDE]) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${TO_JUDGE} WHERE of_what = 'page' AND what = ${document}`);
};

/** What members said of a document in an address and nothing more, by table and by column. */
const SAID = [
  [ASIDE_ACT, "reason"],
  [ORIGIN, "reason"],
  [FURNITURE, "reason"],
  [RELEASED_TOGETHER, "alike"],
] as const;
/** Puts the shorter address in the place of the longer wherever words kept of the document are that one and nothing
 *  more. A sentence that holds it stays as its author wrote it. A row that is only ever added goes with a tombstone,
 *  and one of its key takes its place. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function cutWords(tx: Transaction, document: string, cut: AddressShortened, by: Actor, hold: HoldAnswer): void {
  const isIt = (words: unknown): boolean => words !== cut.kept && isSameAddress(String(words), cut.address);
  for (const [table, column] of SAID)
    for (const { write_order: _, ...row } of runIn(tx, sql`SELECT * FROM ${table} WHERE document = ${document}`)) {
      if (!isIt(row[column])) continue;
      const key = row.n === undefined ? { document } : { document, n: row.n };
      must(expunge(tx, table, key, { ground: "confidential" }, by, hold), "the cut of what a member said");
      must(append(tx, table, { ...row, [column]: cut.kept }), "what a member said, cut");
    }
  for (const row of runIn(tx, sql`SELECT * FROM ${SUGGESTION} WHERE document = ${document}`)) {
    const connects = JSON.parse(String(row.connects)) as string[];
    const kept = connects.map((one) => (isIt(one) ? cut.kept : one));
    const reason = isIt(row.reason) ? cut.kept : String(row.reason);
    runIn(
      tx,
      sql`UPDATE ${SUGGESTION} SET reason = ${reason}, connects = ${JSON.stringify(kept)} WHERE suggestion = ${row.suggestion ?? null}`,
    );
  }
}

/** The reason of a match that is the longer address and nothing more, cut back; `null` for any other. The record takes
 *  only a shorter one, and an address written without its scheme, or with characters that the shorter encodes, may be no
 *  longer than that: it is then cut where it says no more than the shorter does, a login left out. */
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

/** The page's copy and links are made anew, since an address that they resolved against the page's own holds what was
 *  cut from it; one written whole on the page is the page's words, and is read again as it stands. What is worked out
 *  is made again, so nothing of it that a hold covers is lost. */
export const cutReviewed: typeof C.cutReviewed = (handle, open, ctx, cut, hold) => {
  const state = State.of(handle);
  const tx = state.join(open);
  const address = normalizeAddress(cut.address);
  for (const { document } of runIn(tx, sql`SELECT DISTINCT document FROM ${LINK} WHERE compared = ${address}`))
    fitVerdicts(state, tx, String(document));
  for (const document of cut.documents) {
    cutWords(tx, document, cut, ctx.caller, hold);
    cutEdgeWords(state.given.captureHold, tx, ctx, state.matches, document, (words) => reasonCut(words, cut), hold);
    for (const table of [FOLDER, BESIDE, COMPANION, LINK])
      runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
    dueAnew(state, tx, document);
  }
  if (cut.wholeElsewhere) judgeLater(state, tx, "address", address);
  else runIn(tx, sql`DELETE FROM ${TO_JUDGE} WHERE of_what = 'address' AND what = ${address}`);
};

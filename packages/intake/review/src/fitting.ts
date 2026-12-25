// What `intake/withholding` calls down as a document is limited, opened, expunged, or has its address cut back.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { setDocumentEdge } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import { expunge, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { dropMade } from "./derive.ts";
import { judgeLater, mayName } from "./judging.ts";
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

/** A page that the call doesn't see is passed over: the record writes no edge of what a call may not see. */
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
export const fitLinks: typeof C.fitLinks = (handle, tx, ctx, documents, within) => {
  const state = State.of(handle);
  const { captureHold: hold, record, linksTo } = state.given;
  const fitted = new Set<string>(documents);
  const limits = (document: string) =>
    fitted.has(document) ? within : (factsOf(state, [document])[0]?.limitedTo ?? null);
  const fit = (page: Id<string>, target: Id<string>): void => {
    if (!mayName(limits(page), limits(target))) setDocumentEdge(hold, tx, ctx, page, linksTo, target, false, null);
  };
  for (const document of fitted) {
    const of = document as Id<string>;
    for (const { from, edge } of must(dependentsOf(record, ctx, of), "what leads to a document"))
      if (edge.kind === linksTo && edge.status !== "severed") fit(from, of);
    for (const edge of must(readBundle(record, ctx, of), "a document being limited or opened").edges)
      if (edge.kind === linksTo && edge.status !== "severed") fit(of, edge.target);
  }
};

/** What members and machines said of the document leaves a tombstone. What is only worked out goes by itself, and a
 *  verdict of another page that was given on the document with it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetReviewed: typeof C.forgetReviewed = (handle, tx, document, ground, by, hold) => {
  const state = State.of(handle);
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

/** The page's copy and links are made anew, since an address that they resolved against the page's own holds what was
 *  cut from it; one written whole on the page is the page's words, and is read again as it stands. The rows that go are
 *  all worked out, so nothing that a hold covers is lost. */
export const cutReviewed: typeof C.cutReviewed = (handle, tx, cut, _hold) => {
  const state = State.of(handle);
  for (const document of cut.documents) {
    for (const table of [FOLDER, BESIDE, COMPANION, LINK])
      runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
    dueAnew(state, tx, document);
  }
  if (!cut.wholeElsewhere)
    runIn(tx, sql`DELETE FROM ${TO_JUDGE} WHERE of_what = 'address' AND what = ${normalizeAddress(cut.address)}`);
};

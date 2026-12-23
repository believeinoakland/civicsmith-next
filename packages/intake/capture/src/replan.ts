// The plan of a page's parts, made again in a copy put back, which carries the parts and not the plan: the page is read
// anew, and what each part came to is settled from its row, in the order the parts were taken up.
import {
  beginCapture,
  type CapturePlan,
  finishCapture,
  nextFetch,
  planJson,
  settleFetch,
} from "@civicsmith/found-html-capture";
import { fenceOf } from "@civicsmith/intake-fetch";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PartNotHeld, Transport } from "../contract.ts";
import { keyOf } from "./address.ts";
import { readWhole } from "./keep.ts";
import { charsetOf } from "./kinds.ts";
import { LOADED_AT, notePage, pageOf, whyOf } from "./parts.ts";
import { type CaptureState, runIn } from "./state.ts";
import { ARRIVAL, DOCUMENT, HELD_FILE, PAGE_PLAN, PART, REQUEST } from "./tables.ts";
import { json, textOrNull, written } from "./values.ts";

/** The address a page's parts were read against, and the character set its source named, as the first fetch that
 *  brought it says; `null` for one the system never fetched, none of whose parts it took up. */
export function servedPage(
  tx: Transaction | CaptureState,
  document: string,
): { readonly base: string; readonly charset: string | null } | null {
  const statement = sql`SELECT transport FROM ${ARRIVAL} WHERE document = ${document} AND came = 'fetched' AND confirmed = 'same_bytes' AND transport IS NOT NULL ORDER BY turn LIMIT 1`;
  const [row] = "rows" in tx ? tx.rows(statement) : runIn(tx, statement);
  if (row === undefined) return null;
  const { through, servedFrom, headers } = json<Transport>(row.transport);
  const type = headers.find(({ name }) => name.toLowerCase() === "content-type")?.value ?? null;
  return { base: through.route === "archive" ? through.original : servedFrom, charset: charsetOf(type) };
}

/** Why a part is not held where the page's plan itself says so, asking for nothing. */
const UNASKED: ReadonlySet<PartNotHeld> = new Set<PartNotHeld>([
  "refused_scheme",
  "unresolvable",
  "refused_locator",
  "third_party",
  "outside_the_document",
  "collapsed_srcset_family",
]);

/** Makes a page's plan from its parts and keeps it, where the page was fetched, its parts were taken up and nothing is
 *  still to come of them; `null` where there is none to make, and `"again"` where a file could not be reached, or the
 *  page changed meanwhile. A stylesheet whose bytes are lost is planned as held, and what it names is not read. A page
 *  whose parts were still coming as the copy was taken is asked for no more, since no request travels: each part it
 *  lacks a row of is given one here that says it was not fetched, in place of their count (`PageKept.coming`). */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:mqs8ht — A failed supporting file is recorded as failed
export async function planAgain(
  state: CaptureState,
  row: Row,
  html: string,
  charset: string | null,
): Promise<CapturePlan | null | "again"> {
  const document = String(row.document);
  const served = servedPage(state, document);
  const coming = state.row(sql`SELECT seq FROM ${REQUEST} WHERE document = ${document} AND work IS NOT NULL LIMIT 1`);
  if (served === null || coming !== null || pageOf(row)?.untaken !== undefined) return null;
  const begun = beginCapture({ html, base: served.base });
  if (!begun.ok) {
    if ("size" in begun)
      state.write(null, (tx) => notePage(tx, document, { untaken: { why: begun.code, count: begun.size }, coming: 0 }));
    return null;
  }
  const { plan } = begun;
  // The page as it looked states as of when its parts were held: since the first of them was, as it stated before.
  const first = state.row(
    sql`SELECT min(at) AS at FROM ${HELD_FILE} WHERE document = ${document} AND holds = 'part'`,
  )?.at;
  const context = { fence: fenceOf(state.given.fetching), at: String(first ?? row.entered) };
  const parts = state.rows(
    sql`SELECT * FROM ${PART} WHERE document = ${document} AND place < ${LOADED_AT - 1} ORDER BY place`,
  );
  const at = new Map(parts.map((part) => [String(part.address), part]));
  // An address cut back may read its page's references otherwise than the whole one did; their order stays.
  const inTurn =
    Number(row.address_cut) === 1 ? parts.filter(({ why }) => !UNASKED.has(String(why) as PartNotHeld)) : [];
  const taken = new Set<Row>();
  for (let step = nextFetch(plan, context); step !== null; step = nextFetch(plan, context)) {
    const part = at.get(step.url) ?? inTurn.find((one) => !taken.has(one));
    if (part !== undefined) taken.add(part);
    if (part === undefined || part.capture === null) {
      settleFetch(plan, {
        outcome: "failed",
        reason: textOrNull(part?.why) ?? "fetch_failed",
        fetchedAt: context.at,
      });
      continue;
    }
    const type = textOrNull(part.media_type);
    const known = {
      sha256: String(part.capture),
      size: Number(part.bytes),
      ...(type === null ? {} : { contentType: type }),
    };
    // Only a stylesheet is read for what it names itself.
    if (step.reference.kind !== "stylesheet" && type !== "text/css") {
      settleFetch(plan, { outcome: "reused", known });
      continue;
    }
    const read = await readWhole(state, known.sha256 as Sha256Hex, known.size);
    if (read === "unreachable") return "again";
    settleFetch(plan, { outcome: "reused", known, ...(read === "lost" ? {} : { bytes: read }) });
  }
  const { records } = finishCapture(plan, html, { ...context, primarySha: String(row.capture) });
  return state.write(null, (tx) => {
    const [now] = runIn(tx, sql`SELECT address, address_cut FROM ${DOCUMENT} WHERE document = ${document}`);
    if (now === undefined || now.address !== row.address || now.address_cut !== row.address_cut) return "again";
    if (inTurn.length === 0) {
      records.forEach((record, place) => {
        if (record.ok || at.has(record.url)) return;
        runIn(
          tx,
          sql`INSERT INTO ${PART} (document, place, address, address_key, kind, why, reused) VALUES (${document}, ${place}, ${record.url}, ${keyOf(record.url)}, ${record.kind}, ${whyOf(record)}, 0) ON CONFLICT DO NOTHING`,
        );
      });
      notePage(tx, document, { coming: 0 });
    }
    runIn(
      tx,
      sql`INSERT INTO ${PAGE_PLAN} (document, base, charset, plan) VALUES (${document}, ${served.base}, ${charset}, ${written(planJson(plan))}) ON CONFLICT DO NOTHING`,
    );
    return plan;
  });
}

// An address cut back in the receipts of the arrivals that came at it, and of the files cut from them: each row is
// expunged and one with the shorter address takes its place at the same number, since a receipt is only ever added.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  expunge,
  type HoldInPlace,
  type HoldUnknown,
  joinTransaction,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  ContentAuthority,
  CutUnauthored,
  FetchSeen,
  Hop,
  OwnBrowser,
  Provenance,
  ReceiptCut,
  ReceivedSource,
} from "../contract.ts";
import { isCutBack } from "./address.ts";
import { hostOf, isUnprotected } from "./chain.ts";
import { Kernel, must, runIn } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { text } from "./rows.ts";
import { DIRECTIONS, RECEIPTS } from "./tables.ts";

const json = (value: unknown): string => canonicalJson(value as JsonValue);
const hopsOf = (row: Row): readonly Hop[] => JSON.parse(text(row, "hops")) as Hop[];

/** The address an arrival came at, a file's being its outermost container's; `null` for what was held in hand. */
function cameAt(row: Row): string | null {
  const locator = hopsOf(row)[Number(row.depth)]?.asserts.locator;
  return locator?.locator === "address" ? locator.address : null;
}

/** The receipts of the files cut from an arrival, at any depth, by the receipt each was built from. A row written before
 *  that was kept is known by its containers and its hops, which end in the arrival's own; one written before its
 *  containers were listed, by the hops alone. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function cutFrom(own: Transaction, arrival: Row): readonly Row[] {
  const hops = hopsOf(arrival);
  const chain = json(hops);
  const early = runIn(
    own,
    sql`SELECT * FROM ${RECEIPTS} AS r WHERE r.container_receipt IS NULL AND r.depth > ${arrival.depth ?? 0} AND (EXISTS (SELECT 1 FROM json_each(r.cut_from) AS j WHERE j.value = ${text(arrival, "document")}) OR coalesce(json_array_length(r.cut_from), 0) < r.depth)`,
  ).filter((row) => {
    const its = hopsOf(row);
    return its.length > hops.length && json(its.slice(-hops.length)) === chain;
  });
  const from = JSON.stringify([arrival, ...early].map((row) => Number(row.seq)));
  return runIn(
    own,
    sql`WITH RECURSIVE cut (seq) AS (SELECT value FROM json_each(${from}) UNION SELECT r.seq FROM cut AS c JOIN ${RECEIPTS} AS r ON r.container_receipt = c.seq) SELECT * FROM ${RECEIPTS} WHERE seq IN (SELECT seq FROM cut) AND seq <> ${arrival.seq ?? null} ORDER BY seq`,
  );
}

/** The source a row keeps once the address its chain came at is cut back. A browser's written before `unprotected` was
 *  asked is read by that address, which the shorter one may give over another scheme, so the row states it from now on. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
function sourceStated(row: Row, address: string): string | null {
  if (row.source === null) return null;
  const source = JSON.parse(text(row, "source")) as Pick<ReceivedSource, "source"> &
    Partial<Pick<OwnBrowser, "unprotected">>;
  return json(source.source === "own_browser" ? { unprotected: isUnprotected(address), ...source } : source);
}

/** The row with the shorter address in place of the one its chain came at, and of the one it was fetched from. Its own
 *  column names none any more, so that it is read at no address, unless what it came at was no longer than that. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function shortened(row: Row, address: string, kept: string): Row {
  const { write_order: _, ...held } = row;
  // A file cut from a container is located within the container's address, after `#`.
  const cut = (at: string): string =>
    at === address || at.startsWith(`${address}#`) ? kept + at.slice(address.length) : at;
  const fetch = row.fetch === null ? null : (JSON.parse(text(row, "fetch")) as FetchSeen);
  // An address that names no host stands whole where the origin's name does.
  const whole = [address, ...(fetch === null ? [] : [fetch.retrievedFrom])].filter((at) => hostOf(at) === at);
  const named = (who: Hop["who"]): Hop["who"] => (who !== null && whole.includes(who) ? kept : who);
  const hops = hopsOf(row).map((hop) => {
    const { locator } = hop.asserts;
    return {
      ...hop,
      who: named(hop.who),
      asserts:
        locator.locator === "address"
          ? { ...hop.asserts, locator: { ...locator, address: cut(locator.address) } }
          : hop.asserts,
    };
  });
  const authority = JSON.parse(text(row, "authority")) as ContentAuthority;
  return {
    ...held,
    source: sourceStated(row, address),
    hops: json(hops),
    fetch: fetch === null ? null : json({ ...fetch, retrievedFrom: kept }),
    authority: json(
      authority.status === "determined"
        ? { ...authority, issuer: named(authority.issuer) }
        : { ...authority, otherOrigins: [...new Set(authority.otherOrigins.map(named))] },
    ),
    address: address === kept ? (row.address ?? null) : null,
  };
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:p832q6 — No transaction spans two scopes
export function cutReceiptAddress(
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  { arrivals, kept, hold }: ReceiptCut,
): Outcome<true, CutUnauthored | HoldInPlace | HoldUnknown> {
  const own = joinTransaction(tx, Kernel.of(provenance).store);
  if (ctx.class !== "interface") return refuse("cut_unauthored");
  // Refused whether or not a receipt states the address, so that the act stands or falls alike in every place.
  if (hold.stands !== false) return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  for (const { document, at } of arrivals) {
    const came = runIn(own, sql`SELECT * FROM ${RECEIPTS} WHERE document = ${document} AND at = ${at} ORDER BY seq`);
    for (const arrival of came) {
      const address = cameAt(arrival);
      if (address === null) continue;
      if (!isCutBack(address, kept)) throw new TypeError("provenance: the address kept is not the receipt's cut back");
      for (const row of [arrival, ...cutFrom(own, arrival)]) {
        const its = cameAt(row);
        // A file cut back further by itself already keeps no more than it was left.
        if (its === null || !isCutBack(its, kept)) continue;
        const cut = shortened(row, its, kept);
        if (cut.hops === row.hops && cut.fetch === row.fetch && cut.authority === row.authority) continue;
        must(
          expunge(own, RECEIPTS, { seq: row.seq ?? null }, { ground: "confidential" }, ctx.caller, hold),
          "the expunging of a receipt's longer address",
        );
        must(append(own, RECEIPTS, cut), "a receipt's row with its address cut back");
        const seq = row.seq ?? null;
        const [varied] = runIn(own, sql`SELECT * FROM ${DIRECTIONS} WHERE seq = ${seq} AND varied IS NOT NULL`);
        if (varied === undefined) continue;
        // The found address differs from the longer one by a date or a number alone, so it tells what was cut.
        const { write_order: _, ...held } = varied;
        must(
          expunge(own, DIRECTIONS, { seq }, { ground: "confidential" }, ctx.caller, hold),
          "the expunging of the address a longer one was made from",
        );
        must(append(own, DIRECTIONS, { ...held, varied: null }), "a directing act's row with no address");
      }
    }
  }
  return accept(true);
}

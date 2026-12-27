// An address cut back in the receipts of the arrivals that came at it, of the files cut from them, and of the redacted
// copies given beside them that name it as a reason, and in the determinations made of any of these: each row is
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
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  ContentAuthority,
  CutUnauthored,
  FetchSeen,
  Hop,
  Provenance,
  ReceiptCut,
  ReceivedSource,
  Redacted,
} from "../contract.ts";
import { isCutBack, isSameAddress } from "./address.ts";
import { hostOf } from "./chain.ts";
import { Kernel, must, runIn } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { browserWhole, text } from "./rows.ts";
import { hopsWhole } from "./sources.ts";
import { DETERMINATIONS, DIRECTIONS, GIVERS, RECEIPTS } from "./tables.ts";

const json = (value: unknown): string => canonicalJson(value as JsonValue);
const hopsOf = (row: Row): readonly Hop[] => JSON.parse(text(row, "hops")) as Hop[];

/** The address an arrival came at, a file's being its outermost container's; `null` for what was held in hand. */
export function cameAt(row: Row): string | null {
  const locator = hopsOf(row)[Number(row.depth)]?.asserts.locator;
  return locator?.locator === "address" ? locator.address : null;
}

/** The receipts of the files cut from an arrival, at any depth, by the receipt each was built from. A row written before
 *  that was kept is known by its containers and its hops, which end in the arrival's own; one written before its
 *  containers were listed, by the hops alone. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function cutFrom(own: Transaction, arrival: Row): readonly Row[] {
  const whole = (row: Row) => hopsWhole((statement) => runIn(own, statement), row);
  const hops = whole(arrival);
  const chain = json(hops);
  const early = runIn(
    own,
    sql`SELECT * FROM ${RECEIPTS} AS r WHERE r.container_receipt IS NULL AND r.depth > ${arrival.depth ?? 0} AND (EXISTS (SELECT 1 FROM json_each(r.cut_from) AS j WHERE j.value = ${text(arrival, "document")}) OR coalesce(json_array_length(r.cut_from), 0) < r.depth)`,
  ).filter((row) => {
    const its = whole(row);
    return its.length > hops.length && json(its.slice(-hops.length)) === chain;
  });
  const from = JSON.stringify([arrival, ...early].map((row) => Number(row.seq)));
  return runIn(
    own,
    sql`WITH RECURSIVE cut (seq) AS (SELECT value FROM json_each(${from}) UNION SELECT r.seq FROM cut AS c JOIN ${RECEIPTS} AS r ON r.container_receipt = c.seq) SELECT * FROM ${RECEIPTS} WHERE seq IN (SELECT seq FROM cut) AND seq <> ${arrival.seq ?? null} ORDER BY seq`,
  );
}

/** The row with the shorter address in place of the one its chain came at, and of the one it was fetched from. Its own
 *  column names none any more, so that it is read at no address, unless what it came at was no longer than that. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function shortened(row: Row, address: string, kept: string): Row {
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
  // That a member's browser fetched it over http is said by the longer address alone in a row written before that was
  // asked, and the shorter one may be of another scheme.
  const source = row.source === null ? null : (JSON.parse(text(row, "source")) as ReceivedSource);
  return {
    ...row,
    source: source?.source === "own_browser" ? json(browserWhole(source, hopsOf(row))) : (row.source ?? null),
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

/** What a redacted copy's hop gives as its evidence, as `buildChain` writes it. */
type CopyEvidence = { readonly kind: "redacted_copy"; readonly removed: Redacted["removed"] };

/** The row of a receipt with each removal's reason as `cut` gives it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonsCut(row: Row, cut: (words: string) => string): Row {
  const hops = hopsOf(row).map((hop) => {
    const shown = JSON.parse(hop.evidence) as CopyEvidence | { readonly kind: "" };
    if (shown.kind !== "redacted_copy") return hop;
    const removed = shown.removed.map((one) => ({ ...one, reason: cut(one.reason) }));
    return { ...hop, evidence: json({ ...shown, removed }) };
  });
  return { ...row, hops: json(hops) };
}

/** The row of a member's determination with the issuer and each other origin as `cut` gives it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function determinationCut(row: Row, cut: (words: string) => string): Row {
  const origins = JSON.parse(text(row, "other_origins")) as readonly string[];
  return {
    ...row,
    issuer: row.issuer === null ? null : cut(text(row, "issuer")),
    other_origins: json([...new Set(origins.map(cut))]),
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
  // The number stays, and the store gives the new row an order of its own.
  const replace = (table: TableDeclaration, { write_order: _, ...row }: Row): void => {
    const removed = expunge(own, table, { seq: row.seq ?? null }, { ground: "confidential" }, ctx.caller, hold);
    must(removed, "the expunging of a row that kept a longer address");
    must(append(own, table, row), "a row with its address cut back");
  };
  // Read when each is reached, since a file given beside its container is cut with that one.
  function* given(): Generator<Row> {
    for (const { document, at } of arrivals)
      yield* runIn(own, sql`SELECT * FROM ${RECEIPTS} WHERE document = ${document} AND at = ${at} ORDER BY seq`);
  }
  const longer: string[] = [];
  const reached = new Map<string, Row>();
  const reach = (row: Row): Row => {
    reached.set(json([text(row, "document"), text(row, "capture")]), row);
    return row;
  };
  for (const arrival of given()) {
    const address = cameAt(arrival);
    if (address === null) continue;
    if (!isCutBack(address, kept)) throw new TypeError("provenance: the address kept is not the receipt's cut back");
    const fetched = arrival.fetch === null ? [] : [(JSON.parse(text(arrival, "fetch")) as FetchSeen).retrievedFrom];
    longer.push(...[address, ...fetched].filter((at) => at !== kept));
    for (const row of [arrival, ...cutFrom(own, arrival)].map(reach)) {
      const its = cameAt(row);
      // A file cut back further by itself already keeps no more than it was left.
      if (its === null || !isCutBack(its, kept)) continue;
      const seq = row.seq ?? null;
      const cut = shortened(row, its, kept);
      if (cut.hops !== row.hops || cut.fetch !== row.fetch || cut.authority !== row.authority) replace(RECEIPTS, cut);
      const [giver] = runIn(own, sql`SELECT * FROM ${GIVERS} WHERE seq = ${seq} AND name IS NOT NULL`);
      if (giver !== undefined && its !== kept && isSameAddress(text(giver, "name"), its))
        replace(GIVERS, { ...giver, name: kept });
      // The found address differs from the one made of it by a date or a number alone, so either tells the other: it
      // goes from a receipt that keeps its own address too, whose found one was the longer.
      const [varied] = runIn(own, sql`SELECT * FROM ${DIRECTIONS} WHERE seq = ${seq} AND varied IS NOT NULL`);
      if (varied !== undefined) replace(DIRECTIONS, { ...varied, varied: null });
    }
  }
  const wordsCut = (words: string): string => (longer.some((address) => isSameAddress(words, address)) ? kept : words);
  // What a redacted copy is reached by here is the caller's word: its original's receipt says nothing of it.
  for (const copy of given()) {
    if (cameAt(copy) !== null) continue;
    for (const row of [copy, ...cutFrom(own, copy)].map(reach)) {
      const cut = reasonsCut(row, wordsCut);
      if (cut.hops !== row.hops) replace(RECEIPTS, cut);
    }
  }
  for (const { document, capture } of reached.values()) {
    const made = sql`SELECT * FROM ${DETERMINATIONS} WHERE capture = ${capture ?? null} AND document = ${document ?? null} ORDER BY seq`;
    for (const row of runIn(own, made)) {
      const cut = determinationCut(row, wordsCut);
      if (cut.issuer !== row.issuer || cut.other_origins !== row.other_origins) replace(DETERMINATIONS, cut);
    }
  }
  return accept(true);
}

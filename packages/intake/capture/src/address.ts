// Addresses: the form two are compared in, and the history of one address as the arrivals here tell it.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AddressVersion } from "../contract.ts";
import { seenByAllWhoSee } from "./sight.ts";
import { type CaptureState, idOf } from "./state.ts";
import { ARRIVAL, DIGEST, DOCUMENT } from "./tables.ts";
import { msOf } from "./values.ts";

/** The form two addresses are compared in. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const keyOf = (address: string): string => normalizeAddress(address);

/** One document of an address: when it was first served there and last, or, where no source served it, when it came. */
export type Version = {
  readonly document: string;
  readonly capture: string;
  readonly seq: number;
  readonly by: AddressVersion["by"];
  readonly first: string;
  readonly last: string;
};

const RANK: Readonly<Record<string, number>> = { publisher: 0, archive: 1, stated: 2, no_address: 3 };

/** The documents a set of arrivals is of, each with when it was first and last served, the last served first. An
 *  arrival a source served outranks one a member only states. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
export function versionsOf(rows: readonly Row[]): readonly Version[] {
  const found = new Map<string, Version>();
  for (const row of rows) {
    const document = String(row.document);
    const by = String(row.served_by) as AddressVersion["by"];
    const at = String(row.served_at);
    const held = found.get(document);
    const served = (one: string) => one === "publisher" || one === "archive";
    if (held === undefined || (served(by) && !served(held.by))) {
      found.set(document, { document, capture: String(row.capture), seq: Number(row.seq), by, first: at, last: at });
      continue;
    }
    const ranked = (RANK[by] ?? 3) < (RANK[held.by] ?? 3) ? by : held.by;
    if (!served(by)) {
      if (!served(held.by)) found.set(document, { ...held, by: ranked });
      continue;
    }
    found.set(document, {
      ...held,
      by: ranked,
      first: msOf(at) < msOf(held.first) ? at : held.first,
      last: msOf(at) > msOf(held.last) ? at : held.last,
    });
  }
  return [...found.values()].sort((a, b) => msOf(b.last) - msOf(a.last) || b.seq - a.seq);
}

/** Every arrival at an address, whoever may see its document. One whose address was cut back is at none. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const arrivalsAt = (state: CaptureState, key: string): readonly Row[] =>
  state.rows(
    sql`SELECT a.*, d.capture, d.seq FROM ${ARRIVAL} a JOIN ${DOCUMENT} d ON d.document = a.document WHERE a.address_key = ${key} AND a.address_cut = 0 AND d.capture IS NOT NULL ORDER BY a.arrival`,
  );

/** Whether two documents say the same but for what is rebuilt on every response, and each may be compared with the
 *  other. */
// canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
export function sameText(state: CaptureState, one: string, other: string): boolean {
  if (one === other) return true;
  const rows = state.rows(sql`SELECT rendition, method FROM ${DIGEST} WHERE document IN (${one}, ${other})`);
  const [a, b] = rows;
  if (a === undefined || b === undefined || a.rendition !== b.rendition || a.method !== b.method) return false;
  return seenByAllWhoSee(state, one, other) || seenByAllWhoSee(state, other, one);
}

/** The documents the source served at a document's address after it last served that one, the last served first. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function newerThan(state: CaptureState, document: Id<string>): readonly Id<string>[] | null {
  const row = state.row(sql`SELECT address_key, address_cut FROM ${DOCUMENT} WHERE document = ${document}`);
  if (row === null || Number(row.address_cut) === 1) return null;
  if (row.address_key === null) return [];
  const versions = versionsOf(arrivalsAt(state, String(row.address_key)));
  const own = versions.find((version) => version.document === document);
  if (own === undefined) return null;
  const served = versions.filter(({ by }) => by === "publisher" || by === "archive");
  const newer: Id<string>[] = [];
  for (const [at, version] of served.entries()) {
    if (msOf(version.last) <= msOf(own.last) || version.document === document) break;
    // What was served just before it, the document asked about included where it is of no serving of its own.
    const next = served[at + 1];
    const before = next !== undefined && msOf(next.last) >= msOf(own.last) ? next : own;
    if (!sameText(state, version.document, before.document)) newer.push(idOf(version.document));
  }
  return newer;
}

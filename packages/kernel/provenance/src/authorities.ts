// The content authority of a document by itself, for the package that indexes it, and the feed of members'
// determinations.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { ContentAuthority, DeterminedPosition, Provenance } from "../contract.ts";
import { Kernel, pageSize, rows, shownAt, startingAfter } from "./kernel.ts";
import { determinationOf } from "./rows.ts";
import { DETERMINATIONS, RECEIPTS } from "./tables.ts";

// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export function authoritiesHeld(
  provenance: Provenance,
  documents: readonly { readonly document: Id<string>; readonly capture: Sha256Hex }[],
): readonly (ContentAuthority | null)[] {
  const kernel = Kernel.of(provenance);
  return documents.map(({ document, capture }) => {
    const [receipt] = rows(
      kernel,
      sql`SELECT seq, authority FROM ${RECEIPTS} WHERE capture = ${capture} AND document = ${document} ORDER BY seq DESC LIMIT 1`,
    );
    if (receipt === undefined) return null;
    const [made] = rows(
      kernel,
      sql`SELECT * FROM ${DETERMINATIONS} WHERE capture = ${capture} AND document = ${document} AND after_receipt >= ${Number(receipt.seq)} ORDER BY seq DESC LIMIT 1`,
    );
    return made === undefined
      ? (JSON.parse(String(receipt.authority)) as ContentAuthority)
      : determinationOf(made).authority;
  });
}

// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export function authoritiesRecorded(
  provenance: Provenance,
  { document, capture }: { readonly document: Id<string>; readonly capture: Sha256Hex },
): readonly ContentAuthority[] {
  const kernel = Kernel.of(provenance);
  const made = rows(
    kernel,
    sql`SELECT * FROM ${DETERMINATIONS} WHERE capture = ${capture} AND document = ${document} ORDER BY seq`,
  ).map(determinationOf);
  const receipts = rows(
    kernel,
    sql`SELECT seq, authority FROM ${RECEIPTS} WHERE capture = ${capture} AND document = ${document} ORDER BY seq`,
  );
  return receipts.flatMap(({ seq, authority }, at) => {
    const next = Number(receipts[at + 1]?.seq ?? Number.POSITIVE_INFINITY);
    const since = made.filter(({ afterReceipt }) => afterReceipt >= Number(seq) && afterReceipt < next);
    return [JSON.parse(String(authority)) as ContentAuthority, ...since.map((one) => one.authority)];
  });
}

export function authoritiesDetermined(
  provenance: Provenance,
  after: DeterminedPosition | null,
  limit: number,
): { readonly documents: readonly Id<string>[]; readonly next: DeterminedPosition | null } {
  const kernel = Kernel.of(provenance);
  const found = rows(
    kernel,
    sql`SELECT seq, document FROM ${DETERMINATIONS} WHERE seq > ${startingAfter(kernel, after)} ORDER BY seq LIMIT ${pageSize(limit)}`,
  );
  const last = found.at(-1);
  const next = last === undefined ? null : shownAt(kernel, Number(last.seq));
  // Without a position to go on from nothing is told, so that nothing is passed over.
  if (next === null) return { documents: [], next: after };
  return { documents: found.map(({ document }) => String(document) as Id<string>), next: next as DeterminedPosition };
}

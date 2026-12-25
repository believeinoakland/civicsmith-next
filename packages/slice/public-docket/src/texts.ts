// The texts this package holds itself, in pieces, each under the digest of the whole.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { add, type Kernel, text } from "./kernel.ts";
import { TEXTS } from "./tables.ts";
import { fromUtf8, utf8 } from "./utf8.ts";

/** The most bytes of a text one row holds: half of what the platform allows a value. */
export const PIECE_BYTES = 1_000_000;

/** A text with its bytes and digest. */
export type Written = { readonly text: string; readonly sha256: Sha256Hex; readonly bytes: number };

export const written = (given: string): Written => ({
  text: given,
  sha256: sha256(given),
  bytes: utf8(given).length,
});

/** Holds a text under its digest; one already held is left as it is. */
export function putText(kernel: Kernel, tx: Transaction, given: Written): void {
  if (kernel.one(sql`SELECT 1 AS held FROM ${TEXTS} WHERE sha256 = ${given.sha256} LIMIT 1`) !== null) return;
  const bytes = utf8(given.text);
  let piece = 0;
  for (let starts = 0; starts < bytes.length || piece === 0; ) {
    let ends = Math.min(starts + PIECE_BYTES, bytes.length);
    // A piece ends where a character does.
    while (ends < bytes.length && ((bytes[ends] ?? 0) & 0xc0) === 0x80) ends--;
    const held = fromUtf8(bytes.subarray(starts, ends));
    add(tx, TEXTS, {
      sha256: given.sha256,
      piece,
      starts,
      bytes: ends - starts,
      piece_sha256: sha256(held),
      text: held,
    });
    starts = ends;
    piece++;
  }
}

/** The text under a digest. One a row of this package names and that is not held is a defect. */
export function textOf(kernel: Kernel, digest: string): string {
  const pieces = kernel.rows(sql`SELECT text FROM ${TEXTS} WHERE sha256 = ${digest} ORDER BY piece`);
  if (pieces.length === 0) throw new Error("public-docket: a text it names is not held");
  return pieces.map((row) => text(row, "text")).join("");
}

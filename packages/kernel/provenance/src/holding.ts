// Whether a home holds its bytes. A document stays a home of the bytes that it came with after its file gave way to
// another, and by that they are known again; but it holds them no more. The record alone says which file stands, so it is
// worked out from there at each use and kept nowhere, and every reader of a home asks here.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { originalsOf } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Provenance } from "../contract.ts";
import { Kernel, rows } from "./kernel.ts";
import { text } from "./rows.ts";
import { REGISTER } from "./tables.ts";

/** Whether the document holds those bytes, of which it is a home. Of one the record holds live no more, the bytes it was
 *  a home of last are those that it held last: a file gives way to a copy that is registered after it. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function holdsBytes(kernel: Kernel, document: Id<string>, capture: Sha256Hex): boolean {
  const { now, gone } = originalsOf(kernel.hold, document);
  if (gone.length === 0) return true;
  if (now !== null) return now === capture;
  const [last] = rows(
    kernel,
    sql`SELECT capture FROM ${REGISTER} WHERE document = ${document} ORDER BY write_order DESC LIMIT 1`,
  );
  return last?.capture === capture;
}

/** The same of a row that names a home by its document and its capture. */
export const isHolding = (kernel: Kernel, row: Row): boolean =>
  holdsBytes(kernel, text(row, "document") as Id<string>, text(row, "capture") as Sha256Hex);

// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function isTeamsCopy(provenance: Provenance, document: Id<string>, capture: Sha256Hex): boolean {
  const kernel = Kernel.of(provenance);
  return originalsOf(kernel.hold, document).gone.length > 0 && holdsBytes(kernel, document, capture);
}

/** Whether a home that holds its bytes no more refuses them to another document of its sight, as one that holds them
 *  does. It does, so that bytes brought in again are answered as that document's. */
// canon:ep3cxn — Registering held bytes under a second document is refused by name
const EMPTIED_REFUSES: boolean = true;
export const refusesAnother = (kernel: Kernel, home: Row): boolean => EMPTIED_REFUSES || isHolding(kernel, home);

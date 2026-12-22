// The reader keeps its recovery notes as codes with their figures (`pages-missing:8:30`) so a note is said once and
// compared cheaply; they are stated as the contract's `Note` where an answer is made.

import type { BoundKey } from "@civicsmith/found-runtime-limits";
import type { Note } from "../contract.ts";

const PLAIN = new Set([
  "xref-reconstructed",
  "structure-reconstructed",
  "page-order-by-object-number",
  "objstm-undecodable",
  "encrypted",
  "form-stream-undecodable",
  "content-stream-undecodable",
  "text-extraction-error",
  "title-undecodable",
]);

/** One kept note as the contract states it, or null for one it does not know. */
function toNote(s: string): Note | null {
  if (PLAIN.has(s)) return { code: s } as Note;
  const [code, a, b, c] = s.split(":");
  if (code === "pages-missing") return { code, missing: Number(a), declared: Number(b) };
  if (code === "flate-trailing-bytes") return { code, bytes: Number(a) };
  if (code === "over-bound") return { code, key: `limit.pdf.${a}` as BoundKey, size: Number(b), bound: Number(c) };
  if (code === "stream-over-bound") return { code, key: a as BoundKey };
  return null;
}

/** The kept notes, each once, in the order first said. */
export function toNotes(notes: readonly string[]): Note[] {
  const out: Note[] = [];
  for (const s of new Set(notes)) {
    const n = toNote(s);
    if (n) out.push(n);
  }
  return out;
}

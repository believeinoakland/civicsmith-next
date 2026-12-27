// What a file is, asked of the registry's rows. Its leading bytes are asked first, then a container's own parts, and the declared type only where
// the bytes carry nothing that identifies them.

import {
  type Determined,
  decodeText,
  discriminate,
  hasZipMagic,
  type NotAZip,
  type PlainZip,
  type Source,
  type Undetermined,
} from "@civicsmith/found-formats-container";
import type { DeclaredAgrees, Detection } from "../contract.ts";
import { bareFile } from "./ole/bare.ts";
import { OLE_SIGNATURE, type Ole, openOle } from "./ole/index.ts";
import { carries, type Head, lettersIn } from "./openings.ts";
import {
  CLAIMED_UNDECODED,
  COMPOUND,
  COMPOUND_STREAMS,
  declaredAs,
  FLAVOURS,
  legacyOf,
  type Named,
  namedAs,
  OPENINGS,
  PLAIN_TEXT,
  SIGNATURES,
  type Signature,
  UNSIGNED,
  UNSIGNED_UNREAD,
} from "./registry.ts";
import { type FileSource, fileOf } from "./source.ts";

/** The bytes read from a file's start to tell what it is. */
export const HEAD_BYTES = 65_536;

// The share of characters no text holds (a control other than white space and escape, or one put for a byte the
// encoding cannot read) above which bytes are not text; a NUL is never one.
const NOT_TEXT_SHARE = 0.005;

/** The head as characters, and as text where it is one throughout. A head that is part of a longer file may end inside
 * a character, which is not held against it. */
function headOf(bytes: Uint8Array, cut: boolean): Head {
  const read = decodeText(bytes, { kind: "text" });
  if (!read.ok) return { bytes, characters: "", text: null };
  const characters = cut ? read.text.replace(/\uFFFD{1,3}$/, "") : read.text;
  let bad = 0;
  for (let i = 0; i < characters.length; i++) {
    const c = characters.charCodeAt(i);
    if (c === 0) return { bytes, characters, text: null };
    if ((c < 32 && !(c >= 9 && c <= 13) && c !== 27) || (c >= 127 && c < 160 && c !== 133) || c === 0xfffd) bad++;
  }
  const text = characters !== "" && bad <= characters.length * NOT_TEXT_SHARE ? characters : null;
  return { bytes, characters, text };
}

const nameOf = (n: Named): Named => ("format" in n ? { format: n.format } : { unread: n.unread });

/** The signature a file's first bytes carry. */
const signatureOf = (bytes: Uint8Array): Signature | undefined =>
  SIGNATURES.find((s) => carries(bytes, s.bytes, s.at) && (s.holds?.(bytes) ?? true));

/** What a file's first bytes name, or null, and then the text they are, or null. `declared` only tells one legacy
 * office kind from another. */
export function readHead(
  bytes: Uint8Array,
  cut: boolean,
  declared: Named | null,
): { readonly named: Named | null; readonly text: string | null } {
  const signature = signatureOf(bytes);
  if (signature !== undefined) {
    const legacy = signature.kindDeclared ? legacyOf(declared) : null;
    return { named: legacy === null ? nameOf(signature) : { unread: legacy }, text: null };
  }
  const head = headOf(bytes, cut);
  for (const o of OPENINGS) if (o.opens(head)) return { named: nameOf(o), text: null };
  return { named: null, text: head.text };
}

/** What a ZIP is told from its own parts. */
export type Told = Determined | PlainZip | Undetermined | NotAZip | null;

/** What the container's own parts say it is, or null when the source did not give its bytes. */
export async function tellContainer(file: FileSource): Promise<Told> {
  const told = await discriminate(file.source, FLAVOURS);
  if (told.ok ? "cause" in told && told.cause === "source-unreadable" : told.code === "source-unreadable") return null;
  return told;
}

/** What a compound file is, by what its root holds. */
export function tellCompound(ole: Ole): Named {
  return nameOf(COMPOUND_STREAMS.find(({ stream }) => ole.find(stream)?.kind === "stream") ?? COMPOUND);
}

/** A file whose first bytes say that it is Word's or Excel's from before they wrote compound files, as one of a single
 * stream; null for any other. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export function openBare(source: Source, head: Uint8Array): Ole | null {
  const told = signatureOf(head);
  if (told === undefined || !("format" in told)) return null;
  const held = COMPOUND_STREAMS.find((s) => "format" in s && s.format === told.format);
  const file = held === undefined ? null : fileOf(source);
  return held === undefined || file === null ? null : bareFile(file, held.stream);
}

/** What kind of a plain text one is by its first lines: a file of letters, or null for any other. */
export const variantOfText = (is: Named, text: string): string | null =>
  "format" in is && is.format === "text" ? lettersIn(text) : null;

const same = (a: Named, b: Named): boolean =>
  "format" in a ? "format" in b && a.format === b.format : "unread" in b && a.unread === b.unread;

// A file too old or too damaged for its format's reader is still what it was declared to be.
const agrees = (found: Named, declared: Named | null): DeclaredAgrees => {
  if (declared === null) return "none";
  const legacy = legacyOf(declared);
  return same(found, declared) || (legacy !== null && same(found, { unread: legacy })) ? "same" : "other";
};

/** Tells what a file is. */
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:3tzrdt — A file's name is not evidence of a document's kind
export async function detectFormat(source: Source, declaredType: string | null): Promise<Detection> {
  const file = fileOf(source);
  if (file === null) return { ok: false, code: "source-unreadable" };
  if (file.size === 0) return { ok: false, code: "empty" };
  const head = await file.read(0, HEAD_BYTES);
  if (head === null) return { ok: false, code: "source-unreadable" };
  const declared = declaredAs(declaredType);
  const answer = (found: Named, by: "signature" | "parts" | "declared-type" | "content", variant: string | null) =>
    "format" in found
      ? ({ ok: true, format: found.format, variant, by, declared: agrees(found, declared) } as const)
      : ({ ok: true, format: null, unread: found.unread, by, declared: agrees(found, declared) } as const);

  const { named, text } = readHead(head, file.size > head.length, declared);
  if (named !== null && carries(head, OLE_SIGNATURE)) {
    const ole = await openOle(file.source);
    if (ole.ok) return answer(tellCompound(ole), "parts", null);
    if (ole.code === "source-unreadable") return { ok: false, code: "source-unreadable" };
    // One too damaged to look into is what it is declared to be.
  }
  if (named !== null) return answer(named, "signature", null);
  if (hasZipMagic(head)) {
    const told = await tellContainer(file);
    if (told === null) return { ok: false, code: "source-unreadable" };
    if (!told.ok || "code" in told) return { ok: false, code: "format-undetermined", detail: told.code };
    const found = namedAs(told.format);
    if (found !== null) return answer(found, "parts", "variant" in told ? told.variant : null);
  }
  return byDeclaration(declared, text, answer) ?? { ok: false, code: "format-undetermined", detail: "no-evidence" };
}

// The bytes carry no signature. A type whose bytes would carry one is not claimed for them, whatever is declared: a
// text declared as a workbook is a text. So is a table of values declared as plain text: its bytes never say that it is
// one, and prose wears its shape.
// canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
function byDeclaration<A>(
  declared: Named | null,
  text: string | null,
  answer: (found: Named, by: "declared-type" | "content", variant: string | null) => A,
): A | null {
  const variantOf = (found: Named) => (text === null ? null : variantOfText(found, text));
  if (declared !== null && "format" in declared && UNSIGNED.has(declared.format))
    if (text !== null || CLAIMED_UNDECODED.has(declared.format))
      return answer(declared, "declared-type", variantOf(declared));
  if (text !== null)
    return declared !== null && "unread" in declared && UNSIGNED_UNREAD.has(declared.unread)
      ? answer(declared, "declared-type", null)
      : answer(PLAIN_TEXT, "content", variantOf(PLAIN_TEXT));
  // Office files older than the compound file carry no signature of their own; the declared kind is all that names them.
  const legacy = legacyOf(declared);
  return legacy === null ? null : answer({ unread: legacy }, "declared-type", null);
}

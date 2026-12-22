// The register: which document is the one home of each captured byte sequence, written in the caller's transaction;
// the home as a caller may see it; and whether a capture held in parts has every part.

import { boundOf } from "@civicsmith/found-runtime-limits";
import { canonicalJson, type Id, type Outcome, parseSha256, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  joinTransaction,
  type Row,
  read,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  DocumentUnknown,
  Homed,
  HomeHeld,
  HomeUndetermined,
  NewHome,
  Part,
  PartReader,
  PartsMalformed,
  PartsMissing,
  PartsSound,
  PartsUndetermined,
  Provenance,
  RegisteredHome,
  RowUnreadable,
  SameHome,
  Unregistered,
} from "../contract.ts";
import { documentProject, Kernel, must, rows, runIn, seenBy, visible } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { listingOf } from "./rows.ts";
import { PARTS, REGISTER } from "./tables.ts";

/** The most bytes read to verify one part: the platform's bound for verifying a part. */
export const PART_VERIFY_BYTES: number = boundOf("provenance", "part_verify_bytes");

// Whether the parts are numbered 0, 1, 2 and so on without a gap, each with its own digest and some bytes.
function partsWellFormed(parts: readonly Part[]): boolean {
  const positions = new Set<number>();
  for (const part of parts) {
    if (!Number.isSafeInteger(part.index) || part.index < 0 || part.index >= parts.length) return false;
    if (!Number.isSafeInteger(part.bytes) || part.bytes <= 0 || !parseSha256(part.sha256).ok) return false;
    positions.add(part.index);
  }
  return positions.size === parts.length;
}

// The row a capture's home is held in, read in the transaction.
const homeRow = (own: Transaction, capture: Sha256Hex): Row | undefined =>
  runIn(own, sql`SELECT * FROM ${REGISTER} WHERE capture = ${capture}`)[0];

/** The statement reading the last list of parts a capture's home stated. */
export const lastListing = (capture: Sha256Hex): Statement =>
  sql`SELECT * FROM ${PARTS} WHERE capture = ${capture} ORDER BY listing DESC LIMIT 1`;

/** The last list of parts, from what `lastListing` read, and its number (0 when none was stated): no parts for bytes
 *  held whole. */
export function lastParts(found: readonly Row[]): { readonly listing: number; readonly parts: readonly Part[] } {
  const [last] = found;
  return last === undefined ? { listing: 0, parts: [] } : listingOf(last);
}

// A list of parts in order, as its row holds it.
const listed = (parts: readonly Part[]): string =>
  canonicalJson(
    [...parts]
      .sort((a, b) => a.index - b.index)
      .map((part) => ({ sha256: part.sha256, bytes: part.bytes, index: part.index })),
  );

// A row naming any other document refuses, whether or not that document still resolves. The home's own registration
// appends its parts as a new listing when they differ from the last, so the parts read are always the last stated.
// canon:h8jrre — A grade upgrade in a provenance register is an accretive add
// canon:p832q6 — No transaction spans two scopes
// canon:jar177 — The register is keyed by the bytes, and a capture has one home
// canon:tm1shf — Registering the same document again is not refused, a purged home registers afresh, and only proven moves are repaired
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function registerBytes(
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  parts: readonly Part[],
): Outcome<NewHome | SameHome, HomeHeld | DocumentUnknown | PartsMalformed, { readonly holder?: Id<string> }> {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  if (!partsWellFormed(parts)) return refuse("parts_malformed");
  const seen = documentProject(kernel, ctx, document);
  if (seen === null) return refuse("document_unknown");
  const held = homeRow(own, capture);
  if (held !== undefined && held.document !== document) return homeHeld(kernel, ctx, held);
  const at = kernel.now();
  if (held === undefined) {
    must(
      append(own, REGISTER, { capture, document, project: seen.project, restricted_to: seen.restrictedTo, at }),
      "a register row",
    );
  }
  const previous = lastParts(runIn(own, lastListing(capture)));
  if (listed(previous.parts) !== listed(parts)) {
    must(
      append(own, PARTS, { capture, listing: previous.listing + 1, parts: listed(parts), document }),
      "a list of parts",
    );
  }
  return accept(held === undefined ? { registered: "home" } : { registered: "revision" });
}

// The refusal of a second home, naming the holder only to a caller who may see it.
// canon:ep3cxn — Registering held bytes under a second document is refused by name
function homeHeld(
  kernel: Kernel,
  ctx: CallContext,
  held: Row,
): Outcome<never, HomeHeld, { readonly holder?: Id<string> }> {
  const holder = typeof held.document === "string" ? (held.document as Id<string>) : null;
  const seen = holder === null ? null : documentProject(kernel, ctx, holder);
  return holder !== null && seen !== null ? refuse("home_held", { holder }) : refuse("home_held");
}

// canon:jar177 — The register is keyed by the bytes, and a capture has one home
// canon:ep3cxn — Registering held bytes under a second document is refused by name
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function homeOf(
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
): Homed | Unregistered | HomeUndetermined {
  const kernel = Kernel.of(provenance);
  const held = heldRow(kernel, capture);
  if (!("row" in held)) return held;
  const { row, document, project } = held;
  if (!visible(ctx.sight, project) || !seenBy(kernel, ctx)(row)) return { home: "held", document: null };
  return documentProject(kernel, ctx, document) === null
    ? { home: "undetermined", reason: "home_unresolved" }
    : { home: "held", document };
}

// canon:jar177 — The register is keyed by the bytes, and a capture has one home
export function registeredHome(
  provenance: Provenance,
  capture: Sha256Hex,
): RegisteredHome | Unregistered | UnreadableRow {
  const held = heldRow(Kernel.of(provenance), capture);
  return "row" in held ? { home: "held", document: held.document } : held;
}

type UnreadableRow = { readonly home: "undetermined"; readonly reason: RowUnreadable };

// The register's row for the bytes, with the document and the project it names.
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
function heldRow(
  kernel: Kernel,
  capture: Sha256Hex,
):
  | { readonly row: Row; readonly document: Id<string>; readonly project: string | null }
  | Unregistered
  | UnreadableRow {
  const found = read(kernel.store, sql`SELECT * FROM ${REGISTER} WHERE capture = ${capture}`);
  if (!found.ok) return { home: "undetermined", reason: "row_unreadable" };
  const [row] = found.value;
  if (row === undefined) return { home: "unregistered" };
  const { document, project } = row;
  if (typeof document !== "string" || document === "" || (project !== null && typeof project !== "string"))
    return { home: "undetermined", reason: "row_unreadable" };
  return { row, document: document as Id<string>, project };
}

// What one part's read through the reader shows: present when the bytes read are its own, missing when none are held
// or the bytes held are other bytes, undetermined when the reader cannot tell or the part is larger than the bound.
async function partHeld(reader: PartReader, part: Part): Promise<"present" | "missing" | "undetermined"> {
  if (part.bytes > PART_VERIFY_BYTES) return "undetermined";
  const found = await reader(part.sha256, PART_VERIFY_BYTES);
  if (found.read === "absent") return "missing";
  if (found.read === "undetermined") return "undetermined";
  return found.bytes.byteLength === part.bytes && sha256(found.bytes) === part.sha256 ? "present" : "missing";
}

// canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export async function partsHeld(
  provenance: Provenance,
  reader: PartReader,
  capture: Sha256Hex,
): Promise<PartsSound | PartsMissing | PartsUndetermined | Unregistered> {
  const kernel = Kernel.of(provenance);
  const { parts } = lastParts(rows(kernel, lastListing(capture)));
  if (parts.length === 0) return { home: "unregistered" };
  const missing: Part[] = [];
  let undetermined = 0;
  for (const part of parts) {
    const held = await partHeld(reader, part);
    if (held === "missing") missing.push(part);
    else if (held === "undetermined") undetermined++;
  }
  if (missing.length > 0) return { parts: "missing", missing, undetermined };
  return undetermined > 0 ? { parts: "undetermined", undetermined } : { parts: "sound" };
}

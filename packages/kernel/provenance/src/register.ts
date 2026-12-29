// The register: which documents are the homes of each captured byte sequence, one of each sight, written in the
// caller's transaction; the homes as a caller may see them; and whether a capture held in parts has every part.

import { boundOf } from "@civicsmith/found-runtime-limits";
import { canonicalJson, type Id, type Outcome, parseSha256, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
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
  RegisteredHomesUnread,
  SameHome,
  Unregistered,
} from "../contract.ts";
import { holdsBytes, isHolding, refusesAnother } from "./holding.ts";
import { documentProject, Kernel, limitedNow, must, openNow, rows, runIn, seenBy, visible } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { listingOf } from "./rows.ts";
import { PARTS, RECEIPTS, REGISTER } from "./tables.ts";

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

// The rows of a capture's homes, the first registered first, read in the transaction.
const homeRows = (own: Transaction, capture: Sha256Hex): readonly Row[] =>
  runIn(own, sql`SELECT * FROM ${REGISTER} WHERE capture = ${capture} ORDER BY write_order`);

/** The statement reading the last list of parts a home of the capture stated. */
export const lastListing = (capture: Sha256Hex, document: string): Statement =>
  sql`SELECT * FROM ${PARTS} WHERE capture = ${capture} AND document = ${document} ORDER BY listing DESC LIMIT 1`;

/** The last list of parts, from what `lastListing` read: none for bytes held whole. */
export function lastParts(found: readonly Row[]): readonly Part[] {
  const [last] = found;
  return last === undefined ? [] : listingOf(last).parts;
}

// A list of parts in order, as its row holds it.
const listed = (parts: readonly Part[]): string =>
  canonicalJson(
    [...parts]
      .sort((a, b) => a.index - b.index)
      .map((part) => ({ sha256: part.sha256, bytes: part.bytes, index: part.index })),
  );

// The member a limited document is registered for: the one named, else the caller of a member's own call.
function broughtInBy(ctx: CallContext, named: Actor | undefined): Actor {
  if (named !== undefined) return named;
  if (ctx.class === "interface" && ctx.session !== null) return ctx.caller;
  throw new TypeError("provenance: a document limited to projects is registered for the member who brought it in");
}

// The member a limited home was registered for; for a row that names none, the member whose own call its first receipt
// was recorded in, or `null` where there is no such receipt.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function broughtIn(own: Transaction, row: Row): unknown {
  if (row.brought_by !== null) return row.brought_by;
  const [first] = runIn(
    own,
    sql`SELECT by_actor FROM ${RECEIPTS} WHERE capture = ${row.capture as string} AND document = ${row.document as string} AND class = 'interface' ORDER BY seq LIMIT 1`,
  );
  return first?.by_actor ?? null;
}

// Whether a home's row is of the sight given: open to the team now, as the document registering is; or limited now, to
// the same projects, those it was shared with since among them, and brought in by the same member.
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function ofSight(
  kernel: Kernel,
  own: Transaction,
  ctx: CallContext,
  row: Row,
  limited: readonly string[] | null,
  broughtBy: Actor | null,
): boolean {
  if (limited === null) return openNow(kernel, ctx, row);
  const held = row.project === null ? limitedNow(kernel, row.document) : [String(row.project)];
  if (held === null || canonicalJson(held) !== canonicalJson(limited)) return false;
  return broughtIn(own, row) === broughtBy;
}

// A row of the same sight naming any other document refuses, whether or not that document still resolves. A home's own
// registration appends its parts as a new listing when they differ from its last, so the parts read are always the last
// it stated.
// canon:h8jrre — A grade upgrade in a provenance register is an accretive add
// canon:p832q6 — No transaction spans two scopes
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:tm1shf — Registering the same document again is not refused, a purged home registers afresh, and only proven moves are repaired
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function registerBytes(
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  parts: readonly Part[],
  broughtBy?: Actor,
): Outcome<NewHome | SameHome, HomeHeld | DocumentUnknown | PartsMalformed, { readonly holder?: Id<string> }> {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  if (!partsWellFormed(parts)) return refuse("parts_malformed");
  const seen = documentProject(kernel, ctx, document);
  if (seen === null) return refuse("document_unknown");
  const homes = homeRows(own, capture);
  const known = homes.some((row) => row.document === document);
  const at = kernel.now();
  if (!known) {
    const limited = seen.project === null ? limitedNow(kernel, document) : [seen.project];
    const member = limited === null ? null : broughtInBy(ctx, broughtBy);
    const held = homes.find((row) => refusesAnother(kernel, row) && ofSight(kernel, own, ctx, row, limited, member));
    if (held !== undefined) return homeHeld(kernel, ctx, held);
    must(
      append(own, REGISTER, {
        capture,
        document,
        project: seen.project,
        restricted_to: seen.restrictedTo,
        brought_by: member,
        at,
      }),
      "a register row",
    );
  }
  if (listed(lastParts(runIn(own, lastListing(capture, document)))) !== listed(parts)) {
    const [last] = runIn(
      own,
      sql`SELECT coalesce(max(listing), 0) AS listing FROM ${PARTS} WHERE capture = ${capture}`,
    );
    must(
      append(own, PARTS, { capture, listing: Number(last?.listing) + 1, parts: listed(parts), document }),
      "a list of parts",
    );
  }
  return accept(known ? { registered: "revision" } : { registered: "home" });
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

const textOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";

/** The homes found, and which of them hold the bytes no more. */
const homed = (kernel: Kernel, capture: Sha256Hex, documents: Homed["documents"], unresolved: number): Homed => ({
  ...{ home: "held", documents, unresolved },
  emptied: documents.filter((document) => !holdsBytes(kernel, document, capture)),
});

// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function homesOf(
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
): Homed | Unregistered | HomeUndetermined {
  const kernel = Kernel.of(provenance);
  const found = read(kernel.store, sql`SELECT * FROM ${REGISTER} WHERE capture = ${capture} ORDER BY write_order`);
  if (!found.ok) return { home: "undetermined", reason: "row_unreadable" };
  const seen = seenBy(kernel, ctx);
  const documents: Id<string>[] = [];
  const unresolved: HomeUndetermined["reason"][] = [];
  for (const row of found.value) {
    const { document, project, restricted_to: restricted } = row;
    // A row of a home the call may not see is not told of, whether or not it reads.
    if (!visible(ctx.sight, project as string | null) || !seen(row)) continue;
    if (typeof document !== "string" || document === "" || !textOrNull(project) || !textOrNull(restricted)) {
      unresolved.push("row_unreadable");
    } else if (documentProject(kernel, ctx, document as Id<string>) === null) {
      unresolved.push("home_unresolved");
    } else {
      documents.push(document as Id<string>);
    }
  }
  const [first, ...rest] = documents;
  if (first !== undefined) return homed(kernel, capture, [first, ...rest], unresolved.length);
  const [reason] = unresolved;
  return reason === undefined ? { home: "unregistered" } : { home: "undetermined", reason };
}

// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function registeredHomes(
  provenance: Provenance,
  capture: Sha256Hex,
): Homed | Unregistered | RegisteredHomesUnread {
  const kernel = Kernel.of(provenance);
  const found = read(
    kernel.store,
    sql`SELECT document FROM ${REGISTER} WHERE capture = ${capture} ORDER BY write_order`,
  );
  if (!found.ok) return { home: "undetermined", reason: "row_unreadable" };
  if (found.value.length === 0) return { home: "unregistered" };
  const [first, ...rest] = found.value.flatMap(({ document }) =>
    typeof document === "string" && document !== "" ? [document as Id<string>] : [],
  );
  return first === undefined
    ? { home: "undetermined", reason: "row_unreadable" }
    : homed(kernel, capture, [first, ...rest], found.value.length - rest.length - 1);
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

// Whether every part of one list is held, each read through the reader.
async function listHeld(
  reader: PartReader,
  parts: readonly Part[],
): Promise<PartsSound | PartsMissing | PartsUndetermined> {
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

// The lists of parts that the homes which hold the capture last stated, each once, the last stated first; none from a home
// that holds the bytes whole.
function partsStated(kernel: Kernel, capture: Sha256Hex): readonly (readonly Part[])[] {
  const lists = new Map<string, readonly Part[]>();
  for (const row of rows(
    kernel,
    sql`SELECT * FROM ${PARTS} AS p WHERE capture = ${capture} AND listing = (SELECT max(listing) FROM ${PARTS} AS q WHERE q.capture = p.capture AND q.document = p.document) ORDER BY listing DESC`,
  )) {
    const { parts } = listingOf(row);
    if (parts.length > 0 && isHolding(kernel, row)) lists.set(listed(parts), parts);
  }
  return [...lists.values()];
}

// canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export async function partsHeld(
  provenance: Provenance,
  reader: PartReader,
  capture: Sha256Hex,
): Promise<PartsSound | PartsMissing | PartsUndetermined | Unregistered> {
  let answer: PartsMissing | PartsUndetermined | null = null;
  for (const parts of partsStated(Kernel.of(provenance), capture)) {
    const held = await listHeld(reader, parts);
    if (held.parts === "sound") return held;
    if (answer === null || (answer.parts === "missing" && held.parts === "undetermined")) answer = held;
  }
  return answer ?? { home: "unregistered" };
}

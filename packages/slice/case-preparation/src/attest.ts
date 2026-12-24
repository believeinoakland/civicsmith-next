// What outside the team vouches for a document's copy, as a case may show it: a timestamp, picked by how it was asked
// for and never by its date, and a public archive's copy. Of a document that travels as another file than its own, only
// a timestamp over its sealed fingerprint may be shown, which is asked for and kept here.
import { attestationsOf, type TimestampHeld, timestampToken } from "@civicsmith/intake-fetch";
import type { TimestampsShown } from "@civicsmith/intake-sources";
import { compareInstants, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { Lacking, LeavesOut } from "../contract.ts";
import type { Shelf } from "./state.ts";
import { LEFT_OUT, OWN_STAMP, STAMP_OWED } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** A timestamp as a case may show it. */
export type Stamp = { readonly service: string; readonly states: Instant; readonly token: Sha256Hex };
export type ArchiveCopy = { readonly service: string; readonly copy: string; readonly at: Instant };

export type Vouched = {
  /** Every one that may be shown, the earliest first. */
  readonly stamps: readonly Stamp[];
  /** Whether one is held that may not be shown, or is over the file itself. */
  readonly hasOther: boolean;
  readonly archives: readonly ArchiveCopy[];
  readonly archiveOwed: boolean;
  /** Whether one of a day's end is still to be asked for. */
  readonly waits: Instant | "waits" | null;
};

const isStamp = (one: { readonly kind: string; readonly outcome: string }): one is TimestampHeld =>
  one.kind === "timestamp" && one.outcome === "held";

/** Which timestamps may be shown: any; one of a day's end alone; or one asked for an arrival no person gave, or by a
 *  member's later act, no earlier than an instant. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
function mayShow({ asked, arrival, at }: TimestampHeld, which: TimestampsShown): boolean {
  if (which === "any") return true;
  if (which === "day_end") return asked === "day_end";
  const isOfNobody = arrival === "not_given" || (arrival === null && asked === "later");
  return isOfNobody && compareInstants(at, which.since) >= 0;
}

/** What vouches for a capture, of which a case states either its own fingerprint or a sealed one. */
export function vouchedFor(
  shelf: Shelf,
  ctx: CallContext,
  of: { readonly document: Id<string>; readonly capture: Sha256Hex; readonly sealed: Sha256Hex | null },
  which: TimestampsShown,
): Vouched {
  const read = attestationsOf(shelf.state.given.fetching, ctx, of.capture);
  const attempts = read.ok ? read.value.attempts : [];
  const held = attempts.filter(isStamp).filter((one) => one.states !== null);
  const own = held
    .filter((one) => mayShow(one, which))
    .map(({ service, states, token }): Stamp => ({ service, states: states as Instant, token }));
  const kept = keptStamps(shelf, of.document, of.sealed ?? of.capture, which);
  const stamps = [...(of.sealed === null ? own : []), ...kept].sort((a, b) => compareInstants(a.states, b.states));
  const due = owedHere(shelf, of.document);
  const isOwed = read.ok && read.value.owed.includes("day_end_timestamp");
  return {
    stamps,
    hasOther: held.length > 0 && (of.sealed !== null || own.length < held.length),
    archives: attempts.flatMap((one) =>
      one.kind === "archive_save" && one.outcome === "held"
        ? [{ service: one.service, copy: one.copy, at: one.at }]
        : [],
    ),
    archiveOwed: read.ok && read.value.owed.includes("archive_save"),
    waits: due ?? (of.sealed === null && isOwed && which !== "any" ? "waits" : null),
  };
}
/** The timestamps asked for here over one fingerprint. Each was asked for by a member's later act, or at a day's end. */
function keptStamps(shelf: Shelf, document: string, over: Sha256Hex, which: TimestampsShown): readonly Stamp[] {
  return shelf
    .rows(
      sql`SELECT service, states, token, asked FROM ${OWN_STAMP} WHERE project = ${shelf.project} AND document = ${document} AND over = ${over}`,
    )
    .filter(({ asked }) => which === "any" || typeof which === "object" || asked === "day_end")
    .map((row) => ({
      service: String(row.service),
      states: String(row.states) as Instant,
      token: String(row.token) as Sha256Hex,
    }));
}
export const owedHere = (shelf: Shelf, document: string): Instant | null =>
  textOrNull<Instant>(
    shelf.row(sql`SELECT due FROM ${STAMP_OWED} WHERE project = ${shelf.project} AND document = ${document}`)?.due,
  );

/** The bytes of a timestamp a case shows: one kept here, over a sealed fingerprint, or one of the capture's own. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
export function tokenOf(
  shelf: Shelf,
  ctx: CallContext,
  { document, capture }: { readonly document: Id<string>; readonly capture: Sha256Hex },
  token: Sha256Hex,
): Uint8Array | null {
  const kept = shelf.row(
    sql`SELECT bytes FROM ${OWN_STAMP} WHERE project = ${shelf.project} AND document = ${document} AND token = ${token}`,
  );
  if (kept !== null) return fromBase64(String(kept.bytes));
  const read = timestampToken(shelf.state.given.fetching, ctx, capture, token);
  return read.ok ? read.value : null;
}

export const leftOutOf = (shelf: Shelf, draft: string, document: string): ReadonlySet<LeavesOut> =>
  new Set(
    shelf
      .rows(
        sql`SELECT what FROM ${LEFT_OUT} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document}`,
      )
      .map(({ what }) => String(what) as LeavesOut),
  );

/** What a case lacks of what would confirm a copy from outside: the second is asked only of what came from an address. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const lacksOf = (stated: {
  readonly origin: string | null;
  readonly attestations: readonly { readonly by: string }[];
}): readonly Lacking[] => [
  ...(stated.attestations.some(({ by }) => by === "timestamp") ? [] : ["timestamp" as const]),
  ...(stated.origin === null || stated.attestations.some(({ by }) => by === "archive")
    ? []
    : ["archive_save" as const]),
];

declare const btoa: (text: string) => string;
declare const atob: (text: string) => string;
export const toBase64 = (bytes: Uint8Array): string => {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
};
const fromBase64 = (text: string): Uint8Array => Uint8Array.from(atob(text), (one) => one.charCodeAt(0));

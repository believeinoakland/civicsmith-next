// Reading provenance's own rows back into the contract's shapes. The rows are written only by this package, so a row
// that does not read back is a defect and throws, save the register's, which `homeOf` answers as unreadable.
import type { Id, Instant, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type {
  AuthorityRaised,
  ContentAuthority,
  DirectingAct,
  DirectingActKind,
  EvidenceClass,
  Fetch,
  FetchSeen,
  Hop,
  Observation,
  Part,
  RaisedPosition,
  Receipt,
  ReceivedSource,
} from "../contract.ts";
import { DIRECTIONS, GIVERS } from "./tables.ts";

/** A receipt as its row holds it: the receipt, its number, the project its document is recorded under, and how many
 *  containers it lies inside. How it was fetched is kept apart from the receipt, naming the act that directed it, so no
 *  held receipt is answered to a caller before `receiptSeen` has judged that act. */
export type HeldReceipt = {
  readonly seq: number;
  readonly project: Id<string> | null;
  readonly depth: number;
  readonly fetch: Fetch | null;
  readonly receipt: Omit<Receipt, "fetch">;
};

/** A text column of a row, or a defect. */
export const text = (row: Row, column: string): string => {
  const value = row[column];
  if (typeof value !== "string") throw new Error(`provenance: a row's ${column} is not text`);
  return value;
};

const whole = (row: Row, column: string): number => {
  const value = row[column];
  const number = typeof value === "bigint" ? Number(value) : value;
  if (typeof number !== "number" || !Number.isSafeInteger(number)) {
    throw new Error(`provenance: a row's ${column} is not a whole number`);
  }
  return number;
};

/** The project a row names, or `null` for a team-wide document. */
export const projectOf = (row: Row): Id<string> | null =>
  row.project === null || row.project === undefined ? null : (text(row, "project") as Id<string>);

const jsonOrNull = (row: Row, column: string): unknown => {
  const value = row[column];
  return value === null || value === undefined ? null : JSON.parse(text(row, column));
};

const frozen = <T>(value: T): T => {
  if (typeof value === "object" && value !== null) {
    for (const inner of Object.values(value)) frozen(inner);
    Object.freeze(value);
  }
  return value;
};

/** What a receipt's own row withholds: the giver's name and the custody notes of what they gave, and the act that
 *  directed its fetch; each `null` when it has none. */
export type Withheld = {
  readonly giver: { readonly name: string; readonly custody: string | null } | null;
  readonly direction: DirectingAct | null;
};

const isInHand = (hop: Hop): boolean => hop.asserts.locator.locator === "in_hand";

/** Splits what a receipt holds into what its own row keeps, as JSON values, and what that row withholds. In a chain
 *  someone's giving begins, the last hop is the giver's, and every locator in hand carries the custody notes of what
 *  they gave. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function withholding(held: {
  readonly fetch: Fetch | null;
  readonly source: ReceivedSource | null;
  readonly hops: readonly Hop[];
}): {
  readonly kept: { readonly fetch: JsonValue; readonly source: JsonValue; readonly hops: JsonValue };
  readonly withheld: Withheld;
} {
  const { fetch, source, hops } = held;
  const direction = fetch !== null && fetch.directedBy.directed === "act" ? fetch.directedBy : null;
  const fetchKept = direction === null ? fetch : { ...fetch, directedBy: { directed: "standing_intent" } };
  if (source === null || source.source === "own_browser") {
    return {
      kept: { fetch: fetchKept as JsonValue, source, hops: hops as unknown as JsonValue },
      withheld: { giver: null, direction },
    };
  }
  const inHand = hops.map((hop) => hop.asserts.locator).find((locator) => locator.locator === "in_hand");
  const hopsKept = hops.map((hop, i) => ({
    ...hop,
    who: i === hops.length - 1 ? null : hop.who,
    asserts: isInHand(hop) ? { ...hop.asserts, locator: { locator: "in_hand", custody: null } } : hop.asserts,
  }));
  return {
    kept: { fetch: fetchKept as JsonValue, source: { source: source.source }, hops: hopsKept as unknown as JsonValue },
    withheld: {
      giver: { name: source.source === "stated" ? source.giver : source.receipt, custody: inHand?.custody ?? null },
      direction,
    },
  };
}

// The giver's name and custody notes put back into the hops `withholding` took them from.
function hopsWhole(hops: readonly Hop[], giver: Withheld["giver"]): readonly Hop[] {
  if (giver === null) return hops;
  return hops.map((hop, i) => ({
    ...hop,
    who: i === hops.length - 1 ? giver.name : hop.who,
    asserts: isInHand(hop)
      ? { ...hop.asserts, locator: { locator: "in_hand", custody: giver.custody ?? "" } }
      : hop.asserts,
  }));
}

function sourceWhole(kept: ReceivedSource | null, giver: Withheld["giver"]): ReceivedSource | null {
  if (kept === null || kept.source === "own_browser") return kept;
  if (giver === null) throw new Error("provenance: a receipt's giver is not held");
  return kept.source === "stated"
    ? { source: "stated", giver: giver.name }
    : { source: "unnamed_sender", receipt: giver.name };
}

function fetchWhole(kept: FetchSeen | null, direction: DirectingAct | null): Fetch | null {
  if (kept === null) return null;
  const { directedBy, ...rest } = kept;
  if (directedBy.directed !== "standing_intent") return { ...rest, directedBy };
  if (direction === null) throw new Error("provenance: the act that directed a receipt's fetch is not held");
  return { ...rest, directedBy: direction };
}

/** Reads a receipt's row with what it withholds. */
function receiptOf(row: Row, { giver, direction }: Withheld): HeldReceipt {
  return {
    seq: whole(row, "seq"),
    project: projectOf(row),
    depth: whole(row, "depth"),
    fetch: frozen(fetchWhole(jsonOrNull(row, "fetch") as FetchSeen | null, direction)),
    receipt: frozen({
      capture: text(row, "capture") as Sha256Hex,
      document: text(row, "document") as Id<string>,
      route: text(row, "route") as Observation["route"],
      fetched: whole(row, "fetched") === 1,
      source: sourceWhole(jsonOrNull(row, "source") as ReceivedSource | null, giver),
      hops: hopsWhole(JSON.parse(text(row, "hops")) as Hop[], giver),
      at: text(row, "at") as Instant,
      by: text(row, "by_actor") as Actor,
      class: text(row, "class") as CallerClass,
      evidence: text(row, "evidence") as EvidenceClass,
      authority: JSON.parse(text(row, "authority")) as ContentAuthority,
    }),
  };
}

/** Reads receipts' rows, in the order given, each with its giver and its directing act, which the query given reads
 *  from the tables they are kept in. */
export function receiptsWhole(
  query: (statement: Statement) => readonly Row[],
  read: readonly Row[],
): readonly HeldReceipt[] {
  if (read.length === 0) return [];
  const seqs = JSON.stringify(read.map((row) => whole(row, "seq")));
  const givers = new Map(
    query(sql`SELECT seq, name, custody FROM ${GIVERS} WHERE seq IN (SELECT value FROM json_each(${seqs}))`).map(
      (row) => [
        whole(row, "seq"),
        { name: text(row, "name"), custody: row.custody === null ? null : text(row, "custody") },
      ],
    ),
  );
  const directions = new Map(
    query(sql`SELECT seq, kind, act FROM ${DIRECTIONS} WHERE seq IN (SELECT value FROM json_each(${seqs}))`).map(
      (row): [number, DirectingAct] => [
        whole(row, "seq"),
        { directed: "act", kind: text(row, "kind") as DirectingActKind, act: text(row, "act") as Id<string> },
      ],
    ),
  );
  return read.map((row) => {
    const seq = whole(row, "seq");
    return receiptOf(row, { giver: givers.get(seq) ?? null, direction: directions.get(seq) ?? null });
  });
}

/** A member's determination as its row holds it, read as the content authority it records. */
export function determinationOf(row: Row): { readonly afterReceipt: number; readonly authority: ContentAuthority } {
  const by = text(row, "by_actor") as Actor;
  const at = text(row, "at") as Instant;
  const authority: ContentAuthority =
    text(row, "status") === "determined"
      ? { status: "determined", issuer: text(row, "issuer"), by, at }
      : { status: "undetermined", otherOrigins: JSON.parse(text(row, "other_origins")) as string[], by, at };
  return { afterReceipt: whole(row, "after_receipt"), authority: frozen(authority) };
}

/** A raised determination as its row holds it. */
export function raisedOf(row: Row): AuthorityRaised {
  return Object.freeze({
    position: whole(row, "position") as RaisedPosition,
    capture: text(row, "capture") as Sha256Hex,
    document: text(row, "document") as Id<string>,
    project: projectOf(row),
    at: text(row, "at") as Instant,
  });
}

/** A list of parts as its row holds it: its number and the parts in order. */
export function listingOf(row: Row): { readonly listing: number; readonly parts: readonly Part[] } {
  const listed: unknown = JSON.parse(text(row, "parts"));
  if (!Array.isArray(listed)) throw new Error("provenance: a row's parts is not a list");
  return { listing: whole(row, "listing"), parts: frozen(listed as Part[]) };
}

// Reading provenance's own rows back into the contract's shapes. The rows are written only by this package, so a row
// that does not read back is a defect and throws, save the register's, which `homeOf` answers as unreadable.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import type { Actor, Row } from "@civicsmith/kernel-store";
import type {
  AuthorityRaised,
  ContentAuthority,
  EvidenceClass,
  Fetch,
  Hop,
  Observation,
  Part,
  RaisedPosition,
  Receipt,
  ReceivedSource,
} from "../contract.ts";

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

/** Reads a receipt's row. */
export function receiptOf(row: Row): HeldReceipt {
  return {
    seq: whole(row, "seq"),
    project: projectOf(row),
    depth: whole(row, "depth"),
    fetch: frozen(jsonOrNull(row, "fetch") as Fetch | null),
    receipt: frozen({
      capture: text(row, "capture") as Sha256Hex,
      document: text(row, "document") as Id<string>,
      route: text(row, "route") as Observation["route"],
      fetched: whole(row, "fetched") === 1,
      source: jsonOrNull(row, "source") as ReceivedSource | null,
      hops: JSON.parse(text(row, "hops")) as Hop[],
      at: text(row, "at") as Instant,
      by: text(row, "by_actor") as Actor,
      class: text(row, "class") as CallerClass,
      evidence: text(row, "evidence") as EvidenceClass,
      authority: JSON.parse(text(row, "authority")) as ContentAuthority,
    }),
  };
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

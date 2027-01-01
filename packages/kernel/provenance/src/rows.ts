// Reading provenance's own rows back into the contract's shapes. The rows are written only by this package, so a row
// that does not read back is a defect and throws, save the register's, which `homesOf` answers as unreadable.
import { canonicalJson, type Id, type Instant, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type {
  AddressVaried,
  ArrivalStated,
  AuthorityRaised,
  ContentAuthority,
  DirectedByNone,
  DirectingActKind,
  EvidenceClass,
  Fetch,
  FetchSeen,
  GiverNotCarried,
  Hop,
  Observation,
  OwnBrowser,
  Part,
  RaisedPosition,
  Receipt,
  ReceivedSource,
  StatedGiver,
  UnnamedSender,
} from "../contract.ts";
import { isOverHttp } from "./chain.ts";
import { withheldAct } from "./direction.ts";
import { type Source, sourcesOf } from "./sources.ts";
import { DIRECTIONS, GIVERS } from "./tables.ts";

/** A receipt as its row holds it: the receipt, its number, the number of the one whose giver it repeats (its own where it
 *  repeats none), the project its document is recorded under, and how many
 *  containers it lies inside, with the document of each, the innermost first, and the document of the page whose fetch
 *  it states, if any. How it was fetched is kept apart from the
 *  receipt, naming the act that directed it, so no held receipt is answered to a caller before `receiptSeen` has judged
 *  that act; and so is what the capture was made from, with the digests, which the hops here state none of. */
export type HeldReceipt = {
  readonly seq: number;
  readonly giverReceipt: number;
  readonly project: Id<string> | null;
  readonly depth: number;
  readonly cutFrom: readonly Id<string>[];
  readonly page: Id<string> | null;
  readonly fetch: Fetch | null;
  readonly sources: readonly Source[];
  readonly receipt: Omit<Receipt, "fetch" | "madeFrom">;
};

/** A text column of a row, or a defect. */
export const text = (row: Row, column: string): string => {
  const value = row[column];
  if (typeof value !== "string") throw new Error(`provenance: a row's ${column} is not text`);
  return value;
};

export const textOrNull = (row: Row, column: string): string | null =>
  row[column] === null ? null : text(row, column);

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

/** The act that directed a fetch, with how the address was made where a run varied one it had found. */
type Direction = Exclude<Fetch["directedBy"], DirectedByNone>;

/** What a receipt's own row withholds: what may name whoever gave the material (the giver's name, the custody notes of
 *  what is in hand, and the evidence holding what a member wrote of a record made or obtained in person), and the act
 *  that directed its fetch; each `null` when it has none. */
export type Withheld = {
  readonly giver: {
    readonly name: string | null;
    readonly custody: string | null;
    readonly attested: string | null;
  } | null;
  readonly direction: Direction | null;
};

// The evidence of a hop whose member attests a record made or obtained in person, as it leaves: its kind alone.
const ATTESTED = canonicalJson({ kind: "member_attestation" });
const isAttested = (hop: Hop): boolean =>
  (JSON.parse(hop.evidence) as { readonly kind?: unknown }).kind === "member_attestation";

// Whether a hop's locator is in hand with custody notes, which its row withholds; a redacted copy has none.
const isInHand = ({ asserts: { locator } }: Hop): boolean => locator.locator === "in_hand" && locator.custody !== "";

const nameOf = (given: StatedGiver | UnnamedSender | GiverNotCarried): string | null => {
  if (given.source === "not_carried") return null;
  return given.source === "stated" ? given.giver : given.receipt;
};

/** What a receipt's own row keeps of who gave the material: by what words, and whether that was an office, a person or
 *  nobody, which name no one. */
const sourceBare = (given: StatedGiver | UnnamedSender | GiverNotCarried): JsonValue => {
  const gave = "gave" in given ? given.gave : undefined;
  const source = given.source === "not_carried" ? given.was : given.source;
  return gave === undefined ? { source } : { source, gave };
};

/** Splits what a receipt holds into what its own row keeps, as JSON values, and what that row withholds. In a chain
 *  someone's giving begins, the last hop is the giver's, and in one a record made or obtained in person begins, the
 *  last is the member's, whose words may name whoever gave it. Every locator in hand carries the same custody notes. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function withholding(held: {
  readonly fetch: Fetch | null;
  readonly source: Receipt["source"];
  readonly hops: readonly Hop[];
}): {
  readonly kept: { readonly fetch: JsonValue; readonly source: JsonValue; readonly hops: JsonValue };
  readonly withheld: Withheld;
} {
  const { fetch, source, hops } = held;
  const direction = fetch !== null && fetch.directedBy.directed === "act" ? fetch.directedBy : null;
  const fetchKept = direction === null ? fetch : { ...fetch, directedBy: withheldAct(direction.kind) };
  const given = source === null || source.source === "own_browser" ? null : source;
  const name = given === null ? null : nameOf(given);
  const inHand = hops.map((hop) => hop.asserts.locator).find((locator) => locator.locator === "in_hand");
  const hopsKept = hops.map((hop, i) => ({
    ...hop,
    who: name !== null && i === hops.length - 1 ? null : hop.who,
    asserts: isInHand(hop) ? { ...hop.asserts, locator: { locator: "in_hand", custody: null } } : hop.asserts,
    evidence: isAttested(hop) ? ATTESTED : hop.evidence,
  }));
  const custody = inHand === undefined || inHand.custody === "" ? null : inHand.custody;
  // A file cut from a container whose giver isn't here repeats the bare kind, and so holds no words.
  const attested = hops.find((hop) => isAttested(hop) && hop.evidence !== ATTESTED)?.evidence ?? null;
  return {
    kept: {
      fetch: fetchKept as JsonValue,
      source: given === null ? (source as JsonValue) : sourceBare(given),
      hops: hopsKept as unknown as JsonValue,
    },
    withheld: {
      giver: name === null && custody === null && attested === null ? null : { name, custody, attested },
      direction,
    },
  };
}

// The giver's name, the custody notes and the member's attestation put back into the hops `withholding` took them from.
// Only a hop with notes has them withheld, so none held here means that they came with no copy, or are locked in a
// part that nobody has opened.
function hopsWhole(hops: readonly Hop[], giver: Withheld["giver"]): readonly Hop[] {
  if (giver === null) return hops;
  return hops.map((hop, i) => ({
    ...hop,
    who: giver.name !== null && i === hops.length - 1 ? giver.name : hop.who,
    asserts: isInHand(hop) ? { ...hop.asserts, locator: { locator: "in_hand", custody: giver.custody } } : hop.asserts,
    evidence: giver.attested !== null && isAttested(hop) ? giver.attested : hop.evidence,
  }));
}

/** Which of what may name whoever gave the material a receipt's row says it withholds. */
export function givenWithheld(row: Row): Readonly<Record<"name" | "custody" | "attested", boolean>> {
  const hops = JSON.parse(text(row, "hops")) as readonly Hop[];
  const source = jsonOrNull(row, "source") as { readonly source: string } | null;
  return {
    name: source?.source === "stated" || source?.source === "unnamed_sender",
    custody: hops.some(({ asserts: { locator } }) => locator.locator === "in_hand" && locator.custody === null),
    attested: hops.some(isAttested),
  };
}

/** Whether a text is the evidence of a member's attestation, with the member's own words. */
export function isAttestation(evidence: string): boolean {
  try {
    const { kind, ...words } = JSON.parse(evidence) as { readonly kind?: unknown };
    return kind === "member_attestation" && Object.keys(words).length > 0;
  } catch {
    return false;
  }
}

/** When and how a member made or obtained a record in person, and their word, as the hop of theirs says; `null` where
 *  their words aren't here. */
export function attestedIn({ asserts, evidence }: Hop): ArrivalStated["made"] {
  const { at } = asserts;
  if (at === null || !isAttestation(evidence)) return null;
  const words = JSON.parse(evidence) as { readonly device_or_setting?: unknown; readonly attestation?: unknown };
  return { at, deviceOrSetting: String(words.device_or_setting), attestation: String(words.attestation) };
}

/** What a row keeps of a fetch in a member's own browser: one recorded before the last two were asked has neither. */
type BrowserKept = Omit<OwnBrowser, "unprotected" | "copy"> & Partial<Pick<OwnBrowser, "unprotected" | "copy">>;

/** Reads what a row keeps of a fetch in a member's own browser, given the row's hops: where the row does not say whether
 *  the connection was unprotected, the address the browser fetched does, which the last hop states. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export function browserWhole(kept: BrowserKept, hops: readonly Hop[]): OwnBrowser {
  const came = hops.at(-1)?.asserts.locator;
  const isUnprotected = came?.locator === "address" && isOverHttp(came.address);
  return { ...kept, unprotected: kept.unprotected ?? isUnprotected, copy: kept.copy ?? null };
}

// A receipt is recorded only with who gave the material, and leaves the store whole, so a giver not held is, in a copy
// put back, one that stayed behind or is locked in a part that nobody has opened.
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function sourceWhole(kept: ReceivedSource | null, giver: Withheld["giver"], hops: readonly Hop[]): Receipt["source"] {
  if (kept === null) return null;
  if (kept.source === "own_browser") return browserWhole(kept, hops);
  const name = giver?.name ?? null;
  const gave = kept.source === "stated" && kept.gave !== undefined ? { gave: kept.gave } : {};
  if (name === null) return { source: "not_carried", was: kept.source, ...gave };
  return kept.source === "stated"
    ? { source: "stated", giver: name, ...gave }
    : { source: "unnamed_sender", receipt: name };
}

function fetchWhole(kept: FetchSeen | null, direction: Direction | null): Fetch | null {
  if (kept === null) return null;
  const { directedBy, ...rest } = kept;
  if (directedBy.directed !== "withheld") return { ...rest, directedBy };
  if (direction === null) throw new Error("provenance: the act that directed a receipt's fetch is not held");
  return { ...rest, directedBy: direction };
}

/** Whether the address a receipt's capture came at was cut back: its hops state one, and the receipt is at none. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isAddressCut = (held: { readonly address: string | null; readonly hops: readonly Hop[] }): boolean =>
  held.address === null && held.hops[0]?.asserts.locator.locator === "address";

/** Reads a receipt's row with what it withholds. */
function receiptOf(row: Row, { giver, direction }: Withheld, sources: readonly Source[]): HeldReceipt {
  const hops = JSON.parse(text(row, "hops")) as Hop[];
  const seq = whole(row, "seq");
  return {
    seq,
    giverReceipt: row.giver_receipt === null ? seq : whole(row, "giver_receipt"),
    project: projectOf(row),
    depth: whole(row, "depth"),
    cutFrom: Object.freeze((jsonOrNull(row, "cut_from") as Id<string>[] | null) ?? []),
    page: textOrNull(row, "page_document") as Id<string> | null,
    fetch: frozen(fetchWhole(jsonOrNull(row, "fetch") as FetchSeen | null, direction)),
    sources: frozen(sources),
    receipt: frozen({
      capture: text(row, "capture") as Sha256Hex,
      document: text(row, "document") as Id<string>,
      route: text(row, "route") as Observation["route"],
      fetched: whole(row, "fetched") === 1,
      source: sourceWhole(jsonOrNull(row, "source") as ReceivedSource | null, giver, hops),
      hops: hopsWhole(hops, giver),
      at: text(row, "at") as Instant,
      by: text(row, "by_actor") as Actor,
      class: text(row, "class") as CallerClass,
      evidence: text(row, "evidence") as EvidenceClass,
      authority: JSON.parse(text(row, "authority")) as ContentAuthority,
      addressCut: isAddressCut({ address: textOrNull(row, "address"), hops }),
    }),
  };
}

function directionOf(row: Row): Direction {
  const act = text(row, "act") as Id<string>;
  const varied = jsonOrNull(row, "varied") as AddressVaried | null;
  return varied === null
    ? { directed: "act", kind: text(row, "kind") as DirectingActKind, act }
    : { directed: "act", kind: "run", act, varied };
}

/** Reads receipts' rows, in the order given, each with its giver, its directing act and the digests of what it was made
 *  from, which the query given reads from the tables they are kept in. */
export function receiptsWhole(
  query: (statement: Statement) => readonly Row[],
  read: readonly Row[],
): readonly HeldReceipt[] {
  if (read.length === 0) return [];
  const seqs = JSON.stringify(read.map((row) => whole(row, "seq")));
  const givers = new Map(
    query(
      sql`SELECT seq, name, custody, attested FROM ${GIVERS} WHERE seq IN (SELECT value FROM json_each(${seqs}))`,
    ).map((row) => [
      whole(row, "seq"),
      { name: textOrNull(row, "name"), custody: textOrNull(row, "custody"), attested: textOrNull(row, "attested") },
    ]),
  );
  const directions = new Map(
    query(
      sql`SELECT seq, kind, act, varied FROM ${DIRECTIONS} WHERE seq IN (SELECT value FROM json_each(${seqs}))`,
    ).map((row): [number, Direction] => [whole(row, "seq"), directionOf(row)]),
  );
  const sources = sourcesOf(query, read);
  return read.map((row) => {
    const seq = whole(row, "seq");
    const withheld = { giver: givers.get(seq) ?? null, direction: directions.get(seq) ?? null };
    return receiptOf(row, withheld, sources.get(seq) ?? []);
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

/** A raised determination as its row holds it, at the position its reader is shown. */
export function raisedOf(row: Row, position: RaisedPosition): AuthorityRaised {
  return Object.freeze({
    position,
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

// What leaves the team locked, of provenance: who gave the material of each receipt that a member may see, with the
// custody notes and a member's attestation; and what a part that was opened puts back.
import { type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  type LockedRow,
  type OwnerLocked,
  purgesSoFar,
  type Row,
  type SqlValue,
  sql,
  type Transaction,
  tombstones,
  transact,
} from "@civicsmith/kernel-store";
import type { Provenance } from "../contract.ts";
import { isCutBack, isSameAddress } from "./address.ts";
import { cameAt } from "./cut.ts";
import { Kernel, must, rows, runIn, seenBy, sightValues } from "./kernel.ts";
import { accept } from "./outcome.ts";
import { givenWithheld, isAddressCut, isAttestation, text, textOrNull } from "./rows.ts";
import { GIVERS, PACKAGE_NAME, PRODUCED_BY, RECEIPTS, REGISTER, SYSTEM } from "./tables.ts";

/** The words a part holds of one receipt, by the receipt's document and instant. `receipt` is the number by which the
 *  files cut from it name their giver: the receipt's own, or, of a file that was itself cut from a container, that of
 *  the one whose giver it repeats, since a file cut from it names that one too. `is_address` says that the giver is the
 *  address the capture came at and nothing more, and `is_cut` that this address had been cut back already, so that a
 *  giver with a `#` part of its own was left with it by that cut. */
type Given = {
  readonly document: string;
  readonly at: string;
  readonly receipt: number;
  readonly is_address: 0 | 1;
  readonly is_cut: 0 | 1;
  readonly name: string | null;
  readonly custody: string | null;
  readonly attested: string | null;
};
const COLUMNS = ["document", "at", "receipt", "is_address", "is_cut", "name", "custody", "attested"];

const isCutAt = (receipt: Row): boolean =>
  isAddressCut({ address: textOrNull(receipt, "address"), hops: JSON.parse(text(receipt, "hops")) });

/** The givers of the receipts the call may see, in the order these were recorded, read so many at a time. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function* giversSeen(kernel: Kernel, ctx: CallContext, size: number): Generator<Given> {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return;
  const { all, seen } = sightValues(ctx.sight);
  const isSeen = seenBy(kernel, ctx);
  let read: readonly Row[];
  let after = 0;
  do {
    read = rows(
      kernel,
      sql`SELECT r.*, g.name AS given_by, g.custody AS given_custody, g.attested AS given_attested FROM ${GIVERS} AS g JOIN ${RECEIPTS} AS r ON r.seq = g.seq WHERE g.seq > ${after} AND (r.project IS NULL OR ${all} = 1 OR r.project IN (SELECT value FROM json_each(${seen}))) ORDER BY g.seq LIMIT ${size}`,
    );
    for (const row of read) {
      after = Number(row.seq);
      if (!isSeen(row)) continue;
      const name = row.given_by as string | null;
      const custody = row.given_custody as string | null;
      // A file cut from a container whose attestation wasn't here had, until this table left locked, a row with the
      // evidence's bare kind, which says nothing.
      const evidence = row.given_attested as string | null;
      const attested = evidence !== null && isAttestation(evidence) ? evidence : null;
      if (name === null && custody === null && attested === null) continue;
      const address = name === null ? null : cameAt(row);
      yield {
        document: text(row, "document"),
        at: text(row, "at"),
        receipt: Number(row.giver_receipt ?? row.seq),
        is_address: name !== null && address !== null && isSameAddress(name, address) ? 1 : 0,
        is_cut: isCutAt(row) ? 1 : 0,
        name,
        custody,
        attested,
      };
    }
  } while (read.length === size);
}

/** How many of its rows were ever expunged, one whose address was cut among them, and how many purges changed its
 *  scope: a purge of one bundle clears givers, and leaves nothing that says of which document. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:0c6kn6 — Purge
function goneSoFar({ store }: Kernel): number {
  let count = purgesSoFar(store);
  let page = tombstones(store, 0, 1000);
  while (page.tombstones.length > 0) {
    count += page.tombstones.filter(({ owner, table }) => owner === PACKAGE_NAME && table === GIVERS.name).length;
    page = tombstones(store, page.next, 1000);
  }
  return count;
}

const isWords = (value: SqlValue | undefined): boolean => value === null || (typeof value === "string" && value !== "");

/** A row of a part, or `null` where it can't be read as one. */
function givenFrom({ table, row }: LockedRow): Given | null {
  const { document, at, receipt, is_address: isAddress, is_cut: isCut, name, custody, attested } = row;
  const isRead =
    table === GIVERS.name &&
    Object.keys(row).length === COLUMNS.length &&
    COLUMNS.every((column) => column in row) &&
    typeof document === "string" &&
    document !== "" &&
    parseInstant(at).ok &&
    typeof receipt === "number" &&
    Number.isSafeInteger(receipt) &&
    (isAddress === 0 || (isAddress === 1 && name !== null)) &&
    (isCut === 0 || isCut === 1) &&
    [name, custody, attested].every(isWords) &&
    (attested === null || isAttestation(String(attested))) &&
    [name, custody, attested].some((words) => words !== null);
  return isRead ? (row as Given) : null;
}

/** The giver's name as it stands beside a receipt here: the address the receipt states now, where the name is that and
 *  it was cut since; one that is shorter already stays. Words searched for may stand after a `#` that the shorter
 *  address lacks, where the two are otherwise the same. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function nameHere({ name, is_address, is_cut }: Given, receipt: Row): string | null {
  const address = cameAt(receipt);
  if (name === null || is_address === 0 || address === null || !isCutAt(receipt)) return name;
  const isSame = isSameAddress(name, address) && (is_cut === 1 || !name.includes("#"));
  return isSame || isCutBack(address, name) ? name : address;
}

/** Puts words beside a receipt that says it withholds them and has none here. */
function putBeside(tx: Transaction, given: Given, receipt: Row): void {
  const seq = receipt.seq ?? null;
  if (runIn(tx, sql`SELECT 1 AS held FROM ${GIVERS} WHERE seq = ${seq}`).length > 0) return;
  const withheld = givenWithheld(receipt);
  const name = withheld.name ? nameHere(given, receipt) : null;
  const custody = withheld.custody ? given.custody : null;
  const attested = withheld.attested ? given.attested : null;
  if (name === null && custody === null && attested === null) return;
  must(append(tx, GIVERS, { seq, document: receipt.document ?? null, name, custody, attested }), "a giver put back");
}

const receiptsNamed = (tx: Transaction, { document, at }: Given): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT * FROM ${RECEIPTS} WHERE capture IN (SELECT capture FROM ${REGISTER} WHERE document = ${document}) AND document = ${document} AND at = ${at}`,
  );

/** The receipts that repeat a giver and name the document among their containers. The number alone may have been given
 *  to another receipt here, whose document is another or whose giver is held, as is then that of each file cut from
 *  it. */
const filesCut = (tx: Transaction, { document, receipt }: Given): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT * FROM ${RECEIPTS} AS r WHERE r.giver_receipt = ${receipt} AND EXISTS (SELECT 1 FROM json_each(r.cut_from) AS j WHERE j.value = ${document})`,
  );

/** Writes what a part holds beside the receipts here, and answers how many of its rows couldn't be read. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function putBack(kernel: Kernel, held: readonly LockedRow[]): number {
  const read = held.map(givenFrom).filter((given) => given !== null);
  const written = transact(kernel.store, { producedBy: PRODUCED_BY, actor: SYSTEM }, (tx) => {
    // Each receipt gets its own words before a file is given its container's, which may since have been cut there.
    for (const find of [receiptsNamed, filesCut])
      for (const given of read) for (const receipt of find(tx, given)) putBeside(tx, given, receipt);
    return accept(true);
  });
  must(written, "a part of a copy");
  return held.length - read.length;
}

export function provenanceLocked(provenance: Provenance): OwnerLocked<CallContext> {
  const kernel = Kernel.of(provenance);
  return {
    owner: PACKAGE_NAME,
    seen: (call) =>
      [...giversSeen(kernel, call, 500)].map((row) => ({ table: GIVERS.name, key: `${row.document} ${row.at}`, row })),
    // Every row says something beside its key, so the first will do.
    seesAny: (call) => giversSeen(kernel, call, 10).next().done !== true,
    expungings: () => goneSoFar(kernel),
    putBack: (held, _opened: Instant) => putBack(kernel, held),
  };
}

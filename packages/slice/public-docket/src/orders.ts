// What a court order withholds: what stands now, of an edition, an entry, a file or some words, and how an edition stands
// under every entry that touched it.
import { canonicalJson, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type {
  DocketEntry,
  EditionRef,
  EditionStanding,
  EntryRef,
  OrderedPart,
  OrderRef,
  Stamp,
  Withholding,
} from "../contract.ts";
import { inJson, Kernel, text, textOrNull, whole, wholeOrNull } from "./kernel.ts";
import { ENDS, ENTRIES, HOLDS, REACH, STAMPS } from "./tables.ts";
import { textOf } from "./texts.ts";

// ---- what stands now ----

const orderOf = (row: Row): OrderRef => ({
  case: text(row, "order_case") as Id<"CASE">,
  entry: whole(row, "order_entry"),
});

/** Everything an order withholds from an edition now, the earliest order first. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const withheldFrom = (
  kernel: Kernel,
  { case: of, edition }: EditionRef,
): ReturnType<typeof Contract.withheldIn> =>
  kernel
    .rows(
      sql`SELECT r.order_case, r.order_entry, r.reached, r.at, h.effect, h.part FROM ${REACH} r JOIN ${HOLDS} h ON h.order_case = r.order_case AND h.order_entry = r.order_entry AND h.place = r.place WHERE r.case_id = ${of} AND r.edition = ${edition} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) ORDER BY h.write_order, r.seq`,
    )
    .map((row) => ({
      reached: text(row, "reached") as Contract.EditionReached["reached"],
      withholding: {
        part: JSON.parse(text(row, "part")) as OrderedPart,
        at: textOrNull(row, "at"),
        effect: text(row, "effect") as Withholding["effect"],
        by: orderOf(row),
      },
    }));

export const withheldIn: typeof Contract.withheldIn = (docket, at) => withheldFrom(Kernel.of(docket), at);

/** The first of the digests an order now withholds, as a file or as words, or `null`. The order they are given in is
 *  the one they are looked for in. */
export function firstWithheld(
  kernel: Kernel,
  reached: "file" | "words",
  digests: readonly Sha256Hex[],
): { readonly digest: Sha256Hex; readonly by: OrderRef } | null {
  const held = new Map<string, OrderRef>();
  for (const json of inJson(new Set(digests)))
    for (const row of kernel.rows(
      sql`SELECT r.order_case, r.order_entry, r.sha256 FROM ${REACH} r WHERE r.sha256 IN (SELECT value FROM json_each(${json})) AND r.reached = ${reached} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) ORDER BY r.write_order`,
    )) {
      const digest = text(row, "sha256");
      if (!held.has(digest)) held.set(digest, orderOf(row));
    }
  const digest = digests.find((one) => held.has(one));
  const by = digest === undefined ? undefined : held.get(digest);
  return digest === undefined || by === undefined ? null : { digest, by };
}

// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export const orderOverFiles: typeof Contract.orderOverFiles = (docket, files) => {
  const found = firstWithheld(Kernel.of(docket), "file", files);
  return found === null ? null : { file: found.digest, by: found.by };
};

/** The order that withholds a docket entry now, or `null`. */
export function entryWithheldBy(kernel: Kernel, of: Id<"CASE">, entry: number): OrderRef | null {
  const row = kernel.one(
    sql`SELECT r.order_case, r.order_entry FROM ${REACH} r WHERE r.case_id = ${of} AND r.entry = ${entry} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) ORDER BY r.write_order LIMIT 1`,
  );
  return row === null ? null : orderOf(row);
}

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const anyFindingWithheld: typeof Contract.anyFindingWithheld = (docket) => {
  const kernel = Kernel.of(docket);
  return (
    kernel.one(sql`SELECT 1 AS held FROM ${STAMPS} WHERE stamp = 'deleted' LIMIT 1`) !== null ||
    kernel.one(
      sql`SELECT 1 AS held FROM ${REACH} r WHERE r.names_finding = 1 AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) LIMIT 1`,
    ) !== null
  );
};

// ---- what was deleted ----

/** What an entry of the docket says. It is read whatever an order withholds of it. */
function entryAt(kernel: Kernel, { case: of, entry }: EntryRef): DocketEntry {
  const row = kernel.one(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  if (row === null) throw new Error("public-docket: an entry it names is not held");
  return JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry;
}

/** The entry that deleted an edition, or `null` for one that stands. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
function deletedBy(kernel: Kernel, { case: of, edition }: EditionRef): EntryRef | null {
  const row = kernel.one(
    sql`SELECT by_case, by_entry FROM ${STAMPS} WHERE case_id = ${of} AND edition = ${edition} AND stamp = 'deleted'`,
  );
  return row === null ? null : { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") };
}
export const isDeleted = (kernel: Kernel, at: EditionRef): boolean => deletedBy(kernel, at) !== null;

/** Each document deleted from an edition, by what it went by there, and the entry that deleted it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const documentsDeleted = (
  kernel: Kernel,
  { case: of, edition }: EditionRef,
): ReturnType<typeof Contract.deletionsOf>["documents"] =>
  kernel
    .rows(
      sql`SELECT material, by_case, by_entry FROM ${STAMPS} WHERE case_id = ${of} AND edition = ${edition} AND stamp = 'document_deleted' ORDER BY write_order`,
    )
    .map((row) => ({
      material: text(row, "material") as Sha256Hex,
      by: { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") },
    }));

export const deletionsOf: typeof Contract.deletionsOf = (docket, at) => {
  const kernel = Kernel.of(docket);
  const by = deletedBy(kernel, at);
  return {
    whole: by === null ? null : { by, on: entryAt(kernel, by).date },
    documents: documentsDeleted(kernel, at),
  };
};

/** The entry that deleted the copy an entry carried, with its day, or `null` where none did. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function copyDeletedBy(
  kernel: Kernel,
  of: Id<"CASE">,
  entry: number,
): { readonly by: number; readonly date: string } | null {
  const row = kernel.one(
    sql`SELECT entry, date FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'copy_deletion' AND target = ${entry} LIMIT 1`,
  );
  return row === null ? null : { by: whole(row, "entry"), date: text(row, "date") };
}

// ---- how an edition stands ----

/** The places of an order's parts that an edition is stamped with, by its stamp's row: those it was placed with, and
 *  each by which an archive learned of since is withheld there. */
export const placesStamped = (kernel: Kernel, stamp: Row): readonly number[] => {
  const later = kernel.rows(
    sql`SELECT DISTINCT place FROM ${REACH} WHERE order_case = ${text(stamp, "by_case")} AND order_entry = ${whole(stamp, "by_entry")} AND case_id = ${text(stamp, "case_id")} AND edition = ${whole(stamp, "edition")}`,
  );
  return [...new Set([...(JSON.parse(text(stamp, "places")) as number[]), ...later.map((row) => whole(row, "place"))])];
};

function stampOf(kernel: Kernel, row: Row): Stamp {
  const at = text(row, "at") as Instant;
  const by: OrderRef = { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") };
  const { body } = entryAt(kernel, by);
  const order = entryWithheldBy(kernel, by.case, by.entry);
  if (row["stamp"] !== "ordered") {
    if (body.kind !== "withdrawal" && body.kind !== "deletion" && body.kind !== "document_deletion")
      throw new Error("public-docket: a stamp's entry is of another kind");
    const said = { at, entry: by.entry, reason: order === null ? body.reason : { withheld: order } };
    if (body.kind === "withdrawal") return { ...said, is: "withdrawn" };
    if (body.kind === "deletion") return { ...said, is: "deleted", ground: body.ground.is };
    const material = text(row, "material") as Sha256Hex;
    return { ...said, is: "document_deleted", ground: body.ground.is, material };
  }
  if (body.kind !== "court_order") throw new Error("public-docket: a stamp's entry is of another kind");
  const held = kernel.rows(
    sql`SELECT h.effect, h.part, e.by_entry FROM ${HOLDS} h LEFT JOIN ${ENDS} e ON e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place WHERE h.order_case = ${by.case} AND h.order_entry = ${by.entry} AND h.place IN (SELECT value FROM json_each(${canonicalJson(placesStamped(kernel, row))})) ORDER BY h.place`,
  );
  const [first, ...rest] = held.map((one) => JSON.parse(text(one, "part")) as OrderedPart);
  if (first === undefined || held[0] === undefined) throw new Error("public-docket: an order's stamp names no part");
  const ended = held.map((one) => wholeOrNull(one, "by_entry")).filter((entry) => entry !== null);
  return {
    at,
    is: "ordered",
    by,
    effect: text(held[0], "effect") as Withholding["effect"],
    parts: [first, ...rest],
    why: order === null ? body.says : { withheld: order },
    endedBy: [...new Set(ended)].sort((a, b) => a - b),
  };
}

// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const editionStanding: typeof Contract.editionStanding = (docket, at): EditionStanding => {
  const kernel = Kernel.of(docket);
  const newest = kernel.held(at.case).publishedAt.length;
  const stamps = kernel
    .rows(
      sql`SELECT case_id, edition, stamp, material, by_case, by_entry, places, at FROM ${STAMPS} WHERE case_id = ${at.case} AND edition = ${at.edition} ORDER BY write_order`,
    )
    .map((row) => stampOf(kernel, row));
  return {
    newest: newest > at.edition ? newest : null,
    withdrawn: stamps.some(({ is }) => is === "withdrawn"),
    deletedBy: deletedBy(kernel, at),
    stamps,
    withheld: withheldFrom(kernel, at).map(({ withholding }) => withholding),
  };
};

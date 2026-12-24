// What a court order withholds: what each of its parts reaches when it is placed, what stands now, and how an edition
// stands under it.
import { canonicalJson, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type CaseDocument, type CaseFileEntry, caseFilePath, readCaseFilePath } from "@civicsmith/slice-case-document";
import type { EditionRef, EditionStanding, OrderedPart, OrderRef, Stamp, Withholding } from "../contract.ts";
import { figureFilesAt, findingText, givenFrom, inFindingText, namesAFinding, saidOfMaterial } from "./contents.ts";
import { anyDeleted, deletedBy, deletionAt } from "./deletion.ts";
import { documentsNamed, fingerprintsOf } from "./documents.ts";
import { inJson, type Kernel, text, textOrNull, whole, wholeOrNull } from "./kernel.ts";
import { covers, valueAt } from "./paths.ts";
import { EDITIONS, ENDS, ENTRIES, FILES, HOLDS, NAMINGS, REACH, SIGNATURES, STAMPS, WORDS } from "./tables.ts";
import { factsOf, textOf } from "./texts.ts";
import { wordsDigest, wordsOfDocument } from "./words.ts";

// ---- the editions ----

/** The facts of a published edition as it was signed, or `null` for one not published, or deleted since. */
export function documentAt(kernel: Kernel, { case: of, edition }: EditionRef): CaseDocument | null {
  if (deletedBy(kernel, { case: of, edition }) !== null) return null;
  const row = kernel.one(sql`SELECT document FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);
  return row === null ? null : factsOf(textOf(kernel, text(row, "document")));
}

export const newestOf = (kernel: Kernel, of: Id<"CASE">): number | null => {
  const row = kernel.one(sql`SELECT max(edition) AS newest FROM ${EDITIONS} WHERE case_id = ${of}`);
  return row === null ? null : wholeOrNull(row, "newest");
};

// ---- what an order reaches ----

/** One thing an order's part reaches, as `REACH` keeps it. */
export type Reached = { readonly place: number; readonly namesFinding: boolean } & (
  | { readonly reached: "edition" | "text"; readonly in: EditionRef }
  | { readonly reached: "field"; readonly in: EditionRef; readonly at: string }
  | { readonly reached: "file"; readonly in: EditionRef | null; readonly sha256: Sha256Hex }
  | { readonly reached: "entry"; readonly case: Id<"CASE">; readonly entry: number }
  | { readonly reached: "words"; readonly sha256: Sha256Hex }
);

type Found = Reached extends infer R ? (R extends unknown ? Omit<R, "place" | "namesFinding"> : never) : never;

/** Every file that anything published keeps beside a fingerprint, or beside it as one of some documents. */
function filesUnder(
  kernel: Kernel,
  material: Sha256Hex,
  documents: readonly Id<string>[] | null = null,
): readonly { readonly sha256: Sha256Hex; readonly is: CaseFileEntry["is"] }[] {
  const folder = caseFilePath({ is: "original", material }).replace(/[^/]*$/, "");
  const ids = documents === null ? null : JSON.stringify(documents);
  return kernel
    .rows(
      sql`SELECT DISTINCT f.sha256, f.path FROM ${FILES} f JOIN ${SIGNATURES} s ON s.case_id = f.case_id AND s.edition = f.edition WHERE s.of_kind = 'material' AND s.named = ${material} AND (${ids} IS NULL OR s.id IN (SELECT value FROM json_each(${ids}))) AND f.path >= ${folder} AND f.path < ${`${folder}~`}`,
    )
    .flatMap((row) => {
      const entry = readCaseFilePath(text(row, "path"));
      return entry === null ? [] : [{ sha256: text(row, "sha256") as Sha256Hex, is: entry.is }];
    });
}
/** The files that hold a document whole, or its words. */
const IS_IT: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text", "container"]);

/** Finds what one part of an order reaches, wherever the published record has it, or `null` for a part that the case,
 *  the editions its entry concerns or the docket does not have. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function reachOf(
  kernel: Kernel,
  of: Id<"CASE">,
  concerned: readonly number[],
  part: OrderedPart,
  place: number,
): readonly Reached[] | null {
  const all = new Map<string, Reached>();
  const reach = (found: Found, namesFinding = false): void => {
    const one = { ...found, place, namesFinding } as Reached;
    all.set(canonicalJson(one), one);
  };
  /** The digests withheld wherever they are carried. */
  const files = new Set<Sha256Hex>();
  /** The fields withheld of each edition. */
  const withheldPaths = new Map<string, string[]>();
  const keyOf = (ref: EditionRef): string => `${ref.case} ${ref.edition}`;
  // One document is held at a time, since each may be large.
  let last: { readonly key: string; readonly document: CaseDocument } | null = null;
  const documentOf = (ref: EditionRef): CaseDocument => {
    const key = keyOf(ref);
    if (last?.key !== key) {
      const document = documentAt(kernel, ref);
      if (document === null) throw new Error("publication: an edition it lists is not held");
      last = { key, document };
    }
    return last.document;
  };

  /** Whether an edition is published and stands, so that something of it can be withheld. */
  const stands = (ref: EditionRef): boolean =>
    kernel.one(sql`SELECT 1 AS held FROM ${EDITIONS} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`) !==
      null && deletedBy(kernel, ref) === null;

  /** A field, with each file that says what it says. */
  const field = (ref: EditionRef, at: string): void => {
    const document = documentOf(ref);
    reach({ reached: "field", in: ref, at }, namesAFinding(document, at));
    withheldPaths.set(keyOf(ref), [...(withheldPaths.get(keyOf(ref)) ?? []), at]);
    for (const finding of inFindingText(document, at)) files.add(findingText(document, finding).sha256);
    for (const digest of figureFilesAt(document, at)) files.add(digest);
  };

  const entryOf = (given: Id<"CASE">, row: Row): void => {
    reach({ reached: "entry", case: given, entry: whole(row, "entry") });
    files.add(text(row, "text_sha256") as Sha256Hex);
  };

  /** An entry that brings a document. It has no part of its own that could be left out, so it is withheld whole. */
  const bringing = (row: Row): void => {
    entryOf(text(row, "case_id") as Id<"CASE">, row);
    files.add(text(row, "captured_sha256") as Sha256Hex);
  };

  /** The files that some documents are, in each form, and what a docket entry brings of them. */
  const document = (documents: readonly Id<string>[]): void => {
    for (const material of fingerprintsOf(kernel, documents))
      for (const file of filesUnder(kernel, material, documents)) if (IS_IT.has(file.is)) files.add(file.sha256);
    for (const row of kernel.rows(
      sql`SELECT case_id, entry, text_sha256, captured_sha256 FROM ${ENTRIES} WHERE captured_document IN (SELECT value FROM json_each(${JSON.stringify(documents)}))`,
    ))
      bringing(row);
  };

  /** The digests of the words that fields of a document hold. */
  const wordsAt = (document: CaseDocument, paths: readonly string[]): readonly Sha256Hex[] =>
    wordsOfDocument(document)
      .filter((said) => paths.some((at) => covers(at, said.at)))
      .map((said) => wordsDigest(said.text));

  /** Words, wherever they are the whole of a field or of an entry's. */
  const sameWords = (words: ReadonlySet<Sha256Hex>): void => {
    for (const digest of words) reach({ reached: "words", sha256: digest });
    const elsewhere = new Map<string, EditionRef>();
    for (const json of inJson([...words]))
      for (const row of kernel.rows(
        sql`SELECT DISTINCT case_id, edition, entry FROM ${WORDS} WHERE word IN (SELECT value FROM json_each(${json}))`,
      )) {
        const holder = text(row, "case_id") as Id<"CASE">;
        const entry = wholeOrNull(row, "entry");
        if (entry === null) {
          const found = { case: holder, edition: whole(row, "edition") };
          elsewhere.set(keyOf(found), found);
          continue;
        }
        const held = kernel.one(
          sql`SELECT entry, text_sha256 FROM ${ENTRIES} WHERE case_id = ${holder} AND entry = ${entry}`,
        );
        if (held !== null) entryOf(holder, held);
      }
    for (const found of elsewhere.values())
      for (const said of wordsOfDocument(documentOf(found)))
        if (
          words.has(wordsDigest(said.text)) &&
          !(withheldPaths.get(keyOf(found)) ?? []).some((at) => covers(at, said.at))
        )
          field(found, said.at);
  };

  /** Fields of one edition, and the same words wherever else they are the whole of a field. */
  const fields = (edition: number, paths: readonly string[]): void => {
    const ref = { case: of, edition };
    const document = documentOf(ref);
    const words = new Set(wordsAt(document, paths));
    // A role or a strength is stated again in what the next edition says of this one.
    const restated: { readonly inquiry: string; readonly at: string; readonly of: "role" | "strength" }[] = [];
    for (const [i, { key }] of document.findings.entries()) {
      const inquiry = document.chain.find((one) => one.key === key)?.inquiry;
      if (inquiry === undefined) continue;
      for (const said of ["role", "strength"] as const)
        for (const at of paths) {
          const whereIt = `findings[${i}].${said}`;
          if (covers(at, whereIt)) restated.push({ inquiry, at: said, of: said });
          else if (covers(whereIt, at)) restated.push({ inquiry, at: `${said}${at.slice(whereIt.length)}`, of: said });
        }
    }
    for (const at of paths) field(ref, at);
    const next = { case: of, edition: edition + 1 };
    if (restated.length > 0 && stands(next)) {
      const before = documentOf(next).previous;
      const stated = before === null || "deletedBy" in before ? [] : before.findings;
      // One already said to be withheld says no more than that.
      for (const { inquiry, at, of: said } of restated)
        for (const [j, one] of stated.entries())
          if (one.inquiry === inquiry && !(typeof one[said] === "object" && "withheldBy" in one[said]))
            field(next, `previous.findings[${j}].${at}`);
    }
    sameWords(words);
  };

  /** What the next edition says of one withheld whole, which is that one's own words again. */
  const saidByTheNext = (edition: number): void => {
    const next = { case: of, edition: edition + 1 };
    if (!stands(next)) return;
    const stated = documentOf(next).previous;
    if (stated === null) throw new Error("publication: a later edition does not state the one before it");
    if ("deletedBy" in stated) return;
    const said: (readonly [string, unknown])[] = [["title", stated.title]];
    for (const [i, { claim, role, strength }] of stated.findings.entries())
      for (const [name, given] of Object.entries({ claim, role, strength }))
        said.push([`findings[${i}].${name}`, given]);
    // One already said to be withheld says no more than that.
    for (const [at, given] of said)
      if (!(typeof given === "object" && given !== null && "withheldBy" in given)) field(next, `previous.${at}`);
  };

  // An edition deleted has no file and no field left to name.
  if ((part.part === "file" || part.part === "field") && !stands({ case: of, edition: part.edition })) return null;
  switch (part.part) {
    case "edition":
      for (const edition of concerned) {
        reach({ reached: "edition", in: { case: of, edition } }, true);
        if (!concerned.includes(edition + 1)) saidByTheNext(edition);
      }
      break;
    case "material": {
      const { material: given } = part;
      const own = kernel.one(
        sql`SELECT 1 AS held FROM ${NAMINGS} WHERE name = ${given} AND case_id = ${of} UNION SELECT 1 FROM ${ENTRIES} WHERE case_id = ${of} AND (captured_named = ${given} OR captured_sha256 = ${given}) LIMIT 1`,
      );
      if (own === null) return null;
      const documents = documentsNamed(kernel, of, part);
      const materials = new Set([given, ...fingerprintsOf(kernel, documents)]);
      const words = new Set<Sha256Hex>();
      for (const material of materials) {
        files.add(material);
        for (const file of filesUnder(kernel, material)) files.add(file.sha256);
        for (const row of kernel.rows(sql`SELECT case_id, edition FROM ${NAMINGS} WHERE name = ${material}`)) {
          const ref = { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") };
          const document = documentOf(ref);
          const paths = saidOfMaterial(document, material);
          for (const at of paths) field(ref, at);
          for (const digest of givenFrom(document, material)) files.add(digest);
          // What the list of documents says of it, such as who had it, may be said as truly of another.
          for (const digest of wordsAt(
            document,
            paths.filter((at) => !covers("materials", at)),
          ))
            words.add(digest);
        }
      }
      sameWords(words);
      const [names, ids] = [JSON.stringify([...materials]), JSON.stringify(documents)];
      for (const row of kernel.rows(
        sql`SELECT case_id, entry, text_sha256, captured_sha256 FROM ${ENTRIES} WHERE captured_document IN (SELECT value FROM json_each(${ids})) OR captured_named IN (SELECT value FROM json_each(${names})) OR captured_sha256 IN (SELECT value FROM json_each(${names}))`,
      ))
        bringing(row);
      break;
    }
    case "file": {
      if (!concerned.includes(part.edition)) return null;
      const file = kernel.one(
        sql`SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${part.edition} AND path = ${part.path}`,
      );
      const entry = readCaseFilePath(part.path);
      if (file === null || entry === null) return null;
      const ref = { case: of, edition: part.edition };
      if (entry.is === "case_document" || entry.is === "complete_edition") {
        reach({ reached: "text", in: ref }, true);
        saidByTheNext(part.edition);
        break;
      }
      const documents = documentsNamed(kernel, of, part);
      if (documents.length > 0) {
        document(documents);
        break;
      }
      const digest = text(file, "sha256") as Sha256Hex;
      for (const row of kernel.rows(sql`SELECT case_id, edition FROM ${FILES} WHERE sha256 = ${digest}`)) {
        const carrier = { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") };
        if (stands(carrier)) reach({ reached: "file", in: carrier, sha256: digest });
      }
      if (entry.is === "finding") {
        // A finding's own text is stated in the case's text too, field by field.
        const its = documentOf(ref);
        const place = its.chain.findIndex(({ key }) => key === entry.finding);
        const fieldsOfIt = wordsOfDocument(its)
          .map(({ at }) => at)
          .filter((at) => covers(`chain[${place}]`, at) && inFindingText(its, at).length > 0);
        fields(part.edition, fieldsOfIt);
      }
      break;
    }
    case "field":
      if (!concerned.includes(part.edition)) return null;
      if (valueAt(documentOf({ case: of, edition: part.edition }), part.at) === undefined) return null;
      fields(part.edition, [part.at]);
      break;
    case "entry": {
      const row = kernel.one(
        sql`SELECT entry, text_sha256, captured_sha256, captured_bytes FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${part.entry}`,
      );
      if (row === null) return null;
      entryOf(of, row);
      if (row["captured_bytes"] !== null) files.add(text(row, "captured_sha256") as Sha256Hex);
      document(documentsNamed(kernel, of, part));
    }
  }
  // An edition that carries such a file is told of it, where the part has told it of nothing else.
  const told = new Set([...all.values()].flatMap((one) => ("in" in one && one.in !== null ? [keyOf(one.in)] : [])));
  for (const digest of files) {
    reach({ reached: "file", in: null, sha256: digest });
    for (const row of kernel.rows(sql`SELECT DISTINCT case_id, edition FROM ${FILES} WHERE sha256 = ${digest}`)) {
      const ref = { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") };
      if (told.has(keyOf(ref)) || !stands(ref)) continue;
      told.add(keyOf(ref));
      reach({ reached: "file", in: ref, sha256: digest });
    }
  }
  return [...all.values()];
}

// ---- what stands now ----

const orderOf = (row: Row): OrderRef => ({
  case: text(row, "order_case") as Id<"CASE">,
  entry: whole(row, "order_entry"),
});

/** One thing withheld from an edition now. */
export type Standing = {
  readonly reached: "edition" | "text" | "field" | "file";
  readonly withholding: Withholding;
};

/** Everything an order withholds from an edition now, the earliest order first. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const withheldFrom = (kernel: Kernel, { case: of, edition }: EditionRef): readonly Standing[] =>
  kernel
    .rows(
      sql`SELECT r.order_case, r.order_entry, r.reached, r.at, h.effect, h.part FROM ${REACH} r JOIN ${HOLDS} h ON h.order_case = r.order_case AND h.order_entry = r.order_entry AND h.place = r.place WHERE r.case_id = ${of} AND r.edition = ${edition} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) ORDER BY h.write_order, r.seq`,
    )
    .map((row) => ({
      reached: text(row, "reached") as Standing["reached"],
      withholding: {
        part: JSON.parse(text(row, "part")) as OrderedPart,
        at: textOrNull(row, "at"),
        effect: text(row, "effect") as Withholding["effect"],
        by: orderOf(row),
      },
    }));

/** The order that withholds the whole of an edition's text, or `null`. */
export const wholeWithheldBy = (standing: readonly Standing[]): OrderRef | null =>
  standing.find(({ reached }) => reached === "edition" || reached === "text")?.withholding.by ?? null;

/** The order that withholds what stands at a path of an edition's text, or `null`. */
export const withheldAt = (standing: readonly Standing[], path: string): OrderRef | null =>
  wholeWithheldBy(standing) ??
  standing.find(({ withholding: { at } }) => at !== null && covers(at, path))?.withholding.by ??
  null;

/** The order that withholds any part of what stands at a path, or `null`. */
export const withheldWithin = (standing: readonly Standing[], path: string): OrderRef | null =>
  withheldAt(standing, path) ??
  standing.find(({ withholding: { at } }) => at !== null && covers(path, at))?.withholding.by ??
  null;

/** The first of the digests an order now withholds, as a file or as words, or `null`. The order they are given in is
 *  the one they are looked for in. */
export function firstWithheld(
  kernel: Kernel,
  reached: "file" | "words",
  digests: readonly string[],
): { readonly place: number; readonly by: OrderRef } | null {
  const held = new Map<string, OrderRef>();
  for (const json of inJson([...new Set(digests)]))
    for (const row of kernel.rows(
      sql`SELECT r.order_case, r.order_entry, r.sha256 FROM ${REACH} r WHERE r.sha256 IN (SELECT value FROM json_each(${json})) AND r.reached = ${reached} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) ORDER BY r.write_order`,
    )) {
      const digest = text(row, "sha256");
      if (!held.has(digest)) held.set(digest, orderOf(row));
    }
  const place = digests.findIndex((digest) => held.has(digest));
  const by = held.get(digests[place] ?? "");
  return by === undefined ? null : { place, by };
}

/** The order that withholds a docket entry now, or `null`. */
export function entryWithheldBy(kernel: Kernel, of: Id<"CASE">, entry: number): OrderRef | null {
  const row = kernel.one(
    sql`SELECT r.order_case, r.order_entry FROM ${REACH} r WHERE r.case_id = ${of} AND r.entry = ${entry} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) ORDER BY r.write_order LIMIT 1`,
  );
  return row === null ? null : orderOf(row);
}

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const anyFindingWithheld = (kernel: Kernel): boolean =>
  anyDeleted(kernel) ||
  kernel.one(
    sql`SELECT 1 AS held FROM ${REACH} r WHERE r.names_finding = 1 AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) LIMIT 1`,
  ) !== null;

// ---- how an edition stands ----

/** What a docket entry says, read again for the reason it put on a stamp. */
const reasonOf = (kernel: Kernel, of: Id<"CASE">, entry: number): string => {
  const row = kernel.one(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  if (row === null) throw new Error("publication: a stamp's entry is not held");
  return (JSON.parse(textOf(kernel, text(row, "text_sha256"))) as { readonly body: { readonly reason: string } }).body
    .reason;
};

function stampOf(kernel: Kernel, row: Row): Stamp {
  const at = text(row, "at") as Instant;
  const by: OrderRef = { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") };
  if (row["stamp"] === "withdrawn") {
    const withheld = entryWithheldBy(kernel, by.case, by.entry);
    return {
      at,
      is: "withdrawn",
      entry: by.entry,
      reason: withheld === null ? reasonOf(kernel, by.case, by.entry) : { withheld },
    };
  }
  if (row["stamp"] === "deleted") {
    const withheld = entryWithheldBy(kernel, by.case, by.entry);
    const { ground, reason } = deletionAt(kernel, by);
    return {
      at,
      is: "deleted",
      entry: by.entry,
      ground: ground.is,
      reason: withheld === null ? reason : { withheld },
    };
  }
  const places = text(row, "places");
  const held = kernel.rows(
    sql`SELECT h.effect, h.part, e.by_entry FROM ${HOLDS} h LEFT JOIN ${ENDS} e ON e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place WHERE h.order_case = ${by.case} AND h.order_entry = ${by.entry} AND h.place IN (SELECT value FROM json_each(${places})) ORDER BY h.place`,
  );
  const [first, ...rest] = held.map((one) => JSON.parse(text(one, "part")) as OrderedPart);
  if (first === undefined || held[0] === undefined) throw new Error("publication: an order's stamp names no part");
  const ended = held.map((one) => wholeOrNull(one, "by_entry")).filter((entry) => entry !== null);
  return {
    at,
    is: "ordered",
    by,
    effect: text(held[0], "effect") as Withholding["effect"],
    parts: [first, ...rest],
    endedBy: [...new Set(ended)].sort((a, b) => a - b),
  };
}

/** How an edition stands, with what is withheld from it where the caller has read that already. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export function standingOf(
  kernel: Kernel,
  ref: EditionRef,
  standing: readonly Standing[] = withheldFrom(kernel, ref),
): EditionStanding {
  const newest = newestOf(kernel, ref.case);
  const stamps = kernel
    .rows(
      sql`SELECT stamp, by_case, by_entry, places, at FROM ${STAMPS} WHERE case_id = ${ref.case} AND edition = ${ref.edition} ORDER BY write_order`,
    )
    .map((row) => stampOf(kernel, row));
  return {
    newest: newest !== null && newest > ref.edition ? newest : null,
    withdrawn: stamps.some(({ is }) => is === "withdrawn"),
    deletedBy: deletedBy(kernel, ref),
    stamps,
    withheld: standing.map(({ withholding }) => withholding),
  };
}

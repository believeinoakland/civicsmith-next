// What the published editions state of documents and files, and what one part of a court order reaches in them, as the
// docket asks it when an order is placed.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { type CaseFileEntry, caseFilePath, readCaseFilePath } from "@civicsmith/slice-case-judging";
import type {
  DocumentStated,
  EditionReached,
  EditionRef,
  EditionsAsked,
  EditionsReached,
  OrderPartAsked,
} from "@civicsmith/slice-public-docket";
import {
  figureFilesAt,
  findingText,
  givenFrom,
  inFindingText,
  NO_WORDS,
  namesAFinding,
  saidOfMaterial,
} from "./contents.ts";
import { editionRef, inJson, type Kernel, text } from "./kernel.ts";
import { covers, valueAt } from "./paths.ts";
import { deletedBy, documentAt } from "./standing.ts";
import { ARCHIVES, DELETIONS, EDITIONS, FILES, NAMINGS, SIGNATURES, TAKEN, WORDS } from "./tables.ts";
import { wordsDigest, wordsOfDocument } from "./words.ts";

// ---- what the editions state and carry ----

const statedBy = (row: Row): DocumentStated => ({
  document: text(row, "id") as Id<string>,
  material: text(row, "named") as Sha256Hex,
  at: editionRef(row),
});

const OF_A_DOCUMENT: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text"]);

/** Every statement of a document, by editions deleted since too: the row of its signature stays. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function documentsStated(
  kernel: Kernel,
  by: Parameters<EditionsAsked["documentsStated"]>[0],
): readonly DocumentStated[] {
  if (!("at" in by)) {
    const [column, all] = "materials" in by ? (["named", by.materials] as const) : (["id", by.documents] as const);
    const rows = [...inJson(new Set<string>(all))].flatMap((json) =>
      kernel.rows(
        column === "named"
          ? sql`SELECT id, named, case_id, edition, write_order FROM ${SIGNATURES} WHERE of_kind = 'material' AND named IN (SELECT value FROM json_each(${json}))`
          : sql`SELECT id, named, case_id, edition, write_order FROM ${SIGNATURES} WHERE of_kind = 'material' AND id IN (SELECT value FROM json_each(${json}))`,
      ),
    );
    return rows.sort((a, b) => Number(a["write_order"]) - Number(b["write_order"])).map(statedBy);
  }
  const { at, path } = by;
  const entry = readCaseFilePath(path);
  if (entry === null || !("material" in entry) || !OF_A_DOCUMENT.has(entry.is)) return [];
  const held = kernel.one(
    sql`SELECT 1 AS held FROM ${FILES} WHERE case_id = ${at.case} AND edition = ${at.edition} AND path = ${path}`,
  );
  if (held === null) return [];
  return kernel
    .rows(
      sql`SELECT id, named, case_id, edition FROM ${SIGNATURES} WHERE of_kind = 'material' AND case_id = ${at.case} AND edition = ${at.edition} AND named = ${entry.material} ORDER BY place`,
    )
    .map(statedBy);
}

/** Every edition that stands and carries each file, and from which it wasn't taken: in its case file, as its manifest or
 *  as an archive. */
export const carrying = (kernel: Kernel, files: readonly Sha256Hex[]): ReturnType<EditionsAsked["carrying"]> => {
  const found = new Map<string, EditionRef[]>();
  for (const json of inJson(new Set(files)))
    for (const row of kernel.rows(
      sql`SELECT c.sha256, c.case_id, c.edition FROM (SELECT f.sha256, f.case_id, f.edition FROM ${FILES} f WHERE f.sha256 IN (SELECT value FROM json_each(${json})) AND (f.held = 'text' OR NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = f.case_id AND t.edition = f.edition AND t.sha256 = f.sha256)) UNION SELECT manifest, case_id, edition FROM ${EDITIONS} WHERE manifest IN (SELECT value FROM json_each(${json})) UNION SELECT a.sha256, a.case_id, a.edition FROM ${ARCHIVES} a WHERE NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = a.case_id AND t.edition = a.edition AND t.sha256 = a.sha256) AND a. sha256 IN (SELECT value FROM json_each(${json}))) c JOIN ${EDITIONS} e ON e.case_id = c.case_id AND e.edition = c.edition WHERE NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = c.case_id AND d.edition = c.edition) ORDER BY e.write_order`,
    )) {
      const file = text(row, "sha256");
      found.set(file, [...(found.get(file) ?? []), editionRef(row)]);
    }
  return files.map((file) => ({ file, at: found.get(file) ?? [] }));
};

// ---- what an order reaches ----

/** The folder of a case file that holds what an edition keeps beside a fingerprint. */
const folderOf = (material: Sha256Hex): string => caseFilePath({ is: "original", material }).replace(/[^/]*$/, "");

/** Every file that an edition keeps beside a fingerprint it states of a document, but for a text without a word. */
function filesUnder(
  kernel: Kernel,
  material: Sha256Hex,
  document: Id<string> | null = null,
): readonly { readonly sha256: Sha256Hex; readonly is: CaseFileEntry["is"] }[] {
  const folder = folderOf(material);
  return kernel
    .rows(
      sql`SELECT DISTINCT f.sha256, f.path FROM ${FILES} f JOIN ${SIGNATURES} s ON s.case_id = f.case_id AND s.edition = f.edition WHERE s.of_kind = 'material' AND s.named = ${material} AND (${document} IS NULL OR s.id = ${document}) AND f.path >= ${folder} AND f.path < ${`${folder}~`}`,
    )
    .flatMap((row) => {
      const entry = readCaseFilePath(text(row, "path"));
      return entry === null || text(row, "sha256") === NO_WORDS
        ? []
        : [{ sha256: text(row, "sha256") as Sha256Hex, is: entry.is }];
    });
}
/** The files that hold a document whole, or its words. */
const IS_IT: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text", "container"]);

/** Every file by which one edition carries, or carried, a document it states, and each that went with it once it was
 *  deleted there: the rows of its files stay, whatever was deleted since. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export function documentFiles(kernel: Kernel, { case: of, edition }: EditionRef, material: Sha256Hex): Sha256Hex[] {
  const folder = folderOf(material);
  const own = kernel
    .rows(
      sql`SELECT sha256, path FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND path >= ${folder} AND path < ${`${folder}~`} ORDER BY path`,
    )
    .flatMap((row) => {
      const is = readCaseFilePath(text(row, "path"))?.is;
      return is !== undefined && IS_IT.has(is) ? [text(row, "sha256") as Sha256Hex] : [];
    });
  const went = kernel
    .rows(
      sql`SELECT DISTINCT t.sha256 FROM ${TAKEN} t JOIN ${FILES} f ON f.case_id = t.case_id AND f.edition = t.edition AND f.sha256 = t.sha256 WHERE t.case_id = ${of} AND t.edition = ${edition} AND t.material = ${material} AND f.held = 'file' ORDER BY t.sha256`,
    )
    .map((row) => text(row, "sha256") as Sha256Hex);
  return [...new Set([...own, ...went])].filter((file) => file !== NO_WORDS);
}

/** Finds what one part of an order reaches in the editions that stand, whatever case they are of. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export function reached(kernel: Kernel, asked: OrderPartAsked): EditionsReached {
  const { case: of, concerned, part } = asked;
  const all = new Map<string, EditionReached>();
  const reach = (found: EditionReached): void => void all.set(canonicalJson(found), found);
  /** The digests withheld wherever they are carried. */
  const files = new Set<Sha256Hex>();
  /** The words withheld wherever they are the whole of a field, by their digest. */
  const words = new Map<Sha256Hex, string>();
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
    reach({ reached: "field", in: ref, at, namesFinding: namesAFinding(document, at) });
    withheldPaths.set(keyOf(ref), [...(withheldPaths.get(keyOf(ref)) ?? []), at]);
    for (const finding of inFindingText(document, at)) files.add(findingText(document, finding).sha256);
    for (const digest of figureFilesAt(document, at)) files.add(digest);
  };

  /** The files that the documents a part names are, in each form an edition states them. */
  const itsFiles = (): void => {
    for (const { document, material } of documentsStated(kernel, { documents: asked.documents }))
      for (const file of filesUnder(kernel, material, document)) if (IS_IT.has(file.is)) files.add(file.sha256);
  };

  /** Keeps the words that fields of a document hold. */
  const wordsAt = (document: CaseDocument, paths: readonly string[]): void => {
    for (const said of wordsOfDocument(document))
      if (paths.some((at) => covers(at, said.at))) words.set(wordsDigest(said.text), said.text);
  };

  /** The words kept, wherever else they are the whole of a field. */
  const sameWords = (): void => {
    const elsewhere = new Map<string, EditionRef>();
    for (const json of inJson(words.keys()))
      for (const row of kernel.rows(
        sql`SELECT DISTINCT w.case_id, w.edition, e.write_order FROM ${WORDS} w JOIN ${EDITIONS} e ON e.case_id = w.case_id AND e.edition = w.edition WHERE w.word IN (SELECT value FROM json_each(${json})) ORDER BY e.write_order`,
      ))
        elsewhere.set(keyOf(editionRef(row)), editionRef(row));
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
    wordsAt(document, paths);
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
    sameWords();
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

  const answer = (matched: boolean): EditionsReached => ({
    matched,
    reached: [...all.values()],
    files: [...files],
    words: [...words.values()],
  });
  // An edition deleted, or not held here, has no file and no field to name.
  const isHere =
    !("edition" in part) || (concerned.includes(part.edition) && stands({ case: of, edition: part.edition }));
  switch (part.part) {
    case "edition":
      for (const edition of concerned) {
        const ref = { case: of, edition };
        if (stands(ref)) reach({ reached: "edition", in: ref, namesFinding: true });
        if (!concerned.includes(edition + 1)) saidByTheNext(edition);
      }
      return answer(concerned.length > 0);
    case "material": {
      const matched = kernel.one(
        sql`SELECT 1 AS held FROM ${NAMINGS} WHERE name = ${part.material} AND case_id = ${of} LIMIT 1`,
      );
      const stated = documentsStated(kernel, { documents: asked.documents }).map((one) => one.material);
      for (const material of new Set([part.material, ...asked.materials, ...stated])) {
        files.add(material);
        for (const file of filesUnder(kernel, material)) files.add(file.sha256);
        for (const row of kernel.rows(
          sql`SELECT n.case_id, n.edition FROM ${NAMINGS} n JOIN ${EDITIONS} e ON e.case_id = n.case_id AND e.edition = n.edition WHERE n.name = ${material} ORDER BY e.write_order`,
        )) {
          const ref = editionRef(row);
          const document = documentOf(ref);
          const paths = saidOfMaterial(document, material);
          for (const at of paths) field(ref, at);
          for (const digest of givenFrom(document, material)) files.add(digest);
          // What the list of documents says of it, such as who had it, may be said as truly of another.
          wordsAt(
            document,
            paths.filter((at) => !covers("materials", at)),
          );
        }
      }
      sameWords();
      return answer(matched !== null);
    }
    case "file": {
      itsFiles();
      const file = kernel.one(
        sql`SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${part.edition} AND path = ${part.path}`,
      );
      const entry = readCaseFilePath(part.path);
      if (!isHere || file === null || entry === null) return answer(false);
      const ref = { case: of, edition: part.edition };
      if (entry.is === "case_document" || entry.is === "complete_edition") {
        reach({ reached: "text", in: ref, namesFinding: true });
        saidByTheNext(part.edition);
      } else if (asked.documents.length === 0) {
        const digest = text(file, "sha256") as Sha256Hex;
        files.add(digest);
        for (const { at } of carrying(kernel, [digest]))
          for (const carrier of at) reach({ reached: "file", in: carrier, sha256: digest, namesFinding: false });
        if (entry.is === "finding") {
          // A finding's own text is stated in the case's text too, field by field.
          const its = documentOf(ref);
          const place = its.chain.findIndex(({ key }) => key === entry.finding);
          const fieldsOfIt = wordsOfDocument(its)
            .map(({ at }) => at)
            .filter((at) => covers(`chain[${place}]`, at) && inFindingText(its, at).length > 0);
          fields(part.edition, fieldsOfIt);
        }
      }
      return answer(true);
    }
    case "field": {
      const at = { case: of, edition: part.edition };
      if (!isHere || valueAt(documentOf(at), part.at) === undefined) return answer(false);
      fields(part.edition, [part.at]);
      return answer(true);
    }
    case "entry":
      itsFiles();
      return answer(true);
  }
}

// The fingerprints a document stands under in the published record: sealed where a copy of it travels, plain where it
// went as it was sent. Nothing public joins the two; the editions' ids and the docket's own rows do.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-document";
import {
  type CourtOrder,
  type EditionRef,
  type EntryRef,
  editionAsSigned,
  editionsNaming,
  type Naming,
  type OrderedPart,
  type PublishedPage,
  type PublishedPosition,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { referred } from "./record.ts";
import type { State } from "./state.ts";
import { PLACED } from "./tables.ts";
import { digestOf, must } from "./values.ts";

type Document = Id<string>;
type Named = Parameters<typeof editionsNaming>[1];
type Material = ReturnType<typeof materialsOf>[number];

function* namings(state: State, named: Named): Generator<Naming> {
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<Naming> = editionsNaming(state.given.publication, named, after, 200);
    yield* page.items;
    after = page.next;
  } while (after !== null);
}
const materialsOf = (state: State, at: EditionRef) =>
  must(editionAsSigned(state.given.publication, at), "an edition that names something").document.materials;

/** Each fingerprint that an order's `material` names: itself, and those stated with the file it is the digest of. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const fingerprintsNamed = (state: State, material: string): readonly string[] => [
  material,
  ...state
    .rows(sql`SELECT DISTINCT named FROM ${PLACED} WHERE carried = ${material} AND named IS NOT NULL`)
    .map(({ named }) => String(named)),
];

type Form = { readonly material: Sha256Hex } & ({ readonly edition: EditionRef } | { readonly entry: EntryRef });
/** Every edition and entry that states a document, with the fingerprint it states. */
function* formsOf(state: State, document: Document): Generator<Form> {
  const seen = new Set<string>();
  for (const { at } of namings(state, { id: document })) {
    const key = `${at.case} ${at.edition}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const { document: its, sha256 } of materialsOf(state, at))
      if (its === document) yield { material: sha256, edition: at };
  }
  for (const row of state.rows(
    sql`SELECT case_id, entry, named FROM ${PLACED} WHERE document = ${document} AND named IS NOT NULL ORDER BY write_order`,
  ))
    yield {
      material: String(row.named) as Sha256Hex,
      entry: { case: String(row.case_id) as Id<"CASE">, entry: Number(row.entry) },
    };
}

const OF_DOCUMENT: ReadonlySet<string> = new Set(["original", "copy", "extracted_text"]);
/** What the parts of an order on a case's docket name: the fingerprints, and the documents that stand under them. */
function namedBy(state: State, of: Id<"CASE">, parts: readonly OrderedPart[]) {
  const names = new Set<string>();
  const documents = new Set<Document>();
  for (const part of parts) {
    if (part.part === "material") for (const name of fingerprintsNamed(state, part.material)) names.add(name);
    if (part.part === "file") {
      const file = readCaseFilePath(part.path);
      if (file !== null && "material" in file && OF_DOCUMENT.has(file.is)) names.add(file.material);
    }
    if (part.part === "entry")
      for (const { named } of state.rows(
        sql`SELECT named FROM ${PLACED} WHERE case_id = ${of} AND entry = ${part.entry} AND named IS NOT NULL`,
      ))
        names.add(String(named));
  }
  for (const name of names) {
    const stated = ({ sha256 }: Material) => sha256 === name;
    for (const { at } of namings(state, { capture: name as Sha256Hex }))
      for (const { document } of materialsOf(state, at).filter(stated)) documents.add(document);
    for (const { document } of state.rows(
      sql`SELECT DISTINCT document FROM ${PLACED} WHERE named = ${name} AND document IS NOT NULL`,
    ))
      documents.add(String(document) as Document);
  }
  return { names, documents };
}

/** Where a document that an order names stands under a fingerprint that it doesn't. Of the end of a hold, only those that
 *  the earlier order names. It applies no sight: all of it is public, but that it is one document. */
export function otherForms(
  state: State,
  of: Id<"CASE">,
  { editions, order }: Pick<C.OrderAsked, "editions" | "order">,
): readonly C.OtherForm[] {
  const its = order as CourtOrder;
  const { parts } = its;
  if (parts === null) return [];
  const { names, documents } = namedBy(state, of, parts);
  const isWhole = ({ case: at, edition }: EditionRef) =>
    at === of &&
    parts.some(({ part }) => part === "edition") &&
    (typeof editions === "number" ? edition === editions : edition <= editions.through);
  const isNamed = ({ case: at, entry }: EntryRef) =>
    at === of && parts.some((part) => part.part === "entry" && part.entry === entry);
  const held =
    its.effect === "unseal" ? namedBy(state, of, partsOf(state, { case: of, entry: its.order })).names : null;
  const found = new Map<Sha256Hex, { editions: EditionRef[]; entries: EntryRef[] }>();
  for (const document of documents)
    for (const form of formsOf(state, document)) {
      const { material } = form;
      if (names.has(material) || held?.has(material) === false) continue;
      if ("edition" in form ? isWhole(form.edition) : isNamed(form.entry)) continue;
      const where = found.get(material) ?? { editions: [], entries: [] };
      if ("edition" in form) where.editions.push(form.edition);
      else where.entries.push(form.entry);
      found.set(material, where);
    }
  return [...found].map(([material, where]) => ({
    material,
    here: [...where.editions, ...where.entries].some((at) => at.case === of),
    ...where,
  }));
}
/** The parts an order names, whatever withholds its entry since. */
const partsOf = (state: State, { case: of, entry }: EntryRef): readonly OrderedPart[] =>
  (referred(state, of, entry).order as CourtOrder | undefined)?.parts ?? [];

/** The documents that each part of an order names, in the order of the parts: for the row of the order, which keeps them,
 *  since an edition deleted under it names them no more. */
export const documentsNamed = (state: State, of: Id<"CASE">, order: CourtOrder): readonly (readonly Document[])[] =>
  order.effect === "unseal" ? [] : order.parts.map((part) => [...namedBy(state, of, [part]).documents]);

/** Whether an order that stands names a document, under whichever fingerprint, by whichever part, and whatever became
 *  since of the edition that carried it. An edition named whole, a field or an entry's words name none. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export function isUnderOrder(state: State, document: Document): boolean {
  const rows = state.rows(
    sql`SELECT case_id, entry, refers FROM ${PLACED} WHERE place = 'court_order' AND instr(refers, ${document}) > 0`,
  );
  return rows.some(({ case_id: of, entry, refers }) => {
    const { order, names } = JSON.parse(String(refers)) as {
      readonly order: CourtOrder;
      readonly names: ReturnType<typeof documentsNamed>;
    };
    const ends = state
      .rows(sql`SELECT refers FROM ${PLACED} WHERE place = 'court_order' AND case_id = ${String(of)}`)
      .map((row) => JSON.parse(String(row.refers)).order as CourtOrder)
      .filter((one) => one.effect === "unseal" && one.order === Number(entry));
    const isEnded = (part: OrderedPart) =>
      ends.some(({ parts }) => parts === null || parts.some((one) => digestOf(one) === digestOf(part)));
    return (order.parts ?? []).some((part, i) => names[i]?.includes(document) && !isEnded(part));
  });
}

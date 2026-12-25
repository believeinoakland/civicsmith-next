import sys; sys.path.insert(0,sys.path[0])
from sub import sub
B='/home/user/w5-document-deletion/packages/slice/public-docket/'
K='// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
sub(B+'contract.ts',[
("""That a""" if False else "What an order withholds can show it all the same, since each edition says what went\n// from it and by which entry, and an owner is told so before they sign (`OtherForm`). No draft, name or handle of a member, or source is ever given here.",
"What an order withholds, or a document's deletion\n// takes, can show it all the same, since each edition says what went from it and by which entry, and an owner is told so\n// before they sign (`OtherForm`). No draft, name or handle of a member, or source is ever given here."),
])
sub(B+'src/tables.ts',[
("""/** What an entry put on an edition: a withdrawal; a deletion; or an order, whose parts are named by their places among its
 *  own. */
""","""/** What an entry put on an edition: a withdrawal; a deletion; that of a document, once for each `material` by which it
 *  went from there, `''` for any other stamp; or an order, whose parts are named by their places among its own. */
"""),
("""export const STAMPS = published("stamps", ["case_id", "edition", "by_case", "by_entry"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, stamp TEXT NOT NULL,""","""export const STAMPS = published("stamps", ["case_id", "edition", "by_case", "by_entry", "material"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, stamp TEXT NOT NULL, material TEXT NOT NULL,"""),
])
sub(B+'src/entry-format.ts',[
("""const ground: Shape<DeletionGround> = tagged<DeletionGround, "is">("is", {
  court_order: object({ is: word("court_order"), order: object({ case: caseId, entry: ordinal }) }),
  unlawful_to_hold""","""const byOrder = object<Extract<DeletionGround, { is: "court_order" }>>({
  is: word("court_order"),
  order: object({ case: caseId, entry: ordinal }),
});
const ground: Shape<DeletionGround> = tagged<DeletionGround, "is">("is", {
  court_order: byOrder,
  unlawful_to_hold"""),
("""  deletion: object({ kind: word("deletion"), ...listed, ground, reason: text }),
""","""  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  deletion: object({ kind: word("deletion"), ...listed, ground: byOrder, reason: text }),
  document_deletion: object({ kind: word("document_deletion"), ...listed, material: digest, ground, reason: text }),
"""),
("""/** What one field must be because""","""/** The kinds of entry that may concern every edition through one. */
const THROUGH: ReadonlySet<EntryBody["kind"]> = new Set(["withdrawal", "court_order", "document_deletion"]);

/** What one field must be because"""),
("""  if (typeof edition !== "number" && body.kind !== "withdrawal" && body.kind !== "court_order") return "edition";
""","""  if (typeof edition !== "number" && !THROUGH.has(body.kind)) return "edition";
"""),
])
sub(B+'src/orders.ts',[
("""type Deletion = Extract<EntryBody, { kind: "deletion" | "copy_deletion" }>;

""",""),
("""  EntryBody,
""",""),
("""  const by = deletedBy(kernel, at);
  return { whole: by === null ? null : { by, on: entryAt(kernel, by).date } };
};
""","""  const by = deletedBy(kernel, at);
  return {
    whole: by === null ? null : { by, on: entryAt(kernel, by).date },
    documents: documentsDeleted(kernel, at),
  };
};
"""),
("""export const deletionsOf: typeof""","""/** Each document deleted from an edition, by what it went by there, and the entry that deleted it. */
"""+K+"""export const documentsDeleted = (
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

export const deletionsOf: typeof"""),
("""    if (body.kind !== "withdrawal" && body.kind !== "deletion")
      throw new Error("public-docket: a stamp's entry is of another kind");
    const withheld = entryWithheldBy(kernel, by.case, by.entry);
    const reason = withheld === null ? body.reason : { withheld };
    return body.kind === "withdrawal"
      ? { at, is: "withdrawn", entry: by.entry, reason }
      : { at, is: "deleted", entry: by.entry, ground: (body as Deletion).ground.is, reason };
  }""","""    if (body.kind !== "withdrawal" && body.kind !== "deletion" && body.kind !== "document_deletion")
      throw new Error("public-docket: a stamp's entry is of another kind");
    const withheld = entryWithheldBy(kernel, by.case, by.entry);
    const said = { at, entry: by.entry, reason: withheld === null ? body.reason : { withheld } };
    if (body.kind === "withdrawal") return { ...said, is: "withdrawn" };
    if (body.kind === "deletion") return { ...said, is: "deleted", ground: body.ground.is };
    const material = text(row, "material") as Sha256Hex;
    return { ...said, is: "document_deleted", ground: body.ground.is, material };
  }"""),
("""SELECT case_id, edition, stamp, by_case, by_entry, places, at FROM""","""SELECT case_id, edition, stamp, material, by_case, by_entry, places, at FROM"""),
])
sub(B+'src/documents.ts',[
("""import { firstWithheld, isDeleted } from""","""import { documentsDeleted, firstWithheld, isDeleted } from"""),
("""  BytesUnknown,
  EntryRef,
""","""  BytesUnknown,
  EditionRef,
  EntryRef,
"""),
("""      readonly editions: Map<string, Contract.EditionRef>;
""","""      readonly editions: Map<string, EditionRef>;
"""),
("""      if (!isDeleted(kernel, ref)) at(material).editions.set(`${ref.case} ${ref.edition}`, ref);
""","""      if (!isDeleted(kernel, ref)) at(material).editions.set(keyOf(ref), ref);
"""),
("""// ---- what stands against a document ----
""","""// ---- what a document's deletion takes ----

const keyOf = ({ case: of, edition }: EditionRef): string => `${of} ${edition}`;

/** What the deletion of a document takes from some editions of a case, or why it takes nothing: the document, with every
 *  other of the same bytes; and, for each edition that stands and carries anything of it, each fingerprint it states of
 *  it, and each other file there that holds it, an archive that came with another document above all, by its digest. */
"""+K+"""export function documentGoing(
  kernel: Kernel,
  concerned: readonly EditionRef[],
  material: Sha256Hex,
): { readonly named: Alike; readonly from: DocumentPlaces } | "material_unknown" | "already_deleted" {
  const { editions } = kernel;
  const standing = concerned.filter((at) => !isDeleted(kernel, at));
  const isStanding = (at: EditionRef): boolean => standing.some((one) => keyOf(one) === keyOf(at));
  const stating = editions.documentsStated({ materials: [material] }).filter((one) => isStanding(one.at));
  const archive = kernel.one(sql`SELECT 1 AS held FROM ${BYTES} WHERE archive = ${material} LIMIT 1`);
  if (stating.length === 0 && archive === null) return "material_unknown";

  const named = alike(kernel, [...new Set(stating.map((one) => one.document))], [material]);
  const forms = editions
    .documentsStated({ documents: [...named.documents] })
    .filter((one) => isStanding(one.at))
    .map(({ at, material: its }) => ({ at, material: its, files: editions.documentFiles(at, its) }));
  const holding = [...new Set([...named.digests, ...named.archives])];
  const carriers = new Map(
    editions
      .carrying([...new Set([...forms.flatMap(({ files }) => files), ...holding])])
      .map(({ file, at }) => [file, new Set(at.map(keyOf))]),
  );
  const from = standing.flatMap((at) => {
    const isHere = (file: Sha256Hex): boolean => carriers.get(file)?.has(keyOf(at)) === true;
    const its = forms.filter((one) => keyOf(one.at) === keyOf(at) && one.files.some(isHere));
    const beside = holding.filter((file) => isHere(file) && !its.some(({ files }) => files.includes(file)));
    return [...new Set([...its.map((one) => one.material), ...beside])].map((one) => ({ at, material: one }));
  });
  if (from.length > 0) return { named, from };
  const isGone =
    forms.some(({ files }) => files.length > 0) ||
    standing.some((at) => documentsDeleted(kernel, at).some((one) => one.material === material));
  return isGone ? "already_deleted" : "material_unknown";
}
/** Each edition a document is deleted from, with what it goes by there. */
export type DocumentPlaces = readonly { readonly at: EditionRef; readonly material: Sha256Hex }[];

/** Whether a part of an order on a case's docket names a document, in whichever form, or is the path of an archive that
 *  was named by its digest. */
export function isDocumentNamed(kernel: Kernel, of: Id<"CASE">, part: OrderedPart, document: Alike): boolean {
  if (part.part === "file") {
    const file = digestAt(part.path);
    if (file !== null && document.digests.has(file)) return true;
  }
  const named = documentsNamed(kernel, of, part);
  return (
    named !== null &&
    ([...document.documents].some((one) => named.documents.has(one)) ||
      [...document.digests].some((one) => holds(named, one)))
  );
}

/** The other forms under which a document's deletion takes it. */
export function formsGoing(from: DocumentPlaces, given: Sha256Hex): readonly OtherForm[] {
  const forms = new Map<Sha256Hex, EditionRef[]>();
  for (const { at, material } of from)
    if (material !== given) forms.set(material, [...(forms.get(material) ?? []), at]);
  return [...forms].map(([material, editions]) => ({ material, part: null, editions, entries: [] }));
}

// ---- what stands against a document ----
"""),
("""sql`SELECT d.case_id, d.entry, d.kind, d.target, s.edition FROM ${ENTRIES} d LEFT JOIN ${STAMPS} s ON s.by_case = d.case_id AND s.by_entry = d.entry AND s.stamp = 'deleted' WHERE""","""sql`SELECT d.case_id, d.entry, d.kind, d.target FROM ${ENTRIES} d WHERE"""),
("""    const at = { case: by.case, edition: whole(row, "edition") };
    const { editions } = kernel;
    const stated = editions.documentsStated({ at, path: null });
    yield {
      by,
      named: alike(
        kernel,
        stated.map((one) => one.document),
        stated.flatMap(({ material }) => [material, ...editions.documentFiles(at, material)]),
      ),
    };
""","""    const gone = kernel
      .rows(sql`SELECT edition, material FROM ${STAMPS} WHERE by_case = ${by.case} AND by_entry = ${by.entry}`)
      .map((one) => ({ edition: whole(one, "edition"), material: text(one, "material") as Sha256Hex }));
    const { editions } = kernel;
    yield {
      by,
      named: alike(
        kernel,
        editions.documentsStated({ materials: gone.map((one) => one.material) }).map((one) => one.document),
        gone.flatMap(({ edition, material }) => [
          material,
          ...editions.documentFiles({ case: by.case, edition }, material),
        ]),
      ),
    };
"""),
])
sub(B+'src/judge.ts',[
("""import { caseFilePath } from "@civicsmith/slice-case-judging";
""",""),
("""import { barsAgainst, bytesStated, documentsNamed, isNamedBy } from "./documents.ts";
""","""import {
  type Alike,
  barsAgainst,
  bytesStated,
  type DocumentPlaces,
  documentGoing,
  documentsNamed,
  isDocumentNamed,
  isNamedBy,
} from "./documents.ts";
"""),
("""// The files that hold the whole of an edition's text. A field's part has no path.
const CASE_TEXT = caseFilePath({ is: "case_document" });
const COMPLETE_EDITION = caseFilePath({ is: "complete_edition" });

/** Whether an order that stands now requires deletion of something the edition carries. An order placed on another case's
 *  docket may. Where it names a whole edition, or the whole of its text, what the next one says again of it is withheld
 *  there and is no ground: an edition stays whole that comes after one deleted. What an order names by itself, a field or
 *  a finding's text, is a ground wherever it stands. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
""","""/** Whether an order that stands now names an edition whole and requires its deletion. Nothing but that part reaches an
 *  edition whole, and only on its own case's docket. */
"""),
("""AND h.effect = 'delete' AND (r.at IS NULL OR r.at NOT LIKE 'previous.%' OR NOT (json_extract(h.part, '$.part') = 'edition' OR ifnull(json_extract(h.part, '$.path'), '') IN (${CASE_TEXT}, ${COMPLETE_EDITION}))) AND NOT""","""AND r.reached = 'edition' AND h.effect = 'delete' AND NOT"""),
("""/** Whether an order that stands now requires deletion of an entry, whose""","""/** Whether an order that stands now requires deletion of a document, by whichever part and on whichever docket. */
"""+K+"""const requiresDocumentDeletion = (kernel: Kernel, order: OrderRef, document: Alike): boolean =>
  kernel
    .rows(
      sql`SELECT h.part FROM ${HOLDS} h WHERE h.order_case = ${order.case} AND h.order_entry = ${order.entry} AND h.effect = 'delete' AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place)`,
    )
    .some((row) => isDocumentNamed(kernel, order.case, JSON.parse(text(row, "part")) as OrderedPart, document));

/** Whether an order that stands now requires deletion of an entry, whose"""),
("""/** What an entry does beyond being placed, found while it is judged: the editions held here that it concerns; what its
 *  order reaches; and which of an earlier order's parts it ends. */
""","""/** What an entry does beyond being placed, found while it is judged: the editions held here that it concerns; what its
 *  order reaches; which of an earlier order's parts it ends; and where its deletion takes a document from. */
"""),
("""  readonly ended: readonly number[];
};
const NONE: Effects = { concerned: [], reached: [], ended: [] };
""","""  readonly ended: readonly number[];
  readonly from: DocumentPlaces;
};
const NONE: Effects = { concerned: [], reached: [], ended: [], from: [] };
"""),
("""  // can't be quoted here, nor the edition deleted.
  const needed = Math.max(body.kind === "new_edition" ? body.newer : 0, body.kind === "deletion" ? through : 0);
""","""  // can't be quoted here, nor the edition deleted, nor a document from it alone.
  const isDeleting = body.kind === "deletion" || (body.kind === "document_deletion" && entry.edition === through);
  const needed = Math.max(body.kind === "new_edition" ? body.newer : 0, isDeleting ? through : 0);
"""),
("""    if (body.ground.is === "court_order" && !requiresDeletion(kernel, body.ground.order, ref))
      return no("order_unmatched");
  }
""","""    if (!requiresDeletion(kernel, body.ground.order, ref)) return no("order_unmatched");
  }
  let from: DocumentPlaces = [];
  if (body.kind === "document_deletion") {
    const going = documentGoing(
      kernel,
      concerned.map((edition) => ({ case: of, edition })),
      body.material,
    );
    if (typeof going === "string") return no(going);
    if (body.ground.is === "court_order" && !requiresDocumentDeletion(kernel, body.ground.order, going.named))
      return no("order_unmatched");
    from = going.from;
  }
"""),
("""effects: { concerned, reached, ended } };""","""effects: { concerned, reached, ended, from } };"""),
("""  "deletion",
  "copy_deletion",
""","""  "deletion",
  "document_deletion",
  "copy_deletion",
"""),
])
sub(B+'src/placing.ts',[
("""import { keepBytes, type Ordered,""","""import { formsGoing, keepBytes, type Ordered,"""),
("""  places: readonly number[] = [],
): void =>""","""  places: readonly number[] = [],
  material: Sha256Hex | "" = "",
): void =>"""),
("""    stamp,
    places: canonicalJson(places),""","""    stamp,
    material,
    places: canonicalJson(places),"""),
("""  { entry: { case: of, entry, edition, body }, key }: EntryAct,
): DeletionPlaced | null {
  if (body.kind !== "deletion" && body.kind !== "copy_deletion") return null;
  const placed = { by: { case: of, entry }, ground: body.ground, key };
""","""  { entry: { case: of, entry, edition, body }, key }: EntryAct,
  { from }: Effects,
): DeletionPlaced | null {
  if (body.kind !== "deletion" && body.kind !== "document_deletion" && body.kind !== "copy_deletion") return null;
  const placed = { by: { case: of, entry }, ground: body.ground, key };
  if (body.kind === "document_deletion") return { ...placed, deletes: "document", from };
"""),
("""    if (body.kind === "court_order") {
      const { order } = body;
      moves.push(""","""    if (body.kind === "document_deletion") {
      for (const { at: ref, material } of effects.from) putStamp(tx, ref, by, "document_deleted", at, [], material);
      for (const edition of new Set(effects.from.map((one) => one.at.edition)))
        moves.push({ case: of, at, happened: "document_deleted", edition, entry: entry.entry });
    }
    if (body.kind === "court_order") {
      const { order } = body;
      moves.push("""),
("""deletionOf(kernel, act));""","""deletionOf(kernel, act, effects));"""),
("""  return accept({
    stamps: isStamping ? effects.concerned.map((edition) => ({ case: of, edition })) : [],
    reaches: [...reached.values()],
    entries: [...entries.values()],
    otherForms: otherFormsOf(kernel, of, parts),
  });""","""  const editions = isStamping ? effects.concerned : new Set(effects.from.map((one) => one.at.edition));
  return accept({
    stamps: [...editions].map((edition) => ({ case: of, edition })),
    reaches: [...reached.values()],
    entries: [...entries.values()],
    otherForms:
      body.kind === "document_deletion" ? formsGoing(effects.from, body.material) : otherFormsOf(kernel, of, parts),
  });"""),
])

// What would refuse a verified entry as the published record stands. It is asked when the entry is cleared or foreseen,
// so that nothing is carried for one that would be refused, and again inside the commit.
import { canonicalJson, type Id, type Instant, type Refused, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { orderedWords } from "@civicsmith/slice-case-document";
import type {
  ActBrings,
  CourtOrder,
  DocketEntry,
  EditionRef,
  EntryFacts,
  EntryRefusal,
  OrderedPart,
  OrderRef,
  RefusalDetail,
  StoredFileAsked,
} from "../contract.ts";
import type { EntryAct } from "./crossing.ts";
import {
  type Alike,
  barsAgainst,
  bytesStated,
  type DocumentPlaces,
  documentGoing,
  documentsNamed,
  isDocumentNamed,
  isNamedBy,
} from "./documents.ts";
import { fileOf } from "./entry-format.ts";
import { type Kernel, text, whole } from "./kernel.ts";
import { goesOnFrom } from "./numbers.ts";
import { copyDeletedBy, isDeleted, withheldFrom } from "./orders.ts";
import { refuse } from "./outcome.ts";
import { type On, type Reached, reachOf } from "./reach.ts";
import { dayAt } from "./shape.ts";
import { ENDS, ENTRIES, HOLDS, REACH } from "./tables.ts";
import { textOf } from "./texts.ts";
import { wordsDigest, wordsOfEntry } from "./words.ts";

const entryRow = (kernel: Kernel, of: Id<"CASE">, entry: number): Row | null =>
  kernel.one(sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);

/** The editions held here that an entry concerns, by number. */
const editionsConcerned = (edition: DocketEntry["edition"], held: number): readonly number[] =>
  typeof edition === "number"
    ? [edition].filter((one) => one <= held)
    : Array.from({ length: Math.min(edition.through, held) }, (_, i) => i + 1);

/** What a new edition says changed, as an entry must quote it now, or `null` for one deleted. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
function quotable(kernel: Kernel, at: EditionRef): readonly string[] | null {
  const said = kernel.editions.whatChanged(at);
  if (said === null) return null;
  const standing = withheldFrom(kernel, at);
  return said.says.map((sentence, i) => {
    const place = `statements.what_changed[${i}].text`;
    const by = standing.find(
      ({ reached, withholding }) =>
        reached === "edition" || reached === "text" || (withholding.at !== null && covers(withholding.at, place)),
    )?.withholding.by;
    return by === undefined ? sentence : orderedWords(by, said.format);
  });
}

/** Whether a path is another, or stands beneath it. */
const covers = (above: string, path: string): boolean =>
  path.startsWith(above) && (path.length === above.length || path[above.length] === "." || path[above.length] === "[");

/** The parts of an earlier order that a later one ends, by their places among its own, or the place among the later
 *  one's parts of the first that the earlier does not hold. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
function endedBy(
  kernel: Kernel,
  of: Id<"CASE">,
  order: Extract<CourtOrder, { effect: "unseal" }>,
): { readonly places: readonly number[] } | { readonly unmatched: number | null } {
  const held = kernel
    .rows(
      sql`SELECT h.place, h.part FROM ${HOLDS} h WHERE h.order_case = ${of} AND h.order_entry = ${order.order} AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place) ORDER BY h.place`,
    )
    .map((row) => ({ place: whole(row, "place"), part: text(row, "part") }));
  if (order.parts === null) return held.length === 0 ? { unmatched: null } : { places: held.map(({ place }) => place) };
  const places = new Set<number>();
  for (const [i, part] of order.parts.entries()) {
    const named = held.filter((one) => one.part === canonicalJson(part));
    if (named.length === 0) return { unmatched: i };
    for (const { place } of named) places.add(place);
  }
  return { places: [...places] };
}

/** Whether the withdrawals held here name already every edition that another would. It is read from what they say, since
 *  an edition this copy lacks has no stamp. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
function isWithdrawn(kernel: Kernel, of: Id<"CASE">, edition: DocketEntry["edition"]): boolean {
  const named = kernel
    .rows(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'withdrawal'`)
    .map((row) => (JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry).edition);
  let through = Math.max(0, ...named.map((one) => (typeof one === "number" ? 0 : one.through)));
  if (typeof edition === "number") return edition <= through || named.includes(edition);
  while (named.includes(through + 1)) through++;
  return edition.through <= through;
}

/** A file or a field of an edition the entry does not concern. */
const isOutOfConcern = (part: OrderedPart, edition: DocketEntry["edition"]): boolean =>
  (part.part === "file" || part.part === "field") &&
  (typeof edition === "number" ? part.edition !== edition : part.edition > edition.through);

// ---- what a deletion rests on ----

/** Whether an order that stands now names an edition whole and requires its deletion. Nothing but that part reaches an
 *  edition whole, and only on its own case's docket. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
const requiresDeletion = (kernel: Kernel, order: OrderRef, { case: of, edition }: EditionRef): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${REACH} r JOIN ${HOLDS} h ON h.order_case = r.order_case AND h.order_entry = r.order_entry AND h.place = r.place WHERE r.order_case = ${order.case} AND r.order_entry = ${order.entry} AND r.case_id = ${of} AND r.edition = ${edition} AND r.reached = 'edition' AND h.effect = 'delete' AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) LIMIT 1`,
  ) !== null;

/** Whether an order that stands now requires deletion of a document, by whichever part and on whichever docket. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
const requiresDocumentDeletion = (kernel: Kernel, order: OrderRef, document: Alike): boolean =>
  kernel
    .rows(
      sql`SELECT h.part FROM ${HOLDS} h WHERE h.order_case = ${order.case} AND h.order_entry = ${order.entry} AND h.effect = 'delete' AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place)`,
    )
    .some((row) => isDocumentNamed(kernel, order.case, JSON.parse(text(row, "part")) as OrderedPart, document));

/** Whether an order that stands now requires deletion of an entry, whose copy goes with it, of the document it brings, or
 *  of the bytes of that copy. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function requiresCopyDeletion(kernel: Kernel, order: OrderRef, of: Id<"CASE">, target: Row): boolean {
  const [document, copy] = [text(target, "captured_document"), text(target, "captured_sha256") as Sha256Hex];
  return kernel
    .rows(
      sql`SELECT h.part, EXISTS (SELECT 1 FROM ${REACH} r WHERE r.order_case = h.order_case AND r.order_entry = h.order_entry AND r.place = h.place AND r.reached = 'file' AND r.sha256 = ${copy}) AS reaches FROM ${HOLDS} h WHERE h.order_case = ${order.case} AND h.order_entry = ${order.entry} AND h.effect = 'delete' AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = h.order_case AND e.order_entry = h.order_entry AND e.place = h.place)`,
    )
    .some((row) => {
      const part = JSON.parse(text(row, "part")) as OrderedPart;
      if (whole(row, "reaches") === 1) return true;
      if (part.part === "entry" && order.case === of && part.entry === whole(target, "entry")) return true;
      return documentsNamed(kernel, order.case, part)?.documents.has(document as Id<string>) === true;
    });
}

// ---- judging it ----

/** What its caller says of an entry, where that fits the entry's text; anything else is a defect and throws. */
export function fittingFacts({ body }: DocketEntry, { brings }: EntryFacts): EntryFacts {
  const states = "captured" in body && body.captured !== null;
  if (states !== (typeof brings === "string" && brings !== ""))
    throw new TypeError("public-docket: an entry's document is given where its text states a copy, and nowhere else");
  return Object.freeze({ brings });
}

/** What an entry does beyond being placed, found while it is judged: the editions held here that it concerns; what its
 *  order reaches; which of an earlier order's parts it ends; and where its deletion takes a document from. */
export type Effects = {
  readonly concerned: readonly number[];
  readonly reached: readonly Reached[];
  readonly ended: readonly number[];
  readonly from: DocumentPlaces;
};
const NONE: Effects = { concerned: [], reached: [], ended: [], from: [] };

/** The document an entry states, as `barsOver` takes one. */
export const documentStated = ({ body }: DocketEntry, { brings }: EntryFacts): ActBrings["documents"] =>
  brings === null || !("captured" in body) || body.captured === null
    ? []
    : [{ document: brings, material: body.captured.sha256, sealed: body.captured.sealed }];

type Judged =
  | { readonly judged: Refused<EntryRefusal, RefusalDetail>; readonly effects: Effects }
  | { readonly judged: "clear" | "held"; readonly effects: Effects };

/** `stored` is the entry's file as the store had it, once it was asked. */
export function judgeEntry(
  kernel: Kernel,
  {
    entry,
    project,
    signer,
    ...act
  }: Pick<EntryAct, "entry" | "project" | "signer"> & {
    readonly text: Pick<EntryAct["text"], "sha256">;
  },
  facts: EntryFacts,
  stored: StoredFileAsked | null = null,
): Judged {
  const no = (code: EntryRefusal, detail: RefusalDetail = {}): Judged => ({
    judged: refuse(code, detail),
    effects: NONE,
  });
  const { case: of, body } = entry;
  if (entryRow(kernel, of, entry.entry)?.["text_sha256"] === act.text.sha256) return { judged: "held", effects: NONE };
  const { publishedAt } = kernel.held(of);
  const held = publishedAt.length;
  const last = goesOnFrom(kernel, of, held);
  if (last === null) return no("numbers_unsure");
  if (entry.entry !== last.entry + 1 || entry.previous !== last.sha256) return no("entry_stale");

  const through = typeof entry.edition === "number" ? entry.edition : entry.edition.through;
  // Judged before the editions are listed, since an entry may state any number. What an edition this copy lacks says
  // can't be quoted here, nor the edition deleted, nor a document from it alone.
  const isDeleting = body.kind === "deletion" || (body.kind === "document_deletion" && entry.edition === through);
  const needed = Math.max(body.kind === "new_edition" ? body.newer : 0, isDeleting ? through : 0);
  if (through > last.newest || needed > held) return no("edition_unknown");
  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  if (typeof entry.edition !== "number" && through < last.newest) return no("entry_stale");
  const concerned = editionsConcerned(entry.edition, held);

  // Every edition an entry concerns was published by its day, the newest of them last. A lost one came after those held.
  const publishedOn = (edition: number): string =>
    dayAt(publishedAt[Math.min(edition, held) - 1] as Instant, "earliest");
  const notBefore = [
    publishedOn(through),
    ...(body.kind === "new_edition" ? [publishedOn(body.newer)] : []),
    ...("received" in body ? [body.received] : []),
    ...(body.kind === "response_withdrawn" ? [body.withdrawn] : []),
    ...(body.kind === "outcome" ? [body.on] : []),
  ];
  if (entry.date > dayAt(kernel.now(), "latest") || notBefore.some((day) => day > entry.date))
    return no("entry_misdated");

  if (body.kind === "new_edition") {
    const now = quotable(kernel, { case: of, edition: body.newer }) ?? [];
    if (now.length !== body.whatChanged.length || now.some((said, i) => said !== body.whatChanged[i]))
      return no("quote_differs");
  }
  if (body.kind === "withdrawal" && isWithdrawn(kernel, of, entry.edition)) return no("already_withdrawn");

  if (body.kind === "deletion") {
    const ref: EditionRef = { case: of, edition: through };
    if (isDeleted(kernel, ref)) return no("already_deleted");
    if (!requiresDeletion(kernel, body.ground.order, ref)) return no("order_unmatched");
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
  if (body.kind === "copy_deletion") {
    const target = entryRow(kernel, of, body.entry);
    if (target === null || target["captured_bytes"] === null) return no("entry_unknown");
    if (copyDeletedBy(kernel, of, body.entry) !== null) return no("already_deleted");
    if (body.ground.is === "court_order" && !requiresCopyDeletion(kernel, body.ground.order, of, target))
      return no("order_unmatched");
  }

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  const grant =
    body.kind === "standing_withdrawn"
      ? body.grant
      : "from" in body && body.from.who === "holder"
        ? body.from.grant
        : null;
  if (grant !== null && entryRow(kernel, of, grant)?.["kind"] !== "standing_granted") return no("entry_unknown");
  if (body.kind === "take_back") {
    // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
    const target = entryRow(kernel, of, body.entry);
    if (target === null) return no("entry_unknown");
    const taken = kernel.one(
      sql`SELECT 1 AS held FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'take_back' AND target = ${body.entry} LIMIT 1`,
    );
    if (FINAL.has(text(target, "kind")) || taken !== null) return no("entry_final");
  }

  const reached: Reached[] = [];
  let ended: readonly number[] = [];
  if (body.kind === "court_order") {
    const { order } = body;
    const misplaced = (order.parts ?? []).findIndex((part) => isOutOfConcern(part, entry.edition));
    if (misplaced >= 0) return no("order_unmatched", { part: misplaced });
    if (order.effect === "unseal") {
      const holds = kernel.one(
        sql`SELECT 1 AS held FROM ${HOLDS} WHERE order_case = ${of} AND order_entry = ${order.order} LIMIT 1`,
      );
      if (holds === null) return no("entry_unknown");
      const ends = endedBy(kernel, of, order);
      if ("unmatched" in ends) return no("order_unmatched", ends.unmatched === null ? {} : { part: ends.unmatched });
      ended = ends.places;
    } else {
      const on: On = { case: of, concerned, editions: held, lastEntry: last.entry, isLost: last.isLost };
      for (const [place, part] of order.parts.entries()) {
        const found = reachOf(kernel, on, part, place);
        if (found === null) return no("order_unmatched", { part: place });
        for (const one of found) reached.push(one);
      }
    }
  }

  // An order that goes without its copy brings nothing but the fingerprint, and never waits for another.
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  const captured = "captured" in body ? body.captured : null;
  const isBare = body.kind === "court_order" && !body.captured.carried;
  const file = captured?.carried === true ? fileOf(captured) : null;
  const brought: ActBrings = {
    documents: isBare ? [] : documentStated(entry, facts),
    files: file === null ? [] : [file],
    words: wordsOfEntry(entry),
  };
  const refused = ownBar(kernel, entry, brought, reached) ?? barsAgainst(kernel, brought)[0];
  if (refused !== undefined) return no(refused.code, detailOf(refused));
  if (file !== null && kernel.editions.isGoing(file, stored)) return no("file_being_destroyed", { file });
  if (!kernel.owns(signer, project)) return no("signer_not_owner");
  return { judged: "clear", effects: { concerned, reached, ended, from } };
}

const detailOf = ({ ok: _, code: __, ...detail }: Refused<string, RefusalDetail>): RefusalDetail => detail;

/** What the order an entry places would itself withhold of that entry: the copy it carries, its document, or its words. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
function ownBar(
  kernel: Kernel,
  { case: of, entry, body }: DocketEntry,
  { documents, files, words }: ActBrings,
  reached: readonly Reached[],
): Refused<EntryRefusal, RefusalDetail> | undefined {
  if (body.kind !== "court_order" || body.order.effect === "unseal") return undefined;
  const order: OrderRef = { case: of, entry };
  const withheld = (kind: "file" | "words", digest: Sha256Hex): boolean =>
    reached.some((one) => one.reached === kind && one.sha256 === digest);
  const file = files.find((one) => withheld("file", one));
  if (file !== undefined) return refuse("material_under_order", { file, order });
  const [its] = bytesStated(kernel, documents);
  if (its !== undefined) {
    const isWithheld = [its.material, its.bytes].some((one) => one !== null && withheld("file", one));
    const isNamed = isWithheld || body.order.parts.some((part) => isNamedBy(kernel, of, part, its));
    if (isNamed) return refuse("material_under_order", { file: its.material, order });
  }
  const again = words.find((one) => withheld("words", wordsDigest(one.says)));
  return again === undefined ? undefined : refuse("words_under_order", { at: again.at, order });
}

// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
const FINAL: ReadonlySet<string> = new Set([
  "withdrawal",
  "deletion",
  "document_deletion",
  "copy_deletion",
  "court_order",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
]);

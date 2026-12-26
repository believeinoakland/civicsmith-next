// What would refuse a verified entry as the published record stands. It is asked when the entry is cleared or foreseen,
// so that nothing is carried for one that would be refused, and again inside the commit.
import type { Id, Instant, Refused } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ActBrings, DocketEntry, EntryFacts, EntryRefusal, RefusalDetail, StoredFileAsked } from "../contract.ts";
import type { EntryAct } from "./crossing.ts";
import { barsAgainst, type DocumentPlaces, documentGoing } from "./documents.ts";
import { fileOf } from "./entry-format.ts";
import { type Kernel, text } from "./kernel.ts";
import { goesOnFrom } from "./numbers.ts";
import { refuse } from "./outcome.ts";
import { dayAt } from "./shape.ts";
import { copyDeletedBy } from "./standing.ts";
import { ENTRIES } from "./tables.ts";
import { textOf } from "./texts.ts";

const entryRow = (kernel: Kernel, of: Id<"CASE">, entry: number): Row | null =>
  kernel.one(sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);

/** The editions held here that an entry concerns, by number. */
const editionsConcerned = (edition: DocketEntry["edition"], held: number): readonly number[] =>
  typeof edition === "number"
    ? [edition].filter((one) => one <= held)
    : Array.from({ length: Math.min(edition.through, held) }, (_, i) => i + 1);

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

// ---- judging it ----

/** What its caller says of an entry, where that fits the entry's text; anything else is a defect and throws. */
export function fittingFacts({ body }: DocketEntry, { brings }: EntryFacts): EntryFacts {
  const states = "captured" in body && body.captured !== null;
  if (states !== (typeof brings === "string" && brings !== ""))
    throw new TypeError("public-docket: an entry's document is given where its text states a copy, and nowhere else");
  return Object.freeze({ brings });
}

/** What an entry does beyond being placed, found while it is judged: the editions held here that it concerns, and where
 *  its deletion takes a document from. */
export type Effects = { readonly concerned: readonly number[]; readonly from: DocumentPlaces };
const NONE: Effects = { concerned: [], from: [] };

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
  // can't be quoted here, nor a document deleted from it alone.
  const isDeleting = body.kind === "document_deletion" && entry.edition === through;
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
    // canon:kjhgd2 — Every edition after the first states what changed in it, and why
    const now = kernel.editions.whatChanged({ case: of, edition: body.newer }) ?? [];
    if (now.length !== body.whatChanged.length || now.some((said, i) => said !== body.whatChanged[i]))
      return no("quote_differs");
  }
  if (body.kind === "withdrawal" && isWithdrawn(kernel, of, entry.edition)) return no("already_withdrawn");

  let from: DocumentPlaces = [];
  if (body.kind === "document_deletion") {
    const going = documentGoing(
      kernel,
      concerned.map((edition) => ({ case: of, edition })),
      body.material,
    );
    if (typeof going === "string") return no(going);
    from = going;
  }
  if (body.kind === "copy_deletion") {
    const target = entryRow(kernel, of, body.entry);
    if (target === null || target["captured_bytes"] === null) return no("entry_unknown");
    if (copyDeletedBy(kernel, of, body.entry) !== null) return no("already_deleted");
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
    // One before the last that isn't held is one that this copy lacks, as an owner found.
    if (target === null && body.entry > last.entry) return no("entry_unknown");
    const taken = kernel.one(
      sql`SELECT 1 AS held FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'take_back' AND target = ${body.entry} LIMIT 1`,
    );
    if ((target !== null && FINAL.has(text(target, "kind"))) || taken !== null) return no("entry_final");
  }

  const captured = "captured" in body ? body.captured : null;
  const file = captured?.carried === true ? fileOf(captured) : null;
  const [refused] = barsAgainst(kernel, {
    documents: documentStated(entry, facts),
    files: file === null ? [] : [file],
  });
  if (refused !== undefined) return no(refused.code, detailOf(refused));
  if (file !== null && kernel.editions.isGoing(file, stored)) return no("file_being_destroyed", { file });
  if (!kernel.owns(signer, project)) return no("signer_not_owner");
  return { judged: "clear", effects: { concerned, from } };
}

const detailOf = ({ ok: _, code: __, ...detail }: Refused<string, RefusalDetail>): RefusalDetail => detail;

// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
const FINAL: ReadonlySet<string> = new Set([
  "withdrawal",
  "document_deletion",
  "copy_deletion",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
]);

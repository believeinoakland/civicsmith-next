// What would refuse a verified act as the published record stands. It is asked when the act is cleared, so that nothing
// is carried for one that would be refused, and again inside the commit.
import {
  canonicalJson,
  compareInstants,
  type Id,
  type Instant,
  type JsonValue,
  type Refused,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import { type Row, recordId, sql } from "@civicsmith/kernel-store";
import { type CaseDocument, orderedWords, type PreviousEdition } from "@civicsmith/slice-case-document";
import { type CaseMoment, dayOf } from "@civicsmith/slice-case-facts";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import type {
  CourtOrder,
  DocketEntry,
  EditionRef,
  EditionRefusal,
  EntryFacts,
  EntryRefusal,
  MaterialUnderOrder,
  MaterialUnlawful,
  NextEdition,
  OrderedPart,
  OrderRef,
  RefusalDetail,
  SignedAct,
} from "../contract.ts";
import type { EditionAct, EntryAct } from "./crossing.ts";
import { beingDestroyed, copyDeletedBy, deletedBy, deletionAt } from "./deletion.ts";
import { documentsNamed, firstNamed, firstUnlawful, hasFileOf } from "./documents.ts";
import { fileOf } from "./entry-format.ts";
import { type Kernel, text, whole } from "./kernel.ts";
import {
  documentAt,
  firstWithheld,
  newestOf,
  type Reached,
  reachOf,
  type Standing,
  withheldAt,
  withheldFrom,
  withheldWithin,
} from "./orders.ts";
import { refuse } from "./outcome.ts";
import { dayAt } from "./shape.ts";
import { CASE_KIND, EDITIONS, ENDS, ENTRIES, FINDINGS, HOLDS, REACH, STAMPS, SYSTEM } from "./tables.ts";
import { type Said, wordsDigest, wordsOfDocument, wordsOfEntry } from "./words.ts";

/** A refusal as an act's judge gives it, or that the act may go on, or that it is published already. */
type Judged<C extends string> = Refused<C, RefusalDetail> | "clear" | "held";

// ---- what the next edition states ----

/** The edition before as the next one must state it, each thing an order withholds said to be withheld by it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
function statedAgain(document: CaseDocument, digest: Sha256Hex, standing: readonly Standing[]): PreviousEdition {
  const orWithheld = <T>(at: string, given: T): T | { readonly withheldBy: OrderRef } => {
    const by = withheldWithin(standing, at);
    return by === null ? given : { withheldBy: by };
  };
  return {
    edition: document.edition,
    document: digest,
    preparedAt: document.preparedAt,
    title: orWithheld("title", document.title),
    findings: document.findings.map(({ key, role, strength }, i) => {
      const at = document.chain.findIndex((one) => one.key === key);
      const finding = document.chain[at];
      if (finding === undefined) throw new Error("publication: a published finding is not in its chain");
      return {
        inquiry: finding.inquiry,
        claim: orWithheld(`chain[${at}].claim`, finding.claim),
        role: orWithheld(`findings[${i}].role`, role),
        strength: orWithheld(`findings[${i}].strength`, strength),
      };
    }),
  };
}

// canon:krb8v7 — A published case is revised only as a new edition
export function nextEdition(kernel: Kernel, of: Id<"CASE">): NextEdition {
  const edition = newestOf(kernel, of);
  if (edition === null) return { edition: 1, previous: null, withheld: [] };
  const ref = { case: of, edition };
  const row = kernel.one(sql`SELECT document FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);
  if (row === null) throw new Error("publication: its newest edition is not held");
  const digest = text(row, "document") as Sha256Hex;
  const standing = withheldFrom(kernel, ref);
  const withheld = standing.map(({ withholding }) => withholding);
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  const gone = deletedBy(kernel, ref);
  if (gone !== null) {
    const { ground, date } = deletionAt(kernel, gone);
    const said = { entry: gone.entry, on: date, ground: ground.is };
    return { edition: edition + 1, previous: { edition, document: digest, deletedBy: said }, withheld };
  }
  const document = documentAt(kernel, ref);
  if (document === null) throw new Error("publication: its newest edition is not held");
  return { edition: edition + 1, previous: statedAgain(document, digest, standing), withheld };
}

// canon:6cn64k — A finding serves many cases, and a project may span several
export function findingEdition(kernel: Kernel, finding: Id<"INQ">, digest: Sha256Hex): number {
  const held = kernel.one(
    sql`SELECT finding_edition FROM ${FINDINGS} WHERE inquiry = ${finding} AND sha256 = ${digest} LIMIT 1`,
  );
  if (held !== null) return whole(held, "finding_edition");
  const last = kernel.one(
    sql`SELECT coalesce(max(finding_edition), 0) AS newest FROM ${FINDINGS} WHERE inquiry = ${finding}`,
  );
  return last === null ? 1 : whole(last, "newest") + 1;
}

/** Whether this package drew the id. The ledger of ids refuses one it has, so one it would take was never drawn; it is
 *  asked in a commit that is always undone. */
// canon:dcw5xt — An id carries no count and is never issued again
function drawn(kernel: Kernel, id: Id<"CASE">): boolean {
  let taken = false;
  kernel.write(SYSTEM, (tx) => {
    taken = recordId(tx, CASE_KIND, id).ok;
    return refuse("asked_only" as const);
  });
  return !taken;
}

// ---- an edition ----

/** Whether a signing stated by its instant, or by its day alone, falls after now or before anything it must follow. A
 *  day is held against days: nothing more is known of it. */
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function misdated(signedAt: CaseMoment, now: Instant, before: readonly Instant[]): boolean {
  if (signedAt.length === 10) return signedAt > dayOf(now) || before.some((one) => signedAt < dayOf(one));
  const at = signedAt as Instant;
  return compareInstants(at, now) > 0 || before.some((one) => compareInstants(at, one) < 0);
}

/** The words a text says again that an order withholds: where the first of them stands, and the order. */
function saidAgain(kernel: Kernel, said: readonly Said[]): RefusalDetail | null {
  const found = firstWithheld(
    kernel,
    "words",
    said.map((one) => wordsDigest(one.text)),
  );
  const first = found === null ? undefined : said[found.place];
  return found === null || first === undefined ? null : { at: first.at, order: found.by };
}

/** Why an act may not bring what it brings: a court order that stands names one of its documents, under whatever
 *  fingerprint, or withholds a file or a fingerprint it states; or one of them was unlawful to hold, and nobody let it in
 *  again. The files and fingerprints are looked for in the order given. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
function barred(
  kernel: Kernel,
  stated: readonly { readonly document: Id<string>; readonly material: Sha256Hex }[],
  files: readonly Sha256Hex[],
): Refused<MaterialUnderOrder | MaterialUnlawful, RefusalDetail> | null {
  const documents = stated.map((one) => one.document);
  const statedOf = (document: Id<string>) => stated.find((one) => one.document === document)?.material as Sha256Hex;
  const file = firstWithheld(kernel, "file", files);
  if (file !== null) return refuse("material_under_order", { file: files[file.place] as Sha256Hex, order: file.by });
  const named = firstNamed(kernel, documents);
  if (named !== null) return refuse("material_under_order", { file: statedOf(named.document), order: named.by });
  const unlawful = firstUnlawful(kernel, documents, files);
  if (unlawful === null) return null;
  const { of, by, cause } = unlawful;
  return refuse("material_unlawful", { file: "file" in of ? of.file : statedOf(of.document), order: by, cause });
}

export function judgeEdition(
  kernel: Kernel,
  act: EditionAct,
  { signedAt }: SignedAct,
  caseDrawn: (id: Id<"CASE">) => boolean,
): Judged<EditionRefusal> {
  const no = (code: EditionRefusal, detail: RefusalDetail = {}) => refuse(code, detail);
  const { document, key, signer, text: signed, owed, parts } = act;
  const of = document.case;
  const rows = kernel.rows(
    sql`SELECT edition, project, document, signing_key, published_at FROM ${EDITIONS} WHERE case_id = ${of} ORDER BY edition`,
  );
  const same = rows.find((row) => row["edition"] === document.edition);
  if (same !== undefined) {
    const gone = deletedBy(kernel, { case: of, edition: document.edition });
    // Nothing of it is carried again, though the act is the one it was published by.
    if (gone !== null) return no("edition_deleted", { order: gone });
    return same["document"] === signed.sha256 && same["signing_key"] === key ? "held" : no("edition_held");
  }

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  const next = nextEdition(kernel, of);
  const alike = (a: unknown, b: unknown): boolean => canonicalJson(a as JsonValue) === canonicalJson(b as JsonValue);
  if (document.edition !== next.edition || !alike(document.previous, next.previous)) return no("edition_stale");
  const last = rows.at(-1);
  if (last === undefined && !caseDrawn(of)) return no("case_not_drawn");
  if (last !== undefined && last["project"] !== document.project) return no("case_other_project");

  for (const { key: finding, edition, sha256: digest } of document.findings) {
    const inquiry = document.chain.find((one) => one.key === finding)?.inquiry;
    if (inquiry === undefined || findingEdition(kernel, inquiry, digest) !== edition)
      return no("finding_edition_differs", { finding });
  }

  // A document only named is refused as one carried is, and so is a finding's text an order names.
  const refused = barred(
    kernel,
    document.materials.map((one) => ({ document: one.document, material: one.sha256 })),
    [...parts.map((one) => one.sha256), ...owed.map((one) => one.sha256)],
  );
  if (refused !== null) return refused;
  const again = saidAgain(kernel, wordsOfDocument(document));
  if (again !== null) return no("words_under_order", again);
  const going = beingDestroyed(
    kernel,
    owed.map((one) => one.sha256),
  );
  if (going !== null) return no("file_being_destroyed", { file: going });

  if (!kernel.owns(signer, document.project)) return no("signer_not_owner");
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  // A case that states the day alone was prepared at some time on it.
  const prepared =
    document.preparedAt.length === 10 ? (`${document.preparedAt}T00:00:00Z` as Instant) : document.preparedAt;
  const before = [prepared as Instant, ...(last === undefined ? [] : [text(last, "published_at") as Instant])];
  if (misdated(signedAt, kernel.now(), before)) return no("signing_misdated");
  return "clear";
}

/** Asks whether an id was drawn, outside any commit. */
export const askDrawn =
  (kernel: Kernel) =>
  (id: Id<"CASE">): boolean =>
    drawn(kernel, id);

// ---- a docket entry ----

const entryRow = (kernel: Kernel, of: Id<"CASE">, entry: number): Row | null =>
  kernel.one(sql`SELECT * FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);

/** The editions an entry concerns, by number, once they are known to be published. */
export const editionsConcerned = (edition: number | { readonly through: number }): readonly number[] =>
  typeof edition === "number" ? [edition] : Array.from({ length: edition.through }, (_, i) => i + 1);

/** What a new edition says changed, as an entry must quote it now. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
function quotable(kernel: Kernel, of: Id<"CASE">, edition: number): readonly string[] {
  const ref = { case: of, edition };
  const document = documentAt(kernel, ref);
  const standing = withheldFrom(kernel, ref);
  return (document?.statements.what_changed ?? []).map(({ text: said }, i) => {
    const by = withheldAt(standing, `statements.what_changed[${i}].text`);
    return by === null || document === null ? said : orderedWords(by, document.format);
  });
}

/** The parts of an earlier order that a later one ends, by their places among its own, or the place among the later
 *  one's parts of the first that the earlier does not hold. */
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export function endedBy(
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

const outOfConcern = (part: OrderedPart, concerned: readonly number[]): boolean =>
  (part.part === "file" || part.part === "field") && !concerned.includes(part.edition);

// The files that hold the whole of an edition's text. A field's part has no path.
const CASE_TEXT = caseFilePath({ is: "case_document" });
const COMPLETE_EDITION = caseFilePath({ is: "complete_edition" });

/** Whether an order that stands now requires deletion of something the edition carries. An order placed on another case's
 *  docket may. Where it names a whole edition, or the whole of its text, what the next one says again of it is withheld
 *  there and is no ground: an edition stays whole that comes after one deleted. What an order names by itself, a field or
 *  a finding's text, is a ground wherever it stands. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
const requiresDeletion = (kernel: Kernel, order: OrderRef, { case: of, edition }: EditionRef): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${REACH} r JOIN ${HOLDS} h ON h.order_case = r.order_case AND h.order_entry = r.order_entry AND h.place = r.place WHERE r.order_case = ${order.case} AND r.order_entry = ${order.entry} AND r.case_id = ${of} AND r.edition = ${edition} AND h.effect = 'delete' AND (r.at IS NULL OR r.at NOT LIKE 'previous.%' OR NOT (json_extract(h.part, '$.part') = 'edition' OR ifnull(json_extract(h.part, '$.path'), '') IN (${CASE_TEXT}, ${COMPLETE_EDITION}))) AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) LIMIT 1`,
  ) !== null;

/** Whether an order that stands now requires deletion of an entry, whose copy goes with it, or of the bytes of that copy. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
const requiresCopyDeletion = (kernel: Kernel, order: OrderRef, of: Id<"CASE">, entry: number, copy: string): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${REACH} r JOIN ${HOLDS} h ON h.order_case = r.order_case AND h.order_entry = r.order_entry AND h.place = r.place WHERE r.order_case = ${order.case} AND r.order_entry = ${order.entry} AND h.effect = 'delete' AND ((r.reached = 'file' AND r.sha256 = ${copy}) OR (json_extract(h.part, '$.part') = 'entry' AND r.reached = 'entry' AND r.case_id = ${of} AND r.entry = ${entry})) AND NOT EXISTS (SELECT 1 FROM ${ENDS} e WHERE e.order_case = r.order_case AND e.order_entry = r.order_entry AND e.place = r.place) LIMIT 1`,
  ) !== null;

/** What its caller says of an entry, where that fits the entry's text; anything else is a defect and throws. */
export function fittingFacts({ body }: DocketEntry, { brings, unlawful }: EntryFacts): EntryFacts {
  const states = "captured" in body && body.captured !== null;
  if (states !== (typeof brings === "string" && brings !== ""))
    throw new TypeError("publication: an entry's document is given where its text states a copy, and nowhere else");
  if (unlawful.length > 0 && !("ground" in body && body.ground.is === "unlawful_to_hold"))
    throw new TypeError("publication: unlawful files are given with a deletion on that ground alone");
  return Object.freeze({ brings, unlawful: Object.freeze([...new Set(unlawful)]) });
}

/** What an entry does beyond being placed, found while it is judged: what its order reaches, or which of an earlier
 *  order's parts it ends. */
export type Effects = { readonly reached: readonly Reached[]; readonly ended: readonly number[] };

export function judgeEntry(
  kernel: Kernel,
  {
    entry,
    text: signed,
    project,
    signer,
  }: Pick<EntryAct, "entry" | "project" | "signer"> & {
    readonly text: Pick<EntryAct["text"], "sha256">;
  },
  { brings, unlawful }: EntryFacts,
): { readonly judged: Judged<EntryRefusal>; readonly effects: Effects } {
  const none: Effects = { reached: [], ended: [] };
  const no = (code: EntryRefusal, detail: RefusalDetail = {}) => ({ judged: refuse(code, detail), effects: none });
  const { case: of, body } = entry;
  const placed = entryRow(kernel, of, entry.entry);
  if (placed !== null && placed["text_sha256"] === signed.sha256) return { judged: "held", effects: none };
  const last = lastEntry(kernel, of);
  if (entry.entry !== last.entry + 1 || entry.previous !== last.sha256) return no("entry_stale");

  const newest = newestOf(kernel, of) ?? 0;
  const through = typeof entry.edition === "number" ? entry.edition : entry.edition.through;
  // Judged before the editions are listed, since an entry may state any number.
  if (through > newest || (body.kind === "new_edition" && body.newer > newest)) return no("edition_unknown");
  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  if (typeof entry.edition !== "number" && through < newest) return no("entry_stale");
  const concerned = editionsConcerned(entry.edition);

  const publishedOn = (edition: number): string => {
    const row = kernel.one(sql`SELECT published_at FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);
    if (row === null) throw new Error("publication: an edition of the case is not held");
    return dayAt(text(row, "published_at") as Instant, "earliest");
  };
  // Every edition an entry concerns was published by its day, the newest of them last.
  const notBefore = [
    publishedOn(through),
    ...(body.kind === "new_edition" ? [publishedOn(body.newer)] : []),
    ...("received" in body ? [body.received] : []),
    ...(body.kind === "outcome" ? [body.on] : []),
  ];
  if (entry.date > dayAt(kernel.now(), "latest") || notBefore.some((day) => day > entry.date))
    return no("entry_misdated");

  if (body.kind === "new_edition") {
    const now = quotable(kernel, of, body.newer);
    if (now.length !== body.whatChanged.length || now.some((said, i) => said !== body.whatChanged[i]))
      return no("quote_differs");
  }
  if (body.kind === "withdrawal") {
    // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
    const withdrawn = new Set(
      kernel
        .rows(sql`SELECT DISTINCT edition FROM ${STAMPS} WHERE case_id = ${of} AND stamp = 'withdrawn'`)
        .map((row) => row["edition"]),
    );
    if (concerned.every((edition) => withdrawn.has(edition))) return no("already_withdrawn");
  }

  if (body.kind === "deletion") {
    const ref: EditionRef = { case: of, edition: through };
    if (deletedBy(kernel, ref) !== null) return no("already_deleted");
    if (body.ground.is === "court_order" && !requiresDeletion(kernel, body.ground.order, ref))
      return no("order_unmatched");
    if (body.ground.is === "unlawful_to_hold") {
      const other = unlawful.find((cause) => !hasFileOf(kernel, ref, cause));
      if (other !== undefined || unlawful.length === 0) return no("cause_unknown", other && { cause: other });
    }
  }

  if (body.kind === "copy_deletion") {
    const target = entryRow(kernel, of, body.entry);
    if (target === null || target["captured_bytes"] === null) return no("entry_unknown");
    if (copyDeletedBy(kernel, of, body.entry) !== null) return no("already_deleted");
    const { ground } = body;
    const copy = text(target, "captured_sha256");
    if (ground.is === "court_order" && !requiresCopyDeletion(kernel, ground.order, of, body.entry, copy))
      return no("order_unmatched");
    if (ground.is === "unlawful_to_hold") {
      const other = unlawful.find((cause) => cause !== copy);
      if (other !== undefined || unlawful.length === 0) return no("cause_unknown", other && { cause: other });
    }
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

  let effects = none;
  if (body.kind === "court_order") {
    const { order } = body;
    const misplaced = (order.parts ?? []).findIndex((part) => outOfConcern(part, concerned));
    if (misplaced >= 0) return no("order_unmatched", { part: misplaced });
    if (order.effect === "unseal") {
      const earlier = entryRow(kernel, of, order.order);
      const holds = kernel.one(
        sql`SELECT 1 AS held FROM ${HOLDS} WHERE order_case = ${of} AND order_entry = ${order.order} LIMIT 1`,
      );
      if (earlier === null || holds === null) return no("entry_unknown");
      const ended = endedBy(kernel, of, order);
      if ("unmatched" in ended) return no("order_unmatched", ended.unmatched === null ? {} : { part: ended.unmatched });
      effects = { reached: [], ended: ended.places };
    } else {
      const reached: Reached[] = [];
      for (const [place, part] of order.parts.entries()) {
        const found = reachOf(kernel, of, concerned, part, place);
        if (found === null) return no("order_unmatched", { part: place });
        reached.push(...found);
      }
      effects = { reached, ended: [] };
    }
  }

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  const itself: OrderRef = { case: of, entry: entry.entry };
  const own = (reached: "file" | "words", digest: string): boolean =>
    effects.reached.some((one) => one.reached === reached && one.sha256 === digest);
  const captured = "captured" in body ? body.captured : null;
  // An order that goes without its copy brings nothing but the fingerprint, and never waits for another.
  if (captured !== null && brings !== null && (captured.carried || body.kind !== "court_order")) {
    const file = fileOf(captured);
    const files = [...new Set([file, captured.sha256])];
    const ordered = body.kind === "court_order" && body.order.effect !== "unseal" ? body.order.parts : [];
    const isNamed = ordered.some((part) => documentsNamed(kernel, of, part).includes(brings));
    const its = files.find((one) => own("file", one)) ?? (isNamed ? captured.sha256 : null);
    if (its !== null) return no("material_under_order", { file: its, order: itself });
    const refused = barred(kernel, [{ document: brings, material: captured.sha256 }], files);
    if (refused !== null) return { judged: refused, effects: none };
    if (beingDestroyed(kernel, [file]) !== null) return no("file_being_destroyed", { file });
  }
  const said = wordsOfEntry(entry);
  const itsOwn = said.find((one) => own("words", wordsDigest(one.text)));
  const again = itsOwn === undefined ? saidAgain(kernel, said) : { at: itsOwn.at, order: itself };
  if (again !== null) return no("words_under_order", again);
  if (!kernel.owns(signer, project)) return no("signer_not_owner");
  return { judged: "clear", effects };
}

// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
const FINAL: ReadonlySet<string> = new Set([
  "withdrawal",
  "deletion",
  "copy_deletion",
  "court_order",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
]);

/** The last entry of a case's docket: its number, 0 where there is none, and its text's digest. */
export function lastEntry(
  kernel: Kernel,
  of: Id<"CASE">,
): { readonly entry: number; readonly sha256: Sha256Hex | null } {
  const row = kernel.one(
    sql`SELECT entry, text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} ORDER BY entry DESC LIMIT 1`,
  );
  return row === null
    ? { entry: 0, sha256: null }
    : { entry: whole(row, "entry"), sha256: text(row, "text_sha256") as Sha256Hex };
}

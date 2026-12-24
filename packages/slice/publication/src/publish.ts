// The commits that make something public: an edition with everything it is, a link added after it, and an id drawn for a
// case before it is prepared.
import { canonicalJson, type Id, type Instant, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { allocateId, type IdsExhausted, recordId, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CaseDocument, writeCompleteEdition } from "@civicsmith/slice-case-document";
import {
  type CaseFileEntry,
  caseFilePath,
  checkManifest,
  type Manifest,
  type ManifestFile,
  partDigest,
  writeManifest,
} from "@civicsmith/slice-case-judging";
import type * as Contract from "../contract.ts";
import type { EditionRef, Move, PublishedLink, PublishedReceipt } from "../contract.ts";
import { findingText, keysOf, namesOf, restsOf } from "./contents.ts";
import { type EditionAct, readyEditionOf } from "./crossing.ts";
import { deletedBy, removedSince } from "./deletion.ts";
import { judgeEdition } from "./judge.ts";
import { add, type CasePart, change, inJson, Kernel, keyAsActor, text } from "./kernel.ts";
import { documentAt } from "./orders.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  CASE_KIND,
  EDITIONS,
  FILES,
  FINDINGS,
  KEYS,
  LINKS,
  MOVES,
  NAMINGS,
  RESTS,
  SIGNATURES,
  SYSTEM,
  WORDS,
} from "./tables.ts";
import { putText, type Written, written } from "./texts.ts";
import { type Said, wordsDigest, wordsOfDocument } from "./words.ts";

/** Each of a union's members without some fields. */
type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** Writes one move, after everything it tells of. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export function tell(kernel: Kernel, tx: Transaction, move: Move): void {
  const { case: of, project, at, ...happened }: Without<Move, never> = move;
  const last = kernel.one(sql`SELECT coalesce(max(seq), 0) AS seq FROM ${MOVES}`);
  add(tx, MOVES, {
    seq: Number(last?.["seq"] ?? 0) + 1,
    case_id: of,
    project,
    at,
    happened: canonicalJson(happened),
  });
}

/** Keeps the words of an edition or of an entry for a later order to find. */
export function keepWords(
  tx: Transaction,
  said: readonly Said[],
  at: EditionRef | { case: Id<"CASE">; entry: number },
) {
  const edition = "edition" in at ? at.edition : null;
  const entry = "entry" in at ? at.entry : null;
  for (const json of inJson([...new Set(said.map((one) => wordsDigest(one.text)))]))
    change(
      tx,
      sql`INSERT INTO ${WORDS} (word, case_id, edition, entry) SELECT value, ${at.case}, ${edition}, ${entry} FROM json_each(${json})`,
    );
}

export const keepKey = (tx: Transaction, key: string): void => add(tx, KEYS, { signing_key: key });

// canon:dcw5xt — An id carries no count and is never issued again
// canon:d6fmy1 — The id ledger stays in the head, and an id is minted before the commit that uses it
export const drawCaseId: typeof Contract.drawCaseId = (publication) => {
  const kernel = Kernel.of(publication);
  const year = Number(kernel.now().slice(0, 4));
  return kernel.write(SYSTEM, (tx): Outcome<Id<"CASE">, IdsExhausted> => {
    const drawn = allocateId(tx, CASE_KIND, year, null);
    if (drawn.ok) return drawn;
    if (drawn.code === "ids_exhausted") return refuse("ids_exhausted");
    throw new Error(`publication: a case's id was refused (${drawn.code})`);
  });
};

// ---- the case file ----

// A team takes in an archive of at most 500 MB as uploaded and 10,000 files. A part leaves room beside its files for
// the manifest, which a reader takes up to 8 MB of, and for what the archive says of each file.
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export const CASE_PART_BYTES = 480 * 1024 * 1024;
export const CASE_PART: CasePart = { bytes: CASE_PART_BYTES, files: 9_999 };

/** A file of the case file: held here as a text, or among the published files. */
type Held = {
  readonly entry: CaseFileEntry;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly text: Written | null;
};

/** Every file in path order, each with the part it is in. */
export function partsOf(
  files: readonly { readonly path: string; readonly sha256: Sha256Hex; readonly bytes: number }[],
  most: CasePart,
) {
  const listed: ManifestFile[] = [];
  let part = 1;
  let bytes = 0;
  let count = 0;
  for (const file of [...files].sort((a, b) => (a.path < b.path ? -1 : 1))) {
    if (count > 0 && (bytes + file.bytes > most.bytes || count === most.files)) {
      part++;
      bytes = 0;
      count = 0;
    }
    listed.push({ ...file, part });
    bytes += file.bytes;
    count++;
  }
  return listed;
}

/** Everything the case file of an edition holds, and its manifest. */
// canon:fp4kz9 — What the case file holds
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
function caseFileOf(
  act: EditionAct,
  sizes: ReadonlyMap<Sha256Hex, number>,
  displayName: string | null,
  most: CasePart,
) {
  const { document } = act;
  const keys = keysOf(document, act.key);
  const complete = written(writeCompleteEdition(document, act.text.sha256, keys, displayName));
  const files: Held[] = [];
  const hold = (entry: CaseFileEntry, one: Written): void => {
    files.push({ entry, sha256: one.sha256, bytes: one.bytes, text: one });
  };
  hold({ is: "case_document" }, act.text);
  hold({ is: "case_signature" }, written(act.signature));
  hold({ is: "complete_edition" }, complete);
  for (const finding of document.chain)
    hold({ is: "finding", finding: finding.key }, written(findingText(document, finding).text));
  for (const { of, named, signature } of act.parts)
    hold(
      of === "finding"
        ? { is: "finding_signature", finding: named }
        : { is: "material_signature", material: named as Sha256Hex },
      written(signature),
    );
  for (const { sha256: digest, as } of act.owed) {
    const bytes = sizes.get(digest);
    if (bytes === undefined || as === "captured_copy") throw new Error("publication: a file it owes was not asked for");
    files.push({ entry: as, sha256: digest, bytes, text: null });
  }
  const byPath = new Map(files.map((one) => [caseFilePath(one.entry), one]));
  const listed = partsOf(
    [...byPath].map(([path, { sha256: digest, bytes }]) => ({ path, sha256: digest, bytes })),
    most,
  );
  const count = listed.at(-1)?.part ?? 0;
  const manifest: Manifest = {
    format: document.format,
    team: document.team.slug,
    displayName,
    case: document.case,
    edition: document.edition,
    document: act.text.sha256,
    keys,
    parts: Array.from({ length: count }, (_, i) => partDigest(listed.filter(({ part }) => part === i + 1))),
    files: listed,
  };
  // What is published cannot be taken back, so a case file its own checker would refuse is never committed.
  const [fault] = checkManifest(manifest, document, act.text.sha256);
  if (fault !== undefined)
    throw new Error(`publication: its case file departs from its case (${fault.code} ${fault.path})`);
  return { complete, listed, manifest: written(writeManifest(manifest)), byPath };
}

// ---- publishing ----

/** The receipt of an edition already published. */
function receiptOf(kernel: Kernel, { case: of, edition }: EditionRef): PublishedReceipt {
  const row = kernel.one(
    sql`SELECT document, manifest, published_at FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`,
  );
  if (row === null) throw new Error("publication: an edition it answers for is not held");
  return {
    case: of,
    edition,
    publishedAt: text(row, "published_at") as Instant,
    document: text(row, "document") as Sha256Hex,
    manifest: text(row, "manifest") as Sha256Hex,
    published: "before",
  };
}

/** Writes what the signed text gives again, for looking up. */
export function keepNamings(tx: Transaction, document: CaseDocument): void {
  const { case: of, edition } = document;
  for (const json of inJson(namesOf(document).map((one) => [one.name, one.as, one.fingerprint ? 1 : 0])))
    change(
      tx,
      sql`INSERT INTO ${NAMINGS} (name, case_id, edition, named_as, fingerprint) SELECT json_extract(value, '$[0]'), ${of}, ${edition}, json_extract(value, '$[1]'), json_extract(value, '$[2]') FROM json_each(${json})`,
    );
  for (const json of inJson(restsOf(document).map((one) => [one.capture, one.document, one.inquiry])))
    change(
      tx,
      sql`INSERT INTO ${RESTS} (capture, document, case_id, edition, inquiry) SELECT json_extract(value, '$[0]'), json_extract(value, '$[1]'), ${of}, ${edition}, json_extract(value, '$[2]') FROM json_each(${json})`,
    );
  keepWords(tx, wordsOfDocument(document), { case: of, edition });
}

// canon:4tm890 — Publication cannot be undone, and below it nothing is undone silently
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
export const publishEdition: typeof Contract.publishEdition = (publication, edition) => {
  const kernel = Kernel.of(publication);
  const { act, signedAct, sizes, removals } = readyEditionOf(kernel, edition);
  if (signedAct === null) throw new Error("publication: an edition is ready with no signing");
  const { document, key } = act;
  const ref: EditionRef = { case: document.case, edition: document.edition };
  let detail: Contract.RefusalDetail = {};
  const done = kernel.write(keyAsActor(key), (tx): Outcome<PublishedReceipt, Contract.EditionRefusal> => {
    // An id the ledger would take was never drawn; it takes it only in a commit this refusal then undoes.
    const judged = judgeEdition(kernel, act, signedAct, (id) => !recordId(tx, CASE_KIND, id).ok);
    if (judged === "held") return accept(receiptOf(kernel, ref));
    if (judged !== "clear") {
      const { ok: _, code, ...rest } = judged;
      detail = rest;
      return refuse(code);
    }
    // A file it counts on may have been removed since the store was asked for it.
    const gone = removedSince(
      kernel,
      act.owed.map((one) => one.sha256),
      removals,
    );
    if (gone !== null) {
      detail = { file: gone };
      return refuse("file_being_destroyed");
    }
    const now = kernel.now();
    const displayName = kernel.start.displayName();
    const { complete, listed, manifest, byPath } = caseFileOf(act, sizes, displayName, kernel.part);
    for (const { text: one } of byPath.values()) if (one !== null) putText(kernel, tx, one);
    putText(kernel, tx, manifest);
    for (const { path, sha256: digest, bytes, part } of listed)
      add(tx, FILES, {
        case_id: ref.case,
        edition: ref.edition,
        path,
        sha256: digest,
        bytes,
        part,
        held: byPath.get(path)?.text === null ? "file" : "text",
      });
    for (const [place, { of, named, id, sha256: digest, signature }] of act.parts.entries())
      add(tx, SIGNATURES, {
        case_id: ref.case,
        edition: ref.edition,
        place,
        of_kind: of,
        named,
        id,
        sha256: digest,
        signature: written(signature).sha256,
      });
    for (const { key: finding, role, edition: number, sha256: digest, strength } of document.findings) {
      const inquiry = document.chain.find((one) => one.key === finding)?.inquiry;
      if (inquiry === undefined) throw new Error("publication: a finding is not in its chain");
      add(tx, FINDINGS, {
        case_id: ref.case,
        edition: ref.edition,
        inquiry,
        finding_key: finding,
        role,
        finding_edition: number,
        sha256: digest,
        strength: canonicalJson(strength),
      });
    }
    keepNamings(tx, document);
    keepKey(tx, key);
    add(tx, EDITIONS, {
      case_id: ref.case,
      edition: ref.edition,
      project: document.project,
      document: act.text.sha256,
      signature: written(act.signature).sha256,
      signing_key: key,
      signed_at: signedAct.signedAt,
      published_at: now,
      delivered: signedAct.delivered,
      display_name: displayName,
      manifest: manifest.sha256,
      manifest_bytes: manifest.bytes,
      complete_edition: complete.sha256,
    });
    tell(kernel, tx, {
      case: ref.case,
      project: document.project,
      at: now,
      happened: "published",
      edition: ref.edition,
      supersedes: ref.edition === 1 ? null : ref.edition - 1,
    });
    return accept({ ...receiptOf(kernel, ref), published: "now" });
  });
  return done.ok ? done : refuse(done.code, detail);
};

// ---- links ----

// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
export const linkPublished: typeof Contract.linkPublished = (publication, link) => {
  const kernel = Kernel.of(publication);
  const { at, finding, as, to } = link;
  const gone = deletedBy(kernel, at);
  if (gone !== null) return refuse("edition_deleted", { order: gone });
  const document = documentAt(kernel, at);
  if (document === null) return refuse("edition_unknown");
  const stated = document.chain.find((one) => one.inquiry === finding);
  if (stated === undefined) return refuse("finding_unknown");
  const { dividedFrom } = stated;
  const left =
    dividedFrom !== null &&
    to.finding !== finding &&
    (as === "parent"
      ? dividedFrom.parent === "not_published"
      : dividedFrom.othersNotPublished &&
        dividedFrom.parent !== to.finding &&
        !dividedFrom.siblings.includes(to.finding));
  if (!left) return refuse("link_unstated");
  const published = kernel.one(
    sql`SELECT 1 AS held FROM ${NAMINGS} n WHERE n.name = ${to.finding} AND n.case_id = ${to.case} AND n.edition = ${to.edition} AND n.named_as IN ('finding', 'question')`,
  );
  const other = published === null ? null : documentAt(kernel, to);
  // An edition may name a question it does not have, which publishes nothing of it.
  if (other?.chain.some((one) => one.inquiry === to.finding) !== true) return refuse("link_unpublished");

  const kept = (row: Readonly<Record<string, unknown>>): PublishedLink => ({
    at: { case: at.case, edition: at.edition },
    finding,
    as,
    to: { case: to.case, edition: to.edition, finding: to.finding },
    linkedAt: row["linked_at"] as Instant,
  });
  const held = kernel.rows(
    sql`SELECT link_as, to_case, to_edition, to_finding, linked_at FROM ${LINKS} WHERE case_id = ${at.case} AND edition = ${at.edition} AND finding = ${finding}`,
  );
  const same = held.find(
    (row) =>
      row["link_as"] === as &&
      row["to_case"] === to.case &&
      row["to_edition"] === to.edition &&
      row["to_finding"] === to.finding,
  );
  if (same !== undefined) return accept(kept(same));
  // A finding has one parent, which is not also one made with it.
  const taken = held.some((row) => (row["link_as"] === as ? as === "parent" : row["to_finding"] === to.finding));
  if (taken) return refuse("link_unstated");
  const now = kernel.now();
  const row = {
    case_id: at.case,
    edition: at.edition,
    finding,
    link_as: as,
    to_case: to.case,
    to_edition: to.edition,
    to_finding: to.finding,
    linked_at: now,
  };
  must(
    kernel.write(SYSTEM, (tx) => {
      add(tx, LINKS, row);
      const moved = { case: at.case, project: document.project, at: now, happened: "linked" as const };
      tell(kernel, tx, { ...moved, edition: at.edition, finding, as });
      return accept(true);
    }),
    "a link",
  );
  return accept(kept(row));
};

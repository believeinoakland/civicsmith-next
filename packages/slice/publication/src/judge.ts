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

// What would refuse an edition as the published record stands, and what the next one must state. It is asked when the
// edition is cleared, so that nothing is carried for one that would be refused, and again inside the commit; and of a
// text nobody has signed yet, for all of it at once.
import {
  canonicalJson,
  compareInstants,
  type Id,
  type Instant,
  type JsonValue,
  type Refused,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import { recordId, sql } from "@civicsmith/kernel-store";
import { type CaseDocument, type PreviousEdition, readBefore } from "@civicsmith/slice-case-document";
import { type CaseMoment, dayOf } from "@civicsmith/slice-case-facts";
import { type ActBrings, barsOver, numbersOf, type RefusalDetail } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type { EditionForeseen, EditionRefusal, NextEdition, SignedAct } from "../contract.ts";
import { evidenceFiles, findingText } from "./contents.ts";
import type { EditionAct } from "./crossing.ts";
import { beingDestroyed } from "./dropping.ts";
import { numberOf } from "./findings.ts";
import { Kernel, text } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { documentAt, newestOf } from "./standing.ts";
import { CASE_KIND, EDITIONS, SYSTEM } from "./tables.ts";
import { written } from "./texts.ts";
import { readEdition } from "./verify.ts";

export const WORDS_REMOVED: typeof Contract.WORDS_REMOVED = "These words were removed for good.";

// ---- what the next edition states ----

/** The edition before as the next one must state it. */
function statedAgain(document: CaseDocument, digest: Sha256Hex): PreviousEdition {
  return {
    edition: document.edition,
    document: digest,
    preparedAt: document.preparedAt,
    title: document.title,
    findings: document.findings.map(({ key, role, strength }) => {
      const finding = document.chain.find((one) => one.key === key);
      if (finding === undefined) throw new Error("publication: a published finding is not in its chain");
      return { inquiry: finding.inquiry, claim: finding.claim, role, strength };
    }),
  };
}

// canon:krb8v7 — A published case is revised only as a new edition
export function nextEditionOf(kernel: Kernel, of: Id<"CASE">): NextEdition {
  const edition = newestOf(kernel, of);
  if (edition === null) return { edition: 1, previous: null };
  const ref = { case: of, edition };
  const row = kernel.one(sql`SELECT document FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);
  if (row === null) throw new Error("publication: its newest edition is not held");
  const digest = text(row, "document") as Sha256Hex;
  const document = documentAt(kernel, ref);
  if (document === null) throw new Error("publication: its newest edition is not held");
  return { edition: edition + 1, previous: statedAgain(document, digest) };
}

export const nextEdition: typeof Contract.nextEdition = (publication, of) => nextEditionOf(Kernel.of(publication), of);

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

/** An edition as it is judged, signed or not: `key` is `null` for one nobody has signed yet. */
type Judging = Pick<EditionAct, "document" | "signer" | "owed"> & {
  readonly text: Pick<EditionAct["text"], "sha256">;
  readonly key: EditionAct["key"] | null;
};

/** The documents an edition states, as the docket takes them. */
export const documentsOf = ({ materials }: CaseDocument): ActBrings["documents"] =>
  materials.map((one) => ({ document: one.document, material: one.sha256, sealed: "sealed" in one && one.sealed }));

/** What an edition brings, as the docket judges it. A document only named is refused as one carried is, and so is a
 *  finding's text of the same bytes as one deleted. */
const broughtBy = ({ document, owed }: Judging): ActBrings => ({
  documents: documentsOf(document),
  files: [
    ...new Set([...document.chain.map((one) => findingText(document, one).sha256), ...owed.map((one) => one.sha256)]),
  ],
});

type Refusal = Refused<EditionRefusal, RefusalDetail>;

/** Whether a rule's own words on what an earlier edition read of it aren't what that one gives, or are left out. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
function isReadOtherwise(kernel: Kernel, document: CaseDocument): boolean {
  const { wrong, untold } = readBefore(document, (edition) => documentAt(kernel, { case: document.case, edition }));
  return wrong.length > 0 || untold;
}

/** Each thing that refuses an edition now, in the order it is judged; and `held`, first and alone, for one that is
 *  published already as it is. */
function* against(
  kernel: Kernel,
  act: Judging,
  signedAt: CaseMoment,
  caseDrawn: (id: Id<"CASE">) => boolean,
): Generator<Refusal | "held", void> {
  const no = (code: EditionRefusal, detail: RefusalDetail = {}): Refusal => refuse(code, detail);
  const { docket } = kernel.start;
  const { document, key, signer, owed } = act;
  const of = document.case;
  const rows = kernel.rows(
    sql`SELECT edition, project, document, signing_key, published_at FROM ${EDITIONS} WHERE case_id = ${of} ORDER BY edition`,
  );
  const same = rows.find((row) => row["edition"] === document.edition);
  if (same !== undefined) {
    if (same["document"] === act.text.sha256 && (key === null || same["signing_key"] === key)) return yield "held";
    yield no("edition_held");
  }

  // A lost edition can be stated by nobody, so none comes after it.
  // canon:krb8v7 — A published case is revised only as a new edition
  const numbers = numbersOf(docket, of);
  if (numbers.numbers === "to_compare" || (numbers.numbers === "later_lost" && numbers.edition !== rows.length))
    yield no("numbers_unsure");
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  const next = nextEditionOf(kernel, of);
  const alike = (a: unknown, b: unknown): boolean => canonicalJson(a as JsonValue) === canonicalJson(b as JsonValue);
  const isNext = document.edition === next.edition && alike(document.previous, next.previous);
  // What it says that an earlier edition read of a rule is asked of those editions themselves.
  if (!isNext || isReadOtherwise(kernel, document)) yield no("edition_stale");
  const last = rows.at(-1);
  if (last === undefined && !caseDrawn(of)) yield no("case_not_drawn");
  if (last !== undefined && last["project"] !== document.project) yield no("case_other_project");

  for (const { key: finding, edition, sha256: digest } of document.findings) {
    const inquiry = document.chain.find((one) => one.key === finding)?.inquiry;
    const number = inquiry === undefined ? null : numberOf(kernel, inquiry, digest);
    if (number?.isSure === false) yield no("numbers_unsure", { finding });
    else if (number?.edition !== edition) yield no("finding_edition_differs", { finding });
  }

  for (const { key: finding, question } of document.chain)
    if (question === WORDS_REMOVED) yield no("question_unworded", { finding });

  yield* barsOver(docket, broughtBy(act));
  for (const file of beingDestroyed(
    kernel,
    owed.map((one) => one.sha256),
  ))
    yield no("file_being_destroyed", { file });

  if (!kernel.owns(signer, document.project)) yield no("signer_not_owner");
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  // A case that states the day alone was prepared at some time on it.
  const prepared =
    document.preparedAt.length === 10 ? (`${document.preparedAt}T00:00:00Z` as Instant) : document.preparedAt;
  const before = [prepared as Instant, ...(last === undefined ? [] : [text(last, "published_at") as Instant])];
  if (misdated(signedAt, kernel.now(), before)) yield no("signing_misdated");
}

/** The first refusal of a signed edition, or that it may go on, or that it is published already. */
export const judgeEdition = (
  kernel: Kernel,
  act: EditionAct,
  { signedAt }: SignedAct,
  caseDrawn: (id: Id<"CASE">) => boolean,
): Refusal | "clear" | "held" => {
  for (const first of against(kernel, act, signedAt, caseDrawn)) return first;
  return "clear";
};

/** Asks whether an id was drawn, outside any commit. */
export const askDrawn =
  (kernel: Kernel) =>
  (id: Id<"CASE">): boolean =>
    drawn(kernel, id);

// canon:36t8tj — The checks before signing
export const foreseeEdition: typeof Contract.foreseeEdition = (publication, given, signer) => {
  const kernel = Kernel.of(publication);
  const whole = written(given);
  const read = readEdition(kernel, whole);
  if (!read.ok) return read;
  const { document } = read.value;
  // Nobody but an owner is told what a deletion has against a case.
  if (!kernel.owns(signer, document.project)) return accept([{ refused: "signer_not_owner", detail: {} }]);
  const act: Judging = { document, signer, owed: evidenceFiles(document), text: whole, key: null };
  const foreseen: EditionForeseen[number][] = [];
  // The ledger of ids is asked in a commit alone, and none can be opened within another's.
  for (const one of against(kernel, act, kernel.now(), () => true)) {
    if (one === "held") continue;
    const { ok: _, code, ...detail } = one;
    foreseen.push({ refused: code, detail });
  }
  return accept(foreseen);
};

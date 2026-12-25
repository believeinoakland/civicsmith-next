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
import type { CaseDocument, PreviousEdition } from "@civicsmith/slice-case-document";
import { type CaseMoment, dayOf } from "@civicsmith/slice-case-facts";
import {
  type ActBrings,
  barsOver,
  deletionsOf,
  editionStanding,
  numbersOf,
  type OrderRef,
  type RefusalDetail,
} from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type { EditionForeseen, EditionRefusal, NextEdition, SignedAct } from "../contract.ts";
import { evidenceFiles, findingText } from "./contents.ts";
import type { EditionAct } from "./crossing.ts";
import { beingDestroyed } from "./dropping.ts";
import { numberOf } from "./findings.ts";
import { Kernel, text } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { deletedBy, documentAt, newestOf, type Standing, withheldFrom, withheldWithin } from "./standing.ts";
import { CASE_KIND, EDITIONS, SYSTEM } from "./tables.ts";
import { written } from "./texts.ts";
import { readEdition } from "./verify.ts";
import { wordsOfDocument } from "./words.ts";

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
export function nextEditionOf(kernel: Kernel, of: Id<"CASE">): NextEdition {
  const edition = newestOf(kernel, of);
  if (edition === null) return { edition: 1, previous: null, withheld: [] };
  const ref = { case: of, edition };
  const row = kernel.one(sql`SELECT document FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);
  if (row === null) throw new Error("publication: its newest edition is not held");
  const digest = text(row, "document") as Sha256Hex;
  const standing = withheldFrom(kernel, ref);
  const withheld = standing.map(({ withholding }) => withholding);
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  const { whole: gone } = deletionsOf(kernel.start.docket, ref);
  if (gone !== null) {
    const stamp = editionStanding(kernel.start.docket, ref).stamps.find((one) => one.is === "deleted");
    if (stamp === undefined) throw new Error("publication: an edition is deleted with no stamp");
    const said = { entry: gone.by.entry, on: gone.on, ground: stamp.ground };
    return { edition: edition + 1, previous: { edition, document: digest, deletedBy: said }, withheld };
  }
  const document = documentAt(kernel, ref);
  if (document === null) throw new Error("publication: its newest edition is not held");
  return { edition: edition + 1, previous: statedAgain(document, digest, standing), withheld };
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
 *  finding's text that an order names. */
const broughtBy = ({ document, owed }: Judging): ActBrings => ({
  documents: documentsOf(document),
  files: [
    ...new Set([...document.chain.map((one) => findingText(document, one).sha256), ...owed.map((one) => one.sha256)]),
  ],
  words: wordsOfDocument(document).map((one) => ({ at: one.at, says: one.text })),
});

type Refusal = Refused<EditionRefusal, RefusalDetail>;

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
    const gone = deletedBy(kernel, { case: of, edition: document.edition });
    // Nothing of it is carried again, though the act is the one it was published by.
    if (gone !== null) yield no("edition_deleted", { order: gone });
    else if (same["document"] === act.text.sha256 && (key === null || same["signing_key"] === key)) return yield "held";
    else yield no("edition_held");
  }

  // A lost edition can be stated by nobody, so none comes after it.
  // canon:krb8v7 — A published case is revised only as a new edition
  const numbers = numbersOf(docket, of);
  if (numbers.numbers === "to_compare" || (numbers.numbers === "later_lost" && numbers.edition !== rows.length))
    yield no("numbers_unsure");
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  const next = nextEditionOf(kernel, of);
  const alike = (a: unknown, b: unknown): boolean => canonicalJson(a as JsonValue) === canonicalJson(b as JsonValue);
  if (document.edition !== next.edition || !alike(document.previous, next.previous)) yield no("edition_stale");
  const last = rows.at(-1);
  if (last === undefined && !caseDrawn(of)) yield no("case_not_drawn");
  if (last !== undefined && last["project"] !== document.project) yield no("case_other_project");

  for (const { key: finding, edition, sha256: digest } of document.findings) {
    const inquiry = document.chain.find((one) => one.key === finding)?.inquiry;
    const number = inquiry === undefined ? null : numberOf(kernel, inquiry, digest);
    if (number?.isSure === false) yield no("numbers_unsure", { finding });
    else if (number?.edition !== edition) yield no("finding_edition_differs", { finding });
  }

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
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
export const foreseeEdition: typeof Contract.foreseeEdition = (publication, given, signer) => {
  const kernel = Kernel.of(publication);
  const read = readEdition(kernel, given);
  if (!read.ok) return read;
  const document = read.value;
  // Nobody but an owner is told what an order or a deletion has against a case.
  if (!kernel.owns(signer, document.project)) return accept([{ refused: "signer_not_owner", detail: {} }]);
  const act: Judging = { document, signer, owed: evidenceFiles(document), text: written(given), key: null };
  const foreseen: EditionForeseen[number][] = [];
  for (const one of against(kernel, act, kernel.now(), askDrawn(kernel))) {
    if (one === "held") continue;
    const { ok: _, code, ...detail } = one;
    foreseen.push({ refused: code, detail });
  }
  return accept(foreseen);
};

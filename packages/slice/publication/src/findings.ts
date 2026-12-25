// The numbers of a finding's published editions, which run through every case; and, in a copy put back, what an owner said
// of those published since the copy was made.
import { canonicalJson, compareInstants, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { putBackAt } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import { add, Kernel, text, whole } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";
import { EDITIONS, FINDING_NUMBERS, FINDINGS, SYSTEM } from "./tables.ts";

type Version = { readonly edition: number; readonly sha256: Sha256Hex };

/** Every version of a finding published here, by its number. */
const heldVersions = (kernel: Kernel, finding: Id<"INQ">): readonly Version[] =>
  kernel
    .rows(sql`SELECT DISTINCT finding_edition, sha256 FROM ${FINDINGS} WHERE inquiry = ${finding}`)
    .map((row) => ({ edition: whole(row, "finding_edition"), sha256: text(row, "sha256") as Sha256Hex }));

/** Whether two versions can both have been published: each number is one text's, and each text has one number. */
const isOne = (a: Version, b: Version): boolean => (a.edition === b.edition) === (a.sha256 === b.sha256);

/** What an owner found of a finding that this copy lacks, by the last word since each putting back of a copy: the
 *  putting back each is of, and the versions, where a later word governs over what an earlier one says otherwise. */
function foundVersions(
  kernel: Kernel,
  finding: Id<"INQ">,
): { readonly since: ReadonlySet<string>; readonly versions: readonly Version[] } {
  const said = kernel.rows(
    sql`SELECT put_back, versions FROM ${FINDING_NUMBERS} WHERE finding = ${finding} ORDER BY said`,
  );
  const words = new Map(
    said.map((row) => [text(row, "put_back"), JSON.parse(text(row, "versions")) as readonly Version[]]),
  );
  let versions: readonly Version[] = [];
  for (const word of words.values())
    versions = [...versions.filter((one) => word.every((other) => isOne(one, other))), ...word];
  return { since: new Set(words.keys()), versions };
}

/** The number a finding's text has, or would have; and whether that is sure, which in a copy put back only the version's
 *  own row, an owner's word or a question begun since can say. */
// canon:6cn64k — A finding serves many cases, and a project may span several
export function numberOf(
  kernel: Kernel,
  finding: Id<"INQ">,
  digest: Sha256Hex,
): { readonly edition: number; readonly isSure: boolean } {
  const held = heldVersions(kernel, finding);
  const its = held.find((one) => one.sha256 === digest);
  if (its !== undefined) return { edition: its.edition, isSure: true };
  const since = putBackAt(kernel.start.docket);
  const found = foundVersions(kernel, finding);
  const begun = since === null ? null : kernel.start.begun(finding);
  const isSure = since === null || found.since.has(since) || (begun !== null && compareInstants(begun, since) > 0);
  const itsLost = found.versions.find((one) => one.sha256 === digest);
  return {
    edition: itsLost?.edition ?? Math.max(0, ...[...held, ...found.versions].map((one) => one.edition)) + 1,
    isSure,
  };
}

export const findingEdition: typeof Contract.findingEdition = (publication, finding, digest) =>
  numberOf(Kernel.of(publication), finding, digest).edition;

/** Whether the versions an owner gives can stand beside those held here. */
function canStand(held: readonly Version[], later: readonly Version[]): boolean {
  const all = [...held, ...later];
  const isAscending = later.every((one, i) => i === 0 || (later[i - 1]?.edition ?? 0) < one.edition);
  return isAscending && later.every((one) => all.every((other) => isOne(one, other)));
}

// canon:6cn64k — A finding serves many cases, and a project may span several
export const settleFinding: typeof Contract.settleFinding = (publication, { finding, project }, later, owner) => {
  const kernel = Kernel.of(publication);
  if (later.some(({ edition }) => !(Number.isSafeInteger(edition) && edition > 0)))
    throw new TypeError("publication: a number is counted from one");
  const published = kernel.one(
    sql`SELECT e.project FROM ${FINDINGS} f JOIN ${EDITIONS} e ON e.case_id = f.case_id AND e.edition = f.edition WHERE f.inquiry = ${finding} ORDER BY e.write_order DESC LIMIT 1`,
  );
  if (!kernel.owns(owner, published === null ? project : (text(published, "project") as Id<string>)))
    return refuse("signer_not_owner");
  if (!canStand(heldVersions(kernel, finding), later)) return refuse("numbers_unsure");
  must(
    kernel.write(SYSTEM, (tx) => {
      const last = kernel.one(
        sql`SELECT coalesce(max(said), 0) AS said FROM ${FINDING_NUMBERS} WHERE finding = ${finding}`,
      );
      add(tx, FINDING_NUMBERS, {
        finding,
        said: (last === null ? 0 : whole(last, "said")) + 1,
        put_back: putBackAt(kernel.start.docket) ?? "",
        versions: canonicalJson(later.map(({ edition, sha256 }) => ({ edition, sha256 }))),
        at: kernel.now(),
      });
      return accept(true);
    }),
    "what an owner said of a finding's numbers",
  );
  return accept(true);
};

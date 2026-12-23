// Which project an edition goes into: beside those of its case where it agrees with them and both are shown to be of
// one publisher, or one of its own.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { PreviousEdition } from "@civicsmith/slice-case-document";
import { isPublished } from "@civicsmith/slice-publication";
import type { BringInto, BringingFailure, ImportId } from "../contract.ts";
import { type Edition, editionsOf, type Imported, importedOf, importsOf, shownOf } from "./editions.ts";
import { betterKeys, type KeysRead, keysOf, shownBy } from "./keys.ts";
import type { ImportState } from "./state.ts";
import { GONE_EDITION } from "./tables.ts";

/** What is known of an edition before it is kept. Its text, its signer and what it says of the one before are `null`
 *  while its files have not been read. */
export type Coming = {
  readonly team: string;
  readonly case: Id<"CASE">;
  readonly number: number;
  readonly document: Sha256Hex;
  readonly manifest: Sha256Hex;
  readonly read: {
    readonly previous: Pick<PreviousEdition, "edition" | "document"> | null;
    readonly signer: SshPublicKey | null;
    readonly keys: KeysRead | null;
  } | null;
};
export type Misplaced = {
  readonly why: BringingFailure;
  readonly held: Sha256Hex | null;
  readonly given: Sha256Hex | null;
  readonly fits: readonly ImportId[];
};
export type Placed =
  | { readonly place: "held"; readonly edition: Edition }
  | { readonly place: "into"; readonly imported: ImportId }
  | { readonly place: "new" }
  | ({ readonly place: "none" } & Misplaced);

const none = (why: BringingFailure, more: Partial<Misplaced> = {}): Placed => ({
  place: "none",
  why,
  held: null,
  given: null,
  fits: [],
  ...more,
});

/** Where an edition goes, or why it goes nowhere. Of one not read yet it says `new` where that can't be told. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
export function placeOf(state: ImportState, coming: Coming, into: BringInto, isAgain: boolean): Placed {
  const { publication, team } = state.given;
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  if (coming.team === team())
    return none(
      isPublished(publication, { case: coming.case, edition: coming.number }) ? "case_is_ours" : "not_published_by_us",
    );
  const all = importsOf(state, coming.team, coming.case);
  const named = typeof into === "object" ? importedOf(state, into.into) : null;
  if (typeof into === "object" && !all.some(({ id }) => id === named?.id)) return none("case_disagrees");
  const among = named === null ? all : [named];
  const held = among
    .flatMap(({ id }) => editionsOf(state, id))
    .find((one) => one.document === coming.document && one.manifest === coming.manifest);
  if (held !== undefined) return { place: "held", edition: held };
  // canon:tnxf4b — The removal of cited material is never silent
  if (!isAgain && among.some(({ id }) => wasExpunged(state, id, coming.number))) return none("edition_expunged");
  if (into === "apart" || all.length === 0) return { place: "new" };

  const judged = among.map((one) => ({ one, against: disagreement(state, one, coming) }));
  const fits = judged.filter(({ against }) => against === null).map(({ one }) => one.id);
  const [first] = fits;
  // What is not read yet may fit any project that it does not differ in already.
  if (coming.read === null && first !== undefined) return { place: "new" };
  if (first !== undefined)
    return fits.length === 1 ? { place: "into", imported: first } : none("project_unsaid", { fits });
  const reasons = judged.flatMap(({ against }) => (against === null ? [] : [against]));
  const order: readonly BringingFailure[] = ["edition_differs", "case_disagrees", "one_publisher_not_shown"];
  const worst = order.flatMap((why) => reasons.find((reason) => reason.why === why) ?? [])[0];
  return none(worst?.why ?? "case_disagrees", worst);
}

const wasExpunged = (state: ImportState, imported: string, number: number): boolean =>
  state.has(sql`SELECT 1 AS gone FROM ${GONE_EDITION} WHERE imported = ${imported} AND number = ${number}`);

type Against = Pick<Misplaced, "why" | "held" | "given">;
/** Why an edition can't stand beside those of a project, `null` where it can, as far as it was read. */
function disagreement(state: ImportState, { id }: Imported, coming: Coming): Against | null {
  const editions = editionsOf(state, id);
  const same = editions.find(({ number }) => number === coming.number);
  if (same !== undefined)
    return same.document === coming.document
      ? { why: "edition_differs", held: same.manifest, given: coming.manifest }
      : { why: "edition_differs", held: same.document, given: coming.document };
  if (coming.read === null || editions.length === 0) return null;
  const { previous, signer } = coming.read;
  const isTheirs = shownBy(signer, betterKeys(keysOf(state, id), coming.read.keys), coming.team) === "shown";
  const beside = (number: number) => editions.find((one) => one.number === number);
  const [before, after] = [beside(coming.number - 1), beside(coming.number + 1)];
  if (
    (before !== undefined && previous?.document !== before.document) ||
    (after !== undefined && after.previous?.document !== coming.document)
  )
    return { why: "case_disagrees", held: null, given: null };
  return isOnePublisher(state, editions, signer, isTheirs)
    ? null
    : { why: "one_publisher_not_shown", held: null, given: null };
}
/** Whether an edition and one that is there are of one publisher: one key signed both, or each is shown to be the named
 *  team's. */
// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
const isOnePublisher = (
  state: ImportState,
  editions: readonly Edition[],
  signer: SshPublicKey | null,
  isTheirs: boolean,
): boolean => signer !== null && editions.some((one) => one.signer === signer || (isTheirs && isShown(state, one)));
/** Whether an edition held is shown to be the named team's: by its last check, or, where it was never checked, by the
 *  keys read when it was brought in. */
function isShown(state: ImportState, edition: Edition): boolean {
  const last = shownOf(state, edition.id);
  if (last !== "not_yet_checked") return last === "shown";
  const team = importedOf(state, edition.imported)?.team ?? "";
  return shownBy(edition.signer, keysOf(state, edition.imported), team) === "shown";
}

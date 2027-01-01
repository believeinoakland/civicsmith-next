// What a file is taken to cover, its date and its standing: from what it says of itself, and what a member said of it.
import { type CivilPeriod, compare, comparePeriods, namedPeriod, type When } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import { documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type RefusalFact } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type FileCovers,
  type FileDate,
  type FileSaid,
  type FileStanding,
  filesOfRegister,
  type RegistersPage,
  type SourceFile,
} from "@civicsmith/slice-registers";
import { REASON_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { lineOf, refuse, refuseWith } from "./values.ts";

/** Whether two coverings are one, whatever each is called. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export function sameCovers(a: FileCovers, b: FileCovers): boolean {
  if (a.covers === "as_it_stands" || b.covers === "as_it_stands") return a.covers === b.covers;
  const compared = comparePeriods(a.period as CivilPeriod, b.period as CivilPeriod);
  return "same" in compared && compared.same === "yes";
}

/** What a member confirmed for a part: what its files cover; what they had been shown that the file says of itself, `null`
 *  for nothing; and who, when. */
export type Confirmed = {
  readonly covers: FileCovers;
  readonly shown: FileCovers | null;
  readonly by: Actor;
  readonly at: Instant;
};
/** What a file is taken to cover, by what it says of itself and what was confirmed for its part: `null` where neither
 *  says; and `another` where it says something else than the member had been shown, or confirmed. */
export function coversOf(
  said: FileCovers | null,
  confirmed: Pick<Confirmed, "covers" | "shown"> | null,
): { readonly covers: FileCovers | null; readonly isConfirmed: boolean; readonly another: boolean } {
  if (confirmed === null) return { covers: said, isConfirmed: false, another: false };
  const holds =
    said === null ||
    sameCovers(said, confirmed.covers) ||
    // The member saw these very words and said otherwise: the same words don't undo that.
    (confirmed.shown !== null && sameCovers(said, confirmed.shown));
  return holds
    ? { covers: confirmed.covers, isConfirmed: true, another: false }
    : { covers: said, isConfirmed: false, another: true };
}

/** What a member said of a file's date and standing, as it is kept beside it. */
export type Stated = Pick<C.PartSettled, "date" | "standing"> & { readonly by: Actor; readonly at: Instant };
export function datedBy(said: FileDate, stated: Stated | null): FileDate {
  if (stated === null || stated.date === null || stated.date === "withdrawn") return said;
  return { dated: "member", on: stated.date.on, reason: stated.date.reason, by: stated.by, at: stated.at };
}
export function standingBy(said: FileStanding, stated: Stated | null): FileStanding {
  if (stated === null || stated.standing === null || stated.standing === "withdrawn") return said;
  return stated.standing.standing === "undetermined"
    ? { standing: "undetermined", words: null, passage: null, by: stated.by }
    : ({ ...stated.standing, by: stated.by } as FileStanding);
}

/** What a member says of files, with the place of each passage that states a standing as it was read: the form a person
 *  reads is the place's own, never words of whoever sent it. A place that can't be read stays as it is, to be refused. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const placed = (stated: readonly C.PartSettled[]): readonly C.PartSettled[] =>
  stated.map((one) => {
    const { standing } = one;
    if (standing === null || standing === "withdrawn" || standing.standing === "undetermined") return one;
    const { passage } = standing;
    if (passage.in !== "document") return one;
    const read = readExtent(passage.place);
    if (!read.ok) return one;
    const place = read.extent as unknown as typeof passage.place;
    return { ...one, standing: { ...standing, passage: { ...passage, place } } };
  });

const WORDS_MOST = 500;
const field = (value: string): RefusalFact => ({ name: "field", code: value });
/** Why what a member says of a file can't be so, or can't be kept. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function settledRefused(state: State, ctx: CallContext, settled: C.PartSettled) {
  const misstated = (at: string, more: readonly RefusalFact[] = []) =>
    refuseWith("file_misstated", [field(at), ...more]);
  const { covers, date, standing } = settled;
  if (covers.covers === "period") {
    const { start, end } = covers.period;
    const named = namedPeriod(start, end);
    if (!("start" in named) || "refused" in comparePeriods(covers.period as CivilPeriod, named)) {
      return misstated("covers");
    }
  }
  if (date !== null && date !== "withdrawn") {
    const itself = compare(date.on as When, date.on as When);
    if (typeof itself === "object" && "refused" in itself) return misstated("date");
    const refused = reasonRefused(date.reason);
    if (refused !== null) return refused;
  }
  if (standing !== null && standing !== "withdrawn" && standing.standing !== "undetermined") {
    if (lineOf(standing.words, WORDS_MOST) === null) {
      const size = [...standing.words].length;
      return misstated(
        "standing",
        size > WORDS_MOST
          ? [
              { name: "size", value: size },
              { name: "bound", value: WORDS_MOST },
            ]
          : [],
      );
    }
    const { passage } = standing;
    if (
      passage.in === "document" &&
      heldDocuments(state.given.reviewing, ctx, [passage.document as Id<string>])[0] === null
    ) {
      return misstated("standing");
    }
  }
  return null;
}
/** Why the place in a document that a member names for a standing can't stand: every member is to read it there. Where it
 *  can't be told yet whether the document has the place, it is taken. */
export async function placeRefused(state: State, ctx: CallContext, stated: readonly C.PartSettled[]) {
  for (const { standing } of stated) {
    if (standing === null || standing === "withdrawn" || standing.standing === "undetermined") continue;
    const { passage } = standing;
    if (passage.in !== "document") continue;
    const document = passage.document as Id<string>;
    if (documentFacts(state.given.capturing, [document as InformationId])[0]?.limitedTo !== null)
      return refuse("document_limited");
    const place = { document, extent: passage.place as unknown as JsonValue };
    const read = await readPassage(state.given.record, ctx, place, null);
    if (read.ok ? read.value.holds === false : read.code === "passage_unknown")
      return refuseWith("file_misstated", [field("standing")]);
    if (!read.ok && read.code === "document_not_in_use" && read.heldFor !== "not_citable_yet")
      return refuse("document_not_in_use");
  }
  return null;
}
/** Why a reason a member gives isn't taken: it is blank or too long, or begins with a web address, since nothing cuts it
 *  later. */
export const reasonRefused = (reason: string) =>
  lineRefused(reason) ?? (beginsWithAddress(reason) ? refuseWith("reason_malformed", []) : null);
/** Why words given as a reason, whoever's they are, can't be kept as one: they are blank or too long. */
export function lineRefused(reason: string) {
  const size = [...reason].length;
  if (size > REASON_MAX) {
    return refuseWith("reason_malformed", [
      { name: "size", value: size },
      { name: "bound", value: REASON_MAX },
    ]);
  }
  return lineOf(reason, REASON_MAX) === null ? refuseWith("reason_malformed", []) : null;
}

// ---- which of two files is the better ----

const SETTLED = new Set(["final", "amended"]);
const UNSETTLED = new Set(["partial", "preliminary"]);
/** When a file is of, as files are put in order by it: one its source gave here by when it gave it, unless a member dated
 *  it, and any other by its own date; `null` where nothing tells. */
export function placeOf(file: {
  readonly dated: FileDate;
  /** When this program was given it at its source, `null` for a document. */
  readonly servedAt: Instant | null;
}): When | null {
  const { dated } = file;
  if (dated.dated === "member") return dated.on as When;
  if (file.servedAt !== null) return instantWhen(file.servedAt);
  if (dated.dated === "undetermined") return null;
  return dated.dated === "stated" ? (dated.on as When) : instantWhen(dated.on);
}
const instantWhen = (at: Instant): When => at.replace(/\.\d+Z$/, "Z");
/** Whether a held file is the better beside one that comes in: a final or amended one beside a partial or preliminary
 *  one whatever their dates; any other by which is the later. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function isBetter(
  held: { readonly standing: FileStanding["standing"]; readonly place: When | null },
  coming: { readonly standing: FileStanding["standing"]; readonly place: When | null },
): boolean {
  if (SETTLED.has(held.standing) && UNSETTLED.has(coming.standing)) return true;
  if (UNSETTLED.has(held.standing) && SETTLED.has(coming.standing)) return false;
  return held.place !== null && coming.place !== null && compare(held.place, coming.place) === "after";
}
/** Every file of a part that a call may see, the latest first. */
export async function filesHeld(
  state: State,
  ctx: CallContext,
  register: string,
  part: string,
): Promise<readonly SourceFile[]> {
  const files: SourceFile[] = [];
  let after: string | null = null;
  do {
    const page: Outcome<RegistersPage<SourceFile>, string> = await call(state.given.ops, ctx, filesOfRegister, {
      register,
      part,
      after,
      limit: 50,
    });
    // A register none of whose files are held yet has none to be better than one that comes.
    if (!page.ok) return files;
    files.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return files;
}
/** As much of a file held as tells whether it is the better beside another, without any words of it. */
export type FileBeside = Pick<SourceFile, "data" | "dated" | "standing" | "document" | "origin">;
export const besideOf = ({ data, dated, standing, document, origin }: SourceFile): FileBeside => ({
  data,
  dated:
    dated.dated === "stated" ? { ...dated, words: null } : dated.dated === "member" ? { ...dated, reason: "" } : dated,
  standing: { ...standing, words: null, passage: null },
  document,
  origin,
});
/** The better file of the same data among those held, the latest of them; `null` for none the call may see. */
export function betterOf<F extends FileBeside>(
  held: readonly F[],
  coming: {
    readonly part: string;
    readonly covers: FileCovers | null;
    readonly said: Pick<FileSaid, "dated" | "standing">;
    readonly servedAt: Instant | null;
  },
): F | null {
  const { covers } = coming;
  if (covers === null) return null;
  const place = placeOf({ dated: coming.said.dated, servedAt: coming.servedAt });
  return (
    held.find(
      (file) =>
        file.data.part === coming.part &&
        sameCovers(file.data.covers, covers) &&
        isBetter(
          {
            standing: file.standing.standing,
            place: placeOf({
              dated: file.dated,
              servedAt: file.document === null && file.origin.came === "served" ? file.origin.at : null,
            }),
          },
          { standing: coming.said.standing.standing, place },
        ),
    ) ?? null
  );
}

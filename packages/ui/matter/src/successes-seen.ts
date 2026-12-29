// What is read of what changed for the better, and of what waits for a case's next edition.

import { type Ask, each, look, type Reading, taken } from "@civicsmith/ui-shell";
import { LISTED } from "./choosing-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Named, type Piece, plain, type With, withThings } from "./things.ts";

export type Success = Answer<"readSuccess">["success"];
/** A success record with what it names, and the one it took the place of, with the one that this took the place of. */
type Recorded = { readonly given: Answer<"readSuccess">; readonly each: readonly Reading<OfRecord>[] };
type OfRecord =
  { readonly of: "it"; readonly is: With<Answer<"readSuccess">> } | { readonly of: "earlier"; readonly is: Recorded };
/** Those of a determination, the newest first; and of the ones it took the place of. */
export type Better = { readonly given: Answer<"readDetermination">; readonly each: readonly Reading<OfBetter>[] };
type OfBetter =
  | {
      readonly of: "records";
      readonly is: { readonly given: Answer<"successRecords">; readonly each: readonly Reading<Recorded>[] };
    }
  | { readonly of: "back"; readonly is: Better };

/** What shows a success and what brought it about. */
export const namedBySuccess = ({ success: { shownBy, cause } }: Answer<"readSuccess">): Named => {
  const all = [...shownBy, ...(cause?.shownBy ?? [])];
  return {
    pieces: all.flatMap((one): readonly Piece[] => ("piece" in one ? [plain(one.piece)] : [])),
    questions: all.flatMap((one) => ("question" in one ? [String(one.question)] : [])),
  };
};
const askRecorded = (id: string): Ask<Recorded> =>
  each(look(OPS.readSuccess, { success: id }), ({ success: { replaces } }) => [
    taken(withThings(look(OPS.readSuccess, { success: id }), namedBySuccess), (is): OfRecord => ({ of: "it", is })),
    ...(replaces === null
      ? []
      : [taken(askRecorded(String(replaces.success)), (is): OfRecord => ({ of: "earlier", is }))]),
  ]);
export const askBetter = (determination: string): Ask<Better> =>
  each(look(OPS.readDetermination, { determination }), ({ determination: { project, supersedes } }) => [
    taken(
      each(
        look(OPS.successRecords, { project: String(project), about: determination, after: null, limit: LISTED }),
        ({ items }) => items.map(({ success }) => askRecorded(String(success))),
      ),
      (is): OfBetter => ({ of: "records", is }),
    ),
    ...(supersedes === null
      ? []
      : [taken(askBetter(String(supersedes.determination)), (is): OfBetter => ({ of: "back", is }))]),
  ]);

/** One record as it was read, and those it took the place of, the latest first; and the reading that didn't come. */
export type Records = { readonly now: With<Answer<"readSuccess">>; readonly earlier: readonly Records["now"][] };
const lineOf = (one: Recorded): readonly Records["now"][] =>
  one.each.flatMap((part) =>
    part.is !== "read" ? [] : part.value.of === "it" ? [part.value.is] : lineOf(part.value.is),
  );
/** Every record that stands, those of the last determination first; what of them wasn't read, `null` where all was; and
 *  whether there are more than are listed. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function recordsIn(reading: Reading<Better>): {
  readonly all: readonly Records[];
  readonly unread: Reading<unknown> | null;
  readonly isMore: boolean;
} {
  if (reading.is !== "read") return { all: [], unread: reading, isMore: false };
  const parts = reading.value.each.map((part) => {
    if (part.is !== "read") return { all: [], unread: part, isMore: false };
    if (part.value.of === "back") return recordsIn({ is: "read", value: part.value.is });
    const { given, each: read } = part.value.is;
    return {
      all: read.flatMap((one): readonly Records[] => {
        const [now, ...earlier] = one.is === "read" ? lineOf(one.value) : [];
        return now === undefined ? [] : [{ now, earlier }];
      }),
      unread:
        read.find((one) => one.is !== "read") ??
        read
          .flatMap((one): readonly Reading<unknown>[] => (one.is === "read" ? one.value.each : []))
          .find(({ is }) => is !== "read") ??
        null,
      isMore: given.next !== null,
    };
  });
  return {
    all: parts.flatMap(({ all }) => all),
    unread: parts.find(({ unread }) => unread !== null)?.unread ?? null,
    isMore: parts.some(({ isMore }) => isMore),
  };
}

// ---- what waits for a case ----

/** How many of the project's published cases are read at once. */
const CASES = 20;
/** The project's published cases, the newest first, what waits for the next edition of each, and after these the cases
 *  that follow, so that none is taken for one for which nothing waits. */
export type OfCases = {
  readonly given: Answer<"listCases">;
  readonly each: readonly Reading<Answer<"outcomesCarried"> | OfCases>[];
};
const askCases = (project: string, after: string | null): Ask<OfCases> =>
  each<Answer<"listCases">, Answer<"outcomesCarried"> | OfCases>(
    look(OPS.listCases, { project: project as never, after, limit: CASES }),
    ({ cases, next }) => [
      ...cases.map(({ case: id }) => look(OPS.outcomesCarried, { case: String(id) })),
      ...(next === null ? [] : [askCases(project, next)]),
    ],
  );
export type Waiting = { readonly given: Answer<"readDetermination">; readonly each: readonly Reading<OfCases>[] };
export const askWaiting = (determination: string): Ask<Waiting> =>
  each(look(OPS.readDetermination, { determination }), ({ determination: { project } }) => [
    askCases(String(project), null),
  ]);

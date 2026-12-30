// To whom it is told that a calculation's figures read otherwise. A document limited to some projects may make them read
// so to those alone, or undo it for them, so each reading is judged by itself (`APART_MAX` of
// `substrate/obligation-forms`), and a mark is kept with the reading that it concerns: that is settled as it is made,
// and whether it still stands is another question.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { APART_MAX, projectsIn, readingAmong, setsOf } from "@civicsmith/substrate-obligation-forms";
import { calculationRow } from "./inputs.ts";
import { judgedOtherwise, type ReadOtherwise } from "./judged.ts";
import { limitsUnder, within } from "./limits.ts";
import { text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";

/** Whom a mark concerns: whoever is in those projects of `among` that `set` names, and in no other of them, `joint` being
 *  each limit of a document to several; and sees each of `papers`, the documents by which that reading reads otherwise,
 *  so that nothing is left of it for whoever comes after once one of these is limited. */
export type Concerned = {
  readonly among: readonly string[];
  readonly set: readonly string[];
  readonly joint: readonly (readonly string[])[];
  readonly papers: readonly string[];
};

/** Whether a mark concerns the call. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function isConcerned(state: AnalysisState, ctx: CallContext, { among, set, joint, papers }: Concerned): boolean {
  const mine = readingAmong(among, projectsIn({ projects: among, joint }, ctx.sight));
  return mine.join(" ") === set.join(" ") && papers.every((one) => state.sees(ctx, one));
}

/** Whether marks of one calculation together concern whoever may see it; not said where more projects than are told apart
 *  tell them apart differently, since whoever is in some of these goes by another part of them in each. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function areAllConcerned(
  state: AnalysisState,
  whole: CallContext,
  calculation: string,
  marks: readonly Concerned[],
): boolean {
  const projects = [...new Set(marks.flatMap(({ among }) => among))];
  if (projects.length > APART_MAX && marks.some(({ among }) => among.join(" ") !== projects.join(" "))) return false;
  const sights = setsOf(projects)
    .map((set) => within(whole, set))
    .filter((ctx) => calculationRow(state, ctx, calculation) !== null);
  return sights.length > 0 && sights.every((ctx) => marks.some((one) => isConcerned(state, ctx, one)));
}

/** A mark that a pass makes: the first input that its reading reads otherwise, and whom it concerns. */
export type Marking = { readonly input: string; readonly reading: Concerned };

/** What a pass makes of a calculation whose figures were judged, given those of its marks that stand and say whom they
 *  concern: which of these stand on, that is those of which everybody whom they concern reads the figures otherwise still;
 *  and a new one for each reading that reads them so and that none of these concerns. `read` is how many readings were
 *  judged.
 *
 *  Only the projects that change an answer tell readings apart, and those that a mark standing names, which keep their
 *  place: a letter of one project beside papers of three others makes one mark. A reading that doesn't see the calculation
 *  is none. Where even whoever is in all of them doesn't see it, it rests on something limited that isn't known, so whom a
 *  mark would tell of what they can't see isn't known either: none is made, and those that stand are left as they are. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function figuresMarked<Mark extends { readonly reading: Concerned }>(
  state: AnalysisState,
  whole: CallContext,
  row: Row,
  standing: readonly Mark[],
): { readonly stay: readonly Mark[]; readonly made: readonly Marking[]; readonly read: number } {
  const calculation = text(row.id);
  if (calculationRow(state, whole, calculation) === null) return { stay: standing, made: [], read: 1 };
  type Judged = { readonly ctx: CallContext; readonly otherwise: ReadOtherwise | null };
  const known = new Map<string, Judged | null>();
  /** How whoever is in the projects reads the figures; `null` where they don't see the calculation. */
  const readBy = (set: readonly string[]): Judged | null => {
    const key = set.toSorted().join(" ");
    const held = known.get(key);
    if (held !== undefined) return held;
    const ctx = within(whole, set);
    const isSeen = calculationRow(state, ctx, calculation) !== null;
    const found = isSeen ? { ctx, otherwise: judgedOtherwise(state, ctx, row) } : null;
    known.set(key, found);
    return found;
  };

  const limits = limitsUnder(state, whole, row);
  const named = [...new Set(standing.flatMap(({ reading }) => reading.among))];
  const several = [...standing.flatMap(({ reading }) => reading.joint), ...limits.filter((one) => one.length > 1)];

  const answerOf = (set: readonly string[]) => {
    const one = readBy(set);
    return one === null ? "unseen" : one.otherwise !== null;
  };
  let among: readonly string[] = [...new Set([...named, ...limits.flat().sort()])];
  const without = (set: readonly string[], one: string) => set.filter((other) => other !== one);
  /** The first project that changes no answer, of those told apart, whose places the others then take. */
  const idle = () => {
    const sets = setsOf(among);
    return among
      .slice(0, APART_MAX)
      .find(
        (one) =>
          !named.includes(one) &&
          sets.every((set) => !set.includes(one) || answerOf(set) === answerOf(without(set, one))),
      );
  };
  if (readBy(among) === null) return { stay: standing, made: [], read: known.size };
  for (let one = idle(); one !== undefined; one = idle()) among = without(among, one);
  const readings = setsOf(among).flatMap((set) => {
    const one = readBy(set);
    return one === null ? [] : [{ set, ...one }];
  });
  const stay = standing.filter(({ reading }) => {
    const readers = readings.filter(({ ctx }) => isConcerned(state, ctx, reading));
    return readers.length > 0 && readers.every(({ otherwise }) => otherwise !== null);
  });
  const joint = [...new Map(several.map((one) => [one.join(" "), one])).values()].filter((limit) =>
    limit.some((one) => among.includes(one)),
  );
  const made: Marking[] = [];
  for (const { set, ctx, otherwise } of readings) {
    if (otherwise === null || stay.some(({ reading }) => isConcerned(state, ctx, reading))) continue;
    made.push({ input: otherwise.input, reading: { among, set, joint, papers: otherwise.papers() } });
  }
  return { stay, made, read: known.size };
}

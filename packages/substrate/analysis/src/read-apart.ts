// To whom it is told that a calculation's figures read otherwise. A document limited to some projects may make them read
// so to those alone, or undo it for them, so each reading is judged by itself (`APART_MAX` of
// `substrate/obligation-forms`), and a mark is kept with the reading that it concerns: that is settled as it is made,
// and whether it still stands is another question.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { APART_MAX, projectsIn, readingAmong, setsOf } from "@civicsmith/substrate-obligation-forms";
import { calculationRow, THRESHOLD_NAME } from "./inputs.ts";
import type { ReadOtherwise } from "./judged.ts";
import { limitsUnder, within } from "./limits.ts";
import { readOtherwise } from "./otherwise.ts";
import { text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { countsByWithdrawn } from "./withdrawn.ts";

/** Whom a mark concerns: whoever is in those projects of `among` that `set` names, and in no other of them, `joint` being
 *  each limit of a document to several; and sees each of `papers`, by which that reading reads otherwise, so that nothing is
 *  left of it for whoever comes after once one of these is limited: documents, payments by their own ids, and projects that
 *  tables were made in (`shows`). */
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
  return mine.join(" ") === set.join(" ") && papers.every((one) => state.shows(ctx, one));
}

/** Whether the call sees all by which a mark was made: it is in each project of the mark's reading, in others too or not,
 *  and sees each of its papers. A paper of another project may undo it for them, so it needn't concern them. */
// canon:m3nb22 — A count is a disclosure
export function seesMark(state: AnalysisState, ctx: CallContext, { among, set, joint, papers }: Concerned): boolean {
  const mine = projectsIn({ projects: among, joint }, ctx.sight);
  return set.every((one) => mine.includes(one)) && papers.every((one) => state.shows(ctx, one));
}

/** Those of the projects that tell readings apart: all but such as change no answer, whose places the others then take.
 *  Those of `named` stay whatever they change. */
function telling(
  projects: readonly string[],
  named: readonly string[],
  answerOf: (set: readonly string[]) => unknown,
): readonly string[] {
  const without = (set: readonly string[], one: string) => set.filter((other) => other !== one);
  for (let among = projects; ; ) {
    const sets = setsOf(among);
    const idle = among
      .slice(0, APART_MAX)
      .find(
        (one) =>
          !named.includes(one) &&
          sets.every((set) => !set.includes(one) || answerOf(set) === answerOf(without(set, one))),
      );
    if (idle === undefined) return among;
    among = without(among, idle);
  }
}

/** Whether marks of one calculation together concern whoever may see it, by all that it is seen by as that stands now: a
 *  table may have come to somebody by another project since they were made. Not said where that can't be told, nor of more
 *  projects than are told apart where these tell them apart differently or whoever is in the first of them doesn't see
 *  the calculation, since somebody in another alone may, whom no mark concerns. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:m3nb22 — A count is a disclosure
export function areAllConcerned(
  state: AnalysisState,
  whole: CallContext,
  calculation: string,
  marks: readonly Concerned[],
): boolean {
  const named = [...new Set(marks.flatMap(({ among }) => among))];
  if (named.length > APART_MAX && marks.some(({ among }) => among.join(" ") !== named.join(" "))) return false;
  const limits = limitsUnder(state, whole, calculation);
  if (limits === null) return false;
  const answerOf = (set: readonly string[]) => {
    const ctx = within(whole, set);
    return calculationRow(state, ctx, calculation) === null
      ? "unseen"
      : marks.some((one) => isConcerned(state, ctx, one));
  };
  const projects = telling([...new Set([...named, ...limits.flat().sort()])], named, answerOf);
  const answers = setsOf(projects).map(answerOf);
  if (projects.length > APART_MAX && answers.includes("unseen")) return false;
  return answers.includes(true) && !answers.includes(false);
}

/** A mark that a pass makes: the first input that its reading reads otherwise, and whom it concerns. */
export type Marking = { readonly input: string; readonly reading: Concerned };

/** Whether what reads otherwise is whether the target's norm stands for the body, and not a figure. A duty that was met is
 *  told otherwise by the one than by the other, so neither goes by a mark of the other. */
const isOfLimit = ({ input }: { readonly input: string }): boolean => input === THRESHOLD_NAME;

/** What a pass makes of a calculation whose figures were judged or that has a target, which is read with them, given those of its marks that stand and say whom they
 *  concern: which of these stand on, that is those of which everybody whom they concern reads the figures otherwise still,
 *  who is in no project but the mark's among them, so that none stands on by what only another's paper does; and a new one
 *  for each reading that reads them so and that none of these concerns. One whose limits to several projects aren't those
 *  of now is made anew, since it says of who is kept from one of these what is so no more. `read` is how many readings
 *  were judged.
 *
 *  Only the projects that change an answer tell readings apart, and those that a mark standing names, which keep their
 *  place: a letter of one project beside papers of three others makes one mark. A reading that doesn't see the calculation
 *  is none. Where it isn't known by what readers are told apart, or whoever is in all of them doesn't see it, whom a mark
 *  would tell of what they can't see isn't known either: none is made, and those that stand are left as they are, but for
 *  one whose own reading reads the figures as they were. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export function figuresMarked<Mark extends { readonly input: string; readonly reading: Concerned }>(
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
    const found = isSeen ? { ctx, otherwise: readOtherwise(state, ctx, row) } : null;
    known.set(key, found);
    return found;
  };

  /** Where no more can be judged of a mark than how who is in its projects alone reads the figures. */
  const alone = () => ({
    stay: standing.filter(({ reading }) => {
      const own = readBy(reading.set);
      return own === null || own.otherwise !== null;
    }),
    made: [],
    read: known.size,
  });

  const limits = limitsUnder(state, whole, calculation);
  if (limits === null) return alone();
  const named = [...new Set(standing.flatMap(({ reading }) => reading.among))];
  const several = new Map(limits.filter((one) => one.length > 1).map((one) => [one.toSorted().join(" "), one]));
  /** The limits to several projects that bear on some of these, each by its key. */
  const jointOf = (projects: readonly string[]) =>
    [...several].filter(([, limit]) => limit.some((one) => projects.includes(one)));
  const isJointNow = ({ among, joint }: Concerned): boolean => {
    const held = new Set(joint.map((one) => one.toSorted().join(" ")));
    const now = jointOf(among);
    return now.length === held.size && now.every(([key]) => held.has(key));
  };

  const counted = new Map<CallContext, boolean>();
  /** How the figures read, told apart where that may be since an event was withdrawn, which those who never saw it aren't
   *  told. */
  const kindOf = (one: Judged): "as made" | "limit" | "withdrawn" | "figures" => {
    if (one.otherwise === null) return "as made";
    if (isOfLimit(one.otherwise)) return "limit";
    const isByWithdrawn = counted.get(one.ctx) ?? countsByWithdrawn(state, one.ctx, calculation).length > 0;
    counted.set(one.ctx, isByWithdrawn);
    return isByWithdrawn ? "withdrawn" : "figures";
  };
  const answerOf = (set: readonly string[]) => {
    const one = readBy(set);
    return one === null ? "unseen" : kindOf(one);
  };
  const all = [...new Set([...named, ...limits.flat().sort()])];
  if (readBy(all) === null) return alone();
  const among = telling(all, named, answerOf);
  const readings = setsOf(among).flatMap((set) => {
    const one = readBy(set);
    return one === null ? [] : [{ set, ...one }];
  });
  const stay = standing.filter((mark) => {
    const { reading } = mark;
    const isSame = ({ otherwise }: Judged) => otherwise !== null && isOfLimit(otherwise) === isOfLimit(mark);
    // Past `APART_MAX` projects it may be none of the readings.
    const own = readBy(reading.set);
    if (own === null || !isSame(own) || !isConcerned(state, own.ctx, reading)) return false;
    const kind = kindOf(own);
    return (
      isJointNow(reading) && readings.every((one) => kindOf(one) === kind || !isConcerned(state, one.ctx, reading))
    );
  });
  const joint = jointOf(among).map(([, limit]) => limit);
  const made: Marking[] = [];
  for (const { set, ctx, otherwise } of readings) {
    if (otherwise === null || stay.some(({ reading }) => isConcerned(state, ctx, reading))) continue;
    made.push({ input: otherwise.input, reading: { among, set, joint, papers: otherwise.papers() } });
  }
  return { stay, made, read: known.size };
}

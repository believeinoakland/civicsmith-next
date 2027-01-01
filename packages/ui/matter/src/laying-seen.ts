// What the open form of a rule holds until it is sent: something to be brought to a question, a search of a record,
// something to be left out of one, what sums of money are, who handed a paper over, or what is asked for; and what is asked of the program for it.
// One such form is open at a time. It holds no outcome, no yes and no no.

import { type Ask, look, type View } from "@civicsmith/ui-shell";
import { foundFor, type Of } from "./answer-shown.ts";
import { LISTED, type Looking, type Seeking } from "./choosing-seen.ts";
import type { Picked } from "./making-seen.ts";
import { alsoKnown, documentsFound, type Found, type Judged, judgedOn, type MatterView } from "./matter-seen.ts";
import { askPersons, type Naming, type Persons } from "./naming.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { valueIn } from "./parts.ts";
import { type Laid, papersKey, passageLaid, type Question, type Rule, ruleKey } from "./rule-seen.ts";
import { askTelling, isTelling, type Telling, type TellingReads } from "./telling-seen.ts";
import { documentNamed, documentNow, type Piece, pieceNow, pieceShown, plain, type Things } from "./things.ts";

export type LaidAsked = Taken<"lay">["lays"];
type PassageAsked = Exclude<LaidAsked, { readonly lays: "look" }>;
type LookAsked = Exclude<LaidAsked, PassageAsked>;
type PaperAsked = PassageAsked["of"];
export type Form = Question["form"];
export type Needs = Taken<"askForMissing">["needs"];
type LeftOutWhy = Taken<"leaveOut">["why"];

/** A document of the form: which; of what kind of the list's it is said to be, `null` until the member says; the words that
 *  show it is one; and those that give its own day. `isKept`, whether it stands there already in what is carried on. */
export type Paper = {
  readonly document: string;
  readonly shown: View;
  readonly as: string | null;
  readonly marks: readonly Picked[];
  readonly dated: Picked | null;
  readonly isKept: boolean;
};
/** What every form has: `nth`, a number of its own, so that no field of it holds what was typed in an earlier one; the act
 *  and the rule; and the place on the page where it stands. */
type Begun = Seeking & { readonly nth: number; readonly of: Taken<"readNormAnswers">; readonly place: string };
type OfQuestion = Begun & { readonly question: string };
export type Votes = {
  readonly inFavor: Picked | null;
  readonly against: Picked | null;
  readonly present: Picked | null;
};
/** A passage, or what the keeper of the record wrote. `isMended`, whether this very passage was brought already, and is
 *  brought anew for a slip in how it was. */
export type LayingMade = OfQuestion & {
  readonly does: "lay";
  readonly form: Form;
  readonly lays: "passage" | "keeper";
  readonly isMended: boolean;
  readonly paper: Paper | null;
  readonly shows: Picked | null;
  readonly day: Picked | null;
  readonly votes: Votes;
};
/** A paper held for a day of a record. */
export type PaperHeld = { readonly day: string; readonly paper: Paper };
/** A search of a record: the papers that list its days, those held for them, and each term's words by the term. A record
 *  that is one file stands in `held` alone. `keptTerms`, those of the search that is carried on. `began`, the search that the
 *  form was begun with, where that began as the assistant's finding. */
export type LookingMade = OfQuestion & {
  readonly does: "look";
  readonly form: Form;
  readonly listed: readonly Paper[];
  readonly held: readonly PaperHeld[];
  readonly terms: Readonly<Record<string, Picked>>;
  readonly keptTerms: readonly string[];
  readonly began: Began | null;
};
/** Something with the mark of the assistant's finding it began as, `null` for a member's own. */
type Began = Pick<Found, "lays" | "drafted">;
export type LeavingMade = OfQuestion & {
  readonly does: "leave";
  readonly what: Taken<"leaveOut">["what"];
  readonly shown: View;
  readonly documents: readonly string[];
  readonly why: LeftOutWhy | null;
  readonly shownBy: readonly Picked[];
};
export type SumsMade = OfQuestion & { readonly does: "sums"; readonly document: string };
/** Who handed a paper over, and when. */
export type HandedMade = OfQuestion & { readonly does: "handed"; readonly document: string };
export type AskingMade = Begun & {
  readonly does: "ask";
  readonly needs: Needs;
  readonly by: "new" | "held" | null;
};
/** A form of a rule or its questions. */
export type OfRule = LayingMade | LookingMade | LeavingMade | SumsMade | HandedMade | AskingMade;
export type Open = OfRule | Telling;

// ---- opening and closing one ----

type Begin<One> = One extends unknown ? Omit<One, "nth" | "looking"> : never;
/** Opens a form, in the place of any other. `from`, what was laid that it begins with: a search is then asked for whole, so
 *  that each of its papers has its name. */
export const openForm = (
  view: MatterView,
  open: Begin<Open>,
  { looking = null, from = null }: { readonly looking?: Looking; readonly from?: Laid | null } = {},
): void =>
  view.remember({
    ...(from !== null && { whole: [...new Set([...view.memory.whole, papersKey(from)])] }),
    open: { ...open, nth: view.memory.count, looking } as Open,
    count: view.memory.count + 1,
    causing: null,
    naming: null,
  });
/** Changes what the open form holds. */
export const remakeOf =
  <One extends Open>(view: MatterView, open: One) =>
  (change: Partial<One>): void =>
    view.remember({ open: { ...open, ...change } });
/** What a field of this form is called. */
export const fieldOf = ({ nth }: Pick<Open, "nth">, name: string): string => `${name}-${nth}`;

export const questionPlace = (rule: Rule, { question }: Pick<Question, "question">): string =>
  `question ${ruleKey(rule)} ${question}`;
export const missingPlace = (rule: Rule, needs: Needs): string => `missing ${ruleKey(rule)} ${JSON.stringify(needs)}`;

/** The act and the rule as every op of a question takes them, `null` where the event is withheld from the reader. */
export const actAndRule = ({ project, act }: Judged, { norm, portion }: Rule): Begun["of"] | null =>
  act.event === null
    ? null
    : {
        project: String(project),
        event: String(act.event),
        office: String(act.office),
        norm: String(norm),
        portion: portion === null ? null : String(portion),
      };
/** The same, where the reader may bring something to this question: to one that no document answers nobody does. */
export const mayLay = ({ known: { judged }, rule, question: { form }, mayAct }: Of): Begun["of"] | null =>
  mayAct && form.takes !== "judgment" && form.takes !== "open" ? actAndRule(judged, rule) : null;

/** What the page does once an act on a rule is answered: the form is gone, and how the rule now reads is no change that
 *  came while the member was reading. While a finding fell the rule goes on reading undetermined. */
export const settled =
  (view: MatterView) =>
  ({
    written: { norm },
  }: {
    readonly written: { readonly norm: Pick<Rule, "norm" | "portion" | "reads" | "shows"> };
  }) => {
    const hasFallen = valueIn(judgedOn(view))?.judged.standing.is === "undetermined";
    view.remember({ open: null, naming: null, opened: alsoKnown(view, { norms: hasFallen ? [] : [norm] }) });
  };

// ---- what a form begins with ----

export const paperOf = (document: string, shown: View, as: string | null): Paper => ({
  document,
  shown,
  as,
  marks: [],
  dated: null,
  isKept: false,
});
const NO_VOTES: Votes = { inFavor: null, against: null, present: null };
const pickedAs = (things: Things, piece: { readonly document: unknown; readonly address: unknown }): Picked => ({
  ...plain(piece),
  shown: pieceShown(things, plain(piece)),
});
const paperAs = (things: Things, { document, as, marks, dated }: PaperAsked): Paper => ({
  ...paperOf(document, documentNamed(things, document), as),
  marks: marks.map((one) => pickedAs(things, one)),
  dated: dated === null ? null : pickedAs(things, dated),
  isKept: true,
});
type Place = Pick<LayingMade, "of" | "place">;
export const passageBegun = (
  { question: { question, form } }: Of,
  at: Place,
  lays: LayingMade["lays"],
): Begin<LayingMade> => ({
  ...at,
  does: "lay",
  question,
  form,
  lays,
  isMended: false,
  paper: null,
  shows: null,
  day: null,
  votes: NO_VOTES,
});
/** The form for a search of the record: a new one, or one that begins with all that an earlier one holds. While that one
 *  stands it is carried on, and what it held is kept (`isKept`); of one that was left out anything can be taken out. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function lookBegun(
  { known: { things }, question: { question, form } }: Of,
  at: Place,
  stands: LookAsked | null,
  { isKept = true, began = null }: { readonly isKept?: boolean; readonly began?: Began | null } = {},
): Begin<LookingMade> {
  const isOneFile = form.record?.listed === null;
  const paper = (one: PaperAsked): Paper => ({ ...paperAs(things, one), isKept });
  return {
    ...at,
    does: "look",
    question,
    form,
    listed: isOneFile ? [] : (stands?.listed ?? []).map(paper),
    held: (stands?.held ?? []).map(({ day, of }) => ({ day, paper: paper(of) })),
    terms: Object.fromEntries((stands?.terms ?? []).map(({ term, piece }) => [term, pickedAs(things, piece)])),
    keptTerms: isKept ? (stands?.terms ?? []).map(({ term }) => term) : [],
    began,
  };
}
/** A search with each paper by its name and each passage by its words as they are read now: of a long one they come only
 *  once the form is open. */
export function lookNamed(things: Things, made: LookingMade): LookingMade {
  const named = (paper: Paper): Paper => ({
    ...paper,
    shown: documentNow(things, paper.document, paper.shown),
    marks: paper.marks.map((one) => pieceNow(things, one)),
    dated: paper.dated === null ? null : pieceNow(things, paper.dated),
  });
  return {
    ...made,
    listed: made.listed.map(named),
    held: made.held.map((one) => ({ ...one, paper: named(one.paper) })),
    terms: Object.fromEntries(Object.entries(made.terms).map(([term, piece]) => [term, pieceNow(things, piece)])),
  };
}
/** The form with a passage, and with all that it was brought with, or would be. */
function passageFrom(of: Of, at: Place, stands: PassageAsked): Begin<LayingMade> & { readonly paper: Paper } {
  const { things } = of.known;
  const some = (piece: Piece | null | undefined): Picked | null => (piece ? pickedAs(things, piece) : null);
  const { votes } = stands;
  return {
    ...passageBegun(of, at, stands.lays),
    paper: paperAs(things, stands.of),
    shows: pickedAs(things, stands.shows),
    day: some(stands.day),
    votes: { inFavor: some(votes?.inFavor), against: some(votes?.against), present: some(votes?.present) },
  };
}

/** The form by which a passage that stands is brought anew, with its kind, its day, its count or its marks set right. It
 *  begins with all that the passage was brought with. */
export function passageMended(of: Of, at: Place, laid: Laid): Begin<LayingMade> | null {
  const stands = passageLaid(laid);
  return stands === null ? null : { ...passageFrom(of, at, stands), isMended: true };
}
/** The form for what a comparison found, with its passages. Which kind of document it is the member says: what the
 *  comparison took it for stands beside it (`layingForm`), and is chosen by nobody yet. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
export function foundBegun(of: Of, at: Place, found: Found): Begin<LayingMade> | Begin<LookingMade> {
  const { lays } = found;
  if (lays.lays === "look") return lookBegun(of, at, lays, { isKept: false, began: found });
  const begun = passageFrom(of, at, lays);
  const unsaid = lays.lays === "keeper" ? {} : { as: null, marks: [] };
  return { ...begun, paper: { ...begun.paper, isKept: false, ...unsaid } };
}

// ---- what of it an assistant found ----

const isPassage = ({ lays: its }: Began, { lays, shows }: Pick<LayingMade, "lays" | "shows">): boolean =>
  its.lays !== "look" &&
  its.lays === lays &&
  String(its.shows.document) === shows?.document &&
  String(its.shows.address) === shows.address;
/** What a comparison found for the question that is this very passage, whichever way the member came to it. */
export const foundAs = (of: Of, { lays, shows }: Pick<LayingMade, "lays" | "shows">): Found | null =>
  foundFor(of).all.find((one) => isPassage(one, { lays, shows })) ?? null;
/** Something brought already that began as the assistant's finding, `null` for what is a member's own. */
export const beganOf = ({ asLaid, drafted }: Laid): Began | null =>
  asLaid === null || drafted === null ? null : { lays: asLaid as LaidAsked, drafted };
/** The same of a passage, whichever of the two it was: so one that is brought anew, or again once it was left out, keeps its
 *  mark, which the program takes from whoever brings it. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function beganAs(of: Of, made: Pick<LayingMade, "lays" | "shows">): Began | null {
  const { laid, leftOut } = of.question;
  const brought = [...laid, ...leftOut.flatMap(({ what }) => ("laid" in what ? [what.laid] : []))];
  return foundAs(of, made) ?? brought.map(beganOf).find((one) => one !== null && isPassage(one, made)) ?? null;
}
const inOrder = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(inOrder)
    : typeof value === "object" && value !== null
      ? Object.fromEntries(
          Object.entries(value)
            .sort(([one], [other]) => (one < other ? -1 : 1))
            .map(([key, one]) => [key, inOrder(one)]),
        )
      : value;
const isSame = (one: LaidAsked, other: LaidAsked): boolean =>
  JSON.stringify(inOrder(one)) === JSON.stringify(inOrder(other));
/** The mark with which something is brought that began as the assistant's finding, and whether the member changed anything
 *  of it; `null` for what is the member's own, as a search is of which no paper is left. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function markOf(began: Began | null, lays: LaidAsked): Taken<"lay">["drafted"] {
  if (began === null || began.drafted === null) return null;
  const its = documentsFound(began.lays);
  return documentsFound(lays).some((one) => its.includes(one))
    ? { draft: began.drafted.draft, edited: began.drafted.edited || !isSame(began.lays, lays) }
    : null;
}

// ---- what is asked for it ----

const bare = ({ document, address }: Piece): Piece => ({ document, address });
const asPaper = (paper: Paper, as: string): PaperAsked => ({
  document: paper.document,
  as,
  marks: paper.marks.map(bare),
  dated: paper.dated === null ? null : bare(paper.dated),
});
/** What would be brought to the question, as its op takes it, or `null` while the form lacks something that the op doesn't
 *  do without. What a passage lacks besides is told by what would be read there. */
export function laysOf(open: Open): LaidAsked | null {
  if (open.does === "look") {
    const { record } = open.form;
    if (record === null) return null;
    const held = open.held.map(({ day, paper }) => ({ day, of: asPaper(paper, record.each.document) }));
    const { listed: lists } = record;
    const listed = lists === null ? held.map(({ of }) => of) : open.listed.map((one) => asPaper(one, lists.document));
    if (listed.length === 0) return null;
    const terms = Object.entries(open.terms).map(([term, piece]) => ({ term, piece: bare(piece) }));
    return { lays: "look", listed, held, terms };
  }
  if (open.does !== "lay") return null;
  const { form, lays, paper, shows, day, votes } = open;
  if (paper === null || paper.as === null || shows === null) return null;
  const counts = lays === "passage" ? form.votes : null;
  const { inFavor, against, present } = votes;
  if (counts !== null && (inFavor === null || against === null)) return null;
  if (counts === "counts_and_present" && present === null) return null;
  return {
    lays,
    of: asPaper(paper, paper.as),
    shows: bare(shows),
    day: lays === "keeper" || !form.day || day === null ? null : bare(day),
    votes:
      counts === null || inFavor === null || against === null
        ? null
        : {
            inFavor: bare(inFavor),
            against: bare(against),
            present: counts === "counts_and_present" && present !== null ? bare(present) : null,
          },
  };
}

export type OpenReads = {
  /** What would be read in what the form holds, which writes nothing. */
  readonly tried?: Answer<"readBeforeLaying">;
  /** The project's open questions, of which one may be what is asked. */
  readonly open?: Answer<"questions">;
  readonly persons?: Persons;
} & TellingReads;
/** What is asked while a form is open, and no more than it needs yet. */
export function askOpen(
  { open, naming }: { readonly open: Open | null; readonly naming: Naming },
  now: () => number,
): object {
  if (open === null) return {};
  if (isTelling(open)) return askTelling(open, now);
  const lays = laysOf(open);
  return {
    ...(lays !== null &&
      "question" in open && { tried: look(OPS.readBeforeLaying, { ...open.of, question: open.question, lays }) }),
    // A record that is one file is held for the day on which it is looked through, in the team's zone.
    ...(open.does === "look" && open.form.record?.listed === null && { zone: look(OPS.teamZone, {}) }),
    ...(open.does === "ask" && {
      ...(open.by === "held" && {
        open: look(OPS.questions, {
          states: ["open"],
          about: null,
          project: { project: open.of.project, how: "draws" },
          after: null,
          limit: LISTED,
        }),
      }),
      ...(open.by === "new" && askPersons(naming, now)),
    }),
  } satisfies { readonly [K in keyof OpenReads]: Ask<OpenReads[K]> | undefined } as object;
}

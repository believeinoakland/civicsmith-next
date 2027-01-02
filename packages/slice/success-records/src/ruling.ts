// What a case states of one rule of a determination, and what that needs of the case (rule: a rule in a case). Nothing
// here words an outcome or chooses one: it takes Civicsmith's statement, puts the case's own words into what it was worked
// out from, and gives that to `stateRule`. `settles` and `read` both go by this alone, so that what was settled is what is
// stated. It asks `mayGo` of every document, also after one was refused.
import type { Extent, PortionPath } from "@civicsmith/found-passages";
import { LIST_MAX, type ListPart, type OutcomeKind, type Told, workOut } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { onceInCall } from "@civicsmith/kernel-ops";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CarriedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDetermination } from "@civicsmith/slice-case-document";
import {
  type RuleNamed,
  type RuleStated,
  stateRule,
  thingCalled,
  type WhyNoneStated,
  type WhyUntold,
} from "@civicsmith/slice-case-facts";
import type { PieceNamed } from "@civicsmith/slice-content";
import { type DeterminationHeld, type NormShown, type Statement, statementOf } from "@civicsmith/slice-determinations";
import { stoodFor } from "@civicsmith/slice-norm-answers";
import type { BindingBasis } from "@civicsmith/substrate-norm-binding";
import { type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { wordsAt } from "./act-told.ts";
import { onceGoing, pieceHeld } from "./once.ts";
import { bindsBecause, inForceBecause, isAnotherDays, UNTOLD_HERE } from "./said.ts";
import type { State } from "./state.ts";
import { documentsNamed, Walk } from "./walked.ts";

type D = Id<string>;
/** A document that a rule brings, with the pieces of it whose rows the rule reads. */
export type Brought = { readonly document: D; readonly rows: readonly PieceNamed[] };
export type Ruled = {
  readonly of: RuleOf;
  readonly norm: NormShown;
  /** What the case states of it now; no outcome too while it `waits` for a copy or a text that is still to come. */
  readonly rule: RuleStated;
  readonly waits: boolean;
  /** The statement that the case gives, or will once it waits no more; `null` for none. */
  readonly statement: Statement | null;
  readonly reads: OutcomeKind | null;
  /** What it brings into the case, none without a statement. */
  readonly brings: readonly Brought[];
  /** Those by which it can't be stated as they travel. */
  readonly holdBack: readonly D[];
  /** Those of them that an office is said to have handed over, and whose source the case doesn't name. */
  readonly unnamed: readonly D[];
  /** Every document asked about. */
  readonly asked: ReadonlySet<D>;
  /** Those of them that hold the rule's own words. */
  readonly wordsIn: readonly D[];
  /** What lacks for an outcome, by all that counts in the project. */
  readonly lacks: Lacks;
  /** Whether the reason that the case gives for no outcome could point to a source, and its owners are warned of it. */
  readonly isWarned: boolean;
};
/** The act and the office, as the case tells them. */
type ActInCase = Pick<CaseDetermination["act"], "what" | "office" | "named">;

/** The part of a norm that its outcome speaks of, as it reads now: `null` for all of it, and where none is stated. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partOf = ({ shows }: Pick<NormShown, "shows">): ListPart | null => ("none" in shows ? null : shows.part);

// ---- how the rule stood ----

/** How a rule stood by all that counts in the project. */
export const stoodAll = (state: State, pair: Parameters<typeof stoodFor>[1]): Stood | null =>
  onceInCall(state.given.ops, state.within, `stood ${JSON.stringify(pair)}`, () =>
    stoodFor(state.given.answers, pair, null, state.within),
  );
/** Which documents may go where nothing asks. */
const every = (): boolean => true;
type Stood = NonNullable<ReturnType<typeof stoodFor>>;
/** What lacks for an outcome, by all that counts in the project (`stoodFor` of `slice/norm-answers`). */
export type Lacks = Stood["lacks"];
const NOTHING: Lacks = Object.freeze({ unread: [], held: [], reasonsGone: [] });
type Standing = Pick<RuleNamed, "inForce" | "binding"> & {
  readonly overriddenBy: readonly string[];
  readonly partOf: readonly D[];
};
const isBenchmark = (told: Told | undefined): boolean =>
  told?.reads === "not_known" && told.why === "benchmark_declared";

function inForceSaid(told: Told, by: Stood["by"]): RuleNamed["inForce"] {
  if (told.reads === "not_known") return { answer: "undetermined", because: UNTOLD_HERE };
  const said = new Set(by.flatMap(({ inForce }) => (inForce === null ? [] : [inForceBecause(inForce)])));
  return { answer: told.reads === "yes" ? "in_force" : "not_in_force", because: [...said].join("; ") || UNTOLD_HERE };
}
function bindingSaid(told: Told, isDeclared: boolean, by: Stood["by"], body: string): RuleNamed["binding"] {
  const read = by.flatMap(({ binds }) => (binds === null ? [] : [binds]));
  const isElse = read.some(({ restsOn }) => (restsOn as readonly BindingBasis[]).some(isAnotherDays));
  if (told.reads === "yes") return { answer: "binds", body, because: bindsBecause(read, "binds") };
  return told.reads === "no" || (isBenchmark(told) && isDeclared && !isElse)
    ? { answer: "benchmark", body, because: bindsBecause(read, "benchmark") }
    : { answer: "undetermined", body, because: UNTOLD_HERE };
}
/** How the rule stood on the day of the act: what counts in the project says, where what may go leads to the same, in
 *  the grounds of that alone; and beside an outcome what its statement says. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function standing(
  state: State,
  { project, act: { event, office } }: DeterminationHeld,
  { norm, portion }: RuleOf,
  goes: (document: D) => boolean,
  body: string,
): { readonly lacks: Lacks; readonly as: (stated: Statement | null) => Standing } {
  const pair = { project, event: event ?? "", office, norm, portion };
  const all = stoodAll(state, pair);
  const may = onceGoing(state, `stood going ${JSON.stringify(pair)}`, goes, (these) =>
    stoodFor(state.given.answers, pair, these, state.within),
  );
  // A copy of the case rests on what says of which bodies the office is part too, whatever list the rule has or lacks.
  for (const document of [...(all?.rests ?? []), ...(all?.partOf ?? [])]) goes(document);
  const same = (one: "inForce" | "binds"): Told =>
    all && may && all[one].reads === may[one].reads ? may[one] : { reads: "not_known", why: "rule_untold" };
  const by = may?.by ?? [];
  const isDeclared = isBenchmark(all?.binds) && isBenchmark(may?.binds);
  const over = may?.overriddenBy ?? [];
  const isOver = JSON.stringify([...(all?.overriddenBy ?? [])].sort()) === JSON.stringify([...over].sort());
  return {
    lacks: all?.lacks ?? NOTHING,
    as: (stated) => ({
      inForce: inForceSaid(stated?.from.stands.inForce ?? same("inForce"), by),
      binding: bindingSaid(stated?.from.stands.binds ?? same("binds"), isDeclared, by, body),
      overriddenBy: isOver ? over : [],
      partOf: all?.partOf ?? [],
    }),
  };
}

// ---- what it brings ----

/** The passages that hold a rule's words, or its portion's. */
function passagesOf({ given: { norms, whole } }: State, norm: NormId, portion: PortionPath | null) {
  const held = normOf(norms, whole(), norm);
  if (!held.ok) return [];
  if (portion === null) return held.value.passages.map(({ passage }) => passage);
  const at = portionOf(norms, whole(), norm, portion);
  return at.ok ? [at.value.passage] : [];
}
const wordsOf = (state: State, norm: NormId, portion: PortionPath | null): readonly D[] =>
  passagesOf(state, norm, portion).map(({ document }) => document);
/** Whether a rule's words are more than a case gives of any. */
const isTooLong = (state: State, norm: NormId, portion: PortionPath | null): boolean =>
  passagesOf(state, norm, portion)
    .map((one) => wordsAt(state, one as { document: D; extent: Extent })?.words ?? "")
    .join("\n").length > LIST_MAX.text;
/** The sheet of a register's file, and of any other delimited one. */
const DELIMITED = "csv";
/** What the statement of an outcome brings into a case: each document that it names, and those of the rule's own words. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function broughtBy(state: State, norm: NormShown, statement: Statement): readonly Brought[] {
  const documents = new Set([...documentsNamed(statement), ...wordsOf(state, norm.norm, norm.portion)]);
  const pieces = norm.answers
    .flatMap(({ laid }) => laid)
    .flatMap((one) => (one.is === "stands" ? one.pieces : []))
    .filter(({ document }) => documents.has(document));
  const each = [...new Map(pieces.map((one) => [JSON.stringify([one.document, one.address]), one])).values()];
  const rows = each.filter((piece) => {
    const held = pieceHeld(state, piece);
    return held !== null && "sheet" in held.place && held.place.sheet === DELIMITED;
  });
  return [...documents].sort().map((document) => ({ document, rows: rows.filter((one) => one.document === document) }));
}

// ---- a rule ----

/** The codes of a rule that has no list for it, which tell nothing of any paper: given whether or not its words are. */
const WITHOUT_LIST = { no_list: true, other_wording: true, other_citation: true } as const;
const hasNoList = (none: string): none is keyof typeof WITHOUT_LIST => Object.hasOwn(WITHOUT_LIST, none);
const UNTOLD: Readonly<Record<WhyUntold, true>> = { words_unread: true, unread: true, removed: true, held_back: true };
/** Whether a code is one of the four kinds of reason beside which no row stands. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
export const isUntold = (none: WhyNoneStated): none is WhyUntold => Object.hasOwn(UNTOLD, none);
/** The kind of reason that a case gives for stating no outcome of a rule that has a list, or whose words nobody can read:
 *  the first that holds, by all that counts in the determination's own project, and so the same for every owner. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function whyUntold({ shows, answers }: NormShown, { unread, held, reasonsGone }: Lacks, isWaiting: boolean): WhyUntold {
  if ("none" in shows && shows.none === "words_unread") return "words_unread";
  if (unread.length > 0 || isWaiting) return "unread";
  // What a sum is, in a member's words that were expunged, is said by nobody any more.
  const isSumGone = answers.some(({ sums }) => sums.some(({ said }) => said?.gone === "expunged"));
  return held.some(({ gone }) => gone) || reasonsGone.length > 0 || isSumGone ? "removed" : "held_back";
}

/** Civicsmith's statement of a norm of a determination, by the whole record's read; `null` for none. When it was made
 *  (`at`) is of no use here: no case tells it, and one kept for the call has that of its first making. */
function statementFor(
  state: State,
  determination: Id<string>,
  { norm, portion }: Pick<NormShown, "norm" | "portion">,
  goes: ((document: D) => boolean) | null,
  undated?: "undated",
): Statement | null {
  const { determinations, whole } = state.given;
  const key = `statement ${JSON.stringify([determination, norm, portion, goes !== null, undated ?? null])}`;
  return onceGoing(state, key, goes ?? every, (these) => {
    const stated = statementOf(
      determinations,
      whole(),
      determination,
      { norm, portion },
      goes && these,
      undated,
      state.within ?? undefined,
    );
    return stated.ok ? stated.value : null;
  });
}
/** The same of a determination as a case has it: none of an act whose event it doesn't have, whoever may see that still. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const statedIn = (
  state: State,
  { determination, act }: DeterminationHeld,
  norm: Pick<NormShown, "norm" | "portion">,
  goes: ((document: D) => boolean) | null,
  undated?: "undated",
): Statement | null => (act.event === null ? null : statementFor(state, determination, norm, goes, undated));
/** A norm of a determination with what is stated of it by what may go: asked of each before the act is told, which is
 *  called by the days that its outcomes go by. `goes` notes in `asked` each document that it is asked about. */
type Asking = {
  readonly of: RuleOf;
  readonly norm: NormShown;
  readonly asked: ReadonlySet<D>;
  readonly goes: (document: D) => boolean;
  readonly statement: Statement | null;
};
export function asking(state: State, held: DeterminationHeld, norm: NormShown, can: CarriedInCase): Asking {
  const of: RuleOf = { determination: held.determination, norm: norm.norm, portion: norm.portion };
  const asked = new Set<D>(wordsOf(state, norm.norm, norm.portion));
  const goes = (document: D): boolean => {
    asked.add(document);
    return can.mayGo(document, of);
  };
  // Of an act that its papers date by a month or a year alone the case says what they show: nothing that turns on the day
  // is known, and it isn't said that something can't be published.
  return { of, norm, asked, goes, statement: statedIn(state, held, norm, goes, "undated") };
}
/** What is stated by a working: the outcome, with what is missing of it, why the rule asked nothing, the judgments that it
 *  turns on, and how the act compares; by which steps is no part of it. */
const comesTo = ({ states }: { readonly states: object }): string =>
  canonicalJson({ ...states, restsOn: null, bothWays: null } as JsonValue);
type HandedTo = Pick<NormShown["answers"][number]["laid"][number], "is" | "handed" | "documents">;
/** The papers that members say an office handed to the team, and whose source the case doesn't name, by which nothing may be
 *  stated: by whom and on what day one was given would tell of whoever gave it. Of a statement, those that it goes by so;
 *  where there is none, those that it lacks for that, and not one of which their word counts for nothing by its day. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function handedUnnamed(
  { answers }: { readonly answers: readonly { readonly laid: readonly HandedTo[] }[] },
  statement: Statement | null,
  can: Pick<CarriedInCase, "listed">,
): readonly D[] {
  const stands = answers
    .flatMap(({ laid }) => laid)
    .filter(({ is, handed }) => is === "stands" && handed?.agreed != null && handed.cannotBe === null);
  // Whoever may not see what the paper was made from is told nothing of it there, and learns it of the case alone.
  const lacking = stands.flatMap(({ documents, handed }) =>
    documents.flatMap(({ document }) =>
      document !== null && (handed?.closed === "source_unnamed" || can.listed(document)?.isUnnamed === true)
        ? [document]
        : [],
    ),
  );
  const used = (statement?.from.answers ?? [])
    .flatMap(({ keeper }) => keeper)
    .flatMap(({ of }) =>
      typeof of.had !== "string" && can.listed(of.document)?.isUnnamed === true ? [of.document] : [],
    );
  return [...new Set(statement === null ? lacking : used)].sort();
}
/** One rule of a determination, by its place there, as this case can state it; `null` for one that is held no more, which
 *  nobody can name. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export function ruled(
  state: State,
  held: DeterminationHeld,
  { of, norm, asked, goes, statement }: Asking,
  can: CarriedInCase,
  act: ActInCase,
  listed: (document: D) => string | null = (document) => can.listed(document)?.sha256 ?? null,
): Ruled | null {
  const { norms, whole } = state.given;
  const read = normOf(norms, whole(), norm.norm);
  if (!read.ok) return null;
  const words = can.ruleWords(norm.norm, norm.portion);
  const given = words === null || words === "waits" ? null : words;
  const { lacks, as: stood } = standing(state, held, of, goes, act.office);
  const { citation } = read.value;
  const named = (stated: Statement | null): RuleNamed => {
    const { inForce, binding } = stood(stated);
    return {
      ...{ norm: norm.norm, title: citation, citedAs: citation, portion: norm.portion },
      ...{ words: given?.words ?? null, heldIn: given?.heldIn ?? [], inForce, binding },
    };
  };
  const wordsIn = wordsOf(state, norm.norm, norm.portion);
  const plain = {
    of,
    norm,
    asked,
    wordsIn,
    lacks,
    isWarned: false,
    waits: false,
    statement: null,
    reads: null,
  } as const;
  const nothing = { ...plain, brings: [], holdBack: [], unnamed: [] };
  const unstated = (more: Partial<Ruled> = {}): Ruled => {
    const none = whyUntold(norm, lacks, more.waits === true);
    // Nobody can read its words by what counts here, so there are none to give.
    const its = none === "words_unread" ? { words: null, heldIn: [] } : {};
    return { ...nothing, rule: { ...named(null), ...its, none }, isWarned: more.waits !== true, ...more };
  };

  const isWaiting = words === "waits";
  const none = "none" in norm.shows ? norm.shows.none : null;
  if (none !== null && hasNoList(none)) {
    if (isWaiting) return { ...nothing, rule: { ...named(null), none }, waits: true };
    // Words that are only too long point to nobody, as far as their documents may go.
    const isWarned =
      words === null &&
      (wordsOf(state, norm.norm, norm.portion).filter((one) => !goes(one)).length > 0 ||
        !isTooLong(state, norm.norm, norm.portion));
    return { ...nothing, rule: { ...named(null), none }, isWarned };
  }
  if (words === null) return unstated();
  if (none !== null) {
    if (isWaiting) return unstated({ waits: true });
    const { overriddenBy, partOf } = stood(null);
    if (none === "other_body" && partOf.filter((one) => !goes(one)).length === 0)
      return { ...nothing, rule: { ...named(null), none } };
    if (none === "overridden" && overriddenBy.length > 0)
      return { ...nothing, rule: { ...named(null), none, overriddenBy } };
    return unstated();
  }
  const unnamed = handedUnnamed(norm, statement, can);
  if (statement === null) return unstated({ holdBack: unnamed, unnamed });

  const walk = new Walk(can, statement.from.by.place);
  const from = walk.asked(statement.from);
  const actShownBy = statement.actShownBy.map(walk.dated);
  const dated = statement.datedBy.map(({ document, read: one }) => ({ document, read: walk.dated(one) }));
  if (unnamed.length > 0) return unstated({ holdBack: [...new Set([...walk.lost, ...unnamed])].sort(), unnamed });
  if (walk.lost.size > 0) return unstated({ holdBack: [...walk.lost].sort() });
  const comes = statement.worked.states.is;
  const does = { statement, reads: comes, brings: broughtBy(state, norm, statement) };
  if (walk.waits || isWaiting) return unstated({ ...does, waits: true });
  const holdBack = [...walk.covered].sort();
  // What a cover hides may lead to another outcome, to the same for something else that is missing, or to none: then none
  // is stated by those papers.
  const again = workOut(from);
  if (!again.ok || comesTo(again.worked) !== comesTo(statement.worked)) return unstated({ holdBack });
  const rule = stateRule(
    named(statement),
    {
      ...{ asked: from, comes, list: statement.by.sha256, place: statement.place, actShownBy, dated },
      leftOut: statement.leftOut.map(({ question, document, why, checked, says }) => ({
        ...{ question, document, why, checked, says: says.words ?? "" },
      })),
    },
    // By the numbers that the case gives of it, each from a paper that may go with the case.
    // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
    { what: act.what, office: thingCalled({ name: act.office, numbers: act.named.office.numbers }) },
    (document) => listed(document as D) as Sha256Hex | null,
  );
  return rule === null ? unstated({ holdBack }) : { ...nothing, rule, ...does };
}

// What a case states of one rule of a determination, and what that needs of the case (rule: a rule in a case). Nothing
// here words an outcome or chooses one: it takes Civicsmith's statement, puts the case's own words into what it was worked
// out from, and gives that to `stateRule`. `settles` and `read` both go by this alone, so that what was settled is what is
// stated. It asks `mayGo` of every document, also after one was refused.
import type { PortionPath } from "@civicsmith/found-passages";
import { type OutcomeKind, type Told, workOut } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CarriedInCase } from "@civicsmith/slice-case-checks";
import { type RuleNamed, type RuleStated, stateRule } from "@civicsmith/slice-case-facts";
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import { type DeterminationHeld, type NormShown, type Statement, statementOf } from "@civicsmith/slice-determinations";
import { stoodFor } from "@civicsmith/slice-norm-answers";
import type { BindingBasis } from "@civicsmith/substrate-norm-binding";
import { type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { bindsBecause, inForceBecause, isAnotherDays, UNTOLD_HERE } from "./said.ts";
import type { State } from "./state.ts";
import { documentsNamed, Walk } from "./walked.ts";

type D = Id<string>;
/** A document that a rule brings, with the pieces of it whose rows the rule reads. */
export type Brought = { readonly document: D; readonly rows: readonly PieceNamed[] };
export type Ruled = {
  readonly of: RuleOf;
  readonly norm: NormShown;
  /** What the case states of it now; `not_stated` too while it `waits` for a copy or a text that is still to come. */
  readonly rule: RuleStated;
  readonly waits: boolean;
  /** The statement that the case gives, or will once it waits no more; `null` for none. */
  readonly statement: Statement | null;
  readonly reads: OutcomeKind | null;
  /** What it brings into the case, none without a statement. */
  readonly brings: readonly Brought[];
  /** Those by which it can't be stated as they travel. */
  readonly holdBack: readonly D[];
  /** Every document asked about. */
  readonly asked: ReadonlySet<D>;
  /** The questions of which a reason for leaving something out has no words any more. */
  readonly reasonsGone: readonly string[];
};
/** The act and the office, as `stateRule` is given them. */
export type ActInWords = { readonly what: string; readonly office: string };

// ---- how the rule stood ----

type Stood = NonNullable<ReturnType<typeof stoodFor>>;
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
  if (told.reads === "yes") return { answer: "binds", body, because: bindsBecause(read) };
  return told.reads === "no" || (isBenchmark(told) && isDeclared && !isElse)
    ? { answer: "benchmark", body, because: bindsBecause(read) }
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
): (stated: Statement | null) => Standing {
  const pair = { project, event: event ?? "", office, norm, portion };
  const [all, may] = [null, goes].map((which) => stoodFor(state.given.answers, pair, which, null));
  for (const document of all?.rests ?? []) goes(document);
  const same = (one: "inForce" | "binds"): Told =>
    all && may && all[one].reads === may[one].reads ? may[one] : { reads: "not_known", why: "rule_untold" };
  const by = may?.by ?? [];
  const isDeclared = isBenchmark(all?.binds) && isBenchmark(may?.binds);
  const over = may?.overriddenBy ?? [];
  const isOver = JSON.stringify([...(all?.overriddenBy ?? [])].sort()) === JSON.stringify([...over].sort());
  return (stated) => ({
    inForce: inForceSaid(stated?.from.stands.inForce ?? same("inForce"), by),
    binding: bindingSaid(stated?.from.stands.binds ?? same("binds"), isDeclared, by, body),
    overriddenBy: isOver ? over : [],
    partOf: all?.partOf ?? [],
  });
}

// ---- what it brings ----

/** The documents that hold a rule's words, or its portion's. */
function wordsOf({ given: { norms, whole } }: State, norm: NormId, portion: PortionPath | null): readonly D[] {
  const held = normOf(norms, whole(), norm);
  if (!held.ok) return [];
  if (portion === null) return held.value.passages.map(({ passage }) => passage.document);
  const at = portionOf(norms, whole(), norm, portion);
  return at.ok ? [at.value.passage.document] : [];
}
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
    const [held] = contentNamed(state.given.contents, state.given.whole(), [piece]);
    return held != null && "sheet" in held.place && held.place.sheet === DELIMITED;
  });
  return [...documents].sort().map((document) => ({ document, rows: rows.filter((one) => one.document === document) }));
}

// ---- a rule ----

/** The codes of a rule without an outcome that a case tells, its words standing beside what was done. */
const PUBLIC: ReadonlySet<string> = new Set(["no_list", "other_wording", "other_citation"]);
type Public = "no_list" | "other_wording" | "other_citation";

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
  const { determinations, whole } = state.given;
  const of: RuleOf = { determination: held.determination, norm: norm.norm, portion: norm.portion };
  const asked = new Set<D>(wordsOf(state, norm.norm, norm.portion));
  const goes = (document: D): boolean => {
    asked.add(document);
    return can.mayGo(document, of);
  };
  const stated = statementOf(determinations, whole(), held.determination, norm, goes);
  return { of, norm, asked, goes, statement: stated.ok ? stated.value : null };
}
/** What is stated by a working: the outcome, with what is missing of it, why the rule asked nothing, the judgments that it
 *  turns on, and how the act compares; by which steps is no part of it. */
const comesTo = ({ states }: { readonly states: object }): string =>
  canonicalJson({ ...states, restsOn: null, bothWays: null } as JsonValue);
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
  act: ActInWords,
): Ruled | null {
  const { norms, whole } = state.given;
  const read = normOf(norms, whole(), norm.norm);
  if (!read.ok) return null;
  const words = can.ruleWords(norm.norm, norm.portion);
  const given = words === null || words === "waits" ? null : words;
  const stood = standing(state, held, of, goes, act.office);
  const { citation } = read.value;
  const named = (stated: Statement | null): RuleNamed => {
    const { inForce, binding } = stood(stated);
    return {
      ...{ norm: norm.norm, title: citation, citedAs: citation, portion: norm.portion },
      ...{ words: given?.words ?? null, heldIn: given?.heldIn ?? [], inForce, binding },
    };
  };
  const plain = {
    of,
    norm,
    asked,
    reasonsGone: [],
    waits: false,
    statement: null,
    reads: null,
    brings: [],
    holdBack: [],
  };
  const unstated = (more: Partial<Ruled> = {}): Ruled => ({
    ...plain,
    rule: { ...named(null), none: "not_stated" },
    ...more,
  });

  if (words === null) return unstated();
  const isWaiting = words === "waits";
  const none = "none" in norm.shows ? norm.shows.none : null;
  if (none !== null) {
    if (isWaiting) return unstated({ waits: true });
    const { overriddenBy, partOf } = stood(null);
    if (PUBLIC.has(none)) return { ...plain, rule: { ...named(null), none: none as Public } };
    if (none === "other_body" && partOf.filter((one) => !goes(one)).length === 0)
      return { ...plain, rule: { ...named(null), none } };
    if (none === "overridden" && overriddenBy.length > 0)
      return { ...plain, rule: { ...named(null), none, overriddenBy } };
    return unstated();
  }
  if (statement === null) return unstated();
  const reasonsGone = statement.leftOut.flatMap(({ question, says }) => (says.words === null ? [question] : []));
  if (reasonsGone.length > 0) return unstated({ reasonsGone: [...new Set(reasonsGone)] });

  const walk = new Walk(can, statement.from.by.place);
  const from = walk.asked(statement.from);
  const actShownBy = statement.actShownBy.map(walk.dated);
  const dated = statement.datedBy.map(({ document, read: one }) => ({ document, read: walk.dated(one) }));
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
    act,
    (document) => can.listed(document as D)?.sha256 ?? null,
  );
  return "none" in rule ? unstated({ holdBack }) : { ...plain, rule, ...does };
}

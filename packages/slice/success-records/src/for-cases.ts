// What a case is given of the acts that the team set beside rules, and of what came of them (`DeterminationsForCases`).
// What the case says is worked out by the whole record's read and by what may go (`Determining`), so that it is the same
// whoever prepares it; and then it is asked whether this call may be given it. What has to be waited for is gathered
// first, the case is then answered at once from what the record holds, and where that needs something not gathered it is
// gathered and answered anew.
import { coversPart, type ListPart } from "@civicsmith/found-rule-questions";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { consequenceOf, cureOf, outcomeStands } from "@civicsmith/slice-breach-effects";
import type { ActFits, OutcomeOut, RuleOf } from "@civicsmith/slice-case-check-forms";
import type { DeterminationsForCases, RulesAsked, RulesHad, StatedInCase } from "@civicsmith/slice-case-checks";
import type { CaseOutcome, JudgedRef, MachineDraft, ShownBy } from "@civicsmith/slice-case-document";
import type { RuleEvidence } from "@civicsmith/slice-case-evidence";
import type { DeterminationHeld, Evidence } from "@civicsmith/slice-determinations";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { eventListed } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type ActApart, actedOn, actShownBy } from "./act-told.ts";
import { actKey, Editions, statedKey } from "./earlier.ts";
import { readsProject, Showing, thingOf } from "./eyes.ts";
import { countsIn, isKeptFrom } from "./held.ts";
import { leftOutIn } from "./left-out.ts";
import { movedSince } from "./moved.ts";
import { heldFor, heldSeen } from "./once.ts";
import {
  type Carried,
  carriedHeld,
  cureLaid,
  evidenceOf,
  isShownNoMore,
  outcomeRefused,
  outcomeSeen,
  outcomeShownBy,
  publishedIn,
  waitingFor,
} from "./outcomes.ts";
import { outcomesOver } from "./over.ts";
import { type Gathered, ownActsOf } from "./own-acts.ts";
import { removedBeneath, removedUnder } from "./removed.ts";
import { type Among, determinationRests, outcomeRests } from "./rests.ts";
import { type Brought, broughtBy, partOf, type Ruled, statedIn } from "./ruling.ts";
import { showedBy } from "./showed.ts";
import { State } from "./state.ts";
import {
  type DeterminationStated,
  type Determined,
  Determining,
  determinationStated,
  type IsStated,
  isHadKept,
  isMade,
  isPartKept,
  onFindings,
  readsIn,
  restsHere,
  ruleKey,
  type Work,
  workKey,
  workOf,
} from "./stating.ts";
import { dayOf, successHeld } from "./successes.ts";
import { outFor, type Undoing, type UndoingCan, uncarriedOut, undoingHeld, undoingIn, undoingRead } from "./undone.ts";
import { maySeeBehind, whyUnstated } from "./unstated.ts";
import { must } from "./values.ts";
import { whyOver } from "./why-out.ts";
import {
  eventOfAct,
  isActLost,
  isActUnknown,
  mayTellCure,
  mayTellWithdrawn,
  outcomeGone,
  outcomeLost,
  ruleGone,
} from "./withdrawn.ts";
import { writtenIn } from "./words.ts";

type Read = NonNullable<Awaited<ReturnType<DeterminationsForCases["read"]>>>;
type OfCase = RulesAsked;
type Drafted = { readonly edited: boolean } | null | undefined;

/** What was waited for: what shows each success, by its id, and each of another team's findings. */
type Waited = { readonly shown: Map<string, Gathered>; readonly works: Map<string, Work> };

// ---- which determinations and outcomes are the case's, whoever asks ----

/** One norm of a determination, as an outcome names it. */
type NormOf = { readonly determination: Id<string>; readonly norm: string | null; readonly portion: string | null };
const normKeyOf = ({ determination, norm, portion }: NormOf): string => JSON.stringify([determination, norm, portion]);
/** What an outcome is of: the breach, and what cured it by following the rule, or whether the act itself was undone; or
 *  `null` where that can't be told. By the whole record's read, or as a call is told it. */
function subjectOf({ given: { effects, whole } }: State, { kind, id }: Carried["of"], ctx: CallContext = whole()) {
  if (kind === "success") return { breach: null, curedBy: null, isUndone: false };
  if (kind === "addressed") {
    const part = consequenceOf(effects, ctx, id);
    return part.ok ? { breach: part.value as NormOf, curedBy: null, isUndone: false } : null;
  }
  const cure = cureOf(effects, ctx, id);
  if (!cure.ok) return null;
  const { breach, by, norm, portion } = cure.value;
  return {
    breach: { determination: breach, norm, portion } as NormOf,
    curedBy: "undone" in by ? null : ({ determination: by.followed, norm, portion } as NormOf),
    isUndone: "undone" in by,
  };
}
/** Whether a member ended the link by which a cure goes. */
function isEnded({ given: { effects, whole } }: State, cure: string): boolean {
  const read = cureOf(effects, whole(), cure);
  return read.ok && read.value.ended !== null;
}
/** What becomes of an outcome carried to a case, whoever asks: its words are gone, it is refused, or an event that it goes
 *  by was withdrawn, so that it is over; an act of it is lost to the case (`outcomeLost`);
 *  nothing held shows it any more; it waits for a held finding; it can't be told; or it goes. `shown` has what shows each
 *  success. */
function carriedAs(state: State, project: Id<string>, one: Carried, shown: Waited["shown"]) {
  const { id, kind } = one.of;
  if (writtenIn(state, one.carried)("says")?.gone === "expunged") return "over";
  if (kind !== "success" && outcomeStands(state.given.effects, id as Id<"HARM">)?.stands === null) return "waits";
  if (outcomeGone(state, project, one.of) !== null) return "over";
  // Of an act of which the case has nothing any more, how the outcome stands by a paper that not all of the project see counts
  // for nothing.
  if (outcomeLost(state, project, one.of) !== null) return kind === "cure" && isEnded(state, id) ? "over" : "lost";
  if (isShownNoMore(state, one.of)) return "shown_no_more";
  const refused = outcomeRefused(state, state.given.whole(), project, one.of, shown);
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (refused?.code === "own_acts_unreadable") return "unread";
  return refused === null ? "goes" : "over";
}
/** The harms and cures carried to a case that go, each with what it is of. A success names no determination. */
const namingOf = (state: State, project: Id<string>, of: string | null) =>
  (of === null ? [] : waitingFor(state, project, of)).flatMap((one) => {
    if (one.of.kind === "success" || carriedAs(state, project, one, new Map()) !== "goes") return [];
    const named = subjectOf(state, one.of);
    return named === null || named.breach === null ? [] : [{ ...named, one, breach: named.breach }];
  });
type Naming = ReturnType<typeof namingOf>[number];
/** The rules that are the case's, of those that its owners put into it: of a determination on its findings that stands,
 *  or that an outcome carried to it names; `unread` where that can't be told. An outcome brings none in by itself. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
function chosenIn(state: State, project: Id<string>, of: OfCase, isStated: IsStated) {
  const named = new Set(
    namingOf(state, project, of.case).flatMap(({ breach, curedBy }) =>
      [breach, curedBy].flatMap((one) => (one === null ? [] : [normKeyOf(one)])),
    ),
  );
  const on = [...onFindings(state, project, of, isStated)].filter(({ determination }) =>
    of.rules.some((one) => one.determination === determination),
  );
  if (on.some(({ is }) => is === "unread")) return "unread";
  const live = new Set<string>(on.flatMap(({ determination, is }) => (is === "live" ? [determination] : [])));
  return {
    /** Each chosen determination on the case's findings. */
    on,
    rules: of.rules.filter(
      (one) => (live.has(one.determination) || named.has(ruleKey(one))) && ruleGone(state, project, one) === null,
    ),
  };
}
/** Whether an outcome's breach reads so in the case, and the later act of a cure too, on the part that was broken or on
 *  all of the rule: why not, `null` where it does, and `unread` where a determination of it can't be told. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
function notOfBreach(determining: Determining, breach: NormOf, curedBy: NormOf | null): OutcomeOut | "unread" | null {
  const all = [
    { of: breach, reads: "not_followed", out: "rule_not_chosen", unstated: "breach_unstated" },
    ...(curedBy === null
      ? []
      : [{ of: curedBy, reads: "followed", out: "later_not_chosen", unstated: "later_unstated" } as const]),
  ] as const;
  const parts: (ListPart | null)[] = [];
  const each = all.map(({ of, reads, out, unstated }) => {
    const made = determining.of(of.determination);
    if (made === "unread") return made;
    const one = isMade(made) ? readsIn(made, of) : null;
    if (one === null) return outFor(determining.hasRule(of) ? "breach_not_stated" : out);
    if (one.reads !== reads) return outFor(unstated);
    parts.push(partOf(one.norm));
    return null;
  });
  const [broken = null, later = null] = parts;
  if (each.includes("unread")) return "unread";
  const first = each.find((one) => one !== null) ?? null;
  return first ?? (curedBy === null || coversPart(later, broken) ? null : outFor("later_in_part"));
}

type Going = Extract<ReturnType<typeof undoingIn>, { readonly its: unknown }> | null;
/** What becomes of a harm or a cure in a case whose papers `can` tells of: it is of no breach that the case states as one,
 *  or the case can't show that the act was undone (`out`, with why); it can't be told; or it goes, with what shows the act undone, for
 *  which it may have to wait. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
function standsIn(
  state: State,
  determining: Determining,
  can: UndoingCan,
  { one, breach, curedBy, isUndone }: Naming,
): "unread" | { readonly out: OutcomeOut } | { readonly undoing: Going } {
  const not = notOfBreach(determining, breach, curedBy);
  if (not !== null) return not === "unread" ? not : { out: not };
  if (!isUndone) return { undoing: null };
  const made = determining.of(breach.determination);
  const statement = isMade(made) ? (readsIn(made, breach)?.statement ?? null) : null;
  const undoing = undoingIn(undoingRead(state, one.of.id), can, statement);
  return "its" in undoing ? { undoing } : { out: undoing };
}
/** Whether an outcome goes, by what becomes of it. */
const goesOn = (is: ReturnType<typeof standsIn>): boolean => typeof is === "object" && "undoing" in is;

/** What a case could carry were nothing held back from it. */
const ANY_GOES: Parameters<typeof standsIn>[2] = {
  mayGo: () => true,
  asCarried: (read) => read,
  listed: () => null,
};

// ---- what its rules bring ----

/** The findings of the case that a determination rests on. */
const findingsOf = ({ rests }: DeterminationHeld, of: OfCase): readonly QuestionId[] =>
  of.findings.filter((one) => rests.some((on) => on.from === "published" && on.finding === one));
/** What several rules bring, each document once. */
function together(all: readonly (Brought & { readonly findings: readonly QuestionId[] })[]): readonly RuleEvidence[] {
  const by = new Map<string, { findings: Set<QuestionId>; rows: Map<string, Brought["rows"][number]> }>();
  for (const { document, findings, rows } of all) {
    const one = by.get(document) ?? { findings: new Set(), rows: new Map() };
    by.set(document, one);
    for (const finding of findings) one.findings.add(finding);
    for (const row of rows) one.rows.set(row.address, row);
  }
  return [...by]
    .sort(([one], [other]) => (one < other ? -1 : 1))
    .map(([document, { findings, rows }]) => ({
      document: document as Id<string>,
      findings: [...findings].sort(),
      rows: [...rows.values()].sort((one, other) => (one.address < other.address ? -1 : 1)),
    }));
}

/** What an act undone brings: the document that shows it, for the findings that its breach is on. */
function undoingBrings(
  state: State,
  project: Id<string>,
  of: OfCase,
  { determination }: NormOf,
  { document }: Undoing,
) {
  const breach = heldFor(state, project, determination);
  return { document, rows: [], findings: breach === null ? [] : findingsOf(breach, of) };
}

/** Every document that an outcome of a chosen rule could be worked out from, and each that shows an act of one undone, by
 *  what is stated inside. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
const bringing =
  (given: State): DeterminationsForCases["couldBring"] =>
  (ctx, project, of, within) => {
    const state = given.during(within ?? ctx);
    if (readsProject(state, ctx, project) === null) return null;
    const chosen = chosenIn(state, project, of, () => true);
    if (chosen === "unread") return null;
    const all = chosen.rules.flatMap((rule) => {
      const read = heldFor(state, project, rule.determination);
      // A determination of a project that the call may not read is said nothing of.
      if (read === null || readsProject(state, ctx, read.project) === null) return [];
      const norm = read.norms.find((one) => one.norm === rule.norm && one.portion === rule.portion);
      if (norm === undefined) return [];
      const stated = statedIn(state, read, norm, null);
      const findings = findingsOf(read, of);
      return stated === null ? [] : broughtBy(state, norm, stated).map((one) => ({ ...one, findings }));
    });
    const rules = new Set(chosen.rules.map(ruleKey));
    // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
    const undoings = namingOf(state, project, of.case).flatMap(({ one, breach, isUndone }) => {
      const held = isUndone && rules.has(normKeyOf(breach)) ? undoingHeld(state, one.of.id) : null;
      return held === null ? [] : [undoingBrings(state, project, of, breach, held)];
    });
    return together([...all, ...undoings].filter(({ document }) => !isKeptFrom(state, ctx, project, [document])));
  };

const settling =
  (given: State): DeterminationsForCases["settles"] =>
  (project, of, states, can, within) => {
    const state = within === undefined ? given : given.during(within);
    const isStated: IsStated = (question, digest) => states(question, digest) === "chosen";
    const chosen = chosenIn(state, project, of, isStated);
    if (chosen === "unread") return null;
    const determining = new Determining(state, project, can, chosen.rules);
    const live = chosen.on.flatMap(({ determination, is }) => (is === "live" ? [determination] : []));
    const asked = new Set<Id<string>>(live);
    type Goes = { readonly naming: Naming; readonly of: readonly Id<string>[]; readonly undoing: Undoing | null };
    let going: readonly Goes[] = [];
    for (const naming of namingOf(state, project, of.case)) {
      const is = standsIn(state, determining, can, naming);
      if (is === "unread") return null;
      const its = [naming.breach, naming.curedBy].flatMap((one) => (one === null ? [] : [one.determination]));
      for (const one of its) asked.add(one);
      if ("undoing" in is) going = [...going, { naming, of: its, undoing: is.undoing?.its ?? null }];
    }
    const made = (ids: Iterable<Id<string>>): readonly Determined[] | null => {
      const all = [...ids].map((id) => determining.of(id));
      return all.includes("unread") ? null : all.filter(isMade);
    };
    const bringing = (these: readonly Determined[]): readonly RuleEvidence[] =>
      together([
        ...these.flatMap(({ held, rules }) =>
          rules.flatMap((one) => one.brings.map((its) => ({ ...its, findings: findingsOf(held, of) }))),
        ),
        ...going.flatMap(({ naming, undoing }) =>
          undoing === null ? [] : [undoingBrings(state, project, of, naming.breach, undoing)],
        ),
      ]);
    // An outcome that nothing the case then carries shows isn't stated, so it brings nothing either, by which another may
    // be shown by nothing in turn.
    // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
    let brings: readonly Determined[] | null;
    let brought: readonly RuleEvidence[];
    for (;;) {
      brings = made(new Set([...live, ...going.flatMap((one) => one.of)]));
      if (brings === null) return null;
      brought = bringing(brings);
      const isBrought = new Set<string>(brought.map(({ document }) => document));
      const isShown = ({ naming: { one } }: Goes): boolean =>
        [...outcomeShownBy(state, one.of), ...cureLaid(state, one.of)].some(
          (by) => can.shows(by) || ("piece" in by && isBrought.has(by.piece.document)),
        );
      const left = going.filter(isShown);
      if (left.length === going.length) break;
      going = left;
    }
    const holds = made(asked);
    if (holds === null) return null;
    // What was left out and points the other way is asked about by the same `can`, holds nothing back and brings nothing.
    if (leftOutIn(state, project, of, isStated, can, brings) === "unread") return null;
    return {
      brings: brought,
      holdBack: holds.flatMap(({ rules }) =>
        rules.flatMap(({ of: rule, holdBack, unnamed }) =>
          holdBack.map((document) => ({
            ...rule,
            document,
            ...(unnamed.includes(document) && { isUnnamed: true as const }),
          })),
        ),
      ),
    };
  };

// ---- the case ----

/** The causes that the whole record's read of an act tells, whoever asks. */
const OF_THE_WHOLE: ReadonlySet<OutcomeOut["why"]> = new Set([
  ...(["act_day_untold", "not_later"] as const),
  ...(["breach_unstated", "later_unstated", "later_in_part"] as const),
]);

type Stated = {
  readonly held: DeterminationHeld;
  readonly rules: readonly Ruled[];
  readonly made: DeterminationStated["made"];
  readonly its: Determined;
};
/** One case answered at once. */
class Answering {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly of: OfCase;
  readonly stated: StatedInCase;
  readonly waited: Waited;
  /** What lacks still, each to be waited for. */
  readonly lacks: (() => Promise<unknown>)[] = [];
  /** Something couldn't be told, so that nothing is answered. */
  unread = false;
  unseen = false;
  readonly #determining: Determining;
  readonly #editions: Editions;
  readonly #stated: Stated[] = [];
  /** Each determination asked after, by its place in the case, or `null` where the case can't state it. */
  readonly #places = new Map<string, number | null>();
  readonly #outcomes: CaseOutcome[] = [];
  readonly #carried: string[] = [];
  readonly #ended: string[] = [];
  readonly #undetermined: Id<string>[] = [];
  readonly #waiting: Read["waiting"][number][] = [];
  readonly #drafts: { readonly part: "determinations" | "outcomes"; readonly edited: boolean }[] = [];
  readonly #otherwise: Read["otherwise"][number][] = [];
  readonly #unstated: Read["unstated"][number][] = [];
  readonly #unmentioned: Read["unmentioned"][number][] = [];
  readonly #unbroken: string[] = [];
  /** The outcomes that nothing the case carries shows, or a success that only the team's own acts do. */
  readonly #uncarried: string[] = [];
  /** Why each of these is left out, and where that is seen to. */
  readonly #whyOut: Read["whyOut"][number][] = [];
  readonly #acts: Read["acts"][number][] = [];
  readonly #causeless: Id<string>[] = [];
  readonly #shownNoMore: Read["shownNoMore"][number][] = [];
  /** Each determination of which the owner is told by another notice why it isn't in the case. */
  readonly #spoken = new Set<string>();
  /** Those of which something that the case would state is kept from the call. */
  readonly #keptInPart = new Set<string>();
  /** Each that the case would state, stated now or not for what is kept from the call or waited for. */
  readonly #toState = new Set<Id<string>>();
  readonly #isStated: IsStated;
  readonly #on: readonly { readonly determination: Id<string>; readonly is: string }[];
  #leftOut: Read["leftOut"] = null;
  readonly #against: Read["against"][number][] = [];

  constructor(state: State, ctx: CallContext, project: Id<string>, of: OfCase, stated: StatedInCase, waited: Waited) {
    this.state = state;
    this.ctx = ctx;
    this.project = project;
    this.of = of;
    this.stated = stated;
    this.waited = waited;
    this.#isStated = (question, sha256) => stated.finding(question, sha256) !== null;
    const chosen = chosenIn(state, project, of, this.#isStated);
    this.unread = chosen === "unread";
    this.#on = chosen === "unread" ? [] : chosen.on;
    this.#determining = new Determining(state, project, stated, chosen === "unread" ? [] : chosen.rules);
    this.#editions = new Editions(state, project, of.case);
  }

  #began(part: "determinations" | "outcomes", drafted: Drafted): void {
    if (drafted !== null && drafted !== undefined) this.#drafts.push({ part, edited: drafted.edited });
  }

  /** The place in the case of a determination that stands, stated there the first time it is asked for. */
  #placeOf(id: Id<string>): number | null {
    const known = this.#places.get(id);
    if (known !== undefined) return known;
    const place = this.#state(id);
    this.#places.set(id, place);
    return place;
  }
  #state(id: Id<string>): number | null {
    const { state, ctx, stated, waited } = this;
    const made = this.#determining.of(id);
    if (made === "unread") this.unread = true;
    if (made === "act_unshown") {
      // To who never knew that act, that nothing shows it any more would tell that something did.
      if (isActUnknown(state, ctx, id)) this.#waitsUnseen(id);
      else this.#unshown(id);
    }
    if (!isMade(made)) return null;
    this.#toState.add(id);
    const { held, rules } = made;
    if (isPartKept(state, ctx, held, rules)) {
      this.unseen = true;
      this.#keptInPart.add(id);
      return null;
    }
    const works = held.rests.flatMap((on) => (on.from === "accepted" ? [on.finding] : []));
    const lacking = works.filter((ref) => !waited.works.has(workKey(ref)));
    for (const ref of lacking)
      this.lacks.push(async () => waited.works.set(workKey(ref), await workOf(state, ctx, stated, ref)));
    if (lacking.length > 0) return null;
    const its = determinationStated(state, stated, made, waited.works);
    if (its === "unread") {
      this.unread = true;
      return null;
    }
    if (its.cause === "stated") this.#began("determinations", held.cause?.says.drafted);
    if (its.cause === "gone") this.#shownNoMore.push({ determination: id, what: "cause" });
    if (its.cause === "not_shown") this.#causeless.push(id);
    const { event, from, numbered, zone } = made.apart;
    this.#acts.push({ determination: id, event, from, numbered, zone, fits: this.#fitsAnother(id, made.apart) });
    const own = heldSeen(state, ctx, id);
    for (const one of rules) this.#tells(held, own, one);
    return (
      this.#stated.push({
        ...{ held, rules, its: made },
        made: { ...its.made, rules: this.#withBefore(held, rules, its.made) },
      }) - 1
    );
  }
  /** What of an act would fit another too; one that is out of the call's sight is told as that there may be more. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  #fitsAnother(determination: Id<string>, { lacks, alike, mayBeMore }: ActApart): ActFits | null {
    if (alike.length === 0 && !mayBeMore) return null;
    const seen = alike.filter((event) => eventListed(this.state.given.time, this.ctx, event) !== null);
    return { determination, lacks, alike: seen, mayBeMore: mayBeMore || seen.length < alike.length };
  }
  /** Something that the case would state, or did, of a determination is out of the call's sight. */
  #waitsUnseen(id: Id<string>): void {
    this.unseen = true;
    this.#keptInPart.add(id);
  }
  /** Says that nothing held shows the act of a determination any more, if the call may see that there is one. */
  // canon:tnxf4b — The removal of cited material is never silent
  #unshown(id: Id<string>): void {
    this.#spoken.add(id);
    if (heldSeen(this.state, this.ctx, id) !== null) this.#shownNoMore.push({ determination: id, what: "act" });
  }

  /** What the owner is told of a rule beside the case, and which of its parts a machine drafted. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  #tells(held: DeterminationHeld, own: DeterminationHeld | null, one: Ruled): void {
    const { of, norm, rule, statement, waits, isWarned } = one;
    if ("none" in rule) {
      // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
      if (isWarned && !waits)
        this.#unstated.push({ ...of, none: rule.none, why: whyUnstated(held, own, one, this.stated) });
      return;
    }
    if (statement === null) return;
    const listed = ({ document }: { readonly document: Id<string> }) => this.stated.listed(document) !== null;
    const left = statement.leftOut;
    const quiet = left.filter((its) => !listed(its) && !isKeptFrom(this.state, this.ctx, this.project, [its.document]));
    this.#unmentioned.push(...quiet.map(({ question, document }) => ({ ...of, question, document })));
    const laid = new Set(
      statement.from.answers.flatMap((its) => [
        ...[...its.laid, ...its.keeper].map((passage) => passage.laid),
        ...its.looks.map(({ looked }) => looked),
      ]),
    );
    const said = new Set(
      statement.from.answers.flatMap((its) =>
        its.laid.flatMap(({ sums }) => (sums?.each ?? []).map((sum) => sum.said)),
      ),
    );
    const drafts = [
      ...norm.answers.flatMap((its) => its.laid.filter((thing) => laid.has(thing.laid)).map(({ drafted }) => drafted)),
      ...norm.answers.flatMap(({ sums }) =>
        sums.flatMap((sum) => (sum.said !== null && said.has(sum.said.words) ? [sum.said.drafted] : [])),
      ),
      ...left.filter(listed).map(({ says }) => says.drafted),
    ];
    for (const drafted of drafts) this.#began("determinations", drafted);
  }
  /** The rules, each that has an outcome with what an earlier edition read, where that was another. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  #withBefore(
    held: DeterminationHeld,
    rules: readonly Ruled[],
    { rules: made }: Stated["made"],
  ): Stated["made"]["rules"] {
    return made.map((rule, at) => {
      const one = rules[at];
      if (one === undefined || one.waits || "none" in rule) return rule;
      const read = this.#editions.before(held, rule);
      if (read === "untold") this.unread = true;
      const reads = rule.worked.states.is;
      if (read === null || read === "untold" || read.reads === reads) return rule;
      const { last, ...before } = read;
      this.#otherwise.push({ ...one.of, part: rule.part, last, read: before.reads, reads });
      return { ...rule, before };
    });
  }
  /** Each outcome that an earlier edition stated last and of which, on that part of the rule, this case states none, by
   *  the determination that the edition names; none of a rule that only waits for something wanted, or whose determination
   *  is kept from the call, since the case would state that one. The page says nothing of it. */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  #statedNoMore(): void {
    const { state, ctx, project } = this;
    const last = this.#editions.last();
    if (last === "untold") {
      this.unread = true;
      return;
    }
    const ruleOf = (act: string, { norm, portion }: Pick<RuleOf, "norm" | "portion">) =>
      JSON.stringify([act, norm, portion]);
    const here = new Set<string>();
    for (const id of this.#toState) {
      const made = this.#determining.of(id);
      if (!isMade(made)) continue;
      const act = actKey(made.held);
      for (const { of, rule, waits } of made.rules) {
        if (waits) here.add(ruleOf(act, of));
        else if (!("none" in rule)) here.add(statedKey(act, of, rule.part));
      }
    }
    for (const { of, part, act, last: edition, read } of last) {
      if (here.has(ruleOf(act, of)) || here.has(statedKey(act, of, part))) continue;
      if (isActLost(state, project, of.determination) && isActUnknown(state, ctx, of.determination)) continue;
      if (isKeptFrom(state, ctx, project, [of.norm])) continue;
      if (heldSeen(state, ctx, of.determination) === null) continue;
      this.#otherwise.push({ ...of, part, last: edition, read, reads: null });
    }
  }

  /** The determinations on the case's findings of which its owners chose a rule. */
  determinations(): void {
    const { state, ctx, project } = this;
    for (const { determination, is } of this.#on) {
      if (is === "live") {
        this.#placeOf(determination);
        continue;
      }
      // Why each of its rules isn't in the case is told of the rule (`#notInCase`).
      if (is === "withdrawn") continue;
      this.#spoken.add(determination);
      if (is === "waits") {
        this.#waiting.push({ determination });
        continue;
      }
      const held = heldFor(state, project, determination);
      if (held === null) throw new TypeError("success-records: one on a finding can't be read");
      if (actShownBy(state, held).length === 0 && !isActUnknown(state, ctx, determination))
        this.#unshown(determination);
      else if (heldSeen(state, ctx, determination) !== null) this.#undetermined.push(determination);
    }
  }

  /** What is said beside the determinations, once all are stated: which chosen rule isn't in the case, what was left out
   *  though it points the other way, and what an earlier edition stated and this one doesn't. */
  beside(): void {
    if (this.lacks.length > 0 || this.unread) return;
    this.#notInCase();
    this.#pointingOtherwise();
    this.#statedNoMore();
  }
  readonly #notGiven: Read["notGiven"][number][] = [];
  /** Each chosen rule that isn't in the case, of a determination that the call may see, but where another notice says of
   *  the whole determination why it isn't. */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  #notInCase(): void {
    const { state, ctx, project } = this;
    const given = new Set(this.#stated.flatMap(({ rules }) => rules.map(({ of }) => ruleKey(of))));
    for (const one of new Map(this.of.rules.map((rule) => [ruleKey(rule), rule])).values()) {
      const { determination, norm, portion } = one;
      if (given.has(ruleKey(one)) || this.#spoken.has(determination)) continue;
      const seen = heldSeen(state, ctx, determination);
      // Of one kept from the call in part the case waits, which says so already.
      if (seen === null || this.#keptInPart.has(determination)) continue;
      const gone = seen.standing.is === "superseded" ? null : ruleGone(state, project, one);
      const event = gone === "event_withdrawn" ? eventOfAct(state, determination) : null;
      const isUntold =
        gone === "cure_withdrawn"
          ? !mayTellCure(state, ctx, project, one)
          : event !== null && (seen.act.event === null || !mayTellWithdrawn(state, ctx, event));
      // Whoever couldn't see what was withdrawn, sees no such cure, or isn't told that the determination is of that act, as
      // of one made since, learns only that something is out of their sight.
      if (isUntold) {
        this.unseen = true;
        continue;
      }
      const why = seen.standing.is === "superseded" ? "replaced" : (gone ?? "not_of_case");
      this.#notGiven.push({ determination, norm, portion, why });
    }
  }
  /** What the case says of rules that its owners left out though they point the other way than what it states. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  #pointingOtherwise(): void {
    const { state, ctx, project, of, stated } = this;
    const stands = this.#stated.map(({ its }) => its);
    const all = leftOutIn(state, project, of, this.#isStated, stated, stands);
    if (all === "unread") {
      this.unread = true;
      return;
    }
    const named = all.flatMap(({ at, held, one, isNamed }) => {
      const part = partOf(one.norm);
      if (!isNamed) {
        if (maySeeBehind(held, heldSeen(state, ctx, held.determination), one, stated))
          this.#against.push({ ...one.of, part, named: false });
        return [];
      }
      if (isPartKept(state, ctx, held, [])) {
        this.unseen = true;
        return [];
      }
      this.#against.push({ ...one.of, part, named: true });
      const { norm, title, citedAs, portion } = one.rule;
      return [{ at, norm, title, citedAs, portion, part }];
    });
    const others = all.some(({ isNamed }) => !isNamed);
    if (named.length > 0 || others) this.#leftOut = { named, others };
  }

  /** The place of one norm of a determination that the case states. */
  #judged({ determination, norm, portion }: NormOf): JudgedRef | null {
    const place = this.#placeOf(determination);
    if (place === null) return null;
    const at = (this.#stated[place]?.rules ?? []).findIndex(({ of }) => of.norm === norm && of.portion === portion);
    return { determination: place, norm: at };
  }
  /** What an outcome says beyond its words, `null` where the case can't state what it is of. */
  #what(one: Carried, undone: Pick<Extract<CaseOutcome, { is: "undone" }>, "shows" | "dated"> | null) {
    const { effects, whole } = this.state.given;
    const { kind, id, statement } = one.of;
    if (kind === "success") return { is: kind, success: id as Id<"GAIN"> } as const;
    const named = subjectOf(this.state, one.of);
    if (named === null || named.breach === null) return null;
    // What left it out was noted where it was found: out of sight, not told, or still to be waited for.
    const [breach, curedBy] = [this.#judged(named.breach), named.curedBy === null ? null : this.#judged(named.curedBy)];
    if (breach === null) return null;
    if (named.isUndone) return undone === null ? null : ({ is: "undone", breach, ...undone } as const);
    if (kind === "cure") return curedBy === null ? null : ({ is: "cure", breach, curedBy } as const);
    const part = must(consequenceOf(effects, whole(), id), "a harm carried");
    const how = part.addressed.find(({ why }) => why.act === statement)?.how ?? null;
    return { is: "harm_addressed", consequence: part.consequence, breach, how } as const;
  }
  /** The words that show an act undone, by the digest that the case lists their document by. */
  #undoneBy({ document, shows, dated }: Undoing) {
    const listed = this.stated.listed(document);
    if (listed === null) return null;
    const by = ({ words, text, passage: { extent } }: Undoing["shows"]) => ({
      ...{ passage: { document: listed.sha256, extent }, words, text },
    });
    return { shows: by(shows), dated: by(dated) };
  }
  /** Whether a breach is unstated for that alone, that nothing the case carries shows the outcome that names it, so that
   *  it brought none of its papers: judged as though these were there. */
  // canon:tnxf4b — The removal of cited material is never silent
  #isUncarriedAlone(naming: Naming): boolean {
    if (this.#shown(naming.one, outcomeShownBy(this.state, naming.one.of)).length > 0) return false;
    const { stated } = this;
    const listed = (document: Id<string>) => stated.listed(document)?.sha256 ?? sha256(document);
    const chosen = chosenIn(this.state, this.project, this.of, this.#isStated);
    if (chosen === "unread") return false;
    const determining = new Determining(this.state, this.project, stated, chosen.rules, listed);
    return goesOn(standsIn(this.state, determining, stated, naming));
  }
  /** Whether an act undone is unstated for that alone, that its document is kept from the call: judged as though it might
   *  go. A case that says nothing of the undoing isn't prepared by who can't be told that there is one. But a letter that
   *  another project alone holds counts for nothing here, so nobody is kept from the case by it, nor told that there is
   *  something; who may see it is told that the case can't show the undoing. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  #isUndoingKept(naming: Naming): boolean {
    const { state, project } = this;
    const letter = this.#undoingUnseen(naming);
    if (letter === null || !countsIn(state, project, letter)) return false;
    return goesOn(standsIn(state, this.#determining, ANY_GOES, naming));
  }
  /** The document that shows an act undone, where it is kept from the call; else `null`. */
  #undoingUnseen({ isUndone, one }: Naming): Id<string> | null {
    const held = isUndone ? undoingHeld(this.state, one.of.id) : null;
    return held !== null && isKeptFrom(this.state, this.ctx, this.project, [held.document]) ? held.document : null;
  }
  /** The day that an outcome is dated by, but for an act undone, which its document dates. */
  #dayOf(one: Carried): string {
    const { effects, whole } = this.state.given;
    const { kind, id, statement } = one.of;
    if (kind === "success") return successHeld(this.state, id)?.day ?? "";
    if (kind === "cure") return dayOf(this.state, must(cureOf(effects, whole(), id), "a cure carried").at);
    const part = must(consequenceOf(effects, whole(), id), "a harm carried");
    return dayOf(this.state, part.addressed.find(({ why }) => why.act === statement)?.at ?? one.at);
  }
  /** Whether something of an outcome that the case would state is kept from the call: what shows it, its own words, or
   *  the project of what cured it. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  #isKept(one: Carried, shownBy: readonly Evidence[], showing: Showing): boolean {
    const { state, ctx, project } = this;
    const named = subjectOf(state, one.of)?.curedBy ?? null;
    const cured = named === null ? null : heldFor(state, project, named.determination);
    const isElsewhere = cured !== null && readsProject(state, ctx, cured.project) === null;
    return isElsewhere || showing.tells(one.carried) || isKeptFrom(state, ctx, project, shownBy.map(thingOf));
  }

  /** The outcomes carried to the case. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  outcomes(reads: Showing["reads"]): void {
    const { state, ctx, project, of, stated, waited } = this;
    for (const one of of.case === null ? [] : waitingFor(state, project, of.case)) {
      const { id, kind } = one.of;
      const { carried } = one;
      if (kind === "success" && !waited.shown.has(id)) {
        this.lacks.push(async () => waited.shown.set(id, await ownActsOf(state, project, evidenceOf(state, id))));
        continue;
      }
      const showing = new Showing(state, ctx, project, reads);
      const is = carriedAs(state, project, one, waited.shown);
      if ((is === "over" || is === "lost") && this.#isLostUnknown(one)) continue;
      // One that no case could state is left out whoever asks, and named only to who may see that there is one.
      const isSeen = () => outcomeSeen(state, showing, one) !== null;
      if (is === "over") {
        if (isSeen()) this.#isOut(one, whyOver(state, ctx, one, waited.shown), this.#ended);
      } else if (is === "lost") {
        if (isSeen()) this.#isLost(one, whyOver(state, ctx, one, waited.shown));
        else this.#waitsLost(one);
      } else if (is === "shown_no_more") {
        if (isSeen()) this.#shownNoMore.push({ carried });
      } else if (is === "unread") this.unread = true;
      else if (is === "waits") this.#waits(one, isSeen());
      else this.#goes(one, showing, isSeen);
    }
  }
  /** Leaves an outcome out of whose act nothing is left that all of the project see: that what showed it was removed, and
   *  another paper can be brought in, or what a member did with it before or since. */
  // canon:tnxf4b — The removal of cited material is never silent
  #isLost(one: Carried, out: OutcomeOut): void {
    if (out.why === "breach_not_stated") this.#shownNoMore.push({ carried: one.carried });
    else this.#isOut(one, out, this.#ended);
  }
  /** To who knew the later act of a cure, and wasn't told all of the cure, the case waits as it did before: it would state the
   *  breach without a word of it. */
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  #waitsLost({ of }: Carried): void {
    const { state, project } = this;
    const named = outcomeLost(state, project, of) === "later" ? subjectOf(state, of) : null;
    const breach = named?.breach == null ? null : normKeyOf(named.breach);
    if (named?.curedBy != null && this.of.rules.some((rule) => normKeyOf(rule) === breach))
      this.#waitsUnseen(named.curedBy.determination);
  }
  /** Whether an outcome is out for an act of which nothing is left, and which the call never knew: to it the case waits, as it
   *  did while something attested that act. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  #isLostUnknown({ of }: Carried): boolean {
    const { state, ctx, project } = this;
    if (outcomeLost(state, project, of) === null) return false;
    const named = subjectOf(state, of);
    const unknown = [named?.breach, named?.curedBy].flatMap((one) =>
      one != null && isActLost(state, project, one.determination) && isActUnknown(state, ctx, one.determination)
        ? [one.determination]
        : [],
    );
    for (const id of unknown) this.#waitsUnseen(id);
    return unknown.length > 0;
  }
  /** Leaves an outcome out, and tells why. What is said of an act's days or of how a rule comes out, which the whole record
   *  tells, is told only to who may see all that the case would state of that act. */
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  #isOut({ carried, of }: Carried, out: OutcomeOut, among: string[]): void {
    const { state, ctx } = this;
    const named = subjectOf(state, of);
    const isOfLater = out.why.startsWith("later_");
    // By the determination that the call knows it on, and not by one made since that it isn't told is of that act.
    const told = subjectOf(state, of, ctx);
    const at = (isOfLater ? told?.curedBy : null) ?? told?.breach ?? null;
    const isSeenWhole = [named?.breach, isOfLater ? named?.curedBy : null].every((one) => {
      const made = one == null ? null : this.#determining.of(one.determination);
      return made === null || (isMade(made) && !isPartKept(state, ctx, made.held, made.rules));
    });
    const isKept = OF_THE_WHOLE.has(out.why) && !isSeenWhole;
    among.push(carried);
    this.#whyOut.push({
      carried,
      determination: at !== null && heldSeen(state, ctx, at.determination) !== null ? at.determination : null,
      ...(isKept ? outFor("breach_not_stated") : out),
    });
  }
  /** Why nothing that the case carries shows an outcome: of an act undone what keeps its document out, where that is told. */
  #whyUncarried({ of }: Carried): OutcomeOut {
    const held = of.kind === "cure" ? undoingHeld(this.state, of.id) : null;
    return (held === null ? null : uncarriedOut(this.stated, held.document)) ?? outFor("not_carried");
  }
  /** What an outcome is of isn't in the case for what the outcome waits for, which its owner is told of. */
  #speaksOf({ of }: Carried): void {
    const named = subjectOf(this.state, of);
    for (const one of [named?.breach, named?.curedBy]) if (one != null) this.#spoken.add(one.determination);
  }
  /** Of what rests on a held finding it is said that it waits, or that something is out of the call's sight. */
  #waits(one: Carried, isSeen: boolean): void {
    const { carried } = one;
    this.#speaksOf(one);
    if (isSeen) this.#waiting.push({ carried });
    else this.unseen = true;
  }
  /** The determinations that an outcome names are ones that the case would state. */
  #namesOf({ of }: Carried): void {
    const named = of.kind === "success" ? null : subjectOf(this.state, of);
    for (const its of [named?.breach, named?.curedBy]) if (its != null) this.#toState.add(its.determination);
  }
  /** What the case shows an outcome by, each once; none where it carries nothing that does, or for a success only the
   *  team's own acts. */
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  #shown({ of }: Carried, shownBy: readonly Evidence[]): readonly ShownBy[] {
    const isOwnAct = (by: ShownBy): boolean =>
      "to" in by && (by.to === "action" || (by.to === "timeline" && by.lane === "we_did"));
    const isShowing = (by: ShownBy): boolean => !("notCarried" in by || (of.kind === "success" && isOwnAct(by)));
    const each = (all: readonly Evidence[]): readonly ShownBy[] => [
      ...new Map(this.stated.shownBy(all).map((by) => [JSON.stringify(by), by])).values(),
    ];
    const named = each(shownBy);
    return named.some(isShowing) ? named : each(cureLaid(this.state, of)).filter(isShowing);
  }
  #goes(one: Carried, showing: Showing, isSeen: () => boolean): void {
    const { state, stated } = this;
    const { carried } = one;
    const named = one.of.kind === "success" ? null : subjectOf(state, one.of);
    let undoing: Undoing | null = null;
    if (named?.breach != null) {
      const naming: Naming = { ...named, one, breach: named.breach };
      const is = standsIn(state, this.#determining, stated, naming);
      if (is === "unread") {
        this.unread = true;
        return;
      }
      if ("out" in is && this.#isUndoingKept(naming)) {
        this.unseen = true;
        this.#namesOf(one);
        this.#speaksOf(one);
        return;
      }
      // No case states it now, whoever prepares it, so it is named only to who may see it with all that it rests on.
      if ("out" in is) {
        if (this.#isUncarriedAlone(naming)) {
          if (isSeen() && !this.#isKept(one, outcomeShownBy(state, one.of), showing)) {
            this.#isOut(one, this.#whyUncarried(one), this.#uncarried);
            this.#speaksOf(one);
          }
        } else if (this.#undoingUnseen(naming) === null && isSeen()) this.#isOut(one, is.out, this.#unbroken);
        return;
      }
      // While a copy is still to come the case waits for it, and nothing is stated of what it may show.
      const isWaiting = [named.breach, named.curedBy].some((of) => {
        const made = of === null ? null : this.#determining.of(of.determination);
        return made !== null && isMade(made) && of !== null && readsIn(made, of)?.waits === true;
      });
      if (isWaiting || is.undoing?.waits === true) {
        this.#namesOf(one);
        this.#speaksOf(one);
        return;
      }
      undoing = is.undoing?.its ?? null;
    }
    const shownBy = outcomeShownBy(state, one.of);
    if (this.#isKept(one, shownBy, showing)) {
      this.unseen = true;
      this.#namesOf(one);
      this.#speaksOf(one);
      return;
    }
    const shown = this.#shown(one, shownBy);
    // An act that only this outcome would bring isn't stated either: nothing in the case would say why it is there.
    if (shown.length === 0) {
      this.#isOut(one, this.#whyUncarried(one), this.#uncarried);
      this.#speaksOf(one);
      return;
    }
    this.#namesOf(one);
    const what = this.#what(one, undoing === null ? null : this.#undoneBy(undoing));
    const says = writtenIn(state, carried)("says");
    if (what === null || says === null || says.words === null) return;
    this.#began("outcomes", says.drafted);
    this.#carried.push(carried);
    this.#outcomes.push({
      on: undoing?.on ?? this.#dayOf(one),
      says: says.words,
      shownBy: shown,
      carriedBy: stated.credit(one.by),
      carriedAt: stated.moment(one.at),
      ...what,
    });
  }

  answer(): Read {
    // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
    const drafted = (["determinations", "outcomes"] as const).flatMap((part): readonly MachineDraft[] => {
      const its = this.#drafts.filter((one) => one.part === part);
      return its.length === 0 ? [] : [{ part, then: its.some(({ edited }) => edited) ? "revised" : "adopted" }];
    });
    return {
      determinations: this.#stated.map(({ made }) => made),
      outcomes: this.#outcomes,
      undetermined: this.#undetermined,
      ended: this.#ended,
      waiting: this.#waiting,
      carried: this.#carried,
      drafted,
      unseen: this.unseen,
      otherwise: this.#otherwise,
      unstated: this.#unstated,
      notGiven: this.#notGiven,
      leftOut: this.#leftOut,
      against: this.#against,
      unmentioned: this.#unmentioned,
      unbroken: this.#unbroken,
      unshown: this.#uncarried,
      whyOut: this.#whyOut,
      acts: this.#acts,
      causeless: this.#causeless,
      shownNoMore: this.#shownNoMore,
    };
  }
}

/** Whose act each determination of the case is of, chosen as `read` chooses them, before the case can state any: of an
 *  outcome, by how the norms read inside. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
const officesIn =
  (given: State): DeterminationsForCases["offices"] =>
  (ctx, project, of, states) => {
    const state = given.during(ctx);
    if (readsProject(state, ctx, project) === null) return null;
    const readOf = (id: Id<string>) => heldFor(state, project, id);
    const isStated: IsStated = (question, sha256) => states(question, sha256) === "chosen";
    const chosen = chosenIn(state, project, of, isStated);
    if (chosen === "unread") return null;
    const rules = new Set(chosen.rules.map(ruleKey));
    const named = new Set<Id<string>>(
      chosen.on.flatMap(({ determination, is }) => (is === "live" ? [determination] : [])),
    );
    for (const { breach, curedBy } of namingOf(state, project, of.case)) {
      const reading = (one: NormOf, reads: string) =>
        !rules.has(normKeyOf(one))
          ? undefined
          : readOf(one.determination)?.norms.find(
              (its) => its.norm === one.norm && its.portion === one.portion && its.reads === reads,
            );
      const broken = reading(breach, "not_followed");
      const later = curedBy === null ? null : reading(curedBy, "followed");
      if (broken === undefined || later === undefined) continue;
      if (later !== null && !coversPart(partOf(later), partOf(broken))) continue;
      for (const one of [breach, curedBy]) if (one !== null) named.add(one.determination);
    }
    return [...named].flatMap((id) => {
      const whole = readOf(id);
      if (whole === null || actShownBy(state, whole).length === 0) return [];
      const norms = whole.norms.filter(({ norm, portion }) => rules.has(ruleKey({ determination: id, norm, portion })));
      const held = { ...whole, norms };
      // Which of its rules the case can state isn't known yet, so what shows a row or a cause is not asked of here: a tie
      // would else be told of by who prepares the case.
      if (norms.length === 0 || isPartKept(state, ctx, held, [])) return [];
      const { determination, act, rests } = held;
      const isHere: IsStated = (question, sha256) => states(question, sha256) !== null;
      const findings = [...new Set(restsHere(state, isHere, of, rests))];
      return [{ determination, office: act.office, findings, acted: actedOn(state, held) }];
    });
  };

/** The rules by which something of a determination is asked, given by their ids; every one of it for `null`. */
const amongst = (rules: readonly RuleOf[] | null): Among => {
  if (rules === null) return null;
  const keys = new Set(rules.map(ruleKey));
  return (of) => keys.has(ruleKey(of));
};
/** Whether the call may be told of a determination, as a case of the project has it, with all that the case states of these
 *  rules of it and all that counts for them where it was made; `isOwn` where only one made in that project may be named. */
function isDeterminationTold(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  id: string,
  among: Among = null,
  isOwn = false,
): boolean {
  const read = heldFor(state, project, id);
  if (read === null || (isOwn && read.project !== project)) return false;
  const { determination } = read;
  const norms = read.norms.filter(({ norm, portion }) => among?.({ determination, norm, portion }) ?? true);
  if (isPartKept(state, ctx, { ...read, norms })) return false;
  const its = read.project;
  const papers = (determinationRests(state, null, id, among) ?? []).flatMap((one) =>
    "document" in one ? [one.document] : [],
  );
  return !isKeptFrom(
    state,
    ctx,
    its,
    papers.filter((one) => countsIn(state, its, one)),
  );
}
/** Whether the call may be told of what a prepared case has of a determination, and no more is asked of it. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
function isHadTold(state: State, ctx: CallContext, project: Id<string>, id: string, had: RulesHad): boolean {
  const read = heldFor(state, project, id);
  return read !== null && !isHadKept(state, ctx, read, had);
}
/** The same of an outcome, by the act that carried it. What a prepared case has of its determinations is asked by
 *  themselves, and here only whether the call may read the project of what cured it. */
function isOutcomeTold(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  carried: string,
  isPrepared = false,
): boolean {
  const one = carriedHeld(state, carried);
  const reads = readsProject(state, ctx, project);
  if (one === null || one.project !== project || reads === null) return false;
  if (new Showing(state, ctx, project, reads).tells(one.carried)) return false;
  if (isKeptFrom(state, ctx, project, outcomeShownBy(state, one.of).map(thingOf))) return false;
  // What cured a breach may have been found in another project. A document that shows the act undone was asked of above.
  const { breach, cured } = showedBy(state, one);
  if (isPrepared)
    return cured.every((id) => {
      const by = heldFor(state, project, id);
      return by !== null && readsProject(state, ctx, by.project) !== null;
    });
  return (
    breach.every((id) => isDeterminationTold(state, ctx, project, id, null, true)) &&
    cured.every((id) => isDeterminationTold(state, ctx, project, id))
  );
}

export const determinationsForCases: typeof C.determinationsForCases = (successes) => {
  const given = State.of(successes);
  return {
    couldBring: bringing(given),
    settles: settling(given),
    async read(ctx, project, of, stated) {
      const state = given.during(ctx);
      const waited: Waited = { shown: new Map(), works: new Map() };
      for (;;) {
        const reads = readsProject(state, ctx, project);
        if (reads === null) return null;
        const answering = new Answering(state, ctx, project, of, stated, waited);
        answering.determinations();
        answering.outcomes(reads);
        answering.beside();
        if (answering.lacks.length === 0) return answering.unread ? null : answering.answer();
        for (const wait of answering.lacks) await wait();
      }
    },
    offices: officesIn(given),
    over: outcomesOver(given),
    sees(ctx, project, named, had) {
      const state = given.during(ctx);
      return named.map((one) => {
        if ("carried" in one) return isOutcomeTold(state, ctx, project, one.carried, had !== null);
        // What cured a breach may have been found in another project, and its rule is chosen as any is.
        return had === null
          ? isDeterminationTold(state, ctx, project, one.determination)
          : isHadTold(state, ctx, project, one.determination, had);
      });
    },
    removed(ctx, project, named, rules) {
      const state = given.during(ctx);
      return named.map((one) => {
        if ("determination" in one)
          return isDeterminationTold(state, ctx, project, one.determination, amongst(rules))
            ? removedUnder(
                state,
                ctx,
                one.determination,
                rules.filter(({ determination }) => determination === one.determination),
              )
            : [];
        const carried = isOutcomeTold(state, ctx, project, one.carried) ? carriedHeld(state, one.carried) : null;
        return carried === null ? [] : removedBeneath(state, ctx, carried);
      });
    },
    restsOn: (project, named, rules) =>
      named.map((one) =>
        "determination" in one
          ? determinationRests(given, null, one.determination, amongst(rules))
          : outcomeRests(given, project, carriedHeld(given, one.carried), rules),
      ),
    published(project, carried, as) {
      // Whoever tells of an edition does so again until this returned, so a refusal may not pass for that.
      must(publishedIn(given, project, carried as readonly C.SuccessActId[], as), "what an edition states");
    },
    movedAfter: (project, of, after, within) =>
      movedSince(within === undefined ? given : given.during(within), project, of, after),
  };
};

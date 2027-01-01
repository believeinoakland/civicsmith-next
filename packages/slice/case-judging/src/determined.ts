// What the document alone can tell of its determinations and outcomes: that each says what it must, rests on something,
// is shown by something, and says no more than the norm, the breach or the evidence allows.

import { coversPart, type NotReadCode, type Told } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import {
  type CaseDetermination,
  type CaseDocument,
  type CaseOutcome,
  type CaseRule,
  type Cite,
  cureStands,
  fellShort,
  type JudgedRef,
  type LeftOutThing,
  listsOf,
  type SaidAndShown,
  type ShownBy,
  statesNotFollowed,
} from "@civicsmith/slice-case-document";
import { type AcceptedWork, type CaseLeg, thingsUnnamed, type WhyUntold } from "@civicsmith/slice-case-facts";
import type { CheckFault } from "../contract.ts";
import { hasOutcome, ruleAt, type Undone, wordsUndoing } from "./of-rules.ts";
import { blank, plain } from "./stated.ts";

type Resolves = (cite: Cite) => boolean;

const same = (one: string, other: string): boolean => plain(one).toLowerCase() === plain(other).toLowerCase();

const isCarried = (one: ShownBy): one is Extract<ShownBy, { readonly to: unknown }> => !("notCarried" in one);
/** Whether something is shown at all, if only by what the case does not carry, and by nothing it names and does not
 *  have. */
const isShown = (by: readonly ShownBy[], resolves: Resolves): boolean =>
  by.length > 0 && by.every((one) => !isCarried(one) || resolves(one));
const isStated = ({ says, shownBy }: SaidAndShown, resolves: Resolves): boolean =>
  !blank(says) && isShown(shownBy, resolves);

/** The places of a list at which something stands a second time. */
function repeated(keys: readonly string[]): ReadonlySet<number> {
  const seen = new Set<string>();
  const again = new Set<number>();
  for (const [place, key] of keys.entries()) {
    if (seen.has(key)) again.add(place);
    seen.add(key);
  }
  return again;
}

/** Whether what is said of accepting another team's finding, wherever something rests on it, says all it must. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const isAcceptanceTold = (work: AcceptedWork): boolean =>
  (work.recreated !== "recreated_in_part" || work.missing.length > 0) &&
  ![work.accepted.reason, ...work.missing, ...work.unconfirmed, ...work.openIssues].some(blank);

// ---- determinations ----

const breachesOf = (one: CaseOutcome): readonly JudgedRef[] =>
  one.is === "success" ? [] : one.is === "cure" ? [one.breach, one.curedBy] : [one.breach];

/** Every word a determination may not leave out. */
const wordsOf = ({ act, rests, norms, rules = [] }: CaseDetermination): readonly string[] => [
  act.what,
  act.office,
  ...[...act.named.concerned, ...act.named.parties].flatMap(({ name }) => name ?? []),
  ...act.actedBy,
  ...rests.flatMap((on) => {
    if (on.from === "this_case") return [];
    if (on.from === "published") return [on.claim];
    const { accepted, stake } = on;
    return [on.finding, on.claim, accepted.team, ...(typeof stake === "string" ? [] : [stake.says])];
  }),
  ...rules.flatMap((rule) => [
    ...(rule.words === null ? [] : [rule.words]),
    ...("none" in rule && rule.none === "overridden" ? rule.overriddenBy : []),
    // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
    ...(hasOutcome(rule) && rule.part !== null ? [rule.part.speaksOf, ...rule.part.notLookedAt] : []),
    ...rule.rows.map(({ requires }) => requires),
    ...(rule.open?.words ?? []),
  ]),
  ...[...norms, ...rules].flatMap(({ title, citedAs, portion, inForce, binding }) => [
    title,
    citedAs,
    ...(portion === null ? [] : [portion]),
    inForce.because,
    binding.body,
    binding.because,
  ]),
];

/** The kinds of reason beside which the rule's words stand by themselves. Which of them is right the document can't tell:
 *  it is the team's record's to say. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
const NO_ROWS: Readonly<Record<WhyUntold, true>> = { words_unread: true, unread: true, removed: true, held_back: true };
/** Whether a rule tells what it must: of one with an outcome, each question once, and only such answered or left out
 *  of; of one without, what it asks beside what was done, where its list gives no reason here and its words are given. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
function isRuleTold(rule: CaseRule, resolves: Resolves): boolean {
  if (hasOutcome(rule)) {
    const told = new Set(rule.questions.map(({ question }) => question));
    return (
      told.size === rule.questions.length &&
      repeated(rule.answers.map(({ question }) => question)).size === 0 &&
      repeated(rule.leftOut.map((one) => JSON.stringify([one.question, one.document]))).size === 0 &&
      [...rule.answers, ...rule.leftOut].every(({ question }) => told.has(question))
    );
  }
  return (
    (rule.none !== "overridden" || rule.overriddenBy.length > 0) &&
    (Object.hasOwn(NO_ROWS, rule.none) || rule.words === null || rule.rows.length > 0) &&
    rule.rows.every(({ did }) => did === null || isStated(did, resolves))
  );
}

/** Whether what the team says of a rule's open words is such as a case may hold: no piece and no statement twice, each
 *  statement shown by something of the case that isn't the team's own act alone, and no day after the case was made. A day
 *  is the team's own, which may be the next one already where the instant is told by UTC. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
function isOpenTold({ open }: CaseRule, { preparedAt }: CaseDocument, resolves: Resolves): boolean {
  if (open === undefined) return true;
  const { words, says, unsettledOn } = open;
  const last = new Date(Date.parse(preparedAt.slice(0, 10)) + 86_400_000).toISOString().slice(0, 10);
  return (
    repeated(words.map((one) => plain(one).toLowerCase())).size === 0 &&
    repeated(says.map((one) => JSON.stringify([one.is, plain(one.says)]))).size === 0 &&
    says.every((one) => isStated(one, resolves) && !isOwnActsAlone(one.shownBy)) &&
    (unsettledOn === null || unsettledOn <= last)
  );
}

/** Each determination, by its place, that something left out is said to point the other way than, though it states no
 *  rule as followed or not followed; and each of which that is said by a rule that it states itself, twice of one rule,
 *  or with the rule left blank. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function wronglyLeftOut({ determinations, leftOut }: CaseDocument): readonly number[] {
  const named = leftOut?.rules ?? [];
  const again = repeated(named.map(({ at, norm, portion }) => JSON.stringify([at, norm, portion])));
  const isPointed = (at: number): boolean =>
    determinations[at]?.rules?.some((one) => hasOutcome(one) && /^(?:not_)?followed$/.test(one.worked.states.is)) ===
    true;
  return named.flatMap(({ at, norm, title, citedAs, portion, part }, place) => {
    const rules = determinations[at]?.rules ?? [];
    const isStatedHere = rules.some((one) => one.norm === norm && one.portion === portion);
    const ofPart = part === null ? [] : [part.speaksOf, ...part.notLookedAt];
    const isNamed = ![title, citedAs, ...(portion === null ? [] : [portion]), ...ofPart].some(blank);
    return isPointed(at) && !isStatedHere && isNamed && !again.has(place) ? [] : [at];
  });
}

const sameJson = (one: unknown, other: unknown): boolean =>
  canonicalJson(one as JsonValue) === canonicalJson(other as JsonValue);
const isBlankThing = (thing: LeftOutThing): boolean =>
  thing.is === "rule"
    ? [thing.title, thing.citedAs, ...(thing.portion === null ? [] : [thing.portion])].some(blank)
    : blank(thing.is === "document" ? thing.title : thing.address);
/** Whether a leg rests on the very thing that is said to be left out: of a document on the same place or on all of it, or,
 *  where all of it is said to be left out, on any place in it that is cited against the finding. A place cited as support
 *  leaves unsaid what the rest of the document says against it. */
function isRestedOn(thing: LeftOutThing, leg: CaseLeg): boolean {
  const { target } = leg;
  switch (thing.is) {
    case "rule":
      return target.kind === "standard" && target.norm === thing.norm && target.portion === thing.portion;
    case "published_finding":
      return (
        target.kind === "published_case" &&
        target.case === thing.case &&
        target.edition === thing.edition &&
        target.finding === thing.finding
      );
    case "document": {
      if (!("passages" in leg)) return false;
      const { passages, version, role } = leg;
      if (passages.length === 0) return version !== "undetermined" && version.capture === thing.sha256;
      const { place } = thing;
      return passages.some(
        ({ capture, extent }) =>
          capture === thing.sha256 &&
          (extent.kind === "document" || (place === null ? role === "cuts_against" : sameJson(extent, place))),
      );
    }
  }
}
/** Each duty whose law or order the case says had ended, by its finding and the place of its leg, where neither a document
 *  of the case nor something named as left out shows it. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function endedUnshown({ chain, leftOut }: CaseDocument): readonly { readonly finding: string; readonly leg: number }[] {
  const named = new Set((leftOut?.ends ?? []).map(({ finding, leg }) => JSON.stringify([finding, leg])));
  return chain.flatMap(({ key: finding, legs }) =>
    legs.flatMap((one, leg) => {
      const ended = "occurrence" in one ? one.occurrence.ended : undefined;
      const isShownSo = ended?.shownIn.length !== 0 || named.has(JSON.stringify([finding, leg]));
      return isShownSo ? [] : [{ finding, leg }];
    }),
  );
}
/** Each place at which the case says of something it leaves out what can't be so, by its finding, or `null` where the case
 *  has none by that key.
 *
 *  - Evidence or a suggestion: it isn't of the case, it rests on the thing itself, it is said twice, or something is blank
 *    or names nothing.
 *  - What shows that a duty's law ended: the leg isn't there, its duty doesn't say so or says what in the case shows it, or
 *    the thing is said twice, is blank or is a document of the case. And a duty that says so and is shown by nothing.
 *  - An event: it stands in the timeline, is said twice, is blank, or its source is nothing the case has. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export function inconsistentLeftOut(document: CaseDocument): readonly LeftOutPlace[] {
  return [...endedUnshown(document), ...wronglyNamed(document)];
}
type LeftOutPlace = Partial<Pick<CheckFault, "finding" | "leg" | "material">>;
function wronglyNamed({ chain, leftOut, materials, timeline }: CaseDocument): readonly LeftOutPlace[] {
  if (leftOut === undefined) return [];
  const legs = new Map(chain.map((one) => [one.key, one.legs]));
  const again = repeated(leftOut.evidence.map((one) => canonicalJson(one as unknown as JsonValue)));
  const of = (finding: string) => ({ finding: legs.has(finding) ? finding : null });
  const listed = new Set<string>(materials.map(({ sha256 }) => sha256));
  const saying = (one: object): string => canonicalJson(one as JsonValue);
  const [endsAgain, eventsAgain] = [repeated(leftOut.ends.map(saying)), repeated(leftOut.events.map(saying))];
  const told = new Set([...timeline.theyDid, ...timeline.weDid].map(saying));
  return [
    ...leftOut.evidence.flatMap(({ finding, thing }, place) => {
      const its = legs.get(finding);
      const isSound =
        its?.every((leg) => !isRestedOn(thing, leg)) === true && !isBlankThing(thing) && !again.has(place);
      return isSound ? [] : [of(finding)];
    }),
    ...leftOut.suggestions.flatMap(({ finding, claim, things, reason }) => {
      const words = [claim, reason, ...things.map(({ says }) => says)].filter((one) => one !== null);
      const isSound = legs.has(finding) && things.length > 0 && !things.some(({ thing }) => isBlankThing(thing));
      return isSound && !words.some(blank) ? [] : [of(finding)];
    }),
    ...leftOut.ends.flatMap(({ finding, leg, thing }, place) => {
      const one = legs.get(finding)?.[leg];
      const isUnshown = one !== undefined && "occurrence" in one && one.occurrence.ended?.shownIn.length === 0;
      const isCarriedHere = thing.is === "document" && listed.has(thing.sha256);
      const isSound = isUnshown && !isCarriedHere && !isBlankThing(thing) && !endsAgain.has(place);
      return isSound ? [] : [one === undefined ? of(finding) : { finding, leg }];
    }),
    ...leftOut.events.flatMap((event, place) => {
      const { material } = event.source;
      const isSound = listed.has(material) && !blank(event.what) && !eventsAgain.has(place) && !told.has(saying(event));
      return isSound ? [] : [{ material }];
    }),
  ];
}

// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export function unsupportedDeterminations(doc: CaseDocument, resolves: Resolves): readonly number[] {
  const members = new Set(doc.findings.map(({ key }) => key));
  const named = new Set(doc.outcomes.flatMap(breachesOf).map(({ determination }) => determination));
  const again = repeated(doc.determinations.map(({ determination }) => determination));
  const unsound = [...doc.determinations.entries()].flatMap(([place, one]) => {
    const { rests, norms, rules = [], cause, effect = null } = one;
    const isCaused = (said: SaidAndShown): boolean => isStated(said, resolves) && said.shownBy.some(isCarried);
    const own = rests.flatMap((on) => (on.from === "this_case" ? [on.finding] : []));
    const norm = repeated([...norms, ...rules].map((judged) => JSON.stringify([judged.norm, judged.portion])));
    const sound =
      !again.has(place) &&
      rests.length > 0 &&
      own.every((key) => members.has(key)) &&
      // An edition of this case not yet published, this one included, is none a determination could rest on.
      rests.every((on) => on.from !== "published" || on.case !== doc.case || on.edition < doc.edition) &&
      (own.length > 0 || rests.some((on) => on.from === "published" && on.case === doc.case) || named.has(place)) &&
      rests.every((on) => on.from !== "accepted" || isAcceptanceTold(on.accepted)) &&
      norms.length + rules.length > 0 &&
      norm.size === 0 &&
      !wordsOf(one).some(blank) &&
      norms.every(({ asked, done }) => isStated(asked, resolves) && (done === null || isStated(done, resolves))) &&
      rules.every((rule) => isRuleTold(rule, resolves) && isOpenTold(rule, doc, resolves)) &&
      (cause === "not_established" || isCaused(cause)) &&
      (effect === null || isCaused(effect));
    return sound ? [] : [place];
  });
  return [...new Set([...unsound, ...wronglyLeftOut(doc)])].sort((a, b) => a - b);
}

/** The reasons that no case gives, since each tells of something it keeps back. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
const UNTOLD: ReadonlySet<NotReadCode> = new Set(["held_unread", "evidence_removed"] as const);

/** Whether a rule says no more than it may: nothing of what is kept back, and of how it stood the same twice. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function isRuleSound(rule: CaseRule): boolean {
  if (!hasOutcome(rule)) return true;
  const { list, stands, worked, says, inForce, binding } = rule;
  const isTold = ({ reads }: Told, answer: string, yes: string, no: string): boolean =>
    reads === "yes" ? answer === yes : reads === "no" ? answer === no : answer !== yes && answer !== no;
  const why = [
    ...worked.reads.flatMap((one) => [...one.why, ...one.gave.map((gave) => gave.why)]),
    ...(worked.states.is === "undetermined" ? worked.states.missing.flatMap((one) => one.why) : []),
  ];
  return (
    worked.list === list.list &&
    worked.version === list.version &&
    isTold(stands.inForce, inForce.answer, "in_force", "not_in_force") &&
    // That a member declared a benchmark isn't that the rule doesn't bind, so of one either may stand.
    (isTold(stands.binds, binding.answer, "binds", "benchmark") ||
      (stands.binds.reads === "not_known" && binding.answer === "benchmark")) &&
    !why.some((code) => UNTOLD.has(code)) &&
    !blank(says)
  );
}

// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:nh6ewp — The published form of an obligation-against-act finding
export const overstatedDeterminations = ({ determinations }: CaseDocument): readonly number[] =>
  [...determinations.entries()].flatMap(([place, { norms, rules = [], cause, effect = null }]) =>
    // Beside a rule of which none is stated, a cause or an effect would tell that there was an outcome.
    ((cause === "not_established" && effect === null) || fellShort(norms) || statesNotFollowed(rules)) &&
    rules.every(isRuleSound) &&
    norms.every(({ outcome, binding, done, questions }) => {
      const isUnclear = outcome === "unclear";
      return (
        (outcome !== "noncompliant" || binding.answer === "binds") &&
        (isUnclear || done !== null) &&
        isUnclear === questions.length > 0 &&
        !questions.some(blank)
      );
    })
      ? []
      : [place],
  );

// ---- outcomes ----

/** Whether all that the case carries to show something is the team's own acts. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
const isOwnActsAlone = (by: readonly ShownBy[]): boolean =>
  by.filter(isCarried).every((one) => one.to === "action" || (one.to === "timeline" && one.lane === "we_did"));

/** Whether an act is shown undone: by words of one document that the case lists and names as what shows it, none of them
 *  read by a machine alone nor a member's own account; and on a day after the last on which the act may have been, by the
 *  rule that wasn't followed. That these words give that day is told with the files of the case (`checkStated`). */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8ghvb1 — Undetermined is a first-class answer
function isUndoneShown(doc: CaseDocument, one: Undone): boolean {
  const { document } = one.shows.passage;
  const material = listsOf(doc).materials.get(document);
  const last = ruleAt(doc, one.breach)?.by.act?.last;
  return (
    wordsUndoing(one).every(
      ({ passage, words, text }) => passage.document === document && !blank(words) && text !== "machine",
    ) &&
    material !== undefined &&
    material.is !== "observation" &&
    one.shownBy.some((by) => isCarried(by) && by.to === "material" && by.material === document) &&
    last !== undefined &&
    one.on > last
  );
}

function isOutcomeSound(doc: CaseDocument, one: CaseOutcome, resolves: Resolves): boolean {
  const judged = ({ determination, norm }: JudgedRef) => {
    const made = doc.determinations[determination];
    if (made === undefined) return null;
    const rule = made.rules?.[norm];
    const by = made.norms[norm];
    const stated = rule !== undefined && hasOutcome(rule) ? rule : null;
    const reads = stated?.worked.states.is ?? null;
    const one =
      rule !== undefined
        ? { isBreach: reads === "not_followed", isKept: reads === "followed", ...rule }
        : by === undefined
          ? null
          : { isBreach: by.outcome === "noncompliant", isKept: by.outcome === "compliant", ...by };
    return one === null ? null : { ...one, office: made.act.office, part: stated?.part ?? null };
  };
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  if (blank(one.says) || !isShown(one.shownBy, resolves) || !one.shownBy.some(isCarried)) return false;
  if (one.is === "success") return !isOwnActsAlone(one.shownBy);
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  const breach = judged(one.breach);
  if (breach?.isBreach !== true) return false;
  if (one.is === "harm_addressed") return true;
  if (one.is === "undone") return isUndoneShown(doc, one);
  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  const cure = judged(one.curedBy);
  return (
    cure?.isKept === true &&
    one.curedBy.determination !== one.breach.determination &&
    cure.norm === breach.norm &&
    cure.portion === breach.portion &&
    // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
    coversPart(cure.part, breach.part) &&
    same(cure.office, breach.office) &&
    cureStands(doc, one) !== "before"
  );
}

const outcomeKey = (one: CaseOutcome): string =>
  one.is === "success"
    ? one.success
    : one.is === "harm_addressed"
      ? one.consequence
      : one.is === "undone"
        ? JSON.stringify([one.breach.determination, one.breach.norm, one.shows.passage.document])
        : JSON.stringify([one.breach.determination, one.breach.norm, one.curedBy.determination, one.curedBy.norm]);

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function unsupportedOutcomes(doc: CaseDocument, resolves: Resolves): readonly number[] {
  const again = repeated(doc.outcomes.map(outcomeKey));
  return [...doc.outcomes.entries()].flatMap(([place, one]) =>
    again.has(place) || !isOutcomeSound(doc, one, resolves) ? [place] : [],
  );
}

// ---- the words of both ----

/** Words somebody wrote in a determination or an outcome, what shows them, and the names they may use beside. */
export type Worded = SaidAndShown & {
  readonly at: { readonly determination: number } | { readonly outcome: number };
  readonly names: readonly string[];
  /** Whether what the case doesn't carry may bear them out too: only of a rule, of which that is said there. */
  readonly beyond: boolean;
};

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export function wordedIn({ determinations, outcomes }: CaseDocument): readonly Worded[] {
  const namesOf = (place: number): readonly string[] => {
    const act = determinations[place]?.act;
    return act === undefined ? [] : [act.what, ...thingsUnnamed(act.named), act.office, ...act.actedBy];
  };
  return [
    ...determinations.flatMap(({ norms, rules = [], cause, effect = null }, determination) =>
      [
        ...rules.flatMap(({ rows, title, citedAs, open }) => [
          ...rows.flatMap(({ did }) => (did === null ? [] : [{ one: did, beside: [title, citedAs], beyond: true }])),
          ...(open?.says ?? []).map((one) => ({ one, beside: [title, citedAs], beyond: false })),
        ]),
        ...(effect === null ? [] : [{ one: effect, beside: [], beyond: false }]),
        ...norms.flatMap(({ asked, done, title, citedAs }) =>
          [asked, ...(done === null ? [] : [done])].map((one) => ({ one, beside: [title, citedAs], beyond: true })),
        ),
        ...(cause === "not_established" ? [] : [{ one: cause, beside: [], beyond: false }]),
      ].map(({ one, beside, beyond }) => ({
        says: one.says,
        shownBy: one.shownBy,
        at: { determination },
        names: [...namesOf(determination), ...beside],
        beyond,
      })),
    ),
    ...outcomes.map((one, outcome) => ({
      says: one.says,
      shownBy: one.shownBy,
      at: { outcome },
      names: breachesOf(one).flatMap(({ determination }) => namesOf(determination)),
      beyond: false,
    })),
  ];
}

/** The cites that show something, and whether something the case does not carry does too. */
export const carriedOf = (by: readonly ShownBy[]): { readonly cites: readonly Cite[]; readonly beyond: boolean } => ({
  cites: by.filter(isCarried),
  beyond: !by.every(isCarried),
});

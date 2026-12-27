// Which list a norm is read by: the one tied to the norm's own words, as the team holds them, by the active profiles; and
// how the rule and the list's other laws stood on the day of the act, by what counts in the project.
import { type Jurisdiction, type Validity, validAt } from "@civicsmith/found-civil-time";
import { ruleListFor, sameRuleText } from "@civicsmith/found-jurisdictions";
import type { Passage, PortionPath } from "@civicsmith/found-passages";
import { type RuleList, type RuleStands, readList, type Told } from "@civicsmith/found-rule-questions";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  adoptionsOf,
  type BindingRead,
  type BindingTurnsOn,
  bindingTurnsOn,
  bindsWithout,
} from "@civicsmith/substrate-norm-binding";
import {
  type InForceAnswer,
  inForce,
  knownThroughOf,
  type Norm,
  type NormId,
  normDocuments,
  normOf,
  normsOfKinds,
  overridesAt,
  portionOf,
  portionsOf,
  relationsAt,
  type VersionInForce,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { type Line, type LineId, lineSeenBy, linesConcerning, seededOffice } from "@civicsmith/substrate-organisations";
import { eventDocuments as citedBy, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actHeld, type Days } from "./act.ts";
import { allCount } from "./counts.ts";
import { textAt } from "./found.ts";
import { onceIn } from "./once.ts";
import { officeNow, type Pair } from "./spelling.ts";
import type { State } from "./state.ts";
import { documentsIn, idsIn, zoneOf } from "./then.ts";

export type ListHeld = {
  readonly ref: C.ListRef;
  readonly list: RuleList;
  readonly place: Jurisdiction;
  readonly placeSha: Sha256Hex;
  /** The zone of the list's place, in which its days are. */
  readonly zone: string;
  /** The lines `part_of` with no end recorded that were taken to hold on the act's day (`bodiesOf`). */
  readonly stillPartOf: readonly LineId[];
  /** The documents that show which bodies the office is part of. */
  readonly shownBy: readonly string[];
};

/** The words of a norm, or of its portion, and its citation, by documents that count in the project. */
function ruleWords(state: State, within: CallContext | null, { project, norm, portion }: Rule) {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm);
  if (!held.ok) return null;
  const at = portion === null ? null : portionOf(norms, whole(), norm, portion as PortionPath);
  if (at !== null && !at.ok) return null;
  const passages = (
    at === null ? held.value.passages.map(({ passage }) => passage) : [at.value.passage]
  ) as readonly Passage<Id<string>>[];
  if (
    passages.length === 0 ||
    !allCount(
      state,
      within,
      project,
      passages.map(({ document }) => document),
    )
  )
    return null;
  const words = passages.map((passage) => textAt(state, passage));
  if (words.some((one) => one === null)) return null;
  const { citation } = held.value;
  return {
    words: words.map((one) => one?.words ?? "").join("\n"),
    citation: portion === null ? citation : `${citation} ${portion}`,
  };
}

type Body = Parameters<typeof ruleListFor>[1]["bodies"][number];
const LINES = 1000;
/** The documents that a line rests on, those of its events among them; `null` for one not held. */
function lineDocuments(state: State, line: Line): readonly string[] | null {
  const seenBy = lineSeenBy(state.given.organisations, line.id);
  return seenBy === null
    ? null
    : [...seenBy.documents, ...seenBy.events.flatMap((event) => eventDocuments(state, event))];
}
/** Whether a line counts in the project, by what it rests on. */
function lineCounts(state: State, within: CallContext | null, project: string, line: Line): boolean {
  const documents = lineDocuments(state, line);
  return documents !== null && allCount(state, within, project, documents);
}
type Bound = Validity["valid"]["from"];
const isUnstated = (bound: Bound): boolean =>
  bound === null || (typeof bound === "object" && (bound.value ?? null) === null && (bound.event ?? null) === null);
/** The day a line begins, `null` where it isn't known to the day. */
function beginsOn({ valid }: Line): string | null {
  const { from } = valid.valid as unknown as Validity["valid"];
  const value = typeof from === "object" ? (from?.value ?? from?.at ?? null) : from;
  const day = typeof value === "string" ? value : value?.value;
  return day !== undefined && /^\d{4}-\d{2}-\d{2}/.test(day ?? "") ? (day ?? "").slice(0, 10) : null;
}
const FAR = { value: "9999-12-31", precision: "day" } as const;
/** Of a body's lines `part_of` those that hold on every day the act may have been. One with no end recorded is taken to
 *  hold on where it began by then and none that begins after it, by then, says otherwise: an end that nobody recorded is
 *  not noticed. It only finds which list reads the norm, and never settles whether that binds. */
function linesThen(state: State, lines: readonly Line[], days: Days, zone: string) {
  const jurisdiction = state.given.jurisdiction();
  const at = (line: Line, to: Bound, day: string) => {
    const read = line.valid as unknown as Validity;
    const when = { value: day, precision: "day", zone } as const;
    return validAt({ ...read, valid: { ...read.valid, to } }, when, { jurisdiction });
  };
  const endOf = (line: Line): Bound => (line.valid as unknown as Validity).valid.to;
  const isOn = (line: Line, to: Bound) => [days.first, days.last].every((day) => at(line, to, day) === "in");
  return lines.flatMap((line) => {
    if (!isUnstated(endOf(line))) return isOn(line, endOf(line)) ? [{ line, still: false }] : [];
    const began = beginsOn(line);
    const isFollowed = lines.some((other) => {
      if (other === line || at(other, FAR, days.last) === "out") return false;
      const then = beginsOn(other);
      return began === null || then === null || then > began;
    });
    return isOn(line, FAR) && !isFollowed ? [{ line, still: true }] : [];
  });
}
/** The documents that show any line `part_of` by which the office is found to be part of a body, or was once: each line that
 *  counts in the project, whatever days it holds on, at any remove. */
export function partOfDocuments(state: State, within: CallContext | null, { project, office }: Pair) {
  const { organisations, whole } = state.given;
  const all = new Set<EntityId>([office]);
  const documents = new Set<string>();
  for (const body of all) {
    const read = linesConcerning(organisations, whole(), body, ["part_of"], "from", null, LINES);
    for (const line of read.ok ? read.value.lines : []) {
      if (!lineCounts(state, within, project, line)) continue;
      all.add(line.to.entity);
      for (const one of lineDocuments(state, line) ?? []) documents.add(one);
    }
  }
  return [...documents].sort();
}
/** The bodies whose records a list may name: the office, as it reads today, and each body it is part of on the act's
 *  day, at any remove. A project that has no day for the act has the office alone. */
function bodiesOf(state: State, within: CallContext | null, { project, event, office }: Pair) {
  const { entities, organisations, whole } = state.given;
  const zone = zoneOf(state);
  const days = zone === null ? null : actHeld(state, within, { project, event }, zone).days;
  const still: LineId[] = [];
  const shownBy = new Set<string>();
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  const all = new Set<EntityId>([office]);
  if (zone !== null && days !== null)
    for (const body of all) {
      const read = linesConcerning(organisations, whole(), body, ["part_of"], "from", null, LINES);
      const lines = read.ok ? read.value.lines.filter((line) => lineCounts(state, within, project, line)) : [];
      for (const { line, still: isStill } of linesThen(state, lines, days, zone)) {
        if (isStill) still.push(line.id);
        all.add(line.to.entity);
        for (const one of lineDocuments(state, line) ?? []) shownBy.add(one);
      }
    }
  const bodies = [...all].flatMap((body): readonly Body[] => {
    const held = entityOf(entities, whole(), body);
    const seeded = seededOffice(organisations, whole(), body);
    return held.ok ? [{ name: held.value.label, seeded: seeded === null ? null : seeded.rule }] : [];
  });
  return { bodies, still, shownBy: [...shownBy] };
}

const lists = new WeakMap<object, WeakMap<object, ReturnType<typeof readList>>>();
/** A shipped list as it is read by its own place's profile. Both are data of the release that never change, so it is read
 *  once for the two: the whole list is judged at each reading. */
function listRead(holds: Parameters<typeof readList>[0], place: Jurisdiction): ReturnType<typeof readList> {
  const by = lists.get(holds as object) ?? new WeakMap<object, ReturnType<typeof readList>>();
  lists.set(holds as object, by);
  const known = by.get(place.view) ?? readList(holds, place);
  by.set(place.view, known);
  return known;
}
/** The list of a norm, or why it has none that could be read by. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export function listOf(
  state: State,
  within: CallContext | null,
  pair: Pair,
): ListHeld | { readonly none: C.NotStated } {
  const rule = ruleWords(state, within, pair);
  if (rule === null) return { none: "words_unread" };
  const { bodies, still: stillPartOf, shownBy } = bodiesOf(state, within, pair);
  const found = ruleListFor(state.given.view(), { ...rule, bodies });
  if (found.found !== "list") return { none: found.found === "none" ? "no_list" : found.found };
  const { list, version, sha256, holds } = found.held;
  const given = state.given.place.shipped((holds as { readonly place: string }).place);
  if (given === null) return { none: "no_list" };
  const read = listRead(holds, given.place);
  const zone = (given.place.view.time_zone as { readonly value?: unknown } | null | undefined)?.value;
  if (!read.ok || typeof zone !== "string") return { none: "no_list" };
  const ref = { list, version, sha256: sha256 as Sha256Hex };
  return { ref, list: read.list, place: given.place, placeSha: given.sha256, zone, stillPartOf, shownBy };
}

// ---- how the rule stood ----

const UNDATED: Told = Object.freeze({ reads: "not_known", why: "act_undated" });
const NOT_RECORDED: Told = Object.freeze({ reads: "not_known", why: "not_recorded" });
export const documentsOf = (state: State, norm: string): readonly string[] => {
  const read = normDocuments(state.given.norms, state.given.whole(), norm as NormId);
  return read.ok ? read.value : [];
};
/** The documents by which an event is held: those that its attestations name, and those of the dated facts that attest it,
 *  which it names by the fact alone. */
export const eventDocuments = (state: State, event: string): readonly string[] => {
  const { time, whole } = state.given;
  const [read, cited] = [eventOf(time, whole(), event), citedBy(time, whole(), event)];
  return [...new Set([...(read.ok ? documentsIn(read.value) : []), ...(cited.ok ? cited.value : [])])];
};
type Rule = Pick<Pair, "project" | "norm" | "portion">;
/** The passages by which the facts are held that bound a norm in time, by the fact's id. */
function factsOf(state: State, norm: string): ReadonlyMap<string, readonly string[]> {
  const { norms, whole } = state.given;
  const [relations, known] = [
    relationsAt(norms, whole(), norm as NormId, "temporal"),
    knownThroughOf(norms, whole(), norm as NormId),
  ];
  return new Map([
    ...(relations.ok ? relations.value : []).map((one) => [one.id as string, documentsIn(one.cites)] as const),
    ...(known.ok ? known.value : []).map((one) => [one.id as string, documentsIn(one.source)] as const),
  ]);
}
/** Whether everything that an answer on a norm names rests on documents that count here; a fact that can't be found
 *  again doesn't. */
function answerCounts(
  state: State,
  within: CallContext | null,
  { project, norm }: Pick<Rule, "project" | "norm">,
  answer: unknown,
): boolean {
  const facts = [...idsIn(answer, "NRF")];
  const held = facts.length === 0 ? null : factsOf(state, norm);
  return (
    facts.every((fact) => held?.has(fact) === true) &&
    allCount(state, within, project, [
      ...documentsIn(answer),
      ...facts.flatMap((fact) => held?.get(fact) ?? []),
      ...[...idsIn(answer, "STD")].flatMap((one) => documentsOf(state, one)),
      ...[...idsIn(answer, "EVT")].flatMap((event) => eventDocuments(state, event)),
    ])
  );
}
/** Whether a version's own answer counts here: of several records or later versions that each give it, one is enough. */
function aloneCounts(state: State, within: CallContext | null, rule: Rule, read: VersionInForce): boolean {
  const counts = (answer: unknown) => answerCounts(state, within, rule, answer);
  const { answer, knownThrough, laterVersions } = read;
  if (knownThrough.length > 0) return knownThrough.some(({ source }) => counts(source));
  return counts(answer.reason) && (laterVersions.length === 0 || laterVersions.some(({ id }) => counts(id)));
}

/** Each override of a portion on a day that counts here and isn't over: whether it is `on`, or `unsure`, since its end or
 *  its own force isn't known. */
function displacing(state: State, within: CallContext | null, rule: Rule, date: string) {
  const { norm, portion } = rule;
  if (portion === null) return [];
  const read = overridesAt(state.given.norms, state.given.whole(), { norm, path: portion as PortionPath, date });
  return (read.ok ? read.value : [])
    .filter(({ override }) => answerCounts(state, within, rule, [override.by, override.cites]))
    .flatMap(({ override: { by }, own, ends }) => {
      const ended = ends.filter((one) => answerCounts(state, within, rule, one.by)).map((one) => one.ended);
      if (own === "not_in_force" || ended.includes("yes")) return [];
      const isUnsure = own === "undetermined" || ended.includes("undetermined");
      return [{ by, is: isUnsure ? ("unsure" as const) : ("on" as const) }];
    });
}
/** What displaces a portion on a day, of the overrides that count here alone; one of which that isn't known leaves it
 *  undetermined. */
function displacedOn(state: State, within: CallContext | null, rule: Rule, date: string): InForceAnswer | null {
  const standing = displacing(state, within, rule, date);
  const on = standing.find(({ is }) => is === "on") ?? standing.find(({ is }) => is === "unsure");
  if (on === undefined) return null;
  return on.is === "on"
    ? { answer: "overridden", reason: { overriddenBy: on.by }, version: null }
    : { answer: "undetermined", reason: { noVersionDecides: [on.by.norm] }, version: null };
}
/** What a norm's own answer on a day comes to, by what counts here. Another version or an override that doesn't count
 *  here is as none, and so is what ended one: the version is then read alone, and beside it each override that does. */
export function forceOn(state: State, within: CallContext | null, rule: Rule, date: string): InForceAnswer | null {
  const { norm, portion } = rule;
  const { norms, whole } = state.given;
  const read = inForce(norms, whole(), { norm, path: portion as PortionPath | null, date });
  if (!read.ok) return null;
  const { answer: told, reason, version } = read.value;
  if (answerCounts(state, within, rule, [reason, version])) {
    // That it is in force doesn't name what ended an override, which may be told by a paper that doesn't count here.
    const isEnded = told === "in_force" && version === norm && displacing(state, within, rule, date).length > 0;
    if (!isEnded) return read.value;
  }
  const alone = versionInForce(norms, whole(), { norm, date });
  if (!alone.ok || !aloneCounts(state, within, rule, alone.value)) return null;
  const { answer } = alone.value;
  return answer.answer === "in_force" ? (displacedOn(state, within, rule, date) ?? answer) : answer;
}
export const forceTold = (answer: InForceAnswer | null, norm: string): Told => {
  if (answer === null) return NOT_RECORDED;
  if (answer.answer === "undetermined")
    return { reads: "not_known", why: Object.keys(answer.reason)[0] ?? "undetermined" };
  const isIt = answer.version === null || answer.version === norm;
  return { reads: answer.answer !== "not_in_force" && isIt ? "yes" : "no" };
};
/** What two days' answers come to: the one both give, or not known. */
export const onBoth = (first: Told, last: Told): Told => {
  if (first.reads === "not_known") return first;
  if (last.reads === "not_known") return last;
  return first.reads === last.reads ? first : { reads: "not_known", why: "act_undated" };
};

/** The facts that lead to whether a norm binds and don't count here: an adoption by its own document and what it starts
 *  at, an imposition by the laws that impose it. */
function uncounted(state: State, within: CallContext | null, project: string, leads: readonly BindingTurnsOn[]) {
  const { bindings, whole } = state.given;
  const counts = (documents: readonly string[]) => allCount(state, within, project, documents);
  return new Set<string>(
    leads.flatMap(({ norm, facts, laws, events }) => {
      const adoptions = adoptionsOf(bindings, whole(), norm);
      const held = new Map(
        adoptions.ok ? adoptions.value.map(({ adoption }) => [adoption.id as string, adoption]) : [],
      );
      const lost = facts.filter((fact) => {
        const adoption = held.get(fact);
        return adoption === undefined ? false : !counts([adoption.cites.document]);
      });
      return [
        ...lost,
        ...laws.filter((law) => !counts(documentsOf(state, law))),
        ...events.filter((event) => !counts(eventDocuments(state, event))),
        ...(counts(documentsOf(state, norm)) ? [] : [norm]),
      ];
    }),
  );
}
/** What the norm's owner answers on a day of whether it binds the office, with nothing else in the record than what counts
 *  here; `null` where it answers nothing. */
export function boundOn(
  state: State,
  within: CallContext | null,
  { project, norm, office }: Pair,
  date: string,
): BindingRead | null {
  const { bindings, whole } = state.given;
  const leads = bindingTurnsOn(bindings, whole(), norm, (body) => officeNow(state, body) === office);
  if (!leads.ok) return null;
  const without = uncounted(state, within, project, leads.value);
  const read = bindsWithout(bindings, whole(), { norm, body: office, date }, without);
  return read.ok ? read.value : null;
}
function bindsOn(...of: Parameters<typeof boundOn>): Told {
  const read = boundOn(...of);
  return read === null ? NOT_RECORDED : bindsTold(read);
}
/** A benchmark rests on a member's declaration alone, so it settles nothing: another team may hold the adoption that this
 *  one lacks. */
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
const bindsTold = (read: BindingRead): Told =>
  read.answer === "binds"
    ? { reads: "yes" }
    : { reads: "not_known", why: read.answer === "benchmark" ? "benchmark_declared" : read.why };

/** What overrode the portion on a day: each by the key the list gives that law, and `null` where it can't be told. The
 *  answer names one alone, and another beside it may be one that the list doesn't name: that one overrides it whatever
 *  comes of an override that isn't known. */
function overridingOn(
  state: State,
  within: CallContext | null,
  rule: Rule,
  list: RuleList,
  date: string,
): RuleStands["overriding"] {
  const answer = forceOn(state, within, rule, date);
  if (answer === null || answer.answer === "undetermined") return null;
  if (!("overriddenBy" in answer.reason)) return [];
  const all = displacing(state, within, rule, date);
  const on = all.filter(({ is }) => is === "on").map(({ by }) => by);
  const { norms, whole } = state.given;
  const each = [answer.reason.overriddenBy, ...on].map((by) => {
    const [held, at] = [normOf(norms, whole(), by.norm), portionOf(norms, whole(), by.norm, by.path)];
    const said = at.ok ? textAt(state, at.value.passage as Passage<Id<string>>) : null;
    // Of a law whose words can't be read it isn't known whether the list names it.
    if (!held.ok || said === null) return null;
    const isLaw = ({ text, printings }: RuleList["laws"][number]) =>
      [text, ...printings].some((words) => sameRuleText(words, said.words));
    return { law: list.laws.find(isLaw)?.law ?? null, citation: held.value.citation };
  });
  const told = each.filter((one) => one !== null);
  const isTold = told.length === each.length && on.length === all.length;
  return !isTold && !told.some(({ law }) => law === null)
    ? null
    : told.filter((one, n) => told.findIndex((other) => sameLaw(one, other)) === n);
}
type Overriding = NonNullable<RuleStands["overriding"]>[number];
const sameLaw = (one: Overriding, other: Overriding): boolean =>
  one.law === other.law && one.citation === other.citation;

/** The kinds of norm that another law of a list may be. */
const LAWS = ["statute", "regulation", "ordinance", "court", "agency"] as const;
const PAGE = 500;
/** The norms that the team holds of a citation's numbers, by which few are read for their words. */
function lawsCited(state: State, citation: string): readonly Norm[] {
  const numbers = citation.match(/\d+/g) ?? [];
  return onceIn(state, null, "held laws", () =>
    LAWS.flatMap((kind) => {
      const all: Norm[] = [];
      let after: NormId | null = null;
      do {
        const page = normsOfKinds(state.given.norms, state.given.whole(), { kinds: [kind], after, limit: PAGE });
        if (!page.ok) return all;
        all.push(...page.value.items);
        after = page.value.next as NormId | null;
      } while (after !== null);
      return all;
    }),
  ).filter((norm) => numbers.every((one) => norm.citation.includes(one)));
}
/** Each norm or portion that holds a law of the list whole, by its words alone, as the rule itself is found. */
function holdingLaw(
  state: State,
  within: CallContext | null,
  project: string,
  law: RuleList["laws"][number],
): readonly Rule[] {
  const { norms, whole } = state.given;
  return lawsCited(state, law.citation).flatMap(({ id }) => {
    const portions = portionsOf(norms, whole(), id);
    return [null, ...(portions.ok ? portions.value.map(({ path }) => path) : [])]
      .map((portion) => ({ project, norm: id, portion }) as Rule)
      .filter((rule) => {
        const read = ruleWords(state, within, rule);
        return read !== null && [law.text, ...law.printings].some((words) => sameRuleText(words, read.words));
      });
  });
}
/** Whether another law of the list was in force: by each norm held in its words, which must agree. */
function lawTold(
  state: State,
  within: CallContext | null,
  project: string,
  law: RuleList["laws"][number],
  on: readonly string[],
): Told {
  const told = holdingLaw(state, within, project, law).flatMap((rule) =>
    on.map((date) => forceTold(forceOn(state, within, rule, date), rule.norm)),
  );
  return told.length === 0 ? NOT_RECORDED : told.reduce(onBoth);
}

/** Whether a rule was in force and bound the office on the act's days, whatever list it has or lacks. */
export function stoodThen(
  state: State,
  within: CallContext | null,
  pair: Pair,
  days: Days | null,
): Pick<RuleStands, "inForce" | "binds"> {
  if (days === null) return { inForce: UNDATED, binds: UNDATED };
  const on = [...new Set([days.first, days.last])];
  return {
    inForce: on.map((date) => forceTold(forceOn(state, within, pair, date), pair.norm)).reduce(onBoth),
    binds: on.map((date) => bindsOn(state, within, pair, date)).reduce(onBoth),
  };
}
/** How the rule stood on the day of the act. Where the act has no day that counts, nothing of it is known. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function standsThen(
  state: State,
  within: CallContext | null,
  pair: Pair,
  { list }: ListHeld,
  days: Days | null,
): RuleStands {
  const on = days === null ? [] : [...new Set([days.first, days.last])];
  const lawOn = (law: RuleList["laws"][number]) =>
    days === null ? UNDATED : lawTold(state, within, pair.project, law, on);
  const laws = Object.fromEntries(list.laws.map((law) => [law.law, lawOn(law)]));
  if (days === null) return { ...stoodThen(state, within, pair, days), overriding: null, laws };
  const [over, overLast] = [days.first, days.last].map((date) => overridingOn(state, within, pair, list, date));
  const isAlike = JSON.stringify(over) === JSON.stringify(overLast);
  return {
    ...stoodThen(state, within, pair, days),
    overriding: isAlike ? (over ?? null) : null,
    laws,
  };
}

/** The documents by which it is told when a norm held: of its words, of the bounds and the copy that it was declared with,
 *  of each fact that bounds it, and of the events that any of these names. */
function timeDocuments(state: State, norm: string): readonly string[] {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm as NormId);
  const relations = relationsAt(norms, whole(), norm as NormId, "temporal");
  const { period = null, copy = null, basis = null } = held.ok ? held.value : {};
  const facts = [period, copy, basis, relations.ok ? relations.value : []];
  return [
    ...documentsOf(state, norm),
    ...[...factsOf(state, norm).values()].flat(),
    ...documentsIn(facts),
    ...[...idsIn(facts, "EVT")].flatMap((event) => eventDocuments(state, event)),
  ];
}
/** The other norms by which it is told on a day whether one held: the versions before and after it, and what its own answer
 *  names. */
function besideIt(state: State, norm: string, on: readonly string[]): readonly string[] {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm as NormId);
  const { supersedes = null, supersededBy = null } = held.ok ? held.value : {};
  const answers = on.flatMap((date) => [
    versionInForce(norms, whole(), { norm: norm as NormId, date }),
    inForce(norms, whole(), { norm: norm as NormId, path: null, date }),
  ]);
  return [...idsIn([supersedes, supersededBy, answers], "STD")];
}

/** The documents by which it is told whether a portion was overridden: of each override, of the norm that overrides, and of
 *  what may have ended that, an event or a later version. */
function overrideDocuments(state: State, { norm, portion }: Omit<Rule, "project">, on: readonly string[]) {
  const { norms, whole } = state.given;
  return (portion === null ? [] : on).flatMap((date) => {
    const read = overridesAt(norms, whole(), { norm, path: portion as PortionPath, date });
    return (read.ok ? read.value : []).flatMap(({ override: { by, cites, until }, ends }) => [
      ...documentsIn(cites),
      ...timeDocuments(state, by.norm),
      ...[...idsIn(ends, "STD")].flatMap((one) => timeDocuments(state, one)),
      ...[...idsIn([until, ends], "EVT")].flatMap((event) => eventDocuments(state, event)),
    ]);
  });
}

/** The documents that count here and by which it is told how the rule stood: of its words, of what bounds it or
 *  another version of it in time, of what overrides it or another law of the list, of what makes it bind, of the list's other laws, and of the bodies by which the list was found. */
export function ruleDocuments(
  state: State,
  within: CallContext | null,
  { project, norm, portion, office }: Pair,
  { list, shownBy }: { readonly list: Pick<RuleList, "laws">; readonly shownBy: readonly string[] },
  days: Days | null,
): readonly string[] {
  const { bindings, whole } = state.given;
  const on = days === null ? [] : [...new Set([days.first, days.last])];
  const adoptions = adoptionsOf(bindings, whole(), norm);
  const leads = bindingTurnsOn(bindings, whole(), norm, (body) => officeNow(state, body) === office);
  const laws = list.laws.flatMap((law) => holdingLaw(state, within, project, law));
  const withVersions = (of: readonly string[]) =>
    [...new Set(of.flatMap((one) => [one, ...besideIt(state, one, on)]))].flatMap((one) => timeDocuments(state, one));
  const all = [
    ...shownBy,
    ...withVersions([norm, ...laws.map((law) => law.norm)]),
    ...[{ norm, portion }, ...laws].flatMap((rule) => overrideDocuments(state, rule, on)),
    ...(adoptions.ok ? adoptions.value.flatMap(({ adoption }) => documentsIn(adoption.cites)) : []),
    ...(leads.ok ? leads.value : []).flatMap(({ norm: one, laws, events }) => [
      ...withVersions([one, ...laws]),
      ...events.flatMap((event) => eventDocuments(state, event)),
    ]),
  ];
  return [...new Set(all)].filter((one) => allCount(state, within, project, [one])).sort();
}

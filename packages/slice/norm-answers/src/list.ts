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
  type NormId,
  normDocuments,
  normOf,
  portionOf,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { type Line, lineSeenBy, linesConcerning, seededOffice } from "@civicsmith/substrate-organisations";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actHeld, type Days } from "./act.ts";
import { allCount } from "./counts.ts";
import { textAt } from "./found.ts";
import { officeNow, type Pair } from "./spelling.ts";
import type { State } from "./state.ts";
import { idsIn, zoneOf } from "./then.ts";

export type ListHeld = {
  readonly ref: C.ListRef;
  readonly list: RuleList;
  readonly place: Jurisdiction;
  readonly placeSha: Sha256Hex;
  /** The zone of the list's place, in which its days are. */
  readonly zone: string;
};

/** The words of a norm, or of its portion, and its citation, by documents that count in the project. */
function ruleWords(state: State, within: CallContext | null, { project, norm, portion }: Pair) {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm);
  if (!held.ok) return null;
  const at = portion === null ? null : portionOf(norms, whole(), norm, portion as PortionPath);
  if (at !== null && !at.ok) return null;
  const passages = (at === null ? held.value.passages : [at.value.passage]) as unknown as readonly Passage<
    Id<string>
  >[];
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
/** Whether a line stands on every day the act may have been, by what counts here. One whose days don't tell doesn't. */
function lineHolds(state: State, within: CallContext | null, project: string, line: Line, days: Days): boolean {
  const seenBy = lineSeenBy(state.given.organisations, line.id);
  if (seenBy === null || !allCount(state, within, project, seenBy.documents)) return false;
  if (!seenBy.events.every((event) => allCount(state, within, project, eventDocuments(state, event)))) return false;
  const jurisdiction = state.given.jurisdiction();
  return [days.first, days.last].every(
    (day) => validAt(line.valid as unknown as Validity, day, { jurisdiction }) === "in",
  );
}
/** The bodies whose records a list may name: the office, as it reads today, and each body it is part of on the act's
 *  day, at any remove. A project that has no day for the act has the office alone. */
function bodiesOf(state: State, within: CallContext | null, { project, event, office }: Pair): readonly Body[] {
  const { entities, organisations, whole } = state.given;
  const zone = zoneOf(state);
  const days = zone === null ? null : actHeld(state, within, { project, event }, zone).days;
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  const bodies = new Set<EntityId>([office]);
  if (days !== null)
    for (const body of bodies) {
      const read = linesConcerning(organisations, whole(), body, ["part_of"], "from", null, LINES);
      for (const line of read.ok ? read.value.lines : [])
        if (lineHolds(state, within, project, line, days)) bodies.add(line.to.entity);
    }
  return [...bodies].flatMap((body) => {
    const held = entityOf(entities, whole(), body);
    const seeded = seededOffice(organisations, whole(), body);
    return held.ok ? [{ name: held.value.label, seeded: seeded === null ? null : seeded.rule }] : [];
  });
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
  const found = ruleListFor(state.given.view(), { ...rule, bodies: bodiesOf(state, within, pair) });
  if (found.found !== "list") return { none: found.found === "none" ? "no_list" : found.found };
  const { list, version, sha256, holds } = found.held;
  const given = state.given.place.shipped((holds as { readonly place: string }).place);
  if (given === null) return { none: "no_list" };
  const read = readList(holds, given.place);
  const zone = (given.place.view.time_zone as { readonly value?: unknown } | null | undefined)?.value;
  if (!read.ok || typeof zone !== "string") return { none: "no_list" };
  const ref = { list, version, sha256: sha256 as Sha256Hex };
  return { ref, list: read.list, place: given.place, placeSha: given.sha256, zone };
}

// ---- how the rule stood ----

const NOT_RECORDED: Told = Object.freeze({ reads: "not_known", why: "not_recorded" });
const documentsOf = (state: State, norm: string): readonly string[] => {
  const read = normDocuments(state.given.norms, state.given.whole(), norm as NormId);
  return read.ok ? read.value : [];
};
const eventDocuments = (state: State, event: string): readonly string[] => {
  const read = eventOf(state.given.time, state.given.whole(), event);
  return read.ok ? [...idsIn(read.value, "INFO")] : [];
};
/** Whether everything that an answer names rests on documents that count here. */
const answerCounts = (state: State, within: CallContext | null, project: string, answer: unknown): boolean =>
  allCount(state, within, project, [
    ...idsIn(answer, "INFO"),
    ...[...idsIn(answer, "STD")].flatMap((norm) => documentsOf(state, norm)),
    ...[...idsIn(answer, "EVT")].flatMap((event) => eventDocuments(state, event)),
  ]);

/** What a norm's own answer on a day comes to, by what counts here. Another version or an override that doesn't count
 *  here is as none: the version is then read alone. */
function forceOn(state: State, within: CallContext | null, { project, norm, portion }: Pair, date: string) {
  const { norms, whole } = state.given;
  const read = inForce(norms, whole(), { norm, path: portion as PortionPath | null, date });
  if (!read.ok) return null;
  const all: InForceAnswer = read.value;
  if (answerCounts(state, within, project, all.reason)) return all;
  const alone = versionInForce(norms, whole(), { norm, date });
  return alone.ok && answerCounts(state, within, project, alone.value) ? alone.value.answer : null;
}
const forceTold = (answer: InForceAnswer | null, norm: string): Told => {
  if (answer === null) return NOT_RECORDED;
  if (answer.answer === "undetermined")
    return { reads: "not_known", why: Object.keys(answer.reason)[0] ?? "undetermined" };
  const isIt = answer.version === null || answer.version === norm;
  return { reads: answer.answer !== "not_in_force" && isIt ? "yes" : "no" };
};
/** What two days' answers come to: the one both give, or not known. */
const onBoth = (first: Told, last: Told): Told => {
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
function bindsOn(state: State, within: CallContext | null, { project, norm, office }: Pair, date: string): Told {
  const { bindings, whole } = state.given;
  const leads = bindingTurnsOn(bindings, whole(), norm, (body) => officeNow(state, body) === office);
  if (!leads.ok) return NOT_RECORDED;
  const without = uncounted(state, within, project, leads.value);
  const read = bindsWithout(bindings, whole(), { norm, body: office, date }, without);
  return read.ok ? bindsTold(read.value) : NOT_RECORDED;
}
/** A benchmark rests on a member's declaration alone, so it settles nothing: another team may hold the adoption that this
 *  one lacks. */
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
const bindsTold = (read: BindingRead): Told =>
  read.answer === "binds"
    ? { reads: "yes" }
    : { reads: "not_known", why: read.answer === "benchmark" ? "benchmark_declared" : read.why };

/** What overrode the portion on a day: each by the key the list gives that law, and `null` where it can't be told. */
function overridingOn(state: State, list: RuleList, answer: InForceAnswer | null): RuleStands["overriding"] {
  if (answer === null || answer.answer === "undetermined") return null;
  if (!("overriddenBy" in answer.reason)) return [];
  const by = answer.reason.overriddenBy;
  const { norms, whole } = state.given;
  const [held, at] = [normOf(norms, whole(), by.norm), portionOf(norms, whole(), by.norm, by.path)];
  if (!held.ok) return null;
  const said = at.ok ? textAt(state, at.value.passage as Passage<Id<string>>) : null;
  const isLaw = ({ text, printings }: RuleList["laws"][number]) =>
    said !== null && [text, ...printings].some((words) => sameRuleText(words, said.words));
  return [{ law: list.laws.find(isLaw)?.law ?? null, citation: held.value.citation }];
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
  const none: Told = { reads: "not_known", why: "act_undated" };
  // The record holds a law of the list only where a member declared it, and nothing finds it by its words yet.
  const laws = Object.fromEntries(list.laws.map(({ law }) => [law, days === null ? none : NOT_RECORDED]));
  if (days === null) return { inForce: none, binds: none, overriding: null, laws };
  const on = [...new Set([days.first, days.last])];
  const forces = on.map((date) => forceOn(state, within, pair, date));
  const [over, overLast] = [forces[0], forces.at(-1)].map((force) => overridingOn(state, list, force ?? null));
  const isAlike = JSON.stringify(over) === JSON.stringify(overLast);
  return {
    inForce: forces.map((force) => forceTold(force, pair.norm)).reduce(onBoth),
    binds: on.map((date) => bindsOn(state, within, pair, date)).reduce(onBoth),
    overriding: isAlike ? (over ?? null) : null,
    laws,
  };
}

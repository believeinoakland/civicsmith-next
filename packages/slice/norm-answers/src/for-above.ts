// What the packages above ask at once: several norms as they are read, those held from a determination on, what one said as
// it is named, the days an act may have been on, and what stands of each for the project.
import { parsePortionPath } from "@civicsmith/found-passages";
import { coversPart, type ListPart, samePart } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actHeld } from "./act.ts";
import { allCount, isGone, tellsProject } from "./counts.ts";
import {
  boundOn,
  daysBinding,
  daysInForce,
  eventDocuments,
  forceOn,
  forceTold,
  listOf,
  overDays,
  partOfDocuments,
  ruleDocuments,
  standsThen,
  stoodThen,
} from "./list.ts";
import { named } from "./named.ts";
import { markOf, note } from "./noted.ts";
import { eachNotedOf, notedOf } from "./noted-row.ts";
import { onceHeld } from "./once.ts";
import { ACT_DAYS, outcomeOf, partOf, RULE, type Working, workingOf } from "./outcome.ts";
import { bearingOnAny, documentsHad, normShown } from "./reading.ts";
import { isOpen } from "./removed.ts";
import { type Pair, pairNamed, pairNow, spellingsOf } from "./spelling.ts";
import { idOf, State } from "./state.ts";
import { lackingOuts } from "./statement.ts";
import { HAD } from "./tables.ts";
import { type ActDay, actDay, documentsIn, normTold, zoneOf } from "./then.ts";
import { accept, orNullText, readAs, refuse } from "./values.ts";

/** What a call names; or a portion that was held here and that nobody finds in its norm any more, as where the text went: it
 *  is read as one whose words can't be, for it is withheld from nobody. */
// canon:tnxf4b — The removal of cited material is never silent
function namedOrHeld(state: State, ctx: CallContext, of: C.ActAndNorm): ReturnType<typeof named> {
  const read = named(state, ctx, of);
  if (read.ok || read.code !== "portion_unknown") return read;
  const whole = named(state, ctx, { ...of, portion: null });
  const pair = pairFrom(state, of);
  const { norms, whole: all } = state.given;
  const isGone = pair.portion !== null && !portionOf(norms, all(), pair.norm, pair.portion).ok;
  const isHeld = spellingsOf(state, pair).some((one) => pairNamed(state, one) !== null);
  return whole.ok && isGone && isHeld ? accept({ eyes: whole.value.eyes, pair }) : read;
}
export const normsRead: typeof C.normsRead = (handle, ctx, of, within) => {
  const state = State.of(handle).during(within ?? ctx);
  const shown = (one: C.ActAndNorm): Outcome<C.NormRead, C.PairRefused, OffendingItems> => {
    const read = namedOrHeld(state, ctx, one);
    return read.ok ? accept(normShown(state, read.value.eyes, read.value.pair)) : read;
  };
  // The packages above read the whole record's again and again for one page, and nothing is kept for that call.
  if (ctx !== state.given.whole()) return of.map(shown);
  return of.map((one) => onceHeld(state, `whole ${canonicalJson(one as unknown as JsonValue)}`, () => shown(one)));
};
/** A portion in its one spelling, `null` for the whole norm; one that isn't well formed is as it was given. */
const pairFrom = (state: State, of: C.ActAndNorm): Pair => {
  const path = of.portion === null ? null : parsePortionPath(of.portion);
  return pairNow(state, { ...of, portion: path?.ok ? path.path : of.portion });
};
export const keepNorms: typeof C.keepNorms = (handle, tx, of) => {
  const state = State.of(handle);
  const own = joinTransaction(tx, state.given.store);
  for (const one of of) {
    const pair = pairFrom(state, one);
    if (notedOf(state, pair) === null) note(state, own, pair, { by: null, did: false });
  }
};
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const noteNorms: typeof C.noteNorms = (handle, tx, of) => {
  const state = State.of(handle);
  const own = joinTransaction(tx, state.given.store);
  for (const one of of) note(state, own, pairFrom(state, one), { by: null, did: false });
};

/** Whether a norm may be named in a project by the documents its words lie in; one of which only the citation is held
 *  rests on none. */
function normCounts(state: State, { project, norm, portion }: Pair): boolean {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm);
  if (!held.ok) return false;
  const at = portion === null ? null : portionOf(norms, whole(), norm, portion);
  const words = at?.ok === true ? at.value.passage : held.value.passages;
  return allCount(state, null, project, documentsIn(words));
}
/** The day on which a norm is judged as it is named: the act's as the outcome has it, or, where no document that counts
 *  gives one, as the event does; of one that a paper which doesn't count dates, no day is known, for a refusal would tell of
 *  it. */
function dayNamed(state: State, pair: Pair): ActDay {
  const zone = zoneOf(state);
  const days = zone === null ? null : actHeld(state, null, pair, zone).days;
  if (days !== null) return days;
  return allCount(state, null, pair.project, eventDocuments(state, pair.event)) ? actDay(state, pair.event) : "undated";
}
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export const normNamed: typeof C.normNamed = (handle, ctx, of) => {
  const state = State.of(handle).during(ctx);
  const read = named(state, ctx, of);
  if (!read.ok) return read;
  const { pair } = read.value;
  const about = { items: [pair.norm] };
  if (!normCounts(state, pair)) return refuse("norm_unknown", about);
  const day = dayNamed(state, pair);
  const told = overDays(day === "undated" ? [] : daysInForce(state, pair, day), (date) => {
    const force = forceOn(state, null, pair, date);
    return force?.answer === "overridden" ? { reads: "no" } : forceTold(force, pair.norm);
  });
  if (told.reads === "no") return refuse("norm_not_in_force", about);
  return accept(normTold(state, ctx, pair, pair));
};
export const daysOfAct: typeof C.daysOfAct = (handle, event) => {
  const day = actDay(State.of(handle), event);
  return day === "undated" ? null : day;
};
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const actsHere: typeof C.actsHere = (handle, of, within) => {
  const state = State.of(handle).during(within ?? null);
  const zone = zoneOf(state);
  return of.map((one) => {
    // Whether it counts and is off turns on no zone; its days do, and without one none is known.
    const { days, off, documents } = actHeld(state, state.within, one, zone ?? "UTC");
    const counts = documents.length > 0;
    return { counts, days: zone === null ? null : days, off: counts && off };
  });
};
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const documentsCount: typeof C.documentsCount = (handle, project, of, within) => {
  const state = State.of(handle).during(within ?? null);
  return of.map((documents) => allCount(state, state.within, project, documents));
};

const BROKEN = "not_followed";
type Read = { readonly outcome: string | null; readonly part: ListPart | null };
/** Each part of a norm on which it reads as broken, by how it reads `now`, by what was noted last and by its history. One on
 *  which it came to read as followed since, or as asking nothing, is none, and stays none when nobody can tell of it any
 *  more, or its list asks about another part; it is one again once it reads as broken again. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
function partsBroken(state: State, pair: Pair, now: Read): readonly (ListPart | null)[] {
  const had = spellingsOf(state, pair)
    .flatMap((one) => state.rows(sql`SELECT outcome, part, from_at, until_at FROM ${HAD} WHERE pair = ${one}`))
    .map((row) => ({
      outcome: orNullText(row.outcome),
      part: row.part === null ? null : readAs<ListPart>(row.part),
      from: String(row.from_at),
      until: String(row.until_at),
    }));
  const noted = eachNotedOf(state, pair).map(({ outcome, part, since }) => ({
    outcome,
    part,
    from: since,
    until: null,
  }));
  const before = [...had, ...noted].sort((one, other) => (one.from < other.from ? -1 : one.from > other.from ? 1 : 0));
  // Of two acts found to be one, what the one read says nothing of the other, so only what it read afterwards does.
  const isStill = (one: (typeof before)[number]): boolean => {
    const { until } = one;
    const since = until === null ? [] : before.filter(({ from }) => from >= until);
    return ![...since, now].some(
      ({ outcome, part }) => (outcome === "followed" || outcome === "asked_nothing") && coversPart(part, one.part),
    );
  };
  const broken = [now, ...before.filter((one) => one.outcome === BROKEN && isStill(one)).toReversed()]
    .filter(({ outcome }) => outcome === BROKEN)
    .map(({ part }) => part);
  return broken.filter((part, at) => broken.findIndex((one) => samePart(one, part)) === at);
}
/** Whether the event, the office and the norm are held at all. */
const isPairHeld = ({ given: { time, entities, norms, whole } }: State, of: C.ActAndNorm): boolean =>
  eventOf(time, whole(), of.event).ok &&
  entityOf(entities, whole(), of.office).ok &&
  normOf(norms, whole(), of.norm as NormId).ok;
export const normsHeld: typeof C.normsHeld = (handle, of, within) => {
  const state = State.of(handle).during(within);
  const held = (one: C.ActAndNorm): C.NormHeld | null => {
    if (!isPairHeld(state, one)) return null;
    const pair = pairFrom(state, one);
    const working = workingOf(state, within, pair);
    const reads = outcomeOf(working);
    const part = partOf(working);
    const rests = [...new Set([pair.norm, ...bearingOnAny(working)])];
    return {
      reads,
      part,
      broken: partsBroken(state, pair, { outcome: reads, part }),
      noted: eachNotedOf(state, pair).map((one): C.NormHeld["noted"][number] => ({
        reads: one.outcome as C.NormHeld["reads"],
        part: one.part,
      })),
      rests: rests.map(idOf),
      rested: documentsHad(state, working).map(idOf),
      toldToAll: tellsProject(state, pair.project, rests),
      mark: markOf(state, working),
    };
  };
  return of.map((one) => onceHeld(state, `norm ${canonicalJson(one as unknown as JsonValue)}`, () => held(one)));
};

/** What of a norm that has a list nobody laid or left out, and what a removal holds. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
function lacking(state: State, working: Working): NonNullable<ReturnType<typeof C.stoodFor>>["lacks"] {
  if ("none" in working) return { unread: [], held: [], reasonsGone: [] };
  const parts = [...working.parts.values()];
  const { held: outs, reasonsGone } = lackingOuts(state, working);
  const holding = parts
    .filter((one) => one.held)
    .map(({ key, lost }) => ({
      question: key === ACT_DAYS || key === RULE ? "" : key,
      gone: lost.some((one) => isOpen(one) && isGone(state, one.document)),
    }));
  const held = new Map<string, boolean>();
  for (const { question, gone } of [...holding, ...outs]) held.set(question, held.get(question) === true || gone);
  return {
    unread: [...new Set(parts.flatMap(({ unread }) => unread))].sort().map(idOf),
    held: [...held].map(([question, gone]) => ({ question, gone })),
    reasonsGone,
  };
}
/** It is read by the days that what may go gives of the act, in the zone of the list's place where the norm has a list, and
 *  so as a statement's own is. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export const stoodFor: typeof C.stoodFor = (handle, of, mayGo, within) => {
  const state = State.of(handle).during(within);
  if (!isPairHeld(state, of)) return null;
  const pair = pairFrom(state, of);
  const list = listOf(state, within, pair);
  const zone = "none" in list ? zoneOf(state) : list.zone;
  const all = zone === null ? null : actHeld(state, within, pair, zone);
  const going = mayGo === null ? state : state.narrowed(mayGo);
  const days = mayGo === null || zone === null ? (all?.days ?? null) : actHeld(going, within, pair, zone).days;
  const asked = days === null ? [] : [...daysInForce(going, pair, days), ...daysBinding(going, pair, days)];
  const rests = ruleDocuments(state, within, pair, { list: { laws: [] }, shownBy: [] }, all?.days ?? null);
  const over = "none" in list ? null : standsThen(going, within, pair, list, days).overriding;
  return {
    ...stoodThen(going, within, pair, days),
    by: [...new Set(asked)].sort().map((date) => ({
      inForce: forceOn(going, within, pair, date) as C.NormThen["inForce"],
      binds: boundOn(going, within, pair, date) as C.NormThen["binds"],
    })),
    overriddenBy: over?.flatMap(({ law, citation }) => (law === null ? [citation] : [])) ?? null,
    rests: [...new Set([...rests, ...(all?.documents ?? [])])].sort().map(idOf),
    partOf: partOfDocuments(state, within, pair).map(idOf),
    lacks: lacking(state, workingOf(state, within, pair)),
  };
};

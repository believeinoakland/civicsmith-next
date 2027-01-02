// What the packages above ask at once: several norms as they are read, those held from a determination on, what one said as
// it is named, the days an act may have been on, and what stands of each for the project.
import { coversPart, type ListPart, samePart } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actHeld } from "./act.ts";
import { allCount, countsHere, isGone, ownSight, tellsProject } from "./counts.ts";
import { textAt } from "./found.ts";
import { isKeptFrom } from "./kept.ts";
import { knowsOf } from "./known.ts";
import {
  boundOn,
  daysBinding,
  daysInForce,
  eventDocuments,
  forceOn,
  forceTold,
  isWordless,
  listOf,
  overDays,
  partOfDocuments,
  ruleDocuments,
  standsThen,
  stoodThen,
} from "./list.ts";
import { named, namedOrHeld, pairFrom } from "./named.ts";
import { markOf, note } from "./noted.ts";
import { eachNotedOf, notedOf } from "./noted-row.ts";
import { onceHeld } from "./once.ts";
import { ACT_DAYS, outcomeOf, partOf, RULE, type Working, workingOf } from "./outcome.ts";
import { bearingOnAny, documentsHad, eachHad, normShown } from "./reading.ts";
import { isOpen } from "./removed.ts";
import { type Pair, spellingsOf } from "./spelling.ts";
import { idOf, State } from "./state.ts";
import { lackingOuts } from "./statement.ts";
import { CHANGED, HAD } from "./tables.ts";
import { type ActDay, actDay, documentsIn, normTold, zoneOf } from "./then.ts";
import { tiesUntold } from "./unread.ts";
import { accept, orNullText, readAs, refuse } from "./values.ts";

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

/** Whether a norm may be named in a project: it isn't kept from it, and the documents that its words lie in count there; one
 *  of which only the citation is held rests on none. */
function normCounts(state: State, { project, norm, portion }: Pair): boolean {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm);
  if (!held.ok || isKeptFrom(state, project, norm)) return false;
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

// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const wordsHeld: typeof C.wordsHeld = (handle, passage, within) =>
  textAt(State.of(handle).during(within ?? null), passage);

const BROKEN = "not_followed";
type Read = { readonly outcome: string | null; readonly part: ListPart | null };
/** Each part of a norm on which it reads as broken, by how it reads `now`, by what was noted last and by its history. One on
 *  which it came to read as followed since, or as asking nothing, is none, and stays none when nobody can tell of it any
 *  more, or its list asks about another part; it is one again once it reads as broken again. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
function partsBroken(state: State, pair: Pair, now: Read): readonly (ListPart | null)[] {
  const had = spellingsOf(state, pair)
    .flatMap((one) => state.rows(sql`SELECT outcome, part, from_at, until_at, of FROM ${HAD} WHERE pair = ${one}`))
    .map((row) => ({
      outcome: orNullText(row.outcome),
      part: row.part === null ? null : readAs<ListPart>(row.part),
      from: String(row.from_at),
      until: String(row.until_at),
      of: row.of === null ? null : readAs<readonly string[]>(row.of),
    }));
  const noted = eachNotedOf(state, pair).map(({ outcome, part, since, of }) => ({
    outcome,
    part,
    from: since,
    until: null,
    of,
  }));
  // What was read while another event was one with this, and is parted from it by now, may be that one's.
  const spelled = new Set(spellingsOf(state, pair));
  const isOwn = ({ of }: { readonly of: readonly string[] | null }) => of?.every((one) => spelled.has(one)) !== false;
  const before = [...had, ...noted]
    .filter(isOwn)
    .sort((one, other) => (one.from < other.from ? -1 : one.from > other.from ? 1 : 0));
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
    const own = ownSight(state, pair.project);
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
      toldToAll:
        tellsProject(state, pair.project, rests) &&
        knowsOf(state, own, pair) &&
        tiesUntold(state, own, working).unread.size === 0,
      mark: markOf(state, working),
    };
  };
  return of.map((one) => onceHeld(state, `norm ${canonicalJson(one as unknown as JsonValue)}`, () => held(one)));
};

/** Whether the norm reads undetermined now by a paper that was removed for good: something that the outcome waits for is
 *  held by one. What else it waits for, an unread paper or a member's word, doesn't bring the outcome back while that is so.
 *  Of a norm that has no list now no such thing is worked out, and the papers that it rested on are asked; but where its
 *  words are held still and only can't be read, that alone keeps it from being known, and may come back. */
// canon:tnxf4b — The removal of cited material is never silent
function fellByGone(state: State, working: Working, { documents }: ReturnType<typeof eachHad>[number]): boolean {
  const isAway = (one: string): boolean => isGone(state, one);
  if ("none" in working)
    return (working.none !== "words_unread" || isWordless(state, working.pair)) && documents.some(isAway);
  const states = working.worked?.states;
  const missing = states?.is === "undetermined" ? states.missing : [];
  return missing
    .flatMap(({ needs }) => (typeof needs === "object" && "question" in needs ? [needs.question] : [ACT_DAYS, RULE]))
    .some((key) => {
      const part = working.parts.get(key);
      return part?.held === true && part.lost.some((one) => isOpen(one) && isAway(one.document));
    });
}
/** Whether an outcome came to be another only by a paper that can't be read, or doesn't count for now: what made it another
 *  still waits for one that is unread, or is held by one that went. Of a norm that has no list now no such thing is worked
 *  out, and the papers that it rested on are asked. */
function fellByPaper(state: State, working: Working, { had, documents }: ReturnType<typeof eachHad>[number]): boolean {
  if ("none" in working) {
    const { project } = working.pair;
    // Words that the record holds no more, as of a provision that was withdrawn, don't come back by being read.
    const isUnread = working.none === "words_unread" && !isWordless(state, working.pair);
    return isUnread || documents.some((one) => !countsHere(state, null, project, one));
  }
  if (working.act.unread === true) return true;
  return [...had.by.map(({ question }) => question), ACT_DAYS, RULE].some((key) => {
    const part = working.parts.get(key);
    return part !== undefined && (part.held || part.unread.length > 0);
  });
}
type Had = ReturnType<typeof eachHad>[number];
const lastOf = (all: readonly Had[]): Had | null =>
  all.reduce<Had | null>((last, one) => (last === null || one.had.until > last.had.until ? one : last), null);
/** Whether the norm reads one way or the other, of whichever part. */
const isSettled = ({ outcome }: Read): boolean =>
  outcome === BROKEN || outcome === "followed" || outcome === "asked_nothing";
/** What was shown otherwise since is what stood last, and how that went is asked then: else a paper unread afterwards would
 *  be told as what the earlier change did. That a rule was broken says so of the whole and of that part alone; and where
 *  the norm reads one way or the other now, of another part, no paper that is away keeps it from being known. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8ghvb1 — Undetermined is a first-class answer
export const outcomeFell: typeof C.outcomeFell = (handle, of, stated, within) => {
  const state = State.of(handle).during(within);
  if (!isPairHeld(state, of)) return null;
  const pair = pairFrom(state, of);
  const isStated = (one: Read): boolean => one.outcome === stated.outcome && samePart(one.part, stated.part);
  const isShown = ({ outcome, part }: Read): boolean =>
    outcome === BROKEN
      ? stated.part === null || samePart(part, stated.part)
      : (outcome === "followed" || outcome === "asked_nothing") && coversPart(part, stated.part);
  const working = workingOf(state, within, pair);
  const now: Read = { outcome: outcomeOf(working), part: partOf(working) };
  if (isStated(now)) return null;
  if (eachNotedOf(state, pair).some((one) => isStated(one) || (isShown(one) && !isShown(now)))) return null;
  const spelled = new Set(spellingsOf(state, pair));
  const own = eachHad(state, pair).filter(({ pairs }) => pairs.every((one) => spelled.has(one)));
  const stood = lastOf(own.filter(({ had }) => isStated(had)));
  if (stood === null) return null;
  const later = own.filter(({ had }) => had.from >= stood.had.until && isShown(had));
  const fell = (isShown(now) ? null : lastOf(later)) ?? stood;
  const since = fell.had.until;
  // Asked first, since what was removed for good leaves it so whatever else is read, laid or agreed to since.
  if (!isSettled(now) && fellByGone(state, working, fell)) return { since, by: "gone" };
  const byMember = state.row(
    sql`SELECT 1 AS one FROM ${CHANGED} WHERE pair = ${fell.pairs[0]} AND at = ${since} AND did = 'restated' AND had = ${fell.had.outcome} AND by_actor IS NOT NULL LIMIT 1`,
  );
  if (byMember !== null) return { since, by: "moved" };
  if (!isSettled(now) && fellByPaper(state, working, fell)) return { since, by: "paper" };
  return { since, by: fell.had.moved === "list" ? "list" : "moved" };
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

// Candidates as they are read: one whole, those that meet what is asked, and what was done on one.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { aboutRead, isInKept, isOf } from "./about.ts";
import {
  type Act,
  type Candidate,
  candidateRead,
  candidateSeen,
  evidenceOf,
  isNoConflict,
  joinedShown,
  joiningSeen,
  removedSeen,
  type Standing,
  type Stretch,
  seesWhole,
  standingOf,
  textsOf,
} from "./candidate.ts";
import { factsOn } from "./facts.ts";
import { actsTold, tellingTo } from "./free-words.ts";
import { isGone } from "./given-way.ts";
import { holdersOfBoth } from "./holders.ts";
import { CONTRADICTION_PAGE_MAX, DAY_MS } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { batches } from "./pages.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { asideOn, recommendedOn, shownRecommendation } from "./recommendations.ts";
import { isUnstated, Stated } from "./shown.ts";
import { pairKey } from "./sides.ts";
import { Eyes } from "./sight.ts";
import type { ContradictionState } from "./state.ts";
import { CANDIDATE } from "./tables.ts";
import { askingsOf } from "./unseen.ts";
import { asData, idOf, limitOf } from "./values.ts";

/** Whether the call may see what was given to show a difference. */
function seesEvidence(eyes: Eyes, evidence: C.Evidence): boolean {
  if ("passage" in evidence) return eyes.thing(evidence.passage.document);
  // A fact stated elsewhere than in a side, as how settled an amount is may be, is told to who sees what states it.
  if ("fact" in evidence)
    return [evidence.fact.a, evidence.fact.b].every(
      (one) =>
        !("from" in one) || wholeRestriction(eyes.state.given.record, idOf(one.from)) === null || eyes.thing(one.from),
    );
  return !("question" in evidence) || eyes.thing(evidence.question);
}

/** How a member said two sides differ, as the call may see what shows it. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
export function differenceOf(eyes: Eyes, { act, by, at, said }: Act, shown: boolean): C.Difference {
  const { state } = eyes;
  const { words, a, b } = textsOf(state, act);
  const respects = (said.respects ?? []).map(({ respect, accepted }): C.RespectSaid => {
    const given = evidenceOf(state, act, respect).map(({ evidence }) => evidence);
    const seen = given.filter((one) => seesEvidence(eyes, one));
    return { respect, accepted, shownBy: asData(seen), withheld: seen.length < given.length };
  });
  return { respects, words, said: { a, b }, shown, by, at };
}

/** What a conflict turned out to be, `null` while it stands. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
export function resolvedOf(eyes: Eyes, { state: stands, decided, shown }: Standing): C.Resolved | null {
  if (stands !== "resolved" || decided === null) return null;
  const { act, by, at, question, said } = decided;
  const { words, a, b } = textsOf(eyes.state, act);
  const whose = { by, at, question };
  if (said.respects !== undefined) return { kind: "differ", difference: differenceOf(eyes, decided, shown), ...whose };
  if (said.wrong !== undefined)
    return { kind: "corrected", wrong: said.wrong, reason: words, error: said.error ?? null, ...whose };
  switch (said.turnedOut) {
    case "two_opinions":
      return { kind: "two_opinions", said: { a, b }, ...whose };
    case "obligation_against_act":
      return { kind: "obligation_against_act", obligation: said.obligation ?? "a", ...whose };
    case "conflict_of_norms":
      return { kind: "conflict_of_norms", reconciledBy: said.reconciledBy ?? null, ...whose };
    case "reversal":
    case "irreconcilable":
      return { kind: said.turnedOut, ...whose };
    default:
      throw new TypeError("contradiction: a candidate was resolved by an act that says no kind");
  }
}

/** The words of a side that were gone by, or `null` where other words stand there now, as a rule's do once its document
 *  was read otherwise. */
// canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
function quotedIn(words: string | null, [from, to, digest]: Stretch): string | null {
  const quoted = words?.slice(from, to) ?? null;
  return quoted !== null && sha256(quoted) === digest ? quoted : null;
}
/** Who raised a candidate, and the words of each side that were gone by, where both stand still and none was read in a
 *  file that gave way since. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
function raisedOf(eyes: Eyes, one: Candidate): C.Raised {
  const { state } = eyes;
  const isOld = [one.a, one.b].some((side) => {
    const document = eyes.whole.documentOf(side);
    return document !== null && isGone(state, document, one.at);
  });
  const quoted = isOld ? null : one.quoted;
  const [a, b] =
    quoted === null
      ? [null, null]
      : [quotedIn(eyes.words(one.a).words, quoted.a), quotedIn(eyes.words(one.b).words, quoted.b)];
  const words = a === null || b === null ? null : { a, b };
  const raised = { at: one.at, reason: tellingTo(eyes).why(one), quoted: words };
  if (!one.machine) return { ...raised, by: "member", member: one.by };
  const label = one.label === "world" || one.label === "record" ? one.label : "undetermined";
  return { ...raised, by: "machine", label };
}

/** The projects a duty waits for that the caller may learn of. */
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
const waitsFor = (eyes: Eyes, one: Candidate, { weight, state }: Standing): C.CandidateShown["waitsFor"] =>
  weight !== "duty" || state === "resolved"
    ? []
    : holdersOfBoth(eyes.whole, one.a, one.b)
        .map(({ project }) => project)
        .filter((project) => eyes.learnsOf(project));

// canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
// canon:7016j9 — Six forms present a contradiction, one per purpose
export async function shownOf(stated: Stated, one: Candidate, standing = standingOf(stated.eyes, one)) {
  const { eyes } = stated;
  const { state } = eyes;
  const { taken, decided, madeDuty } = standing;
  const said = madeDuty?.did === "said_to_conflict" ? madeDuty : null;
  const joined = joiningSeen(eyes, one);
  const shown: C.CandidateShown = {
    candidate: one.id,
    joined: joined === null ? null : joinedShown(joined),
    raised: raisedOf(eyes, one),
    saidToConflict: said === null ? null : { by: said.by, at: said.at, reason: textsOf(state, said.act).words },
    a: await stated.side(one.a),
    b: await stated.side(one.b),
    held: { a: eyes.isHeld(one.a), b: eyes.isHeld(one.b) },
    weight: standing.weight,
    state: standing.state,
    difference: decided?.said.respects === undefined ? null : differenceOf(eyes, decided, standing.shown),
    resolved: asData(resolvedOf(eyes, standing)),
    takenUp: taken === null ? null : { question: taken.question, by: taken.by, at: taken.at },
    dismissed:
      standing.state !== "dismissed" || decided === null
        ? null
        : {
            as: decided.said.as ?? "not_same_matter",
            words: textsOf(state, decided.act).words,
            by: decided.by,
            at: decided.at,
          },
    recommended:
      standing.state === "open" || (standing.state === "explained" && taken === null)
        ? recommendedOn(eyes, one).map(shownRecommendation)
        : [],
    // What a member set aside is no machine's to draw on.
    setAside: eyes.ctx.class === "interface" ? asData(asideOn(eyes, one)) : [],
    facts: await factsOn(stated, one.a, one.b),
    waitsFor: waitsFor(eyes, one, standing),
    removed: removedSeen(eyes, one.id, standing.acts),
    asking: askingsOf(eyes, one),
    firstActOpens: one.hides,
  };
  return shown;
}

export async function readRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string },
): Answer<C.CandidateShown, ArgumentsMalformed | C.CandidateUnknown> {
  const eyes = new Eyes(state, ctx);
  const one = candidateSeen(eyes, args.candidate);
  return one === null ? refuse("candidate_unknown") : accept(await shownOf(new Stated(eyes), one));
}

// ---- lists ----

/** Every candidate that gave way to none, newest first, from before the one of that order. */
export const newestFirst = (state: ContradictionState, before: number): Generator<Row> =>
  batches(before, (from) =>
    state.rows(sql`SELECT * FROM ${CANDIDATE} WHERE n < ${from} AND gave_way = 0 ORDER BY n DESC LIMIT 200`),
  );

/** Past every day a document can state. */
const UNDATED = 2 ** 40;
/** The day of the earlier of the two dates the sides' documents state, in days from the year 0; those with none last. */
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
async function dayOf(stated: Stated, one: Candidate): Promise<number> {
  const days: number[] = [];
  for (const document of [stated.eyes.documentOf(one.a), stated.eyes.documentOf(one.b)]) {
    const date = document === null ? null : await stated.date(document);
    if (date === null || isUnstated(date)) continue;
    const day = Date.parse(/^\d{4}(-\d{2}){0,2}/.exec(date.value.value)?.[0] ?? "");
    if (!Number.isNaN(day)) days.push(Math.floor(day / DAY_MS) + 1_000_000);
  }
  return days.length === 0 ? UNDATED : Math.min(...days);
}

type Place = { readonly day: number; readonly n: number };
/** The position after an item: its order, and, where a list goes by date, its day before it. */
const placed = (state: ContradictionState, list: string, { day, n }: Place, byDay: boolean): string =>
  `${byDay ? positionAt(state, [list, "day"], day) : ""}${positionAt(state, [list], n)}`;
function placeOf(
  state: ContradictionState,
  list: string,
  position: string | null,
  byDay: boolean,
): Judged<Place | null, C.PositionMalformed> {
  if (position === null) return accept(null);
  const split = byDay ? position.length / 2 : 0;
  const n = orderAfter(state, [list], position.slice(split), 0);
  const day = byDay ? orderAfter(state, [list, "day"], position.slice(0, split), 0) : accept(0);
  return n.ok && day.ok ? accept({ day: day.value, n: n.value }) : refuse("position_malformed");
}

// canon:gmn2hs — A candidate is shown only to a member who may see both sides
// canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
// canon:6yqdpr — "No candidates" is never printed bare
// canon:m3nb22 — A count is a disclosure
export async function listRun(
  state: ContradictionState,
  ctx: CallContext,
  args: {
    readonly about: C.AboutAsked | null;
    readonly weights: readonly C.Weight[] | null;
    readonly states: readonly C.CandidateState[] | null;
    readonly order: "newest" | "stated_date";
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<
  C.ContradictionPage<C.CandidateShown> & {
    readonly noConflict: { readonly precision: number; readonly unrelated: number };
    readonly none: C.NoneShown | null;
    readonly membersOnly?: true;
  },
  ArgumentsMalformed | C.AboutUnknown | C.PositionMalformed
> {
  const eyes = new Eyes(state, ctx);
  const about = aboutRead(eyes, args.about);
  if (!about.ok) return refuse("about_unknown");
  const byDay = args.order === "stated_date";
  const list = `candidates ${args.order}`;
  const from = placeOf(state, list, args.after, byDay);
  if (!from.ok) return from;

  const stated = new Stated(eyes);
  const noConflict = { precision: 0, unrelated: 0 };
  const met: { readonly one: Candidate; readonly standing: Standing; readonly day: number }[] = [];
  /** The pairs judged on all of their text to be no conflict: one given before on a part of it counts no more. */
  const whole = new Set<string>();
  let judged = 0;
  for (const row of newestFirst(state, Number.MAX_SAFE_INTEGER)) {
    const one = candidateRead(state, row);
    if (!seesWhole(eyes, one)) continue;
    if (!isOf(eyes, about.value, { ...one, through: joiningSeen(eyes, one)?.through ?? null })) continue;
    judged += 1;
    if (isNoConflict(one)) {
      const pair = pairKey(one.a, one.b);
      if (whole.has(pair)) continue;
      if (!one.inPart) whole.add(pair);
      noConflict[one.label === "precision" ? "precision" : "unrelated"] += 1;
      continue;
    }
    const standing = standingOf(eyes, one);
    if (args.weights !== null && !args.weights.includes(standing.weight)) continue;
    if (args.states !== null && !args.states.includes(standing.state)) continue;
    met.push({ one, standing, day: byDay ? await dayOf(stated, one) : 0 });
  }
  met.sort((one, other) => one.day - other.day || other.one.n - one.one.n);
  const { value: after } = from;
  const isAfter = ({ one, day }: (typeof met)[number]): boolean =>
    after === null || day > after.day || (day === after.day && one.n < after.n);
  const rest = met.filter(isAfter);
  const page = rest.slice(0, limitOf(args.limit, CONTRADICTION_PAGE_MAX));
  const items: C.CandidateShown[] = [];
  for (const { one, standing } of page) items.push(await shownOf(stated, one, standing));
  const last = page.at(-1);
  const next =
    last === undefined || rest.length === page.length
      ? null
      : placed(state, list, { day: last.day, n: last.one.n }, byDay);
  const none = items.length > 0 || after !== null ? null : judged === 0 ? "none_judged" : "none_asked_for";
  return accept({ items, next, noConflict, none, ...(isInKept(eyes, about.value) && { membersOnly: true }) });
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function historyRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly candidate: string; readonly after: string | null; readonly limit: number },
): Answer<C.ContradictionPage<C.CandidateAct>, ArgumentsMalformed | C.CandidateUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const one = candidateSeen(eyes, args.candidate);
  if (one === null) return refuse("candidate_unknown");
  const list = ["history", one.id];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(args.limit, CONTRADICTION_PAGE_MAX);
  // The raising is the oldest, below every act.
  const acts = actsTold(eyes, one).filter(({ n }) => n < from.value);
  const raised = { n: 0, act: rawAct(one), did: "raised", by: one.by, at: one.at } as const;
  const all = [
    ...acts.map(({ n, act, did, by, at, isWordTold }) => ({
      ...{ n, act, did, by, at, words: isWordTold ? textsOf(state, act).words : null },
    })),
    // Here a machine that gave no reason wrote nothing.
    ...(from.value > 0 ? [{ ...raised, words: tellingTo(eyes).why(one) || null }] : []),
  ];
  const page = all.slice(0, most);
  const last = page.at(-1);
  const items = page.map(({ n: _, ...act }): C.CandidateAct => act);
  return accept({
    items,
    next: last === undefined || page.length === all.length ? null : positionAt(state, list, last.n),
  });
}
/** The raising of a candidate as an act: it is named by the candidate, whose words `{ raised: true }` expunges. */
const rawAct = (one: Candidate) => sha256(one.id);

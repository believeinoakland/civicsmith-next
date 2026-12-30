// The ops that look, and what the packages above are told of one version.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Question, questionOf, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { restingOn } from "@civicsmith/slice-question-reading";
import type { UnderstandingPage } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { basesOf, legsOf } from "./bases.ts";
import { questionsApart } from "./calculations.ts";
import { causeId } from "./causes.ts";
import { actRead, actsOn, closedShown, seenNow } from "./closed.ts";
import { idsOf, isTold, shown } from "./found.ts";
import { since } from "./heard.ts";
import { looks, movedSince, type Place, placeFor, placeOf, placesAfter } from "./met.ts";
import { type Look, lookAt, narrowed, Reading } from "./reading.ts";
import { isDrawnOnBy, isFinding, orderIn, positionAfter, projectRefused } from "./sight.ts";
import { State } from "./state.ts";
import { unseenMove } from "./unseen.ts";
import { accept, limitOf, PAGE_MAX, refuse } from "./values.ts";
import { besideWent } from "./went.ts";

/** A look as the call reads it: the one place where what it may not be told of leaves, cause by cause. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function toldOf({ state, ctx }: Reading, { question, causes, unread }: Look): C.Reevaluation {
  const all = new Map<string, C.Unread>();
  for (const one of unread) {
    if (one.of === "edition") all.set(`${one.edition.case}/${one.edition.edition}`, { edition: one.edition });
    else if (one.leg.seen) all.set(one.leg.leg, { leg: one.leg.leg, target: one.leg.target });
  }
  return {
    question: question.id,
    causes: besideWent(state, ctx, causes.filter(isTold).map(shown)),
    unread: [...all.values()],
  };
}

export async function reevaluationOfRun(
  state: State,
  ctx: CallContext,
  args: { readonly question: string },
): Promise<
  Outcome<C.Reevaluation & { readonly closed: readonly C.CauseClosed[] }, "question_unknown" | "question_divided">
> {
  const reading = new Reading(state, ctx);
  const look = await lookAt(reading, args.question);
  if (!look.ok) return look;
  const { question, legs } = look.value;
  return accept({ ...toldOf(reading, look.value), closed: await closedShown(state, ctx, question.id, legs) });
}

/** A look at one version of a question, or at its live basis. */
async function lookAtOne(reading: Reading, question: string, version: string | null) {
  // An edition speaks for one version, and never for the live basis.
  const look = await lookAt(reading, question, version === null ? "basis" : "whole");
  if (!look.ok) return look;
  const itself = (about: string | null) => about !== null && about === version;
  return accept(narrowed(look.value, { through: (leg) => leg.version === version, itself }));
}
export const causesOn: typeof C.causesOn = async (handle, ctx, question, version) => {
  const reading = new Reading(State.of(handle), ctx);
  const look = await lookAtOne(reading, question, version);
  return look.ok ? accept(toldOf(reading, look.value)) : look;
};
export const causesOnEach: typeof C.causesOnEach = async (handle, ctx, questions) => {
  const reading = new Reading(State.of(handle), ctx);
  const each: (C.Reevaluation | null)[] = [];
  for (const question of questions) {
    const look = await lookAtOne(reading, question, null);
    each.push(look.ok ? toldOf(reading, look.value) : null);
  }
  return each;
};
export const causesStanding: typeof C.causesStanding = async (handle, ctx, questions) => {
  const state = State.of(handle);
  const reading = new Reading(state, ctx);
  const each: (readonly C.CauseId[])[] = [];
  for (const question of questions) {
    const look = await lookAtOne(reading, question, null);
    if (!look.ok) each.push([]);
    else {
      const { causes, unseen } = look.value;
      const { id } = look.value.question;
      const others = unseen.flatMap(({ thing, since }) =>
        since === null ? [] : [causeId(id, "found_wrong_unseen", thing, unseenMove(state, id, { thing, since }))],
      );
      each.push([...new Set([...causes.map(({ cause }) => cause), ...others])]);
    }
  }
  return each;
};

// ---- the lists ----

/** How many questions a page of the list looks at before all others: those under which something moved, and which no look
 *  has met yet, the latest first, since the consumer brings in the rest as it looks at each; and then those on a
 *  calculation that may stand otherwise to another reader, whose place would tell of it. */
const MOVED_A_PAGE = 200;

type Listed = Place & { readonly found: C.Reevaluation };
/** Whether one place comes before another in a list, the newest move first. */
const comesBefore = (one: Place, other: Place): boolean =>
  one.newest !== other.newest ? one.newest > other.newest : one.question < other.question;
/** Before every place. */
const START: Place = { newest: Number.MAX_SAFE_INTEGER, question: "" };

/** The finding a call may see by an id, of those a project draws on where one is named. */
function findingOf(state: State, ctx: CallContext, id: string, project: string | null): Question | null {
  const asked = questionOf(state.given.inquiries, ctx, id);
  if (!asked.ok || !isFinding(state, ctx, asked.value)) return null;
  return project === null || isDrawnOnBy(state, id, project) ? asked.value : null;
}
/** The earliest time at which any finding the call may see was last looked at whole; `null` while one was not yet, one
 *  the consumer hasn't heard of among them. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
function asOfNow(state: State, ctx: CallContext, project: string | null): Instant | null {
  const known = looks(state);
  const held = new Set(known.map(({ question }) => question));
  const told = since(state, "questions", (after) => {
    const { changes, next } = questionsChangedAfter(state.given.inquiries, after, PAGE_MAX);
    return { items: changes, next };
  });
  const unheard = new Set<string>(told.map(({ question }) => question).filter((question) => !held.has(question)));
  if ([...unheard].some((question) => findingOf(state, ctx, question, project) !== null)) return null;
  const first = known.find(({ question }) => findingOf(state, ctx, question, project) !== null);
  return first === undefined ? state.instant() : first.at;
}

export async function reevaluationsRun(
  state: State,
  ctx: CallContext,
  { project, after, limit }: { readonly project: string | null; readonly after: string | null; readonly limit: number },
): Promise<
  Outcome<
    UnderstandingPage<C.Reevaluation> & { readonly asOf: Instant | null },
    "project_absent" | "not_a_participant" | "not_joined" | "position_malformed"
  >
> {
  const refused = project === null ? null : projectRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  const list = `reevaluations of ${project ?? ""}`;
  const given = after === null ? null : orderIn(state, list, after);
  if (given !== null && !given.ok) return given;
  const from: Place = given === null ? START : { newest: Number(given.value[0]), question: String(given.value[1]) };
  const asOf = asOfNow(state, ctx, project);
  const reading = new Reading(state, ctx);
  const looked = new Map<string, C.Reevaluation | null>();
  const foundOn = async (id: string): Promise<C.Reevaluation | null> => {
    const known = looked.get(id);
    if (known !== undefined) return known;
    const look = findingOf(state, ctx, id, project) === null ? null : await lookAt(reading, id);
    const found = look === null || !look.ok ? null : toldOf(reading, look.value);
    const told = found === null || (found.causes.length === 0 && found.unread.length === 0) ? null : found;
    looked.set(id, told);
    return told;
  };
  const newestOf = ({ causes }: C.Reevaluation): number => placeOf(causes[0]?.since ?? null);
  // What moved since the last look at a question lies nowhere yet, and what differs from reader to reader lies nowhere for
  // all, so those are looked at first, and laid among the others by what is found.
  const moved: Listed[] = [];
  const isMoved = new Set<string>();
  for (const question of [...movedSince(state), ...questionsApart(state)]) {
    if (isMoved.size === MOVED_A_PAGE) break;
    if (isMoved.has(question) || findingOf(state, ctx, question, project) === null) continue;
    isMoved.add(question);
    const found = await foundOn(question);
    if (found !== null) moved.push({ question, newest: newestOf(found), found });
  }
  const most = limitOf(limit, PAGE_MAX);
  const rest = moved.filter((one) => comesBefore(from, one)).sort((one, other) => (comesBefore(one, other) ? -1 : 1));
  const items: Listed[] = [];
  // One more than the page holds says whether another follows.
  const isFull = () => items.length > most;
  let last = from;
  for (let places = placesAfter(state, last, PAGE_MAX); places.length > 0 && !isFull(); ) {
    for (const place of places) {
      last = place;
      while (!isFull() && rest[0] !== undefined && comesBefore(rest[0], place)) items.push(rest.shift() as Listed);
      if (isFull()) break;
      const found = isMoved.has(place.question) ? null : await foundOn(place.question);
      if (found !== null && placeFor(state, place.question, newestOf(found)) === place.newest)
        items.push({ ...place, found });
    }
    places = placesAfter(state, last, PAGE_MAX);
  }
  items.push(...rest);
  const shown = items.slice(0, most);
  const end = shown.at(-1);
  const next =
    items.length > most && end !== undefined ? positionAfter(state, list, [String(end.newest), end.question]) : null;
  return accept({ items: shown.map(({ found }) => found), next, asOf });
}

/** The questions the call may see that rest on something now, in the order of their ids. */
async function restingNow(state: State, ctx: CallContext, on: string): Promise<readonly string[]> {
  const all = new Set<string>();
  let after: string | null = null;
  do {
    const page: Awaited<ReturnType<typeof ask>> = await ask(after);
    for (const { question, live } of page.items) if (live) all.add(question);
    after = page.next;
  } while (after !== null);
  return [...all].sort();
  async function ask(from: string | null) {
    const page = await call(state.given.ops, ctx, restingOn, { on, after: from, limit: PAGE_MAX });
    if (!page.ok) throw new TypeError(`reevaluation: what rests on something was refused (${page.code})`);
    return page.value;
  }
}
export async function reachedFromRun(
  state: State,
  ctx: CallContext,
  { target, after, limit }: { readonly target: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<UnderstandingPage<C.Reevaluation>, "position_malformed">> {
  const list = `reached from ${target}`;
  const from = after === null ? null : orderIn(state, list, after);
  if (from !== null && !from.ok) return from;
  const past = from === null ? null : String(from.value[0]);
  const rest = (await restingNow(state, ctx, target)).filter((id) => past === null || id > past);
  const items: C.Reevaluation[] = [];
  const most = limitOf(limit, PAGE_MAX);
  const reading = new Reading(state, ctx);
  for (const id of rest) {
    const look = await lookAt(reading, id);
    if (!look.ok) continue;
    if (items.length === most)
      return accept({ items, next: positionAfter(state, list, [items.at(-1)?.question ?? null]) });
    const through = (leg: Look["legs"][number]) => idsOf(leg.target).includes(target);
    items.push(toldOf(reading, narrowed(look.value, { through, itself: () => false })));
  }
  return accept({ items, next: null });
}

// ---- every note kept ----

export async function reevaluationWordsRun(
  state: State,
  ctx: CallContext,
  { question, after, limit }: { readonly question: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<UnderstandingPage<C.ReevaluationWordsKept>, "question_unknown" | "position_malformed">> {
  const asked = questionOf(state.given.inquiries, ctx, question);
  if (!asked.ok) return refuse("question_unknown");
  const { id } = asked.value;
  const list = `words on ${id}`;
  const from = after === null ? null : orderIn(state, list, after);
  if (from !== null && !from.ok) return from;
  const bases = basesOf(state, ctx, id as Id<string>);
  if (!bases.ok) return bases;
  const now = seenNow(legsOf(bases.value));
  const items: C.ReevaluationWordsKept[] = [];
  const most = limitOf(limit, PAGE_MAX);
  for (const act of actsOn(state, id, from === null ? null : String(from.value[0]))) {
    const read = await actRead(state, ctx, act, now);
    if (read === null) continue;
    if (items.length === most)
      return accept({ items, next: positionAfter(state, list, [items.at(-1)?.written.act ?? null]) });
    items.push({ written: read.note, by: read.by, at: read.at });
  }
  return accept({ items, next: null });
}

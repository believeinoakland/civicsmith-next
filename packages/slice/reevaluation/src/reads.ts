// The ops that look, and what the packages above are told of one version.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Question, questionOf, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { restingOn } from "@civicsmith/slice-question-reading";
import type { UnderstandingPage } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { basesOf, legsOf } from "./bases.ts";
import { actRead, actsOn, closedShown, seenNow } from "./closed.ts";
import { idsOf, isTold, shown } from "./found.ts";
import { since } from "./heard.ts";
import { looks, mayStand } from "./met.ts";
import { type Look, lookAt, narrowed, Reading } from "./reading.ts";
import { isDrawnOnBy, isFinding, orderIn, positionAfter, projectRefused } from "./sight.ts";
import { State } from "./state.ts";
import { accept, limitOf, PAGE_MAX, refuse } from "./values.ts";

/** A look as the call reads it: the one place where what it may not be told of leaves, cause by cause. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function toldOf({ question, causes, unread }: Look): C.Reevaluation {
  const all = new Map<string, C.Unread>();
  for (const one of unread) {
    if (one.of === "edition") all.set(`${one.edition.case}/${one.edition.edition}`, { edition: one.edition });
    else if (one.leg.seen) all.set(one.leg.leg, { leg: one.leg.leg, target: one.leg.target });
  }
  return { question: question.id, causes: causes.filter(isTold).map(shown), unread: [...all.values()] };
}

export async function reevaluationOfRun(
  state: State,
  ctx: CallContext,
  args: { readonly question: string },
): Promise<
  Outcome<C.Reevaluation & { readonly closed: readonly C.CauseClosed[] }, "question_unknown" | "question_divided">
> {
  const look = await lookAt(new Reading(state, ctx), args.question);
  if (!look.ok) return look;
  const { question, legs } = look.value;
  return accept({ ...toldOf(look.value), closed: await closedShown(state, ctx, question.id, legs) });
}

export const causesOn: typeof C.causesOn = async (handle, ctx, question, version) => {
  const look = await lookAt(new Reading(State.of(handle), ctx), question);
  if (!look.ok) return look;
  // An edition speaks for one version, and never for the live basis.
  const itself = (about: string | null) => about !== null && about === version;
  return accept(toldOf(narrowed(look.value, { through: (leg) => leg.version === version, itself })));
};

// ---- the lists ----

type Listed = { readonly found: C.Reevaluation; readonly newest: Instant | null };
/** Where a finding stands in the list, the newest move first: one whose newest has no date before all that have one. */
const orders = (one: Listed, [at, question]: readonly (string | null)[]): number => {
  if (one.newest !== at) {
    if (one.newest === null || at === null || at === undefined) return one.newest === null ? -1 : 1;
    return Date.parse(one.newest) > Date.parse(at) ? -1 : 1;
  }
  return one.found.question === question ? 0 : one.found.question < String(question) ? -1 : 1;
};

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
  const from = after === null ? null : orderIn(state, list, after);
  if (from !== null && !from.ok) return from;
  const asOf = asOfNow(state, ctx, project);
  const all: Listed[] = [];
  const reading = new Reading(state, ctx);
  for (const id of mayStand(state)) {
    if (findingOf(state, ctx, id, project) === null) continue;
    const look = await lookAt(reading, id);
    if (!look.ok) continue;
    const found = toldOf(look.value);
    if (found.causes.length > 0 || found.unread.length > 0) all.push({ found, newest: found.causes[0]?.since ?? null });
  }
  const order = ({ newest, found }: Listed) => [newest, found.question];
  const rest = all
    .filter((one) => from === null || orders(one, from.value) > 0)
    .sort((one, other) => orders(one, order(other)));
  const items = rest.slice(0, limitOf(limit, PAGE_MAX));
  const last = items.at(-1);
  const next = rest.length > items.length && last !== undefined ? positionAfter(state, list, order(last)) : null;
  return accept({ items: items.map(({ found }) => found), next, asOf });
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
    items.push(toldOf(narrowed(look.value, { through, itself: () => false })));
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

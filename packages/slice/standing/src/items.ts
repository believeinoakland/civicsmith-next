// What a question's member is told in their queue, worked out at each read from what the looks found and how they came
// out: something turned up; the assistant read it; and a question that needs its member.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemCase,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { StandingFoundCode, StandingNeedsCode, StandingReadCode } from "../contract.ts";
import { changeStanding, readStanding, standingNews, stopStanding, TARGET } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { type NewsSeen, newsAfter, toldOf } from "./news.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isOver, type Question, questionOf } from "./question.ts";
import type { StandingState } from "./state.ts";
import { QUESTION } from "./tables.ts";
import { at, type Place, placed, placeOf } from "./values.ts";

const kind = <C extends string>(spec: Omit<ItemKindSpec<C>, "owner" | "aboutBody">): ItemKind<C> =>
  must(
    declareItemKind<C>({ ...spec, owner: PACKAGE_NAME, aboutBody: false } as ItemKindSpec<C>),
    `the kind of item ${spec.name}`,
  );

// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export const STANDING_FOUND = kind<StandingFoundCode>({
  name: "standing_found",
  id: "standing-1",
  machineWork: false,
  class: "noticed",
  setAside: false,
  says: ["turned_up", "turned_up_at_least"],
} as never);
// canon:3wjtq6 — The answer reaches the member's queue once, labeled as the assistant's
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const STANDING_READ = kind<StandingReadCode>({
  name: "standing_read",
  id: "standing-2",
  machineWork: true,
  class: "noticed",
  setAside: false,
  says: ["read_what_turned_up", "read_part_of_it"],
} as never);
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const STANDING_NEEDS = kind<StandingNeedsCode>({
  name: "standing_needs",
  id: "standing-3",
  machineWork: false,
  class: "status",
  says: ["not_looked", "knows_all_it_may", "no_longer_read"],
} as never);
export const STANDING_ITEMS = Object.freeze([STANDING_FOUND, STANDING_READ, STANDING_NEEDS] as const);

const questionRef = (q: Question): ItemRef => ({ kind: TARGET, id: q.id });
const option = (op: unknown, on: ItemRef): ItemAct<AnyOp> => ({ op: op as AnyOp, on });

/** The question or project an item is grouped under, `null` where the member sees it no longer: nothing then says that
 *  there is one. */
// canon:388sqf — A run's context kind must match the item it names
async function caseOf(state: StandingState, ctx: CallContext, { over }: Question): Promise<ItemCase> {
  if (over.kind === "record") return null;
  const { projects } = ctx.sight;
  const isSeen =
    over.kind === "project"
      ? projects === "all" || projects.includes(over.item)
      : await state.given.questions(ctx, over.item);
  return isSeen ? { kind: over.kind, id: over.item as Id<string> } : null;
}

type Said = {
  readonly of: ItemKind<string>;
  readonly key: string;
  readonly code: string;
  readonly values: Item["summary"]["values"];
  readonly rests: Item["basis"]["rests"];
  readonly options: Item["options"];
  readonly ms: number;
};
const itemOf = (q: Question, group: ItemCase, { of, key, code, values, rests, options, ms }: Said): Item => ({
  kind: of,
  key,
  subject: { ...questionRef(q), title: q.words },
  instances: [],
  case: group,
  summary: { code, values },
  detail: { code, values },
  basis: { rests, derivation: null },
  door: null,
  options,
  raised: { at: at(ms) },
  deadline: null,
  // canon:yzad1w — The member stops it at any time
  addressed: [{ to: "member", member: q.member as Actor }],
});

// ---- what turned up, read or not ----

// canon:yhdy2t — One check across many instances is one item with many instances
// canon:m3nb22 — A count is a disclosure
function newsItem(state: StandingState, { row, q, ended, seen }: NewsSeen, group: ItemCase): Item | null {
  const told = toldOf(state, row, ended);
  if (told === null) return null;
  const { things, more } = seen;
  const news: ItemRef = { kind: "standing_news", id: String(row.news) };
  return itemOf(q, group, {
    of: (told.read ? STANDING_READ : STANDING_FOUND) as ItemKind<string>,
    key: news.id,
    code: told.read ? (more ? "read_part_of_it" : "read_what_turned_up") : more ? "turned_up_at_least" : "turned_up",
    // Of what is not named it is known only that there is something.
    values: { things: more ? things.length + 1 : things.length },
    rests: told.read ? [news, { kind: "run", id: String(row.run) }] : [news],
    options: [option(standingNews, questionRef(q))],
    ms: told.ms,
  });
}

// ---- a question that needs its member ----

function* needsOf(
  state: StandingState,
  q: Question,
): Generator<Pick<Said, "code" | "values" | "ms"> & { since: string }> {
  if (q.looked !== null && !q.looked.looked) {
    const since = q.failing ?? Date.parse(q.looked.at);
    yield { code: "not_looked", values: { why: q.looked.why }, ms: since, since: `:${since}` };
  }
  if (q.filled !== null) yield { code: "knows_all_it_may", values: {}, ms: q.filled, since: "" };
  if (q.reads && q.run !== null && q.unable !== null) {
    const since = q.unableSince ?? q.asked;
    yield { code: "no_longer_read", values: { why: q.unable }, ms: since, since: `:${since}` };
  }
}

/** Every code of `STANDING_NEEDS`, in the order one question's stand. */
const NEEDS: readonly StandingNeedsCode[] = ["not_looked", "knows_all_it_may", "no_longer_read"];
type NeedsPlace = { readonly of: Place; readonly n: number };

/** What the caller's questions need after a place, the last asked first: at most so many, with where each stands. The
 *  place is the question's and the code's, so that it holds though what stood there is over. */
async function needsAfter(
  state: StandingState,
  ctx: CallContext,
  { of: { ms: from, id }, n: after }: NeedsPlace,
  most: number,
): Promise<readonly { readonly item: Item; readonly place: string }[]> {
  const found: { readonly item: Item; readonly place: string }[] = [];
  for (const row of state.rows(
    sql`SELECT * FROM ${QUESTION} WHERE member = ${ctx.caller} AND ended IS NULL AND (asked < ${from} OR (asked = ${from} AND question <= ${id})) ORDER BY asked DESC, question DESC`,
  )) {
    if (found.length >= most) break;
    const q = questionOf(row);
    if (isOver(state, q)) continue;
    const said = [...needsOf(state, q)]
      .map((one) => ({ ...one, n: NEEDS.indexOf(one.code as StandingNeedsCode) }))
      .filter(({ n }) => q.id !== id || n > after);
    if (said.length === 0) continue;
    const [group, on] = [await caseOf(state, ctx, q), questionRef(q)];
    for (const { code, values, ms, since, n } of said)
      found.push({
        place: `${placed({ ms: q.asked, id: q.id })}.${n}`,
        item: itemOf(q, group, {
          of: STANDING_NEEDS as ItemKind<string>,
          key: `${q.id}:${code}${since}`,
          code,
          values,
          rests: [on],
          options: [option(readStanding, on), option(changeStanding, on), option(stopStanding, on)],
          ms,
        }),
      });
  }
  return found.slice(0, most);
}

// ---- the producers ----

const POSITION = "position_malformed" as string as ForeignCode;
/** A member's own signed-in call: what a question found is told to nobody else, whoever asks. */
const isMembers = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

async function newsPage(
  state: StandingState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Promise<Outcome<ItemPage, ForeignCode>> {
  const from = placeOf(after);
  if (!from.ok) return refuse(POSITION);
  const isTold = (row: NewsSeen["row"], ended: NewsSeen["ended"]) => toldOf(state, row, ended) !== null;
  const { page, next } = newsAfter(state, ctx, null, from.value, limit, isTold);
  const items: Item[] = [];
  for (const one of page) {
    const item = newsItem(state, one, await caseOf(state, ctx, one.q));
    if (item !== null) items.push(item);
  }
  return accept({ items, next });
}

async function needsPage(
  state: StandingState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Promise<Outcome<ItemPage, ForeignCode>> {
  const [, of = null, n = "0"] = after === null ? [] : (/^(.+)\.([0-2])$/.exec(after) ?? []);
  const from = placeOf(of);
  if (!from.ok || (after !== null && of === null)) return refuse(POSITION);
  const found = await needsAfter(state, ctx, { of: from.value, n: Number(n) }, limit + 1);
  const page = found.slice(0, limit);
  return accept({
    items: page.map(({ item }) => item),
    next: found.length > limit ? (page.at(-1)?.place ?? null) : null,
  });
}

type Pages = (
  state: StandingState,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Promise<Outcome<ItemPage, ForeignCode>>;

export const producersOf = (state: StandingState): readonly ItemProducerSpec[] => {
  const producer = (name: string, raises: readonly unknown[], pages: Pages): ItemProducerSpec => ({
    name,
    raises: raises as readonly ItemKind<string>[],
    read: async (ctx, after, limit) =>
      isMembers(ctx) ? pages(state, ctx, after, limit) : accept({ items: [], next: null }),
  });
  return [
    producer("standing_news", [STANDING_FOUND, STANDING_READ], newsPage),
    producer("standing_needs", [STANDING_NEEDS], needsPage),
  ];
};

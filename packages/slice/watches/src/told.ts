// What members are told: that something they marked changed, and that a plan ended which relied on a watch. Each item is
// worked out as it is read, under the reader's own sight, and kept nowhere.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Addressee, Item, ItemBasis, ItemProducerSpec, ItemRef } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { answersOf, isCarried } from "./answers.ts";
import { answerWatchQuestion, KEEP_OR_STOP, MARKED_CHANGED, markWatched } from "./declare.ts";
import { askedOf, dueOf, type LinkSeen, linkSeen, linksAsked, linksUnanswered } from "./links.ts";
import { type Changed, changesOf, documentSubjects, itemSeen, subjectOf } from "./marked.ts";
import { type MarkRow, marksOfMember } from "./marks.ts";
import { orderAfter, pageOf, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** A producer that answers its items in an order of its own, from an order on. `found` gives one more than asked for,
 *  where there is one. An item is told to one member, so only a call of a member's is told any. */
type Placed = { readonly n: number; readonly item: Item };
const producer = (
  state: State,
  kind: ItemProducerSpec["raises"][number],
  found: (ctx: CallContext, after: number, most: number) => Promise<readonly Placed[]>,
): ItemProducerSpec => ({
  name: kind.description.name,
  raises: [kind],
  read: async (ctx, after, limit) => {
    const list = `${kind.description.name} for ${ctx.caller}`;
    const from = orderAfter(state, list, after, 0);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const placed = ctx.class === "interface" ? await found(ctx, from.value, limit + 1) : [];
    const { items, next } = pageOf(state, list, placed, limit, ({ item }) => item);
    return accept({ items, next });
  },
});

// ---- something marked changed ----

const KINDS_OF_CHANGE: readonly Changed["what"][] = [
  "newer_copy",
  "source_changed",
  "source_gone",
  "named_in",
  "follow_changed",
  "state_moved",
  "words_changed",
  "parts_changed",
];
/** More days than any instant here lies after 1970, so that a mark's order and a day make one place. */
const DAYS = 100_000;
const dayNumber = (day: string): number => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

type ChangesOfDay = readonly [Changed, ...Changed[]];
/** The changes of a marked item by the day of the team's zone on which each came, the first day first. */
async function daysOf(
  state: State,
  ctx: CallContext,
  { item, since }: MarkRow,
): Promise<ReadonlyMap<string, ChangesOfDay>> {
  const days = new Map<string, [Changed, ...Changed[]]>();
  for (const change of await changesOf(state, ctx, item, since)) {
    const day = state.dayOf(change.at);
    const of = days.get(day);
    if (of === undefined) days.set(day, [change]);
    else of.push(change);
  }
  return days;
}

/** The item of one day's changes. */
// canon:yhdy2t — One check across many instances is one item with many instances
function changedItem(
  state: State,
  ctx: CallContext,
  { item }: MarkRow,
  day: string,
  changes: ChangesOfDay,
): Item<C.MarkedChangedCode> {
  const [first] = changes;
  const kinds = new Set(changes.map(({ what }) => what));
  const ways = new Set(changes.map(({ by }) => by));
  const count = (kind: Changed["what"]): number => changes.filter(({ what }) => what === kind).length;
  const instances = documentSubjects(state, ctx, [
    ...new Set(changes.flatMap(({ document }) => (document === null ? [] : [document]))),
  ]);
  const ref: ItemRef = { kind: item.kind, id: item.id };
  const refOf = ({ kind, id }: ItemRef): ItemRef => ({ kind, id });
  return {
    kind: MARKED_CHANGED,
    // Of this member and this thing, sealed, since who holds a member's name and a thing's id could else work out from a
    // key met elsewhere that the one marked the other. No copy carries a mark, so none needs the key it had.
    key: `${sha256(`${state.secret()}\n${ctx.caller}\n${item.id}`).slice(0, 32)}:${day}`,
    subject: subjectOf(state, ctx, ref),
    instances,
    case: null,
    summary: { code: kinds.size === 1 ? first.what : "marked_changed", values: { changes: changes.length } },
    detail: {
      code: "marked_changed",
      values: { changes: changes.length, ...Object.fromEntries(KINDS_OF_CHANGE.map((kind) => [kind, count(kind)])) },
    },
    basis: { rests: [ref, ...instances.map(refOf)], derivation: derivationOf(ways) },
    door: null,
    options: [{ op: markWatched, on: ref }],
    raised: { at: first.at },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
function derivationOf(ways: ReadonlySet<Changed["by"]>): ItemBasis<C.MarkedChangedCode>["derivation"] {
  const [way] = ways;
  return ways.size === 1 && way !== undefined
    ? { shown: true, how: { code: way, values: {} } }
    : { shown: false, why: "found_in_several_ways" };
}

/** Tells each member of what they marked, by the order of their marks and then the day. */
export const markedChanged = (state: State): ItemProducerSpec =>
  producer(state, MARKED_CHANGED, async (ctx, after, most) => {
    const found: Placed[] = [];
    for (const mark of marksOfMember(state, ctx.caller)) {
      if (found.length === most) break;
      if ((mark.n + 1) * DAYS <= after || !itemSeen(state, ctx, mark.item)) continue;
      for (const [day, changes] of await daysOf(state, ctx, mark)) {
        const n = mark.n * DAYS + dayNumber(day);
        if (n > after && found.length < most) found.push({ n, item: changedItem(state, ctx, mark, day, changes) });
      }
    }
    return found;
  });

// ---- a plan ended that relied on a watch ----

/** What names each kind of watch in an item. */
const WATCH_KIND: Readonly<Record<C.WatchRef["of"], string>> = Object.freeze({
  follow: "follow",
  address: "watch",
  duty: "obligation",
  question: "standing_question",
});

/** The item for the links of one watch that one answer of the caller would settle. The first linked leads, by which the
 *  item is known. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
function askingItem(
  state: State,
  ctx: CallContext,
  links: readonly [LinkSeen, ...LinkSeen[]],
  due: NonNullable<C.WatchLink["asked"]>,
): Item<C.KeepOrStopCode> {
  const [lead] = links;
  const { of, id } = lead.watch;
  const plans = [...new Set(links.map(({ plan }) => plan))].map((plan) =>
    subjectOf(state, ctx, { kind: "plan", id: plan }),
  );
  const { project } = lead.standing;
  // An administrator may be asked of a plan whose project is out of their sight, which no item may then name.
  const { projects } = ctx.sight;
  const isInSight = project !== null && (projects === "all" || projects.includes(project));
  const addressed: Addressee[] = [];
  for (const { as } of links.map((one) => askedOf(state, ctx, one)))
    if (!addressed.some((one) => JSON.stringify(one) === JSON.stringify(as))) addressed.push(as);
  const says = { code: due.because, values: { watch: of, until: lead.watched.until, plans: plans.length } };
  return {
    kind: KEEP_OR_STOP,
    key: lead.link,
    subject: { kind: WATCH_KIND[of], id, title: lead.watched.title },
    instances: plans.length > 1 ? plans : [],
    case: isInSight ? { kind: "project", id: project } : null,
    summary: says,
    detail: says,
    basis: { rests: plans.map((plan) => ({ kind: plan.kind, id: plan.id })), derivation: null },
    door: [{ op: answerWatchQuestion, on: { kind: "watch_link", id: lead.link } }],
    options: [],
    raised: { at: due.since },
    deadline: null,
    addressed: addressed as [Addressee, ...Addressee[]],
  };
}

/** Asks each member the questions put to them, by the order in which the links were made. */
export const keepOrStop = (state: State): ItemProducerSpec =>
  producer(state, KEEP_OR_STOP, async (ctx, after, most) => {
    const found: Placed[] = [];
    for (const row of linksUnanswered(state, after)) {
      if (found.length === most) break;
      const one = linkSeen(state, ctx, row);
      // Asked first of the link alone, which is cheap, since most are of a plan that goes on.
      if (one === null || dueOf(state, one, new Map()) === null) continue;
      const answers = await answersOf(state, ctx, row.watch);
      const [lead, ...others] = linksAsked(state, ctx, row.watch, answers)
        .filter(({ link }) => !isCarried(state, link))
        .toSorted((a, b) => a.n - b.n);
      const due = lead === undefined ? null : dueOf(state, lead, answers);
      if (lead === undefined || due === null || lead.link !== row.link) continue;
      found.push({ n: row.n, item: askingItem(state, ctx, [lead, ...others], due) });
    }
    return found;
  });

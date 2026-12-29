// The reads of the feed, of what was resolved lately, and of what the caller did.
import { compareInstants, type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { ItemClass, ItemKindName, ItemSubject, ReadItem } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { held, heldOf, mayNameDoer, passedOnBy } from "./asked-whose.ts";
import { doneBy, type Mark, markedBy, markedSince } from "./marks.ts";
import {
  caseNamed,
  type Mine,
  mayEnd,
  mineOf,
  ordered,
  quietOf,
  type Read,
  readProducers,
  shown,
  snoozedUntil,
} from "./reading.ts";
import { isSession, positionAt, type State, seesBundle, whereOf } from "./state.ts";
import { ASIDE, ASIDE_ITEM, SNOOZE, TASK, TASK_LINE } from "./tables.ts";
import { type Task, tasks } from "./tasks.ts";
import { accept, byText, limitOf, refuse, textOrNull } from "./values.ts";

export const PAGE_MAX: typeof C.FEED_PAGE_MAX = 200;
export const RESOLVED: typeof C.RESOLVED_WITHIN = Object.freeze({ days: 14, most: 50 });
const DAY = 86_400_000;

/** How many of the caller's own mutes keep something out now. */
const quietedOf = (mine: readonly Mine[]): number =>
  new Set(
    mine.flatMap(({ item, mutedBy }) =>
      mutedBy.map((one) => (one.by === "item" ? `item ${item.id}` : `kind ${one.kind} ${one.case}`)),
    ),
  ).size;

export async function readFeedRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly order: C.FeedOrder;
    readonly class: ItemClass | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const read = await readProducers(state, ctx);
  const quiet = quietOf(state, ctx);
  const mine = await mineOf(state, ctx, read.items, quiet);
  const open = mine.filter(
    ({ item, mutedBy }) => mutedBy.length === 0 && (args.class === null || item.kind.class === args.class),
  );
  const items = ordered(state, open, args.order);
  // A position stands for one order of one set of items: whatever moves either ends it, so that a page never skips one.
  const set = sha256(items.map(({ item }) => item.id).join("\n")).slice(0, 32);
  const list = `feed ${args.order} ${args.class ?? ""}`;
  let from = 0;
  if (args.after !== null) {
    const where = whereOf(state, list, ctx, args.after);
    if (!where.ok) return where;
    const [at, of] = where.value.split(".");
    if (of !== set) return refuse("position_malformed");
    from = Number(at);
  }
  const to = from + limitOf(args.limit, PAGE_MAX);
  return accept({
    items: items.slice(from, to).map((one) => shown(state, ctx, one, quiet)),
    next: to < items.length ? positionAt(state, list, ctx, `${to}.${set}`) : null,
    sources: read.sources,
    classes: read.classes,
    quieted: quietedOf(mine),
  });
}

// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export async function openItemsRun(state: State, ctx: CallContext) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const { items, sources, classes } = await readProducers(state, ctx);
  const quiet = quietOf(state, ctx);
  const mine = await mineOf(state, ctx, items, quiet);
  return accept({
    count: mine.filter((one) => one.mutedBy.length === 0 && snoozedUntil(one, quiet) === null).length,
    whole: sources.every(({ failure }) => failure === null) && !Object.values(classes).includes("more"),
  });
}

// ---- what was resolved ----

/** What a task is about, with its title, as the caller may see it now, or `null`. */
export async function subjectSeen(
  state: State,
  ctx: CallContext,
  { kind, id }: { readonly kind: string; readonly id: string },
): Promise<ItemSubject | null> {
  const named = await state.given.named(ctx, id);
  return named !== null && named.kind === kind ? { kind, id, title: named.title } : null;
}

/** What producers raise to the caller now of the kinds of marked to-dos, each kind read once. A mark doesn't say whom its
 *  to-do was shown to, so its producer is asked again. */
class Raised {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #read = new Map<string, Promise<Read>>();
  constructor(state: State, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }
  /** The item a mark is on: `null` where it is raised no more, and `unread` where its producer did not say. */
  async of({ item }: Mark): Promise<ReadItem | "unread" | null> {
    const kind = item.slice(0, item.indexOf(":"));
    const held = this.#read.get(kind) ?? readProducers(this.#state, this.#ctx, kind);
    this.#read.set(kind, held);
    const { items, unread } = await held;
    return items.find(({ id }) => id === item) ?? (unread.size > 0 ? "unread" : null);
  }
}

const newest = (one: { readonly at: Instant }, other: { readonly at: Instant }): number =>
  compareInstants(other.at, one.at);

export async function recentlyResolvedRun(state: State, ctx: CallContext) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const since = instantAt(state.given.clock.now() - RESOLVED.days * DAY, "millisecond");
  const found = tasks(state, sql`SELECT * FROM ${TASK} WHERE closed IS NULL OR closed_at >= ${since}`)
    .flatMap((task) => (task.ended === null ? [] : [{ ...task, ended: task.ended, at: task.ended.at }]))
    .filter(({ at, subject }) => compareInstants(at, since) >= 0 && seesBundle(state, ctx, subject.id))
    .sort((one, other) => newest(one, other) || other.n - one.n);
  const resolved: C.ResolvedShown[] = [];
  for (const { kind, subject, ended } of found.slice(0, RESOLVED.most)) {
    const about = await subjectSeen(state, ctx, subject);
    if (about !== null) resolved.push({ item: null, kind: kind as string as ItemKindName, subject: about, ...ended });
  }
  const marked: C.ResolvedShown[] = [];
  const raised = new Raised(state, ctx);
  let isRead = true;
  for (const mark of markedSince(state, since)) {
    const item = await raised.of(mark);
    if (item === "unread") isRead = false;
    if (item === "unread" || item === null) continue;
    const done = doneBy(state, item);
    if (done === null || compareInstants(done.at, since) < 0) continue;
    // Whoever asked for work is told that another did it.
    if (!(await mayEnd(state, ctx, item)) && heldOf(state, item.id)?.asker !== ctx.caller) continue;
    const { kind, by, at } = done;
    if (!(await mayNameDoer(state, ctx, item.id, by))) continue;
    marked.push({ item: item.id, kind, subject: item.subject, by, at, undecided: false });
  }
  const all = [...marked, ...resolved].sort(newest);
  return accept({
    resolved: all.slice(0, RESOLVED.most),
    more: found.length > RESOLVED.most || all.length > RESOLVED.most || !isRead,
  });
}

// ---- what the caller did ----

/** Something the caller did, its order among all they did, and what it is shown as; `null` where they may no longer see
 *  what it was about. */
type Did = { readonly at: Instant; readonly key: string; readonly show: () => Promise<C.AnsweredShown | null> };

function resolvedBy(state: State, ctx: CallContext): readonly Did[] {
  const { caller } = ctx;
  const theirs = tasks(
    state,
    sql`SELECT * FROM ${TASK} WHERE closed_by = ${caller} OR (closed IS NULL AND kind = 'authority_undetermined')`,
  );
  return theirs.flatMap(({ task, subject, ended }: Task) => {
    if (ended === null || ended.by !== caller) return [];
    const { at } = ended;
    const show = async () => {
      const about = await subjectSeen(state, ctx, subject);
      return about === null ? null : ({ did: "resolved", subject: about, at } as const);
    };
    return [{ at, key: `resolved ${task}`, show }];
  });
}
/** The to-dos the caller marked done: what one was about is told as it is seen now, or as its producer still says. */
function markedByCaller(state: State, ctx: CallContext): readonly Did[] {
  const raised = new Raised(state, ctx);
  return markedBy(state, ctx.caller).map((mark) => {
    const { at } = mark;
    const show = async () => {
      const item = (await subjectSeen(state, ctx, mark.subject)) ?? (await raised.of(mark));
      if (item === null || item === "unread") return null;
      return { did: "resolved", subject: "subject" in item ? item.subject : item, at } as const;
    };
    return { at, key: `marked ${mark.mark}`, show };
  });
}
const forwardedBy = (state: State, ctx: CallContext): readonly Did[] =>
  state
    .rows(
      sql`SELECT l.*, t.subject_kind FROM ${TASK_LINE} l JOIN ${TASK} t ON t.task = l.task WHERE l.by_actor = ${ctx.caller} AND l.did = 'forwarded'`,
    )
    .map((row) => {
      const at = String(row.at) as Instant;
      const show = async () => {
        const about = await subjectSeen(state, ctx, { kind: String(row.subject_kind), id: String(row.subject) });
        const to = textOrNull(row.to_actor) as Actor | null;
        return about === null ? null : ({ did: "forwarded", subject: about, to, at } as const);
      };
      return { at, key: `forwarded ${String(row.task)} ${String(row.line)}`, show };
    });
/** The requests for work that the caller passed on. */
const workPassedBy = (state: State, ctx: CallContext): readonly Did[] =>
  passedOnBy(state, ctx.caller).map(({ request, line, to, at }) => {
    const show = async () => {
      const [one] = held(state, { request });
      const asked = one === undefined ? null : await state.given.asked(ctx, one);
      return asked === null ? null : ({ did: "forwarded", subject: asked.subject, to, at } as const);
    };
    return { at, key: `passed ${request} ${line}`, show };
  });
const snoozedBy = (state: State, ctx: CallContext): readonly Did[] =>
  state.rows(sql`SELECT * FROM ${SNOOZE} WHERE member = ${ctx.caller}`).map((row) => {
    const at = String(row.at) as Instant;
    const show = async () => {
      const of = await caseNamed(state, ctx, String(row.case_id));
      return of === null ? null : ({ did: "snoozed", case: of, until: String(row.until) as Instant, at } as const);
    };
    return { at, key: `snoozed ${String(row.n)}`, show };
  });
const asideBy = (state: State, ctx: CallContext): readonly Did[] =>
  state
    .rows(
      sql`SELECT a.*, i.item, i.subject_kind, i.subject FROM ${ASIDE} a JOIN ${ASIDE_ITEM} i ON i.decision = a.decision WHERE a.by_actor = ${ctx.caller} AND a.did <> 'taken_back'`,
    )
    .map((row) => {
      const at = String(row.at) as Instant;
      const show = async () =>
        ({
          did: "set_aside",
          item: String(row.item) as C.FeedItem["id"],
          subject: await subjectSeen(state, ctx, { kind: String(row.subject_kind), id: String(row.subject) }),
          project: String(row.project) as Id<string>,
          as: String(row.did) as C.SetAsideAs,
          reason: String(row.reason),
          at,
        }) as const;
      return { at, key: `aside ${String(row.decision)}`, show };
    });

const requestsAnsweredBy = (state: State, ctx: CallContext): readonly Did[] =>
  state.given.answered(ctx).map(({ project, member, answer, asked, at }) => {
    const show = async () => {
      const about = await subjectSeen(state, ctx, { kind: "project", id: project });
      return about === null ? null : ({ did: "answered_request", subject: about, member, answer, asked, at } as const);
    };
    // Its asker may have asked again, and had an answer again.
    return { at, key: `request ${project} ${member} ${asked}`, show };
  });

const ANSWERED = "answered";
// canon:802szw — A member can ask what they answered; their own forwards, snoozes and set-asides are listed to them alone
export async function whatIAnsweredRun(
  state: State,
  ctx: CallContext,
  args: { readonly after: string | null; readonly limit: number },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  let after: readonly [at: string, key: string] | null = null;
  if (args.after !== null) {
    const where = whereOf(state, ANSWERED, ctx, args.after);
    if (!where.ok) return where;
    const [at = "", key = ""] = where.value.split("|");
    after = [at, key];
  }
  const order = (one: Pick<Did, "at" | "key">, other: Pick<Did, "at" | "key">): number =>
    newest(one, other) || byText(one.key, other.key);
  const all = [requestsAnsweredBy, resolvedBy, markedByCaller, forwardedBy, workPassedBy, snoozedBy, asideBy]
    .flatMap((read) => read(state, ctx))
    .filter((one) => after === null || order({ at: after[0] as Instant, key: after[1] }, one) < 0)
    .sort(order);
  const limit = limitOf(args.limit, PAGE_MAX);
  const answered: C.AnsweredShown[] = [];
  let last: Did | null = null;
  for (const one of all) {
    const said = await one.show();
    if (said === null) continue;
    // One more is found than the page holds before it says that there is more.
    if (answered.length === limit && last !== null)
      return accept({ answered, next: positionAt(state, ANSWERED, ctx, `${last.at}|${last.key}`) });
    answered.push(said);
    last = one;
  }
  return accept({ answered, next: null });
}

// Work asked for through `kernel/work`: the member's route, which takes each request; giving one to the assistant; and how
// one goes, by a purge or an expunging of something it names, or of its own words. Whose one is stands in
// `asked-whose.ts`; how one is marked done is every to-do's (`marks.ts`), and what each names the composition root tells
// (`AskedReader`).
import { canonicalJson, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { ReadItem } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { despiteHold, whenExpunged } from "@civicsmith/kernel-passages";
import { expungedAt } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAsking,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import {
  DAY,
  heldOf,
  ITEM,
  isAskedAlready,
  isNamed,
  isOnlyAskers,
  isWithAsker,
  requestOf,
  runOf,
  stillSo,
  toldOf,
  writeLine,
} from "./asked-whose.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { isSession, keep, runIn, State } from "./state.ts";
import { ASKED, ASKED_HANDED, ASKED_LINE, ASKED_OF, ASKED_WHAT, EXPUNGED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

export const ASKED_SAYS = [
  "next_step",
  "hypotheses",
  "versions",
  "comparison",
  "recipe",
  "table",
  "lint",
  "office_acts",
  "respects",
  "judgments",
  "drafting",
  "responses",
  "policy",
  "reading",
  "follow",
  "gathering",
  "action",
  "filings",
  "theories",
  "script",
  "registers",
  "plan_options",
  "plan_options_reply",
] as const satisfies readonly C.AskedSays[];
export const ASKED_OVER = [
  "question_divided",
  "project_closed",
  "action_closed",
  "text_sent",
  "draft_closed",
  "plan_closed",
  "sides_changed",
  "file_waits",
] as const satisfies readonly C.AskedOver[];

/** How a run stands that waits for its member, and how one ended. */
export const RUN_SAYS = [
  "run_estimate",
  "run_waits",
  "run_finished",
  "run_nothing",
  "run_stopped",
  "run_bound",
  "run_refused",
  "run_declined",
  "run_broke_off",
] as const satisfies readonly C.AskedRunSays[];

/** The most requests one run of the consumer removes. */
const BATCH = 200;

// ---- taking one ----

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const memberRoute: typeof C.memberRoute = (feed) => {
  const state = State.of(feed);
  return {
    route: "member",
    registered: (handOver) => {
      state.handOver = handOver;
    },
    async take(ctx, { id, kind, receiver, ask, subject }) {
      if (!isSession(ctx)) return refuse("not_a_session" as never);
      const asked = await state.given.asked(ctx, { kind, ask, subject });
      if (asked === null) return refuse("asked_unknown" satisfies C.AskedUnknown as never);
      const names = [...new Set(asked.names)];
      const what = canonicalJson(ask);
      return state.transact(ctx, (tx) => {
        // One expunged while the call waited was passed by the consumer that removes what names it.
        if (names.some((one) => expungedAt(state.given.record, one as Id<string>) !== null))
          return refuse("asked_unknown" satisfies C.AskedUnknown as never);
        if (isAskedAlready(state, tx, ctx.caller, { kind, ask, subject }))
          return refuse("asked_already" satisfies C.AskedAlready as never);
        runIn(
          tx,
          sql`INSERT INTO ${ASKED} (request, kind, receiver, asker, at, names) VALUES (${id}, ${kind}, ${receiver}, ${ctx.caller}, ${state.instant()}, ${names.length})`,
        );
        runIn(tx, sql`INSERT INTO ${ASKED_WHAT} (request, ask, subject) VALUES (${id}, ${what}, ${subject})`);
        for (const one of names) runIn(tx, sql`INSERT INTO ${ASKED_OF} (request, id) VALUES (${id}, ${one})`);
        return accept(true as const);
      });
    },
  };
};

/** Who asked for a request, done, removed since or not; `null` for one that was never taken. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const askerOf: typeof C.askerOf = (feed, request) => {
  const [row] = State.of(feed).rows(sql`SELECT asker FROM ${ASKED} WHERE request = ${request}`);
  return row === undefined ? null : (String(row.asker) as Actor);
};

// ---- giving one to the assistant ----

/** A to-do about a run, which the assistant raises while one waits for its member. */
const isOfRun = ({ kind, subject }: ReadItem): boolean => kind.class === "to_do" && subject.kind === "run";
const saysWait = ({ id, detail }: ReadItem): boolean =>
  id.startsWith(ITEM) && (detail.code === "run_estimate" || detail.code === "run_waits");
/** Items without the assistant's own about a run that waits for the caller, where the request that run is for stands among
 *  them and says so itself: it is one thing to do, and the request's says what was asked, and of what. */
// canon:6mjkke — Your queue
export async function eachOnce(
  state: State,
  ctx: CallContext,
  items: readonly ReadItem[],
): Promise<readonly ReadItem[]> {
  if (!items.some(isOfRun)) return items;
  const requests = items.filter(saysWait).map(({ id }) => id.slice(ITEM.length) as WorkRequestId);
  const runs = new Set((await Promise.all(requests.map((one) => state.given.run(ctx, one)))).map((one) => one?.run));
  return items.filter((one) => !isOfRun(one) || !runs.has(one.subject.id));
}

/** Gives a request to the assistant in the call of the member who has it, who takes it with that, so that no other does
 *  while it is at work. Both are noted first, so that a run begun just as the program stopped is found by the next look;
 *  where the assistant refuses, the notes go, and the request is as it was. Pressed again it has the run it has, until that
 *  has ended; then another begins. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
export async function startAssistantRun(state: State, ctx: CallContext, { item }: { readonly item: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const told = await toldOf(state, ctx, heldOf(state, item));
  if (told === null || told.held.done || told.has !== ctx.caller) return refuse("asked_unknown");
  const { held, asked, isTaken } = told;
  const last = await runOf(state, ctx, held, asked.says);
  if (last !== null && last.stands !== "ended") return accept({ item });
  if (asked.over !== null) return refuse("asked_over");
  if (!(await state.given.assists(ctx)(requestOf(held)))) return refuse("not_for_assistant");
  const { request: id } = held;
  const mark = state.drawn();
  const noted = state.transact(ctx, (tx) => {
    // It may have gone, been marked done or been taken, while the call waited.
    const now = stillSo(state, ctx, tx, told);
    if (!now.ok) return refuse("asked_unknown");
    // What was noted of a run that has ended stands again where this one is refused.
    const [before] =
      last === null
        ? []
        : runIn(tx, sql`SELECT at, mark FROM ${ASKED_HANDED} WHERE request = ${id} AND by_actor = ${ctx.caller}`);
    runIn(
      tx,
      sql`INSERT INTO ${ASKED_HANDED} (request, by_actor, at, mark) VALUES (${id}, ${ctx.caller}, ${state.instant()}, ${mark}) ON CONFLICT (request, by_actor) DO UPDATE SET at = excluded.at, mark = excluded.mark`,
    );
    return accept({ before, line: isTaken ? null : writeLine(state, tx, now.value, ctx, "taken", ctx.caller) });
  });
  if (!noted.ok) return noted;
  if (state.handOver === null) throw new TypeError("feed: the member's route was not registered");
  const taken = await state.handOver(ctx, requestOf(held));
  if (!taken.ok) {
    state.transact(ctx, (tx) => {
      const { before, line } = noted.value;
      const gone = runIn(
        tx,
        before === undefined
          ? sql`DELETE FROM ${ASKED_HANDED} WHERE request = ${id} AND by_actor = ${ctx.caller} AND mark = ${mark} RETURNING request`
          : sql`UPDATE ${ASKED_HANDED} SET at = ${String(before.at)}, mark = ${String(before.mark)} WHERE request = ${id} AND by_actor = ${ctx.caller} AND mark = ${mark} RETURNING request`,
      );
      // Another press of theirs may have come to a run meanwhile, for which it is theirs.
      if (gone.length > 0) runIn(tx, sql`DELETE FROM ${ASKED_LINE} WHERE request = ${id} AND line = ${line}`);
      return accept(true);
    });
    // No other route is offered it, and only a member's own session comes this far.
    return refuse(taken.code as ForeignCode);
  }
  return accept({ item });
}

// ---- how one goes ----

/** Removes requests: what each asked, all it named and who had it. That one was made, by whom and when, stays, naming
 *  nothing: what the assistant proposed for it may be kept, and is told by who asked (`askerOf`). */
function remove(tx: Transaction, requests: readonly string[]): void {
  const named = JSON.stringify(requests);
  for (const table of [ASKED_WHAT, ASKED_OF, ASKED_HANDED, ASKED_LINE])
    runIn(tx, sql`DELETE FROM ${table} WHERE request IN (SELECT value FROM json_each(${named}))`);
  runIn(tx, sql`UPDATE ${ASKED} SET names = 0 WHERE request IN (SELECT value FROM json_each(${named}))`);
}
const naming = (tx: Transaction, id: string): readonly string[] =>
  runIn(tx, sql`SELECT request FROM ${ASKED_OF} WHERE id = ${id}`).map(({ request }) => String(request));

/** Removes each request that names a document since expunged, whoever's it is: until then nobody is told of it, since the
 *  document is held no more. A request holds places in a document and no words read from it, so a file that gave way
 *  takes none. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const askedExpunged = (state: State): ConsumerSpec =>
  whenExpunged({
    store: state.given.store,
    record: state.given.record,
    clock: state.given.clock,
    producedBy: PRODUCED_BY,
    name: "feed-asked-expunged" satisfies C.FeedConsumer,
    phase: must(parsePhase(7), "the phase"),
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, went) => went.filter((document) => naming(tx, document).length > 0),
    remove: (tx, _ctx, { document }) => remove(tx, naming(tx, document)),
    under: [],
  });

const AGAIN = "asked_again";
/** The requests of which a purge took a thing they name. */
const leftOver = (state: State): readonly string[] =>
  state
    .rows(
      sql`SELECT a.request FROM ${ASKED} a WHERE a.names > (SELECT count(*) FROM ${ASKED_OF} o WHERE o.request = a.request) ORDER BY a.n LIMIT ${BATCH}`,
    )
    .map(({ request }) => String(request));

/** Removes what a purge left of a request. While a litigation hold stands, what else it names may be under it, so it
 *  waits, and nobody is told of it meanwhile. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const askedConsumer = (state: State): ConsumerSpec => {
  const due = (now: Instant): Instant | null => {
    if (leftOver(state).length === 0) return null;
    const again = state.kept(AGAIN);
    return again !== null && Date.parse(again) > Date.parse(now) ? (again as Instant) : now;
  };
  return {
    name: "feed-asked" satisfies C.FeedConsumer,
    phase: must(parsePhase(7), "the phase"),
    wake: due,
    due,
    holdsItself: false,
    run: (ctx) =>
      askHold(state.given.store, { form: "whole" }, ({ stands }) => {
        const requests = leftOver(state);
        state.transact(ctx, (tx) => {
          if (stands === false) remove(tx, requests);
          else keep(tx, AGAIN, instantAt(state.given.clock.now() + DAY, "millisecond"));
          return accept(true);
        });
        return { endedRows: stands === false && requests.length > 0 };
      }),
  };
};

/** Removes the words of a request that the caller asked, whoever has it, and the request with them: they are the asker's
 *  own, and nobody else's to remove. They belong to no document or project by which a hold could be asked of them alone.
 *  Another member's run, which holds a copy, is that member's to clear, so who they are is told, where they are named to
 *  the caller at all: one who had it by a hidden project that the caller isn't in is left out. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeAskedRun(
  state: State,
  ctx: CallContext,
  { item, ground }: { readonly item: string; readonly ground: ExpungeGround },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const told = await toldOf(state, ctx, heldOf(state, item));
  if (told === null || told.held.asker !== ctx.caller) return refuse("asked_unknown");
  const { held, asked } = told;
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const { request } = held;
  const run = await runOf(state, ctx, held, asked.says);
  const isOnly = await isOnlyAskers(state, ctx, held);
  // It may be handed to another while the answer is awaited.
  const asking = (): HoldAsking => {
    const now = isOnly ? heldOf(state, item) : null;
    const own = now !== null && isWithAsker(now) ? { own: { member: now.asker, thing: item } } : {};
    return { over: { form: "whole" }, ground: ground.ground, ...own };
  };
  return askHoldOf(state.given.store, asking, (hold) =>
    state.transact(ctx, (tx) => {
      const gone = expunge(tx, ASKED_WHAT, { request }, ground, ctx.caller, hold);
      if (!gone.ok) {
        const { code } = gone;
        if (code === "nothing_to_expunge") return refuse("asked_unknown");
        if (code === "table_unreachable" || code === "row_malformed")
          throw new TypeError(`feed: a request's words were refused their expunging (${code})`);
        return refuse(code);
      }
      remove(tx, [request]);
      const others = held.handedBy.filter((member) => member !== ctx.caller && isNamed(state, ctx, told, member));
      return accept({ item, expunged: true as const, run: run?.run ?? null, others });
    }),
  );
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askedExpungedUnderHold: typeof C.askedExpungedUnderHold = (feed, after, limit) =>
  despiteHold(State.of(feed).given.store, PACKAGE_NAME, [ASKED_WHAT], after, limit);

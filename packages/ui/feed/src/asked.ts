// Work asked for through `kernel/work`, kept for the member who asked: the member's route, which takes each request; what
// is still to do of them; giving one to the assistant; and how one goes, by a purge or an expunging of something it names, or of its own words. How
// one is marked done is every to-do's (`marks.ts`), and what each names the composition root tells (`AskedReader`).
import { canonicalJson, type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { ReadItem } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { despiteHold, whenExpunged } from "@civicsmith/kernel-passages";
import { expungedAt } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { WorkKindName, WorkRequest, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { isSession, keep, runIn, State } from "./state.ts";
import { ASKED, ASKED_HANDED, ASKED_OF, ASKED_WHAT, DONE, EXPUNGED } from "./tables.ts";
import { accept, must, refuse, textOrNull } from "./values.ts";

export const ASKED_SAYS = [
  "next_step",
  "hypotheses",
  "versions",
  "comparison",
  "recipe",
  "table",
  "lint",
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
  "run_broke_off",
] as const satisfies readonly C.AskedRunSays[];

/** How long one marked done can be brought back, as long as `recently_resolved` tells of it. */
const DAY = 86_400_000;
const BACK = 14 * DAY;
/** The most requests one run of the consumer removes. */
const BATCH = 200;
/** An item's id, as `kernel/notice` makes it of the kind's id and the item's key. */
const ITEM = "feed-10:";

// ---- taking one ----

/** A request as it is held. */
export type Held = {
  readonly request: WorkRequestId;
  readonly kind: WorkKindName;
  readonly ask: JsonValue;
  readonly subject: Id<string> | null;
  readonly at: Instant;
  readonly receiver: WorkRequest["receiver"];
  /** Whether it was given to the assistant, or was being given as the program stopped. */
  readonly handed: boolean;
  readonly done: boolean;
};

type Kept = Held & { readonly what: string; readonly mark: { readonly did: string; readonly at: number } | null };

/** A member's requests all of whose things still have their row, each with the latest mark on its item. */
const ofAsker = (asker: Actor) =>
  sql`SELECT a.*, w.ask, w.subject, EXISTS (SELECT 1 FROM ${ASKED_HANDED} h WHERE h.request = a.request) AS handed, (SELECT d.did || ' ' || d.at FROM ${DONE} d WHERE d.item = ${ITEM} || a.request ORDER BY d.write_order DESC LIMIT 1) AS mark FROM ${ASKED} a JOIN ${ASKED_WHAT} w ON w.request = a.request WHERE a.asker = ${asker} AND a.names = (SELECT count(*) FROM ${ASKED_OF} o WHERE o.request = a.request) ORDER BY a.n`;
function keptOf(row: Row): Kept {
  const [did, at] = (textOrNull(row.mark) ?? "").split(" ");
  const what = String(row.ask);
  const mark = did && at ? { did, at: Date.parse(at) } : null;
  return {
    request: String(row.request) as WorkRequestId,
    kind: String(row.kind) as WorkKindName,
    ask: JSON.parse(what) as JsonValue,
    subject: textOrNull(row.subject) as Id<string> | null,
    at: String(row.at) as Instant,
    receiver: String(row.receiver) as Held["receiver"],
    handed: row.handed === 1,
    what,
    mark,
    done: mark?.did === "done",
  };
}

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
        const isOpen = runIn(tx, ofAsker(ctx.caller))
          .map(keptOf)
          .some((one) => !one.done && one.kind === kind && one.what === what && one.subject === subject);
        if (isOpen) return refuse("asked_already" satisfies C.AskedAlready as never);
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

/** A request of the caller's own, whether or not they may see all it names. */
const ownOf = (state: State, ctx: CallContext, item: string): Kept | null =>
  state
    .rows(ofAsker(ctx.caller))
    .map(keptOf)
    .find(({ request }) => `${ITEM}${request}` === item) ?? null;

/** A member's requests that are to do, and those they marked done so lately that they may bring them back, which the feed
 *  leaves out of the list by the mark. */
export const askedBy = (state: State, asker: Actor): readonly Held[] =>
  state
    .rows(ofAsker(asker))
    .map(keptOf)
    .filter((one) => !one.done || (one.mark?.at ?? 0) >= state.given.clock.now() - BACK);

// ---- giving one to the assistant ----

/** The run that a request has, `null` for none. Only one that was given to the assistant is asked about, or one whose
 *  run a reply may have begun, since each is a look for each reading of the queue. */
export const runOf = async (
  state: State,
  ctx: CallContext,
  { request, handed }: Held,
  says: C.AskedSays,
): Promise<C.AskedRun | null> => (handed || says === "plan_options_reply" ? await state.given.run(ctx, request) : null);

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

/** Gives a request to the assistant in the call of the member whose it is. It is noted first, so that a run begun just as
 *  the program stopped is found by the next look; where the assistant refuses, the note goes, and the request is as it was.
 *  Pressed again it has the run it has. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
export async function startAssistantRun(state: State, ctx: CallContext, { item }: { readonly item: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const held = ownOf(state, ctx, item);
  const asked = held === null || held.done ? null : await state.given.asked(ctx, held);
  if (held === null || asked === null) return refuse("asked_unknown");
  const has = await runOf(state, ctx, held, asked.says);
  if (has !== null) return has.stands === "ended" ? refuse("asked_run_ended") : accept({ item });
  if (asked.over !== null) return refuse("asked_over");
  if (!(await state.given.assists(ctx)(held))) return refuse("not_for_assistant");
  const { request: id, kind, receiver, ask, subject } = held;
  const mark = state.drawn();
  const noted = state.transact(ctx, (tx) => {
    // It may have gone, or been marked done, while the call waited.
    const now = runIn(tx, ofAsker(ctx.caller))
      .map(keptOf)
      .find(({ request }) => request === id);
    if (now === undefined || now.done) return refuse("asked_unknown");
    runIn(
      tx,
      sql`INSERT INTO ${ASKED_HANDED} (request, by_actor, at, mark) VALUES (${id}, ${ctx.caller}, ${state.instant()}, ${mark}) ON CONFLICT (request) DO UPDATE SET by_actor = excluded.by_actor, at = excluded.at, mark = excluded.mark`,
    );
    return accept(true as const);
  });
  if (!noted.ok) return noted;
  if (state.handOver === null) throw new TypeError("feed: the member's route was not registered");
  const taken = await state.handOver(ctx, { id, kind, receiver, ask, subject });
  if (!taken.ok) {
    state.transact(ctx, (tx) =>
      accept(runIn(tx, sql`DELETE FROM ${ASKED_HANDED} WHERE request = ${id} AND mark = ${mark}`).length),
    );
    // No other route is offered it, and only a member's own session comes this far.
    return refuse(taken.code as ForeignCode);
  }
  // A run whose time was over before it did anything is kept too, and answered by nothing.
  const run = await state.given.run(ctx, id);
  return run === null || run.stands === "ended" ? refuse("asked_run_ended") : accept({ item });
}

// ---- how one goes ----

function remove(tx: Transaction, requests: readonly string[]): void {
  const named = JSON.stringify(requests);
  for (const table of [ASKED_WHAT, ASKED_OF, ASKED_HANDED, ASKED])
    runIn(tx, sql`DELETE FROM ${table} WHERE request IN (SELECT value FROM json_each(${named}))`);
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

/** Removes the words of a request of the caller's own, and the request with them. They belong to no document or project
 *  by which a hold could be asked of them alone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeAskedRun(
  state: State,
  ctx: CallContext,
  { item, ground }: { readonly item: string; readonly ground: ExpungeGround },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const held = ownOf(state, ctx, item);
  const asked = held === null ? null : await state.given.asked(ctx, held);
  if (held === null || asked === null) return refuse("asked_unknown");
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const { request } = held;
  const run = await runOf(state, ctx, held, asked.says);
  return askHold(state.given.store, { form: "whole" }, (hold) =>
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
      return accept({ item, expunged: true as const, run: run?.run ?? null });
    }),
  );
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askedExpungedUnderHold: typeof C.askedExpungedUnderHold = (feed, after, limit) =>
  despiteHold(State.of(feed).given.store, PACKAGE_NAME, [ASKED_WHAT], after, limit);

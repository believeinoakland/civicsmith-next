// Work asked for through `kernel/work`, kept for the member who asked: the member's route, which takes each request; what
// is still to do of them; and how one goes, by a purge or an expunging of something it names, or of its own words. How
// one is marked done is every to-do's (`marks.ts`), and what each names the composition root tells (`AskedReader`).
import { canonicalJson, type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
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
import type { WorkKindName, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { isSession, keep, runIn, State } from "./state.ts";
import { ASKED, ASKED_OF, ASKED_WHAT, DONE, EXPUNGED } from "./tables.ts";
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
};

type Kept = Held & { readonly what: string; readonly mark: { readonly did: string; readonly at: number } | null };

/** A member's requests all of whose things still have their row, each with the latest mark on its item. */
const ofAsker = (asker: Actor) =>
  sql`SELECT a.*, w.ask, w.subject, (SELECT d.did || ' ' || d.at FROM ${DONE} d WHERE d.item = ${ITEM} || a.request ORDER BY d.write_order DESC LIMIT 1) AS mark FROM ${ASKED} a JOIN ${ASKED_WHAT} w ON w.request = a.request WHERE a.asker = ${asker} AND a.names = (SELECT count(*) FROM ${ASKED_OF} o WHERE o.request = a.request) ORDER BY a.n`;
function keptOf(row: Row): Kept {
  const [did, at] = (textOrNull(row.mark) ?? "").split(" ");
  const what = String(row.ask);
  return {
    request: String(row.request) as WorkRequestId,
    kind: String(row.kind) as WorkKindName,
    ask: JSON.parse(what) as JsonValue,
    subject: textOrNull(row.subject) as Id<string> | null,
    at: String(row.at) as Instant,
    what,
    mark: did && at ? { did, at: Date.parse(at) } : null,
  };
}
const isDone = ({ mark }: Kept): boolean => mark?.did === "done";

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const memberRoute: typeof C.memberRoute = (feed) => {
  const state = State.of(feed);
  return {
    route: "member",
    // Nothing is handed over yet, so what does it isn't kept.
    registered: () => undefined,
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
          .some((one) => !isDone(one) && one.kind === kind && one.what === what && one.subject === subject);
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

/** A member's requests that are to do, and those they marked done so lately that they may bring them back, which the feed
 *  leaves out of the list by the mark. */
export const askedBy = (state: State, asker: Actor): readonly Held[] =>
  state
    .rows(ofAsker(asker))
    .map(keptOf)
    .filter((one) => !isDone(one) || (one.mark?.at ?? 0) >= state.given.clock.now() - BACK);

// ---- how one goes ----

function remove(tx: Transaction, requests: readonly string[]): void {
  const named = JSON.stringify(requests);
  for (const table of [ASKED_WHAT, ASKED_OF, ASKED])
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
  const held = state
    .rows(ofAsker(ctx.caller))
    .map(keptOf)
    .find(({ request }) => `${ITEM}${request}` === item);
  if (held === undefined || (await state.given.asked(ctx, held)) === null) return refuse("asked_unknown");
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const { request } = held;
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
      return accept({ item, expunged: true as const });
    }),
  );
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askedExpungedUnderHold: typeof C.askedExpungedUnderHold = (feed, after, limit) =>
  despiteHold(State.of(feed).given.store, PACKAGE_NAME, [ASKED_WHAT], after, limit);

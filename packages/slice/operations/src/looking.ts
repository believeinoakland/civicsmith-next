// Looking at the addresses of a watch or a named request: each tried in order until one gives the document, a look
// written for each; and taking up the captures that went on by themselves.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { type StandingOrder } from "@civicsmith/intake-gathering";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { actRunning, type NotRunning, noteTurn, type StandingAct, type TurnOf } from "@civicsmith/slice-standing-acts";
import type { CannotTell, Found, Look, RequestFields, WatchBasis } from "../contract.ts";
import { isClosed } from "./address.ts";
import { addressesOf } from "./asking.ts";
import { askUnder, type Came, directing, endOf, requestOf, servedOf } from "./fetching.ts";
import { judge, noteKind, settle } from "./judging.ts";
import { fallbackFrom, OWN_STOPS, removedAs } from "./looks.ts";
import { type Asking, fieldsOf, heldAct, heldAsking, stands } from "./sight.ts";
import { type OperationsState, plan, runIn } from "./state.ts";
import { ADDRESS, LOOK, OPEN, SOURCE } from "./tables.ts";
import { at, bit, DAY, json, MINUTE, msOf, numberOrNull, textOrNull, written } from "./values.ts";

type Because = Look["because"];

/** What a watch says: its address, how that is captured, and how the watch came to be. */
export type WatchFields = Pick<RequestFields, "page" | "archiveSave"> & {
  readonly address: string;
  readonly basis: WatchBasis;
};

function orderFor(act: StandingAct, address: Row, mayArchive: boolean): StandingOrder {
  const fields = fieldsOf<WatchFields & Partial<RequestFields>>(act);
  return {
    address: String(address.address),
    directedBy: directing(act.act, "request"),
    look: { kind: act.kind === "watch" ? "watch" : "request", act: act.act },
    page: fields.page,
    weighing: fields.weighing ?? null,
    purpose: { question: null, project: act.project },
    archiveSave: fields.archiveSave,
    formats: null,
    // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
    archives: mayArchive ? "may" : "not_yet",
  };
}

// ---- writing a look ----

type Made = {
  /** Whose turn it was made in. */
  readonly of: TurnOf;
  readonly by: Actor;
  readonly because: Because;
  readonly address: Row;
  readonly came: Came;
};

const servedMs = (came: Came): number | null =>
  came.came !== "document" || came.servedAt === null ? null : msOf(came.servedAt);

/** Writes a look that was made, not settled, answering its number. */
// canon:sygewt — Every look is recorded, including one that found nothing
function write(
  state: OperationsState,
  tx: Transaction,
  { act, row: asked }: Asking,
  { of, by, because, address, came }: Made,
): number {
  const now = state.now();
  const document = came.came === "document" ? came.document : null;
  const found: Found = came.came === "document" ? { found: "waiting", for: "reading", since: at(now) } : came.found;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LOOK} (act, standing, at, at_ms, as_member, because, address, address_key, moved_to, route, word, found, against, document, is_new, settled, check_ms, served_ms) VALUES (${act.act}, ${of.standing}, ${at(now)}, ${now}, ${by}, ${because}, ${String(address.address)}, ${String(address.address_key)}, ${came.movedTo}, ${came.route}, ${found.found}, ${written(found)}, ${textOrNull(asked.against)}, ${document}, ${bit(came.came === "document" && came.isNew)}, 0, ${now + DAY}, ${servedMs(came)}) RETURNING look`,
  );
  return Number(row?.look);
}

/** Writes a look and all that follows from it as far as can be told now, answering its row; or `null` where all of the
 *  act was expunged while it was asked, of which nothing is written any more. */
async function record(state: OperationsState, ctx: CallContext, name: string, made: Made): Promise<Row | null> {
  const { came, address } = made;
  const key = String(address.address_key);
  const before = heldAsking(state, name);
  if (before === null) return null;
  const judged =
    came.came === "document"
      ? await judge(state, ctx, before, textOrNull(before.row.against), {
          document: came.document,
          key,
          at: state.instant(),
        })
      : null;
  const number = state.write(null, (tx) => {
    if (heldAct(state, name) === null) return null;
    const look = write(state, tx, before, made);
    if (judged !== null) settle(state, tx, ctx, look, judged);
    else if (came.came !== "document") {
      const { found } = came;
      const told = found.found === "removed" ? removedAs(state, before, { key, at: state.now() }, found.status) : found;
      settle(state, tx, ctx, look, { found: told, rendered: false });
    }
    if (came.came === "open") {
      const { request, until } = came;
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${OPEN} (request, act, place, address, look, by, because, turn, asked_ms, until_ms, check_ms, state) VALUES (${request}, ${name}, ${Number(address.place)}, ${String(address.address)}, ${came.found.found === "waiting" ? look : null}, ${made.by}, ${made.because}, ${written(made.of)}, ${state.now()}, ${until}, ${checkAt(state, until)}, ${came.found.found})`,
      );
    }
    return look;
  });
  return number === null ? null : state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${number}`);
}

/** When a capture that goes on by itself is asked about again, if no feed tells of it first. */
const checkAt = (state: OperationsState, until: number | null): number =>
  until === null || until <= state.now() ? state.now() + 10 * MINUTE : until + MINUTE;

// ---- a turn ----

const NOTHING_CAME: readonly CannotTell[] = ["not_rendered", ...OWN_STOPS, "version_removed"];

/** Whether what an address gave ends the turn: it gave the document, or the document is still to come from it. */
const gave = (found: Found): boolean =>
  ["first", "unchanged", "changed", "waiting", "held_back"].includes(found.found) ||
  (found.found === "indeterminate" && !NOTHING_CAME.includes(found.why));

/** Why a turn could not be taken at all: the act does not run, by fetch's own judgment of the order. */
export type Stopped = Extract<NotRunning, "fetching_paused" | "member_gone" | "browser_unread"> | "not_in_force";
const STOPS: Readonly<Record<string, Stopped>> = {
  unattended_paused: "fetching_paused",
  member_gone: "member_gone",
  browser_unread: "browser_unread",
  act_not_in_force: "not_in_force",
  fetch_not_callers: "not_in_force",
};

/** Whose turn an act's is, as whoever goes on with it later keeps it. */
export const turnOf = ({ act, standing, behind }: StandingAct): TurnOf => ({ act, standing, behind });

const isOpenAt = (state: OperationsState, act: string, place: number): number | null | undefined => {
  const row = state.row(
    sql`SELECT check_ms FROM ${OPEN} WHERE act = ${act} AND place = ${place} AND n IS NULL LIMIT 1`,
  );
  return row === null ? undefined : numberOrNull(row.check_ms);
};

/** Takes one turn of an act: asks its addresses in order, from the place given, until one gives the document. In the
 *  scheduler's call one whose capture still goes on is not asked for a second time. */
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
export async function takeTurn(
  state: OperationsState,
  ctx: CallContext,
  name: string,
  because: Because,
  from = 0,
): Promise<{ readonly looks: readonly Row[]; readonly stopped: Stopped | null }> {
  const began = heldAct(state, name);
  if (began === null) return { looks: [], stopped: null };
  const of = turnOf(began);
  const looks: Row[] = [];
  let stopped: Stopped | null = null;
  let goesOn: number | null = null;
  for (const address of addressesOf(state, name)) {
    const place = Number(address.place);
    if (place < from) continue;
    const act = heldAct(state, name);
    if (act === null) break;
    const by = because === "member_asked" ? ctx.caller : act.behind.member;
    const took = async (came: Came): Promise<Row | null> => {
      const look = await record(state, ctx, name, { of, by, because, address, came });
      if (look !== null) looks.push(look);
      return look;
    };
    if (because === "due") {
      const open = isOpenAt(state, name, place);
      if (open !== undefined) {
        goesOn = open;
        continue;
      }
    }
    if (isClosed(state, String(address.address))) {
      const closed: Came = {
        came: "found",
        found: { found: "not_sent", why: "address_closed" },
        movedTo: null,
        route: null,
      };
      await took(closed);
      continue;
    }
    const due = fallbackFrom(state, name, String(address.address_key));
    const mayArchive = due !== null && due <= state.now();
    const came = await askUnder(state, ctx, orderFor(act, address, mayArchive));
    if (came.came === "refused" && because !== "member_asked" && came.code in STOPS) {
      stopped = STOPS[came.code] ?? null;
      break;
    }
    const told: Came =
      came.came === "refused"
        ? { came: "found", found: { found: "not_sent", why: came.code }, movedTo: null, route: null }
        : came;
    const look = await took(told);
    // The archive fallback is one address's own.
    if (look === null || because === "archive_due" || gave(json<Found>(look.found))) break;
  }
  finish(state, of, looks, stopped, goesOn);
  return { looks, stopped };
}

/** Counts the act's next turn from the one just taken. A turn held back by our own pacing comes again once that ends. */
function finish(
  state: OperationsState,
  of: TurnOf,
  looks: readonly Row[],
  stopped: Stopped | null,
  goesOn: number | null,
): void {
  const last = looks.at(-1);
  state.write(null, (tx) => {
    if (last !== undefined) {
      const found = json<Found>(last.found);
      const next = found.found === "held_back" ? found.until : null;
      noteTaken(state, tx, of, { turn: "taken", next, by: String(last.as_member) as Actor }, null);
    } else if (stopped === "browser_unread") noteFor(state, tx, of, { turn: "unsent" });
    // Every address is still being asked: the turn comes once one of them has ended.
    else if (stopped === null) noteFor(state, tx, of, { turn: "put_off", next: at(goesOn ?? state.now() + DAY) });
  });
}

type Turn = Parameters<typeof noteTurn>[3];

/** Notes what became of a turn, where its act is held still. */
function noteFor(state: OperationsState, tx: Transaction, of: TurnOf, turn: Turn): void {
  const act = heldAct(state, of.act);
  if (act !== null) noteTurn(state.hold(act.kind), tx, of, turn);
}

/** Notes that a turn was taken, and the address it goes on from where it isn't over, `null` for none; the second only
 *  of the standing it was of. */
function noteTaken(
  state: OperationsState,
  tx: Transaction,
  of: TurnOf,
  turn: Extract<Turn, { readonly turn: "taken" }>,
  resume: number | null,
): void {
  const act = heldAct(state, of.act);
  if (act !== null && stands(act) && act.standing === of.standing)
    runIn(tx, sql`UPDATE ${SOURCE} SET resume = ${resume} WHERE act = ${of.act}`);
  noteFor(state, tx, of, turn);
}

// ---- what waited ----

/** Judges anew a look whose document waited for its safety check or its reading. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function judgeAgain(state: OperationsState, ctx: CallContext, look: Row): Promise<void> {
  const name = String(look.act);
  const asking = heldAsking(state, name);
  if (asking === null || look.document === null) return;
  const document = String(look.document);
  const against = textOrNull(look.against) ?? textOrNull(asking.row.against);
  const key = String(look.address_key);
  const judged = await judge(state, ctx, asking, against, { document, key, at: at(Number(look.at_ms)) });
  state.write(null, (tx) => {
    // All of the act may have been expunged meanwhile.
    const act = heldAct(state, name);
    if (act === null) return;
    settle(state, tx, ctx, Number(look.look), judged);
    noteKind(state, tx, ctx, name);
    plan(state, tx, act);
  });
}

/** Whom what a capture that went on by itself came to was fetched as: by what capture notes of the document's arrival,
 *  and where nothing arrived, as the act's mandate in the scheduler's call has it (`readers.ts`). */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
function presentedAs(state: OperationsState, act: StandingAct, open: Row, came: Came | null): Actor {
  const [asker, behind] = [String(open.by) as Actor, act.behind.member];
  if (came?.came === "document") {
    const by = arrivalsOf(state.given.capturing, came.document)
      .filter((one) => msOf(one.at) >= Number(open.asked_ms))
      .map((one) => one.by)
      .findLast((one) => one === asker || one === behind);
    if (by != null) return by;
  }
  return open.because === "member_asked" && !actRunning(state.given.acts, act).runs ? asker : behind;
}

/** Takes up a capture of a look's that went on by itself, once it has ended or its source failed again. */
export async function takeUp(state: OperationsState, ctx: CallContext, open: Row): Promise<void> {
  const name = String(open.act);
  const asking = heldAsking(state, name);
  const gone = () =>
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${OPEN} WHERE request = ${String(open.request)}`));
  if (asking === null) return void gone();
  const { act } = asking;
  const request = requestOf(state, directing(act.act, "request"), String(open.request));
  const ended: Came | null =
    request === null
      ? { came: "found", found: { found: "not_sent", why: "act_not_in_force" }, movedTo: null, route: null }
      : endOf(state, ctx, request, Number(open.asked_ms), servedOf(open));
  if (ended === null && request !== null) return again(state, ctx, asking, open, request.until);
  if (ended === null) return;
  const [address] = state.rows(
    sql`SELECT * FROM ${ADDRESS} WHERE act = ${name} AND place = ${Number(open.place)} AND address = ${String(open.address)}`,
  );
  const because = String(open.because) as Because;
  const of = json<TurnOf>(open.turn);
  const by = presentedAs(state, act, open, ended);
  if (open.look !== null) await answer(state, ctx, asking, { number: Number(open.look), by, came: ended });
  else if (address !== undefined && !(ended.came === "found" && ended.found.found === "not_sent"))
    await record(state, ctx, name, { of, by, because, address, came: ended });
  gone();
  const next = Number(open.place) + 1;
  // What this address did not give, the next is asked for, where the turn ended here.
  const goesOn = ended.came === "found" && open.state !== "unreachable" && next < addressesOf(state, name).length;
  state.write(null, (tx) => {
    const turn = { turn: "taken", next: goesOn ? state.instant() : null, by } as const;
    noteTaken(state, tx, of, turn, goesOn ? next : null);
  });
}

/** Settles a look that waited for its capture, by what that came to. */
async function answer(
  state: OperationsState,
  ctx: CallContext,
  asking: Asking,
  { number, by, came }: { readonly number: number; readonly by: string; readonly came: Came },
): Promise<void> {
  const look = state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${number} AND settled = 0`);
  if (look === null) return;
  const key = String(look.address_key);
  if (came.came !== "document") {
    const { found } = came;
    const told =
      found.found === "removed" ? removedAs(state, asking, { key, at: Number(look.at_ms) }, found.status) : found;
    state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${LOOK} SET as_member = ${by}, moved_to = ${came.movedTo} WHERE look = ${number}`);
      settle(state, tx, ctx, number, { found: told, rendered: false });
    });
    return;
  }
  const { document, isNew, movedTo, route } = came;
  const against = textOrNull(asking.row.against);
  const judged = await judge(state, ctx, asking, against, { document, key, at: state.instant() });
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${LOOK} SET as_member = ${by}, document = ${document}, against = ${against}, is_new = ${bit(isNew)}, moved_to = ${movedTo}, route = ${route}, served_ms = ${servedMs(came)} WHERE look = ${number} AND settled = 0`,
    );
    settle(state, tx, ctx, number, judged);
  });
}

/** Notes that a capture which waits after a failure was tried once more and failed: another look, which capture made by
 *  itself. */
async function again(
  state: OperationsState,
  ctx: CallContext,
  { act }: Asking,
  open: Row,
  until: string | null,
): Promise<void> {
  const now = state.now();
  const next = until === null ? null : Date.parse(until);
  const before = numberOrNull(open.until_ms);
  const failedAgain = open.state === "unreachable" && next !== null && before !== null && next > before + MINUTE;
  if (failedAgain) {
    const last = state.row(
      sql`SELECT found FROM ${LOOK} WHERE act = ${act.act} AND address = ${String(open.address)} AND word = 'unreachable' ORDER BY look DESC LIMIT 1`,
    );
    const [address] = state.rows(
      sql`SELECT * FROM ${ADDRESS} WHERE act = ${act.act} AND place = ${Number(open.place)}`,
    );
    if (last !== null && address !== undefined)
      await record(state, ctx, act.act, {
        of: json<TurnOf>(open.turn),
        by: presentedAs(state, act, open, null),
        because: String(open.because) as Because,
        address,
        came: { came: "found", found: json<Found>(last.found), movedTo: null, route: null },
      });
  }
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${OPEN} SET until_ms = ${next ?? before}, check_ms = ${next === null || next <= now ? now + 10 * MINUTE : next + MINUTE} WHERE request = ${String(open.request)}`,
    ),
  );
}

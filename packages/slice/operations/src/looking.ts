// Looking at the addresses of a watch or a named request: each tried in order until one gives the document, a look
// written for each; and taking up the captures that went on by themselves.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { type StandingOrder } from "@civicsmith/intake-gathering";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CannotTell, Found, Look, NotRunning, RequestFields } from "../contract.ts";
import { isClosed } from "./address.ts";
import { askUnder, type Came, endOf, requestOf, servedOf } from "./fetching.ts";
import { note } from "./history.ts";
import { judge, noteKind, settle } from "./judging.ts";
import { fallbackFrom, OWN_STOPS, removedAs } from "./looks.ts";
import { wasPaused } from "./pausing.ts";
import { plan, whyNot } from "./schedule.ts";
import { actRow } from "./sight.ts";
import { type OperationsState, runIn } from "./state.ts";
import { ACT, ADDRESS, LOOK, OPEN } from "./tables.ts";
import { at, bit, DAY, idOf, json, MINUTE, msOf, numberOrNull, textOrNull, written } from "./values.ts";

type Because = Look["because"];

/** What a watch's document says of how it is captured. */
export type WatchFields = Pick<RequestFields, "page" | "archiveSave"> & { readonly address: string };

/** The act a fetch for a watch or a request is directed by. */
export const directing = (act: string): StandingOrder["directedBy"] => ({
  directed: "act",
  kind: "request",
  act: idOf(act),
});

function orderFor(act: Row, address: Row, mayArchive: boolean): StandingOrder {
  const fields = json<WatchFields & Partial<RequestFields>>(act.fields);
  const name = String(act.act);
  return {
    address: String(address.address),
    directedBy: directing(name),
    look: { kind: act.kind === "watch" ? "watch" : "request", act: idOf(name) },
    page: fields.page,
    weighing: fields.weighing ?? null,
    purpose: { question: null, project: textOrNull<Id<string>>(act.project) },
    archiveSave: fields.archiveSave,
    formats: null,
    // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
    archives: mayArchive ? "may" : "not_yet",
  };
}

// ---- writing a look ----

type Made = {
  readonly by: string;
  readonly because: Because;
  readonly address: Row;
  readonly came: Came;
};

const servedMs = (came: Came): number | null =>
  came.came !== "document" || came.servedAt === null ? null : msOf(came.servedAt);

/** Writes a look that was made, not settled, answering its number. */
// canon:sygewt — Every look is recorded, including one that found nothing
function write(state: OperationsState, tx: Transaction, act: Row, { by, because, address, came }: Made): number {
  const now = state.now();
  const document = came.came === "document" ? came.document : null;
  const found: Found = came.came === "document" ? { found: "waiting", for: "reading", since: at(now) } : came.found;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LOOK} (act, at, at_ms, as_member, because, address, address_key, moved_to, route, word, found, against, document, is_new, settled, check_ms, served_ms) VALUES (${String(act.act)}, ${at(now)}, ${now}, ${by}, ${because}, ${String(address.address)}, ${String(address.address_key)}, ${came.movedTo}, ${came.route}, ${found.found}, ${written(found)}, ${textOrNull(act.against)}, ${document}, ${bit(came.came === "document" && came.isNew)}, 0, ${now + DAY}, ${servedMs(came)}) RETURNING look`,
  );
  return Number(row?.look);
}

/** Writes a look and all that follows from it as far as can be told now, answering its row. */
async function record(state: OperationsState, ctx: CallContext, act: Row, made: Made): Promise<Row> {
  const { came, address } = made;
  const name = String(act.act);
  const key = String(address.address_key);
  const against = textOrNull(act.against);
  const judged =
    came.came === "document"
      ? await judge(state, ctx, act, against, { document: came.document, key, at: state.instant() })
      : null;
  const number = state.write(null, (tx) => {
    const look = write(state, tx, act, made);
    if (judged !== null) settle(state, tx, ctx, look, judged);
    else if (came.came !== "document") {
      const { found } = came;
      const told = found.found === "removed" ? removedAs(state, act, { key, at: state.now() }, found.status) : found;
      settle(state, tx, ctx, look, { found: told, rendered: false });
    }
    if (came.came === "open") {
      const { request, until } = came;
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${OPEN} (request, act, place, address, look, by, because, asked_ms, until_ms, check_ms, state) VALUES (${request}, ${name}, ${Number(address.place)}, ${String(address.address)}, ${came.found.found === "waiting" ? look : null}, ${made.by}, ${made.because}, ${state.now()}, ${until}, ${checkAt(state, until)}, ${came.found.found})`,
      );
    }
    return look;
  });
  return state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${number}`) as Row;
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

export const addressesOf = (state: OperationsState, act: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${ADDRESS} WHERE act = ${act} ORDER BY place`);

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
  const looks: Row[] = [];
  let stopped: Stopped | null = null;
  let goesOn: number | null = null;
  for (const address of addressesOf(state, name)) {
    const place = Number(address.place);
    if (place < from) continue;
    const act = actRow(state, name);
    if (act === null) break;
    const by = because === "member_asked" ? ctx.caller : String(act.behind);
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
      looks.push(await record(state, ctx, act, { by, because, address, came: closed }));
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
    const look = await record(state, ctx, actRow(state, name) ?? act, { by, because, address, came: told });
    looks.push(look);
    // The archive fallback is one address's own.
    if (because === "archive_due" || gave(json<Found>(look.found))) break;
  }
  finish(state, name, looks, stopped, goesOn);
  return { looks, stopped };
}

/** Counts the act's next turn from the one just taken. A turn held back by our own pacing comes again once that ends. */
function finish(
  state: OperationsState,
  name: string,
  looks: readonly Row[],
  stopped: Stopped | null,
  goesOn: number | null,
): void {
  state.write(null, (tx) => {
    const now = state.now();
    // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
    if (stopped === "browser_unread") runIn(tx, sql`UPDATE ${ACT} SET blocked = ${now} WHERE act = ${name}`);
    if (looks.length > 0) {
      const last = json<Found>(looks.at(-1)?.found);
      const hold = last.found === "held_back" ? Date.parse(last.until) : null;
      runIn(
        tx,
        sql`UPDATE ${ACT} SET looked_ms = ${now}, hold_ms = ${hold}, resume = NULL, blocked = NULL WHERE act = ${name}`,
      );
    } else if (stopped === null)
      // Every address is still being asked: the turn comes once one of them has ended.
      runIn(tx, sql`UPDATE ${ACT} SET hold_ms = ${goesOn ?? now + DAY} WHERE act = ${name}`);
    plan(state, tx, name);
  });
}

// ---- turns that passed ----

type Idle = { readonly why: readonly NotRunning[] };

/** Notes why an act whose turn has come does not run, for its history once it does. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function noteIdle(state: OperationsState, tx: Transaction, act: Row, why: readonly NotRunning[]): void {
  const held = act.idle === null ? [] : json<Idle>(act.idle).why;
  const all = [...new Set([...held, ...why])];
  if (all.length > held.length)
    runIn(tx, sql`UPDATE ${ACT} SET idle = ${written({ why: all })} WHERE act = ${String(act.act)}`);
}

/** Writes, as an act runs again, the turns that passed since its last was due, with every reason that held. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function noteMissed(state: OperationsState, act: Row): void {
  const [due, every] = [numberOrNull(act.due), numberOrNull(act.every_ms)];
  if (due === null || every === null) return;
  const now = state.now();
  const turns = Math.floor((now - due) / every);
  if (turns < 1 && act.idle === null) return;
  state.write(null, (tx) => {
    const why = new Set<NotRunning>(act.idle === null ? [] : json<Idle>(act.idle).why);
    if (wasPaused(state, at(due), at(now))) why.add("fetching_paused");
    const [first, ...more] = why;
    if (turns >= 1 && first !== undefined)
      note(state, tx, String(act.act), null, {
        did: "not_run",
        from: at(due),
        until: at(now),
        turns,
        why: [first, ...more],
      });
    runIn(tx, sql`UPDATE ${ACT} SET idle = NULL WHERE act = ${String(act.act)}`);
  });
}

// ---- what waited ----

/** Judges anew a look whose document waited for its safety check or its reading. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function judgeAgain(state: OperationsState, ctx: CallContext, look: Row): Promise<void> {
  const act = actRow(state, String(look.act));
  if (act === null || look.document === null) return;
  const document = String(look.document);
  const against = textOrNull(look.against) ?? textOrNull(act.against);
  const key = String(look.address_key);
  const judged = await judge(state, ctx, act, against, { document, key, at: at(Number(look.at_ms)) });
  state.write(null, (tx) => {
    settle(state, tx, ctx, Number(look.look), judged);
    noteKind(state, tx, ctx, String(act.act));
    plan(state, tx, String(act.act));
  });
}

/** Whom what a capture that went on by itself came to was fetched as: by what capture notes of the document's arrival,
 *  and where nothing arrived, as the act's mandate in the scheduler's call has it (`readers.ts`). */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
function presentedAs(state: OperationsState, act: Row, open: Row, came: Came | null): string {
  const [asker, behind] = [String(open.by), String(act.behind)];
  if (came?.came === "document") {
    const by = arrivalsOf(state.given.capturing, came.document)
      .filter((one) => msOf(one.at) >= Number(open.asked_ms))
      .map((one) => String(one.by))
      .findLast((one) => one === asker || one === behind);
    if (by !== undefined) return by;
  }
  return open.because === "member_asked" && whyNot(state, act).length > 0 ? asker : behind;
}

/** Takes up a capture of a look's that went on by itself, once it has ended or its source failed again. */
export async function takeUp(state: OperationsState, ctx: CallContext, open: Row): Promise<void> {
  const name = String(open.act);
  const request = requestOf(state, directing(name), String(open.request));
  const act = actRow(state, name);
  const gone = () =>
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${OPEN} WHERE request = ${String(open.request)}`));
  if (act === null) return void gone();
  const ended: Came | null =
    request === null
      ? { came: "found", found: { found: "not_sent", why: "act_not_in_force" }, movedTo: null, route: null }
      : endOf(state, ctx, request, Number(open.asked_ms), servedOf(open));
  if (ended === null && request !== null) return again(state, ctx, act, open, request.until);
  if (ended === null) return;
  const [address] = state.rows(
    sql`SELECT * FROM ${ADDRESS} WHERE act = ${name} AND place = ${Number(open.place)} AND address = ${String(open.address)}`,
  );
  const because = String(open.because) as Because;
  const by = presentedAs(state, act, open, ended);
  if (open.look !== null) await answer(state, ctx, act, { number: Number(open.look), by, came: ended });
  else if (address !== undefined && !(ended.came === "found" && ended.found.found === "not_sent"))
    await record(state, ctx, act, { by, because, address, came: ended });
  gone();
  const next = Number(open.place) + 1;
  // What this address did not give, the next is asked for, where the turn ended here.
  const goesOn = ended.came === "found" && open.state !== "unreachable" && next < addressesOf(state, name).length;
  state.write(null, (tx) => {
    const now = state.now();
    runIn(
      tx,
      sql`UPDATE ${ACT} SET looked_ms = ${goesOn ? now - 1 : now}, hold_ms = ${goesOn ? now : null}, resume = ${goesOn ? next : null} WHERE act = ${name}`,
    );
    plan(state, tx, name);
  });
}

/** Settles a look that waited for its capture, by what that came to. */
async function answer(
  state: OperationsState,
  ctx: CallContext,
  act: Row,
  { number, by, came }: { readonly number: number; readonly by: string; readonly came: Came },
): Promise<void> {
  const look = state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${number} AND settled = 0`);
  if (look === null) return;
  const key = String(look.address_key);
  if (came.came !== "document") {
    const { found } = came;
    const told =
      found.found === "removed" ? removedAs(state, act, { key, at: Number(look.at_ms) }, found.status) : found;
    state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${LOOK} SET as_member = ${by}, moved_to = ${came.movedTo} WHERE look = ${number}`);
      settle(state, tx, ctx, number, { found: told, rendered: false });
    });
    return;
  }
  const { document, isNew, movedTo, route } = came;
  const judged = await judge(state, ctx, act, textOrNull(act.against), { document, key, at: state.instant() });
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${LOOK} SET as_member = ${by}, document = ${document}, against = ${textOrNull(act.against)}, is_new = ${bit(isNew)}, moved_to = ${movedTo}, route = ${route}, served_ms = ${servedMs(came)} WHERE look = ${number} AND settled = 0`,
    );
    settle(state, tx, ctx, number, judged);
  });
}

/** Notes that a capture which waits after a failure was tried once more and failed: another look, which capture made by
 *  itself. */
async function again(
  state: OperationsState,
  ctx: CallContext,
  act: Row,
  open: Row,
  until: string | null,
): Promise<void> {
  const now = state.now();
  const next = until === null ? null : Date.parse(until);
  const before = numberOrNull(open.until_ms);
  const failedAgain = open.state === "unreachable" && next !== null && before !== null && next > before + MINUTE;
  if (failedAgain) {
    const last = state.row(
      sql`SELECT found FROM ${LOOK} WHERE act = ${String(act.act)} AND address = ${String(open.address)} AND word = 'unreachable' ORDER BY look DESC LIMIT 1`,
    );
    const [address] = state.rows(
      sql`SELECT * FROM ${ADDRESS} WHERE act = ${String(act.act)} AND place = ${Number(open.place)}`,
    );
    if (last !== null && address !== undefined)
      await record(state, ctx, act, {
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

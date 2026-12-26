// Watching a publisher's docket: the one watch a case has, however many members set it; who it presents as; and the
// consumer that reads each watched docket once a day.
import { type AddressCode, keepBrowser } from "@civicsmith/intake-fetch";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { noteAct } from "@civicsmith/slice-import";
import type * as K from "@civicsmith/slice-import-keeping";
import { armImportsHeld } from "@civicsmith/slice-import-keeping";
import { fetchingPause, type PauseNow } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { copyOf } from "./addresses.ts";
import { entryRead, lastRead, type Publisher, readDocket } from "./docket.ts";
import { type Imported, importAsked, importedOf } from "./held.ts";
import { DOCKET_WATCH_ID } from "./ids.ts";
import { RETRY_MS, RUN_MS } from "./limits.ts";
import { type Answer, accept, must, refuse } from "./outcome.ts";
import { batches, orderAfter, pageOf } from "./positions.ts";
import { type ArrivalsState, actRefused, isSession, runIn } from "./state.ts";
import { DOCKET, ENTRY, WATCH, WATCHER } from "./tables.ts";
import { limitOf } from "./values.ts";

export type Watch = { readonly id: C.DocketWatchId; readonly imported: string } & Publisher;
export type Watcher = { readonly member: Actor; readonly at: Instant };

const watchRead = (row: Row): Watch => ({
  id: String(row.watch) as C.DocketWatchId,
  imported: String(row.imported),
  address: String(row.address),
  givenBy: String(row.given_by) as Publisher["givenBy"],
});
export function watchOf(state: ArrivalsState, imported: string): Watch | null {
  const row = state.row(sql`SELECT * FROM ${WATCH} WHERE imported = ${imported}`);
  return row === null ? null : watchRead(row);
}
export function watchNamed(state: ArrivalsState, id: string): Watch | null {
  const row = state.row(sql`SELECT * FROM ${WATCH} WHERE watch = ${id}`);
  return row === null ? null : watchRead(row);
}
export const watchersOf = (state: ArrivalsState, imported: string): readonly Watcher[] =>
  state
    .rows(sql`SELECT member, at FROM ${WATCHER} WHERE imported = ${imported} ORDER BY n`)
    .map((row) => ({ member: String(row.member) as Actor, at: String(row.at) as Instant }));
/** Whether any member watches a case's docket. */
export const isWatched = (state: ArrivalsState, imported: string): boolean =>
  state.has(sql`SELECT 1 AS watched FROM ${WATCHER} WHERE imported = ${imported} LIMIT 1`);
/** The member a watch presents as: the first who set it that is still on the team, or the first of all. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function behindOf(state: ArrivalsState, watchers: readonly Watcher[]) {
  const first = watchers.find(({ member }) => state.given.activeMember(member)) ?? watchers[0];
  if (first === undefined) return null;
  return { member: first.member, since: first.at, active: state.given.activeMember(first.member) };
}

function pauseNow(state: ArrivalsState): PauseNow {
  const pause = fetchingPause(state.given.acts);
  return pause.ok ? pause.value : "pause_unread";
}
/** The last reading of a docket as it is told: when it is tried next is said only where it will be, with a member here
 *  behind its watch and fetching not paused. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
function lastTold(state: ArrivalsState, imported: string): C.DocketRead | null {
  const last = lastRead(state, imported);
  if (last?.outcome !== "unread") return last;
  const isTried = behindOf(state, watchersOf(state, imported))?.active === true && pauseNow(state) === null;
  return isTried ? last : { ...last, next: null };
}
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export function watchShown(state: ArrivalsState, imported: string): C.DocketWatch | null {
  const watch = watchOf(state, imported);
  const setBy = watchersOf(state, imported);
  const behind = behindOf(state, setBy);
  if (watch === null || behind === null) return null;
  const paused = pauseNow(state);
  const last = lastTold(state, imported);
  const isUnread = last?.outcome === "unread" && last.why === "browser_unread";
  const why =
    paused === "pause_unread"
      ? "pause_unread"
      : paused !== null
        ? "fetching_paused"
        : !behind.active
          ? "member_gone"
          : isUnread
            ? "browser_unread"
            : null;
  return {
    watch: watch.id,
    imported: imported as K.ImportId,
    publisher: watch.address,
    givenBy: watch.givenBy,
    setBy,
    behind,
    runs: why === null,
    why,
    last,
    lastWhole: importedOf(state, imported)?.docketReadAt ?? null,
    paused,
  };
}

/** The copy a case's docket is asked at where none is named: the one it came from, else the one its signed text
 *  gives. */
function publisherOf({ editions, keys }: Imported): Publisher | null {
  const given = [
    ...editions.map(({ from }) => from).filter((from) => from !== null),
    ...(keys?.givenBy === "member" ? [keys.address] : []),
  ];
  for (const address of given) {
    const copy = copyOf(address);
    if (copy.ok) return { address: copy.value, givenBy: "member" };
  }
  for (const { address } of editions) {
    const copy = copyOf(address);
    if (copy.ok) return { address: copy.value, givenBy: "case" };
  }
  return null;
}
/** Keeps the act a case's docket is read under, which a case has one of whether or not anybody watches it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
function keepWatch(state: ArrivalsState, tx: Transaction, imported: string, publisher: Publisher): void {
  const { address, givenBy } = publisher;
  if (watchOf(state, imported) === null) {
    const id = must(allocateId(tx, DOCKET_WATCH_ID, Number(state.instant().slice(0, 4)), null), "a watch's id");
    runIn(
      tx,
      sql`INSERT INTO ${WATCH} (imported, watch, address, given_by) VALUES (${imported}, ${id}, ${address}, ${givenBy})`,
    );
  } else runIn(tx, sql`UPDATE ${WATCH} SET address = ${address}, given_by = ${givenBy} WHERE imported = ${imported}`);
}

type ActBarred = "not_a_session" | "capability_missing" | K.ImportUnknown;
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export async function watchRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly imported: string; readonly publisher: string | null },
): Answer<C.DocketWatch, ActBarred | AddressCode | C.PublisherUnknown> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  keepBrowser(state.given.fetching, ctx);
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof watchRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = importAsked(state, args.imported);
    if (!held.ok) return held;
    const { imported: id } = held.value;
    const copy = args.publisher === null ? null : copyOf(args.publisher);
    if (copy !== null && !copy.ok) return copy;
    const before = watchersOf(state, id).length > 0 ? watchOf(state, id) : null;
    const publisher: Publisher | null =
      copy !== null ? { address: copy.value, givenBy: "member" } : (before ?? publisherOf(held.value));
    if (publisher === null) return refuse("publisher_unknown");
    const isOther = before?.address !== publisher.address;
    keepWatch(state, tx, id, publisher);
    const at = state.instant();
    const isNew = !watchersOf(state, id).some(({ member }) => member === ctx.caller);
    if (isNew) {
      runIn(tx, sql`INSERT INTO ${WATCHER} (imported, member, at) VALUES (${id}, ${ctx.caller}, ${at})`);
      noteAct(state.given.within, tx, id, { edition: null, did: "watch_set", by: ctx.caller });
    }
    // It is read soon where nobody watched it, or it is another address's, or its last member's browser was never read.
    if (isNew || isOther)
      runIn(
        tx,
        sql`INSERT INTO ${DOCKET} (imported, due) VALUES (${id}, ${state.now()}) ON CONFLICT (imported) DO UPDATE SET due = excluded.due`,
      );
    const shown = watchShown(state, id);
    if (shown === null) throw new TypeError("import-arrivals: a watch just set is not held");
    return accept(shown);
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}
export async function stopRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly imported: string },
): Answer<{ readonly watch: C.DocketWatch | null }, "not_a_session" | K.ImportUnknown | C.NotWatching> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof stopRun>> => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const held = importAsked(state, args.imported);
    if (!held.ok) return held;
    const { imported: id } = held.value;
    if (!watchersOf(state, id).some(({ member }) => member === ctx.caller)) return refuse("not_watching");
    runIn(tx, sql`DELETE FROM ${WATCHER} WHERE imported = ${id} AND member = ${ctx.caller}`);
    noteAct(state.given.within, tx, id, { edition: null, did: "watch_ended", by: ctx.caller });
    return accept({ watch: watchShown(state, id) });
  });
}
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export async function readNowRun(
  state: ArrivalsState,
  ctx: CallContext,
  args: { readonly imported: string },
): Answer<C.DocketRead, ActBarred | C.PublisherUnknown> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const held = importAsked(state, args.imported);
  if (!held.ok) return held;
  const publisher = watchOf(state, held.value.imported) ?? publisherOf(held.value);
  if (publisher === null) return refuse("publisher_unknown");
  state.write(ctx, (tx) => keepWatch(state, tx, held.value.imported, publisher));
  const watch = watchOf(state, held.value.imported);
  if (watch === null) throw new TypeError("import-arrivals: the act a docket is read under is not held");
  await readDocket({ state, ctx, act: watch.id }, held.value, watch);
  await armImportsHeld(state.given.writing);
  const read = lastTold(state, held.value.imported);
  if (read === null) throw new TypeError("import-arrivals: a reading just made is not held");
  return accept(read);
}
export async function watchReadRun(
  state: ArrivalsState,
  _ctx: CallContext,
  args: { readonly imported: string },
): Answer<{ readonly watch: C.DocketWatch | null }, K.ImportUnknown> {
  const held = importAsked(state, args.imported);
  return held.ok ? accept({ watch: watchShown(state, held.value.imported) }) : held;
}
export async function entriesRun(
  state: ArrivalsState,
  _ctx: CallContext,
  args: { readonly imported: string; readonly after: string | null; readonly limit: number },
): Answer<K.ImportPage<C.EntrySeen> & { readonly last: C.DocketRead | null }, K.ImportUnknown | K.PositionMalformed> {
  const held = importAsked(state, args.imported);
  if (!held.ok) return held;
  const { imported: id } = held.value;
  const list = ["entries", id];
  // Two texts given for one number stand beside each other, in the order they came.
  const from = orderAfter(state, list, args.after, 0);
  if (!from.ok) return from;
  const rows = batches(from.value, (last) =>
    state
      .rows(
        sql`SELECT * FROM (SELECT e.*, row_number() OVER (ORDER BY e.entry, e.n) AS place FROM ${ENTRY} e WHERE e.imported = ${id}) WHERE place > ${last} ORDER BY place LIMIT 100`,
      )
      .map((row) => ({ ...row, n: row.place ?? null })),
  );
  const page = await pageOf(state, list, rows, limitOf(args.limit), (row) => entryRead(state, row));
  return accept({ ...page, last: lastTold(state, id) });
}

// ---- the consumer ----

type DueDocket = { readonly imported: Imported; readonly watch: Watch; readonly due: number };
/** The watched dockets whose member is still here, the one that has waited longest first. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function watched(state: ArrivalsState): readonly DueDocket[] {
  return state
    .rows(
      sql`SELECT w.*, coalesce(d.due, 0) AS due FROM ${WATCH} w LEFT JOIN ${DOCKET} d ON d.imported = w.imported WHERE EXISTS (SELECT 1 FROM ${WATCHER} r WHERE r.imported = w.imported) ORDER BY due, w.imported`,
    )
    .flatMap((row) => {
      const imported = importedOf(state, String(row.imported));
      const behind = behindOf(state, watchersOf(state, String(row.imported)));
      return imported === null || behind?.active !== true
        ? []
        : [{ imported, watch: watchRead(row), due: Number(row.due) }];
    });
}
/** When a docket is next read; never while unattended fetching is paused. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
export function docketsDue(state: ArrivalsState): Instant | null {
  if (pauseNow(state) !== null) return null;
  const [first] = watched(state);
  return first === undefined ? null : instantAt(Math.max(first.due, 0), "millisecond");
}
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function readDockets(state: ArrivalsState, ctx: CallContext): Promise<{ readonly endedRows: boolean }> {
  const until = state.now() + RUN_MS;
  let isAny = false;
  while (state.now() < until && pauseNow(state) === null) {
    const next = watched(state)[0];
    if (next === undefined || next.due > state.now()) break;
    const { imported, watch } = next;
    // Asked for before it is read, so that a reading that stops is made again after a while and not at once.
    state.write(ctx, (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${DOCKET} (imported, due) VALUES (${imported.imported}, ${state.now() + RETRY_MS}) ON CONFLICT (imported) DO UPDATE SET due = excluded.due`,
      ),
    );
    await state.claimed(`docket:${imported.imported}`, () =>
      readDocket({ state, ctx, act: watch.id }, imported, watch),
    );
    isAny = true;
  }
  if (isAny) await armImportsHeld(state.given.writing);
  return { endedRows: isAny };
}

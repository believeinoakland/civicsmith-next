// What operations answers the packages below and above it: what an act may fetch and who may see it; the feed of what
// looks found; who stands behind what; what rests on a document; and what was watched without a break.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Mandate, PublicAddress } from "@civicsmith/intake-fetch";
import type { NamedRequestReaders } from "@civicsmith/intake-gathering";
import type { WatchedReader } from "@civicsmith/intake-review";
import type { RestingReader as LimitReader } from "@civicsmith/intake-withholding";
import type { PauseKind, PauseReader } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  NewsPosition,
  NotRunning,
  OneWatchReader,
  Operating,
  RequestFields,
  SourceNews,
  SweepFields,
} from "../contract.ts";
import { fieldsOf } from "./acting.ts";
import { hostOf, isClosed, isUnder, keyOf } from "./address.ts";
import type { ActKind } from "./ids.ts";
import { hasEnded, looksItself, stands, whyNot } from "./schedule.ts";
import { actRow, seesAct } from "./sight.ts";
import { OperationsState } from "./state.ts";
import { ACT, ADDRESS, LOOK, NEWS } from "./tables.ts";
import { DAY, idOf, isSet, limitOf, msOf, textOrNull, written } from "./values.ts";

// ---- what an act may fetch ----

const isUnattended = (ctx: CallContext): boolean => ctx.class === "scheduler" || ctx.class === "operator";

/** What an act covers: the address asked, and the addresses a redirect may lead it to. None is closed. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
function coversOf(state: OperationsState, act: Row): Mandate["covers"] {
  if (act.kind === "sweep") {
    const { scope } = fieldsOf<SweepFields>(act);
    return (address) => isUnder(address, scope) && !isClosed(state, address);
  }
  const keys = state
    .rows(sql`SELECT address_key FROM ${ADDRESS} WHERE act = ${String(act.act)}`)
    .map(({ address_key }) => String(address_key));
  const hosts = act.kind === "request" ? new Set(fieldsOf<RequestFields>(act).addresses.map(hostOf)) : null;
  return (address: PublicAddress, reached) =>
    !isClosed(state, address) &&
    (keys.includes(keyOf(address)) || (reached === "by_redirect" && (hosts === null || hosts.has(hostOf(address)))));
}

/** The member who last looked there and then, for as long as what they asked for may still be coming. */
const askedBy = (state: OperationsState, act: string): Actor | null =>
  textOrNull<Actor>(
    state.row(
      sql`SELECT as_member FROM ${LOOK} WHERE act = ${act} AND because = 'member_asked' AND at_ms > ${state.now() - 2 * DAY} ORDER BY look DESC LIMIT 1`,
    )?.as_member,
  );

/** What an act authorizes now: in a member's own call, looking there and then; in the scheduler's, only while it runs,
 *  or for what a member asked in a call of theirs and has not all come yet. The pause is fetch's to ask, by the gate. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
const mandateOf =
  (state: OperationsState, ...kinds: readonly ActKind[]) =>
  (ctx: CallContext, act: Id<string>): Mandate | null => {
    const row = actRow(state, act);
    if (row === null || ctx.away || !kinds.includes(String(row.kind) as ActKind)) return null;
    const mandate = (member: Actor, finishes: boolean): Mandate => ({
      member,
      covers: coversOf(state, row),
      finishes,
      directsLogin: () => false,
    });
    if (ctx.class === "interface")
      return row.kind !== "sweep" && seesAct(state, ctx, row) && !hasEnded(state, row)
        ? mandate(ctx.caller, false)
        : null;
    if (ctx.class !== "scheduler") return null;
    const why = whyNot(state, row);
    const behind = String(row.behind) as Actor;
    if (why.length === 0) return mandate(behind, false);
    const asker = hasEnded(state, row) ? null : askedBy(state, act);
    if (asker !== null) return mandate(asker, true);
    return why.every((one) => GOES_ON.includes(one)) ? mandate(behind, false) : null;
  };

/** What keeps an act from another turn and does not end what it is fetching: the first four fetch asks for itself, and
 *  says which it was; the rest came with the document. */
const GOES_ON: readonly NotRunning[] = [
  "fetching_paused",
  "pause_unread",
  "member_gone",
  "browser_unread",
  "backlog_full",
  "done",
  "unwatchable",
  "meetings_unread",
];

const seenOf =
  (state: OperationsState, ...kinds: readonly ActKind[]) =>
  (ctx: CallContext, act: Id<string>): boolean => {
    const row = actRow(state, act);
    if (row === null || !kinds.includes(String(row.kind) as ActKind)) return false;
    return isUnattended(ctx) || seesAct(state, ctx, row);
  };

export const requestReaders = (state: OperationsState): NamedRequestReaders => ({
  mandate: mandateOf(state, "watch", "request"),
  seen: seenOf(state, "watch", "request"),
});
export const sweepMandate = (state: OperationsState) => mandateOf(state, "sweep");
export const sweepSeen = (state: OperationsState) => seenOf(state, "sweep");
export const watchSeen = (state: OperationsState) => seenOf(state, "watch");

// ---- who stands behind what, and what rests on a document ----

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind =
  (operating: Operating, kind: PauseKind): PauseReader =>
  async (member) => {
    const state = OperationsState.of(operating);
    const kinds = written(kind === "sweep" ? ["sweep"] : ["watch", "request"]);
    return state
      .rows(
        sql`SELECT * FROM ${ACT} WHERE behind = ${member} AND kind IN (SELECT value FROM json_each(${kinds})) ORDER BY seq`,
      )
      .filter((act) => looksItself(state, act))
      .map(({ act, project }) => ({ ref: idOf(act), project: textOrNull<Id<string>>(project) }));
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const actsResting =
  (operating: Operating): LimitReader =>
  (documents, within) =>
    OperationsState.of(operating)
      .rows(
        sql`SELECT act FROM ${ACT} WHERE state = 'standing' AND against IN (SELECT value FROM json_each(${written(documents)})) AND (project IS NULL OR project NOT IN (SELECT value FROM json_each(${written(within)}))) ORDER BY seq`,
      )
      .map(({ act }) => idOf(act));

/** Whether an address was watched for the whole team from one instant to another with nothing found changed. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader =
  (operating: Operating): WatchedReader =>
  (address, from, to) => {
    const state = OperationsState.of(operating);
    const answers = state
      .rows(
        sql`SELECT a.act FROM ${ACT} a JOIN ${ADDRESS} d ON d.act = a.act WHERE a.kind = 'watch' AND a.project IS NULL AND d.address_key = ${keyOf(address)}`,
      )
      .map(({ act }) => unbroken(state, String(act), msOf(from), msOf(to)));
    if (answers.includes(true)) return true;
    return answers.includes(false) ? false : null;
  };

function unbroken(state: OperationsState, act: string, from: number, to: number): boolean | null {
  const row = state.row(
    sql`SELECT (SELECT MAX(look) FROM ${LOOK} WHERE act = ${act} AND at_ms <= ${from}) AS first, (SELECT MIN(look) FROM ${LOOK} WHERE act = ${act} AND at_ms >= ${to}) AS last`,
  );
  const [first, last] = [row?.first ?? null, row?.last ?? null];
  if (first === null || last === null) return null;
  const looks = state.rows(
    sql`SELECT word, route, flagged FROM ${LOOK} WHERE act = ${act} AND look BETWEEN ${first} AND ${last}`,
  );
  // An archive's copy that flagged nothing may be older than what is held, and tells of no change.
  const isChange = ({ word, route, flagged }: Row): boolean =>
    word === "removed" || (word === "changed" && (route !== "archive" || isSet(flagged)));
  if (looks.some(isChange)) return false;
  return looks.every(({ word, route }) => word === "unchanged" && route !== "archive") ? true : null;
}

// ---- for the packages above ----

// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export function newsAfter(
  operating: Operating,
  after: NewsPosition | null,
  limit: number,
): { readonly news: readonly SourceNews[]; readonly next: NewsPosition | null } {
  const state = OperationsState.of(operating);
  const news = state
    .rows(
      sql`SELECT n.position, n.news, n.act, a.project, l.address, l.document, l.at FROM ${NEWS} n JOIN ${ACT} a ON a.act = n.act JOIN ${LOOK} l ON l.look = n.look WHERE n.position > ${after ?? 0} ORDER BY n.position LIMIT ${limitOf(limit, 1000)}`,
    )
    .map(
      (row): SourceNews => ({
        position: Number(row.position) as NewsPosition,
        act: String(row.act) as SourceNews["act"],
        project: textOrNull<Id<string>>(row.project),
        address: String(row.address),
        news: String(row.news) as SourceNews["news"],
        document: row.news === "removed" ? null : (textOrNull(row.document) as InformationId | null),
        at: String(row.at) as Instant,
      }),
    );
  return { news, next: news.at(-1)?.position ?? after };
}

// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export function watchReader(operating: Operating): OneWatchReader {
  const state = OperationsState.of(operating);
  const rowOf = (watch: string): Row | null => {
    const row = actRow(state, watch);
    return row?.kind === "watch" ? row : null;
  };
  return Object.freeze({
    seen: (ctx: CallContext, watch: Id<string>): boolean => {
      const row = rowOf(watch);
      return row !== null && seesAct(state, ctx, row);
    },
    standing: (watch: Id<string>) => {
      const row = rowOf(watch);
      if (row === null) return null;
      return {
        address: fieldsOf<{ readonly address: string }>(row).address,
        project: textOrNull<Id<string>>(row.project),
        until: textOrNull(row.ended_day),
        ended: !stands(row) || hasEnded(state, row),
      };
    },
  });
}

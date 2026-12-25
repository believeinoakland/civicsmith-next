// What operations answers the packages below and above it: what an act may fetch and who may see it; the feed of what
// looks found; what rests on a document; and what was watched without a break.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Mandate, PublicAddress } from "@civicsmith/intake-fetch";
import type { NamedRequestReaders } from "@civicsmith/intake-gathering";
import type { WatchedReader } from "@civicsmith/intake-review";
import type { RestingReader as LimitReader } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type ActKind, actFetches, actRunning, addressKey, type StandingAct } from "@civicsmith/slice-standing-acts";
import type { NewsPosition, OneWatchReader, Operating, RequestFields, SourceNews, SweepFields } from "../contract.ts";
import { hostOf, isClosed, isUnder } from "./address.ts";
import { addressesOf } from "./asking.ts";
import type { WatchFields } from "./looking.ts";
import { hasEnded } from "./schedule.ts";
import { fieldsOf, heldAct, heldAsking, seenAct, stands } from "./sight.ts";
import { OperationsState } from "./state.ts";
import { ADDRESS, LOOK, NEWS, SOURCE } from "./tables.ts";
import { DAY, idOf, isSet, limitOf, msOf, textOrNull, written } from "./values.ts";

// ---- what an act may fetch ----

const isUnattended = (ctx: CallContext): boolean => ctx.class === "scheduler" || ctx.class === "operator";

/** What an act covers: the address asked, and the addresses a redirect may lead it to. None is closed. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
function coversOf(state: OperationsState, act: StandingAct): Mandate["covers"] {
  if (act.kind === "sweep") {
    const { scope } = fieldsOf<SweepFields>(act);
    return (address) => isUnder(address, scope) && !isClosed(state, address);
  }
  const keys = addressesOf(state, act.act).map(({ address_key }) => String(address_key));
  const hosts = act.kind === "request" ? new Set(fieldsOf<RequestFields>(act).addresses.map(hostOf)) : null;
  return (address: PublicAddress, reached) =>
    !isClosed(state, address) &&
    (keys.includes(addressKey(address)) ||
      (reached === "by_redirect" && (hosts === null || hosts.has(hostOf(address)))));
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
    const held = heldAct(state, act);
    if (held === null || ctx.away || !kinds.includes(held.kind)) return null;
    const asking = held.kind === "sweep" ? null : heldAsking(state, act);
    const isOver = asking !== null && hasEnded(state, asking);
    const mandate = (member: Actor, finishes: boolean): Mandate => ({
      member,
      covers: coversOf(state, held),
      finishes,
      directsLogin: () => false,
    });
    if (ctx.class === "interface")
      return held.kind !== "sweep" && !isOver && seenAct(state, ctx, act, held.kind) !== null
        ? mandate(ctx.caller, false)
        : null;
    if (ctx.class !== "scheduler") return null;
    if (actRunning(state.given.acts, held).runs) return mandate(held.behind.member, false);
    const asker = isOver ? null : askedBy(state, act);
    if (asker !== null) return mandate(asker, true);
    const goesOn = actFetches(state.hold(held.kind), held.act);
    return goesOn === null ? null : mandate(goesOn, false);
  };

const seenOf =
  (state: OperationsState, ...kinds: readonly ActKind[]) =>
  (ctx: CallContext, act: Id<string>): boolean => {
    if (!isUnattended(ctx)) return seenAct(state, ctx, act, ...kinds) !== null;
    const held = heldAct(state, act);
    return held !== null && kinds.includes(held.kind);
  };

export const requestReaders = (state: OperationsState): NamedRequestReaders => ({
  mandate: mandateOf(state, "watch", "request"),
  seen: seenOf(state, "watch", "request"),
});
export const sweepMandate = (state: OperationsState) => mandateOf(state, "sweep");
export const sweepSeen = (state: OperationsState) => seenOf(state, "sweep");
export const watchSeen = (state: OperationsState) => seenOf(state, "watch");

// ---- what rests on a document ----

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const actsResting =
  (operating: Operating): LimitReader =>
  (documents, within) => {
    const state = OperationsState.of(operating);
    return state
      .rows(
        sql`SELECT act FROM ${SOURCE} WHERE against IN (SELECT value FROM json_each(${written(documents)})) AND (project IS NULL OR project NOT IN (SELECT value FROM json_each(${written(within)}))) ORDER BY seq`,
      )
      .map(({ act }) => heldAct(state, String(act)))
      .filter((act) => act !== null && stands(act))
      .map((act) => idOf(act?.act));
  };

/** Whether an address was watched for the whole team from one instant to another with nothing found changed. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader =
  (operating: Operating): WatchedReader =>
  (address, from, to) => {
    const state = OperationsState.of(operating);
    const answers = state
      .rows(
        sql`SELECT s.act FROM ${SOURCE} s JOIN ${ADDRESS} d ON d.act = s.act WHERE s.kind = 'watch' AND s.project IS NULL AND d.address_key = ${addressKey(address)}`,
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
      sql`SELECT n.position, n.news, n.act, s.project, l.address, l.document, l.at FROM ${NEWS} n JOIN ${SOURCE} s ON s.act = n.act JOIN ${LOOK} l ON l.look = n.look WHERE n.position > ${after ?? 0} ORDER BY n.position LIMIT ${limitOf(limit, 1000)}`,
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
  return Object.freeze({
    seen: (ctx: CallContext, watch: Id<string>): boolean => seenAct(state, ctx, watch, "watch") !== null,
    standing: (watch: Id<string>) => {
      const asking = heldAsking(state, watch);
      if (asking?.act.kind !== "watch") return null;
      const { act, row } = asking;
      return {
        address: fieldsOf<WatchFields>(act).address,
        project: act.project,
        until: textOrNull(row.ended_day),
        ended: !stands(act) || hasEnded(state, asking),
      };
    },
  });
}

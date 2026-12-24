// What following answers the packages below and above it: what a follow may fetch and who may see it; which bodies are
// followed over which days; who stands behind what; what rests on a document; and what was watched without a break.

import type { Mandate, MandateReader, OtherRoutes, PublicAddress } from "@civicsmith/intake-fetch";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { WatchedReader } from "@civicsmith/intake-review";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { PauseReader } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { FollowReader } from "@civicsmith/substrate-time";
import type { Following, NotRead } from "../contract.ts";
import { hostOf, isClosed, keyOf } from "./address.ts";
import { interestMandate, seesInterest } from "./interests.ts";
import { bodyAt } from "./legislative.ts";
import { accept } from "./outcome.ts";
import {
  addressesOf,
  barredBy,
  dayOf,
  hasEnded,
  isDay,
  isLive,
  policyAddress,
  stands,
  subjectOf,
  whyNot,
} from "./schedule.ts";
import { followedRow, isPolicy, isTeams, limitsOf, seesFollowed } from "./sight.ts";
import { FollowingState } from "./state.ts";
import { ENTRY, FOLLOWED, LOOK } from "./tables.ts";
import { DAY, idOf, isObject, isSet, msOf, textOrNull, written } from "./values.ts";

// ---- what is followed may fetch ----

/** Where every address of one body's records lies: its system's interface, for this publisher alone. */
const API = /^https:\/\/webapi\.legistar\.com\/v1\/([^/?#]+)\//;

/** What a reading covers: the addresses its subject names, the publisher's other routes to them, and, by a redirect,
 *  what stands on their hosts; a policy's, whatever public address its own leads to. None is closed. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
function coversOf(state: FollowingState, ctx: CallContext, row: Row): Mandate["covers"] {
  if (row.kind === "body") {
    const at = bodyAt(state, ctx, String(row.about));
    return (address) => at !== null && API.exec(address)?.[1] === encodeURIComponent(at.system.client);
  }
  const named = isPolicy(row) ? [policyAddress(row)] : addressesOf(subjectOf(row));
  const routes = publisherRoutes(state.given.view);
  const keys = new Set(named.map(keyOf));
  for (const address of named) {
    const read = readPublicAddress(address);
    for (const other of read.ok ? routes(read.value) : []) keys.add(keyOf(other));
  }
  const hosts = isPolicy(row) ? null : new Set([...keys].map(hostOf));
  return (address: PublicAddress, reached) =>
    !isClosed(state, address) &&
    (keys.has(keyOf(address)) || (reached === "by_redirect" && (hosts === null || hosts.has(hostOf(address)))));
}

/** The member who last asked for a reading there and then, for as long as what they asked for may still be coming. */
const askedBy = (state: FollowingState, followed: string): Actor | null =>
  textOrNull<Actor>(
    state.row(
      sql`SELECT as_member FROM ${LOOK} WHERE followed = ${followed} AND because = 'member_asked' AND at_ms > ${state.now() - 2 * DAY} ORDER BY look DESC LIMIT 1`,
    )?.as_member,
  );

/** What keeps something from another turn and does not end what it is fetching: fetch asks for each itself, and says
 *  which it was. */
const GOES_ON: readonly NotRead[] = ["fetching_paused", "pause_unread", "member_gone", "browser_unread"];

/** What something followed authorizes now: in a member's own call, reading there and then; in the scheduler's, only
 *  while it is read, or for what a member asked in a call of theirs and has not all come yet. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export const mandateOf =
  (state: FollowingState): MandateReader =>
  (ctx: CallContext, followed: Id<string>): Mandate | null => {
    if (ctx.away) return null;
    const row = followedRow(state, followed);
    if (row === null) return interestMandate(state, ctx, followed);
    const mandate = (member: Actor, finishes: boolean): Mandate => ({
      member,
      covers: coversOf(state, ctx, row),
      finishes,
      directsLogin: () => false,
    });
    const isBarred = hasEnded(state, row) || barredBy(state, ctx, row) !== null || (isPolicy(row) && !stands(row));
    if (ctx.class === "interface")
      return seesFollowed(state, ctx, row) && !isBarred ? mandate(ctx.caller, false) : null;
    if (ctx.class !== "scheduler") return null;
    const why = whyNot(state, row, ctx);
    const behind = String(row.behind) as Actor;
    if (why.length === 0) return mandate(behind, false);
    const asker = isBarred ? null : askedBy(state, followed);
    if (asker !== null) return mandate(asker, true);
    return why.every((one) => GOES_ON.includes(one)) ? mandate(behind, false) : null;
  };

/** Whether a call may see something followed, as the log of looks and provenance ask of whatever a fetch was for. */
export const seenBy =
  (state: FollowingState) =>
  (ctx: CallContext, followed: Id<string>): boolean => {
    const row = followedRow(state, followed);
    if (row === null) return seesInterest(state, ctx, followed) ?? false;
    return ctx.class === "scheduler" || ctx.class === "operator" || seesFollowed(state, ctx, row);
  };

// ---- the publisher's other routes ----

type Loose = { readonly [key: string]: unknown };

const matches = (pattern: unknown, path: string): boolean => {
  if (!isObject(pattern) || typeof pattern.re !== "string") return true;
  try {
    return new RegExp(pattern.re, typeof pattern.flags === "string" ? pattern.flags.replace(/[^iu]/g, "") : "").test(
      path,
    );
  } catch {
    return false;
  }
};

/** The other addresses by which a publisher serves the same record: the same place on each other host that the profiles
 *  name for that one system of its own. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export const publisherRoutes =
  (view: ViewReader): OtherRoutes =>
  (address) => {
    const [, host = "", place = ""] = /^https?:\/\/([^/?#]+)([^#]*)/i.exec(address) ?? [];
    const { systems } = view();
    const routes = new Set<PublicAddress>();
    for (const system of (Array.isArray(systems) ? systems : []).filter(isObject) as readonly Loose[]) {
      const hosts = Array.isArray(system.hosts) ? system.hosts.map((one) => String(one).toLowerCase()) : [];
      if (system.republishes === true || !hosts.includes(host.toLowerCase()) || !matches(system.path, place)) continue;
      for (const other of hosts) {
        const read = other === host.toLowerCase() ? null : readPublicAddress(`https://${other}${place}`);
        if (read?.ok === true) routes.add(read.value);
      }
    }
    return [...routes];
  };

// ---- which bodies are followed ----

/** The day after one. */
const next = (day: string): string => new Date(Date.parse(`${day}T00:00:00Z`) + DAY).toISOString().slice(0, 10);

/** The days a follow counts for: a body's its period, a proceeding's every day; and of one that ended or was stopped,
 *  only those before it did. */
function daysOf(state: FollowingState, row: Row): { readonly from: string; readonly until: string } {
  const subject = subjectOf(row);
  const [from, until] =
    subject.of === "body" ? [subject.period.from, subject.period.until ?? "9999-12-31"] : ["0000-01-01", "9999-12-31"];
  if (isLive(state, row)) return { from, until };
  const stopped = stands(row)
    ? Number(row.ended_ms)
    : msOf(
        String(
          state.row(
            sql`SELECT at FROM ${ENTRY} WHERE followed = ${String(row.followed)} AND did = 'stopped' ORDER BY n DESC LIMIT 1`,
          )?.at ?? row.behind_at,
        ),
      );
  const last = dayOf(state, Math.min(stopped, row.ended_ms === null ? stopped : Number(row.ended_ms)) - DAY);
  return { from, until: last < until ? last : until };
}

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:m3nb22 — A count is a disclosure
export const followReader =
  (following: Following): FollowReader =>
  (ctx, body, from, to) => {
    const state = FollowingState.of(following);
    if (!isDay(from) || !isDay(to)) return accept(false);
    const spans = state
      .rows(sql`SELECT * FROM ${FOLLOWED} WHERE about = ${body} AND kind IN ('body', 'register') ORDER BY seq`)
      .filter((row) => ctx.class === "scheduler" || seesFollowed(state, ctx, row))
      .filter((row) => {
        const subject = subjectOf(row);
        return subject.of === "body" || (subject.of === "register" && subject.about?.of === "proceeding");
      })
      .map((row) => daysOf(state, row))
      .sort((a, b) => (a.from < b.from ? -1 : 1));
    // Each day asked is covered by one follow or another.
    let day = from;
    for (const span of spans)
      if (span.from <= day && span.until >= day) day = span.until >= to ? "" : next(span.until);
      else if (day === "") break;
    return accept(day === "" || day > to);
  };

// ---- who stands behind what, and what rests on a document ----

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind =
  (following: Following): PauseReader =>
  async (member) => {
    const state = FollowingState.of(following);
    return state
      .rows(sql`SELECT * FROM ${FOLLOWED} WHERE behind = ${member} ORDER BY seq`)
      .filter((row) => isLive(state, row))
      .flatMap((row) => {
        const ref = idOf(row.followed);
        if (!isPolicy(row)) return [{ ref, project: textOrNull<Id<string>>(row.project) }];
        const limits = limitsOf(state, String(row.about));
        return limits === null ? [{ ref, project: null }] : limits.map((project) => ({ ref, project }));
      });
  };

/** What rests here on documents that are to be limited to some projects, and is seen from outside them: each follow and
 *  each policy's watch that met one or rests on it. A flag for a second look, and whose meetings a document is about, go
 *  with the document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const followsResting =
  (following: Following): RestingReader =>
  (documents, within) => {
    const state = FollowingState.of(following);
    const listed = written(documents);
    return state
      .rows(
        sql`SELECT * FROM ${FOLLOWED} WHERE text IN (SELECT value FROM json_each(${listed})) OR followed IN (SELECT followed FROM ${LOOK} WHERE document IN (SELECT value FROM json_each(${listed}))) ORDER BY seq`,
      )
      .filter((row) => {
        const seen = isPolicy(row)
          ? limitsOf(state, String(row.about))
          : row.project === null
            ? null
            : [String(row.project)];
        return seen === null || !seen.every((project) => within.includes(project as Id<string>));
      })
      .map((row) => idOf(row.followed));
  };

// ---- what was watched without a break ----

/** Whether an address was read for the whole team from one instant to another with nothing found changed. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader =
  (following: Following): WatchedReader =>
  (address, from, to) => {
    const state = FollowingState.of(following);
    const key = keyOf(address);
    const answers = state
      .rows(
        sql`SELECT * FROM ${FOLLOWED} WHERE followed IN (SELECT DISTINCT followed FROM ${LOOK} WHERE address_key = ${key})`,
      )
      .filter((row) => isTeams(state, row))
      .map((row) => unbroken(state, String(row.followed), key, msOf(from), msOf(to)));
    if (answers.includes(true)) return true;
    return answers.includes(false) ? false : null;
  };

/** The looks are taken by when each was made: a copy given may have been taken long before the look that precedes it. */
function unbroken(state: FollowingState, followed: string, key: string, from: number, to: number): boolean | null {
  const row = state.row(
    sql`SELECT (SELECT MAX(at_ms) FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${key} AND at_ms <= ${from}) AS first, (SELECT MIN(at_ms) FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${key} AND at_ms >= ${to}) AS last`,
  );
  const [first, last] = [row?.first ?? null, row?.last ?? null];
  if (first === null || last === null) return null;
  const looks = state.rows(
    sql`SELECT word, route, told FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${key} AND at_ms BETWEEN ${first} AND ${last} ORDER BY at_ms, look`,
  );
  const isSource = ({ route }: Row): boolean => route !== "archive";
  // The look that begins the span brought what stood as it began, whether or not that was new; and where what stood is
  // not known, nothing is told of the whole.
  const [opening, ...others] = looks;
  const isBegun =
    opening !== undefined && isSource(opening) && ["first", "unchanged", "changed"].includes(String(opening.word));
  // An archive's copy that told of nothing may be older than what is held, and says of no change.
  const isChange = (look: Row): boolean =>
    look.word === "removed" || (look.word === "changed" && (isSource(look) || isSet(look.told)));
  if (others.some(isChange)) return false;
  return isBegun && others.every((look) => look.word === "unchanged" && isSource(look)) ? true : null;
}

/** What keeps something followed from being read for a while, whatever it is, and not for a reason of its own. */
const WAITS: readonly NotRead[] = ["fetching_paused", "pause_unread"];

/** Whether a document's address is already read for the whole team, as a policy's watch or a follow of the team's own
 *  does; one that nobody reads, being behind a fee or its member gone, reads nothing. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export const alsoWatched = (state: FollowingState, address: string): boolean => {
  const key = keyOf(address);
  return state
    .rows(sql`SELECT * FROM ${FOLLOWED} WHERE state = 'standing' AND project IS NULL AND kind <> 'body'`)
    .some((row) => {
      if (!isTeams(state, row) || !whyNot(state, row, null).every((why) => WAITS.includes(why))) return false;
      const named = isPolicy(row) ? [policyAddress(row)] : addressesOf(subjectOf(row));
      return named.some((one) => keyOf(one) === key);
    });
};

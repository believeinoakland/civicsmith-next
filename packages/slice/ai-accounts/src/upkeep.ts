// The two consumers. What each has to do is found from the tables whenever it is asked, and each marks when it began
// before it does anything, so one that fails or is cut short waits its turn and never keeps the alarm firing.
import type { Held } from "@civicsmith/fleet-keyholder";
import type { ProjectId } from "@civicsmith/kernel-authority";
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { type Account, accountsBeyondTeam, liveAccount, putPresents } from "./account.ts";
import { refusedBy } from "./calls.ts";
import { DAY_MS, instantOf, utcDay } from "./days.ts";
import { endLeftLoans } from "./loans.ts";
import { type MarkName, mark, setMark } from "./marks.ts";
import { must } from "./outcome.ts";
import {
  closedSignIns,
  endClosed,
  endConnection,
  endSecret,
  keyholderOf,
  strayConnections,
  straySecrets,
} from "./outside.ts";
import { keyOf, memberOf, TEAM } from "./owners.ts";
import { emptyPlace, PLACE_GRACE, placeMade, strayPlaces } from "./places.ts";
import { putChange, setting } from "./settings.ts";
import { type AiState, MACHINE } from "./state.ts";
import { ACCOUNT, AI_CALL, EXPLORE_ASK, LISTED, OPENING, ORDER_RULE, SIGN_IN, USE_HOLD } from "./tables.ts";

/** How soon what could not be done is tried again. */
const RETRY = 15 * 60_000;
/** How long what is kept outside for a sign-in may stand with nothing naming it yet: longer than beginning one
 *  takes. */
const SIGN_IN_GRACE = PLACE_GRACE;
/** The most UTC days of counts sent at one run: a copy that could not reach the service catches up over several. */
const COUNT_DAYS = 31;

/** How far the keyholder's clock and this one may stand apart. */
const CLOCKS_APART = 60_000;

const PHASE = must(parsePhase(0), "the consumers' phase");

const ranAt = (state: AiState, name: MarkName): number | null => {
  const held = mark(state, name);
  return held === null ? null : Number(held);
};

/** A consumer that is due when it next has something to do. */
function consumer(
  state: AiState,
  name: string,
  ran: MarkName,
  next: (state: AiState, ran: number | null) => number | null,
  run: (state: AiState, ctx: CallContext) => Promise<void>,
): ConsumerSpec {
  const when = (now: Instant): Instant | null => {
    const at = next(state, ranAt(state, ran));
    return at === null ? null : instantOf(Math.max(at, Date.parse(now)));
  };
  return {
    name,
    phase: PHASE,
    wake: when,
    due: when,
    run: async (ctx) => {
      setMark(state, ran, String(state.nowMs()));
      await run(state, ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

// ---- counts of calls ----

const sharesCounts = (state: AiState): boolean =>
  state.given.reach.send !== null && setting(state, TEAM, "counts")?.value === true;

/** Once a day, while a team shares its counts. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const countsConsumer = (state: AiState): ConsumerSpec =>
  consumer(
    state,
    "ai-counts",
    "counts_ran",
    (_, ran) => (sharesCounts(state) ? (ran ?? -DAY_MS) + DAY_MS : null),
    async () => {
      if (sharesCounts(state)) await sendCounts(state);
    },
  );

/** Sends the counts of each UTC day that has ended since the team chose to share them, and remembers the last day the
 *  service received, so a day is sent again until it is received and not after. */
async function sendCounts(state: AiState): Promise<void> {
  const { send } = state.given.reach;
  const chosen = setting(state, TEAM, "counts");
  if (send === null || chosen === null) return;
  const through = mark(state, "counts_through");
  const today = Date.parse(utcDay(state.nowMs()));
  const from = Math.max(
    Date.parse(chosen.at),
    through === null ? 0 : Date.parse(through) + DAY_MS,
    today - COUNT_DAYS * DAY_MS,
  );
  const ends = Math.min(today, from + COUNT_DAYS * DAY_MS);
  if (from >= ends) return;
  await state.catalog.ready();
  const catalog = state.catalog.now();
  // A team's own AI is not on the list, and its id would tell the service only that the team has one.
  const isListed = (id: string): boolean => {
    const ai = catalog.ai(id as Catalog.AiId);
    return ai !== null && "standing" in ai;
  };
  const counts = state
    .rows(
      sql`SELECT ai, ms / ${DAY_MS} AS day, COUNT(*) AS calls, SUM(ended = ${"failed"}) AS errors, SUM(ended = ${"refused"}) AS refusals, SUM(other_model) AS others
        FROM ${AI_CALL} WHERE ms >= ${from} AND ms < ${ends} GROUP BY ai, day ORDER BY day, ai`,
    )
    .filter((row) => isListed(String(row.ai)))
    .map((row) => ({
      ai: row.ai as Catalog.AiId,
      day: utcDay(Number(row.day) * DAY_MS),
      calls: Number(row.calls),
      errors: Number(row.errors),
      refusals: Number(row.refusals),
      otherModel: Number(row.others),
    }));
  if (counts.length === 0 || (await send({ what: "counts", counts })))
    setMark(state, "counts_through", utcDay(ends - DAY_MS));
}

// ---- the upkeep ----

/** When there is next something to finish, or `null`. An account that is not the team's, or a project named, has it
 *  look once a day, since nothing tells this package that a member left or a project was purged. */
function nextUpkeep(state: AiState, ran: number | null): number | null {
  const again = (after: number): number => (ran === null ? 0 : ran + after);
  const wants: number[] = [];
  if (state.given.reach.keys !== null)
    for (const { due } of strayPlaces(state)) wants.push(Math.max(due, again(RETRY)));
  for (const { made } of [...straySecrets(state), ...strayConnections(state), ...closedSignIns(state)])
    wants.push(Math.max(made + SIGN_IN_GRACE, again(RETRY)));
  const lapses = state.row(sql`SELECT MIN(lapses) AS first FROM ${SIGN_IN}`)?.first ?? null;
  if (lapses !== null) wants.push(Date.parse(String(lapses)));
  const isBeyondTeam =
    state.row(sql`SELECT 1 AS held FROM ${ACCOUNT} WHERE owner <> ${"team"} AND removed_at IS NULL LIMIT 1`) !== null;
  const asks = nextAsking(state);
  if (asks !== null) wants.push(asks);
  if (isBeyondTeam || projectsNamed(state).length > 0) wants.push(again(DAY_MS));
  return wants.length === 0 ? null : Math.min(...wants);
}

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const upkeepConsumer = (state: AiState): ConsumerSpec =>
  consumer(state, "ai-accounts-upkeep", "upkeep_ran", nextUpkeep, async (_, ctx) => {
    // Room is held only until its instant, so a step cut short gives its room back with nothing written here.
    endLeft(state);
    endLeftLoans(state);
    dropLapsed(state);
    for (const { place, due } of strayPlaces(state)) if (due <= state.nowMs()) await emptyPlace(state, place);
    for (const { secret, made } of straySecrets(state))
      if (made + SIGN_IN_GRACE <= state.nowMs()) await endSecret(state, ctx, secret);
    // Among them those a stray secret opened no more, which that ended by their names just now.
    for (const { named, made } of closedSignIns(state))
      if (made + SIGN_IN_GRACE <= state.nowMs()) await endClosed(state, named);
    for (const { name, made } of strayConnections(state))
      if (made + SIGN_IN_GRACE <= state.nowMs()) await endConnection(state, name);
    const asks = nextAsking(state);
    if (asks !== null && asks <= state.nowMs()) await askKeyholder(state);
  });

const HELD_THERE = sql`SELECT account, connected_at FROM ${ACCOUNT} WHERE connection_name IS NOT NULL AND connection = ${"held"} AND removed_at IS NULL ORDER BY connected_at, account`;

/** When the keyholder is next asked how the connections it holds stand: a day after it last was, or after the first of
 *  them was connected; `null` where there is none. */
function nextAsking(state: AiState): number | null {
  const first = state.row(HELD_THERE);
  return first === null
    ? null
    : Math.max(ranAt(state, "keyholder_asked") ?? 0, Date.parse(String(first.connected_at))) + DAY_MS;
}

/** Marks each account whose sign-in the keyholder says has ended while no call was made that would have told. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
async function askKeyholder(state: AiState): Promise<void> {
  setMark(state, "keyholder_asked", String(state.nowMs()));
  for (const { account } of state.rows(HELD_THERE)) {
    const held = liveAccount(state, String(account));
    if (held === null || held.connectionName === null) continue;
    const found = await keyholderOf(state).state(held.connectionName);
    if (!found.ok) continue;
    if (found.state === "held") takeNewer(state, held, found.held);
    else refusedBy(state, held, MACHINE);
  }
}

/** Records a token that the keyholder put in use for an account as a sign-in was finished, where the finishing was cut
 *  short before it could be recorded and nobody asked again: its AI is then told anew, and it ends when that token
 *  does. A sign-in still open may yet be finished by its member. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
function takeNewer(state: AiState, was: Account, token: Held): void {
  const { account, connectionName, route } = was;
  const now = liveAccount(state, account);
  if (now?.generation !== was.generation || connectionName === null || route === null) return;
  if (Date.parse(token.connectedAt) <= Date.parse(was.connected) + CLOCKS_APART) return;
  if (state.row(sql`SELECT 1 AS held FROM ${SIGN_IN} WHERE connection_name = ${connectionName}`) !== null) return;
  const way = token.way === "entered" ? "keyholder_token" : "keyholder";
  const endsAt = token.endsAt === null ? null : instantOf(Date.parse(token.endsAt));
  state.write(MACHINE, (put) => {
    putPresents(state, put, account, { way, route, connectionName, endsAt }, was.connectedBy);
    putChange(state, put, was.owner, MACHINE, "reconnected", account, { way });
  });
}

/** Ends what the accounts of members who left present, and does away with those of projects that were purged. A key that
 *  a member who came back is entering now is waited for still. */
// canon:szpcqh — A member is never deleted
function endLeft(state: AiState): void {
  for (const held of accountsBeyondTeam(state)) {
    const { owner, account } = held;
    if (owner.kind === "member") {
      const { left } = memberOf(state, owner.member);
      const hasLeft = left !== null && compareInstants(left as Instant, held.connected) >= 0;
      const keyDue = left !== null && isDueSince(state, held.keyDue, left) ? held.keyDue : null;
      const gone = held.keyDue === keyDue ? null : held.keyDue;
      const presents = [held.place, gone, held.secret, held.loanSecret, held.connectionName, held.federated];
      if (hasLeft && presents.some((one) => one !== null))
        state.write(MACHINE, (put) =>
          put(
            sql`UPDATE ${ACCOUNT} SET connection = ${"refused"}, refused_at = ${left}, place = NULL, key_due = ${keyDue}, secret = NULL, loan_secret = NULL, connection_name = NULL, federated = NULL WHERE account = ${account}`,
          ),
        );
    }
  }
  for (const project of projectsNamed(state)) {
    if (state.given.projects(project) !== null) continue;
    const key = keyOf({ kind: "project", project });
    state.write(MACHINE, (put) => {
      // Its question was put to whoever's account; without its project it would read as one administrators may see.
      put(
        sql`DELETE FROM ${EXPLORE_ASK} WHERE project = ${project} OR account IN (SELECT account FROM ${ACCOUNT} WHERE owner = ${key})`,
      );
      put(sql`DELETE FROM ${LISTED} WHERE owner = ${key}`);
      put(sql`DELETE FROM ${ORDER_RULE} WHERE owner = ${key}`);
      // The calls its account paid for stay, as each member's own use; what names the project goes.
      put(sql`DELETE FROM ${USE_HOLD} WHERE owner = ${key}`);
      put(sql`UPDATE ${USE_HOLD} SET project = NULL WHERE project = ${project}`);
      put(sql`DELETE FROM ${OPENING} WHERE account IN (SELECT account FROM ${ACCOUNT} WHERE owner = ${key})`);
      put(sql`DELETE FROM ${ACCOUNT} WHERE owner = ${key}`);
    });
  }
}

/** Whether a key is due at a place made after an instant. */
function isDueSince(state: AiState, due: C.KeyPlace | null, since: string): boolean {
  const made = due === null ? null : placeMade(state, due);
  return made !== null && made > Date.parse(since);
}

/** Every project named in a table that no purge of the project clears: as an owner, or as where work was done or a
 *  question stood, whoever's account paid. */
function projectsNamed(state: AiState): readonly ProjectId[] {
  const owner = "project:%";
  return state
    .rows(
      sql`SELECT substr(owner, 9) AS project FROM ${ACCOUNT} WHERE owner LIKE ${owner}
        UNION SELECT substr(owner, 9) FROM ${LISTED} WHERE owner LIKE ${owner}
        UNION SELECT substr(owner, 9) FROM ${ORDER_RULE} WHERE owner LIKE ${owner}
        UNION SELECT project FROM ${USE_HOLD} WHERE project IS NOT NULL
        UNION SELECT project FROM ${EXPLORE_ASK} WHERE project IS NOT NULL`,
    )
    .map((row) => row.project as ProjectId);
}

/** Drops sign-ins that lapsed; what is kept of them outside is then named by nothing. */
function dropLapsed(state: AiState): void {
  const now = state.nowMs();
  for (const row of state.rows(sql`SELECT sign_in, lapses FROM ${SIGN_IN}`))
    if (Date.parse(String(row.lapses)) <= now)
      state.write(MACHINE, (put) => put(sql`DELETE FROM ${SIGN_IN} WHERE sign_in = ${row.sign_in ?? null}`));
}

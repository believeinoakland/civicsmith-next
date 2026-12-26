// Alerts from an outside service: which services there are and whether the team connected them, and the alerts that
// members ask for by a docket's number. What a service says is its own word; asking it is `alerting.ts`.
import type { PublicAddress } from "@civicsmith/intake-fetch";
import { destroySecret, keepSecret, sealedSecrets } from "@civicsmith/kernel-credentials";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { WatchEnd } from "@civicsmith/slice-operations";
import { fetchingPause, OPERATIONS_PAGE_MAX, type OperationsPage } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { askService, connectionOf, offIn } from "./alerting.ts";
import { begunIn, changedIn } from "./bundles.ts";
import { docketOf, type Entry, entriesAt, HOST, REQUESTS_A_DAY } from "./courtlistener.ts";
import { ALERT_BUNDLE, ALERT_KEY } from "./declare.ts";
import { dayRefused } from "./imports.ts";
import { ALERT_MOVES, type AlertState } from "./moves.ts";
import { FETCH } from "./source.ts";
import { inSession, mayAct, runIn, running, type State, sees } from "./state.ts";
import { ALERT, ALERT_SERVICE, ALERT_TOLD, SERVICE_KEY } from "./tables.ts";
import { accept, limitOf, orNothing, refuse, refuseWith, textOrNull, written } from "./values.ts";
import { isOver } from "./watching.ts";

type Answered<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;

// ---- an alert as it is held ----

// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
function stateNow(state: State, row: Row): AlertState {
  const held = String(row.state) as AlertState;
  return (isOver(state, { until: orNothing(row.until) }) ? ALERT_MOVES[held].day_passed : undefined) ?? held;
}

export type AlertHeld = {
  readonly alert: C.AlertId;
  readonly service: C.AlertServiceName;
  readonly identifier: string;
  readonly project: string | null;
  readonly behind: Actor;
  readonly since: Instant;
  /** How it stands now: one whose last day passed has ended, also before the upkeep has written so. */
  readonly state: AlertState;
  readonly until: WatchEnd | null;
  readonly asked: Instant | null;
  /** When it was last asked about and got no answer, `null` once one came. */
  readonly tried: Instant | null;
  readonly countFrom: number | null;
  /** How far a count of its new entries has come, over more pages than one. */
  readonly counting: { readonly next: PublicAddress; readonly entries: number; readonly newest: Entry } | null;
  readonly made: Instant;
};
const alertFrom = (state: State, row: Row): AlertHeld => ({
  alert: String(row.alert) as C.AlertId,
  service: String(row.service) as C.AlertServiceName,
  identifier: String(row.identifier),
  project: textOrNull(row.project),
  behind: String(row.behind) as Actor,
  since: String(row.since) as Instant,
  state: stateNow(state, row),
  until: orNothing(row.until),
  asked: textOrNull(row.asked) as Instant | null,
  tried: textOrNull(row.tried) as Instant | null,
  countFrom: row.count_from === null || row.count_from === undefined ? null : Number(row.count_from),
  counting: orNothing(row.counting),
  made: String(row.made) as Instant,
});
export const alertsStanding = (state: State): readonly AlertHeld[] =>
  state
    .rows(sql`SELECT * FROM ${ALERT} WHERE state = 'standing' ORDER BY made, alert`)
    .map((row) => alertFrom(state, row))
    .filter((alert) => alert.state === "standing");
/** The only way to an alert for a call: one it may not see is not there for it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function alertSeen(state: State, ctx: CallContext, asked: string): AlertHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${ALERT} WHERE alert = ${asked}`);
  const held = row === undefined ? null : alertFrom(state, row);
  return held !== null && sees(ctx, held.project) ? held : null;
}

/** Why an alert isn't asked about now, nothing where it is: that it stands no more; else what stops whatever a member
 *  stands behind, and what its service says of the team's key. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export function whyNotRunning(state: State, alert: AlertHeld): readonly C.AlertNotRunning[] {
  if (alert.state !== "standing") return [alert.state];
  const connection = connectionOf(state, alert.service);
  const key: readonly C.AlertNotRunning[] =
    connection === null
      ? ["not_connected"]
      : connection.refusedAt !== null
        ? ["key_refused"]
        : connection.isSealed
          ? ["keys_unready"]
          : [];
  return [...running(state, { by: alert.behind, project: alert.project, unattended: true }), ...key];
}
export type Told = { readonly entries: number; readonly newest: string | null; readonly at: Instant };
const toldFrom = (row: Row): Told => ({
  entries: Number(row.entries),
  newest: textOrNull(row.newest),
  at: String(row.at) as Instant,
});
/** Each time a service told of new entries of an alert's number, the last first. */
export const toldOf = (state: State, alert: string): readonly Told[] =>
  state.rows(sql`SELECT * FROM ${ALERT_TOLD} WHERE alert = ${alert} ORDER BY at DESC`).map(toldFrom);
function alertAs(state: State, alert: AlertHeld): C.Alert {
  const [first, ...more] = whyNotRunning(state, alert);
  return {
    alert: alert.alert,
    service: alert.service,
    identifier: alert.identifier,
    project: alert.project as Id<string> | null,
    behind: { member: alert.behind, since: alert.since, active: state.given.activeMember(alert.behind) },
    running: first === undefined ? { runs: true } : { runs: false, why: [first, ...more] },
    until: alert.until,
    asked: alert.asked,
    told: toldOf(state, alert.alert)[0] ?? null,
  };
}

// ---- the services ----

const NAMES: readonly string[] = ["courtlistener"] satisfies readonly C.AlertServiceName[];
const isFull = (state: State): boolean => alertsStanding(state).length >= REQUESTS_A_DAY;
function serviceAs(state: State, service: C.AlertServiceName): C.AlertService {
  const [row] = state.rows(sql`SELECT * FROM ${ALERT_SERVICE} WHERE service = ${service}`);
  const isOn = connectionOf(state, service) !== null && row !== undefined && row.connected_by !== null;
  return {
    service,
    host: HOST,
    by: "docket",
    connected: isOn ? { by: String(row.connected_by) as Actor, at: String(row.connected_at) as Instant } : null,
    most: REQUESTS_A_DAY,
    full: isFull(state),
  };
}
export async function servicesRun(
  state: State,
  ctx: CallContext,
): Answered<readonly C.AlertService[], "arguments_malformed" | "not_a_session"> {
  if (!inSession(ctx)) return refuse("not_a_session");
  return accept(NAMES.map((name) => serviceAs(state, name as C.AlertServiceName)));
}

type ServiceRefused = "not_a_session" | "capability_missing" | "service_unknown";
/** The service a member may connect or turn off, or why not. */
function toTurn(state: State, ctx: CallContext, service: string): Outcome<C.AlertServiceName, ServiceRefused> {
  const may = mayAct(state, ctx, null);
  if (!may.ok) return refuse(may.code as "not_a_session" | "capability_missing");
  return NAMES.includes(service) ? accept(service as C.AlertServiceName) : refuse("service_unknown");
}
/** A docket that any key may be tried with: what the service has of it isn't read. */
const TRIAL = "1";
/** The key is tried before it is kept, kept sealed before the service is on, and the one before it destroyed last, so
 *  that a program stopped between them leaves a service on by a key that is held, or as it was. */
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export async function connectRun(
  state: State,
  ctx: CallContext,
  asked: { readonly service: string; readonly key: string },
): Answered<
  C.AlertService,
  "arguments_malformed" | ServiceRefused | "secret_malformed" | "key_refused" | "keys_unready" | "source_unread"
> {
  const service = toTurn(state, ctx, asked.service);
  if (!service.ok) return service;
  const key = asked.key.trim();
  // What can't stand in a header is no key of any service's.
  if (!/^[\x21-\x7e]{1,500}$/.test(key)) return refuse("secret_malformed");
  const tried = await askService(state, key, entriesAt(TRIAL));
  if (tried.came === "refused") return refuse("key_refused");
  if (tried.came !== "entries") {
    const code = tried.came === "nothing" ? tried.code : ("host_held" as string as ForeignCode);
    return refuseWith("source_unread", [{ name: "reason", code, owner: FETCH }]);
  }
  const { secrets } = state.given;
  const kept = await keepSecret(secrets, ctx, { purpose: ALERT_KEY, member: null, subject: HOST, secret: key });
  if (!kept.ok) {
    if (kept.code === "seal_key_missing") return refuse("keys_unready");
    if (kept.code === "secret_malformed") return refuse("secret_malformed");
    throw new TypeError(`register imports: an alert service's key was refused (${kept.code})`);
  }
  const done = state.transact(ctx, (tx) => {
    const may = toTurn(state, ctx, service.value);
    if (!may.ok) return may;
    const before = connectionOf(state, service.value)?.secret ?? null;
    const at = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${SERVICE_KEY} (service, secret) VALUES (${service.value}, ${kept.value.id}) ON CONFLICT (service) DO UPDATE SET secret = excluded.secret, sealed = 0, refused_at = NULL, unreachable_since = NULL, due = NULL, claim = NULL, claimed_until = NULL`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${ALERT_SERVICE} (service, connected_by, connected_at) VALUES (${service.value}, ${ctx.caller}, ${at}) ON CONFLICT (service) DO UPDATE SET connected_by = excluded.connected_by, connected_at = excluded.connected_at`,
    );
    return accept(before);
  });
  const unused = done.ok ? done.value : kept.value.id;
  if (unused !== null) destroySecret(secrets, ctx, unused);
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept(serviceAs(state, service.value));
}
export async function disconnectRun(
  state: State,
  ctx: CallContext,
  asked: { readonly service: string },
): Answered<C.AlertService, "arguments_malformed" | ServiceRefused | "not_connected"> {
  const service = toTurn(state, ctx, asked.service);
  if (!service.ok) return service;
  // The key goes first, so that an act stopped between the two leaves a service that can still be turned off; and with it
  // any that a connecting left which was stopped before it was done.
  const { secrets } = state.given;
  for (const { id, subject, destroyed } of sealedSecrets(secrets)) {
    if (subject === HOST && destroyed === null) destroySecret(secrets, ctx, id);
  }
  const done = state.transact(ctx, (tx) => {
    if (connectionOf(state, service.value) === null) return refuse("not_connected");
    offIn(tx, service.value);
    return service;
  });
  return done.ok ? accept(serviceAs(state, done.value)) : done;
}

// ---- asked for, stopped, listed ----

/** Longer than any number the service ever gave a docket. */
const DOCKET_MOST = 15;
type AskArgs = {
  readonly service: string;
  readonly identifier: string;
  readonly project: string | null;
  readonly until: string | null;
};
export async function askRun(
  state: State,
  ctx: CallContext,
  asked: AskArgs,
): Answered<
  { readonly alert: C.Alert; readonly stood: boolean },
  | "arguments_malformed"
  | ServiceRefused
  | "not_connected"
  | "alerts_full"
  | "identifier_unnamed"
  | "project_unknown"
  | "not_joined"
  | "day_refused"
> {
  const done = state.transact(ctx, (tx) => {
    const may = mayAct(state, ctx, asked.project);
    if (!may.ok) return may;
    if (!NAMES.includes(asked.service)) return refuse("service_unknown");
    const service = asked.service as C.AlertServiceName;
    if (connectionOf(state, service) === null) return refuse("not_connected");
    // A number that a service gives its dockets, as its page's address has it: a case's own is given by many courts.
    // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
    const identifier = docketOf(asked.identifier);
    if (identifier === null) return refuse("identifier_unnamed");
    if (identifier.length > DOCKET_MOST) {
      return refuseWith("identifier_unnamed", [
        { name: "size", value: identifier.length },
        { name: "bound", value: DOCKET_MOST },
      ]);
    }
    if (asked.until !== null && dayRefused(state, asked.until)) return refuse("day_refused");
    const [row] = state.rows(
      sql`SELECT * FROM ${ALERT} WHERE service = ${service} AND identifier = ${identifier} AND project IS ${asked.project}`,
    );
    const held = row === undefined ? null : alertFrom(state, row);
    const to = held === null ? "standing" : ALERT_MOVES[held.state].asked;
    if (held !== null && to === undefined) return accept({ id: held.alert, stood: true });
    if (isFull(state)) return refuse("alerts_full");
    const at = state.instant();
    const until = asked.until === null ? null : { day: asked.until, by: ctx.caller, at };
    const says = { behind: ctx.caller, until };
    if (held !== null) {
      runIn(
        tx,
        sql`UPDATE ${ALERT} SET state = 'standing', behind = ${ctx.caller}, since = ${at}, until = ${written(until)}, count_from = NULL, counting = NULL WHERE alert = ${held.alert}`,
      );
      changedIn(state, tx, ctx, held.alert, { says, to: "standing", reason: "asked_again" });
      return accept({ id: held.alert, stood: false });
    }
    const id = begunIn(state, tx, ctx, ALERT_BUNDLE, { to: "standing", project: asked.project, says });
    runIn(
      tx,
      sql`INSERT INTO ${ALERT} (alert, service, identifier, project, behind, since, state, until, made) VALUES (${id}, ${service}, ${identifier}, ${asked.project}, ${ctx.caller}, ${at}, 'standing', ${written(until)}, ${at})`,
    );
    return accept({ id: id as C.AlertId, stood: false });
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept({ alert: alertAs(state, seenAgain(state, ctx, done.value.id)), stood: done.value.stood });
}
function seenAgain(state: State, ctx: CallContext, id: string): AlertHeld {
  const held = alertSeen(state, ctx, id);
  if (held === null) throw new TypeError("register imports: an alert just written isn't held");
  return held;
}

export async function stopAlertRun(
  state: State,
  ctx: CallContext,
  asked: { readonly alert: string },
): Answered<C.Alert, "arguments_malformed" | "not_a_session" | "standing_unknown" | "act_standing"> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const done = state.transact(ctx, (tx) => {
    const held = alertSeen(state, ctx, asked.alert);
    if (held === null) return refuse("standing_unknown");
    const to = ALERT_MOVES[held.state].stopped;
    if (to === undefined) return refuse("act_standing");
    runIn(tx, sql`UPDATE ${ALERT} SET state = ${to}, counting = NULL WHERE alert = ${held.alert}`);
    changedIn(state, tx, ctx, held.alert, { to: "stopped", reason: "stopped" });
    return accept(held.alert);
  });
  return done.ok ? accept(alertAs(state, seenAgain(state, ctx, done.value))) : done;
}

const PLACE = /^(?:\d{4}-\d{2}-\d{2}T[\d:.]+Z)? \d{4}-\d{2}-\d{2}T[\d:.]+Z (RALERT-[\w-]+)$/;
/** A page's place is that of the last alert it told, which the caller has seen: one that names what the call may not see
 *  is none. */
export async function alertsRun(
  state: State,
  ctx: CallContext,
  asked: { readonly project: string | null; readonly after: string | null; readonly limit: number },
): Answered<OperationsPage<C.Alert>, "arguments_malformed" | "project_unknown" | "position_malformed"> {
  const { project, after } = asked;
  if (project !== null && state.given.position(ctx, project as Id<string>) === null) return refuse("project_unknown");
  const all = state
    .rows(sql`SELECT a.*, (SELECT MAX(t.at) FROM ${ALERT_TOLD} t WHERE t.alert = a.alert) AS last FROM ${ALERT} a`)
    .map((row) => ({
      held: alertFrom(state, row),
      place: `${textOrNull(row.last) ?? ""} ${String(row.made)} ${String(row.alert)}`,
    }))
    .filter(({ held }) => sees(ctx, held.project))
    .sort((a, b) => (a.place > b.place ? -1 : 1));
  const named = after === null ? null : (PLACE.exec(after)?.[1] ?? "");
  if (named !== null && !all.some(({ held }) => held.alert === named)) return refuse("position_malformed");
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const found = all.filter(
    ({ held, place }) => (project === null || held.project === project) && (after === null || place < after),
  );
  const pause = fetchingPause(state.given.acts);
  return accept({
    items: found.slice(0, limit).map(({ held }) => alertAs(state, held)),
    next: found.length > limit ? (found[limit - 1]?.place ?? null) : null,
    paused: pause.ok ? pause.value : pause.code,
  });
}

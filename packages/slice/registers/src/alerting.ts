// Alerts from an outside service about dockets, asked on the team's own free key once a day each. What a service says
// is its own word: nothing of it is captured, and nothing here can be cited.
//
// canon:7m4571 — An outside alert service is asked only with the team's own free key, and what it says is not evidence
import { callService, declareService, readPublicAddress } from "@civicsmith/intake-fetch";
import { destroySecret, keepSecret, openSecret, type SealedSecretId } from "@civicsmith/kernel-credentials";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Alert, AlertId, AlertNotRunning, AlertService, AlertServiceName } from "../contract.ts";
import { createBundle, moveBundle, reviseBundle } from "./bundles.ts";
import { ALERT_KEY } from "./declare.ts";
import { isAlert } from "./ids.ts";
import { keep } from "./importing.ts";
import { accept, refuse } from "./outcome.ts";
import { joined } from "./segment.ts";
import { mayJoinIn, seesHeldProject, seesRow } from "./sight.ts";
import { add, asked, RegistersState, runIn } from "./state.ts";
import { ALERT, CAME, SERVICE } from "./tables.ts";
import { decoderOf } from "./text.ts";
import { ANSWER_MS, DAY, HOUR, numberOrNull, pageOf, textOrNull } from "./values.ts";
import { behindOf, endOf, endTold, hasEnded, isDayToCome, pauseNow } from "./watching.ts";

/** A service this program speaks to: its host; how many requests a day its free key is given, as read on 21 October
 *  2026, which is one for each alert; and the addresses it is asked at. */
type Known = {
  readonly host: string;
  readonly most: number;
  readonly perMinute: number;
  readonly tries: string;
  readonly entries: (docket: string) => string;
};
const SERVICES: Readonly<Record<AlertServiceName, Known>> = {
  courtlistener: {
    host: "www.courtlistener.com",
    most: 125,
    perMinute: 5,
    tries: "https://www.courtlistener.com/api/rest/v4/docket-alerts/",
    entries: (docket) => `https://www.courtlistener.com/api/rest/v4/docket-entries/?docket=${docket}&order_by=-id`,
  },
};
const NAMES = Object.keys(SERVICES) as readonly AlertServiceName[];
const isKnown = (service: string): service is AlertServiceName => (NAMES as readonly string[]).includes(service);

/** How long a service may stay silent before the members it stops are told. */
export const SILENT_MS = 2 * DAY;
const NUMBER_MAX = 20;

// ---- as they are told ----

const serviceRow = (state: RegistersState, service: string): Row | null =>
  state.row(sql`SELECT * FROM ${SERVICE} WHERE service = ${service}`);
export const alertRow = (state: RegistersState, id: string): Row | null =>
  isAlert(id) ? state.row(sql`SELECT * FROM ${ALERT} WHERE alert = ${id}`) : null;

/** Whether an alert is asked about, or would be once nothing holds it back. */
const isLive = (state: RegistersState, row: Row): boolean => row.state === "standing" && !hasEnded(state, row);

const liveCount = (state: RegistersState, service: string): number =>
  state
    .rows(sql`SELECT * FROM ${ALERT} WHERE service = ${service} AND state = 'standing'`)
    .filter((row) => isLive(state, row)).length;

function serviceTold(state: RegistersState, service: AlertServiceName): AlertService {
  const { host, most } = SERVICES[service];
  const row = serviceRow(state, service);
  return {
    service,
    host,
    by: "docket",
    connected: row === null ? null : { by: String(row.by) as Actor, at: String(row.at) as Instant },
    most,
    full: liveCount(state, service) >= most,
  };
}

/** Every reason an alert is not asked about now. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export function whyNot(state: RegistersState, row: Row): readonly AlertNotRunning[] {
  const why: AlertNotRunning[] = [];
  const paused = pauseNow(state);
  if (paused !== null) why.push(paused === "pause_unread" ? paused : "fetching_paused");
  if (behindOf(state, row).active !== true) why.push("member_gone");
  if (row.state !== "standing") why.push("stopped");
  if (hasEnded(state, row)) why.push("ended");
  const project = textOrNull<Id<string>>(row.project);
  if (project !== null && asked(() => state.given.activeProject(project)) !== true) why.push("project_deactivated");
  const service = serviceRow(state, String(row.service));
  if (service === null) why.push("not_connected");
  else if (service.refused_at !== null) why.push("key_refused");
  return why;
}

export function alertTold(state: RegistersState, row: Row): Alert {
  const [first, ...more] = whyNot(state, row);
  return {
    alert: String(row.alert) as AlertId,
    service: String(row.service) as AlertServiceName,
    identifier: String(row.identifier),
    project: textOrNull(row.project),
    behind: behindOf(state, row),
    running: first === undefined ? { runs: true } : { runs: false, why: [first, ...more] },
    until: endTold(row),
    asked: textOrNull(row.asked),
    told:
      row.told_at === null
        ? null
        : {
            entries: Number(row.told_entries),
            newest: textOrNull(row.told_newest),
            at: String(row.told_at) as Instant,
          },
  };
}
const toldNow = (state: RegistersState, id: string): Alert => alertTold(state, alertRow(state, id) as Row);

export const alertServices = async (state: RegistersState): Promise<Outcome<readonly AlertService[], never>> =>
  accept(NAMES.map((service) => serviceTold(state, service)));

export async function alerts(
  state: RegistersState,
  ctx: CallContext,
  { project, after, limit }: { readonly project: string | null; readonly after: string | null; readonly limit: number },
) {
  if (project !== null && !seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  const place = after === null ? 0 : state.orderOf(after);
  if (place === null) return refuse("position_malformed");
  // The latest told first; one after another those never told of, the last asked for first.
  const rows = state
    .rows(
      sql`SELECT * FROM ${ALERT} WHERE (${project} IS NULL OR project = ${project}) ORDER BY told_at IS NULL, told_at DESC, seq DESC`,
    )
    .map((row, n) => ({ row, n: n + 1 }));
  const paged = pageOf(
    rows.filter(({ n }) => n > place),
    limit,
    ({ row }) => (seesRow(ctx, row) ? alertTold(state, row) : null),
    ({ n }) => state.shown(n),
  );
  return accept({ ...paged, paused: pauseNow(state) });
}

// ---- asking a service ----

type Answered = { readonly status: number; readonly body: string };
/** Asks a service on a key, or says that it did not answer, or that our own pacing holds it until an instant. */
async function ask(
  state: RegistersState,
  service: AlertServiceName,
  address: string,
  key: string,
): Promise<Answered | { readonly held: number } | "silent"> {
  const { host, perMinute } = SERVICES[service];
  const declared = declareService(state.given.fetching, host, perMinute, "outside");
  const read = readPublicAddress(address);
  if (!declared.ok || !read.ok) throw new TypeError("registers: an alert service was not declared");
  const answer = await callService(
    state.given.fetching,
    declared.value,
    {
      address: read.value,
      method: "GET",
      headers: [
        { name: "authorization", value: `Token ${key}` },
        { name: "accept", value: "application/json" },
      ],
      body: null,
    } as unknown as Parameters<typeof callService>[2],
    { mostBytes: 4_194_304, answerWithinMs: ANSWER_MS },
  );
  if (!answer.ok) {
    if (answer.code === "host_held") return { held: Date.parse(answer.until) };
    if (answer.code === "requests_spent" || answer.code === "browser_down" || answer.code === "browser_full")
      return { held: state.now() + HOUR };
    return "silent";
  }
  const { status, body } = answer.value;
  const pieces: Uint8Array[] = [];
  for (;;) {
    const piece = await body.next();
    if (!piece.ok) return "silent";
    if (piece.value === null) return { status, body: decoderOf().decode(joined(pieces)) };
    pieces.push(piece.value);
  }
}

const isRefusal = (status: number): boolean => status === 401 || status === 403;

/** Tries the key once, seals it and turns the service on. */
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
export async function connectAlerts(
  state: RegistersState,
  ctx: CallContext,
  { service, key }: { readonly service: AlertServiceName; readonly key: string },
): Promise<
  Outcome<
    AlertService,
    "service_unknown" | "secret_malformed" | "key_refused" | "keys_unready" | "source_unread",
    { readonly packageCode?: string }
  >
> {
  if (!isKnown(service)) return refuse("service_unknown");
  // A key goes into one header line.
  if (!/^[\x21-\x7e]{1,500}$/.test(key)) return refuse("secret_malformed");
  const tried = await ask(state, service, SERVICES[service].tries, key);
  if (tried === "silent" || "held" in tried)
    return refuse("source_unread", { packageCode: tried === "silent" ? "source_failed" : "host_held" });
  if (isRefusal(tried.status)) return refuse("key_refused");
  if (tried.status !== 200) return refuse("source_unread", { packageCode: "source_refused" });
  const kept = await keepSecret(state.given.secrets, ctx, {
    purpose: ALERT_KEY,
    member: null,
    subject: SERVICES[service].host,
    secret: key,
  });
  if (!kept.ok) {
    if (kept.code === "secret_malformed") return refuse(kept.code);
    if (kept.code === "seal_key_missing") return refuse("keys_unready");
    throw new TypeError(`registers: a key was not kept (${kept.code})`);
  }
  const before = serviceRow(state, service);
  state.write(ctx.caller, (tx) => {
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${SERVICE} (service, by, at, secret) VALUES (${service}, ${ctx.caller}, ${state.instant()}, ${kept.value.id})`,
    );
    runIn(tx, sql`UPDATE ${ALERT} SET due = ${state.now()} WHERE service = ${service} AND state = 'standing'`);
  });
  if (before !== null) destroySecret(state.given.secrets, ctx, String(before.secret) as SealedSecretId);
  await state.arm();
  return accept(serviceTold(state, service));
}

export async function disconnectAlerts(
  state: RegistersState,
  ctx: CallContext,
  { service }: { readonly service: AlertServiceName },
): Promise<Outcome<AlertService, "service_unknown" | "not_connected">> {
  if (!isKnown(service)) return refuse("service_unknown");
  const row = serviceRow(state, service);
  if (row === null) return refuse("not_connected");
  destroySecret(state.given.secrets, ctx, String(row.secret) as SealedSecretId);
  state.write(ctx.caller, (tx) => runIn(tx, sql`DELETE FROM ${SERVICE} WHERE service = ${service}`));
  return accept(serviceTold(state, service));
}

// ---- alerts ----

const saidOf = (row: Row, more: object = {}) => ({
  service: String(row.service),
  identifier: String(row.identifier),
  project: textOrNull(row.project),
  behind: String(row.behind),
  until: textOrNull(row.ended_day),
  ...more,
});

// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export async function askForAlert(
  state: RegistersState,
  ctx: CallContext,
  {
    service,
    identifier,
    project,
    until,
  }: {
    readonly service: AlertServiceName;
    readonly identifier: string;
    readonly project: string | null;
    readonly until: string | null;
  },
): Promise<
  Outcome<
    { readonly alert: Alert; readonly stood: boolean },
    | "service_unknown"
    | "not_connected"
    | "alerts_full"
    | "identifier_unnamed"
    | "project_unknown"
    | "not_joined"
    | "day_refused"
  >
> {
  if (!isKnown(service)) return refuse("service_unknown");
  if (serviceRow(state, service) === null) return refuse("not_connected");
  const number = identifier.trim();
  if (!/^\d+$/.test(number) || number.length > NUMBER_MAX) return refuse("identifier_unnamed");
  const joined = mayJoinIn(state, ctx, project);
  if (joined !== null) return refuse(joined);
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  const [same] = state
    .rows(
      sql`SELECT * FROM ${ALERT} WHERE service = ${service} AND identifier = ${number} AND project IS ${project} AND state = 'standing' ORDER BY seq`,
    )
    // One of no project is seen by the whole team, so it stands for the whole of it.
    .filter((row) => isLive(state, row));
  if (same !== undefined) return accept({ alert: toldNow(state, String(same.alert)), stood: true });
  // canon:m3nb22 — A count is a disclosure
  if (liveCount(state, service) >= SERVICES[service].most) return refuse("alerts_full");
  keep(state, ctx);
  const id = state.write(ctx.caller, (tx) => {
    const said = { service, identifier: number, project, behind: ctx.caller, until };
    const made = createBundle(state, tx, ctx, "alert", { state: "standing", project, said });
    runIn(
      tx,
      sql`INSERT INTO ${ALERT} (seq, alert, service, identifier, project, state, behind, behind_at, due) VALUES (${RegistersState.next(tx, ALERT, "seq")}, ${made}, ${service}, ${number}, ${project}, 'standing', ${ctx.caller}, ${state.instant()}, ${state.now()})`,
    );
    if (until !== null) writeEnd(state, tx, ctx, made, until);
    return made;
  });
  await state.arm();
  return accept({ alert: toldNow(state, id), stood: false });
}

function writeEnd(state: RegistersState, tx: Transaction, ctx: CallContext, id: string, day: string | null): void {
  const isSet = day !== null;
  runIn(
    tx,
    sql`UPDATE ${ALERT} SET ended_day = ${day}, ended_by = ${isSet ? ctx.caller : null}, ended_at = ${isSet ? state.instant() : null}, ended_ms = ${isSet ? endOf(state, day) : null} WHERE alert = ${id}`,
  );
}
export function setAlertEnd(
  state: RegistersState,
  tx: Transaction,
  ctx: CallContext,
  row: Row,
  day: string | null,
): void {
  writeEnd(state, tx, ctx, String(row.alert), day);
  reviseBundle(state, tx, ctx, "alert", String(row.alert), saidOf(row, { until: day }));
}
export function takeOverAlert(state: RegistersState, tx: Transaction, ctx: CallContext, row: Row): void {
  runIn(
    tx,
    sql`UPDATE ${ALERT} SET behind = ${ctx.caller}, behind_at = ${state.instant()} WHERE alert = ${String(row.alert)}`,
  );
  reviseBundle(state, tx, ctx, "alert", String(row.alert), saidOf(row, { behind: ctx.caller }));
}

export async function stopAlert(
  state: RegistersState,
  ctx: CallContext,
  { alert }: { readonly alert: string },
): Promise<Outcome<Alert, "standing_unknown" | "act_standing">> {
  const row = alertRow(state, alert);
  if (row === null || !seesRow(ctx, row)) return refuse("standing_unknown");
  if (!isLive(state, row)) return refuse("act_standing");
  state.write(ctx.caller, (tx) => {
    moveBundle(state, tx, ctx, alert, "stopped", "Stopped by a member.");
    runIn(tx, sql`UPDATE ${ALERT} SET state = 'stopped', due = NULL WHERE alert = ${alert}`);
  });
  return accept(toldNow(state, alert));
}

// ---- the daily asking ----

/** The alerts asked about now, by when each is due. */
const running = (state: RegistersState): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${ALERT} WHERE state = 'standing' AND due IS NOT NULL ORDER BY due`)
    .filter((row) => whyNot(state, row).length === 0);

export const alertsNext = (state: RegistersState): number | null => numberOrNull(running(state)[0]?.due);

type Entry = { readonly id: number; readonly day: string | null };
/** The entries an answer lists of the docket asked for, and of no other, whatever the service made of the question. */
function entriesIn(body: string, docket: string): readonly Entry[] | null {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return null;
  }
  const results = (value as { readonly results?: unknown } | null)?.results;
  if (!Array.isArray(results)) return null;
  return results.flatMap((one: { readonly id?: unknown; readonly docket?: unknown; readonly date_filed?: unknown }) => {
    const of = /(\d+)\/?$/.exec(String(one?.docket ?? ""))?.[1];
    if (typeof one?.id !== "number" || of !== docket) return [];
    return [{ id: one.id, day: typeof one.date_filed === "string" ? one.date_filed : null }];
  });
}

/** Asks about the alerts that are due, each once a day; the first answer is what later ones are set against. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function askAlerts(state: RegistersState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  for (const row of running(state)) {
    if (Number(row.due) > state.now() || state.now() >= until) return did;
    const id = String(row.alert);
    const service = String(row.service) as AlertServiceName;
    // The next turn is written before the service is asked, so that two runs never ask of one alert.
    const claimed = state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${ALERT} SET due = ${state.now() + DAY} WHERE alert = ${id} AND due = ${row.due ?? null} RETURNING alert`,
      ),
    );
    if (claimed.length === 0) continue;
    did = true;
    const held = serviceRow(state, service);
    if (held === null) return did;
    const key = await openSecret(state.given.secrets, ctx, String(held.secret) as SealedSecretId);
    const answer = key.ok
      ? await ask(state, service, SERVICES[service].entries(String(row.identifier)), key.value.reveal())
      : "silent";
    if (answer !== "silent" && "held" in answer) {
      // Every other that is due would be held as this one is.
      state.write(null, (tx) =>
        runIn(
          tx,
          sql`UPDATE ${ALERT} SET due = ${answer.held} WHERE alert = ${id} OR (service = ${service} AND due < ${answer.held})`,
        ),
      );
      return did;
    }
    const entries =
      answer === "silent" || answer.status !== 200 ? null : entriesIn(answer.body, String(row.identifier));
    if (entries === null) {
      const isRefused = answer !== "silent" && isRefusal(answer.status);
      state.write(null, (tx) => {
        if (isRefused)
          runIn(
            tx,
            sql`UPDATE ${SERVICE} SET refused_at = ${state.instant()} WHERE service = ${service} AND secret = ${held.secret ?? null}`,
          );
        else {
          runIn(
            tx,
            sql`UPDATE ${SERVICE} SET silent_ms = COALESCE(silent_ms, ${state.now()}) WHERE service = ${service}`,
          );
          runIn(tx, sql`UPDATE ${ALERT} SET due = ${state.now() + 6 * HOUR} WHERE alert = ${id}`);
        }
      });
      return did;
    }
    state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${SERVICE} SET silent_ms = NULL, refused_at = NULL WHERE service = ${service}`);
      const last = numberOrNull(row.last_entry);
      const latest = Math.max(last ?? 0, ...entries.map((entry) => entry.id));
      const fresh = last === null ? [] : entries.filter((entry) => entry.id > last);
      runIn(tx, sql`UPDATE ${ALERT} SET asked = ${state.instant()}, last_entry = ${latest} WHERE alert = ${id}`);
      if (fresh.length === 0) return;
      const newest = fresh.reduce((best, entry) => (entry.id > best.id ? entry : best)).day;
      runIn(
        tx,
        sql`UPDATE ${ALERT} SET told_entries = ${fresh.length}, told_newest = ${newest}, told_at = ${state.instant()} WHERE alert = ${id}`,
      );
      add(tx, CAME, {
        came: RegistersState.next(tx, CAME, "came"),
        alert: id,
        at: state.instant(),
        entries: fresh.length,
        newest,
      });
    });
  }
  return did;
}

/** The docket's page at a service, which is what can be captured and cited. */
export const pageOfDocket = (row: Row): string =>
  `https://${SERVICES[String(row.service) as AlertServiceName].host}/docket/${String(row.identifier)}/`;

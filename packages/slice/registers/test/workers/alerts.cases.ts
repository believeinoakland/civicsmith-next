// Alerts from an outside service: on the team's own free key alone, once a day each, told to whom they are for.
import assert from "node:assert/strict";
import { pauseFetching } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  alertServices,
  alerts,
  askForAlert,
  connectAlerts,
  disconnectAlerts,
  setStandingEnd,
  stopAlert,
  takeOverStanding,
} from "../../contract.ts";
import { DAY, HOUR, HUSH, paged, TIPS, type World, world } from "./support.ts";

const KEY = "a-free-key-of-the-team";
const TRY = "https://www.courtlistener.com/api/rest/v4/docket-alerts/";
const at = (docket: string) =>
  `https://www.courtlistener.com/api/rest/v4/docket-entries/?docket=${docket}&order_by=-id`;
const service = "courtlistener" as const;
const entries = (docket: string, ...ids: readonly number[]) =>
  JSON.stringify({
    results: ids.map((id) => ({
      id,
      docket: `https://www.courtlistener.com/api/rest/v4/dockets/${docket}/`,
      date_filed: `2026-12-${String(id % 28).padStart(2, "0")}`,
    })),
  });
const answer = (w: World, address: string, body: string) => w.pages.set(address, { type: "application/json", body });
const connected = async (state: DurableObjectState, env: never): Promise<World> => {
  const w = await world(state, env);
  answer(w, TRY, '{"results": []}');
  await w.done("ann", connectAlerts, { service, key: KEY });
  return w;
};
const asking = (docket: string, project: string | null = null, until: string | null = null) => ({
  service,
  identifier: docket,
  project,
  until,
});
const told = async (w: World, who: Parameters<World["items"]>[0]) =>
  (await w.items(who)).map((one) => `${one.kind.name}:${one.summary.code}`);
const asks = (w: World) => w.asked.filter((address) => address.includes("docket-entries")).length;

export const Cases = casesObject({
  // canon:7m4571 — An outside alert service is asked only with the team's own free key, and what it says is not evidence
  // canon:6w0wxd — Public registers
  "a service is off until a member gives a key it takes, which is shown to nobody": async (state, env) => {
    const w = await world(state, env);
    const [off] = await w.done("ann", alertServices, {});
    assert.deepEqual([off?.service, off?.connected, off?.most, off?.full], [service, null, 125, false]);
    assert.equal(await w.refused("ann", askForAlert, asking("99")), "not_connected");
    assert.equal(await w.refused("ann", disconnectAlerts, { service }), "not_connected");
    assert.equal(await w.refused("ann", connectAlerts, { service: "other" as never, key: KEY }), "service_unknown");
    assert.equal(await w.refused("ann", connectAlerts, { service, key: "two words\n" }), "secret_malformed");
    w.pages.set(TRY, { status: 401 });
    assert.equal(await w.refused("ann", connectAlerts, { service, key: KEY }), "key_refused");
    w.pages.set(TRY, "down");
    assert.equal(await w.refused("ann", connectAlerts, { service, key: KEY }), "source_unread");
    answer(w, TRY, "{}");
    await w.pass(HOUR);
    const on = await w.done("ann", connectAlerts, { service, key: KEY });
    assert.equal(on.connected?.by, "ann");
    const sent = w.requests.findLast(({ address }) => address === TRY);
    assert.equal(sent?.headers.find(({ name }) => name === "authorization")?.value, `Token ${KEY}`);
    assert.ok(!w.every().includes(KEY));
    const gone = await w.done("bo", disconnectAlerts, { service });
    assert.equal(gone.connected, null);
    assert.equal(await w.refused("run", connectAlerts, { service, key: KEY }), "assistant_fenced");
  },

  // canon:yhdy2t — One check across many instances is one item with many instances
  "an alert asks once a day, tells of new entries once, and begins with what the docket has": async (state, env) => {
    const w = await connected(state, env as never);
    answer(w, at("99"), entries("99", 3, 2, 1));
    const { alert, stood } = await w.done("ann", askForAlert, asking("99", TIPS));
    assert.deepEqual([stood, alert.identifier, alert.running], [false, "99", { runs: true }]);
    await w.pass(HOUR);
    const read = async (who: Parameters<World["items"]>[0] = "ann") =>
      (await w.done(who, alerts, { project: null, ...paged })).items;
    assert.deepEqual([(await read())[0]?.told, asks(w)], [null, 1]);
    answer(w, at("99"), entries("99", 5, 4, 3));
    await w.pass(DAY + HOUR);
    const [now] = await read();
    assert.deepEqual([now?.told?.entries, now?.told?.newest, asks(w)], [2, "2026-12-05", 2]);
    assert.deepEqual(await told(w, "bo"), ["register_alert_came:new_entries"]);
    assert.deepEqual([await told(w, "cy"), (await read("cy")).length], [[], 0]);
    // What the service lists of another docket is none of this one's.
    answer(w, at("99"), entries("7", 90, 91));
    await w.pass(DAY);
    assert.equal((await read())[0]?.told?.entries, 2);
    const again = await w.done("bo", askForAlert, asking(" 99 ", TIPS));
    assert.deepEqual([again.stood, again.alert.alert], [true, alert.alert]);
  },

  "an alert is refused where its number, its day or its project will not do, and is stopped once": async (
    state,
    env,
  ) => {
    const w = await connected(state, env as never);
    const refused = (docket: string, project: string | null = null, until: string | null = null) =>
      w.refused("ann", askForAlert, asking(docket, project, until));
    for (const number of ["", "4:24-cv-01234", "Roe", "1".repeat(30)])
      assert.equal(await refused(number), "identifier_unnamed");
    assert.equal(await refused("99", HUSH), "project_unknown");
    assert.equal(await w.refused("ada", askForAlert, asking("99", TIPS)), "not_joined");
    assert.equal(await refused("99", null, "2020-01-01"), "day_refused");
    const { alert } = await w.done("ann", askForAlert, asking("99", TIPS, "2026-12-23"));
    assert.equal(alert.until?.day, "2026-12-23");
    assert.equal(await w.refused("cy", stopAlert, { alert: alert.alert }), "standing_unknown");
    await w.done("ann", setStandingEnd, { standing: alert.alert, until: "2026-12-24" });
    await w.pass(4 * DAY);
    const [ended] = (await w.done("ann", alerts, { project: TIPS, ...paged })).items;
    assert.deepEqual(ended?.running, { runs: false, why: ["ended"] });
    assert.equal(await w.refused("ann", stopAlert, { alert: alert.alert }), "act_standing");
    const other = await w.done("ann", askForAlert, asking("98"));
    const stopped = await w.done("bo", stopAlert, { alert: other.alert.alert });
    assert.deepEqual(stopped.running, { runs: false, why: ["stopped"] });
    assert.equal(await w.refused("ann", alerts, { project: HUSH, ...paged }), "project_unknown");
    assert.equal(await w.refused("ann", alerts, { project: null, after: "x", limit: 1 }), "position_malformed");
    for (let n = 1; n <= 125; n += 1) await w.done("ann", askForAlert, asking(String(1000 + n)));
    assert.equal(await refused("5000"), "alerts_full");
    const [full] = await w.done("cy", alertServices, {});
    assert.equal(full?.full, true);
  },

  // canon:m3nb22 — A count is a disclosure
  "a service that refuses its key, or falls silent, is told to the members behind its alerts alone": async (
    state,
    env,
  ) => {
    const w = await connected(state, env as never);
    w.pages.set(at("99"), "down");
    const { alert } = await w.done("sam", askForAlert, asking("99", HUSH));
    await w.settle();
    assert.deepEqual(await told(w, "sam"), []);
    await w.pass(3 * DAY);
    assert.deepEqual(await told(w, "sam"), ["register_alerts_unread:unreachable"]);
    assert.deepEqual(await told(w, "ann"), []);
    w.pages.set(at("99"), { status: 403 });
    await w.pass(DAY);
    assert.deepEqual(await told(w, "sam"), ["register_alerts_unread:key_refused"]);
    const [stands] = (await w.done("sam", alerts, { project: null, ...paged })).items;
    assert.deepEqual(stands?.running, { runs: false, why: ["key_refused"] });
    answer(w, at("99"), entries("99", 1));
    await w.pass(DAY);
    await w.done("ann", connectAlerts, { service, key: "another-key" });
    await w.settle();
    assert.deepEqual(await told(w, "sam"), []);

    // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
    const before = asks(w);
    w.here.left.add("sam");
    await w.pass(2 * DAY);
    assert.equal(asks(w), before);
    w.here.left.delete("sam");
    assert.equal(await w.refused("sam", takeOverStanding, { standing: alert.alert }), "act_standing");
    await w.done("ada", pauseFetching, { reason: "A pause." } as never);
    await w.pass(2 * DAY);
    assert.equal(asks(w), before);
  },

  // canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
  "an alert of a project not active any more, or while nobody can tell of a pause, waits and says why": async (
    state,
    env,
  ) => {
    const w = await connected(state, env as never);
    answer(w, at("99"), entries("99", 1));
    await w.done("ann", askForAlert, asking("99", TIPS));
    await w.settle();
    const running = async () => (await w.done("ann", alerts, { project: TIPS, ...paged })).items[0]?.running;
    const before = asks(w);
    w.here.closed.add(TIPS);
    await w.pass(2 * DAY);
    assert.deepEqual([await running(), asks(w)], [{ runs: false, why: ["project_deactivated"] }, before]);
    w.here.closed.delete(TIPS);
    const [pause] = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_\\_pause' ESCAPE '\\'")
      .toArray();
    state.storage.sql.exec(`ALTER TABLE "${String(pause?.name)}" RENAME TO away`);
    assert.deepEqual(await running(), { runs: false, why: ["pause_unread"] });
    state.storage.sql.exec(`ALTER TABLE away RENAME TO "${String(pause?.name)}"`);
    assert.deepEqual(await running(), { runs: true });
  },

  "with no key to seal under, a service's key is not kept": async (state, env) => {
    const w = await world(state, env, { keyless: true });
    answer(w, TRY, "{}");
    assert.equal(await w.refused("ann", connectAlerts, { service, key: KEY }), "keys_unready");
  },
});

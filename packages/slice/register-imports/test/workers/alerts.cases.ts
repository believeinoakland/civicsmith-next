// Alerts from an outside service: its key, what it told and to whom, and what is said while it can't be asked.
import assert from "node:assert/strict";
import { sealedSecrets } from "@civicsmith/kernel-credentials";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, MINE, TIPS, type World } from "@civicsmith/world";
import {
  type Alert,
  type AlertService,
  alertServices,
  alerts,
  askForAlert,
  connectAlerts,
  disconnectAlerts,
  REGISTER_IMPORTS_PACKAGE,
  type RegisterImportsStart,
  setStandingEnd,
  stopAlert,
} from "../../contract.ts";
import { stopsAfter } from "./bringing.ts";
import { importingOf, sourcesOf, world } from "./world.ts";

const SERVICE = { service: "courtlistener" } as const;
const KEY = "0123456789abcdef0123456789abcdef01234567";
/** What the service holds: the entries of each docket, the last it took in first, and which key it takes. */
type Holding = {
  key: string;
  status: number | null;
  readonly entries: Map<string, number[]>;
  asked: string[];
  /** What it answers of one docket, in place of its entries: nothing at all, or another answer. */
  readonly odd: Map<string, { readonly status: number; readonly body: unknown } | null>;
};
function serving(w: World): Holding {
  const holding: Holding = { key: `Token ${KEY}`, status: null, entries: new Map(), asked: [], odd: new Map() };
  sourcesOf(w).service = (address, key) => {
    const url = new URL(address);
    holding.asked.push(address);
    assert.equal(url.hostname, "www.courtlistener.com");
    if (holding.status !== null) return holding.status === 0 ? null : { status: holding.status, body: {} };
    if (key !== holding.key) return { status: 401, body: { detail: "Invalid token." } };
    const docket = url.searchParams.get("docket") ?? "";
    const odd = holding.odd.get(docket);
    if (odd !== undefined) return odd;
    const all = [...(holding.entries.get(docket) ?? [])].sort((a, b) => b - a);
    const from = Number(url.searchParams.get("cursor") ?? 0);
    const results = all.slice(from, from + 20).map((id) => ({ id, date_created: "2026-12-20T10:00:00-08:00" }));
    url.searchParams.set("cursor", String(from + 20));
    return { status: 200, body: { next: all.length > from + 20 ? url.href : null, previous: null, results } };
  };
  return holding;
}
const connects = (w: World, who = "ann"): Promise<AlertService> => w.done(who, connectAlerts, { ...SERVICE, key: KEY });
const asks = async (w: World, identifier: string, project: string | null, who = "ann"): Promise<Alert> =>
  (await w.done(who, askForAlert, { ...SERVICE, identifier, project, until: null })).alert;
const list = (w: World, who = "ann", after: string | null = null, limit = 50) =>
  w.done(who, alerts, { project: null, after, limit });
const told = async (w: World, who: string) =>
  (await w.items(who, REGISTER_IMPORTS_PACKAGE)).map(({ summary: { code, values } }) => [code, values.entries ?? null]);
const upTo = (n: number): number[] => Array.from({ length: n }, (_, id) => id + 1);

export const Cases = casesObject({
  // canon:7m4571 — An outside alert service is asked only with the team's own free key, and what it says is not evidence
  "a service is asked only by a key the team gave, which is tried, kept sealed and destroyed as it is turned off":
    async (state, env) => {
      const w = world(state, env);
      const holding = serving(w);
      const ask = { ...SERVICE, identifier: "00123", project: null, until: null };
      assert.equal(await w.refused("ann", askForAlert, ask), "not_connected");
      assert.equal(await w.refused("ann", connectAlerts, { ...SERVICE, key: "another" }), "key_refused");
      const gave = async () => {
        const got = await w.ask("ann", connectAlerts, { ...SERVICE, key: KEY });
        const { askAgain, facts = [] } = got as Pick<OffendingItems, "askAgain" | "facts">;
        return { code: got.ok ? null : got.code, askAgain, told: facts.map(({ code, value }) => code ?? value) };
      };
      // One that is held off says from when it may be asked again; and one that answers oddly, how.
      const held = await gave();
      assert.deepEqual([held.code, held.told[0], typeof held.askAgain], ["source_unread", "host_held", "string"]);
      w.clock.advance(HOUR);
      holding.status = 404;
      assert.deepEqual((await gave()).told, ["source_refused", "other", 404]);
      holding.status = 200;
      w.clock.advance(HOUR);
      assert.deepEqual((await gave()).told, ["no_rows"]);
      // Its requests keep a pace of their own.
      w.clock.advance(HOUR);
      assert.equal(await w.refused("ann", connectAlerts, { ...SERVICE, key: "two\nlines" }), "secret_malformed");
      holding.status = 0;
      assert.equal(await w.refused("ann", connectAlerts, { ...SERVICE, key: KEY }), "source_unread");
      holding.status = null;
      w.clock.advance(HOUR);
      const { connected, full } = await connects(w);
      assert.deepEqual([connected?.by, full], ["ann", false]);
      assert.deepEqual(w.keeps(REGISTER_IMPORTS_PACKAGE, KEY), []);
      const alert = await asks(w, "00123", null);
      assert.deepEqual([alert.identifier, alert.running], ["123", { runs: true }]);
      for (const identifier of ["24-cv-01234", "000", ""]) {
        assert.equal(await w.refused("ann", askForAlert, { ...ask, identifier }), "identifier_unnamed");
      }
      // Stopped as it is turned off, it leaves no key that nobody could destroy.
      const { given } = importingOf(w) as unknown as { given: Pick<RegisterImportsStart, "secrets"> };
      await stopsAfter(w, 1, () => w.done("bo", disconnectAlerts, SERVICE));
      assert.deepEqual(
        sealedSecrets(given.secrets).filter(({ destroyed }) => destroyed === null),
        [],
      );
      const [service] = await w.done("bo", alertServices, {});
      assert.equal(service?.connected, null);
      assert.equal(await w.refused("bo", disconnectAlerts, SERVICE), "not_connected");
      const { length } = holding.asked;
      await w.pass(2 * DAY);
      assert.equal(holding.asked.length, length);
      assert.deepEqual((await list(w)).items[0]?.running, { runs: false, why: ["not_connected"] });
    },
  // canon:6w0wxd — Public registers
  "an alert's first answer tells nothing, and each later one tells once how many entries are new": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entries, asked } = serving(w);
    await connects(w);
    entries.set("7", upTo(3));
    const alert = await asks(w, "7", TIPS as string);
    await w.pass(HOUR);
    assert.deepEqual(await told(w, "bo"), []);
    entries.set("7", upTo(5));
    const before = asked.length;
    await w.pass(DAY);
    // Asked once a day: told to all who see its project, and to nobody else.
    assert.equal(asked.length - before, 1);
    assert.deepEqual([await told(w, "bo"), await told(w, "cy")], [[["new_entries", 2]], []]);
    const [now] = (await list(w, "bo")).items;
    assert.deepEqual([now?.told?.entries, now?.told?.newest], [2, "2026-12-20T18:00:00.000Z"]);
    await w.pass(DAY);
    assert.equal((await told(w, "bo")).length, 1);
    // More than a page holds are counted all the same.
    entries.set("7", upTo(50));
    await w.pass(DAY + HOUR);
    assert.deepEqual((await told(w, "bo")).at(-1), ["new_entries", 45]);
    // Stopped and asked for again, or unread for two weeks, it counts from what is there then.
    assert.equal((await w.done("bo", stopAlert, { alert: alert.alert })).running.runs, false);
    entries.set("7", upTo(55));
    const again = await w.done("bo", askForAlert, {
      ...SERVICE,
      identifier: "7",
      project: TIPS as string,
      until: null,
    });
    assert.deepEqual([again.stood, again.alert.alert, again.alert.behind.member], [false, alert.alert, "bo"]);
    await w.pass(2 * DAY);
    assert.equal((await told(w, "bo")).length, 2);
    await w.done("ann", disconnectAlerts, SERVICE);
    await w.pass(20 * DAY);
    entries.set("7", upTo(60));
    await connects(w);
    await w.pass(2 * DAY);
    assert.equal((await told(w, "bo")).length, 2);
    // Nor is what had been counted before the two weeks, over the pages it had come to by then.
    entries.set("7", upTo(700));
    const [{ asked: last } = assert.fail("no alert is listed")] = (await list(w, "bo")).items;
    const { length } = asked;
    await w.pass(Date.parse(last ?? "") + DAY - w.clock.now());
    assert.ok(asked.length > length && asked.length < length + 32, "it isn't being counted");
    await w.done("ann", disconnectAlerts, SERVICE);
    await w.pass(20 * DAY);
    await connects(w);
    await w.pass(2 * DAY);
    assert.equal((await told(w, "bo")).length, 2);
  },
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "one docket that gets no answer holds up no other, and only the service's own words refuse a key": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entries, odd } = serving(w);
    await connects(w);
    odd.set("7", null);
    const elsewhere = { next: "https://elsewhere.example.org/2", results: [{ id: 1, date_created: null }] };
    odd.set("8", { status: 200, body: elsewhere });
    odd.set("9", { status: 400, body: { docket: ["Select a valid choice."] } });
    // A guard's page before the service, and not the service's own word on the key.
    odd.set("10", { status: 403, body: "Too many visitors" });
    entries.set("11", upTo(2));
    for (const docket of ["7", "8", "9", "10", "11"]) await asks(w, docket, TIPS as string);
    await w.pass(DAY);
    entries.set("11", upTo(5));
    await w.pass(2 * DAY);
    assert.deepEqual(await told(w, "bo"), [["new_entries", 3]]);
    const answered = (await list(w)).items.map(({ identifier, asked, running }) => [
      identifier,
      asked !== null,
      running.runs,
    ]);
    assert.deepEqual(answered.sort(), [
      ["10", false, true],
      ["11", true, true],
      ["7", false, true],
      ["8", false, true],
      ["9", true, true],
    ]);
  },
  // canon:m3nb22 — A count is a disclosure
  "a service that refuses the key, or falls silent, is told to the members whose alerts it stops": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const holding = serving(w);
    await connects(w, "bo");
    const hidden = await asks(w, "7", MINE as string);
    await w.settle();
    // That one stands is told to nobody who doesn't see its project, by a list, a place in one or an item.
    assert.deepEqual((await list(w, "bo")).items, []);
    assert.equal(await w.refused("bo", stopAlert, { alert: hidden.alert }), "standing_unknown");
    await asks(w, "8", null);
    const all = (await list(w)).items.map((one) => one.alert);
    assert.equal(all.length, 2);
    const { items, next } = await list(w, "ann", null, 1);
    // The place of what was told last: the hidden alert's is none to bo, and the other's is.
    const place = items[0]?.alert === hidden.alert ? next : null;
    if (place !== null)
      assert.equal(await w.refused("bo", alerts, { project: null, after: place, limit: 1 }), "position_malformed");
    holding.status = 0;
    await w.pass(DAY + HOUR);
    assert.deepEqual(await told(w, "ann"), []);
    await w.pass(2 * DAY);
    assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[["unreachable", null]], []]);
    holding.status = null;
    await w.pass(DAY);
    assert.deepEqual(await told(w, "ann"), []);
    holding.key = "another";
    await w.pass(DAY);
    assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[["key_refused", null]], []]);
    const { length } = holding.asked;
    await w.pass(2 * DAY);
    assert.equal(holding.asked.length, length);
    holding.key = `Token ${KEY}`;
    await connects(w);
    assert.deepEqual(await told(w, "ann"), []);
  },
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  "an alert ends after its last day, and stands again when it is asked for": async (state, env) => {
    const w = world(state, env);
    serving(w);
    await connects(w);
    const { alert } = await asks(w, "7", null);
    const until = new Date(w.clock.now() + DAY).toISOString().slice(0, 10);
    await w.done("ann", setStandingEnd, { standing: alert, until });
    await w.pass(3 * DAY);
    const [ended] = (await list(w)).items;
    assert.deepEqual(ended?.running, { runs: false, why: ["ended"] });
    assert.equal(await w.refused("ann", stopAlert, { alert }), "act_standing");
    const again = await asks(w, "7", null);
    assert.deepEqual([again.alert, again.running, again.until], [alert, { runs: true }, null]);
  },
});

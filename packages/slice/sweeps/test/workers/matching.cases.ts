// A sweep's run where its pages or links are not had, not read, or long to match: when an archive is asked, what a
// format not taken is remembered by, what cuts a run, and a list matched over several goes.
import assert from "node:assert/strict";
import { stopAct, takeOverAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changeSweep, ratifySweep } from "../../contract.ts";
import { inForce, now, runs } from "./acts.ts";
import { DAY, HOUR, linksPage, SITE, sweep, type World, world } from "./support.ts";

const LIST = `${SITE}/council/list`;
const at = (name: string) => `${SITE}/council/${name}`;
const list = (w: World, ...names: readonly string[]): void =>
  void w.pages.set(LIST, { type: "text/html", body: linksPage(...names.map((name) => [at(name), name] as const)) });
const file = (w: World, name: string): void =>
  void w.pages.set(at(name), { type: "text/plain", body: `The agenda named ${name}.\n` });
/** Whether the web archive was asked for an address. */
const isArchiveAsked = (w: World, address: string): boolean =>
  w.asked.some((one) => one.includes("web.archive.org") && decodeURIComponent(one).includes(address.slice(8)));

export const Cases = casesObject({
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  "an archive is asked for a page or a link after two failures, once the first is fourteen days old": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    list(w, "a.txt");
    w.pages.set(at("a.txt"), { status: 403 });
    w.pages.set(at("more"), { status: 403 });
    const { sweep: name } = await inForce(w, { cadence: "monthly", pages: [LIST, at("more")] });
    await w.pass(31 * DAY);
    assert.equal((await runs(w, name)).length, 2);
    assert.deepEqual([isArchiveAsked(w, at("a.txt")), isArchiveAsked(w, at("more"))], [false, false]);
    await w.pass(30 * DAY);
    assert.equal((await runs(w, name)).length, 3);
    assert.deepEqual([isArchiveAsked(w, at("a.txt")), isArchiveAsked(w, at("more"))], [true, true]);
  },
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  "our own holds neither count as a failure of a link's or a page's nor end the count": async (state, env) => {
    const w = await world(state, env);
    list(w, "a.txt", "b.txt");
    w.pages.set(at("a.txt"), { status: 429 });
    w.pages.set(at("b.txt"), { status: 404 });
    w.pages.set(at("more"), { status: 429 });
    w.pages.set(at("last"), { status: 403 });
    const { sweep: name } = await inForce(w, { pages: [LIST, at("more"), at("last")] });
    await w.pass(HOUR);
    w.pages.set(at("b.txt"), { status: 403 });
    const table = "corpus__slice_sweeps__";
    const { sql } = w.state.storage;
    for (let n = 1; n < 4; n += 1) {
      await w.pass(DAY);
      const [row] = sql
        .exec(`SELECT failed FROM ${table}swept WHERE sweep = ? AND address_key = ?`, name, at("b.txt"))
        .toArray();
      if (!isArchiveAsked(w, at("b.txt"))) assert.equal(row?.failed, n, `after ${n} runs that failed`);
    }
    await w.pass(DAY);
    assert.ok(isArchiveAsked(w, at("b.txt")), "the link");
    assert.ok(isArchiveAsked(w, at("last")), "the page");
  },
  // canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
  "a file of a format not taken is not asked for again because the sweep was taken over or ratified again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    list(w, "a.txt");
    file(w, "a.txt");
    const { sweep: name } = await inForce(w, { formats: ["pdf"] });
    await w.settle();
    w.here.left.add("ann");
    await w.done("bo", takeOverAct, { act: name });
    w.here.left.delete("ann");
    await w.pass(DAY + HOUR);
    await w.done("ann", stopAct, { act: name, reason: null });
    const { version } = await now(w, name);
    await w.done("ann", ratifySweep, { sweep: name, version });
    await w.pass(HOUR);
    const all = await runs(w, name);
    assert.deepEqual(
      all.map((run) => [run.fetched.length, run.skipped.format_not_taken_before]),
      [
        [0, 1],
        [0, 1],
        [1, 0],
      ],
    );
    assert.equal(w.asked.filter((address) => address === at("a.txt")).length, 1);
  },
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  "a run is cut as its sweep is changed": async (state, env) => {
    const w = await world(state, env);
    list(w, "a.txt");
    file(w, "a.txt");
    w.here.scanning = false;
    const { sweep: name, version } = await inForce(w);
    await w.pass(HOUR);
    assert.equal((await runs(w, name))[0]?.ended, null);
    await w.done("ann", changeSweep, { sweep: name, version, fields: sweep({ title: "Agendas" }) });
    await w.pass(3 * HOUR);
    assert.equal((await runs(w, name)).at(-1)?.ended?.cut, "sweep_changed");
  },
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  "a sweep whose backlog cannot be read is held, and says so": async (state, env) => {
    const w = await world(state, env);
    list(w, "a.txt");
    file(w, "a.txt");
    const { sweep: name } = await inForce(w);
    await w.settle();
    const { sql } = w.state.storage;
    sql.exec("ALTER TABLE corpus__intake_capture__document RENAME TO document_away");
    const { running, waiting, conditions } = await now(w, name);
    sql.exec("ALTER TABLE document_away RENAME TO corpus__intake_capture__document");
    assert.ok(!running.runs && running.why.includes("backlog_unread"));
    assert.equal(waiting, null);
    assert.equal(conditions[0]?.condition, "held_at_ceiling");
    assert.ok((await now(w, name)).running.runs);
  },
  // canon:1g9bz7 — What a sweep's run does
  "a listing page that is no list, or carries more than is read at once, says which": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(LIST, { type: "text/plain", body: "No list of anything.\n" });
    const many = Array.from({ length: 10_001 }, (_, n) => `<a href="${n}">${n}</a>`).join("");
    w.pages.set(at("many"), { type: "text/html", body: `<!doctype html><html><body><p>All.</p>${many}</body></html>` });
    const { sweep: name } = await inForce(w, { pages: [LIST, at("many")] });
    await w.pass(HOUR);
    const [run] = await runs(w, name);
    assert.deepEqual(
      run?.pages.map(({ read }) => read),
      ["no_links_readable", "too_large"],
    );
    const { conditions } = await now(w, name);
    assert.deepEqual(
      conditions.map((one) => one.condition === "pages_unreachable" && one.pages),
      [[LIST, at("many")]],
    );
  },
  // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a list long to match is matched over several goes, each from where the last stopped": async (state, env) => {
    // Reading a file takes time, so that a run comes to its end between two goes.
    let taken = 0;
    const files = new Proxy(env.FILES, {
      get: (target, name) => {
        const held = Reflect.get(target, name) as unknown;
        if (typeof held !== "function") return held;
        return (...given: readonly unknown[]) => {
          if (name === "get") taken += 12_000;
          return Reflect.apply(held, target, given) as unknown;
        };
      },
    });
    const w = await world(state, { ...env, FILES: files });
    const { now: still } = w.clock;
    Object.assign(w.clock, { now: () => still() + taken });
    const count = 1500;
    const names = Array.from({ length: count }, (_, n) => `${String(n).padStart(5, "0")}-${"a".repeat(60)}`);
    list(w, ...names, "wanted.txt");
    file(w, "wanted.txt");
    const { sweep: name } = await inForce(w, { terms: ["/(.{0,99}){0,4}~/", "wanted"] });
    const goes = new Set<number>();
    for (let n = 0; n < 60; n += 1) {
      await w.fire();
      const [row] = w.state.storage.sql.exec("SELECT matched FROM corpus__slice_sweeps__run_page").toArray();
      goes.add(Number(row?.matched ?? 0));
      if ((await runs(w, name))[0]?.ended != null) break;
      w.clock.advance(1);
    }
    const [run] = await runs(w, name);
    assert.deepEqual([run?.links, run?.matched, run?.filed, run?.pages[0]?.links], [count + 1, 1, 1, count + 1]);
    assert.ok(goes.size > 2, `it was matched up to ${[...goes].join(", ")}`);
  },
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  "a page that is gone was gone since the first run that said so, though one between could not tell": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    list(w);
    w.pages.set(at("more"), { status: 404 });
    const { sweep: name } = await inForce(w, { pages: [LIST, at("more")] });
    await w.settle();
    w.pages.set(at("more"), { status: 403 });
    await w.pass(DAY);
    w.pages.set(at("more"), { status: 404 });
    await w.pass(DAY);
    const [last, between, first] = (await runs(w, name)).map(({ pages }) => pages[1]?.found);
    assert.ok(first?.found === "removed" && !first.confirmed);
    assert.equal(between?.found, "refused");
    assert.deepEqual(last, { ...first, confirmed: true });
  },
});

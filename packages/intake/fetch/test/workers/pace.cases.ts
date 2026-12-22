// The pace each host is kept to: its allowance and gap, the time it is left alone after a refusal, whose figure it is
// kept to, and who may see and set it.
import assert from "node:assert/strict";
import { parseStoreName, purge, registerHoldCheck } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { APPETITE_MOST, askHost, fetchAddress, hostPaces, setHostAppetite, stateAppetite } from "../../contract.ts";
import {
  at,
  bounds,
  HOUR,
  MINUTE,
  named,
  type Options,
  PAGE,
  refusedWith,
  SECOND,
  START,
  value,
  type World,
  web,
  world,
} from "./support.ts";

const HOST = "records.example.gov";
const page = (n: number | string) => `https://${HOST}/page/${n}`;

/** Fetches an address as ann, answering the refusal's code or `served`. */
async function fetched(w: World, address = PAGE): Promise<string> {
  const answer = await fetchAddress(w.fetching, await w.as("ann"), named(address), bounds());
  return answer.ok ? answer.value.answer : answer.code;
}

/** How long each request to the host went out after the one before. */
const gaps = (w: World): readonly number[] =>
  w.net.sent.map(({ at: went }) => went).flatMap((went, i, all) => (i === 0 ? [] : [went - Number(all[i - 1])]));

const answering = (w: World, status: number, headers: Record<string, string> = {}) =>
  w.net.on(/records/, { status, headers, body: "x" });

async function begun(state: DurableObjectState, options?: Options): Promise<World> {
  const w = await world(state, options);
  answering(w, 200);
  return w;
}

export const Cases = casesObject({
  // canon:9ycse2 — The governor's figures
  // canon:fze6hd — The gap between admitted fetches is jittered, never fixed
  "requests to one host go out at the default of twelve a minute, each after a gap drawn anew": async (state) => {
    const w = await begun(state, { shortGaps: true });
    const waited: number[] = [];
    // Four of each host, since a fifth may be held after three short gaps.
    for (const host of [HOST, "records.example.org"]) {
      const before = w.net.sent.length;
      for (let n = 0; n < 4; n++) assert.equal(await fetched(w, `https://${host}/page/${n}`), "served");
      waited.push(...gaps(w).slice(-3));
      assert.equal(w.net.sent.length, before + 4);
    }
    // A minute's share of twelve is five seconds, from six tenths of it to one and a half times it.
    for (const gap of waited) assert.ok(gap >= 3000 && gap <= 7500, `a gap of ${gap}`);
    assert.ok(new Set(waited).size > 1, "no fixed gap");
  },

  "another host is asked at once, whatever the first one's gap": async (state) => {
    const w = await begun(state);
    w.net.on("https://clerk.example.org/x", { body: "x" });
    await fetched(w);
    await fetched(w, "https://clerk.example.org/x");
    assert.deepEqual(gaps(w), [0]);
  },

  // canon:z6eks0 — An admission may be asked without booking
  "asking what a request would be answered spends nothing, and fetching at that instant is answered alike": async (
    state,
  ) => {
    const w = await begun(state);
    assert.deepEqual(askHost(w.fetching, web(PAGE)), { admitted: true, waitMs: 0 });
    await fetched(w);
    const told = askHost(w.fetching, web(PAGE));
    for (let n = 0; n < 10; n++) assert.deepEqual(askHost(w.fetching, web(page(n))), told);
    if (!told.admitted) assert.fail("the second request was held");
    await fetched(w);
    assert.deepEqual(gaps(w), [told.waitMs]);
  },

  // canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
  // canon:q547cn — A refused or cooling host is answered to the caller at once, with how long to wait
  "fetches made at once share one allowance, and one that would wait over eight seconds is refused with when to return":
    async (state) => {
      const w = await begun(state);
      const answers = await Promise.all([0, 1, 2, 3, 4].map((n) => fetched(w, page(n))));
      const served = answers.filter((answer) => answer === "served").length;
      assert.ok(served >= 2 && served <= 3, `${served} served`);
      assert.deepEqual(new Set(answers), new Set(["served", "host_held"]));
      for (const gap of gaps(w)) assert.ok(gap >= 3000);
      for (const wait of w.clock.waited) assert.ok(wait <= 8000);
    },

  "a held request is told until when, and is admitted then": async (state) => {
    const w = await begun(state, { settings: { appetitePerMinute: "0.5" } });
    await fetched(w);
    const held = askHost(w.fetching, web(PAGE));
    assert.ok(!held.admitted && held.why === "allowance_spent");
    const until = Date.parse(held.until);
    // A gap at one request in two minutes.
    assert.ok(until - START >= 72 * SECOND && until - START <= 3 * MINUTE);
    const refused = await fetchAddress(w.fetching, await w.as("ann"), named(), bounds());
    refusedWith(refused, "host_held", { host: HOST, why: "allowance_spent", until: held.until });
    assert.equal(w.net.sent.length, 1);
    w.clock.advance(until - w.clock.now());
    assert.deepEqual(askHost(w.fetching, web(PAGE)), { admitted: true, waitMs: 0 });
  },

  // canon:gmxz18 — A refusal starts a cool-off that lengthens with each consecutive refusal, up to a cap
  // canon:9ycse2 — The governor's figures
  "each refusal in a row doubles how long the host is left alone, up to an hour, or half of one where it only forbids":
    async (state) => {
      const w = await begun(state);
      for (const [status, first, most] of [
        [429, MINUTE, HOUR],
        [403, 30 * SECOND, 30 * MINUTE],
        [503, 30 * SECOND, 30 * MINUTE],
      ] as const) {
        const address = `https://records-${status}.example.gov/x`;
        w.net.on(address, { status });
        let expected: number = first;
        for (let n = 0; n < 9; n++) {
          refusedWith(await fetchAddress(w.fetching, await w.as("ann"), named(address), bounds()), "source_refused", {
            status,
            until: at(w.clock.now() + expected),
          });
          assert.deepEqual(askHost(w.fetching, web(address)), {
            admitted: false,
            why: "cooling_off",
            until: at(w.clock.now() + expected),
          });
          w.clock.advance(expected);
          expected = Math.min(most, expected * 2);
        }
        assert.equal(expected, most);
      }
    },

  "a host's own stated wait is kept to when it is longer, in seconds or as a date, and never when it is shorter":
    async (state) => {
      const w = await begun(state);
      for (const [stated, wait] of [
        ["600", 600 * SECOND],
        ["5", MINUTE],
        [new Date(START + 2 * HOUR).toUTCString(), 2 * HOUR],
        ["-30", MINUTE],
        ["soon", MINUTE],
      ] as const) {
        const address = `https://a${wait}-${stated.length}.example.gov/x`;
        w.net.on(address, { status: 429, headers: { "Retry-After": stated } });
        const began = w.clock.now();
        const held = began === START ? wait : stated.length > 10 ? START + wait - began : wait;
        refusedWith(await fetchAddress(w.fetching, await w.as("ann"), named(address), bounds()), "source_refused", {
          until: at(began + held),
        });
      }
    },

  // canon:09kn7a — No outcome raises an appetite or shortens a cool-off
  "a success ends the run of refusals and shortens nothing in force": async (state) => {
    const w = await begun(state);
    const ctx = await w.as("ann");
    // Two are out together, neither answered yet: the first to come back is refused, the second served.
    const answers = [429, 200];
    w.net.on(/records/, () => ({ status: answers.shift() ?? 429, body: "x" }));
    w.net.waits = new Promise((settle) => setTimeout(settle, 20 * SECOND));
    await Promise.all([page(1), page(2)].map((address) => fetchAddress(w.fetching, ctx, named(address), bounds())));
    assert.equal(w.net.sent.length, 2);
    w.net.waits = null;
    const held = askHost(w.fetching, web(PAGE));
    assert.ok(!held.admitted && held.why === "cooling_off");
    w.clock.advance(Date.parse(held.until) - w.clock.now());
    const began = w.clock.now();
    refusedWith(await fetchAddress(w.fetching, ctx, named(), bounds()), "source_refused", {
      until: at(began + MINUTE),
    });
  },

  // canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
  // canon:h5w9ba — Cool-off
  "a request waiting its gap is not sent once another has been refused meanwhile": async (state) => {
    const w = await begun(state);
    answering(w, 429, { "retry-after": "3600" });
    const answers = await Promise.all([0, 1, 2].map((n) => fetched(w, page(n))));
    assert.deepEqual(answers, ["source_refused", "host_held", "host_held"]);
    assert.equal(w.net.sent.length, 1);
  },

  // canon:gmxz18 — A refusal starts a cool-off that lengthens with each consecutive refusal, up to a cap
  "a host's own word that its refusal is an archived one excuses it nothing": async (state) => {
    const w = await begun(state);
    answering(w, 429, { "retry-after": "3600", "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT" });
    refusedWith(await fetchAddress(w.fetching, await w.as("ann"), named(), bounds()), "source_refused", {
      until: at(START + HOUR),
    });
    assert.equal(await fetched(w), "host_held");
  },

  // canon:spy7an — Any other outcome is not a capacity signal and changes nothing in the governor
  "nothing found, a source's failure and no answer change nothing in a host's pace": async (state) => {
    const w = await begun(state);
    for (const answers of [{ status: 404 }, { status: 500 }, { status: 401 }, "unreachable", "no_answer"] as const) {
      w.net.on(/records/, answers);
      await fetched(w);
      const answer = askHost(w.fetching, web(PAGE));
      assert.ok(answer.admitted || answer.why === "allowance_spent");
      w.clock.advance(MINUTE);
    }
    assert.deepEqual(value(await w.ask(await w.as("ann"), hostPaces, {})), []);
  },

  // canon:jk6t0d — A governor that cannot be reached never blocks a fetch
  "a pace that cannot be read or written stops no fetch": async (state) => {
    const w = await begun(state);
    await fetched(w);
    state.storage.sql.exec(
      `DROP TABLE "${[...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%allowance%' AND type = 'table'")][0]?.name}"`,
    );
    assert.equal(await fetched(w), "served");
    assert.deepEqual(gaps(w), [0]);
  },

  // canon:pn1b6y — A cool-off survives a purge of the record
  "a cool-off and a set figure outlive a purge of the whole record, and a restart": async (state) => {
    const w = await begun(state);
    await w.ask(await w.as("operator"), setHostAppetite, { host: HOST, perMinute: 30 });
    answering(w, 429, { "retry-after": "7200" });
    await fetched(w);
    value(registerHoldCheck(w.store, async () => false));
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "whole" }));
    const again = await world(state);
    const paces = value(await again.ask(await again.as("ann"), hostPaces, {}));
    assert.deepEqual(paces, [
      { host: HOST, perMinute: 30, from: "operator", held: { until: at(START + 2 * HOUR), after: "too_many" } },
    ]);
  },

  // canon:9ycse2 — The governor's figures
  // canon:cwk1n8 — The governor names no host
  "a host's figure is the founder's or operator's, else the part's that knows it, else the team's, else the default":
    async (state) => {
      const w = await begun(state, { settings: { appetitePerMinute: 6 } });
      const operator = await w.as("operator");
      const pace = async (perMinute: number | null) => w.done(operator, setHostAppetite, { host: HOST, perMinute });
      assert.deepEqual(await pace(null), { host: HOST, perMinute: 6, from: "team", held: null });
      value(stateAppetite(w.fetching, "Records.Example.gov.", 24));
      assert.deepEqual(await pace(null), { host: HOST, perMinute: 24, from: "part", held: null });
      assert.deepEqual(await pace(2.5), { host: HOST, perMinute: 2.5, from: "operator", held: null });
      assert.deepEqual(await pace(null), { host: HOST, perMinute: 24, from: "part", held: null });
      refusedWith(stateAppetite(w.fetching, "https://records.example.gov", 5), "host_malformed");
      for (const figure of [0, -1, Number.NaN, APPETITE_MOST + 1])
        refusedWith(stateAppetite(w.fetching, HOST, figure), "appetite_malformed");
      // This package knows the web archive.
      const archive = await w.done(operator, setHostAppetite, { host: "web.archive.org", perMinute: null });
      assert.deepEqual([archive.perMinute, archive.from], [24, "part"]);
    },

  "a team's figure that is no positive number, or is over sixty, is ignored": async (state) => {
    for (const appetitePerMinute of ["", "many", 0, -3, 61, Number.POSITIVE_INFINITY, null]) {
      const w = await begun(state, { settings: { appetitePerMinute } });
      const pace = await w.done(await w.as("operator"), setHostAppetite, { host: HOST, perMinute: null });
      assert.deepEqual([pace.perMinute, pace.from], [12, "default"], String(appetitePerMinute));
    }
  },

  // canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
  // canon:tw15x6 — Administrators do not run the copy
  "only the founder's session and the operator set a host's figure, and every member sees it": async (state) => {
    const w = await begun(state);
    const { fay, ann } = await w.members("ann");
    const founder = await w.as(fay);
    assert.deepEqual(await w.done(founder, setHostAppetite, { host: HOST, perMinute: 3 }), {
      host: HOST,
      perMinute: 3,
      from: "founder",
      held: null,
    });
    const member = await w.as(ann);
    refusedWith(await w.ask(member, setHostAppetite, { host: HOST, perMinute: 9 }), "not_the_founder");
    assert.deepEqual(value(await w.ask(member, hostPaces, {})), [
      { host: HOST, perMinute: 3, from: "founder", held: null },
    ]);
    refusedWith(await w.ask(await w.as("run"), hostPaces, {}), "class_refused");
    for (const [host, perMinute, code] of [
      ["10.0.0.1", 3, "host_malformed"],
      ["records.example.gov/x", 3, "host_malformed"],
      [HOST, 0, "appetite_malformed"],
      [HOST, 60.5, "appetite_malformed"],
    ] as const)
      refusedWith(await w.ask(founder, setHostAppetite, { host, perMinute }), code);
  },

  // canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
  "a figure set while a host is held lets nothing out": async (state) => {
    const w = await begun(state);
    answering(w, 403);
    await fetched(w);
    const pace = await w.done(await w.as("operator"), setHostAppetite, { host: HOST, perMinute: 60 });
    assert.deepEqual(pace.held, { until: at(START + 30 * SECOND), after: "forbidden" });
    assert.equal(await fetched(w), "host_held");
    assert.equal(w.net.sent.length, 1);
  },
});

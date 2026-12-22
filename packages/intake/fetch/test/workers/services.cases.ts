// Services other packages speak to in their own protocol: which hosts one may be on, what it may be sent, and the pace
// it shares with what this package itself fetches.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askHost,
  callService,
  declareService,
  fetchAddress,
  type Header,
  type OutgoingRequest,
  type PublicAddress,
  type Service,
} from "../../contract.ts";
import { bounds, MINUTE, named, refusedWith, value, type World, web, world } from "./support.ts";

const API = "https://api.example.com/v1/messages";
const LIMITS = { mostBytes: 100, answerWithinMs: 60_000 };

const request = (address = API, headers: readonly Header[] = []): OutgoingRequest & { address: PublicAddress } => ({
  address: web(address),
  method: "POST",
  headers: [{ name: "authorization", value: "Bearer k" }, ...headers],
  body: new TextEncoder().encode("{}"),
});

const ask = (w: World, service: Service, given = request()) => callService(w.fetching, service, given, LIMITS);

/** Asks the service, and where it is held for its allowance asks once more at the instant it is told. */
async function askWhenAllowed(w: World, service: Service): Promise<void> {
  const first = await ask(w, service);
  if (first.ok) return;
  refusedWith(first, "host_held", { why: "allowance_spent" });
  assert.ok(first.code === "host_held");
  w.clock.advance(Date.parse(first.until) - w.clock.now());
  value(await ask(w, service));
}

export const Cases = casesObject({
  "a service's answer is given whatever its status, with nothing of how it was fetched": async (state) => {
    const w = await world(state);
    const service = value(declareService(w.fetching, "API.example.com", 600, "outside"));
    w.net.on(API, { status: 400, headers: { "x-request": "1" }, body: "bad" });
    const answer = value(await ask(w, service));
    assert.deepEqual(Object.keys(answer).sort(), ["body", "headers", "status"]);
    assert.deepEqual([answer.status, answer.headers], [400, [{ name: "x-request", value: "1" }]]);
    assert.equal(new TextDecoder().decode(value(await answer.body.next()) ?? undefined), "bad");
    assert.deepEqual(w.net.sent[0]?.headers, request().headers, "no member's browser is presented");
    // A redirect is the service's answer, and is not followed.
    w.net.on(API, { status: 302, headers: { location: "https://elsewhere.example.org/" } });
    assert.equal(value(await ask(w, service)).status, 302);
    assert.equal(w.net.sent.length, 2);
  },

  "an outside service is never on one of the team's own hosts, and an own one always is": async (state) => {
    const w = await world(state);
    refusedWith(declareService(w.fetching, "team.example.org", null, "outside"), "own_host");
    refusedWith(declareService(w.fetching, "api.example.com", null, "own"), "not_own_host");
    refusedWith(declareService(w.fetching, "api.example.com/v1", null, "outside"), "host_malformed");
    for (const figure of [0, -1, Number.NaN])
      refusedWith(declareService(w.fetching, "api.example.com", figure, "outside"), "appetite_malformed");
    const own = value(declareService(w.fetching, "team.example.org", null, "own"));
    const outside = value(declareService(w.fetching, "api.example.com", null, "outside"));
    w.net.on(/./, { body: "x" });
    value(await ask(w, own, request("https://team.example.org/.well-known/x")));
    // What was declared is held to at each call.
    w.here.ownHosts = ["api.example.com"];
    for (const [service, address] of [
      [own, "https://team.example.org/x"],
      [outside, API],
    ] as const)
      refusedWith(await ask(w, service, request(address)), "service_other_host");
    w.here.ownHosts = null;
    refusedWith(await ask(w, outside), "service_other_host");
    refusedWith(declareService(w.fetching, "team.example.org", null, "own"), "not_own_host");
    refusedWith(declareService(w.fetching, "api.example.com", null, "outside"), "own_host");
  },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a request to another host, or with a header that tells of a browser, a cookie or a host, is refused": async (
    state,
  ) => {
    const w = await world(state);
    const service = value(declareService(w.fetching, "api.example.com", null, "outside"));
    refusedWith(await ask(w, service, request("https://api.example.org/x")), "service_other_host");
    for (const name of ["User-Agent", "cookie", "Host", "Referer", "sec-ch-ua", "X-Forwarded-For", "bad name"])
      refusedWith(await ask(w, service, request(API, [{ name, value: "x" }])), "service_header_refused");
    refusedWith(
      await ask(w, service, request(API, [{ name: "x-a", value: "1\r\nhost: x" }])),
      "service_header_refused",
    );
    assert.deepEqual(w.net.sent, []);
    await assert.rejects(ask(w, {} as Service), TypeError);
  },

  // canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
  "an outside service is asked by the team's browser, and the team's own hosts alone over the main program's network":
    async (state) => {
      const w = await world(state);
      const outside = value(declareService(w.fetching, "api.example.com", null, "outside"));
      const own = value(declareService(w.fetching, "team.example.org", null, "own"));
      w.net.on(/./, { body: "x" });
      value(await ask(w, outside));
      value(await ask(w, own, request("https://team.example.org/x")));
      assert.deepEqual(
        w.net.sent.map(({ by }) => by),
        ["send", "own"],
      );
      w.team.down = { ok: false, code: "browser-stopped" };
      w.clock.advance(MINUTE);
      refusedWith(await ask(w, outside), "browser_down", { fault: "stopped" });
      value(await ask(w, own, request("https://team.example.org/x")));
      w.team.down = { ok: false, code: "browser-full", until: "2026-12-22T10:00:00.000Z" };
      w.clock.advance(MINUTE);
      refusedWith(await ask(w, outside), "browser_full", { until: "2026-12-22T10:00:00.000Z" });
      for (const service of [outside, own])
        refusedWith(
          await ask(w, service, request(`http://${service === own ? "team.example.org" : "api.example.com"}/x`)),
          "address_not_https",
        );
    },

  // canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
  "a service may be asked faster than sixty a minute, and documents of its host still keep to their own pace": async (
    state,
  ) => {
    const w = await world(state);
    const service = value(declareService(w.fetching, "api.example.com", 600, "outside"));
    w.net.on(/api/, { body: "x" });
    // Where chance draws many short gaps in a row, the allowance runs out for a moment.
    for (let n = 0; n < 20; n++) await askWhenAllowed(w, service);
    assert.equal(w.net.sent.length, 20);
    const quick = w.net.sent.map(({ at }) => at);
    assert.ok(Number(quick.at(-1)) - Number(quick[0]) <= 19 * 150, "at ten a second, and its jitter");
    const document = named("https://api.example.com/docs");
    const ctx = await w.as("ann");
    for (let n = 0; n < 2; n++) value(await fetchAddress(w.fetching, ctx, document, bounds()));
    const [first, second] = w.net.sent.slice(-2).map(({ at }) => at);
    assert.ok(Number(second) - Number(first) >= 3000);
    // They share the one cool-off.
    w.net.on(/api/, { status: 429 });
    assert.equal(value(await ask(w, service)).status, 429);
    refusedWith(await ask(w, service), "host_held", { host: "api.example.com", why: "cooling_off" });
    refusedWith(await fetchAddress(w.fetching, ctx, document, bounds()), "host_held");
    w.clock.advance(MINUTE);
    assert.equal(askHost(w.fetching, document.address).admitted, true);
  },

  "a service that gives no answer, or one over the bound, is refused": async (state) => {
    const w = await world(state);
    const service = value(declareService(w.fetching, "api.example.com", 6000, "outside"));
    for (const [answers, code, detail] of [
      ["unreachable", "source_failed", { reason: "unreachable", status: null }],
      ["no_answer", "source_failed", { reason: "no_answer" }],
      [{ headers: { "content-length": "101" }, body: "x" }, "body_too_large", { statedBytes: 101, limitBytes: 100 }],
    ] as const) {
      w.net.on(API, answers);
      refusedWith(await ask(w, service), code, detail);
    }
    w.team.privately.add("api.example.com");
    refusedWith(await ask(w, service), "private_address");
    w.team.privately.clear();
    const own = value(declareService(w.fetching, "team.example.org", 6000, "own"));
    w.net.on(/team/, "requests_spent");
    refusedWith(await ask(w, own, request("https://team.example.org/x")), "requests_spent");
    w.net.on(API, { status: 204 });
    assert.equal(value(await value(await ask(w, service)).body.next()), null);
  },
});

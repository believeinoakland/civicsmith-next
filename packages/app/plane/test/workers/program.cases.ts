// The program over a case's own object: how it starts, how it is asked, and what is refused before any package is asked.
import assert from "node:assert/strict";
import { readingsUnready } from "@civicsmith/slice-export";
import { restoreUnready } from "@civicsmith/slice-restore";
import { casesObject } from "@civicsmith/workers-test/cases";
import { PATHS } from "../../contract.ts";
import { compose } from "../../src/compose.ts";
import {
  CLAIM,
  HOME,
  holding,
  OPERATOR,
  PASSWORD,
  RELEASE,
  refusal,
  settings,
  started,
  told,
  worker,
} from "./support.ts";

const FRAMED = { "content-type": "application/x-civicsmith-ask" };
type Written<T> = { readonly written: T };

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "every package starts, every slot is taken, every table that travels is read and every one made from others is made again":
    async (state, env) => {
      const instance = await compose(state.storage, settings(env), RELEASE);
      assert.deepEqual(readingsUnready(instance.exporting), []);
      assert.deepEqual(restoreUnready(instance.restoring), []);
    },

  "a request is held to its form, its size and its own site before any package is asked": async (state, env) => {
    const { ask, post, store } = await started(state, env, { CLAIM, PROFILES: '["oakland-alameda"]' });

    // canon:18xbfb — An idle instance holds no alarm and spends nothing
    assert.equal((await ask("/public/keys?as=data")).status, 404);
    assert.equal(await state.storage.getAlarm(), null, "a copy nobody claimed sets no alarm");

    const malformed = [400, "request_malformed"];
    assert.deepEqual(await refusal(await ask(PATHS.ask)), malformed);
    assert.deepEqual(await refusal(await post("{}", { "content-type": "text/plain" })), malformed);
    assert.deepEqual(await refusal(await post("not JSON")), malformed);
    assert.deepEqual(await refusal(await post("[]")), malformed);
    assert.deepEqual(await refusal(await post('{"op":"knock"}', FRAMED)), malformed, "no line ends before the bytes");
    for (const bytesAt of [undefined, [], ["absent", "file"], ["material", "__proto__"], [7]]) {
      const line = JSON.stringify({ op: "knock", args: { material: {} }, bytesAt });
      assert.deepEqual(await refusal(await post(`${line}\nbytes`, FRAMED)), malformed, String(bytesAt));
    }
    assert.deepEqual(await refusal(await post(`"${"x".repeat(17 * 1024 * 1024)}"`)), [413, "request_too_large"]);
    const line = JSON.stringify({ op: "knock", args: { note: "x".repeat(1024 * 1024) }, bytesAt: ["file"] });
    assert.deepEqual(await refusal(await post(`${line}\nbytes`, FRAMED)), [413, "request_too_large"]);
    assert.deepEqual(await refusal(await post({}, {}, PATHS.items)), malformed);
    assert.deepEqual(await refusal(await ask(PATHS.offered)), malformed);
    assert.deepEqual(await refusal(await ask(`${PATHS.files}/original?asked={}`)), malformed);
    assert.deepEqual(await refusal(await ask(`${PATHS.files}/toString?asked={}`)), [404, "path_unknown"]);
    assert.deepEqual(await refusal(await ask("/api/none")), [404, "path_unknown"]);
    assert.deepEqual(await refusal(await ask("/")), [404, "page_undrawn"]);

    // A file's bytes stand among the arguments where the line says.
    const material = { name: "note.txt", mediaType: "text/plain" };
    const knock = { note: null, contact: null, secret: null };
    const asked = { op: "knock", args: { material, ...knock }, bytesAt: ["material", "file"] };
    const knocked = await told(await post(`${JSON.stringify(asked)}\nThe pier is let.`, FRAMED));
    assert.ok(knocked.ok, JSON.stringify(knocked));

    // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
    const claimed = await post({ op: "claim", args: { oneTime: CLAIM, handle: "fay", password: PASSWORD } });
    assert.ok((await told(claimed)).ok);
    assert.notEqual(await state.storage.getAlarm(), null, "claimed, it sets one");

    // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
    const entered = await post({ op: "sign_in", args: { handle: "fay", password: PASSWORD } });
    const set = entered.headers.get("set-cookie") ?? "";
    assert.match(set, /^__Host-civicsmith=[^;]+; Path=\/; Secure; HttpOnly; SameSite=Strict$/u);
    const cookie = set.split(";")[0] ?? "";
    const { value } = (await told(entered)) as unknown as { readonly value: Written<Record<string, unknown>> };
    assert.deepEqual([value.written.member, value.written.session], ["fay", undefined]);
    const facts = { op: "own_facts", args: {} };
    assert.ok((await told(await post(facts, { cookie }))).ok);
    assert.ok((await told(await post(facts, { cookie, origin: HOME }))).ok);
    assert.deepEqual(await refusal(await post(facts, { cookie, origin: "https://elsewhere.example" })), [
      403,
      "origin_refused",
    ]);

    // canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
    // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
    const zoneOf = async () => {
      const search = {
        query: "pier",
        within: { in: "whole", from: null },
        only: null,
        lanes: null,
        on: null,
        join: null,
      };
      const said = await told(await post({ op: "search", args: { ask: search, after: null, limit: 1 } }, { cookie }));
      return (said as unknown as { readonly value: { readonly zone: string } }).value?.zone;
    };
    assert.equal(await zoneOf(), "America/Los_Angeles", "the zone of the profile chosen at the install");
    assert.ok((await told(await post({ op: "set_team_zone", args: { zone: "America/Denver" } }, { cookie }))).ok);
    assert.equal(await zoneOf(), "America/Denver", "the team's own, once it states one");

    // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
    const stale = await post(facts, { cookie: "__Host-civicsmith=none" });
    assert.match(stale.headers.get("set-cookie") ?? "", /Max-Age=0/u, "a session that stands for nothing is let go");
    assert.equal((await told(stale)).ok, false);
    assert.equal((await told(await post(facts, { authorization: "Bearer none-of-ours" }))).ok, false);
    assert.equal(
      (await told(await post({ op: "enroll", args: { invitation: "x", handle: "bo", password: PASSWORD } }))).ok,
      false,
    );
    const period = (await told(
      await post(
        {
          op: "security_period",
          args: { from: new Date(Date.now() - 3_600_000).toISOString(), to: new Date(Date.now() + 1000).toISOString() },
        },
        { cookie },
      ),
    )) as unknown as { readonly value: { readonly totals: { readonly counts: object } } };
    const none = { signin: 0, rate: 0, handover: 0, through: 0 };
    assert.deepEqual(period.value.totals.counts, { ...none, credential: 2, total: 2 }, "the token and the invitation");

    const operator = { authorization: `Bearer ${OPERATOR}` };
    const progress = await told(await post({ op: "restoration_progress", args: {} }, operator));
    assert.equal(progress.ok ? "accepted" : progress.code, "restoration_unbegun");

    // canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
    const page = await ask("/?as=data");
    assert.deepEqual([page.status, page.headers.get("cache-control")], [200, "no-cache"]);
    const etag = page.headers.get("etag") ?? "";
    assert.equal((await ask("/?as=data", { headers: { "if-none-match": etag } })).status, 304);
    assert.deepEqual(await refusal(await post({}, {}, "/?as=data")), malformed);

    const offered = (await told(await ask(PATHS.offered, { method: "POST" }))) as unknown as {
      readonly value: readonly { name: string; classes: string[] }[];
    };
    assert.ok(offered.value.length > 0 && offered.value.every(({ classes }) => classes.includes("stranger")));

    await store.alarm();
    const signedOut = await post({ op: "sign_out", args: {} }, { cookie });
    assert.match(signedOut.headers.get("set-cookie") ?? "", /Max-Age=0/u);
  },

  "a program missing what it needs to start says so to every request, and changes nothing": async (state, env) => {
    const { ask, post } = await started(state, env, { SOURCE_KEY: "short" });
    assert.deepEqual(await refusal(await ask("/")), [503, "not_started"]);
    assert.deepEqual(await refusal(await post({ op: "own_facts", args: {} })), [503, "not_started"]);
    assert.equal(await state.storage.getAlarm(), null);
    const none = { ...settings(env), STORE: undefined };
    assert.deepEqual(await refusal(await worker.fetch(new Request(HOME), none)), [503, "not_started"]);
    await assert.rejects(worker.scheduled(null, none));
  },

  "the entry gives the object what the platform says of a caller and never what the caller says, and pages to the interface":
    async (_, env) => {
      const seen: Request[] = [];
      const object = {
        fetch: async (request: Request) => {
          seen.push(request);
          return new Response("the object");
        },
      };
      const ASSETS = { fetch: async () => new Response("the interface") };
      const installed = settings(env, { STORE: holding(object), ASSETS });
      const ask = async (path: string, headers = {}) =>
        (await worker.fetch(new Request(`${HOME}${path}`, { headers }), installed)).text();
      const forged = {
        "civicsmith-source": "198.51.100.9",
        "civicsmith-country": "ZZ",
        "cf-connecting-ip": "203.0.113.7",
      };
      assert.equal(await ask("/api/offered", forged), "the object");
      assert.deepEqual(
        ["civicsmith-source", "civicsmith-country"].map((name) => seen[0]?.headers.get(name)),
        ["203.0.113.7", null],
      );
      const answered = await Promise.all(
        ["/", "/questions/7", "/public/cases", "/public/cases?as=data", `/public/files/${"a".repeat(64)}`].map((path) =>
          ask(path),
        ),
      );
      assert.deepEqual(answered, ["the interface", "the interface", "the interface", "the object", "the object"]);

      const broken = { fetch: async () => Promise.reject(new Error("the object was reset")) };
      const lost = await worker.fetch(new Request(`${HOME}/api/offered`), settings(env, { STORE: holding(broken) }));
      assert.deepEqual(await refusal(lost), [500, "failed"]);
    },
});

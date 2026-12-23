import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { ConnectionName, RouteName } from "../../contract.ts";
import { CLIENT, DAY, event, HOUR, HUGGING, MINUTE, NAME, TOKEN_ENDPOINT, worldOf } from "./world.ts";

const CHATGPT = "openai-chatgpt";
const error =
  (code: unknown, status = 400) =>
  () =>
    Response.json({ error: code }, { status });
const down = () => new Response(null, { status: 503 });
const untaken = () => new Response("untaken", { status: 401 });

export const Cases = casesObject({
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a call goes to its route's fixed address with the token, and nothing of the caller's but the body": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const body = JSON.stringify({ model: "m", input: "é", stream: true });
    const { answer, text, token } = await world.called("responses", body);
    const asked = world.seen.at(-1);
    assert.deepEqual([asked?.method, asked?.url], ["POST", "https://api.openai.com/v1/responses"]);
    assert.equal(asked?.body, body);
    assert.equal(asked?.headers.get("content-type"), "application/json");
    assert.ok(token?.startsWith("access-"));
    assert.equal(answer.status, 200);
    assert.equal(text, "data: hello\n\n");
    await world.called("models", null);
    assert.deepEqual([world.seen.at(-1)?.method, world.seen.at(-1)?.url], ["GET", "https://api.openai.com/v1/models"]);
  },

  // canon:rkzt3a — `fleet/keyholder`: the one program that can open an AI account's token
  "a search goes to the engine with the team's key in the engine's own header, and its limits are given on": async (
    state,
  ) => {
    const world = await worldOf(state);
    const held = await world.enter("brave_entered_key", "brave-search");
    assert.deepEqual([held.provider, held.way], ["brave-search", "entered"]);
    const headers = { "content-type": "application/json", "x-ratelimit-reset": "1, 86400", "x-other": "1" };
    world.next(() => new Response("{}", { headers }));
    const answer = await world.ask("web-search", JSON.stringify({ q: "oakland budget" }));
    assert.ok(answer.ok);
    assert.deepEqual(answer.headers, { "content-type": "application/json", "x-ratelimit-reset": "1, 86400" });
    const asked = world.seen.at(-1);
    assert.deepEqual([asked?.method, asked?.url], ["POST", "https://api.search.brave.com/res/v1/web/search"]);
    assert.equal(asked?.headers.get("x-subscription-token"), "brave_entered_key");
    assert.equal(asked?.headers.get("authorization"), null);
  },

  "an answer is streamed as it comes, its named headers alone given on": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
    const writer = writable.getWriter();
    const headers = {
      "content-type": "text/event-stream",
      "x-request-id": "r1",
      "set-cookie": "session=1",
      authorization: "Bearer other",
      "cache-control": "private",
      "x-new": "1",
    };
    world.next(() => new Response(readable, { headers }));
    const answer = await world.ask();
    assert.ok(answer.ok && answer.body);
    assert.deepEqual(answer.headers, { "content-type": "text/event-stream", "x-request-id": "r1" });
    const reader = answer.body.getReader();
    for (const part of ["data: one\n\n", "data: two\n\n"]) {
      // Each part is read before the next is written, so one that was held back would never come.
      const [{ value }] = await Promise.all([reader.read(), writer.write(new TextEncoder().encode(part))]);
      assert.equal(new TextDecoder().decode(value), part);
    }
    await Promise.all([writer.close(), reader.read()]);
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a provider that repeats the token does not carry it to the main program": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.next(({ headers }) => {
      const token = headers.get("authorization")?.replace("Bearer ", "") ?? "";
      const text = `Incorrect key provided: ${token}.`;
      return new Response(text, { status: 400, headers: { "x-request-id": `for ${token}` } });
    });
    const { answer, text } = await world.called();
    assert.equal(answer.status, 400);
    assert.equal(text, "Incorrect key provided: ***.");
    assert.equal(answer.headers["x-request-id"], "for ***");
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a token near its end is renewed once for all the calls that need it, each time by the latest renewing token": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const first = (await world.called()).token;
    world.pass(55 * MINUTE - 1);
    assert.equal((await world.called()).token, first);
    world.pass(1);
    const answers = await Promise.all([world.ask(), world.ask(), world.ask()]);
    for (const answer of answers) assert.ok(answer.ok);
    const renewals = () => world.to(TOKEN_ENDPOINT).slice(1);
    assert.equal(renewals().length, 1);
    const second = (await world.called()).token;
    assert.notEqual(second, first);
    const standing = await world.main.state(NAME);
    assert.ok(standing.ok && standing.state === "held");
    assert.equal(standing.held.renewedAt, new Date(world.now()).toISOString());
    world.pass(HOUR);
    await world.called();
    const sent = renewals().map(({ body }) => Object.fromEntries(new URLSearchParams(body)));
    assert.equal(sent.length, 2);
    assert.notEqual(sent[0]?.refresh_token, sent[1]?.refresh_token);
    for (const each of sent) {
      assert.equal(each.grant_type, "refresh_token");
      assert.equal(each.client_id, "oaiapp_team");
      assert.equal(each.resource, "https://api.openai.com/v1");
    }
  },

  "a renewing token the provider does not replace is kept": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.pass(HOUR);
    world.next(() => Response.json({ access_token: "access-again", expires_in: 3600 }));
    assert.equal((await world.called()).token, "access-again");
    world.pass(HOUR);
    await world.called();
    const [, one, two] = world.to(TOKEN_ENDPOINT).map(({ body }) => new URLSearchParams(body).get("refresh_token"));
    assert.equal(one, two);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a token the provider does not take is renewed and tried once more, and its second refusal is given on": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const first = (await world.called()).token;
    world.next(untaken);
    const { answer, token } = await world.called();
    assert.equal(answer.status, 200);
    assert.notEqual(token, first);
    const before = world.seen.length;
    world.next(untaken, () => null, untaken);
    assert.equal((await world.called()).answer.status, 401);
    assert.equal(world.seen.length, before + 3);
    world.next(untaken, down);
    assert.equal(await world.code(), "provider-unavailable");

    const entered = await worldOf(state);
    await state.storage.deleteAll();
    await entered.enter("hf_entered_token");
    const asked = entered.seen.length;
    entered.next(untaken);
    const refused = await entered.called("models", null);
    assert.deepEqual([refused.answer.status, refused.text], [401, "untaken"]);
    assert.equal(entered.seen.length, asked + 1);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a sign-in the provider has ended is ended here, and can be made again": async (state) => {
    const world = await worldOf(state, CLIENT);
    const codes = [
      "invalid_grant",
      "invalid_refresh_token",
      "token_expired",
      "refresh_token_expired",
      "refresh_token_invalidated",
      { code: "refresh_token_reused" },
    ];
    for (const code of codes) {
      await world.signIn(CHATGPT);
      world.pass(HOUR);
      world.next(error(code, 401));
      assert.equal(await world.code(), "sign-in-ended");
      const ended = { ok: true, state: "ended", provider: CHATGPT, why: "sign-in-ended" };
      assert.deepEqual(await world.main.state(NAME), ended);
      const asked = world.seen.length;
      assert.equal(await world.code(), "sign-in-ended");
      assert.equal(world.seen.length, asked);
    }
  },

  "a provider that cannot renew now loses nothing, and a token still good goes on serving": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.pass(56 * MINUTE);
    world.next(down);
    assert.equal((await world.called()).answer.status, 200);
    world.pass(4 * MINUTE);
    world.next(down);
    assert.equal(await world.code(), "provider-unavailable");
    world.next(error("invalid_client", 401));
    assert.equal(await world.code(), "registration-refused");
    world.next(error("something_else"));
    assert.equal(await world.code(), "provider-unavailable");
    assert.equal((await world.called()).answer.status, 200);
  },

  "a token nothing renews ends when its provider said": async (state) => {
    const world = await worldOf(state, HUGGING);
    const held = await world.signIn("huggingface");
    assert.equal(held.endsAt, new Date(world.now() + 8 * HOUR).toISOString());
    world.pass(8 * HOUR - 1);
    await world.called("chat-completions");
    world.pass(1);
    assert.equal(await world.code("chat-completions"), "token-lapsed");
    const ended = { ok: true, state: "ended", provider: "huggingface", why: "token-lapsed" };
    assert.deepEqual(await world.main.state(NAME), ended);
  },

  "a call that cannot be made says why, and reaches no provider": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const before = world.seen.length;
    assert.equal(await world.code("https://api.openai.com/v1/files"), "route-not-offered");
    assert.equal(await world.code("models", "{}"), "body-mismatch");
    assert.equal(await world.code("responses", null), "body-mismatch");
    assert.equal(await world.code("responses", "é".repeat(16 * 1024 * 1024 + 1)), "body-too-large");
    const answer = await world.main.call({
      connection: "a/b" as ConnectionName,
      route: "models" as RouteName,
      body: null,
    });
    assert.ok(!answer.ok && answer.code === "connection-malformed");
    assert.equal(world.seen.length, before);
  },

  "a provider that is lost, or sends the call elsewhere, is not followed": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const before = world.seen.length;
    world.next(() => {
      throw new Error("no connection");
    });
    assert.equal(await world.code(), "provider-unavailable");
    world.next(() => new Response(null, { status: 307, headers: { location: "https://elsewhere.example/" } }));
    assert.equal(await world.code(), "provider-redirected");
    assert.equal(world.seen.length, before + 2);
    world.next(() => new Response(null, { status: 503 }));
    assert.equal((await world.called()).answer.status, 503);
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "under another sealing key no token opens": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const later = world.run("t".repeat(32));
    const before = world.seen.length;
    assert.equal(await world.code("models", null, later.main), "token-unreadable");
    world.pass(HOUR);
    assert.equal(await world.code("models", null, later.main), "token-unreadable");
    assert.equal(world.seen.length, before);
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a sign-in left unused is renewed before it lapses, and again an hour after a failure": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    assert.equal(await state.storage.getAlarm(), world.now() + 15 * DAY);
    world.pass(15 * DAY);
    world.next(down);
    await world.kept.alarm();
    assert.equal(await state.storage.getAlarm(), world.now() + HOUR);
    world.pass(HOUR);
    await world.kept.alarm();
    assert.equal(world.to(TOKEN_ENDPOINT).length, 3);
    assert.equal(await state.storage.getAlarm(), world.now() + 15 * DAY);
  },

  "a renewal whose caller has gone is finished and kept": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.pass(HOUR);
    const asked = event();
    const answered = event();
    world.next(async () => {
      asked.happen();
      await answered.happened;
      return Response.json({ access_token: "access-kept", refresh_token: "refresh-kept", expires_in: 3600 });
    });
    void world.ask();
    await asked.happened;
    // What the platform is asked to see through, whether or not the call is still there.
    const left = Promise.all(world.work);
    assert.ok(world.work.length > 0);
    answered.happen();
    await left;
    assert.equal((await world.called()).token, "access-kept");
  },

  "calls refused at once for one token share its renewal": async (state) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    world.next(untaken, untaken);
    for (const answer of await Promise.all([world.ask(), world.ask()])) assert.ok(answer.ok && answer.status === 200);
    assert.equal(world.to(TOKEN_ENDPOINT).length, 2);
  },

  "a sign-in is renewed as its provider's row has it": async (state) => {
    const world = await worldOf(state, HUGGING);
    const { state: ticket } = await world.begin("huggingface");
    const lasts = { expires_in: 3600, scope: "inference-api" };
    world.next(() => Response.json({ access_token: "hf-access-1", refresh_token: "hf-refresh-1", ...lasts }));
    const held = await world.confirm((await world.back("huggingface", { code: "c", state: ticket })).receipt);
    assert.equal(held.endsAt, null);
    world.pass(HOUR);
    world.next(() => Response.json({ access_token: "hf-access-2", refresh_token: "hf-refresh-2", ...lasts }));
    assert.equal((await world.called("models", null)).token, "hf-access-2");
    const [, renewal] = world.to("https://huggingface.co/oauth/token");
    assert.deepEqual(Object.fromEntries(new URLSearchParams(renewal?.body)), {
      ...{ grant_type: "refresh_token", refresh_token: "hf-refresh-1", client_id: "hf-app" },
    });
  },

  "a connection the keyholder cannot renew by itself is tried once a day, and not after its sign-in has lapsed": async (
    state,
  ) => {
    const world = await worldOf(state, CLIENT);
    await world.signIn(CHATGPT);
    const later = world.run("t".repeat(32));
    const ended = { ok: true, state: "ended", provider: CHATGPT, why: "token-unreadable" };
    assert.deepEqual(await later.main.state(NAME), ended);
    let wakes = 0;
    for (let at = await state.storage.getAlarm(); at !== null; at = await state.storage.getAlarm()) {
      world.pass(at - world.now());
      await later.kept.alarm();
      wakes++;
    }
    assert.equal(wakes, 15);
  },
});

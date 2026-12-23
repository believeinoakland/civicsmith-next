import assert from "node:assert/strict";
import { test } from "node:test";
import { type Env, handle, MOST_BYTES } from "../src/artifacts.ts";
import { bucketOf, NOW, published, tokenOf } from "./support.ts";

const HASH = "0123456789abcdef";
const token = await tokenOf();

const ask = (
  env: Env,
  method: string,
  path: string,
  more: { body?: string; length?: number; token?: string | null } = {},
) => {
  const headers = new Headers();
  const shown = more.token === undefined ? token : more.token;
  if (shown !== null) headers.set("authorization", `Bearer ${shown}`);
  const length = more.length ?? more.body?.length;
  if (length !== undefined) headers.set("content-length", String(length));
  const body = more.body === undefined ? null : more.body;
  return handle(new Request(`https://cache.example${path}`, { method, headers, body }), env, NOW, published);
};
const codeOf = async (answer: Response) => [answer.status, ((await answer.json()) as { code: string }).code];

test("a pass that is kept is given back byte for byte, and one that isn't there is not found", async () => {
  const env = { PASSES: bucketOf(new Map()) };
  const path = `/v8/artifacts/${HASH}`;
  assert.deepEqual(await codeOf(await ask(env, "GET", path)), [404, "not_found"]);
  assert.equal((await ask(env, "HEAD", path)).status, 404);
  assert.equal((await ask(env, "PUT", `${path}?teamId=team_x`, { body: "a pass" })).status, 202);
  assert.equal(await (await ask(env, "GET", `${path}?teamId=team_x`)).text(), "a pass");
  assert.equal((await ask(env, "HEAD", path)).status, 200);
  assert.deepEqual(await (await ask(env, "GET", "/v8/artifacts/status")).json(), { status: "enabled" });
});

test("the first pass kept under a hash is never written over", async () => {
  const env = { PASSES: bucketOf(new Map()) };
  await ask(env, "PUT", `/v8/artifacts/${HASH}`, { body: "first" });
  assert.equal((await ask(env, "PUT", `/v8/artifacts/${HASH}`, { body: "second" })).status, 202);
  assert.equal(await (await ask(env, "GET", `/v8/artifacts/${HASH}`)).text(), "first");
});

test("a stranger reads nothing, writes nothing and learns nothing of what is there", async () => {
  const held = new Map([[`v1/${HASH}`, new TextEncoder().encode("a pass")]]);
  const env = { PASSES: bucketOf(held) };
  const forged = await tokenOf({}, {}, "stranger");
  for (const shown of [null, "x", forged])
    for (const path of ["/", "/v8/artifacts/status", `/v8/artifacts/${HASH}`, "/v8/artifacts/fedcba9876543210"])
      for (const [method, body] of [["GET"], ["PUT", "theirs"], ["DELETE"]] as const) {
        const answer = await ask(env, method, path, { token: shown, ...(body === undefined ? {} : { body }) });
        assert.equal(answer.status, 401, `${method} ${path}`);
      }
  assert.equal(held.size, 1);
  assert.equal(new TextDecoder().decode(held.get(`v1/${HASH}`)), "a pass");
});

test("what isn't a pass of a sound size under a task's hash is refused", async () => {
  const held = new Map<string, Uint8Array>();
  const env = { PASSES: bucketOf(held) };
  for (const name of ["0123", "0123456789ABCDEF", "..%2Fother", `${HASH}0`])
    assert.deepEqual(await codeOf(await ask(env, "PUT", `/v8/artifacts/${name}`, { body: "x" })), [404, "not_found"]);
  const path = `/v8/artifacts/${HASH}`;
  assert.deepEqual(await codeOf(await ask(env, "PUT", path)), [411, "no_length"]);
  const large = await ask(env, "PUT", path, { body: "x", length: MOST_BYTES + 1 });
  assert.deepEqual(await codeOf(large), [413, "too_large"]);
  assert.deepEqual(await codeOf(await ask(env, "DELETE", path)), [405, "wrong_method"]);
  assert.equal(held.size, 0);
});

test("while GitHub's keys can't be had the cache says it is unavailable, not that the caller is wrong", async () => {
  const headers = { authorization: `Bearer ${token}` };
  const request = new Request(`https://cache.example/v8/artifacts/${HASH}`, { headers });
  const answer = await handle(request, { PASSES: bucketOf(new Map()) }, NOW, () => Promise.reject(new Error("down")));
  assert.deepEqual(await codeOf(answer), [503, "keys_unavailable"]);
});

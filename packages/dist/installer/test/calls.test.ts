// Asking Cloudflare: what is asked again and what isn't, and what is told of a refusal.
import assert from "node:assert/strict";
import { test } from "node:test";
import { at } from "../src/cloudflare/call.ts";
import { refusalOf } from "../src/cloudflare/codes.ts";
import { gives, permitted, refuses, TOKEN, world } from "./world.ts";

// The old installer's situation F4.
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
test("what may pass is asked again, longer apart each time and never sooner than Cloudflare says", async () => {
  const { reach, faults, asked, waited } = world();
  const dropped = () => {
    throw new TypeError("the connection was lost");
  };
  faults.push(
    () => refuses(429, 971, "Slow down", { "retry-after": "5" }),
    () => refuses(503, 0, "Away"),
    dropped,
  );
  faults.push(() => gives({ is: "there" }));
  assert.deepEqual(await permitted().ask(reach, "/accounts"), { ok: true, value: { is: "there" } });
  assert.deepEqual(waited, [5_000, 2_000, 4_000]);
  assert.equal(asked.length, 4);
});

test("Cloudflare that stays away is asked for half a minute and no longer", async () => {
  const { reach, faults, asked, waited } = world();
  for (let one = 0; one < 20; one += 1) faults.push(() => refuses(502, 0, "Bad gateway"));
  const said = await permitted().ask(reach, "/accounts");
  assert.deepEqual(said, { ok: false, why: "away", status: 502, code: 0, said: "Bad gateway" });
  assert.deepEqual(waited, [1_000, 2_000, 4_000, 8_000, 8_000]);
  assert.equal(asked.length, 6);
});

test("what isn't the same done twice is asked again only where nothing was done", async () => {
  const { reach, faults, asked } = world();
  const make = { method: "POST", body: { name: "harbor-captured" } } as const;
  faults.push(
    () => refuses(429, 971, "Slow down"),
    () => refuses(500, 0, "Something broke"),
  );
  const said = await permitted().ask(reach, "/accounts", make);
  assert.equal(said.ok ? null : said.why, "away");
  assert.equal(asked.length, 2, "once after the first answer, and not after the second");

  faults.push(
    () => refuses(500, 0, "Something broke"),
    () => gives(null),
  );
  assert.ok((await permitted().ask(reach, "/accounts", { ...make, again: true })).ok);
  assert.equal(await asked[3]?.text(), '{"name":"harbor-captured"}');
});

// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
test("a refusal is told by Cloudflare's code and words, and never holds the permission", async () => {
  const { reach, faults, asked } = world();
  faults.push(() => refuses(403, 9109, `Bearer ${TOKEN} may not do this`));
  const refused = await permitted().ask(reach, "/accounts");
  assert.deepEqual(refused, { ok: false, why: "refused", status: 403, code: 9109, said: "Bearer … may not do this" });
  assert.equal(asked.length, 1);
  assert.ok(!refused.ok);
  assert.deepEqual(refusalOf(refused, "file_stores", true), {
    ...{ ok: false, code: "cloudflare_refused", step: "file_stores", made: true },
    detail: "Bearer … may not do this",
  });

  faults.push(() => refuses(401, 1000, "Unauthorized"));
  const ended = await permitted().ask(reach, "/accounts");
  assert.ok(!ended.ok);
  assert.equal(ended.code, 1000);
  assert.deepEqual(refusalOf(ended, null, false), { ok: false, code: "permission_needed" });
});

test("the permission goes to Cloudflare's own address and follows no other", async () => {
  const { reach, faults, asked } = world();
  faults.push(() => new Response(null, { status: 302, headers: { location: "https://elsewhere.example.com/" } }));
  const said = await permitted().ask(reach, "/accounts");
  assert.equal(said.ok ? null : said.why, "refused");
  assert.deepEqual(
    asked.map(({ url, redirect }) => [url, redirect]),
    [["https://api.cloudflare.com/client/v4/accounts", "manual"]],
  );
});

test("a name is one step of an address, whatever is in it", () => {
  assert.equal(at`/accounts/${"a"}/workers/scripts/${"b/../c?d"}`, "/accounts/a/workers/scripts/b%2F..%2Fc%3Fd");
  for (const step of ["", ".", ".."]) assert.throws(() => at`/accounts/${step}`, TypeError);
});

// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
test("no secret that was sent is told again, whole or in part, and an upload's token is not the permission", async () => {
  const { reach, faults, asked } = world();
  const secret = "Zq3-drawn-for-one-binding_81";
  const put = { method: "PUT", body: { text: secret }, secrets: [secret] } as const;
  const told = async (message: string) => {
    faults.push(() => refuses(400, 10021, message));
    const said = await permitted().ask(reach, "/accounts", put);
    return said.ok ? "nothing refused" : said.said;
  };
  assert.equal(await told(`text ${secret} is too long, ${TOKEN} says`), "text … is too long, … says");
  assert.equal(await told(`text ${secret.slice(3, 14)} is cut off`), null);
  assert.equal(await told(`no token begins with ${TOKEN.slice(0, 12)}`), null);
  assert.equal(await told("the text is too long"), "the text is too long");

  const quoted = 'Zq"81\\dR"7x';
  faults.push(() => refuses(400, 10021, `received ${JSON.stringify({ text: quoted })}`));
  const repeated = await permitted().ask(reach, "/accounts", { ...put, secrets: [quoted] });
  assert.equal(repeated.ok ? null : repeated.said, 'received {"text":"…"}', "as JSON writes it");

  faults.push(() => refuses(401, 10000, "Not the token given"));
  const session = "of-one-upload-alone";
  const refused = await permitted().ask(reach, "/accounts", { ...put, session });
  assert.equal(refused.ok ? null : refused.why, "refused", "which says nothing of the permission");
  assert.equal(asked.at(-1)?.headers.get("authorization"), `Bearer ${session}`);
});

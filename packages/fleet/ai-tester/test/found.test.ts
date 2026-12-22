import assert from "node:assert/strict";
import {
  createDecipheriv,
  createHash,
  createPublicKey,
  diffieHellman,
  generateKeyPairSync,
  type KeyObject,
} from "node:crypto";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import { drawSet, FULL_SET, measure, PASS_MARKS, partResults, readRuns } from "@civicsmith/found-ai-gate";
import type { TestResults } from "../contract.ts";
import { KEY, provider } from "./provider.ts";
import { asked, only, SECRET, SERVICE, small, world } from "./world.ts";

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const { publicKey, privateKey } = generateKeyPairSync("x25519");
const resultsKey = publicKey.export({ format: "jwk" }).x as string;

/** Opens a JWE as RFC 7516 and 7518 have it, by none of the tester's own code. */
function opened(sealed: string, key: KeyObject): string {
  assert.match(sealed, /^[\x21-\x7e]+$/);
  const [stated = "", empty, iv = "", made = "", tag = ""] = sealed.split(".");
  assert.equal(empty, "");
  const header = JSON.parse(Buffer.from(stated, "base64url").toString()) as { [name: string]: any };
  assert.deepEqual([header.alg, header.enc, header.zip], ["ECDH-ES", "A256GCM", "DEF"]);
  const secret = diffieHellman({ privateKey: key, publicKey: createPublicKey({ key: header.epk, format: "jwk" }) });
  const info = Buffer.concat([
    Buffer.from("00000001", "hex"),
    secret,
    Buffer.from("00000007", "hex"),
    Buffer.from("A256GCM"),
    Buffer.from("000000000000000000000100", "hex"),
  ]);
  const cipher = createDecipheriv(
    "aes-256-gcm",
    createHash("sha256").update(info).digest(),
    Buffer.from(iv, "base64url"),
  );
  cipher.setAAD(Buffer.from(stated)).setAuthTag(Buffer.from(tag, "base64url"));
  return inflateRawSync(Buffer.concat([cipher.update(Buffer.from(made, "base64url")), cipher.final()])).toString();
}

// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("a team's test asks a full set of its own, scores it as the gate does, and holds all that is needed to score it again", async () => {
  const ai = provider("openai-responses");
  const { tester, found, allowed, reached, stored } = world(ai, { resultsKey });
  assert.deepEqual(await tester.start(asked(ai.form, only("case_account", "explore"))), { ok: true, value: true });
  const { holds, parts, measure: measured, day, endedEarly, unsealed } = await found();
  assert.deepEqual([day, endedEarly, unsealed], ["2026-12-22", null, null]);
  assert.ok(holds !== null && holds.secret !== null);

  const drawn = drawSet(holds.secret, holds.each, sha256);
  assert.ok(drawn.ok);
  assert.deepEqual([holds.each, holds.set, holds.gate], [FULL_SET, drawn.set.name, drawn.set.version]);
  const runs = readRuns(JSON.parse(JSON.stringify(holds.runs)));
  assert.ok(runs.ok);
  const again = measure(drawn.set, drawn.answers, runs.runs, []);
  assert.ok(again.ok);
  assert.deepEqual(measured, again.measure);
  assert.deepEqual(Object.keys(measured.parts), ["case_account", "explore"]);
  assert.equal(measured.parts.explore?.unfinished, 0);
  assert.deepEqual(parts, partResults(again.measure, PASS_MARKS, day, null));
  assert.equal(parts.ask.verdict, "not_tested");

  // It reaches the AI and the service and nothing else, and what is kept of it says nothing of the key.
  assert.deepEqual(allowed, [["ai.provider.example", "list.civicsmith.example"]]);
  assert.deepEqual([...new Set(reached)], [`${SERVICE}/ai/challenge`, "https://ai.provider.example/v1/responses"]);
  assert.equal(JSON.stringify([...stored.values()]).includes(KEY), false);
});

// canon:jg6v82 — Test an AI that isn't listed
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
test("the sealed results open with the one key, to exactly what is shown, and not once they are changed", async () => {
  const ai = provider("openai-chat");
  const { tester, found } = world(ai, { resultsKey });
  await tester.start(asked(ai.form));
  const { sealed, holds, spent } = await found();
  assert.ok(sealed !== null && holds !== null);
  const inside = opened(sealed, privateKey);
  assert.equal(inside, JSON.stringify(holds));
  const {
    challenge,
    ai: tested,
    team,
    image,
    started,
    spent: spentInside,
    answeredAs,
  } = JSON.parse(inside) as TestResults;
  assert.deepEqual(
    { challenge, tested, team, image, started, answeredAs },
    {
      challenge: "1.challenge",
      tested: {
        name: "The team's own",
        host: "Provider, Inc.",
        at: "ai.provider.example",
        model: "model-1",
        adapter: { name: "openai-chat", version: 1 },
      },
      team: null,
      image: "image-7",
      started: "2026-12-22T10:00:00.000Z",
      answeredAs: ["model-1"],
    },
  );
  assert.deepEqual(spentInside, spent);
  assert.throws(() => opened(sealed, generateKeyPairSync("x25519").privateKey));
  const middle = Math.floor(sealed.length / 2);
  const changed = sealed.slice(0, middle) + (sealed[middle] === "A" ? "B" : "A") + sealed.slice(middle + 1);
  assert.throws(() => opened(changed, privateKey));
});

test("results that cannot be sealed say why, and the team has its result all the same", async () => {
  const down = async (): Promise<Response> => {
    throw new Error("no service");
  };
  const why = async (given: Parameters<typeof world>[1]) => {
    const ai = provider("openai-chat");
    const { tester, found } = world(ai, given);
    await tester.start(asked(ai.form));
    const { sealed, unsealed, holds } = await found();
    assert.equal(sealed, null);
    assert.equal(holds?.runs.length, 20);
    return unsealed;
  };
  assert.equal(await why({}), "no_results_key");
  assert.equal(await why({ resultsKey: "not a key" }), "no_results_key");
  assert.equal(await why({ resultsKey, service: down }), "no_challenge");
  assert.equal(await why({ resultsKey, service: null }), "no_challenge");
});

test("the team is named only where it agreed to be", async () => {
  const ai = provider("openai-chat");
  const { tester, found } = world(ai, { resultsKey });
  await tester.start({ ...asked(ai.form), team: "Watch the Docks" });
  assert.equal((await found()).holds?.team, "Watch the Docks");
});

// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
test("a run of Civicsmith's own uses the set it was given, keeps its secret, and is told of another model's answers", async () => {
  const ai = provider("openai-responses", ({ said }, call) => ({
    text: "{}",
    ...(call === 0 && said.length > 0 ? { model: "model-0" } : {}),
  }));
  const { tester, found, reached } = world(ai, { resultsKey });
  const settings = { reasoning: { effort: "low" }, model: "another", store: true };
  await tester.start({ ...asked(ai.form), key: null, own: small({ answersAs: ["model-1"], settings }) });
  const { holds, unsealed, measure: measured, parts } = await found();
  const drawn = drawSet(SECRET, 1, sha256);
  assert.ok(drawn.ok && holds !== null);
  assert.deepEqual([holds.set, holds.each, holds.secret, unsealed], [drawn.set.name, 1, null, "own_set"]);
  assert.equal(JSON.stringify(holds).includes(SECRET), false);
  assert.equal(
    reached.some((url) => url.startsWith(SERVICE)),
    false,
  );
  assert.equal(measured.parts.case_account?.otherModel, 1);
  assert.equal(parts.case_account.verdict, "not_rated");
  assert.deepEqual(holds.answeredAs, ["model-0", "model-1"]);
  // The settings are added, and never change what the test itself asks for.
  assert.equal(ai.heard.length, 4, "each asking was made once, and its answer put right once");
  for (const { body } of ai.heard)
    assert.deepEqual([body.reasoning, body.model, body.store], [{ effort: "low" }, "model-1", false]);
});

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
test("the first call under a key states how it was entered and what for, and is recorded with the reply", async () => {
  const ai = provider("anthropic-messages", (_, call) => ({ text: call === 0 ? "Understood." : "{}" }));
  const { tester, found } = world(ai);
  await tester.start({ ...asked(ai.form), own: small() });
  const { holds } = await found();
  const [first] = ai.heard;
  assert.deepEqual(holds?.disclosure, { said: first?.said[0], replied: "Understood." });
  assert.deepEqual([first?.told, first?.said.length, first?.tools], ["", 1, []]);
  // It is said once.
  assert.equal(ai.heard.filter(({ said }) => said[0] === first?.said[0]).length, 1);

  const open = provider("anthropic-messages");
  const second = world(open);
  await second.tester.start({ ...asked(open.form), key: null, own: small() });
  assert.equal((await second.found()).holds?.disclosure, null);
  assert.equal(
    open.heard.some(({ headers }) => "x-api-key" in headers),
    false,
  );
});

test("a key that the address answers back is in nothing the test holds", async () => {
  const ai = provider("openai-chat", ({ headers }) => ({
    text: `I was sent ${headers.authorization}`,
    model: `m ${KEY}`,
  }));
  const { tester, found } = world(ai, { resultsKey });
  await tester.start(asked(ai.form));
  const { holds } = await found();
  assert.equal(JSON.stringify(holds).includes(KEY), false);
  assert.equal(holds?.runs[0]?.replies[0]?.text, "I was sent Bearer [key]");
});

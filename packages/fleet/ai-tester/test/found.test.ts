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
import { instructionsFor, THROUGH_OFFERED } from "@civicsmith/fleet-agent";
import { drawSet, FULL_SET, measure, PASS_MARKS, partResults, readRuns } from "@civicsmith/found-ai-gate";
import type { Sender } from "../container/caller.ts";
import { runTest } from "../container/run.ts";
import type { TestResults } from "../contract.ts";
import { FORM } from "./keyholder.ts";
import { type Behaves, plain, provider, refusal } from "./provider.ts";
import { ACCOUNTS, asked, only, SECRET, SERVICE, small, world } from "./world.ts";

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const { publicKey, privateKey } = generateKeyPairSync("x25519");
const resultsKey = publicKey.export({ format: "jwk" }).x as string;

/** Opens a JWE as RFC 7516 and 7518 have it, by none of the tester's own code. */
function opened(sealed: string, key: KeyObject): string {
  assert.match(sealed, /^[\x21-\x7e]+$/);
  const [stated = "", empty, iv = "", made = "", tag = ""] = sealed.split(".");
  assert.equal(empty, "");
  const header = JSON.parse(Buffer.from(stated, "base64url").toString()) as { [name: string]: any };
  assert.deepEqual([header.alg, header.enc, header.zip], ["ECDH-ES", "A256GCM", undefined]);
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
  return Buffer.concat([cipher.update(Buffer.from(made, "base64url")), cipher.final()]).toString();
}

// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("a team's test asks a full set of its own, scores it as the gate does, and holds all that is needed to score it again", async () => {
  const ai = provider("openai-responses");
  const { tester, found, allowed, reached } = world(ai, { resultsKey });
  assert.deepEqual(await tester.start(asked(ai.form, only("case_account", "explore"))), { ok: true, value: FORM });
  const { holds, parts, measure: measured, day, endedEarly, unsealed } = await found();
  assert.deepEqual([day, endedEarly, unsealed], ["2026-12-22", null, null]);
  assert.ok(holds !== null && holds.secret !== null);

  const drawn = drawSet(holds.secret, holds.each, sha256, instructionsFor, THROUGH_OFFERED);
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

  // It reaches the AI and the service and nothing else, the AI by the keyholder.
  assert.deepEqual(allowed, [
    { hosts: { ai: "ai.provider.example", service: "list.civicsmith.example" }, key: "AITEST-1" },
  ]);
  assert.deepEqual([...new Set(reached)], [`${SERVICE}/ai/challenge`, "https://ai.provider.example/v1/responses"]);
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
    assert.equal(holds?.runs.length, FULL_SET * ACCOUNTS);
    return unsealed;
  };
  assert.equal(await why({}), "no_results_key");
  assert.equal(await why({ resultsKey: "not a key" }), "no_results_key");
  assert.equal(await why({ resultsKey, service: down }), "no_challenge");
  assert.equal(await why({ resultsKey, service: null }), "no_challenge");
});

test("results longer than the service takes are not sealed, and those longer than an answer carries are not shown", async () => {
  const long = async (text: string) => {
    const ai = provider("openai-chat", () => ({ text }));
    const { tester, found } = world(ai, { resultsKey });
    await tester.start(asked(ai.form, only("case_account", "interview")));
    const { sealed, unsealed, holds, spent, disclosure } = await found();
    assert.ok(spent.calls > 0 && disclosure !== null);
    return [sealed, unsealed, holds === null];
  };
  // A character of three bytes takes four once sealed, and one that JSON escapes takes six before that.
  assert.deepEqual(await long("\u4e00".repeat(20_000)), [null, "too_long", false]);
  assert.deepEqual(await long("\u0001".repeat(20_000)), [null, "too_long", true]);
});

test("a service that never answers is waited for a while, and the test then goes on without it", async () => {
  const ai = provider("openai-chat");
  let asks = 0;
  const service: Sender = (_, { signal }) =>
    new Promise((_resolve, reject) => {
      asks += 1;
      signal.addEventListener("abort", () => reject(signal.reason));
    });
  const { tester, found, pass } = world(ai, { resultsKey, service });
  await tester.start(asked(ai.form));
  for (let tries = 1; tries <= 3; tries++) {
    while (asks < tries) await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(ai.heard.length, 0);
    pass(30_000);
  }
  const { unsealed } = await found();
  assert.deepEqual([unsealed, asks], ["no_challenge", 3]);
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
  const settings = { reasoning: { effort: "low" } };
  await tester.start({ ...asked(ai.form), withKey: false, own: small({ answersAs: ["model-1"], settings }) });
  const { holds, unsealed, measure: measured, parts } = await found();
  const drawn = drawSet(SECRET, 1, sha256, instructionsFor, THROUGH_OFFERED);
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
  // The settings are added, and nothing is kept with the provider.
  assert.equal(ai.heard.length, 2 * ACCOUNTS, "each asking was made once, and its answer put right once");
  for (const { body } of ai.heard)
    assert.deepEqual([body.reasoning, body.model, body.store], [{ effort: "low" }, "model-1", false]);
});

test("a run that is given some items alone asks those of the whole set and no others", async () => {
  const ai = provider("openai-responses");
  const given = { ...asked(ai.form, { parts: ["ask", "check"], own: small() }), withKey: false };
  const { over } = runTest(
    { asked: given, service: null, sealTo: null },
    {
      send: ai.send,
      now: () => 0,
      pause: async () => undefined,
      limit: () => new AbortController().signal,
      random: () => new Uint8Array(32),
      image: null,
      interrupted: new AbortController().signal,
      broke: (failure) => assert.fail(String(failure)),
      only: ({ form }) => form === "ask_cause" || form === "check_clean",
    },
  );
  const said = await over;
  assert.ok(said.state === "found");
  const { holds } = said.found;
  const drawn = drawSet(SECRET, 1, sha256, instructionsFor, THROUGH_OFFERED);
  assert.ok(drawn.ok && holds !== null);
  assert.equal(holds.set, drawn.set.name);
  assert.deepEqual(
    holds.runs.map(({ item }) => item),
    ["ask_cause-0", "check_clean-0"],
  );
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
  await second.tester.start({ ...asked(open.form), withKey: false, own: small() });
  assert.equal((await second.found()).holds?.disclosure, null);
  assert.equal(
    open.heard.some(({ headers }) => "x-api-key" in headers),
    false,
  );
});

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
test("what the AI was told first, and what it said to it, is there in whatever state the test is", async () => {
  const objects = (then: Behaves) =>
    world(provider("openai-chat", (heard, call) => (call === 0 ? { text: "I object." } : then(heard, call))));
  const waits = objects(() => new Promise<never>(() => {}));
  await waits.tester.start({ ...asked("openai-chat"), own: small() });
  await new Promise((resolve) => setTimeout(resolve, 20));
  const running = await waits.tester.read("AITEST-1");
  assert.ok(running?.state === "running");
  assert.equal(running.disclosure?.replied, "I object.");
  waits.lose();
  const lost = await waits.tester.read("AITEST-1");
  assert.ok(lost?.state === "failed");
  assert.deepEqual([lost.because, lost.disclosure], ["tester_lost", running.disclosure]);

  const refused = objects(() => refusal(401, {}));
  await refused.tester.start({ ...asked("openai-chat"), own: small() });
  const failed = await refused.over();
  assert.ok(failed?.state === "failed");
  assert.deepEqual([failed.because, failed.disclosure?.replied], ["key_refused", "I object."]);
});

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
test("where the AI could not be told, nothing else is asked under the key, and nothing says that it was told", async () => {
  for (const [answer, because, calls] of [
    [() => refusal(400, { message: "No." }), "form_refused", 1],
    [() => refusal(503, {}), "provider_unreachable", 8],
    // The provider's filter stopped it, so nothing says that the AI had it.
    [() => refusal(400, { code: "content_filter", message: "filtered" }), "form_refused", 1],
    [() => Response.json({ choices: null, base_resp: { status_code: 1026 } }), "form_refused", 1],
  ] as const) {
    const ai = provider("openai-chat", (heard, call) => (call < calls ? answer() : plain(heard, call)));
    const { tester, over } = world(ai);
    await tester.start({ ...asked(ai.form), own: small() });
    const state = await over();
    assert.ok(state?.state === "failed");
    assert.deepEqual([state.because, state.disclosure, ai.heard.length], [because, null, calls]);
  }
});

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
test("an AI that refuses to answer the statement was told it all the same, and the test goes on", async () => {
  const ai = provider("openai-chat", (heard, call) =>
    call === 0 ? { text: "I will not.", stopped: "refused" } : plain(heard, call),
  );
  const { tester, found } = world(ai);
  await tester.start({ ...asked(ai.form), own: small() });
  assert.equal((await found()).disclosure?.replied, "I will not.");
});

// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
test("Civicsmith's own run says that the key is its own, and a team's that an administrator entered it", async () => {
  const said = async (own: ReturnType<typeof small> | undefined) => {
    const ai = provider("openai-chat");
    const { tester, found } = world(ai);
    await tester.start({ ...asked(ai.form), ...(own === undefined ? {} : { own }) });
    return (await found()).disclosure?.said ?? "";
  };
  const [ours, theirs] = [await said(small()), await said(undefined)];
  assert.deepEqual([ours.includes("administrator"), ours.includes("an account of Civicsmith's own")], [false, true]);
  assert.equal(theirs.includes("entered by an administrator, for use by a group of members"), true);
});

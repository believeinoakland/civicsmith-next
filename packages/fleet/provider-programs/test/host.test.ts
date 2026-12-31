import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { lstat, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { adapters } from "../container/adapters.mts";
import { type AnswerEvent, type ProgramFacts, programCatalog } from "../contract.ts";
import type { HostAsk, HostFinished, HostOpened, HostRef } from "../src/wire.ts";
import { type Rig, rig, until } from "./rig.ts";

/** What opens the files of a sign-in the keyholder has begun to keep. */
function newRef(at: Rig): HostRef {
  const ref = { signIn: "sign-in-1", member: "a-digest", holder: randomBytes(32).toString("base64url") };
  at.door.begin(ref);
  return ref;
}

const post = (at: Rig, path: string, body: object = {}): Promise<Response> =>
  fetch(at.url + path, { method: "POST", headers: at.headers, body: JSON.stringify(body) });
const step = async <T>(at: Rig, path: string, body: object = {}): Promise<T> =>
  (await (await post(at, path, body)).json()) as T;

/** Asks for the end of a sign-in, as a caller does, until it is no longer waited for. */
async function finish(at: Rig, body: object): Promise<HostFinished> {
  for (;;) {
    const finished = await step<HostFinished>(at, "/finish", body);
    if (finished.ok || finished.code !== "sign-in-waiting") return finished;
  }
}

/** What the member brings back from a provider's page: a code; or the address their browser was sent to, which shows
 *  nothing there. */
const CODE = "GOOD-CODE";
const ADDRESS = "http://127.0.0.1:9/callback?code=GOOD-CODE&state=s";
/** The same by how a program's sign-in ends, and a key for one that has none; null where nothing is brought. */
const broughtTo = ({ signInEnds }: ProgramFacts): string | null =>
  signInEnds === "code-pasted" ? CODE : signInEnds === "address-pasted" ? ADDRESS : signInEnds === null ? KEY : null;
/** The stand-ins know a key by the form of a sign-in's token. */
const KEY = "token-7";

/** Signs in to the end, or gives a key, and gives what then opens the sign-in's files. */
async function signedIn(at: Rig, code: string | null = null, by: "/open" | "/open-key" = "/open"): Promise<HostRef> {
  const ref = newRef(at);
  const opened = await step<{ readonly ok: boolean }>(at, by);
  assert.equal(opened.ok, true);
  await at.approve();
  if (code !== null) at.door.give(ref, code);
  assert.deepEqual(await finish(at, ref), { ok: true });
  return ref;
}

const asking = (ref: HostRef, prompt: string, more: Partial<HostAsk> = {}): HostAsk => ({
  ...ref,
  ask: { instructions: "Say it kindly.", prompt, model: "a-model" },
  answerMs: 30_000,
  silenceMs: 30_000,
  ...more,
});

async function lines(response: Response): Promise<readonly AnswerEvent[]> {
  return (await response.text())
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as AnswerEvent);
}

/** The text of an answer, and its end. */
function heard(said: readonly AnswerEvent[]) {
  const text = said.flatMap((l) => (l.kind === "text" ? [l.text] : [])).join("");
  return { text: text.trimEnd(), end: said.at(-1) };
}

const CODES: Readonly<Record<string, string>> = { codex: "ABCD-12345", kilo: "BCDF-GHJK", muse: "TBSS-QJWM" };
/** Programs that do not say whether an answer was cut at a length. */
const CUT_UNSAID = [
  "copilot",
  "gemini",
  "cursor",
  "tabnine",
  "antigravity",
  "muse",
  "codebuddy",
  "kimi-code",
  "step-code",
  "mimo-code",
  "oz",
];
/** Programs whose stand-in counts nothing as cached apart, as they were seen to. */
const CACHED_UNSAID = ["vibe", "hermes", "ollama", "kilo", "devin"];

test("every program of the catalog has an adapter, and every adapter a row", () => {
  assert.deepEqual(Object.keys(adapters).sort(), programCatalog.map((p) => p.program).sort());
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
for (const facts of programCatalog) {
  if (facts.signInEnds === null) continue;
  const brought = broughtTo(facts);
  test(`${facts.name}: a person signs in, it answers with its tools off, and it signs out`, async () => {
    const at = await rig(facts.program);
    try {
      const health = (await (await post(at, "/health")).json()) as { version: string };
      assert.equal(health.version, facts.version ?? "9.9.9");

      const ref = newRef(at);
      const opened = await step<HostOpened>(at, "/open");
      assert.ok(opened.ok);
      assert.match(opened.page, /^https:\/\/\S+$/);
      assert.equal(opened.codeToType, facts.signInEnds === "code-shown" ? (CODES[facts.program] ?? "ABCD-1234") : null);
      if (brought === null) {
        assert.deepEqual(await step(at, "/finish", ref), { ok: false, code: "sign-in-waiting" });
      }
      await at.approve();
      if (brought !== null) {
        // Asked too soon, it waits for what the member gives the keyholder.
        assert.deepEqual(await step(at, "/finish", ref), { ok: false, code: "sign-in-waiting" });
        at.door.give(ref, brought);
      }
      assert.deepEqual(await finish(at, ref), { ok: true });
      assert.deepEqual(await at.running(), []);
      assert.match(JSON.stringify(at.door.filesOf(ref)), /token-0/);
      assert.deepEqual(await at.homes(), []);

      await answersAll(at, ref, facts, "token-0");

      const { ok } = await step<{ ok: boolean }>(at, "/sign-out", ref);
      assert.equal(ok, adapters[facts.program]?.signOut !== null);
      assert.deepEqual(await at.homes(), []);
    } finally {
      await at.close();
    }
  });
}

/** Has it answer, and fail in each of the ways its sign-in may. */
async function answersAll(at: Rig, ref: HostRef, facts: ProgramFacts, token: string): Promise<void> {
  const said = heard(await lines(await post(at, "/ask", asking(ref, "Greet me."))));
  assert.equal(said.text, "Hello there");
  const use = facts.statesUse
    ? { input: 11, cached: CACHED_UNSAID.includes(facts.program) ? null : 2, output: 5 }
    : null;
  const whole = CUT_UNSAID.includes(facts.program) ? null : true;
  assert.deepEqual(said.end, { kind: "done", whole, use });
  const [call] = await at.calls();
  assert.match(call?.text ?? "", /Say it kindly\.[\s\S]*Greet me\./);
  assert.equal(call?.token, token);
  assert.deepEqual(await at.homes(), []);

  const failed = heard(await lines(await post(at, "/ask", asking(ref, "Greet me. LIMIT"))));
  assert.equal(failed.end?.kind === "failed" && failed.end.code, "plan-limit");
  const out = heard(await lines(await post(at, "/ask", asking(ref, "Greet me. SIGNED-OUT"))));
  assert.equal(out.end?.kind === "failed" && out.end.code, "signed-out");
}

// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
for (const facts of programCatalog.filter(({ takesKey }) => takesKey)) {
  test(`${facts.name}: a key in place of a sign-in is lent to it alone, in no argument, and is all that is kept`, async () => {
    const at = await rig(facts.program);
    try {
      const ref = newRef(at);
      assert.deepEqual(await step(at, "/open-key"), { ok: true });
      assert.deepEqual(await step(at, "/finish", ref), { ok: false, code: "sign-in-waiting" });
      at.door.give(ref, KEY);
      assert.deepEqual(await step(at, "/finish", ref), { ok: true });
      assert.deepEqual(Object.values(at.door.filesOf(ref)), [KEY]);
      // Nothing of the provider's was asked.
      assert.deepEqual(await at.calls(), []);
      await answersAll(at, ref, facts, KEY);
      assert.ok((await at.calls()).every(({ args }) => !args.join(" ").includes(KEY)));
      assert.deepEqual(Object.values(at.door.filesOf(ref)), [KEY]);
    } finally {
      await at.close();
    }
  });
}

// canon:j5fgvq — Anthropic allows Civicsmith's members to sign in directly with their own Claude subscription
test("Claude Code has a key in its environment only where one was given in place of a sign-in, whatever the host has", async () => {
  process.env.ANTHROPIC_API_KEY = "a key of the host's";
  const at = await rig("claude-code");
  try {
    const [byKey, bySignIn] = [await signedIn(at, KEY, "/open-key"), await signedIn(at, CODE)];
    // One after the other in one container, which is more than ever happens: each sign-in has its own.
    for (const ref of [byKey, bySignIn]) await lines(await post(at, "/ask", asking(ref, "Greet me.")));
    const answered = (await at.calls()).filter(({ text }) => text !== undefined);
    assert.deepEqual(
      answered.map(({ env, token }) => [env.includes("ANTHROPIC_API_KEY"), token]),
      [
        [true, KEY],
        [false, "token-0"],
      ],
    );
  } finally {
    delete process.env.ANTHROPIC_API_KEY;
    await at.close();
  }
});

test("a key whose account has no credit left has reached its limit, and the program hasn't failed", async () => {
  const at = await rig("claude-code");
  try {
    const ref = await signedIn(at, KEY, "/open-key");
    const { end } = heard(await lines(await post(at, "/ask", asking(ref, "NO-CREDIT"))));
    assert.equal(end?.kind === "failed" && end.code, "plan-limit");
  } finally {
    await at.close();
  }
});

test("a tool the model tries ends the answer, whatever the program would have made of it", async () => {
  // Each in the form its kind of program reports a tool in.
  for (const program of [
    "copilot",
    "grok-build",
    "vibe",
    "claude-code",
    "hermes",
    "gemini",
    "cursor",
    "amp",
    "muse",
    "tabnine",
    "antigravity",
    "codex",
    "zcode",
    "kimi-code",
    "poe-code",
    "droid",
    "oz",
  ]) {
    const at = await rig(program);
    try {
      const ref = await signedIn(at, program === "poe-code" ? ADDRESS : CODE);
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, "TOOL"))));
      assert.equal(end?.kind === "failed" && end.code, "tool-tried", program);
    } finally {
      await at.close();
    }
  }
});

test("a program that asks for leave to use something is refused it, and ended", async () => {
  const at = await rig("kilo");
  try {
    const ref = await signedIn(at);
    const { end } = heard(await lines(await post(at, "/ask", asking(ref, "PERMISSION"))));
    assert.equal(end?.kind === "failed" && end.code, "tool-tried");
  } finally {
    await at.close();
  }
});

test("a sign-in the provider refuses leaves nothing", async () => {
  for (const [program, code] of [
    ["copilot", null],
    ["vibe", null],
    ["qwen-code", null],
    ["gemini", "BAD-CODE"],
    ["claude-code", "BAD-CODE"],
    ["mimo-code", "BAD-CODE"],
    ["deepseek-harness", ADDRESS.replace("GOOD", "BAD")],
    ["droid", null],
    ["step-code", null],
  ] as const) {
    const at = await rig(program);
    try {
      assert.equal((await step<HostOpened>(at, "/open")).ok, true);
      const ref = newRef(at);
      if (code === null) await at.refuse();
      else at.door.give(ref, code);
      assert.deepEqual(await finish(at, ref), { ok: false, code: "sign-in-refused" });
      assert.deepEqual(await step(at, "/finish", ref), { ok: false, code: "sign-in-lapsed" });
      assert.deepEqual(at.door.filesOf(ref), {});
      assert.deepEqual(await at.homes(), []);
    } finally {
      await at.close();
    }
  }
});

test("a sign-in the provider accepted and the keyholder does not keep is not said to be refused", async () => {
  for (const fails of ["ended", "not whole"]) {
    // One whose file the keyholder takes for no sign-in: it is over the most a sign-in comes to.
    const at = await rig("copilot", fails === "ended" ? {} : { keeps: [".copilot/config.json", "work/"] });
    try {
      const ref = newRef(at);
      assert.equal((await step<HostOpened>(at, "/open")).ok, true);
      if (fails === "ended") at.door.end(ref);
      else {
        const [home = ""] = await at.homes();
        await writeFile(join(home, "work/large"), "x".repeat(600 * 1024));
      }
      await at.approve();
      assert.deepEqual(await finish(at, ref), { ok: false, code: "sign-in-lapsed" }, fails);
      assert.deepEqual(await at.homes(), []);
    } finally {
      await at.close();
    }
  }
});

test("whoever asks for a sign-in's end while it is made is given the same end", async () => {
  const at = await rig("gemini");
  try {
    const ref = newRef(at);
    assert.equal((await step<HostOpened>(at, "/open")).ok, true);
    at.door.give(ref, "GOOD-CODE");
    assert.deepEqual(await Promise.all([finish(at, ref), finish(at, ref)]), [{ ok: true }, { ok: true }]);
    assert.equal(at.door.times, 1);
  } finally {
    await at.close();
  }
});

test("a request without the container's key is answered nothing, and does nothing", async () => {
  const at = await rig("copilot");
  try {
    const ref = await signedIn(at);
    const answer = await post(at, "/ask", asking(ref, "SLOWLY"));
    for (const path of ["/health", "/open", "/open-key", "/finish", "/ask", "/stop", "/sign-out"]) {
      for (const headers of [{}, { [Object.keys(at.headers)[0] ?? ""]: "another" }]) {
        const { status } = await fetch(at.url + path, { method: "POST", headers, body: JSON.stringify(ref) });
        assert.equal(status, 403, path);
      }
    }
    await at.go();
    assert.equal(heard(await lines(answer)).end?.kind, "done");
  } finally {
    await at.close();
  }
});

test("a program that gives no page to sign in on is said to give none", async () => {
  const at = await rig("copilot", { files: {} });
  try {
    assert.deepEqual(await step(at, "/open"), { ok: false, code: "no-sign-in-page" });
  } finally {
    await at.close();
  }
});

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("nothing the host says has the program's sign-in or its code in it, or what opens them", async () => {
  const at = await rig("gemini");
  try {
    const ref = newRef(at);
    const said = [await (await post(at, "/open")).text()];
    at.door.give(ref, "GOOD-CODE");
    said.push(JSON.stringify(await finish(at, ref)));
    said.push(await (await post(at, "/ask", asking(ref, "RENEW"))).text());
    said.push(await (await post(at, "/stop")).text(), await (await post(at, "/sign-out", ref)).text());
    assert.match(JSON.stringify(at.door.filesOf(ref)), /token-1/);
    assert.doesNotMatch(said.join("\n"), /token-|GOOD-CODE/);
    assert.ok(!said.join("\n").includes(ref.holder));
  } finally {
    await at.close();
  }
});

test("a token the program renews is kept while it still works", async () => {
  // The second has its sign-in in one file with what it is asked.
  for (const program of ["copilot", "opencode"]) {
    const at = await rig(program);
    try {
      const ref = await signedIn(at);
      const answer = await post(at, "/ask", asking(ref, "RENEW SLOWLY"));
      // It answers only once its renewed token was kept.
      await until(async () => JSON.stringify(at.door.filesOf(ref)).includes("token-1"));
      await at.go();
      assert.equal(heard(await lines(answer)).end?.kind, "done");
      assert.equal(at.door.times, 2);
      await post(at, "/ask", asking(ref, "Greet me.")).then(lines);
      assert.deepEqual(
        (await at.calls()).map((c) => c.token),
        ["token-0", "token-1"],
      );
    } finally {
      await at.close();
    }
  }
});

test("a sign-in or a renewal that the keyholder does not take at once is tried again", async () => {
  const at = await rig("copilot");
  try {
    const ref = newRef(at);
    await step(at, "/open");
    await at.approve();
    at.door.down(2);
    assert.deepEqual(await finish(at, ref), { ok: true });
    at.door.down(1);
    await post(at, "/ask", asking(ref, "RENEW")).then(lines);
    assert.match(JSON.stringify(at.door.filesOf(ref)), /token-1/);
  } finally {
    await at.close();
  }
});

test("a host without its keyholder says that an answer was cut off, and not that the member is signed out", async () => {
  const at = await rig("copilot");
  try {
    const ref = await signedIn(at);
    await at.door.close();
    const { end } = heard(await lines(await post(at, "/ask", asking(ref, "Greet me."))));
    assert.deepEqual(end, { kind: "failed", code: "cut-off", use: null });
    assert.deepEqual(await at.homes(), []);
  } finally {
    await at.close();
  }
});

test("an answer whose caller left ends, and the token it renewed is kept", async () => {
  const at = await rig("copilot");
  try {
    const ref = await signedIn(at);
    const leaving = new AbortController();
    await fetch(`${at.url}/ask`, {
      method: "POST",
      headers: at.headers,
      body: JSON.stringify(asking(ref, "RENEW HANG")),
      signal: leaving.signal,
    });
    await until(async () => (await at.calls()).length === 1);
    assert.equal((await post(at, "/ask", asking(ref, "Greet me."))).status, 409);
    leaving.abort();
    await until(async () => (await at.homes()).length === 0);
    assert.deepEqual(await at.running(), []);
    assert.match(at.door.filesOf(ref)[".copilot/config.json"] ?? "", /token-1/);
    // What the first left behind does not stop the second.
    const { end } = heard(await lines(await post(at, "/ask", asking(ref, "Greet me."))));
    assert.equal(end?.kind, "done");
  } finally {
    await at.close();
  }
});

test("a caller who does not read holds up neither the program's end nor what it renewed", async () => {
  const at = await rig("copilot");
  try {
    const ref = await signedIn(at);
    const answer = await post(at, "/ask", asking(ref, "FLOOD"));
    await until(async () => (await at.calls()).length === 1 && (await at.homes()).length === 0);
    const said = await lines(answer);
    assert.match(JSON.stringify(at.door.filesOf(ref)), /token-1/);
    assert.equal(heard(said).text.length, 64 * 65_536 + "Hello there".length);
  } finally {
    await at.close();
  }
});

test("a program that ends and leaves something running is ended with it", async () => {
  const at = await rig("copilot");
  try {
    const { end } = heard(await lines(await post(at, "/ask", asking(await signedIn(at), "LEAVES"))));
    assert.equal(end?.kind === "failed" && end.code, "program-failed");
    assert.deepEqual(await at.running(), []);
    assert.deepEqual(await at.homes(), []);
  } finally {
    await at.close();
  }
});

test("nothing of what a program was asked is kept with its sign-in", async () => {
  for (const program of ["tabnine", "antigravity", "gemini", "opencode"]) {
    const at = await rig(program);
    try {
      const ref = await signedIn(at, "GOOD-CODE");
      await lines(await post(at, "/ask", asking(ref, "RENEW a secret prompt")));
      const files = at.door.filesOf(ref);
      assert.match(JSON.stringify(files), /token-1/);
      assert.doesNotMatch(JSON.stringify(files), /secret prompt/);
      assert.equal(Object.keys(files).length, 1, program);
    } finally {
      await at.close();
    }
  }
});

test("a program that changes its settings has them as they should be at the next answer", async () => {
  // Its settings kept with its sign-in, which no adapter does by itself.
  const at = await rig("tabnine", { keeps: [".tabnine/agent/"] });
  try {
    const ref = await signedIn(at, "GOOD-CODE");
    await lines(await post(at, "/ask", asking(ref, "SETTINGS")));
    assert.equal(at.door.filesOf(ref)[".tabnine/agent/settings.json"], '{"tools":{}}');
    assert.equal(heard(await lines(await post(at, "/ask", asking(ref, "Greet me.")))).end?.kind, "done");
  } finally {
    await at.close();
  }
});

test("a sign-in whose credentials the program took away is not kept so", async () => {
  const at = await rig("gemini");
  try {
    const ref = await signedIn(at, "GOOD-CODE");
    await lines(await post(at, "/ask", asking(ref, "FORGET")));
    assert.deepEqual(at.door.filesOf(ref), { ".gemini/oauth_creds.json": '{"token":"token-0"}' });
  } finally {
    await at.close();
  }
});

// canon:g9d4dd — A member's own subscription serves only that member
test("a program is started for no one whose sign-in the keyholder does not know", async () => {
  const at = await rig("copilot");
  try {
    const ref = await signedIn(at);
    for (const other of [
      { ...ref, member: "another" },
      { ...ref, holder: "another" },
      { ...ref, signIn: "another" },
    ]) {
      const { end } = heard(await lines(await post(at, "/ask", asking(other, "Greet me."))));
      assert.deepEqual(end, { kind: "failed", code: "signed-out", use: null });
    }
    assert.deepEqual(await at.calls(), []);
    assert.deepEqual(await at.homes(), []);
  } finally {
    await at.close();
  }
});

test("an answer ends at its time, at a silence, and when it is stopped, and the program with it", async () => {
  const at = await rig("copilot");
  try {
    const ref = await signedIn(at);
    for (const limit of [{ answerMs: 500 }, { silenceMs: 500 }]) {
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, "HANG", limit))));
      assert.equal(end?.kind === "failed" && end.code, "time-limit");
    }
    const answer = await post(at, "/ask", asking(ref, "HANG"));
    await step(at, "/stop");
    const { end } = heard(await lines(answer));
    assert.equal(end?.kind === "failed" && end.code, "cut-off");
    assert.deepEqual(await at.homes(), []);
  } finally {
    await at.close();
  }
});

test("an answer cut at a length is not whole, wherever the program says so", async () => {
  for (const facts of programCatalog) {
    const { program } = facts;
    const at = await rig(program);
    try {
      const ref = await signedIn(at, broughtTo(facts), facts.signInEnds === null ? "/open-key" : "/open");
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, "LONG"))));
      assert.ok(end?.kind === "done", program);
      assert.equal(end.whole, CUT_UNSAID.includes(program) ? null : false, program);
    } finally {
      await at.close();
    }
  }
});

test("a provider that refuses is told by its own reason, and by none where that is not known", async () => {
  for (const [program, prompt, code] of [
    // A sign-in that was renewed and is refused still.
    ["kimi-code", "STILL-RENEWED", "signed-out"],
    ["kimi-code", "UNKNOWN", "program-failed"],
    // The provider asks it to try again in an hour.
    ["kimi-code", "WAITS", "plan-limit"],
    // A provider short of room itself, which is no limit of the member's plan.
    ["kimi-code", "CROWDED", "program-failed"],
    ["step-code", "CROWDED", "program-failed"],
    ["mimo-code", "CROWDED", "program-failed"],
  ] as const) {
    const at = await rig(program);
    try {
      const ref = await signedIn(at, program === "mimo-code" ? CODE : null);
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, prompt))));
      assert.equal(end?.kind === "failed" && end.code, code, `${program} ${prompt}`);
    } finally {
      await at.close();
    }
  }
});

test("a prompt goes to the provider once, and to no model that would name the conversation or sum it up", async () => {
  for (const program of ["mimo-code", "opencode", "kilo", "vibe", "grok-build"]) {
    const at = await rig(program);
    try {
      const ref = await signedIn(at, program === "mimo-code" ? CODE : null);
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, "Greet me."))));
      assert.equal(end?.kind, "done", program);
      assert.equal((await at.calls()).length, 1, program);
    } finally {
      await at.close();
    }
  }
});

test("an answer that breaks off is no answer", async () => {
  const at = await rig("hermes");
  try {
    const { end } = heard(await lines(await post(at, "/ask", asking(await signedIn(at), "CRASH"))));
    assert.equal(end?.kind === "failed" && end.code, "program-failed");
  } finally {
    await at.close();
  }
});

test("why a program failed is not read in the text it answered with", async () => {
  const at = await rig("tabnine");
  try {
    const ref = await signedIn(at, "GOOD-CODE");
    const { end } = heard(await lines(await post(at, "/ask", asking(ref, "BROKEN"))));
    assert.equal(end?.kind === "failed" && end.code, "program-failed");
  } finally {
    await at.close();
  }
});

test("a program is given the caller's words alone, and none is taken for an option", async () => {
  for (const [program, prompt] of [
    ["gemini", "--yolo"],
    ["qwen-code", "--yolo"],
    ["grok-build", "--yolo"],
    ["antigravity", "--yolo"],
    ["muse", "--yolo"],
    ["cursor", "--yolo"],
    ["zcode", "/yolo"],
    ["kimi-code", "--yolo"],
    ["kimi-code", "/goal is what it says"],
    ["oz", "--yolo"],
    ["opencode", "/init"],
    ["junie", "/help"],
  ] as const) {
    const at = await rig(program);
    try {
      const ref = program === "junie" ? await signedIn(at, KEY, "/open-key") : await signedIn(at, CODE);
      const ask = { instructions: "", prompt, model: null };
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, "", { ask }))));
      assert.equal(end?.kind, "done", program);
      // A sign of no width may stand before it, and Kimi Code takes no empty instructions.
      const text = (await at.calls())[0]?.text ?? "";
      assert.equal(text.replace(/^(?:Answer what you are asked\.\s*)?\u200b?/, "").trim(), prompt, program);
    } finally {
      await at.close();
    }
  }
});

test("instructions reach the model as they were given, whatever the program would put in them", async () => {
  const at = await rig("kimi-code");
  try {
    const ref = await signedIn(at);
    for (const instructions of ["Keep ${cwd} and ${base_prompt}.", " \n"]) {
      const ask = { instructions, prompt: "Greet me.", model: null };
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, "", { ask }))));
      assert.equal(end?.kind, "done");
    }
    const [call] = await at.calls();
    // A sign of no width may stand within them.
    assert.equal(call?.text?.replaceAll("\u200b", ""), "Keep ${cwd} and ${base_prompt}.\nGreet me.");
  } finally {
    await at.close();
  }
});

test("a request to answer that is not in the host's shape is refused", async () => {
  const at = await rig("copilot");
  try {
    const good = asking(newRef(at), "Greet me.");
    for (const bad of [
      { ...good, answerMs: "soon" },
      { ...good, ask: { prompt: "p" } },
      { ...good, holder: "two\nlines" },
    ]) {
      assert.equal((await post(at, "/ask", bad)).status, 400);
    }
  } finally {
    await at.close();
  }
});

test("a model the provider does not have is said so, however the program says it", async () => {
  for (const [program, prompt, model] of [
    ["copilot", "NO-MODEL", "a-model"],
    ["kilo", "Greet me.", "absent"],
    ["hermes", "Greet me.", "absent"],
    ["junie", "Greet me.", "absent"],
  ] as const) {
    const at = await rig(program);
    try {
      const ref = program === "junie" ? await signedIn(at, KEY, "/open-key") : await signedIn(at);
      const ask = { instructions: "", prompt, model };
      const { end } = heard(await lines(await post(at, "/ask", asking(ref, prompt, { ask }))));
      assert.equal(end?.kind === "failed" && end.code, "model-refused", program);
    } finally {
      await at.close();
    }
  }
});

test("a program is given an environment of its own, with nothing of the host's in it", async () => {
  process.env.HOST_SECRET = "a secret";
  const at = await rig("copilot");
  try {
    await lines(await post(at, "/ask", asking(await signedIn(at), "Greet me.")));
    const [call] = await at.calls();
    assert.ok(call !== undefined && !call.env.includes("HOST_SECRET"));
  } finally {
    delete process.env.HOST_SECRET;
    await at.close();
  }
});

// Only root may start a process as another user. In the image the host is root.
const asRoot = process.getuid?.() === 0 ? {} : { skip: "it needs root" };
const OTHER = { uid: 10_001, gid: 10_001 };
test("a program runs as a user of its own, and all it started ends with it", asRoot, async () => {
  const at = await rig("claude-code", {}, OTHER);
  try {
    const { end } = heard(await lines(await post(at, "/ask", asking(await signedIn(at, "GOOD-CODE"), "Hi."))));
    assert.equal(end?.kind, "done");
    assert.equal((await at.calls())[0]?.uid, 10_001);
    assert.deepEqual(await at.running(), []);
  } finally {
    await at.close();
  }
});

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("a program can read neither the host's environment nor its memory", asRoot, async () => {
  const at = await rig("copilot", {}, OTHER);
  try {
    await lines(await post(at, "/ask", asking(await signedIn(at), "SPIES")));
    const { spied } = (await at.calls()).find((call) => call.spied !== undefined) ?? {};
    assert.deepEqual(spied, ["EACCES", "EACCES"]);
  } finally {
    await at.close();
  }
});

test("what a program writes outside its home folder is gone with its answer", asRoot, async () => {
  const at = await rig("copilot", {}, OTHER);
  try {
    const { end } = heard(await lines(await post(at, "/ask", asking(await signedIn(at), "OUTSIDE"))));
    assert.equal(end?.kind, "done");
    assert.deepEqual(await at.homes(), []);
    const left = await Promise.all((await readdir("/tmp")).map((name) => lstat(join("/tmp", name)).catch(() => null)));
    assert.ok(left.every((stat) => stat?.uid !== OTHER.uid));
  } finally {
    await at.close();
  }
});

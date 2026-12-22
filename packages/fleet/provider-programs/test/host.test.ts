import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { adapters } from "../container/adapters.mts";
import { open } from "../container/seal.mts";
import { programCatalog } from "../contract.ts";
import type { HostAsk, HostFinished, HostLine, HostOpened, HostStopped, Sealing } from "../src/wire.ts";
import { type Rig, rig, until } from "./rig.ts";

const newKey = (): Sealing => ({ key: randomBytes(32).toString("base64"), bound: "a sign-in" });

const post = (at: Rig, path: string, body: object = {}): Promise<Response> =>
  fetch(at.url + path, { method: "POST", body: JSON.stringify(body) });
const step = async <T>(at: Rig, path: string, body: object = {}): Promise<T> =>
  (await (await post(at, path, body)).json()) as T;

/** Asks for the end of a sign-in, as a caller does, until it is no longer waited for. */
async function finish(at: Rig, body: object): Promise<HostFinished> {
  for (;;) {
    const finished = await step<HostFinished>(at, "/finish", body);
    if (finished.ok || finished.code !== "sign-in-waiting") return finished;
  }
}

/** Signs in to the end, and gives the sealed state. */
async function signedIn(at: Rig, key: Sealing, code: string | null = null): Promise<string> {
  const opened = await step<HostOpened>(at, "/open");
  assert.equal(opened.ok, true);
  await at.approve();
  const finished = await finish(at, { code, ...key });
  assert.ok(finished.ok, JSON.stringify(finished));
  return finished.sealed;
}

const asking = (key: Sealing, sealed: string, prompt: string, more: Partial<HostAsk> = {}): HostAsk => ({
  ...key,
  sealed,
  ask: { instructions: "Say it kindly.", prompt, model: "a-model" },
  answerMs: 30_000,
  silenceMs: 30_000,
  ...more,
});

async function lines(response: Response): Promise<readonly HostLine[]> {
  return (await response.text())
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as HostLine);
}

/** The text of an answer, and its end. */
function heard(said: readonly HostLine[]) {
  const text = said.flatMap((l) => (l.kind === "text" ? [l.text] : [])).join("");
  return { text: text.trimEnd(), end: said.at(-1) };
}

const CODES: Readonly<Record<string, string>> = { kilo: "BCDF-GHJK", muse: "TBSS-QJWM" };
/** Programs that do not say whether an answer was cut at a length. */
const CUT_UNSAID = ["copilot", "gemini", "cursor", "tabnine", "antigravity", "muse", "codebuddy"];
/** Programs whose stand-in counts nothing as cached apart, as they were seen to. */
const CACHED_UNSAID = ["vibe", "hermes", "ollama", "kilo", "devin", "trae"];

test("every program of the catalog has an adapter, and every adapter a row", () => {
  assert.deepEqual(Object.keys(adapters).sort(), programCatalog.map((p) => p.program).sort());
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
for (const facts of programCatalog) {
  test(`${facts.name}: a person signs in, it answers with its tools off, and it signs out`, async () => {
    const at = await rig(facts.program);
    try {
      const health = (await (await fetch(`${at.url}/health`)).json()) as { version: string };
      assert.equal(health.version, facts.version ?? "9.9.9");

      const key = newKey();
      const opened = await step<HostOpened>(at, "/open");
      assert.ok(opened.ok);
      assert.match(opened.page, /^https:\/\/\S+$/);
      assert.equal(opened.codeToType, facts.signInEnds === "code-shown" ? (CODES[facts.program] ?? "ABCD-1234") : null);
      if (facts.signInEnds !== "code-pasted") {
        assert.deepEqual(await step(at, "/finish", { code: null, ...key }), { ok: false, code: "sign-in-waiting" });
      }
      await at.approve();
      const finished = await finish(at, { code: "GOOD-CODE", ...key });
      assert.ok(finished.ok, JSON.stringify(finished));
      assert.deepEqual(await at.running(), []);
      assert.ok(!Buffer.from(finished.sealed.slice(3), "base64").includes("token-0"));
      assert.deepEqual(await at.homes(), []);

      const said = heard(await lines(await post(at, "/ask", asking(key, finished.sealed, "Greet me."))));
      assert.equal(said.text, "Hello there");
      const use = facts.statesUse
        ? { input: 11, cached: CACHED_UNSAID.includes(facts.program) ? null : 2, output: 5 }
        : null;
      const whole = CUT_UNSAID.includes(facts.program) ? null : true;
      assert.deepEqual(said.end, { kind: "done", whole, use });
      const [call] = await at.calls();
      assert.match(call?.text ?? "", /Say it kindly\.[\s\S]*Greet me\./);
      assert.match(call?.token ?? "", /token-0/);
      assert.deepEqual(await at.homes(), []);

      const failed = heard(await lines(await post(at, "/ask", asking(key, finished.sealed, "Greet me. LIMIT"))));
      assert.equal(failed.end?.kind === "failed" && failed.end.code, "plan-limit");
      const out = heard(await lines(await post(at, "/ask", asking(key, finished.sealed, "Greet me. SIGNED-OUT"))));
      assert.equal(out.end?.kind === "failed" && out.end.code, "signed-out");

      const { ok } = await step<{ ok: boolean }>(at, "/sign-out", { ...key, sealed: finished.sealed });
      assert.equal(ok, adapters[facts.program]?.signOut !== null);
      assert.deepEqual(await at.homes(), []);
    } finally {
      await at.close();
    }
  });
}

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
  ]) {
    const at = await rig(program);
    try {
      const key = newKey();
      const sealed = await signedIn(at, key, "GOOD-CODE");
      const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed, "TOOL"))));
      assert.equal(end?.kind === "failed" && end.code, "tool-tried", program);
    } finally {
      await at.close();
    }
  }
});

test("a program that asks for leave to use something is refused it, and ended", async () => {
  const at = await rig("kilo");
  try {
    const key = newKey();
    const sealed = await signedIn(at, key);
    const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed, "PERMISSION"))));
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
  ] as const) {
    const at = await rig(program);
    try {
      assert.equal((await step<HostOpened>(at, "/open")).ok, true);
      if (code === null) await at.refuse();
      assert.deepEqual(await finish(at, { code, ...newKey() }), { ok: false, code: "sign-in-refused" });
      assert.deepEqual(await step(at, "/finish", { code, ...newKey() }), { ok: false, code: "sign-in-lapsed" });
      assert.deepEqual(await at.homes(), []);
    } finally {
      await at.close();
    }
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

/** The files in a sealed state, by their place, each as text. */
const filesIn = (sealed: string, key: Sealing): Readonly<Record<string, string>> =>
  Object.fromEntries((open(sealed, key) ?? []).map(([path, bytes]) => [path, Buffer.from(bytes, "base64").toString()]));

test("a token the program renews is sealed while it still works", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const first = await signedIn(at, key);
    const answer = await post(at, "/ask", asking(key, first, "RENEW SLOWLY"));
    assert.ok(answer.body);
    const decoder = new TextDecoder();
    let said = "";
    for await (const chunk of answer.body) {
      said += decoder.decode(chunk, { stream: true });
      // It answers only once its renewed token was sealed.
      if (said.includes('"kind":"sealed"')) await at.go();
    }
    const [sealed, ...more] = said
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l) as HostLine);
    assert.ok(sealed?.kind === "sealed" && more.every((l) => l.kind !== "sealed"));
    await post(at, "/ask", asking(key, sealed.sealed, "Greet me.")).then(lines);
    assert.deepEqual(
      (await at.calls()).map((c) => c.token),
      ["token-0", "token-1"],
    );
  } finally {
    await at.close();
  }
});

test("an answer whose caller left ends, and gives the token it renewed to whoever asks next", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const first = await signedIn(at, key);
    const leaving = new AbortController();
    await fetch(`${at.url}/ask`, {
      method: "POST",
      body: JSON.stringify(asking(key, first, "RENEW HANG")),
      signal: leaving.signal,
    });
    await until(async () => (await at.calls()).length === 1);
    assert.equal((await post(at, "/ask", asking(key, first, "Greet me."))).status, 409);
    leaving.abort();
    await until(async () => (await at.homes()).length === 0);
    assert.deepEqual(await at.running(), []);
    const { sealed } = await step<HostStopped>(at, "/stop");
    assert.match(filesIn(sealed ?? "", key)[".copilot/config.json"] ?? "", /token-1/);
    // What the first left behind does not stop the second.
    const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed ?? "", "Greet me."))));
    assert.equal(end?.kind, "done");
  } finally {
    await at.close();
  }
});

test("a caller who does not read holds up neither the program's end nor what it renewed", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const answer = await post(at, "/ask", asking(key, await signedIn(at, key), "FLOOD"));
    await until(async () => (await at.calls()).length === 1 && (await at.homes()).length === 0);
    const said = await lines(answer);
    assert.ok(said.some((l) => l.kind === "sealed"));
    assert.equal(heard(said).text.length, 64 * 65_536 + "Hello there".length);
  } finally {
    await at.close();
  }
});

test("a program that ends and leaves something running is ended with it", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const { end } = heard(await lines(await post(at, "/ask", asking(key, await signedIn(at, key), "LEAVES"))));
    assert.equal(end?.kind === "failed" && end.code, "program-failed");
    assert.deepEqual(await at.running(), []);
    assert.deepEqual(await at.homes(), []);
  } finally {
    await at.close();
  }
});

test("nothing of what a program was asked is kept with its sign-in", async () => {
  for (const program of ["tabnine", "antigravity", "trae", "gemini"]) {
    const at = await rig(program);
    try {
      const key = newKey();
      const sealed = await signedIn(at, key, "GOOD-CODE");
      const said = await lines(await post(at, "/ask", asking(key, sealed, "RENEW a secret prompt")));
      const renewed = said.flatMap((l) => (l.kind === "sealed" ? [l.sealed] : [])).at(-1);
      assert.ok(renewed !== undefined, program);
      const files = filesIn(renewed, key);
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
    const key = newKey();
    const first = await signedIn(at, key, "GOOD-CODE");
    const said = await lines(await post(at, "/ask", asking(key, first, "SETTINGS")));
    const sealed = said.flatMap((l) => (l.kind === "sealed" ? [l.sealed] : [])).at(-1) ?? "";
    assert.equal(filesIn(sealed, key)[".tabnine/agent/settings.json"], '{"tools":{}}');
    assert.equal(heard(await lines(await post(at, "/ask", asking(key, sealed, "Greet me.")))).end?.kind, "done");
  } finally {
    await at.close();
  }
});

test("a sign-in whose credentials the program took away is not sealed so", async () => {
  const at = await rig("gemini");
  try {
    const key = newKey();
    const said = await lines(await post(at, "/ask", asking(key, await signedIn(at, key, "GOOD-CODE"), "FORGET")));
    assert.ok(said.every((l) => l.kind !== "sealed"));
  } finally {
    await at.close();
  }
});

test("state sealed for one sign-in opens for no other, by its key or by what it is bound to", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const sealed = await signedIn(at, key);
    for (const other of [newKey(), { ...key, bound: "another sign-in" }]) {
      const { end } = heard(await lines(await post(at, "/ask", asking(other, sealed, "Greet me."))));
      assert.deepEqual(end, { kind: "failed", code: "signed-out", use: null });
    }
    assert.deepEqual(await at.calls(), []);
  } finally {
    await at.close();
  }
});

test("an answer ends at its time, at a silence, and when it is stopped, and the program with it", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const sealed = await signedIn(at, key);
    for (const limit of [{ answerMs: 500 }, { silenceMs: 500 }]) {
      const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed, "HANG", limit))));
      assert.equal(end?.kind === "failed" && end.code, "time-limit");
    }
    const answer = await post(at, "/ask", asking(key, sealed, "HANG"));
    await step(at, "/stop");
    const { end } = heard(await lines(answer));
    assert.equal(end?.kind === "failed" && end.code, "cut-off");
    assert.deepEqual(await at.homes(), []);
  } finally {
    await at.close();
  }
});

test("an answer cut at a length is not whole, wherever the program says so", async () => {
  for (const { program } of programCatalog) {
    const at = await rig(program);
    try {
      const key = newKey();
      const { end } = heard(
        await lines(await post(at, "/ask", asking(key, await signedIn(at, key, "GOOD-CODE"), "LONG"))),
      );
      assert.ok(end?.kind === "done", program);
      assert.equal(end.whole, CUT_UNSAID.includes(program) ? null : false, program);
    } finally {
      await at.close();
    }
  }
});

test("an answer that breaks off is no answer", async () => {
  const at = await rig("hermes");
  try {
    const key = newKey();
    const { end } = heard(await lines(await post(at, "/ask", asking(key, await signedIn(at, key), "CRASH"))));
    assert.equal(end?.kind === "failed" && end.code, "program-failed");
  } finally {
    await at.close();
  }
});

test("why a program failed is not read in the text it answered with", async () => {
  const at = await rig("tabnine");
  try {
    const key = newKey();
    const sealed = await signedIn(at, key, "GOOD-CODE");
    const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed, "BROKEN"))));
    assert.equal(end?.kind === "failed" && end.code, "program-failed");
  } finally {
    await at.close();
  }
});

test("a program is given the caller's words alone, and none is taken for an option", async () => {
  for (const program of ["gemini", "qwen-code", "grok-build", "antigravity", "muse"]) {
    const at = await rig(program);
    try {
      const key = newKey();
      const sealed = await signedIn(at, key, "GOOD-CODE");
      const ask = { instructions: "", prompt: "--yolo", model: null };
      const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed, "", { ask }))));
      assert.equal(end?.kind, "done", program);
      assert.equal((await at.calls())[0]?.text?.trim(), "--yolo", program);
    } finally {
      await at.close();
    }
  }
});

test("a request to answer that is not in the host's shape is refused", async () => {
  const at = await rig("copilot");
  try {
    const good = asking(newKey(), "v1.", "Greet me.");
    for (const bad of [
      { ...good, answerMs: "soon" },
      { ...good, ask: { prompt: "p" } },
      { ...good, key: "short" },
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
  ] as const) {
    const at = await rig(program);
    try {
      const key = newKey();
      const sealed = await signedIn(at, key);
      const ask = { instructions: "", prompt, model };
      const { end } = heard(await lines(await post(at, "/ask", asking(key, sealed, prompt, { ask }))));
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
    const key = newKey();
    await lines(await post(at, "/ask", asking(key, await signedIn(at, key), "Greet me.")));
    const [call] = await at.calls();
    assert.ok(call !== undefined && !call.env.includes("HOST_SECRET"));
  } finally {
    delete process.env.HOST_SECRET;
    await at.close();
  }
});

// Only root may start a process as another user. In the image the host is root.
const asRoot = process.getuid?.() === 0 ? {} : { skip: "it needs root" };
test("a program runs as a user of its own, and all it started ends with it", asRoot, async () => {
  const at = await rig("claude-code", {}, { uid: 10_001, gid: 10_001 });
  try {
    const key = newKey();
    const { end } = heard(
      await lines(await post(at, "/ask", asking(key, await signedIn(at, key, "GOOD-CODE"), "Hi."))),
    );
    assert.equal(end?.kind, "done");
    assert.equal((await at.calls())[0]?.uid, 10_001);
    assert.deepEqual(await at.running(), []);
  } finally {
    await at.close();
  }
});

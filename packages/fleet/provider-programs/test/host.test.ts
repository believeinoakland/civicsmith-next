import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { adapters } from "../container/adapters.mts";
import { programCatalog } from "../contract.ts";
import type { HostAsk, HostFinished, HostLine, HostOpened, Sealing } from "../src/wire.ts";
import { type Rig, rig } from "./rig.ts";

const newKey = (): Sealing => ({ key: randomBytes(32).toString("base64"), bound: "a sign-in" });

const post = (at: Rig, path: string, body: object = {}): Promise<Response> =>
  fetch(at.url + path, { method: "POST", body: JSON.stringify(body) });
const step = async <T>(at: Rig, path: string, body: object = {}): Promise<T> =>
  (await (await post(at, path, body)).json()) as T;

/** Signs in to the end, and gives the sealed state. */
async function signedIn(at: Rig, key: Sealing, code: string | null = null): Promise<string> {
  const opened = await step<HostOpened>(at, "/open");
  assert.equal(opened.ok, true);
  await at.approve();
  const finished = await step<HostFinished>(at, "/finish", { code, ...key });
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
      const finished = await step<HostFinished>(at, "/finish", { code: "GOOD-CODE", ...key });
      assert.ok(finished.ok, JSON.stringify(finished));
      assert.ok(!Buffer.from(finished.sealed.slice(3), "base64").includes("token-0"));
      assert.deepEqual(await at.homes(), []);

      const said = heard(await lines(await post(at, "/ask", asking(key, finished.sealed, "Greet me."))));
      assert.equal(said.text, "Hello there");
      const use = facts.statesUse
        ? { input: 11, cached: CACHED_UNSAID.includes(facts.program) ? null : 2, output: 5 }
        : null;
      assert.deepEqual(said.end, { kind: "done", whole: true, use });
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
  // Each in the form its kind of program reports a tool in; the rest print no such thing.
  for (const program of ["copilot", "grok-build", "vibe", "claude-code", "hermes", "gemini", "cursor", "amp", "muse"]) {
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
      assert.deepEqual(await step(at, "/finish", { code, ...newKey() }), { ok: false, code: "sign-in-refused" });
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

test("a token the program renews is sealed while it still works, and again at its end", async () => {
  const at = await rig("copilot");
  try {
    const key = newKey();
    const first = await signedIn(at, key);
    const said = await lines(await post(at, "/ask", asking(key, first, "RENEW SLOWLY")));
    const sealed = said.flatMap((l) => (l.kind === "sealed" ? [l.sealed] : []));
    assert.equal(sealed.length, 1);
    assert.ok(said.findIndex((l) => l.kind === "sealed") < said.findIndex((l) => l.kind === "text"));
    await post(at, "/ask", asking(key, sealed[0] ?? "", "Greet me.")).then(lines);
    assert.deepEqual(
      (await at.calls()).map((c) => c.token),
      ["token-0", "token-1"],
    );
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

test("an answer cut at a length is not whole, and one that breaks off is no answer", async () => {
  const at = await rig("hermes");
  try {
    const key = newKey();
    const sealed = await signedIn(at, key);
    const long = heard(await lines(await post(at, "/ask", asking(key, sealed, "LONG"))));
    assert.equal(long.end?.kind === "done" && long.end.whole, false);
    const broken = heard(await lines(await post(at, "/ask", asking(key, sealed, "CRASH"))));
    assert.equal(broken.end?.kind === "failed" && broken.end.code, "program-failed");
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

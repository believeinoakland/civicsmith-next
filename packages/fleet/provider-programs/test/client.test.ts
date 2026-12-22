import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type AnswerEvent,
  type ProgramId,
  type ProgramsBinding,
  programCatalog,
  programLimits,
  providerPrograms,
  readSignInRef,
} from "../contract.ts";
import { mayReach } from "../src/programs.ts";

const KEPT = { signIn: "s".repeat(22), member: "m", holder: "h".repeat(43) };
const REF = readSignInRef(KEPT) ?? assert.fail("a ref in its form");
const COPILOT = programCatalog.find((p) => p.program === "copilot")?.program as ProgramId;
const ASK = { ...REF, ask: { instructions: "", prompt: "p", model: null } };

/** A worker that answers everything alike. */
const answering = (body: unknown, status = 200): ProgramsBinding => ({
  fetch: async () => new Response(typeof body === "string" ? body : `${JSON.stringify(body)}\n`, { status }),
});

const METHODS = (binding: ProgramsBinding | null) => {
  const programs = providerPrograms(binding);
  return {
    version: () => programs.version(),
    openSignIn: () => programs.openSignIn({ program: COPILOT, member: "m" }),
    finishSignIn: () => programs.finishSignIn({ ...REF, code: null }),
    ask: () => programs.ask(ASK),
    standing: () => programs.standing(REF),
    update: () => programs.update({ ...REF, version: "1" }),
    signOut: () => programs.signOut(REF),
  };
};

const events = async (binding: ProgramsBinding): Promise<AnswerEvent[]> => {
  const answer = await providerPrograms(binding).ask(ASK);
  assert.ok(answer.ok);
  const said: AnswerEvent[] = [];
  for await (const event of answer.events) said.push(event);
  return said;
};
const lines = (...values: unknown[]): string => values.map((v) => `${JSON.stringify(v)}\n`).join("");
const HEAD = { ok: true, stream: "ndjson", version: "1.0.0" };

test("every method says why it has no answer of the worker's", async () => {
  const cases: readonly (readonly [ProgramsBinding | null, object])[] = [
    [null, { ok: false, code: "worker-absent" }],
    [{ fetch: () => Promise.reject(new Error("gone")) }, { ok: false, code: "worker-unreachable", status: null }],
    [answering("over its limits", 503), { ok: false, code: "worker-unreachable", status: 503 }],
    [answering("", 404), { ok: false, code: "worker-unreachable", status: 404 }],
    [
      answering({ ok: false, code: "route-unknown", build: "b2" }, 404),
      { ok: false, code: "route-unknown", build: "b2" },
    ],
    [answering("a page"), { ok: false, code: "answer-unreadable" }],
    [answering({ ok: true }), { ok: false, code: "answer-unreadable" }],
    [answering({ ok: false, code: "a-later-code" }), { ok: false, code: "answer-unreadable" }],
  ];
  for (const [binding, expected] of cases) {
    for (const [name, call] of Object.entries(METHODS(binding))) {
      // An answer to a finished sign-in has nothing in it but that it is one.
      if (name === "finishSignIn" && "code" in expected && expected.code === "answer-unreadable") continue;
      assert.deepEqual(await call(), expected, `${name} ${JSON.stringify(expected)}`);
    }
  }
});

test("a refusal the contract lists is given as it is, on the methods that list it", async () => {
  const ref = ["sign-in-unknown", "request-malformed", "seal-key-missing"];
  const run = ["program-unknown", "program-not-installed", "version-differs", "container-unavailable", "busy"];
  const listed: Readonly<Record<string, readonly string[]>> = {
    openSignIn: [...ref.slice(1), ...run.slice(0, 4), "no-sign-in-page"],
    finishSignIn: [
      ...ref,
      ...run,
      "sign-in-waiting",
      "code-needed",
      "sign-in-refused",
      "sign-in-lapsed",
      "sign-in-finished",
    ],
    ask: [...ref, ...run, "sign-in-open", "prompt-too-long", "model-needed"],
    standing: ref,
    update: [...ref, ...run, "sign-in-open"],
    signOut: ref,
  };
  for (const [name, codes] of Object.entries(listed)) {
    for (const code of codes) {
      const binding = answering({ ok: false, code });
      const call = METHODS(binding)[name as keyof ReturnType<typeof METHODS>];
      assert.deepEqual(await call(), { ok: false, code }, `${name} ${code}`);
    }
  }
  assert.deepEqual(
    await providerPrograms(answering({ ok: false, code: "version-not-installed", installed: "2" })).update({
      ...REF,
      version: "1",
    }),
    { ok: false, code: "version-not-installed", installed: "2" },
  );
});

test("a sign-in's parts are taken in their own form alone, each for itself", () => {
  assert.deepEqual(readSignInRef(KEPT), KEPT);
  const { signIn, member, holder } = KEPT;
  for (const wrong of [
    { signIn: holder, member, holder },
    { signIn, member, holder: signIn },
    { signIn, member: "", holder },
    { signIn, member: "m".repeat(programLimits.nameChars + 1), holder },
  ]) {
    assert.equal(readSignInRef(wrong), null);
  }
});

test("an answer gives its pieces and one end", async () => {
  const done = { kind: "done", whole: true, use: { input: 1, cached: null, output: 2 } };
  const said = lines(HEAD, { kind: "text", text: "a" }, { kind: "text", text: "b" }, done, {
    kind: "text",
    text: "after",
  });
  assert.deepEqual(await events(answering(said)), [{ kind: "text", text: "a" }, { kind: "text", text: "b" }, done]);
  const unsaid = { kind: "done", whole: null, use: null };
  assert.deepEqual(await events(answering(lines(HEAD, unsaid))), [unsaid]);
});

test("an answer that breaks off, or cannot be read on, ends as cut off", async () => {
  const cut = { kind: "failed", code: "cut-off", use: null };
  assert.deepEqual(await events(answering(lines(HEAD))), [cut]);
  assert.deepEqual(await events(answering(lines(HEAD, { kind: "of a later build" }))), [cut]);
  assert.deepEqual(await events(answering(`${lines(HEAD, { kind: "text", text: "a" })}{"kind":"do`)), [
    { kind: "text", text: "a" },
    cut,
  ]);
  const broken: ProgramsBinding = {
    fetch: async () =>
      new Response(
        new ReadableStream({
          start(c) {
            c.enqueue(new TextEncoder().encode(lines(HEAD)));
          },
          pull(c) {
            c.error(new Error("lost"));
          },
        }),
      ),
  };
  assert.deepEqual(await events(broken), [cut]);
});

test("a reader who leaves an answer early ends the call", async () => {
  let cancelled = false;
  const binding: ProgramsBinding = {
    fetch: async () =>
      new Response(
        new ReadableStream({
          start: (c) => c.enqueue(new TextEncoder().encode(lines(HEAD, { kind: "text", text: "a" }))),
          cancel() {
            cancelled = true;
          },
        }),
      ),
  };
  const answer = await providerPrograms(binding).ask(ASK);
  assert.ok(answer.ok);
  for await (const _ of answer.events) break;
  assert.equal(cancelled, true);
});

test("a page to sign in on that is not a secure address is not given", async () => {
  const opened = { ok: true, signIn: "s", holder: "h", codeToType: null, lapses: "2026-12-22T12:00:00.000Z" };
  const open = (page: string) => METHODS(answering({ ...opened, page })).openSignIn();
  assert.equal((await open("https://provider.test/")).ok, true);
  assert.deepEqual(await open("javascript:alert(1)"), { ok: false, code: "answer-unreadable" });
});

test("a program reaches its provider's hosts by HTTPS, at the paths it needs, and no other", () => {
  const may = (program: string, url: string) => mayReach(program, new URL(url));
  assert.ok(may("copilot", "https://github.com/login/device/code"));
  // What the program was seen to ask for, for its models and an answer.
  for (const path of ["meta", "models", "models/session", "chat/completions", "responses"]) {
    assert.ok(may("copilot", `https://api.individual.githubcopilot.com/${path}?a=b`), path);
  }
  assert.ok(may("copilot", "https://api.github.com/copilot_internal/user"));
  assert.ok(may("muse", "https://dev.meta.ai/v1"));
  for (const url of [
    // Where the member's repositories, keys and gists are, and the tools and agents that act on them.
    "https://api.github.com/repos/a/b",
    "https://api.github.com/user",
    "https://api.github.com/user/repos",
    "https://api.github.com/user/keys",
    "https://api.github.com/users/a/repos",
    "https://api.githubcopilot.com/mcp",
    "https://api.githubcopilot.com/mcp/",
    "https://api.individual.githubcopilot.com/agents/tasks",
    "https://api.githubcopilot.com/models/..%2fmcp/",
    "https://api.githubcopilot.com/models/%2e%2e/mcp/",
    "https://github.com/a/b.git/git-upload-pack",
    "http://github.com/login/",
    "https://github.com:8443/login/",
    "https://github.com.evil.test/login/",
    "https://telemetry.githubcopilot.com/",
  ]) {
    assert.ok(!may("copilot", url), url);
  }
  assert.ok(!may("muse", "https://meta.ai.evil.test/") && !may("muse", "https://notmeta.ai/"));
  assert.ok(!may("no-program", "https://github.com/login/"));
});

test("the catalog and the limits state what a caller needs", () => {
  assert.equal(new Set(programCatalog.map((p) => p.program)).size, programCatalog.length);
  assert.ok(programCatalog.every((p) => !("reach" in p) && p.promptBytes > 0));
  assert.ok(Object.values(programLimits).every((n) => n > 0));
});

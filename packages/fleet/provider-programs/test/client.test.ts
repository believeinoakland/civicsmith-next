import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type AnswerEvent,
  type ProgramId,
  type ProgramsBinding,
  programCatalog,
  programLimits,
  programReach,
  providerPrograms,
  readSignInRef,
} from "../contract.ts";

const KEPT = { signIn: "s".repeat(22), member: "m", holder: "h".repeat(43) };
const REF = readSignInRef(KEPT) ?? assert.fail("a ref in its form");
const COPILOT = programCatalog.find((p) => p.program === "copilot")?.program as ProgramId;
const ASK = { ...REF, ask: { instructions: "", prompt: "p", model: null } };

/** A keyholder that answers everything alike. */
const answering = (body: unknown, status = 200): ProgramsBinding => ({
  fetch: async () => new Response(typeof body === "string" ? body : `${JSON.stringify(body)}\n`, { status }),
});

const METHODS = (binding: ProgramsBinding | null) => {
  const programs = providerPrograms(binding);
  return {
    version: () => programs.version(),
    openSignIn: () => programs.openSignIn({ program: COPILOT, member: "m" }),
    openKey: () => programs.openKey({ program: COPILOT, member: "m" }),
    finishSignIn: () => programs.finishSignIn({ ...REF, code: null }),
    ask: () => programs.ask(ASK),
    standing: () => programs.standing(REF),
    update: () => programs.update({ ...REF, version: "1" }),
    signOut: () => programs.signOut(REF),
    forget: () => programs.forget(REF),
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

test("every method says why it has no answer of the keyholder's", async () => {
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
      // An answer to a finished or a forgotten sign-in has nothing in it but that it is one.
      if (["finishSignIn", "forget"].includes(name) && "code" in expected && expected.code === "answer-unreadable")
        continue;
      assert.deepEqual(await call(), expected, `${name} ${JSON.stringify(expected)}`);
    }
  }
});

test("a refusal the contract lists is given as it is, on the methods that list it", async () => {
  const ref = ["sign-in-unknown", "request-malformed", "keyholder-missing"];
  const run = ["program-unknown", "program-not-installed", "version-differs", "container-unavailable", "busy"];
  const listed: Readonly<Record<string, readonly string[]>> = {
    openSignIn: [...ref.slice(1), ...run.slice(0, 4), "way-not-offered", "no-sign-in-page"],
    openKey: [...ref.slice(1), ...run.slice(0, 4), "way-not-offered"],
    finishSignIn: [
      ...ref,
      ...run,
      "sign-in-waiting",
      "code-needed",
      "code-by-form",
      "sign-in-refused",
      "sign-in-lapsed",
      "sign-in-finished",
    ],
    ask: [...ref, ...run, "sign-in-open", "prompt-too-long", "model-needed", "model-not-taken"],
    standing: ref,
    update: [...ref, ...run, "sign-in-open"],
    signOut: ref,
    forget: ref,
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

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("a code given to finish a sign-in is refused here and sent nowhere", async () => {
  const sent: unknown[] = [];
  const binding: ProgramsBinding = {
    async fetch(_url, { body }) {
      sent.push(body);
      return Response.json({ ok: true });
    },
  };
  const programs = providerPrograms(binding);
  assert.deepEqual(await programs.finishSignIn({ ...REF, code: "A-TOKEN" }), { ok: false, code: "code-by-form" });
  assert.deepEqual(sent, []);
  assert.deepEqual(await programs.finishSignIn({ ...REF, code: null }), { ok: true });
  assert.deepEqual(sent, [JSON.stringify(REF)]);
});

test("a page to sign in on that is not a secure address is not given", async () => {
  const opened = {
    ok: true,
    signIn: "s",
    holder: "h",
    codeToType: null,
    give: null,
    lapses: "2026-12-22T12:00:00.000Z",
  };
  const open = (page: string) => METHODS(answering({ ...opened, page })).openSignIn();
  assert.equal((await open("https://provider.test/")).ok, true);
  assert.deepEqual(await open("javascript:alert(1)"), { ok: false, code: "answer-unreadable" });
  const give = { action: "https://k.test/", ticket: "t", ticketField: "a", givenField: "b" };
  const page = "https://provider.test/";
  assert.deepEqual(await METHODS(answering({ ...opened, page, give })).openSignIn(), { ...opened, page, give });
  assert.deepEqual(await METHODS(answering({ ...opened, page, give: {} })).openSignIn(), {
    ok: false,
    code: "answer-unreadable",
  });
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("every program has somewhere to go, and none is offered whose provider rules this use out", () => {
  const programs = programCatalog.map((p) => p.program);
  assert.deepEqual(Object.keys(programReach).sort(), [...programs].sort());
  for (const { provider } of programCatalog) assert.doesNotMatch(provider, /Amazon|Augment|ByteDance/);
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("a plan whose provider's words leave a doubt is offered with those words, each with its page", () => {
  const withWords = programCatalog.filter(({ words }) => words.length > 0);
  assert.deepEqual(withWords.map(({ provider }) => provider).sort(), [
    "Alibaba",
    "Amp",
    "Mistral",
    "Moonshot",
    "OpenAI",
    "OpenCode",
    "Tabnine",
    "Z.ai",
  ]);
  for (const { words } of withWords) {
    for (const { text, page, read } of words) {
      // No sign of ours stands in a quotation for where a page's table has a line.
      assert.ok(text !== "" && !text.includes("|") && page.startsWith("https://") && /^\d{4}-\d\d-\d\d$/.test(read));
    }
  }
});

// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
test("a program that signs in at a service of others' sign-ins reaches what it asks there and no more of it", () => {
  const shared = /(^|\.)(googleapis\.com|workos\.com)$/;
  const reached = Object.entries(programReach).flatMap(([program, hosts]) =>
    program === "oz" || program === "droid" ? hosts.filter(({ host }) => shared.test(host)) : [],
  );
  assert.deepEqual(Object.fromEntries(reached.map(({ host, paths }) => [host, paths])), {
    "api.workos.com": ["/user_management/authorize/device", "/user_management/authenticate"],
    "securetoken.googleapis.com": ["/v1/token"],
    "identitytoolkit.googleapis.com": ["/v1/accounts:signInWithCustomToken"],
  });
});

test("a key is begun with the form it is given by, and with no page", async () => {
  const give = { action: "https://k.test/", ticket: "t", ticketField: "a", givenField: "b" };
  const opened = { ok: true, signIn: "s", holder: "h", give, lapses: "2026-12-22T12:00:00.000Z" };
  assert.deepEqual(await METHODS(answering(opened)).openKey(), opened);
  for (const wrong of [
    { ...opened, give: null },
    { ...opened, lapses: "soon" },
  ])
    assert.deepEqual(await METHODS(answering(wrong)).openKey(), { ok: false, code: "answer-unreadable" });
});

test("the catalog and the limits state what a caller needs", () => {
  // A program with neither could be connected in no way.
  assert.ok(programCatalog.every((p) => p.signInEnds !== null || p.takesKey));
  assert.equal(new Set(programCatalog.map((p) => p.program)).size, programCatalog.length);
  assert.ok(programCatalog.every((p) => !("memoryMib" in p) && p.promptBytes > 0));
  assert.ok(Object.values(programLimits).every((n) => n > 0));
});

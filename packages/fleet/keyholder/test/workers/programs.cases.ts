import assert from "node:assert/strict";
import {
  type Holder,
  type ProgramId,
  programDoor,
  type SignInId,
  type SignInKept,
} from "@civicsmith/fleet-provider-programs";
import { casesObject } from "@civicsmith/workers-test/cases";
import { keepingOver } from "../../src/program-door.ts";
import { MINUTE, worldOf } from "./world.ts";

type World = Awaited<ReturnType<typeof worldOf>>;

const SIGN_IN = "program-1" as SignInId;
const COPILOT = "copilot" as ProgramId;
const REF: SignInKept = { signIn: SIGN_IN, member: "member-digest", holder: "the-members-own-secret" as Holder };
const FILE = ".copilot/config.json";
const TOKEN = "gho_a-token-of-no-one";

/** What the container of a program asks for a sign-in, as `curl` asks it there. */
const asks = (
  world: Pick<World, "out">,
  path: string,
  {
    ref = REF,
    program = "copilot",
    method = "GET",
    body,
  }: Partial<{ ref: SignInKept; program: string; method: string; body: FormData }> = {},
): Promise<Response> => {
  const { headers, host } = programDoor;
  const parts = { [headers.signIn]: ref.signIn, [headers.member]: ref.member, [headers.holder]: ref.holder };
  return world.out(
    program,
    new Request(`http://${host}${path}`, { method, headers: parts, ...(body === undefined ? {} : { body }) }),
  );
};

const put = (
  world: Pick<World, "out">,
  files: Readonly<Record<string, string>>,
  of: Parameters<typeof asks>[2] = {},
) => {
  const body = new FormData();
  for (const [place, text] of Object.entries(files)) body.append("f", new File([text], place));
  return asks(world, programDoor.files, { ...of, method: "POST", body });
};
const kept = async (world: World, files: Readonly<Record<string, string>>): Promise<unknown> =>
  (await put(world, files)).json();
const file = async (world: Pick<World, "out">, place: string): Promise<string | number> => {
  const answer = await asks(world, `${programDoor.file}?path=${encodeURIComponent(place)}`);
  return answer.status === 200 ? answer.text() : answer.status;
};

async function begun(world: World, code = false) {
  const answer = await world.host.begin({ ...REF, program: COPILOT, code });
  assert.ok(answer.ok, JSON.stringify(answer));
  return answer.give;
}

const stored = async (state: DurableObjectState): Promise<string> =>
  JSON.stringify([...(await state.storage.list()).entries()]);

export const Cases = casesObject({
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "keeps a program's files sealed, and gives them to its container as they were": async (state) => {
    const world = await worldOf(state);
    await begun(world);
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: true, code: false, files: false });
    assert.equal(await (await asks(world, programDoor.files)).text(), "");
    const files = { [FILE]: `// a comment\n{"token":"${TOKEN}"}`, "a b/key.bin": "\u0000ÿ\r\n", "x.db-wal": "" };
    assert.deepEqual(await kept(world, files), { ok: true });
    assert.equal(await (await asks(world, programDoor.files)).text(), `${Object.keys(files).join("\n")}\n`);
    for (const [place, text] of Object.entries(files)) assert.equal(await file(world, place), text);
    assert.equal(await file(world, "another"), 404);
    const all = await stored(state);
    assert.ok(
      !all.includes(TOKEN) && !all.includes(REF.holder) && !all.includes(REF.member) && !all.includes("config"),
    );
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: true, code: false, files: true });
    assert.equal(await state.storage.getAlarm(), null);
    // Renewed, and found by a later run of the keyholder.
    assert.deepEqual(await kept(world, { ...files, [FILE]: `{"token":"renewed"}` }), { ok: true });
    world.pass(365 * 24 * 60 * MINUTE);
    assert.equal(await file(world.run(), FILE), `{"token":"renewed"}`);
    // With the sealing key changed they open no more.
    assert.equal(await file(world.run("t".repeat(32)), FILE), 404);
  },

  // canon:g9d4dd — A member's own subscription serves only that member
  "opens a sign-in's files to its own member, holder and program alone": async (state) => {
    const world = await worldOf(state);
    await begun(world);
    await kept(world, { [FILE]: "{}" });
    for (const of of [
      { ref: { ...REF, member: "another" } },
      { ref: { ...REF, holder: "another" as Holder } },
      { ref: { ...REF, signIn: "program-2" as SignInId } },
      { ref: { ...REF, holder: "" as Holder } },
      { ref: { ...REF, signIn: "../x" as SignInId } },
      { program: "vibe" },
    ]) {
      const label = JSON.stringify(of);
      assert.equal((await asks(world, programDoor.files, of)).status, 404, label);
      assert.equal((await asks(world, `${programDoor.file}?path=${FILE}`, of)).status, 404, label);
      assert.equal((await put(world, { [FILE]: `"theirs"` }, of)).status, 404, label);
      assert.equal((await asks(world, programDoor.code, { ...of, method: "POST" })).status, 404, label);
    }
    assert.equal(await file(world, FILE), "{}");
  },

  "keeps nothing half written, gone, misplaced or too large in place of what it had": async (state) => {
    const world = await worldOf(state);
    await begun(world);
    const no = { ok: false, code: "files-not-whole" };
    assert.deepEqual(await kept(world, { [FILE]: "" }), no);
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: true, code: false, files: false });
    assert.deepEqual(await kept(world, { [FILE]: "{}", other: "x", "x.db-wal": "1" }), { ok: true });
    for (const files of [
      {},
      { [FILE]: `{"token":`, other: "x" },
      { [FILE]: "{}", other: " \n" },
      { [FILE]: "{}" },
      { [FILE]: "{}", other: "x", "../out": "x" },
      { [FILE]: "{}", other: "x", "/etc/x": "x" },
      { [FILE]: "{}", other: "x".repeat(512 * 1024) },
      { [FILE]: "{}", other: "x", ...Object.fromEntries(Array.from({ length: 63 }, (_, i) => [`f${i}`, "x"])) },
    ])
      assert.deepEqual(await kept(world, files), no, JSON.stringify(files).slice(0, 200));
    assert.equal(await file(world, "other"), "x");
    // A database's files beside its own come and go.
    assert.deepEqual(await kept(world, { [FILE]: "{}", other: "y" }), { ok: true });
    const form = new Request(`http://${programDoor.host}${programDoor.files}`, { method: "POST", body: "not a form" });
    for (const [name, value] of Object.entries({ signIn: SIGN_IN, member: REF.member, holder: REF.holder }))
      form.headers.set(programDoor.headers[name as "signIn"], value);
    assert.deepEqual(await (await world.out("copilot", form)).json(), no);
  },

  // canon:9wkf8f — The member can disconnect at any time
  "erases a sign-in that is ended, and keeps nothing that comes for it afterwards": async (state) => {
    const world = await worldOf(state);
    await begun(world);
    await kept(world, { [FILE]: "{}" });
    assert.deepEqual(await world.host.end(SIGN_IN), { ok: true });
    assert.equal(await stored(state), "[]");
    assert.equal((await put(world, { [FILE]: "{}" })).status, 404);
    assert.equal(await stored(state), "[]");
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: false, code: "sign-in-absent" });
    assert.deepEqual(await world.host.end(SIGN_IN), { ok: true });
  },

  "a sign-in of which nothing was kept lapses, and one begun again is begun anew": async (state) => {
    const world = await worldOf(state);
    await begun(world);
    assert.equal(await state.storage.getAlarm(), world.now() + 15 * MINUTE);
    world.pass(15 * MINUTE);
    assert.equal((await put(world, { [FILE]: "{}" })).status, 404);
    assert.equal(await stored(state), "[]");
    await begun(world);
    await kept(world, { [FILE]: "{}" });
    await begun(world);
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: true, code: false, files: false });
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a code goes from the person's browser to the program, once, and no one else is told it": async (state) => {
    const world = await worldOf(state);
    const give = await begun(world, true);
    assert.ok(give !== null);
    const take = () => asks(world, programDoor.code, { method: "POST" });
    assert.equal((await take()).status, 404);
    assert.deepEqual(await world.give(give, "two words"), { signIn: SIGN_IN, refused: "token-malformed" });
    assert.deepEqual(await world.give(give, " a#code \n"), { signIn: SIGN_IN, given: "true" });
    assert.ok(!(await stored(state)).includes("a#code"));
    assert.deepEqual(await world.give(give, "another"), { signIn: SIGN_IN, refused: "ticket-unknown" });
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: true, code: true, files: false });
    assert.equal(await (await take()).text(), "a#code\r");
    assert.equal((await take()).status, 404);
    assert.deepEqual(await world.host.state(SIGN_IN), { ok: true, code: false, files: false });
    assert.deepEqual(await world.give({ ...give, ticket: "made-up" }, "code"), { refused: "ticket-unknown" });
    const late = await begun(world, true);
    world.pass(15 * MINUTE);
    assert.deepEqual(await world.give(late ?? give, "code"), { signIn: SIGN_IN, refused: "ticket-lapsed" });
  },

  "a keyholder not installed whole keeps nothing, and one whose object does not answer may keep it later": async (
    state,
  ) => {
    const { deps } = await worldOf(state);
    const codes = async (keeping: ReturnType<typeof keepingOver>): Promise<unknown[]> => {
      const answers = [
        await keeping.begin({ ...REF, program: COPILOT, code: false }),
        await keeping.state(SIGN_IN),
        await keeping.end(SIGN_IN),
      ];
      return answers.map((answer) => (answer.ok ? "ok" : answer.code));
    };
    const lacking = { ok: false, code: "not-installed", setting: "SEALING_KEY" } as const;
    const missing = "keyholder-missing";
    assert.deepEqual(await codes(keepingOver({ ...deps, installed: lacking })), [missing, missing, missing]);
    const fails = () => Promise.reject(new Error("the object was reset"));
    const broken = { ...deps.programSignIn(SIGN_IN as never), begin: fails, state: fails, end: fails };
    const later = "container-unavailable";
    assert.deepEqual(await codes(keepingOver({ ...deps, programSignIn: () => broken })), [later, later, later]);
    assert.equal(await stored(state), "[]");
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a program's request goes to its provider as it came, and nowhere else": async (state) => {
    const world = await worldOf(state);
    const refused: readonly (readonly [string, string])[] = [
      ["copilot", "https://example.com/"],
      ["copilot", "http://github.com/login/"],
      ["copilot", "https://github.com:8443/login/"],
      ["copilot", "https://github.com.evil.test/login/"],
      ["copilot", "https://github.com/a/b.git/git-upload-pack"],
      ["copilot", "https://telemetry.githubcopilot.com/"],
      // Where the member's repositories, keys and gists are, and the tools and agents that act on them.
      ["copilot", "https://api.github.com/repos/a/b"],
      ["copilot", "https://api.github.com/user"],
      ["copilot", "https://api.github.com/user/keys"],
      ["copilot", "https://api.githubcopilot.com/mcp/"],
      ["copilot", "https://api.individual.githubcopilot.com/agents/tasks"],
      ["copilot", "https://api.githubcopilot.com/models/..%2fmcp/"],
      ["copilot", "https://api.githubcopilot.com/models/%2e%2e/mcp/"],
      ["codex", "https://chatgpt.com/backend-api/conversations"],
      ["codex", "https://chatgpt.com/backend-api/wham/tasks"],
      ["claude-code", "https://claude.ai/api/organizations"],
      ["amp", "https://ampcode.com/api/webhooks/x"],
      ["amp", "https://ampcode.com/settings"],
      ["zcode", "https://zcode.z.ai/api/v1/sites"],
      ["zcode", "https://api.z.ai/api/pay/order"],
      ["muse", "https://meta.ai.evil.test/"],
      ["muse", "https://notmeta.ai/"],
      ["nobody's", "https://github.com/login/"],
      ["constructor", "https://github.com/login/"],
      ["copilot", `https://${programDoor.host}${programDoor.files}`],
    ];
    for (const [program, url] of refused) assert.equal((await world.out(program, new Request(url))).status, 403, url);
    assert.equal(world.seen.length, 0);
    for (const [program, url] of [
      ["copilot", "https://api.individual.githubcopilot.com/models/session?a=b"],
      ["copilot", "https://api.github.com/copilot_internal/user"],
      ["codex", "https://chatgpt.com/backend-api/codex/responses"],
      ["claude-code", "https://claude.ai/oauth/authorize"],
      ["amp", "https://ampcode.com/api/internal?getUserInfo"],
      ["zcode", "https://zcode.z.ai/api/v1/oauth/cli/init"],
      ["zcode", "https://api.z.ai/api/anthropic/v1/messages"],
      ["muse", "https://dev.meta.ai/v1"],
    ] as const)
      assert.equal((await world.out(program, new Request(url))).status, 200, url);

    world.next(() => new Response(null, { status: 302, headers: { location: "https://elsewhere.test/" } }));
    const asked = { method: "POST", body: "a body", headers: { authorization: `Bearer ${TOKEN}` } };
    const answered = await world.out("copilot", new Request("https://github.com/login/oauth/access_token", asked));
    assert.equal(answered.status, 302);
    const sent = world.seen.at(-1);
    assert.deepEqual(
      [sent?.method, sent?.body, sent?.headers.get("authorization")],
      ["POST", "a body", `Bearer ${TOKEN}`],
    );
  },
});

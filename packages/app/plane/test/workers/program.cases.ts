// The program over a case's own object: how it starts, how it is asked, and what is refused before any package is asked.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { removePassage } from "@civicsmith/intake-withholding";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { readingsUnready, sourcesUnready } from "@civicsmith/slice-export";
import { RESTORE_PACKAGE, restoreUnready } from "@civicsmith/slice-restore";
import { bodiesAbove } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { FILE_KINDS, type FileAskedOf, type Installed, PATHS } from "../../contract.ts";
import { compose } from "../../src/compose.ts";
import { answer, publicFile } from "../../src/door.ts";
import { Strangers } from "../../src/strangers.ts";
import {
  AssistantDesk,
  CLAIM,
  HOME,
  holding,
  OPERATOR,
  PASSWORD,
  RELEASE,
  refusal,
  settings,
  started,
  told,
  worker,
} from "./support.ts";

const passes = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));
/** Asks for a file of a kind, by whatever is given in the place of what it is asked by. */
const fileOf = (ask: Awaited<ReturnType<typeof started>>["ask"], kind: string, asked: object, headers = {}) =>
  ask(`${PATHS.files}/${kind}?asked=${encodeURIComponent(JSON.stringify(asked))}`, {
    headers: { "sec-fetch-dest": "iframe", ...headers },
  });

/** What stands in for the fleet's scanner, which finds nothing in any file. */
async function findingNothing(given: RequestInfo, init?: RequestInit): Promise<Response> {
  const request = new Request(given, init);
  if (new URL(request.url).pathname !== "/scan")
    return Response.json({ ok: false, code: "route-unknown", build: null });
  const { targets } = (await request.json()) as { readonly targets: readonly { readonly digest: string }[] };
  const now = new Date().toISOString();
  const verdicts = targets.map(({ digest }) => ({
    result: "clean",
    digest,
    tool: "clamav",
    engine: "clamav",
    engineFamily: ["clamav"],
    engineVersion: "1.0",
    signatures: { main: 1, daily: 2, bytecode: 3, published: now },
    definitionsAt: null,
    scannedAt: now,
    latencyMs: 5,
    reference: null,
  }));
  return Response.json({ ok: true, verdicts });
}

const FRAMED = { "content-type": "application/x-civicsmith-ask" };
/** Starts the program for a team's founder, with a scanner that finds nothing, and answers what does an op as a member,
 *  the founder unless another's cookie is given, and what brings the team a file of text. */
async function member(state: DurableObjectState, env: Parameters<typeof started>[1]) {
  const { post, store } = await started(state, env, {
    CLAIM,
    PROFILES: '["oakland-alameda"]',
    FILE_SCANNER: { fetch: findingNothing } as never,
  });
  const claim = { oneTime: CLAIM, handle: "fay", password: PASSWORD };
  assert.ok((await told(await post({ op: "claim", args: claim }))).ok);
  const enter = async (handle: string): Promise<string> => {
    const entered = await post({ op: "sign_in", args: { handle, password: PASSWORD } });
    return entered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
  };
  const fay = await enter("fay");
  const does = async <T>(op: string, args: object, file: string | null = null, cookie = fay): Promise<T> => {
    const line = JSON.stringify({ op, args, password: PASSWORD, ...(file === null ? {} : { bytesAt: ["bytes"] }) });
    const said = await told(
      file === null ? await post(line, { cookie }) : await post(`${line}\n${file}`, { ...FRAMED, cookie }),
    );
    assert.ok(said.ok, `${op}: ${JSON.stringify(said)}`);
    const value = said.value as { readonly written?: unknown };
    return (value.written ?? value) as T;
  };
  await does("record_team", { team: "harbor-watch" });
  const bring = async (name: string, bytes: string) => {
    const { upload } = await does<{ upload: string }>("begin_upload", {
      sha256: createHash("sha256").update(bytes).digest("hex"),
      bytes: bytes.length,
      name,
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    });
    await does("put_upload_part", { upload, index: 0 }, bytes);
    const { document } = await does<{ document: string }>("finish_upload", { upload });
    const isRead = async () => {
      const { state } = await does<{ state: { text: string; complete?: string } }>("text_of", { document });
      return state.text === "read" && state.complete === "whole";
    };
    return { document, isRead };
  };
  return { post, store, fay, enter, does, bring };
}

type Written<T> = { readonly written: T };

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "every package starts, every table that travels is read, every one that leaves locked is locked and every one made from others is made again":
    async (state, env) => {
      const instance = await compose(state.storage, settings(env), RELEASE);
      assert.deepEqual(readingsUnready(instance.exporting), []);
      assert.deepEqual(sourcesUnready(instance.exporting), []);
      assert.deepEqual(restoreUnready(instance.restoring), []);
    },

  "a request is held to its form, its size and its own site before any package is asked": async (state, env) => {
    const { ask, post, store } = await started(state, env, { CLAIM, PROFILES: '["oakland-alameda"]' });

    // canon:18xbfb — An idle instance holds no alarm and spends nothing
    assert.equal((await ask("/public/keys?as=data")).status, 404);
    assert.equal(await state.storage.getAlarm(), null, "a copy nobody claimed sets no alarm");

    const malformed = [400, "request_malformed"];
    assert.deepEqual(await refusal(await ask(PATHS.ask)), malformed);
    assert.deepEqual(await refusal(await post("{}", { "content-type": "text/plain" })), malformed);
    assert.deepEqual(await refusal(await post("not JSON")), malformed);
    assert.deepEqual(await refusal(await post("[]")), malformed);
    assert.deepEqual(await refusal(await post('{"op":"knock"}', FRAMED)), malformed, "no line ends before the bytes");
    for (const bytesAt of [undefined, [], ["absent", "file"], ["material", "__proto__"], [7]]) {
      const line = JSON.stringify({ op: "knock", args: { material: {} }, bytesAt });
      assert.deepEqual(await refusal(await post(`${line}\nbytes`, FRAMED)), malformed, String(bytesAt));
    }
    assert.deepEqual(await refusal(await post(`"${"x".repeat(17 * 1024 * 1024)}"`)), [413, "request_too_large"]);
    const line = JSON.stringify({ op: "knock", args: { note: "x".repeat(1024 * 1024) }, bytesAt: ["file"] });
    assert.deepEqual(await refusal(await post(`${line}\nbytes`, FRAMED)), [413, "request_too_large"]);
    assert.deepEqual(await refusal(await ask(PATHS.offered)), malformed);
    const document = "INFO-none";
    const lacking: Readonly<Record<keyof FileAskedOf, readonly object[]>> = {
      original: [
        {},
        { document, file: null },
        { document, confirmed: [] },
        { document, file: null, confirmed: ["no"] },
      ],
      safe_view: [{ item: "x" }, { document }, { document, file: 7 }],
      safe_copy: [{ item: "x" }, { document }],
      waiting_view: [{ document }, { item: null }],
      picture: [{ item: "x", place: {} }, { document }],
      copy: [{ item: "x", copy: "x" }, { document }],
      imported_edition: [{ imported: "x" }, { imported: "x", edition: "1" }, { imported: "x", edition: 0 }],
    };
    for (const [kind, each] of Object.entries(lacking))
      for (const one of each) assert.deepEqual(await refusal(await fileOf(ask, kind, one)), malformed, kind);
    assert.deepEqual(await refusal(await ask(`${PATHS.files}/toString?asked={}`)), [404, "path_unknown"]);
    assert.deepEqual(await refusal(await ask("/api/none")), [404, "path_unknown"]);
    assert.deepEqual(await refusal(await ask("/")), [404, "page_undrawn"]);

    // A file's bytes stand among the arguments where the line says.
    const material = { name: "note.txt", mediaType: "text/plain" };
    const knock = { note: null, contact: null, secret: null };
    const asked = { op: "knock", args: { material, ...knock }, bytesAt: ["material", "file"] };
    const knocked = await told(await post(`${JSON.stringify(asked)}\nThe pier is let.`, FRAMED));
    assert.ok(knocked.ok, JSON.stringify(knocked));
    assert.equal(await state.storage.getAlarm(), null, "nor does a stranger's file set one there");

    // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
    const claimed = await post({ op: "claim", args: { oneTime: CLAIM, handle: "fay", password: PASSWORD } });
    assert.ok((await told(claimed)).ok);
    assert.notEqual(await state.storage.getAlarm(), null, "claimed, it sets one");

    // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
    const entered = await post({ op: "sign_in", args: { handle: "fay", password: PASSWORD } });
    const [set = "", mark = ""] = entered.headers.getSetCookie();
    assert.match(set, /^__Host-civicsmith=[^;]+; Path=\/; Secure; HttpOnly; SameSite=Strict$/u);
    const cookie = set.split(";")[0] ?? "";
    const { value } = (await told(entered)) as unknown as { readonly value: Written<Record<string, unknown>> };
    assert.deepEqual(
      [value.written.member, value.written.session, value.written.browser],
      ["fay", undefined, undefined],
    );
    // canon:cagrsg — Your team's page
    // canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
    const own = { handle: "fay", password: PASSWORD, computer: "own", browser: "one a page chose" };
    const later = await post({ op: "sign_in", args: own }, { cookie: mark.split(";")[0] ?? "" });
    const [kept = "", same = ""] = later.headers.getSetCookie();
    assert.match(kept, /^__Host-civicsmith=.*; Max-Age=2592000$/u, "kept past a closed browser on her own computer");
    assert.match(
      mark,
      /^__Host-civicsmith-browser=csb_[0-9a-f]{64}; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-/u,
    );
    assert.equal(same, mark, "a browser stays known by what it holds");

    // canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
    const asksLink = { op: "issue_reset_link", args: { member: "fay" }, password: PASSWORD };
    const { link } = (
      (await told(await post(asksLink, { cookie }))) as unknown as {
        readonly value: Written<{ readonly link: string }>;
      }
    ).value.written;
    const held = mark.split(";")[0] ?? "";
    const reset = { op: "reset_password", args: { link, password: "short", browser: held.split("=")[1] } };
    assert.deepEqual(
      await refusal(await post(reset)),
      [200, "reset_browser_unknown"],
      "a page can't say what it holds",
    );
    assert.deepEqual(
      await refusal(await post(reset, { cookie: held })),
      [200, "password_weak"],
      "the browser is known",
    );

    // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
    const invite = { op: "invite_member", args: { cover: "Ann", capabilities: [] } };
    assert.deepEqual(await refusal(await post(invite, { cookie })), [200, "password_required"]);
    assert.ok((await told(await post({ ...invite, password: PASSWORD }, { cookie }))).ok);

    const large = JSON.stringify({ op: "own_facts", args: { x: "x".repeat(300 * 1024) } });
    assert.deepEqual(await refusal(await post(large)), [413, "request_too_large"], "of a stranger");
    assert.ok((await told(await post(large, { cookie }))).ok, "of a member");
    const gone = { cookie: `__Host-civicsmith=css_${"0".repeat(64)}` };
    assert.deepEqual(await refusal(await post(large, gone)), [200, "credential_unknown"]);
    const file = "x".repeat(300 * 1024);
    assert.ok((await told(await post(`${JSON.stringify(asked)}\n${file}`, FRAMED))).ok, "a knock's file may be larger");
    const closed = JSON.stringify({ op: "put_upload_part", args: {}, bytesAt: ["bytes"] });
    assert.deepEqual(await refusal(await post(`${closed}\n${file}`, FRAMED)), [413, "request_too_large"]);
    const facts = { op: "own_facts", args: {} };
    assert.ok((await told(await post(facts, { cookie }))).ok);
    assert.ok((await told(await post(facts, { cookie, origin: HOME }))).ok);
    assert.deepEqual(await refusal(await post(facts, { cookie, origin: "https://elsewhere.example" })), [
      403,
      "origin_refused",
    ]);

    // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
    const whole = { document, file: null };
    const unknown: { readonly [Kind in keyof FileAskedOf]: readonly [FileAskedOf[Kind], string] } = {
      original: [{ ...whole, confirmed: ["own_device"] }, "document_unknown"],
      safe_view: [whole, "document_unknown"],
      safe_copy: [whole, "document_unknown"],
      waiting_view: [{ item: document }, "item_unknown"],
      picture: [{ document, place: null }, "document_unknown"],
      copy: [{ document, copy: "0".repeat(64) }, "document_unknown"],
      imported_edition: [{ imported: "IMPT-none", edition: 1 }, "import_unknown"],
    };
    for (const kind of FILE_KINDS) {
      const [one, code] = unknown[kind];
      assert.deepEqual(await refusal(await fileOf(ask, kind, one, { cookie })), [200, code], kind);
    }

    // canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
    // canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
    const zoneOf = async () => {
      const search = {
        query: "pier",
        within: { in: "whole", from: null },
        only: null,
        lanes: null,
        on: null,
        join: null,
      };
      const said = await told(await post({ op: "search", args: { ask: search, after: null, limit: 1 } }, { cookie }));
      return (said as unknown as { readonly value: { readonly zone: string } }).value?.zone;
    };
    assert.equal(await zoneOf(), "America/Los_Angeles", "the zone of the profile chosen at the install");
    assert.ok((await told(await post({ op: "set_team_zone", args: { zone: "America/Denver" } }, { cookie }))).ok);
    assert.equal(await zoneOf(), "America/Denver", "the team's own, once it states one");

    // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
    const stale = await post(facts, { cookie: "__Host-civicsmith=none" });
    assert.match(stale.headers.get("set-cookie") ?? "", /Max-Age=0/u, "a session that stands for nothing is let go");
    assert.equal((await told(stale)).ok, false);
    assert.equal((await told(await post(facts, { authorization: "Bearer none-of-ours" }))).ok, false);
    assert.equal(
      (await told(await post({ op: "enroll", args: { invitation: "x", handle: "bo", password: PASSWORD } }))).ok,
      false,
    );
    const period = (await told(
      await post(
        {
          op: "security_period",
          // A period is widened to whole hours, and one that ends after the present hour is refused.
          args: { from: new Date(Date.now() - 3_600_000).toISOString(), to: new Date().toISOString() },
        },
        { cookie },
      ),
    )) as unknown as { readonly value: { readonly totals: { readonly counts: object } } };
    const none = { signin: 0, rate: 0, handover: 0, through: 0 };
    assert.deepEqual(
      period.value.totals.counts,
      { ...none, signin: 1, credential: 2, total: 3 },
      "the link, the token and the invitation",
    );

    const operator = { authorization: `Bearer ${OPERATOR}` };
    const progress = await told(await post({ op: "restoration_progress", args: {} }, operator));
    assert.equal(progress.ok ? "accepted" : progress.code, "restoration_unbegun");

    // canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
    const page = await ask("/?as=data");
    assert.deepEqual([page.status, page.headers.get("cache-control")], [200, "no-cache"]);
    const etag = page.headers.get("etag") ?? "";
    assert.equal((await ask("/?as=data", { headers: { "if-none-match": etag } })).status, 304);
    assert.deepEqual(await refusal(await post({}, {}, "/?as=data")), malformed);

    const offered = (await told(await ask(PATHS.offered, { method: "POST" }))) as unknown as {
      readonly value: readonly { name: string; classes: string[] }[];
    };
    assert.ok(offered.value.length > 0 && offered.value.every(({ classes }) => classes.includes("stranger")));

    await store.alarm();
    const signedOut = await post({ op: "sign_out", args: {} }, { cookie });
    assert.match(signedOut.headers.get("set-cookie") ?? "", /Max-Age=0/u);
  },

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "while a copy is written every call of the package that puts it back is answered, and no other": async (
    state,
    env,
  ) => {
    type Page = Readonly<Record<"scope" | "owner" | "table" | "index", unknown>>;
    const operator = { authorization: `Bearer ${OPERATOR}` };
    /** Starts the program and returns what calls its ops as the operator, and answers what each looked up or wrote. */
    const calls = async () => {
      const { ask, post } = await started(state, env);
      const call = async (op: string, args: object = {}) => {
        const answered = await told(await post({ op, args }, operator));
        // Each is a request of its own, so what it wrote is stored before the next: all of a copy's pages written in the
        // one call that a test is would be one transaction, longer than the storage gives.
        await state.storage.sync();
        assert.ok(answered.ok, `${op}: ${JSON.stringify(answered)}`);
        const { value } = answered as unknown as { readonly value: Partial<Written<never>> };
        return (value.written ?? value) as never;
      };
      return { ask, post, call };
    };

    const old = await calls();
    const { export: id }: { export: string } = await old.call("begin_export", { reason: "The team is moving." });
    const { tables }: { tables: readonly Page[] } = await old.call("export_progress", { export: id });
    const pages: (Page & { readonly body: string })[] = [];
    for (const { scope, owner, table } of tables)
      for (let index = 0, isLast = false; !isLast; index += 1) {
        const at = { scope, owner, table, index };
        const taken: { body: string; last: boolean } = await old.call("take_export_page", { export: id, ...at });
        pages.push({ ...at, body: taken.body });
        isLast = taken.last;
      }
    for (const scope of ["head", "corpus", "meaning", "project", "published"]) {
      const { body }: { body: string } = await old.call("take_export_markers", { export: id, scope, index: 0 });
      pages.push({ scope, owner: null, table: null, index: 0, body });
    }
    const { manifest }: { manifest: { readonly parts: readonly unknown[] } } = await old.call("make_export_manifest", {
      export: id,
    });
    const parts: string[] = [];
    for (const part of manifest.parts.keys()) {
      const { body }: { body: string } = await old.call("export_manifest_part", { export: id, part });
      parts.push(body);
    }

    await state.storage.deleteAll();
    const { ask, post, call } = await calls();
    const listed = (await told(await ask(PATHS.offered, { method: "POST", headers: operator }))) as unknown as {
      readonly value: readonly { readonly name: string; readonly owner: string }[];
    };
    const own = listed.value.filter(({ owner }) => owner === RESTORE_PACKAGE.name).map(({ name }) => name);
    assert.ok(own.includes("write_source_page"));
    const text = canonicalJson(manifest as unknown as JsonValue);
    await call("begin_restoration", { manifest: text, fingerprint: null, reason: "The team has moved." });
    for (const [part, body] of parts.entries()) await call("give_copy_part", { part, body });
    for (const page of pages) await call("check_copy_page", page);
    for (let verdict: unknown = null; verdict === null; ) ({ verdict } = await call("judge_copy"));

    assert.deepEqual(await refusal(await post({ op: "own_facts", args: {} }, operator)), [503, "being_put_back"]);
    for (const op of own) {
      const [status] = await refusal(await post({ op, args: {} }, operator));
      assert.equal(status, 200, op);
    }
  },

  // canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
  "another team's edition is given to a frame and to a member alone, and a page written here is styled and runs nothing":
    async (state, env) => {
      const instance = await compose(state.storage, settings(env), RELEASE);
      const asked = encodeURIComponent('{"imported":"IMPT-none","edition":1}');
      const said = async (dest: string | null) => {
        const request = new Request(`${HOME}${PATHS.files}/imported_edition?asked=${asked}`);
        if (dest !== null) request.headers.set("sec-fetch-dest", dest);
        return refusal(await answer(instance, RELEASE, request, () => {}));
      };
      for (const dest of ["document", "embed", null])
        assert.deepEqual(await said(dest), [400, "request_malformed"], String(dest));
      assert.deepEqual(await said("iframe"), [200, "not_a_session"]);
      const bytes = new TextEncoder().encode("<style></style>");
      const page = { sha256: sha256(bytes), size: bytes.length, name: "a.html", media: "text/html; charset=utf-8" };
      const policyOf = async (show: "in_page" | "download") => {
        const file = { ...page, show, laterMissing: [], read: async () => ({ ok: true as const, value: bytes }) };
        return (await publicFile(file, {})).headers.get("content-security-policy");
      };
      assert.equal(await policyOf("in_page"), "default-src 'none'; style-src 'unsafe-inline'; sandbox");
      assert.equal(await policyOf("download"), "default-src 'none'; sandbox");
    },

  "each request with no credential, or one that is none, is counted once at every address of the program's own": async (
    state,
    env,
  ) => {
    const instance = await compose(state.storage, settings(env), RELEASE);
    let counted = 0;
    class Noted extends Strangers {
      readonly #repeats: boolean;
      constructor(repeats: boolean) {
        super({ now: () => 0 });
        this.#repeats = repeats;
      }
      override isRepeating(): boolean {
        return this.#repeats;
      }
      override counts(): number {
        counted += 1;
        return 0;
      }
    }
    const file = `${PATHS.files}/safe_view?asked=${encodeURIComponent('{"document":"INFO-none","file":null}')}`;
    const posted = (body: object) => ({
      method: "POST",
      body: JSON.stringify(body),
      headers: { "content-type": "application/json" },
    });
    const each: readonly (readonly [string, RequestInit])[] = [
      [PATHS.ask, posted({ op: "own_facts", args: {} })],
      [PATHS.offered, { method: "POST" }],
      [file, {}],
      [PATHS.signInPage, {}],
      ["/?as=data", {}],
    ];
    for (const repeats of [false, true])
      for (const authorization of [null, "Bearer none-of-ours", `Bearer ${OPERATOR}`])
        for (const [path, init] of each) {
          counted = 0;
          const request = new Request(`${HOME}${path}`, init);
          if (authorization !== null) request.headers.set("authorization", authorization);
          await answer({ ...instance, strangers: new Noted(repeats) }, RELEASE, request, () => {});
          const isNone = path.startsWith("/api/") && authorization !== `Bearer ${OPERATOR}`;
          assert.equal(counted, isNone ? 1 : 0, `${path} ${authorization} ${repeats}`);
        }
  },

  // canon:vm9by6 — The ancestors: every question and project reached upward by basis legs and citations, to a depth of six
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a document's task reaches a member's feed under the questions that rest on it": async (state, env) => {
    const { post, store, fay, enter, does, bring } = await member(state, env);
    const { document, isRead } = await bring(
      "minutes.txt",
      "The Board approved the lease for $240,000.\n\nA lease over $250,000 is put to a vote.\n\nHarbor Freight asked for the lease.\n",
    );
    // Nothing cites a file before it is scanned and read, which takes as many firings as it takes.
    for (let fired = 0; fired < 100 && !(await isRead()); fired += 1) {
      await store.alarm();
      await passes(100);
    }
    const asks = { project: null, about: [], requirement: null, acknowledged: [], drafted: null };
    const ask = async (question: string, project: string | null = null) =>
      (await does<{ question: string }>("open_question", { question, ...asks, project })).question;
    const cite = (question: string, rests: object) =>
      does("cite_leg", {
        question,
        rests,
        role: "supports",
        stated: { capture: null, connection: null },
        hunch: false,
        note: null,
        drafted: null,
        limited: false,
      });
    const below = await ask("Was the lease put to a vote?");
    const above = await ask("Did the Board keep to its own rules?");
    await cite(below, { document, place: null });
    await cite(above, { target: { kind: "inquiry", inquiry: below } });
    // A question in a project of fay's that nobody else can see rests on the document too.
    const { project } = await does<{ project: string }>("create_project", { name: "Mine", sight: null });
    const kept = await ask("Who gave me this?", project);
    await cite(kept, { document, place: null });
    const { secret } = await does<{ secret: string }>("invite_member", { cover: "Bo", capabilities: ["contribute"] });
    assert.ok(
      (await told(await post({ op: "enroll", args: { invitation: secret, handle: "bo", password: PASSWORD } }))).ok,
    );
    type Homes = {
      readonly cases: readonly { readonly id: string; readonly title: string; readonly depth: number }[];
      readonly unknown: readonly string[];
    };
    const homes = async (cookie: string) => {
      const asked = { order: "usual", class: "to_do", after: null, limit: 10 };
      const { items } = await does<{ items: readonly { subject: object; homes: Homes }[] }>(
        "read_feed",
        asked,
        null,
        cookie,
      );
      const [item, ...others] = items;
      assert.deepEqual([item?.subject, others], [{ kind: "document", id: document, title: "minutes.txt" }, []]);
      const { cases = [], unknown = [] } = item?.homes ?? {};
      return { cases: cases.map(({ id, title, depth }) => [id, title, depth]).sort(), unknown };
    };
    const open = [
      [below, "Was the lease put to a vote?", 1],
      [above, "Did the Board keep to its own rules?", 2],
    ];
    // The founder is given no task, so with no other administrator it is anybody's.
    assert.deepEqual(await homes(await enter("bo")), { cases: [...open].sort(), unknown: ["out_of_sight"] });
    assert.deepEqual(await homes(fay), { cases: [...open, [kept, "Who gave me this?", 1]].sort(), unknown: [] });
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a passage goes from a letter that the team sent once its own document is expunged": async (state, env) => {
    const { does, bring } = await member(state, env);
    const passage = "No lease was published in May.";
    const source = await bring("minutes.txt", passage);
    const letter = await bring("letter.txt", `What you did: ${passage} Please publish it.`);
    const { entity } = await does<{ entity: string }>("create_entity", {
      ...{ kind: "office", label: "Office of the Harbor Clerk", aliases: [] },
    });
    const words = (text: string) => ({ words: text, drafted: null });
    const { action } = await does<{ action: { action: string } }>("create_action", {
      ...{ project: null, kind: "records_request", name: words("The lease of the pier"), asks: null, rests: [] },
      ...{ to: { is: "office", office: entity }, claimsBreach: false, override: null, replyOwed: null },
      ...{ follows: null, forStep: null },
    });
    const { text } = await does<{ text: { text: string; seen: string } }>("prepare_text", {
      ...{ action: action.action, purpose: { for: "action" } },
      states: {
        ...{ words: words("Please publish the lease."), fills: {}, marks: [], language: "en" },
        ...{ namesBallot: false, answerBy: null, given: null },
      },
    });
    await does("approve_text", { text: text.text, seen: text.seen, credit: { level: "team" } });
    await does("record_text_sent", {
      ...{ text: text.text, version: 1, document: letter.document },
      sent: {
        ...{ at: { value: "2026-05-20", precision: "day", zone: "America/Los_Angeles" }, by: "email", stage: null },
        ...{ spokenBy: null, answers: null, receipt: null, next: null },
      },
    });
    await does("expunge_document", {
      ...{ document: source.document, ground: { ground: "confidential" }, reason: "It names a child." },
    });

    // As `slice/filings` asks it, of the program started over what the members did.
    const { withholding, whole, admitWhole } = await compose(state.storage, settings(env), RELEASE);
    await admitWhole();
    const going = {
      document: letter.document,
      words: ["What you did: ", { of: source.document }, " Please publish it."],
    };
    const gone = await removePassage(withholding, whole(), going as never);
    assert.equal(gone.ok ? gone.value.removed : gone.code, "now");
  },

  // canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "an office is part of a city between the days of two lists, one of them read of an office since corrected to it":
    async (state, env) => {
      const { store, does, bring } = await member(state, env);
      const entity = async (kind: string, label: string) =>
        (await does<{ entity: string }>("create_entity", { kind, label, aliases: [] })).entity;
      const [port, former, city] = [
        await entity("office", "Port of Ellery"),
        await entity("office", "Ellery port office"),
        await entity("body", "Port Ellery"),
      ];
      const line = async (from: string, basis: object) =>
        (
          await does<{ line: string }>("record_line", {
            ...{ kind: "part_of", from, to: city, role: null, capacity: null, title: null },
            ...{ valid: { valid: { from: null, to: null } }, basis },
          })
        ).line;
      const listed = async (office: string, day: string) => {
        const { document, isRead } = await bring(`${day}.txt`, `Departments of the city, issued ${day}: the port.\n`);
        for (let fired = 0; fired < 100 && !(await isRead()); fired += 1) {
          await store.alarm();
          await passes(100);
        }
        const passage = { document, extent: { kind: "document", ref: "the whole document" } };
        await does("ask_for_date", { passage, kind: "issued", value: day, method: "read" });
        return line(office, { passage });
      };
      const lists = [await listed(former, "2018-06-01"), await listed(port, "2022-06-01")];
      const told = await line(port, { testimony: { author: "fay", statement: "The port is a city department." } });
      await does("correct_office", { office: former, to: port });

      // No screen asks this yet, so it is asked of the program started over what the member did.
      const { bindings, whole, admitWhole } = await compose(state.storage, settings(env), RELEASE);
      await admitWhole();
      const above = (date: string) => {
        const said = bodiesAbove(bindings, whole(), { body: port as never, date });
        return said.ok ? said.value.above.map(({ body, part, lines }) => [body, part, [...lines].sort()]) : said.code;
      };
      assert.deepEqual(above("2020-06-01"), [[city, "yes", [...lists].sort()]]);
      assert.deepEqual(above("2023-06-01"), [[city, "not_known", [...lists, told].sort()]]);
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
  "with no AI connected, work asked for stands in the queue of the member who asked, who does it by hand and marks it done, or of whoever joined its project and has it":
    async (state, env) => {
      const { post, fay, enter, store, does, bring } = await member(state, env);
      const { document, isRead } = await bring("lease.txt", "The Board approved the lease for $240,000.\n");
      for (let fired = 0; fired < 100 && !(await isRead()); fired += 1) {
        await store.alarm();
        await passes(100);
      }
      const { project } = await does<{ project: string }>("create_project", { name: "The pier", sight: null });
      const none = { about: [], requirement: null, acknowledged: [], drafted: null };
      const { question } = await does<{ question: string }>("open_question", {
        ...{ question: "Who let the pier?", project, ...none },
      });
      const { draft } = await does<{ draft: string }>("start_case_draft", { project, case: null, title: "The pier" });
      const source = { name: "The lease policy", address: null, retrieved: null, sha256: null };
      const title = { words: "The way to a vote", drafted: null };
      const matters = [{ about: { question, infraction: true }, arose: null }];
      const { plan, seen } = (
        await does<{ plan: { plan: string; seen: string } }>("open_plan", { project, title, matters })
      ).plan;
      // Each is pressed as its page presses it, and answered with the sentence, the thing and the words it is told by.
      const presses: readonly (readonly [op: string, args: object, told: readonly (string | null)[]])[] = [
        ["ask_for_steps", { over: "question", id: question }, ["next_step", question, null]],
        ["ask_for_steps", { over: "project", id: project }, ["next_step", project, null]],
        ["ask_for_hypotheses", { question }, ["hypotheses", question, null]],
        ["ask_for_versions", { question }, ["versions", question, null]],
        ["ask_for_drafting", { project, draft, is: "flags" }, ["drafting", draft, null]],
        ["ask_for_reading", { document, part: null, seeks: "names", for: null }, ["reading", document, null]],
        ["ask_for_follow", { want: "New leases", project }, ["follow", project, "New leases"]],
        [
          "ask_for_standing",
          { gather: "The minutes", of: "request", project: null },
          ["gathering", "standing_intent", "The minutes"],
        ],
        [
          "ask_for_wizard_script",
          { wish: "To bring a lease in", from: null },
          ["script", "wizard_script", "To bring a lease in"],
        ],
        [
          "ask_for_policy_reading",
          { text: "Leases are put to a vote.", source, project },
          ["policy", project, source.name],
        ],
        ["ask_for_theories", { project, about: [{ question }] }, ["theories", project, null]],
        ["ask_for_options", { plan }, ["plan_options", plan, null]],
      ];
      type Told = {
        readonly id: string;
        readonly kind: string;
        readonly subject: { readonly id: string };
        readonly summary: { readonly code: string; readonly values: { readonly words?: string | null } };
        readonly detail: { readonly code: string };
        readonly options: readonly { readonly op: { readonly name: string } }[];
      };
      const queue = async (whose?: string, of = "work_asked") => {
        const asked = { order: "usual", class: null, after: null, limit: 100 };
        const { items } = await does<{ items: readonly Told[] }>("read_feed", asked, null, whose);
        return items.filter(({ kind }) => kind === of);
      };
      for (const [op, args] of presses) assert.ok(await does(op, args), op);
      const waiting = await queue();
      const inOrder = (all: readonly (readonly unknown[])[]) => all.map((one) => JSON.stringify(one)).sort();
      assert.deepEqual(
        inOrder(
          waiting.map(({ subject, summary, detail }) => [summary.code, subject.id, summary.values.words, detail.code]),
        ),
        inOrder(presses.map(([, , told]) => [...told, told[0]])),
      );

      const offers = (name: string) =>
        waiting.filter(({ options }) => options.some(({ op }) => op.name === name)).map(({ id }) => id);
      assert.deepEqual(offers("start_assistant_on"), [], "nothing offers an assistant that isn't there");

      const place = { on: "questions", questions: [question] };
      const step = { work: "Ask the clerk for the lease", place, project: null, day: null, apart: [], start: false };
      assert.ok(await does("plan_step", step));
      const isIt = ({ summary, subject }: Told) => summary.code === "next_step" && subject.id === question;
      const item = waiting.find(isIt)?.id ?? assert.fail("what was asked is not in the queue");
      const [done] = await does<{ outcome: { ok: boolean } }[]>("mark_items_done", { items: [item] });
      assert.equal(done?.outcome.ok, true);
      assert.equal((await queue()).length, presses.length - 1);
      const { resolved } = await does<{ resolved: { item: string }[] }>("recently_resolved", {});
      assert.deepEqual(
        resolved.map((one) => one.item),
        [item],
      );
      const reason = { words: "It went to a vote.", drafted: null };
      await does("close_plan", { plan, seen, reason, differently: null });
      const closed = (await queue()).find(({ subject }) => subject.id === plan);
      assert.deepEqual([closed?.summary.code, closed?.detail.code], ["plan_options", "plan_closed"]);

      // A member who joins the project is told of all that concerns it, and each can be passed to them.
      const { secret } = await does<{ secret: string }>("invite_member", { cover: "Bo", capabilities: ["contribute"] });
      const enrolled = await post({ op: "enroll", args: { invitation: secret, handle: "bo", password: PASSWORD } });
      assert.ok((await told(enrolled)).ok);
      const bo = await enter("bo");
      const shared = offers("forward_asked").filter((id) => id !== item && id !== closed?.id);
      const pass = async (id: string) => {
        const args = { item: id, to: "bo" };
        const said = await told(await post({ op: "forward_asked", args, password: PASSWORD }, { cookie: fay }));
        return said.ok ? "passed" : said.code;
      };
      const [first = assert.fail("nothing is shared"), ...others] = shared;
      assert.equal(await pass(first), "asked_recipient_unfit");
      await does("invite_to_project", { project, member: "bo" });
      await does("join_project", { project }, null, bo);
      const requestOf = (id: string) => id.slice(id.indexOf(":"));
      const toTake = (await queue(bo, "work_to_take")).map(({ id }) => requestOf(id)).sort();
      assert.deepEqual([shared.length, toTake], [7, shared.map(requestOf).sort()]);
      await does("take_asked", { item: first }, null, bo);
      assert.equal(await pass(first), "asked_taken");
      for (const id of others) assert.equal(await pass(id), "passed", id);
      assert.deepEqual((await queue(bo)).map(({ id }) => id).sort(), [...shared].sort());
      assert.equal((await queue()).length, presses.length - 1 - shared.length);

      // Two papers that disagree, one limited to that project and one to another, which bo isn't in: a request on the two
      // names both papers by their pair alone, and bo is told nothing of it until he is in both.
      const memo = await bring("memo.txt", "The Board never voted on the lease.\n");
      for (let fired = 0; fired < 100 && !(await memo.isRead()); fired += 1) {
        await store.alarm();
        await passes(100);
      }
      const other = (await does<{ project: string }>("create_project", { name: "Kept apart", sight: "hidden" }))
        .project;
      const side = async (one: string, limitedTo: string) => {
        const { address } = await does<{ address: string }>("mark_citable", {
          document: one,
          place: null,
          quote: null,
        });
        await does("limit_to_projects", { documents: [one], projects: [limitedTo], reason: "It was in confidence." });
        return { passage: { document: one, address } };
      };
      const sides = { a: await side(document, project), b: await side(memo.document, other) };
      const { candidate } = await does<{ candidate: string }>("flag_candidate", { ...sides, reason: "Both can't be." });
      await does("ask_for_respects", { candidate });
      const pair = (await queue()).find(({ subject }) => subject.id === candidate) ?? assert.fail("nothing is asked");
      const ofPair = async () => (await queue(bo, "work_to_take")).filter(({ subject }) => subject.id === candidate);
      assert.deepEqual(await ofPair(), []);
      assert.equal(await pass(pair.id), "asked_recipient_unfit");
      await does("invite_to_project", { project: other, member: "bo" });
      await does("join_project", { project: other }, null, bo);
      assert.deepEqual(
        (await ofPair()).map(({ summary }) => summary.code),
        ["by_respects"],
      );
      assert.equal(await pass(pair.id), "passed");
    },

  // canon:yjtmcf — Watch mark
  // canon:25nyjs — A watch mark is read back only to the member who set it
  // canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
  "a question is marked and flagged, and a change of its words is told to the member who marked it alone": async (
    state,
    env,
  ) => {
    const { post } = await started(state, env, { CLAIM, PROFILES: '["oakland-alameda"]' });
    const enter = async (handle: string): Promise<string> => {
      const entered = await post({ op: "sign_in", args: { handle, password: PASSWORD } });
      return entered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
    };
    const does = async <T>(cookie: string, op: string, args: object): Promise<T> => {
      const said = await told(await post({ op, args, password: PASSWORD }, { cookie }));
      assert.ok(said.ok, `${op}: ${JSON.stringify(said)}`);
      const value = said.value as { readonly written?: unknown };
      return (value.written ?? value) as T;
    };
    assert.ok(
      (await told(await post({ op: "claim", args: { oneTime: CLAIM, handle: "fay", password: PASSWORD } }))).ok,
    );
    const fay = await enter("fay");
    await does(fay, "record_team", { team: "harbor-watch" });
    const { secret } = await does<{ secret: string }>(fay, "invite_member", {
      cover: "Bo",
      capabilities: ["contribute"],
    });
    const enrolled = await post({ op: "enroll", args: { invitation: secret, handle: "bo", password: PASSWORD } });
    assert.ok((await told(enrolled)).ok);
    const bo = await enter("bo");

    const { project } = await does<{ project: string }>(fay, "create_project", { name: "Mine", sight: null });
    const ask = async (question: string, project: string | null) => {
      const asks = { project, about: [], requirement: null, acknowledged: [], drafted: null };
      return does<{ question: string; seen: string }>(fay, "open_question", { question, ...asks });
    };
    const { question, seen } = await ask("Was the lease put to a vote?", null);
    const kept = await ask("Who gave me this?", project);
    const item = { kind: "question", id: question };
    await does(fay, "mark_watched", { item, on: true });
    await does(fay, "flag_second_look", { item, note: "Look at the minutes." });
    const hidden = { kind: "question", id: kept.question };
    for (const [op, more] of [
      ["mark_watched", { on: true }],
      ["flag_second_look", { note: "Look." }],
    ] as const) {
      const refused = await post({ op, args: { item: hidden, ...more } }, { cookie: bo });
      assert.equal((await refusal(refused))[1], "item_unknown");
    }

    // A change is told where it came after the mark.
    await passes(10);
    const words = "Was the lease ever put to a vote?";
    await does(bo, "reword_question", {
      question,
      seen,
      words,
      reason: "Any vote.",
      acknowledged: [],
      drafted: null,
    });
    const noticed = async (cookie: string) => {
      const asked = { order: "usual", class: "noticed", after: null, limit: 10 };
      const { items } = await does<{ items: readonly { subject: { id: string }; summary: { code: string } }[] }>(
        cookie,
        "read_feed",
        asked,
      );
      const own = items.filter(({ subject }) => subject.id === question);
      return own.map(({ subject, summary }) => [subject, summary.code]);
    };
    assert.deepEqual(await noticed(fay), [[{ ...item, title: words }, "words_changed"]]);
    assert.deepEqual(await noticed(bo), []);
  },

  // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
  // canon:m3nb22 — A count is a disclosure
  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "a name read in limited material, but that of a government, tells its holder alone of a discoverable project's question, and of no hidden one":
    async (state, env) => {
      const { post, store } = await started(state, env, {
        CLAIM,
        PROFILES: '["oakland-alameda"]',
        FILE_SCANNER: { fetch: findingNothing } as never,
      });
      const enter = async (handle: string): Promise<string> => {
        const entered = await post({ op: "sign_in", args: { handle, password: PASSWORD } });
        return entered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
      };
      const does = async <T>(cookie: string, op: string, args: object, file: string | null = null): Promise<T> => {
        const line = JSON.stringify({ op, args, password: PASSWORD, ...(file === null ? {} : { bytesAt: ["bytes"] }) });
        const said = await told(
          file === null ? await post(line, { cookie }) : await post(`${line}\n${file}`, { ...FRAMED, cookie }),
        );
        assert.ok(said.ok, `${op}: ${JSON.stringify(said)}`);
        const value = said.value as { readonly written?: unknown } | null;
        return (value?.written ?? value) as T;
      };
      const claim = { oneTime: CLAIM, handle: "fay", password: PASSWORD };
      assert.ok((await told(await post({ op: "claim", args: claim }))).ok);
      const fay = await enter("fay");
      await does(fay, "record_team", { team: "harbor-watch" });
      const capabilities = ["contribute", "create_projects"];
      const { secret } = await does<{ secret: string }>(fay, "invite_member", { cover: "Bo", capabilities });
      const enrolled = await post({ op: "enroll", args: { invitation: secret, handle: "bo", password: PASSWORD } });
      assert.ok((await told(enrolled)).ok);
      const bo = await enter("bo");

      const project = async (cookie: string, name: string, sight: string) =>
        (await does<{ project: string }>(cookie, "create_project", { name, sight })).project;
      const dues = await project(fay, "Dues", "discoverable");
      const secrets = await project(fay, "Nobody hears of this", "hidden");
      const mine = await project(bo, "Bo's own hidden one", "hidden");
      const tips = await project(bo, "Tips", "discoverable");
      const named = async (kind: string, label: string) =>
        (await does<{ entity: string }>(fay, "create_entity", { kind, label, aliases: [] })).entity;
      const entity = await named("office", "Harbor Clerk");
      const city = await named("institution", "City of Oakland");
      const port = await named("institution", "Harbor Port District");
      const court = await named("institution", "Harbor Superior Court");
      const supreme = await named("institution", "Supreme Court of California");
      const paving = await named("institution", "Acme Paving");
      for (const one of [port, court, supreme])
        await does(fay, "set_sector", { entity: one, sector: "government", basis: null });
      const asks = { project: null, about: [{ entity }], requirement: null, acknowledged: [], drafted: null };
      const asked = "Who signed the lease?";
      const { question } = await does<{ question: string }>(fay, "open_question", { question: asked, ...asks });
      await does(fay, "draw_on_question", { project: secrets, question });
      await does(bo, "draw_on_question", { project: mine, question });

      const bytes =
        "I saw the Harbor Clerk sign it.\nThe City of Oakland, the Harbor Port District, the Harbor Superior Court, the Supreme Court of California and Acme Paving were told.\n";
      const { upload } = await does<{ upload: string }>(bo, "begin_upload", {
        sha256: createHash("sha256").update(bytes).digest("hex"),
        bytes: bytes.length,
        name: "letter.txt",
        mediaType: null,
        arrival: { came: "given", from: "a clerk at the counter", where: null },
        evidence: "document",
        letter: "B",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        limitedTo: null,
      });
      await does(bo, "put_upload_part", { upload, index: 0 }, bytes);
      const { document } = await does<{ document: string }>(bo, "finish_upload", { upload });
      const until = async (isSo: () => Promise<boolean>) => {
        for (let fired = 0; fired < 100 && !(await isSo()); fired += 1) {
          await store.alarm();
          await passes(100);
        }
        assert.ok(await isSo());
      };
      // It is limited once it is read, since names are looked for once a day.
      await until(async () => {
        const { state } = await does<{ state: { text: string; complete?: string } }>(bo, "text_of", { document });
        return state.text === "read" && state.complete === "whole";
      });
      await does(bo, "limit_to_projects", { documents: [document], projects: [tips], reason: "It was in confidence." });

      type Said = { readonly code: string; readonly values: Readonly<Record<string, unknown>> };
      type Item = {
        readonly kind: string;
        readonly instances: readonly { readonly id: string }[];
        readonly summary: Said;
        readonly detail: Said;
      };
      const noticed = async (cookie: string) => {
        const args = { order: "usual", class: "noticed", after: null, limit: 50 };
        const { items } = await does<{ items: readonly Item[] }>(cookie, "read_feed", args);
        return items
          .filter(({ kind }) => kind === "limited_bears")
          .map(({ instances, summary, detail }) => [
            instances.map(({ id }) => id),
            summary.values,
            detail.code,
            detail.values,
          ]);
      };
      const bearings = (cookie: string) => does<readonly object[]>(cookie, "limited_bearings", { document });
      // While hidden projects alone draw on it, nothing is told, though what the document names is looked through.
      for (let fired = 0; fired < 10; fired += 1) {
        await store.alarm();
        await passes(100);
      }
      assert.deepEqual([await noticed(bo), await bearings(bo)], [[], []]);
      await does(fay, "draw_on_question", { project: dues, question });
      await until(async () => (await noticed(bo)).length > 0);
      assert.deepEqual(await noticed(bo), [
        [[document], { question: asked, projects: "Dues" }, "named_there", { names: "Harbor Clerk" }],
      ]);
      const projects = [{ project: dues, name: "Dues" }];
      assert.deepEqual(await bearings(bo), [{ question, words: asked, projects }]);
      assert.deepEqual([await noticed(fay), await bearings(fay)], [[], []]);

      // No AI is tested for looking through it by itself, so none is asked, nothing is laid out for one and its consumer
      // never ran, days on too; and nobody but the holder is answered anything.
      const look = (cookie: string) => does<object | null>(cookie, "limited_look", { document });
      assert.deepEqual([await look(bo), await look(fay)], [{ looks: "on", read: null, bears: [], not: [] }, null]);
      const rowsOf = (table: string) => state.storage.sql.exec(`SELECT * FROM ${table}`).toArray();
      for (const table of [
        "corpus__slice_watches__beside",
        "corpus__slice_watches__reading",
        "head__slice_ai_use__ai_call",
        "head__slice_ai_use__use_hold",
      ])
        assert.deepEqual(rowsOf(table), [], table);
      const { began } = (await state.storage.get("store:scheduler-memory")) as {
        began: Readonly<Record<string, number>>;
      };
      assert.deepEqual(["limited-named" in began, "limited-read" in began], [true, false]);

      // Beside an office it doesn't name, a company's name tells, and a government's doesn't: neither the city's, which the
      // place's profile names, nor that of one whose sector says so. A court is told by the profile, or by a case held in it.
      const attorney = await named("office", "Harbor Attorney");
      const about: Record<string, string> = {};
      for (const [name, one] of Object.entries({ city, port, court, supreme, paving })) {
        const words = { ...asks, question: `Who told ${name}?`, about: [{ entity: one }, { entity: attorney }] };
        const { question } = await does<{ question: string }>(fay, "open_question", words);
        await does(fay, "draw_on_question", { project: dues, question });
        about[question] = name;
      }
      const telling = async () =>
        (await does<readonly { readonly question: string }[]>(bo, "limited_bearings", { document }))
          .flatMap(({ question }) => about[question] ?? [])
          .sort();
      // Who draws on a question is gathered as the alarm fires.
      const isDrawn = async (question: string) =>
        (await does<{ items: readonly object[] }>(bo, "drawings_of", { question, after: null, limit: 10 })).items
          .length > 0;
      await until(async () => (await Promise.all(Object.keys(about).map(isDrawn))).every(Boolean));
      assert.deepEqual(await telling(), ["paving", "supreme"]);
      const held = {
        ...{ forum: court, number: "RG-1", kind: "civil", description: "A lease in dispute", caption: null },
        ...{ proceeding: await named("proceeding", "The lease case"), reason: "It is on the docket." },
      };
      await does(fay, "register_proceeding", held);
      assert.deepEqual(await telling(), ["court", "paving", "supreme"]);
    },

  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "a register that a member names at the federal commission's site is under the federal limit, whatever the team's profiles state":
    async (state, env) => {
      const { post } = await started(state, env, { CLAIM, PROFILES: '["oakland-alameda"]' });
      assert.ok(
        (await told(await post({ op: "claim", args: { oneTime: CLAIM, handle: "fay", password: PASSWORD } }))).ok,
      );
      const entered = await post({ op: "sign_in", args: { handle: "fay", password: PASSWORD } });
      const cookie = entered.headers.getSetCookie()[0]?.split(";")[0] ?? "";
      assert.ok(
        (await told(await post({ op: "record_team", args: { team: "harbor-watch" }, password: PASSWORD }, { cookie })))
          .ok,
      );
      const limitAt = async (host: string) => {
        const args = {
          kind: "campaign_finance",
          name: `Contributions at ${host}`,
          source: "A commission",
          address: `https://${host}/data/`,
          access: "open",
          useLimit: null,
          read: null,
        };
        const said = await told(await post({ op: "name_register", args, password: PASSWORD }, { cookie }));
        assert.ok(said.ok, JSON.stringify(said));
        return (said.value as Written<{ readonly useLimit: { readonly law: string } | null }>).written.useLimit;
      };
      assert.match((await limitAt("www.fec.gov"))?.law ?? "", /30111\(a\)\(4\)/u);
      assert.equal(await limitAt("filings.example.org"), null);
    },

  // canon:krb8v7 — A published case is revised only as a new edition
  "a published file is given with the cases of which something later may be missing, and without the header where none is":
    async () => {
      const bytes = new TextEncoder().encode("a published text");
      const given = async (laterMissing: readonly string[]) => {
        const read = async () => ({ ok: true as const, value: bytes });
        const file = { size: bytes.length, name: "a.txt", media: "text/plain", show: "in_page", laterMissing, read };
        const said = await publicFile(file as unknown as Parameters<typeof publicFile>[0], { etag: '"t"' });
        assert.deepEqual([await said.text(), said.headers.get("etag")], ["a published text", '"t"']);
        return said.headers.get("civicsmith-later-missing");
      };
      assert.deepEqual([await given(["one", "two"]), await given([])], ["one, two", null]);
    },

  "a program missing what it needs to start says so to every request, and changes nothing": async (state, env) => {
    const { ask, post } = await started(state, env, { SOURCE_KEY: "short" });
    assert.deepEqual(await refusal(await ask("/")), [503, "not_started"]);
    assert.deepEqual(await refusal(await post({ op: "own_facts", args: {} })), [503, "not_started"]);
    assert.equal(await state.storage.getAlarm(), null);
    const none = { ...settings(env), STORE: undefined };
    assert.deepEqual(await refusal(await worker.fetch(new Request(HOME), none)), [503, "not_started"]);
    await assert.rejects(worker.scheduled(null, none));
    for (const SEAL_KEY of ["short", "", undefined]) {
      const lost = await started(state, env, { SEAL_KEY } as Partial<Installed>);
      assert.deepEqual(await refusal(await lost.ask("/")), [503, "not_started"], `a seal key ${SEAL_KEY}`);
    }
  },

  // canon:446hnh — At a start the instance reconciles the alarm from durable state
  "a start that failed for a reason that passed is tried again, and an alarm that comes meanwhile is not taken as run":
    async (state, env) => {
      let isAway = true;
      const storage = new Proxy(state.storage, {
        get(of, name) {
          const held: unknown = Reflect.get(of, name, of);
          if (name === "sync" && isAway) return async () => Promise.reject(new Error("the storage was away"));
          return typeof held === "function" ? held.bind(of) : held;
        },
      });
      const { ask, store } = await started(state, env, { CLAIM }, storage);
      assert.deepEqual(await refusal(await ask("/?as=data")), [503, "not_started"]);
      await assert.rejects(store.alarm(), "so that the platform fires it again");
      isAway = false;
      assert.deepEqual(await refusal(await ask("/?as=data")), [503, "not_started"], "not at once");
      await passes(10_500);
      const both = await Promise.all([ask("/?as=data"), ask("/?as=data")]);
      assert.deepEqual(
        both.map(({ status }) => status),
        [200, 200],
      );
      await store.alarm();
    },

  // canon:8v5qqb — The watchdog, and healing the alarm on a request
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "the alarm is healed after every request, one that failed and one that came just before the last healing among them":
    async (state, env) => {
      const { ask, post, store } = await started(state, env, { CLAIM });
      const claimed = await post({ op: "claim", args: { oneTime: CLAIM, handle: "fay", password: PASSWORD } });
      assert.ok((await told(claimed)).ok);
      // What is due now is done, so that the alarm set from here on is one still to come, which stands to be seen.
      await store.alarm();
      const lost = () => state.storage.deleteAlarm();
      const isHealed = async () => {
        for (let waited = 0; waited < 12_000; waited += 250) {
          if ((await state.storage.getAlarm()) !== null) return true;
          await passes(250);
        }
        return false;
      };

      // The second is healed for at once; the third is not, nor by the healing due 5.5 seconds after the first.
      await passes(5_150);
      await ask("/?as=data");
      await passes(100);
      await ask("/?as=data");
      await lost();
      assert.ok(await isHealed(), "what the last request left is looked for");

      const cut = new ReadableStream({ pull: (to) => to.error(new Error("the caller went away")) });
      const headers = { "content-type": "application/json" };
      const failed = ask(PATHS.ask, { method: "POST", headers, body: cut });
      assert.deepEqual(await refusal(await failed), [500, "failed"]);
      await lost();
      assert.ok(await isHealed(), "what was asked may have been done");

      // canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
      const hours = (count: number) => Date.now() + count * 3_600_000;
      await state.storage.setAlarm(hours(24));
      const wrong = await post({ op: "sign_in", args: { handle: "fay", password: "not her password at all" } });
      assert.equal((await told(wrong)).ok, false);
      assert.ok(((await state.storage.getAlarm()) ?? Infinity) <= hours(1), "a refused attempt is settled in the hour");
    },

  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  // canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
  "the assistant's worker is answered at the entrypoint of its own, and nobody at the team's address": async (
    state,
    env,
  ) => {
    const { ask, installed } = await started(state, env);
    const next = {
      method: "POST",
      body: JSON.stringify({ held: { run: "no-run", segment: "one", bearer: "none" }, did: null }),
    };
    const said = await AssistantDesk.fetch(new Request("https://desk/next", next), installed);
    assert.deepEqual(await said.json(), { desk: { halt: true } });
    const outside = await ask("/next", next);
    assert.deepEqual(await refusal(outside), [404, "path_unknown"]);
  },

  "the entry gives the object what the platform says of a caller and never what the caller says, and pages to the interface":
    async (_, env) => {
      const seen: Request[] = [];
      const object = {
        fetch: async (request: Request) => {
          seen.push(request);
          return new Response("the object");
        },
      };
      const page = { headers: { "content-type": "text/html", "referrer-policy": "unsafe-url" } };
      const ASSETS = { fetch: async () => new Response("the interface", page) };
      const installed = settings(env, { STORE: holding(object), ASSETS });
      const ask = async (path: string, headers = {}) =>
        (await worker.fetch(new Request(`${HOME}${path}`, { headers }), installed)).text();
      const forged = {
        "civicsmith-source": "198.51.100.9",
        "civicsmith-country": "ZZ",
        "cf-connecting-ip": "203.0.113.7",
      };
      assert.equal(await ask("/api/offered", forged), "the object");
      assert.deepEqual(
        ["civicsmith-source", "civicsmith-country"].map((name) => seen[0]?.headers.get(name)),
        ["203.0.113.7", null],
      );
      const answered = await Promise.all(
        ["/", "/questions/7", "/public/cases", "/public/cases?as=data", `/public/files/${"a".repeat(64)}`].map((path) =>
          ask(path),
        ),
      );
      assert.deepEqual(answered, ["the interface", "the interface", "the interface", "the object", "the object"]);
      const { headers } = await worker.fetch(new Request(`${HOME}/`), installed);
      const policy = headers.get("content-security-policy") ?? "";
      for (const held of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "frame-ancestors 'none'"])
        assert.ok(policy.split("; ").includes(held), held);
      assert.doesNotMatch(policy, /unsafe|https?:|\*/u);
      // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
      const formsTo = async (keyholder: object) => {
        const page = await worker.fetch(new Request(`${HOME}/`), { ...installed, ...keyholder } as typeof installed);
        return page.headers
          .get("content-security-policy")
          ?.split("; ")
          .find((one) => one.startsWith("form-action"));
      };
      const [KEYHOLDER, KEYHOLDER_ADDRESS] = [{}, "https://keys.example.org"];
      assert.deepEqual(
        await Promise.all(
          [
            { KEYHOLDER, KEYHOLDER_ADDRESS },
            { KEYHOLDER, KEYHOLDER_ADDRESS: "https://*.example.org" },
            { KEYHOLDER, KEYHOLDER_ADDRESS: `${KEYHOLDER_ADDRESS};sandbox` },
            { KEYHOLDER: undefined, KEYHOLDER_ADDRESS },
          ].map(formsTo),
        ),
        [`form-action 'self' ${KEYHOLDER_ADDRESS}`, ...Array(3).fill("form-action 'none'")],
        "a page sends a form to the keyholder alone, and only where the installation names one",
      );
      assert.deepEqual(
        ["content-type", "x-content-type-options", "x-frame-options", "referrer-policy"].map((name) =>
          headers.get(name),
        ),
        ["text/html", "nosniff", "DENY", "no-referrer"],
      );
      // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
      const give = await worker.fetch(new Request(`${HOME}/give?tool=1`), installed);
      assert.deepEqual(
        [headers, give.headers].map((of) => of.get("cross-origin-opener-policy")),
        ["same-origin", "unsafe-none"],
        "the page the browser tool opens keeps its link to it",
      );
      assert.match(headers.get("strict-transport-security") ?? "", /^max-age=\d{8,}$/u);

      // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
      const broken = { fetch: async () => Promise.reject(new Error("Dear Ann,\n    at home I keep the lease")) };
      const [logged, error] = [[] as string[], console.error];
      console.error = (line: string) => void logged.push(line);
      try {
        const lost = await worker.fetch(new Request(`${HOME}/api/offered`), settings(env, { STORE: holding(broken) }));
        assert.deepEqual(await refusal(lost), [500, "failed"]);
      } finally {
        console.error = error;
      }
      const { event, path, at } = JSON.parse(logged.join()) as { event: string; path: string; at: string[] };
      assert.deepEqual([event, path, at.length > 0], ["object_unreached", "/api/offered", true]);
      assert.ok(!logged.join().includes("lease") && !logged.join().includes("Ann"), logged.join());
    },
});

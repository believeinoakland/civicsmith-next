// The program over a case's own object: how it starts, how it is asked, and what is refused before any package is asked.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { readingsUnready, sourcesUnready } from "@civicsmith/slice-export";
import { RESTORE_PACKAGE, restoreUnready } from "@civicsmith/slice-restore";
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
    assert.deepEqual(period.value.totals.counts, { ...none, credential: 2, total: 2 }, "the token and the invitation");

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
  // canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
  "a document's task reaches a member's feed under the questions that rest on it, and the acts read from it name an office":
    async (state, env) => {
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
      const bytes =
        "The Board approved the lease for $240,000.\n\nA lease over $250,000 is put to a vote.\n\nHarbor Freight asked for the lease.\n";
      const { upload } = await does<{ upload: string }>("begin_upload", {
        sha256: createHash("sha256").update(bytes).digest("hex"),
        bytes: bytes.length,
        name: "minutes.txt",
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
      // Nothing cites a file before it is scanned and read, which takes as many firings as it takes.
      const isRead = async () => {
        const { state } = await does<{ state: { text: string; complete?: string } }>("text_of", { document });
        return state.text === "read" && state.complete === "whole";
      };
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

      // Rule and act stand side by side, with the figures read beside them, and whoever did the act is found.
      const at = (para: number) => ({ document, extent: { kind: "doc-para", ref: `¶${para + 1}`, para } });
      const office = async (label: string) =>
        (await does<{ entity: string }>("create_entity", { kind: "office", label, aliases: [] })).entity;
      const [board, attorney] = [await office("The Port Board"), await office("The Port Attorney")];
      const { id: norm } = await does<{ id: string }>("declare_norm", {
        ...{
          citation: "Port Code § 12",
          kind: "ordinance",
          issuer: { entity: attorney },
          basis: null,
          supersedes: null,
        },
        held: { state: "text", text: [at(1)] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        ...{ reason: "It governs the Board.", inquiry: null, restrictedTo: null, detail: null },
      });
      await does("hold_norm_portion", { norm, path: "12", passage: at(1), requires: [] });
      type Asked = {
        readonly asked: boolean | null;
        readonly offices: readonly string[];
        readonly legs: readonly { rule: Said; act: Said; bears: Said }[];
        readonly whole: boolean;
      };
      type Said = readonly { readonly words: string | null }[];
      const legKeys = async (question: string) => {
        const { seen, basis } = await does<{ seen: string; basis: { legs: readonly { leg: string }[] } }>(
          "read_question",
          { question },
        );
        return { seen, legs: basis.legs.map(({ leg }) => leg) };
      };
      const asked = async (question: string, name: string) => {
        const { seen, legs } = await legKeys(question);
        const plain = { derivedFrom: null, description: "What it says.", claim: "It was not", grounds: [] };
        await does("write_version", { question, seen, name, legs, ...plain, regroupedWhy: null, drafted: null });
        const { legs: found, ...rest } = await does<Asked>("against_office", { question, version: name });
        const words = (side: Said) => side.map((one) => one.words);
        return { ...rest, legs: found.map(({ rule, act, bears }) => [words(rule), words(act), words(bears)]) };
      };
      const its = await ask("Was it to be put to a vote?");
      await cite(its, { document, place: at(0).extent });
      assert.deepEqual(await asked(its, "first"), { asked: false, offices: [], legs: [], whole: true });
      const date = { value: "2026-12-01", precision: "day", zone: "America/Los_Angeles" };
      type Held = {
        readonly id: string;
        readonly attestations: readonly { readonly id: string; readonly by: { readonly datedFact: string } }[];
      };
      const event = await does<Held>("hold_event_found", {
        ...{ kind: "award", status: "scheduled", passage: at(0), directness: "direct", where: null },
        date: { passage: at(0), kind: "meeting", value: date, method: "read" },
        ...{ concerns: [], within: null },
      });
      await does("add_participant", {
        ...{ event: event.id, entity: board, role: "decider", vote: null },
        attestation: event.attestations[0]?.id,
      });
      const nobody = { stated: false };
      const states = async (figure: string, source: object) =>
        (
          await does<{ fact: string }>("record_money_fact", {
            ...{ figure, kind: "other", phase: "proposed", stage: null, adjusts: null, standing: null, basis: "cash" },
            ...{
              period: { period: date, fiscal: null },
              debtPart: null,
              payer: nobody,
              payee: nobody,
              balanceClass: null,
            },
            ...{ buys: null, concerns: [event.id], source, method: "typed", inquiry: null },
          })
        ).fact;
      const price = await states("$240,000", { passage: at(0) });
      const limit = await states("$250,000", { passage: at(1) });
      await cite(its, { target: { kind: "standard", norm, portion: "12" } });
      const { offices, ...said } = await asked(its, "second");
      assert.deepEqual([...offices].sort(), [board, attorney].sort());
      assert.deepEqual(said, {
        asked: true,
        legs: [
          [[], ["The Board approved the lease for $240,000."], ["$240,000"]],
          [["A lease over $250,000 is put to a vote."], [], ["$250,000"]],
        ],
        whole: true,
      });

      // A public body owes duties as an office does. Until somebody says that it is a public one, not all is told.
      // canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
      const { entity: council } = await does<{ entity: string }>("create_entity", {
        ...{ kind: "body", label: "The Council", aliases: [] },
      });
      const { obligation } = await does<{ obligation: string }>("declare_obligation", {
        fields: {
          ...{ modality: "duty", obligor: council, obligee: null, actingFor: null },
          performance: { act: "Put a larger lease to a vote.", moneyFacts: [limit], reaches: [] },
          source: { kind: "norm", norm, path: "12" },
          ...{ commitsTo: null, trigger: { kind: "event", eventKind: "filing", entity: council } },
          due: { basis: "commitment", date, cites: at(1) },
          ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
          ...{ reviews: null, focus: null },
        },
        clause: "§ 12",
      });
      const under = async (name: string) => {
        const { offices, whole } = await asked(its, name);
        return [offices.includes(council), whole];
      };
      assert.deepEqual(await under("third"), [true, false]);
      await does("set_sector", { entity: council, sector: "government", basis: null });
      assert.deepEqual(await under("fourth"), [true, true]);

      // The rule's own words, cited as a passage, are asked over as the rule is.
      const rule = "A lease over $250,000 is put to a vote.";
      const cites = await ask("What does the code ask?");
      await cite(cites, { document, place: at(1).extent });
      const read = await asked(cites, "first");
      assert.deepEqual([...read.offices].sort(), [attorney, council].sort());
      assert.deepEqual([read.asked, read.legs, read.whole], [true, [[[rule], [], ["$250,000"]]], true]);

      // What set a duty running is another's act and no office's. What it was matched to is shown by the passage of the
      // date alone where that states it, and a payment by where the figure it repeats was read, unless it was taken back.
      const filing = await does<Held>("hold_event_found", {
        ...{ kind: "filing", status: "scheduled", passage: at(2), directness: "direct", where: null },
        date: { passage: at(2), kind: "meeting", value: date, method: "read" },
        ...{ concerns: [council], within: null },
      });
      // Who did what an event says is told as far as it is stated: where nobody is named, or a person who may have acted
      // for an office, that can't be told, and an answer is due.
      // canon:j67j3p — A participant is never filled in from who held the office on the date
      const whose = await ask("Who asked for the lease?");
      await cite(whose, { document, place: at(2).extent });
      const did = async (name: string) => {
        const { asked: isAsked, offices, whole } = await asked(whose, name);
        return [isAsked, offices, whole];
      };
      const joins = async (kind: string, label: string, sector: string | null) => {
        const { entity } = await does<{ entity: string }>("create_entity", { kind, label, aliases: [] });
        if (sector !== null) await does("set_sector", { entity, sector, basis: null });
        const attestation = filing.attestations[0]?.id;
        await does("add_participant", { event: filing.id, entity, role: "party", vote: null, attestation });
      };
      assert.deepEqual(await did("first"), [null, [], false]);
      await joins("body", "Harbor Freight", "company");
      assert.deepEqual(await did("second"), [false, [], true]);
      await joins("person", "Ann Reyes", null);
      assert.deepEqual(await did("third"), [null, [], false]);
      const voted = await does<Held>("hold_event", {
        ...{ kind: "vote", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { datedFact: event.attestations[0]?.by.datedFact, passage: null },
      });
      const { occurrences } = await does<{ occurrences: readonly { key: string; trigger: { ref: string } }[] }>(
        "occurrences_of",
        { obligation, asOf: "2026-12-31T00:00:00Z", from: "2026-11-01", to: "2026-12-31" },
      );
      const occurrence =
        occurrences.find(({ trigger }) => trigger.ref === filing.id)?.key ?? assert.fail("not set off");
      const matched = (to: object) =>
        does("match_occurrence", {
          ...{ obligation, occurrence, event: null, exception: null, payment: null, reason: "As I read it.", ...to },
        });
      const due = await ask("Was the lease voted on in time?");
      await cite(due, { target: { kind: "occurrence", obligation, occurrence } });
      const [approved, filed] = ["The Board approved the lease for $240,000.", "Harbor Freight asked for the lease."];
      await matched({ event: voted.id });
      const { offices: owing, legs, whole } = await asked(due, "first");
      // Only what binds an office, or may, is taken as what it had to do: a duty that it owes, or a law of which nobody has
      // recorded whether it binds the office. The answer here is said not to have applied, so that none is kept.
      // canon:wbsmnh — A finding against an office names what the office is measured against
      const measured = async (question: string, version: string, office: string, by = 0) => {
        const { seen, legs } = await legKeys(question);
        const its = legs.slice(by, by + 1);
        const against = { against: true, office, duty: its, applied: false, did: its, cause: null, effect: null };
        const args = {
          ...{ question, seen, version, falsifier: { none: true }, drafted: null },
          againstOffice: { ...against, action: "Put it to a vote." },
        };
        const said = await told(await post({ op: "conclude_question", args, password: PASSWORD }, { cookie: fay }));
        return (said as { readonly code?: string }).code;
      };
      assert.equal(await measured(due, "first", council), "office_duty_unnamed");
      assert.equal(await measured(due, "first", board), "office_duty_benchmark", "another owes it");
      assert.equal(await measured(its, "second", board, 1), "office_duty_unnamed");
      assert.deepEqual([owing, whole], [[council], true]);
      assert.deepEqual(legs, [[[rule], [approved], [filed, "$250,000", "$240,000"]]]);
      const [repeated, takenBack] = [await states("$240,000", { fact: price }), await states("$1", { passage: at(0) })];
      await matched({ payment: [repeated, takenBack] });
      await does("withdraw_money_fact", { fact: takenBack, reason: "It was misread." });
      const paid = await asked(due, "second");
      assert.deepEqual([paid.legs, paid.whole], [[[[rule], [approved], [filed, "$250,000", "$240,000"]]], true]);

      // A policy that an office issued under an id since corrected still binds it, by either id.
      // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
      const former = await office("The Harbor Board");
      const { id: policy } = await does<{ id: string }>("declare_norm", {
        ...{ citation: "Board Policy 4", kind: "policy", issuer: { entity: former }, basis: null, supersedes: null },
        held: { state: "text", text: [at(2)] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: { stated: false }, end: { stated: false } },
        ...{ reason: "The Board's own.", inquiry: null, restrictedTo: null, detail: null },
      });
      const own = await ask("Did the Board follow its policy?");
      await cite(own, { target: { kind: "standard", norm: policy, portion: null } });
      await asked(own, "first");
      await does("correct_office", { office: former, to: board });
      for (const id of [former, board]) assert.equal(await measured(own, "first", id), "office_duty_unnamed");
      // Whether it binds another office is not recorded, so it may be. Declared a benchmark for that office it is never
      // what it had to do, cited by a passage alone too.
      // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
      const others = async () => [await measured(own, "first", attorney), await measured(whose, "first", attorney)];
      assert.deepEqual(await others(), ["office_duty_unnamed", "office_duty_unnamed"]);
      await does("declare_norm_benchmark", { norm: policy, body: attorney, reason: "We compare by it." });
      assert.deepEqual(await others(), ["office_duty_benchmark", "office_duty_benchmark"]);
      assert.equal(await measured(whose, "first", board), "office_duty_unnamed");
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

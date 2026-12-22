// The Worker's own code in the runtime it is deployed to, with its sockets, storage, alarms and keys. The runtime here
// has no containers, so one is stood for, which speaks the container's side of the wire; the program itself, with its
// engine, is tested behind the same code in Node.

import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Browser,
  type BrowserBinding,
  browser,
  browserLimits,
  browserNotices,
  type MemberSecret,
  type Oversight,
  type OwnerName,
  type Place,
  type PlainRequest,
  type SignInShown,
  type SiteName,
  signInView,
  type ViewSocket,
  type Visit,
} from "../../contract.ts";
import { type Line, streamLine } from "../../src/line.ts";
import { ViewHost } from "../../src/view-host.ts";
import type { Job } from "../../src/wire.ts";
import worker, { type Env, Member, Outlet, Pages } from "../../src/worker.ts";

const OWNER = "member-1" as OwnerName;
const PLACE: Place = { site: "city.records.test" as SiteName, whose: "own" };
const SECRET = `pbkdf2-sha256-600000.${"a".repeat(43)}` as MemberSecret;
const PRESENTING = { identification: "Agent/1.0", hints: [] };
const SEALING_KEY = "a key of the browser's own, 32 or more";
const ADDRESS = "https://city.records.test/";
const LETS: Oversight = { rule: async () => ({ go: true, to: null }), answered: () => {} };
const VISIT: Visit = {
  what: "document",
  as: null,
  address: ADDRESS,
  presenting: PRESENTING,
  headers: [],
  mostBytes: 10_000_000,
  answerWithinMs: 1000,
};
const PLAIN: PlainRequest = { address: ADDRESS, method: "GET", headers: [], body: null, answerWithinMs: 1000 };

/** Random bytes, in pieces no longer than the runtime gives at once. */
function random(length: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 65_536) crypto.getRandomValues(bytes.subarray(i, i + 65_536));
  return bytes;
}
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

type Serves = (job: Job, line: Line, bytes: Uint8Array | null) => Promise<void>;

/** The platform's container, answering health by itself and all else as the case says. */
function standIn(serves: Serves) {
  const at = {
    starts: [] as unknown[],
    running: false,
    images: { browser: "an image" },
    start(options: unknown) {
      at.starts.push(options);
      at.running = true;
    },
    monitor: () => new Promise<void>(() => {}),
    async destroy() {
      at.running = false;
    },
    async setInactivityTimeout() {},
    getTcpPort: () => ({
      connect() {
        const [to, from] = [
          new TransformStream<Uint8Array, Uint8Array>(),
          new TransformStream<Uint8Array, Uint8Array>(),
        ];
        const line = streamLine({ readable: to.readable, writable: from.writable });
        void (async () => {
          const first = await line.next();
          const job = first?.head as Job | undefined;
          if (job?.t === "health") await line.send({ t: "healthy" });
          else if (job !== undefined) await serves(job, line, first?.bytes ?? null);
          line.close();
        })();
        return {
          readable: from.readable,
          writable: to.writable,
          opened: Promise.resolve({}),
          closed: Promise.resolve(),
        };
      },
    }),
  };
  return at;
}

/** The Worker with its three classes, each object in this case's own storage under a name of its own. */
function deployed(state: DurableObjectState, serves: Serves, env: Partial<Env> = {}) {
  const containers = new Map<string, ReturnType<typeof standIn>>();
  const objects = new Map<string, { fetch(request: Request): Promise<Response>; alarm(): Promise<void> }>();
  const all = { SEALING_KEY, VERSION: "build-1", ...env } as Record<string, unknown>;
  const bound = (kind: typeof Member | typeof Outlet | typeof Pages) => {
    const get = (name: string) => {
      const known = objects.get(name);
      if (known !== undefined) return known;
      const container = standIn(serves);
      containers.set(name, container);
      // The runtime takes no state but its own for an object, so each has the case's, with a name and a container of its
      // own as it is made. They share its storage, where only the member's and the count keep anything.
      for (const [field, value] of Object.entries({ id: { name }, container }))
        Object.defineProperty(state, field, { value, configurable: true });
      const made = new kind(state, all as unknown as Env);
      objects.set(name, made as unknown as typeof made & { alarm(): Promise<void> });
      return made;
    };
    return {
      idFromName: (name: string) => name,
      get: (name: string) => ({
        fetch: (at: Request | string, init?: RequestInit) => get(name).fetch(new Request(at, init)),
      }),
    };
  };
  for (const [name, kind] of [
    ["OUTLETS", Outlet],
    ["PAGES", Pages],
    ["MEMBERS", Member],
  ] as const)
    if (!(name in env)) all[name] = bound(kind);
  const binding: BrowserBinding = {
    fetch: async (request) =>
      worker.fetch(request as never, all as unknown as Env).catch((e: unknown) => {
        console.error(e);
        throw e;
      }),
  };
  return { browser: browser(binding), containers, objects };
}

/** Signs in with a container that says at once that the member did, and answers what the site set as `sealed`. */
const signsIn =
  (sealed: Uint8Array): Serves =>
  async (job, line) => {
    if (job.t !== "sign-in") return;
    await line.next();
    let host: ViewHost | null = null;
    for (let frame = await line.next(); frame !== null; frame = await line.next()) {
      const { head, bytes } = frame;
      if (head.t === "page-joined") {
        const n = Number(head.n);
        host = new ViewHost(random(32), {
          out: (bytes) => void line.send({ t: "page", n }, bytes),
          did: (act) => {
            if (act.act === "done") void line.send({ t: "signed-in", way: "page" }, sealed);
          },
          ready: () => void host?.show({ shows: "key", host: PLACE.site }),
        });
      } else if (head.t === "page" && bytes !== null) host?.heard(bytes);
      else if (head.t === "over") {
        await host?.show({ shows: "over", result: head.result } as SignInShown);
        await line.send({ t: "finished" });
      }
    }
  };

async function signedIn(at: Browser, owner = OWNER) {
  const began = await at.beginSignIn({
    ...PLACE,
    owner,
    secret: SECRET,
    page: `${ADDRESS}login`,
    presenting: PRESENTING,
    window: { width: 400, height: 700 },
    told: browserNotices,
  });
  if (!began.ok) return began;
  const shown: string[] = [];
  const view = signInView({
    connect(): ViewSocket {
      const { 0: page, 1: door } = new WebSocketPair();
      page.accept();
      door.accept();
      door.binaryType = "arraybuffer";
      // The runtime's sockets are open from the start and say nothing of it.
      const opened: (() => void)[] = [];
      const own = page.addEventListener.bind(page) as (kind: string, listener: () => void) => void;
      const socket = Object.assign(page, {
        addEventListener: (kind: string, listener: () => void) =>
          kind === "open" ? void opened.push(listener) : own(kind, listener),
      });
      void at
        .joinSignIn(new Request("https://team.example/", { headers: { upgrade: "websocket" } }), began.ticket, LETS)
        .then((joined) => {
          if (!joined.ok) return door.close();
          const theirs = (joined.response as unknown as { webSocket: WebSocket }).webSocket;
          theirs.accept();
          theirs.binaryType = "arraybuffer";
          theirs.addEventListener("message", ({ data }) => door.send(data as ArrayBuffer));
          door.addEventListener("message", ({ data }) => theirs.send(data as ArrayBuffer));
          theirs.addEventListener("close", () => door.close());
          door.addEventListener("close", () => theirs.close());
          for (const listener of opened) listener();
        });
      return socket as unknown as ViewSocket;
    },
    wait: sleep,
    randomness: { fill: (bytes) => void crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>) },
  });
  for await (const one of view.shown) {
    shown.push(one.shows);
    if (one.shows === "key") view.act({ act: "done", savePassword: false });
    if (one.shows === "over") return { ok: true, shown, result: one.result } as const;
  }
  throw new Error("the sign-in showed no end");
}

export const Cases = casesObject({
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "the version is told with no container woken, and a path of another build's is refused with this one's": async (
    state,
  ) => {
    const { browser: at, containers } = deployed(state, async () => {});
    const version = await at.version();
    assert.ok(version.ok);
    assert.equal(version.build, "build-1");
    assert.match(version.engine, /^Chromium\/\d+\.\d+\.\d+\.\d+$/);
    assert.deepEqual(version.limits, browserLimits);
    assert.equal(containers.size, 0);
    const answer = await worker.fetch(new Request("https://browser/v0/fetch") as never, { VERSION: "build-1" });
    assert.equal(answer.status, 404);
    assert.deepEqual(await answer.json(), { ok: false, code: "request-unknown", field: null, build: "build-1" });
  },

  "an installation that lacks a setting says which, and does all that needs none": async (state) => {
    const none = async () => {};
    const lacks = (setting: string) => ({ ok: false, code: "not-installed", setting });
    assert.deepEqual(
      await deployed(state, none, { OUTLETS: undefined } as never).browser.send(PLAIN),
      lacks("OUTLETS"),
    );
    assert.deepEqual(
      await deployed(state, none, { PAGES: undefined } as never).browser.visit(VISIT, LETS),
      lacks("PAGES"),
    );
    assert.deepEqual(
      await deployed(state, none, { MEMBERS: undefined } as never).browser.remembered(OWNER),
      lacks("MEMBERS"),
    );
    const { browser: at } = deployed(state, none, { SEALING_KEY: "too short" });
    assert.deepEqual(await at.open({ ...PLACE, owner: OWNER, secret: SECRET }), lacks("SEALING_KEY"));
    assert.deepEqual(await at.changeSecret({ owner: OWNER, from: SECRET, to: SECRET }), lacks("SEALING_KEY"));
    assert.deepEqual(await at.remembered(OWNER), { ok: true, places: [] });
    assert.deepEqual(await at.forgetMember(OWNER), { ok: true, places: 0 });
  },

  // canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
  "a container is started from the one image, with the internet open and nothing between; its body passes whole":
    async (state) => {
      const body = random(3_000_000);
      const { browser: at, containers } = deployed(state, async (job, line) => {
        assert.equal(job.t, "send");
        await line.send({
          t: "answer",
          answer: { ok: true, status: 200, headers: [], body: true, at: "2026-12-22T00:00:00.000Z" },
        });
        let unread = 0;
        for (let i = 0; i < body.length; i += 65_536) {
          const piece = body.subarray(i, i + 65_536);
          await line.send({ t: "part" }, piece);
          unread += piece.length;
          while (unread > 1_000_000) {
            const frame = await line.next();
            if (frame?.head.t === "ack") unread -= Number(frame.head.bytes);
            if (frame === null) return;
          }
        }
        await line.send({ t: "end" });
      });
      const answer = await at.send(PLAIN);
      assert.ok(answer.ok && answer.body !== null);
      assert.deepEqual(new Uint8Array(await new Response(answer.body).arrayBuffer()), body);
      assert.deepEqual(containers.get("outlet")?.starts, [
        { image: "an image", instance: "basic", enableInternet: true },
      ]);
    },

  "a container that does not start, or stops at its work, is told as that": async (state) => {
    const { browser: at, containers } = deployed(state, async () => {});
    assert.deepEqual(await at.send(PLAIN), { ok: false, code: "browser-stopped" });
    const container = containers.get("outlet");
    assert.ok(container);
    container.running = false;
    container.start = () => {
      throw new Error("no container is to be had");
    };
    assert.deepEqual(await at.send(PLAIN), { ok: false, code: "browser-not-started" });
  },

  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  "what a sign-in set is kept in parts the storage takes, and comes back whole to the next visit, which renews it":
    async (state) => {
      const sealed = random(5_000_000);
      const renewed = random(2_500_000);
      let came: Uint8Array | null = null;
      const signs = signsIn(sealed);
      const { browser: at } = deployed(state, async (job, line, bytes) => {
        if (job.t !== "visit") return signs(job, line, bytes);
        came = bytes;
        await line.send({
          t: "rule",
          n: 1,
          leaving: { address: ADDRESS, given: "whole", for: "document", by: "asked", kind: "document" },
        });
        const ruling = await line.next();
        assert.deepEqual(ruling?.head.ruling, { go: true, to: null });
        await line.send({ t: "kept", turn: Number(job.place?.turn) + 1 }, renewed);
        const observed = { sent: [], redirects: [], servedFrom: ADDRESS, status: 204, headers: [], at: "" };
        await line.send({ t: "answer", answer: { ok: true, what: "document", observed, body: false } });
      });
      const signed = await signedIn(at);
      assert.ok(signed.ok && signed.result.ok, JSON.stringify(signed));
      assert.deepEqual(signed.shown.at(-1), "over");
      const visits = async (): Promise<void> => {
        const opened = await at.open({ ...PLACE, owner: OWNER, secret: SECRET });
        assert.ok(opened.ok);
        const got = await at.visit({ ...VISIT, as: opened.opening }, LETS);
        assert.ok(got.ok, JSON.stringify(got));
      };
      await visits();
      assert.deepEqual(came, sealed);
      await visits();
      assert.deepEqual(came, renewed);
      const parts = await state.storage.list({ prefix: "sealed:" });
      assert.equal(parts.size, 3);
      assert.deepEqual(await at.forgetPlace({ ...PLACE, owner: OWNER }), { ok: true, places: 1 });
      assert.equal((await state.storage.list({ prefix: "sealed:" })).size, 0);
      assert.equal(await state.storage.get("member"), undefined);
    },

  "so many members' browsers are awake at once, and the next is told when to ask again": async (state) => {
    const { browser: at, objects } = deployed(state, signsIn(random(10)));
    const now = Date.now();
    for (let i = 0; i < browserLimits.membersAtOnce; i++) await state.storage.put(`awake:other-${i}`, now + 60_000 + i);
    const refused = await signedIn(at);
    assert.deepEqual(refused, { ok: false, code: "browser-full", until: new Date(now + 60_000).toISOString() });
    await state.storage.put("awake:other-3", now - 1);
    assert.ok((await signedIn(at)).ok);
    assert.ok(Number(await state.storage.get(`awake:${OWNER}`)) > now);
    // An alarm is set for whatever time brings next, so that the container is ended by it.
    assert.ok(Number(await state.storage.getAlarm()) > now);
    await objects.get(OWNER)?.alarm();
  },
});

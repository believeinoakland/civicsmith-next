import assert from "node:assert/strict";
import { Socket } from "node:net";
import { after, test } from "node:test";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { isPublic } from "../container/reach.mts";
import { sendPlain } from "../container/send.mts";
import { browserLimits, type PlainRequest } from "../contract.ts";
import { textIn } from "./hands.ts";
import { clockOf, rig, sleep, until } from "./rig.ts";
import { internet } from "./site.ts";

const net = await internet();
const { browser, close, kill, tick } = rig(net);
after(async () => {
  await close();
  net.close();
});

const HOST = "data.records.test";
const get = (path: string, more: Partial<PlainRequest> = {}): PlainRequest => ({
  address: `https://${HOST}${path}`,
  method: "GET",
  headers: [],
  body: null,
  answerWithinMs: 5000,
  ...more,
});

// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
test("a plain request goes out with the headers given and those the connection needs, and no other", async () => {
  net.sites.set(HOST, (_, response) => {
    response.writeHead(201, [
      ["X-Two", "a"],
      ["Set-Cookie", "k=1"],
      ["X-Two", "b"],
    ] as unknown as string[]);
    response.end("made");
  });
  const body = new TextEncoder().encode("a digest");
  const headers = [
    { name: "user-agent", value: "The member's own" },
    { name: "x-two", value: "1" },
    { name: "x-two", value: "2" },
  ];
  const answer = await browser.send(get("/a?b=c", { method: "POST", headers, body }));
  assert.ok(answer.ok);
  assert.equal(answer.status, 201);
  assert.deepEqual(
    answer.headers.filter(({ name }) => /^(?:x-two|set-cookie)$/.test(name)),
    [
      { name: "x-two", value: "a" },
      { name: "set-cookie", value: "k=1" },
      { name: "x-two", value: "b" },
    ],
  );
  assert.equal(await textIn(answer.body), "made");
  const got = net.got.at(-1);
  assert.deepEqual([got?.method, got?.path, got?.body], ["POST", "/a?b=c", "a digest"]);
  assert.deepEqual(got?.headers.map(([name, value]) => `${name.toLowerCase()}: ${value}`).sort(), [
    "accept-encoding: gzip, deflate, br, zstd",
    "connection: keep-alive",
    "content-length: 8",
    `host: ${HOST}`,
    "user-agent: The member's own",
    "x-two: 1",
    "x-two: 2",
  ]);
});

test("a redirect is answered and not followed, and an answer with no body has none", async () => {
  net.sites.set(HOST, (_, response) => {
    response.writeHead(302, { location: "https://other.records.test/" });
    response.end();
  });
  const before = net.got.length;
  const answer = await browser.send(get("/moved"));
  assert.ok(answer.ok);
  assert.equal(answer.status, 302);
  net.sites.set(HOST, (_, response) => void response.writeHead(304).end());
  const same = await browser.send(get("/same", { headers: [{ name: "if-none-match", value: '"1"' }] }));
  assert.ok(same.ok);
  assert.deepEqual([same.status, same.body], [304, null]);
  assert.equal(net.got.length, before + 2);
});

test("a body arrives with the transfer's packing undone, and one that breaks off ends in an error", async () => {
  const words = "the minutes of the meeting ".repeat(20_000);
  net.sites.set(HOST, (_, response, { path }) => {
    if (path === "/gzip") response.writeHead(200, { "content-encoding": "gzip" }).end(gzipSync(words));
    else if (path === "/br") response.writeHead(200, { "content-encoding": "br" }).end(brotliCompressSync(words));
    else if (path === "/short") {
      response.writeHead(200, { "content-length": "100" });
      response.write("half", () => response.destroy());
    } else {
      response.writeHead(200, { "content-encoding": "gzip" });
      response.write(gzipSync(words).subarray(0, 200), () => response.destroy());
    }
  });
  for (const path of ["/gzip", "/br"]) {
    const answer = await browser.send(get(path));
    assert.ok(answer.ok);
    assert.equal(await textIn(answer.body), words);
  }
  for (const path of ["/short", "/short-gzip"]) {
    const answer = await browser.send(get(path));
    assert.ok(answer.ok);
    await assert.rejects(textIn(answer.body), { cause: "broke-off" }, path);
  }
});

test("an answer of no bytes that names a packing is one of no bytes, and harms nothing else under way", async () => {
  net.sites.set(HOST, (_, response, { path }) => {
    response.writeHead(Number(path.slice(1)), { "content-encoding": "gzip", etag: '"1"' }).end();
  });
  for (const status of [204, 304]) {
    const asked = { address: `https://${HOST}/${status}`, method: "GET", headers: [], answerWithinMs: 5000 } as const;
    const answer = await sendPlain(net.network, asked, null, clockOf(), { ca: net.ca });
    assert.ok("said" in answer);
    assert.equal(answer.said.body, false);
    // Whoever asked may be a moment in letting go of it, in which nothing may fail unheard.
    await sleep(50);
    answer.body.destroy();
  }
  const empty = await browser.send(get("/200"));
  assert.ok(empty.ok && empty.body !== null);
  assert.equal(await textIn(empty.body), "");
});

test("a reader who stops holds the source back, and one who leaves ends the request", async () => {
  let [sent, gone] = [0, false];
  net.sites.set(HOST, (_, response) => {
    response.once("close", () => {
      gone = true;
    });
    const more = (): void => {
      while (!response.destroyed && response.write(Buffer.alloc(65_536))) sent += 65_536;
      response.once("drain", more);
    };
    more();
  });
  const answer = await browser.send(get("/endless"));
  assert.ok(answer.ok);
  const reader = answer.body?.getReader();
  await reader?.read();
  let before = -1;
  await until(async () => {
    const still = before === sent;
    before = sent;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return still;
  });
  assert.ok(sent < 64 * 1024 * 1024, `${sent} bytes were let come`);
  await reader?.cancel();
  await until(() => gone);
});

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("a host that is not on the public internet is not reached, however its address is written or led to", async () => {
  net.names.set("inside.records.test", ["10.0.0.7"]);
  net.names.set("mixed.records.test", ["93.184.216.34", "::1"]);
  const before = net.got.length;
  for (const host of [
    "inside.records.test",
    "mixed.records.test",
    "127.0.0.1",
    "2130706433",
    "0x7f.1",
    "[::1]",
    "[::ffff:10.0.0.1]",
    "169.254.169.254",
  ])
    assert.deepEqual(await browser.send(get("", { address: `https://${host}/` })), {
      ok: false,
      code: "private-address",
    });
  assert.equal(net.got.length, before);
  const notPublic = [
    ["0.1.2.3", "10.1.1.1", "100.64.0.1", "127.9.9.9", "169.254.1.1", "172.31.0.1", "192.168.1.1", "198.19.0.1"],
    ["224.0.0.1", "255.255.255.255", "::", "fc00::1", "fe80::1", "ff02::1", "64:ff9b::a00:1", "2002:a00:1::"],
    ["2001:db8::1", "2001::1", "not an address"],
  ].flat();
  assert.deepEqual(notPublic.filter(isPublic), []);
  assert.deepEqual(
    ["8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700::1111"].filter((a) => !isPublic(a)),
    [],
  );
});

test("a name that leads elsewhere the second time is judged the second time", async () => {
  net.sites.set(HOST, (_, response) => void response.end("public"));
  net.names.set("turns.records.test", ["93.184.216.34"]);
  const address = "https://turns.records.test/";
  assert.ok((await browser.send(get("", { address }))).ok);
  net.names.set("turns.records.test", ["192.168.0.1"]);
  assert.deepEqual(await browser.send(get("", { address })), { ok: false, code: "private-address" });
});

test("a host that is not there, whose certificate is another's or that never answers is each told as it is", async () => {
  net.sites.set(HOST, (_, response, { path }) => {
    if (path === "/cut") response.destroy();
  });
  const missing = get("", { address: "https://host.missing/" });
  assert.deepEqual(await browser.send(missing), { ok: false, code: "unreachable" });
  const others = get("", { address: "https://deeper.data.records.test/" });
  assert.deepEqual(await browser.send(others), { ok: false, code: "unreachable" });
  assert.deepEqual(await browser.send(get("/cut")), { ok: false, code: "unreachable" });
  assert.deepEqual(await browser.send(get("/silent", { answerWithinMs: 200 })), { ok: false, code: "no-answer" });
});

test("a timestamp authority with no https is asked without it", async () => {
  net.sites.set("stamp.records.test", (_, response) => void response.end("a token"));
  const answer = await browser.send(
    get("", { address: "http://stamp.records.test/tsr", method: "POST", body: new Uint8Array(3) }),
  );
  assert.ok(answer.ok);
  assert.equal(await textIn(answer.body), "a token");
});

test("a request that is not in the contract's form is not sent, and its first wrong part is named", async () => {
  const wrong: readonly (readonly [string, Partial<Record<keyof PlainRequest, unknown>>])[] = [
    ["address", { address: "ftp://data.records.test/" }],
    ["address", { address: "https://ann:secret@data.records.test/" }],
    ["method", { method: "DELETE" }],
    ["headers", { headers: [{ name: "x", value: "a\r\nhost: other" }] }],
    ["headers", { headers: [{ name: "X-Upper", value: "a" }] }],
    ["answerWithinMs", { answerWithinMs: 0 }],
  ];
  const before = net.got.length;
  for (const [field, part] of wrong)
    assert.deepEqual(await browser.send({ ...get("/"), ...part } as PlainRequest), {
      ok: false,
      code: "request-unknown",
      field,
      build: "build-1",
    });
  assert.equal(net.got.length, before);
});

// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
test("when as much is under way as is allowed, no source is asked, and when to ask again is told", async () => {
  const held: (() => void)[] = [];
  net.sites.set(HOST, (_, response) => void held.push(() => response.end()));
  const under = Array.from({ length: browserLimits.sendsAtOnce }, () => browser.send(get("/held")));
  await until(() => held.length === browserLimits.sendsAtOnce);
  const refused = await browser.send(get("/one-more"));
  assert.ok(!refused.ok && refused.code === "browser-full");
  assert.ok(Date.parse(refused.until) > Date.now());
  assert.equal(held.length, browserLimits.sendsAtOnce);
  for (const end of held) end();
  for (const one of under) assert.ok((await one).ok);
  net.sites.set(HOST, (_, response) => void response.end());
  await until(async () => (await browser.send(get("/again"))).ok);
});

test("a container that ends under a request is told as that, and the next wakes another", async () => {
  let asked = false;
  net.sites.set(HOST, (_, response) => {
    if (asked) return void response.end("awake");
    asked = true;
  });
  const under = browser.send(get("/"));
  await until(() => asked);
  await kill("outlet");
  assert.deepEqual(await under, { ok: false, code: "browser-stopped" });
  assert.ok((await browser.send(get("/"))).ok);
});

// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
test("a body cut short because its container ended is told from one that the source broke off", async () => {
  net.sites.set(HOST, (_, response) => void response.writeHead(200, { "content-length": "100" }).write("half"));
  const answer = await browser.send(get("/"));
  assert.ok(answer.ok);
  await kill("outlet");
  await assert.rejects(textIn(answer.body), { cause: "browser-stopped" });
});

// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
test("a host that no connection is made to in the time allowed cannot be reached", async () => {
  const network = {
    resolve: async () => ["93.184.216.34", "93.184.216.35"],
    dial: () => new Socket(),
  };
  const asked = { address: `https://${HOST}/`, method: "GET", headers: [], answerWithinMs: 50 } as const;
  assert.deepEqual(await sendPlain(network, asked, null, clockOf()), { ok: false, code: "unreachable" });
});

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("a request that comes as an idle container is being ended wakes the next", async () => {
  net.sites.set(HOST, (_, response) => void response.end("here"));
  assert.ok((await browser.send(get("/first"))).ok);
  // The one before has left its place once its line is closed.
  await sleep(50);
  const ending = tick("outlet");
  const answer = await browser.send(get("/second"));
  assert.ok(answer.ok, JSON.stringify(answer));
  await ending;
});

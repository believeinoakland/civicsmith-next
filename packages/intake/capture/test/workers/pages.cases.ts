// Pages rendered and shells never filed; files too large for one answer, one kind's limit or one run; a copy served by
// an archive; and work stopped anywhere, taken up again.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { hasFile } from "@civicsmith/kernel-store";
import { looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CAPTURE_LIMITS,
  captureAddress,
  captureRequests,
  fileOnItsOwn,
  filesArrived,
  partsOf,
  rawFiles,
} from "../../contract.ts";
import type { Page, Sent } from "./internet.ts";
import {
  at,
  FACT,
  HOUR,
  html,
  MINUTE,
  NOTHING,
  PAGE,
  refusedWith,
  SECOND,
  value,
  type World,
  world,
} from "./support.ts";

const HTML = { "content-type": "text/html" };
/** What a page built in the browser sends before its code runs. */
const SHELL = `<!doctype html><html><head></head><body><div id="root"></div><script>${"window.app=1;".repeat(300)}</script></body></html>`;
/** What it shows once it has run. */
const SHOWN = "<html><head></head><body><h1>Minutes</h1><p>The council met.</p><p>It voted.</p></body></html>";
const MIB = 1024 * 1024;

/** Bytes no two places of which are alike, so that a part out of its place shows. */
function filled(size: number): Uint8Array {
  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  for (let at = 0; at + 4 <= size; at += 4096) view.setUint32(at, at);
  return bytes;
}

export const Cases = casesObject({
  // canon:v4374t — A shell is recognized and not captured as evidence
  "an application's shell is rendered in its place, and what the source sent is kept as a part of the page": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const data = "https://records.example.gov/data.json";
    w.team.shown.set(PAGE, { html: SHOWN, parts: [{ url: data }] });
    w.net.on(data, { body: "{}" });
    w.net.on(PAGE, { headers: HTML, body: SHELL });
    const outcome = await w.captured("ann", PAGE);
    assert.equal(outcome.capture, sha256(SHOWN));
    assert.equal(outcome.page?.rendered, "settled");
    assert.equal(outcome.page?.shell, false);
    assert.equal(outcome.grade.letter, "B");
    const { items } = await w.done("ann", partsOf, { document: outcome.document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ kind, held }) => ({ kind, capture: held?.capture })),
      [
        { kind: "served_page", capture: sha256(SHELL) },
        { kind: "other", capture: sha256("{}") },
      ],
    );
  },

  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  "a shell that cannot be rendered, or shows nothing more, is not captured, and the look could not tell": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: HTML, body: SHELL });
    w.team.shown.set(PAGE, { html: null });
    const outcome = await w.capture("ann", PAGE);
    assert.equal(outcome.outcome === "not_captured" && outcome.why, "application_shell");
    assert.equal(outcome.outcome === "not_captured" && outcome.reason, "render_empty");
    const failed = { kind: "capture", document: null, project: null } as const;
    const { items } = value(looksUnder(w.looks, await w.as("bo"), failed, null, 10));
    assert.deepEqual(
      items.map((look) => ({ state: look.state, condition: look.condition })),
      [{ state: "looked_indeterminate", condition: "application_shell" }],
    );
    w.team.shown.set(PAGE, { html: SHELL });
    const shown = await w.capture("ann", PAGE);
    assert.equal(shown.outcome === "not_captured" && shown.why, "application_shell");
  },

  "a page asked for as it is seen is rendered, and one no browser can show is filed as served, saying so": async (
    state,
    env,
  ) => {
    const served = html("<p>before</p><p>it ran</p>");
    const w = await world(state, env);
    w.team.shown.set(PAGE, { html: SHOWN });
    w.net.on(PAGE, { headers: HTML, body: served });
    assert.equal((await w.captured("ann", PAGE, { page: "as_seen" })).capture, sha256(SHOWN));
    w.team.shown.set(PAGE, { html: null });
    const outcome = await w.captured("ann", PAGE, { page: "as_seen" });
    assert.equal(outcome.capture, sha256(served));
    assert.equal(outcome.page?.rendered, null);
  },

  "while no browser is free a shell waits its turn, and is filed once it is shown": async (state, env) => {
    const w = await world(state, env);
    w.team.shown.set(PAGE, { html: SHOWN });
    w.net.on(PAGE, () => {
      // It fills up once the page is served, and before it is rendered.
      w.team.down = { ok: false, code: "browser-full", until: at(w.clock.now() + MINUTE) };
      return { headers: HTML, body: SHELL };
    });
    const outcome = await w.capture("ann", PAGE);
    if (outcome.outcome !== "going_on") assert.fail(outcome.outcome);
    assert.deepEqual([outcome.doing, outcome.browser], ["waiting", "browser_full"]);
    w.team.down = null;
    w.clock.advance(5 * MINUTE);
    await w.settle();
    const { items } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 });
    assert.equal(items[0]?.state, "captured");
    assert.equal((await w.heldBy("ann", items[0]?.document ?? "")).capture, sha256(SHOWN));
  },

  // canon:57kkxv — An upload is one capture under the digest of the whole file
  // canon:kjq2q6 — A capture's parts are checked against its whole hash once, when it is stored
  "a file over one part is taken in as it comes, made whole and read back before anyone is told of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = filled(20 * MIB);
    const pieces = Array.from({ length: 20 }, (_, i) => bytes.subarray(i * MIB, (i + 1) * MIB));
    w.net.on(PAGE, { headers: { "content-type": "application/octet-stream" }, body: pieces });
    const { document, capture } = await w.captured("ann", PAGE);
    assert.equal(capture, sha256(bytes));
    assert.deepEqual(filesArrived(w.capturing, null, 10).files, []);
    const raw = rawFiles(w.capturing);
    // Until it is whole its bytes are read from the parts it came in.
    assert.deepEqual(value(await raw.read(capture, 8 * MIB - 2, 8)), bytes.slice(8 * MIB - 2, 8 * MIB + 6));
    await w.settle();
    const { files } = filesArrived(w.capturing, null, 10);
    assert.deepEqual(
      files.map((file) => ({ document: file.document, capture: file.capture, sound: file.sound })),
      [{ document, capture, sound: true }],
    );
    assert.equal(await hasFile(w.files, capture), true);
    assert.deepEqual(value(await raw.read(capture, 16 * MIB, 4)), bytes.slice(16 * MIB, 16 * MIB + 4));
    assert.equal(value(await raw.size(capture)), 20 * MIB);
    refusedWith(await raw.read(capture, 20 * MIB, 1), "range_malformed");
    refusedWith(await raw.size(sha256("never")), "file_absent");
    // The parts it came in are let go once it is whole.
    w.clock.advance(2 * HOUR);
    await w.settle();
    assert.equal(await hasFile(w.files, sha256(bytes.slice(0, 8 * MIB))), false);
    assert.equal(await hasFile(w.files, capture), true);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file slower than the answer goes on from where it stopped, asked for the rest alone": async (state, env) => {
    const w = await world(state, env);
    const bytes = filled(24 * MIB);
    const asked: (string | undefined)[] = [];
    w.net.on(PAGE, slowFile(w, bytes, asked));
    const outcome = await w.capture("ann", PAGE);
    assert.equal(outcome.outcome === "going_on" && outcome.doing, "fetching");
    await w.settle();
    const [whole, ...rest] = asked;
    assert.equal(whole, undefined);
    assert.ok(rest.length > 0 && rest.every((range) => range !== undefined && range !== "bytes=0-"));
    const { items } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 });
    assert.equal(items[0]?.state, "captured");
    assert.equal((await w.heldBy("ann", items[0]?.document ?? "")).capture, sha256(bytes));
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file begun over http and finished over https is unprotected and held at C": async (state, env) => {
    const w = await world(state, env);
    const bytes = filled(24 * MIB);
    const [open, secure]: [(string | undefined)[], (string | undefined)[]] = [[], []];
    w.net.on(PAGE.replace("https:", "http:"), slowFile(w, bytes, open));
    const outcome = await w.capture("ann", PAGE);
    assert.equal(outcome.outcome === "going_on" && outcome.doing, "fetching");
    w.net.on(PAGE, slowFile(w, bytes, secure));
    await w.settle();
    assert.deepEqual(open, [undefined]);
    assert.ok(secure.length > 0 && secure.every((range) => range !== undefined));
    const { items } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 });
    const { capture, grade } = await w.heldBy("ann", items[0]?.document ?? "");
    assert.deepEqual([capture, grade.letter, grade.unprotected], [sha256(bytes), "C", true]);
  },

  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  "a file over its kind's largest is not kept, by the kind its bytes show": async (state, env) => {
    const w = await world(state, env);
    const png = new Uint8Array(MIB);
    png.set([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 1, 0, 0, 0, 1,
    ]);
    const rest = new Uint8Array(MIB);
    w.net.on(PAGE, {
      headers: { "content-type": "application/pdf" },
      body: [png, ...Array.from({ length: 50 }, () => rest)],
    });
    const outcome = await w.capture("ann", PAGE);
    if (outcome.outcome !== "not_captured") assert.fail(outcome.outcome);
    assert.equal(outcome.why, "over_limit_image");
    assert.equal(outcome.limitBytes, CAPTURE_LIMITS.image);
    w.clock.advance(2 * HOUR);
    await w.settle();
    const kept = await env.FILES.list({ prefix: "" });
    assert.equal(
      kept.objects.some(({ key, size }) => key.includes(state.id.toString()) && size > MIB),
      false,
    );
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file whose parts no longer make it is given as not sound, and put again when the same bytes come again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = filled(12 * MIB);
    w.net.on(PAGE, { headers: { "content-type": "application/octet-stream" }, body: [bytes] });
    const { document, capture } = await w.captured("ann", PAGE);
    const second = await env.FILES.list({ prefix: `team-${state.id}` });
    const part = second.objects.find(({ size }) => size === 4 * MIB);
    await env.FILES.put(part?.key ?? "", new Uint8Array(4 * MIB).fill(7));
    await w.settle();
    const { files, next } = filesArrived(w.capturing, null, 10);
    assert.deepEqual(
      files.map((file) => ({ document: file.document, sound: file.sound })),
      [{ document, sound: false }],
    );
    await env.FILES.delete(part?.key ?? "");
    const again = await w.capture("bo", PAGE);
    assert.equal(again.outcome, "already_held");
    await w.settle();
    const later = filesArrived(w.capturing, next, 10).files;
    assert.deepEqual(
      later.map((file) => ({ capture: file.capture, sound: file.sound })),
      [{ capture, sound: true }],
    );
  },

  "a call stopped before its commit leaves its work to the alarm, and doubles nothing": async (state, env) => {
    const w = await world(state, env);
    // The call never comes back: the platform ended it as it waited for the source.
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const forever = new Promise<void>(() => undefined);
    w.net.waits = forever;
    void w.ask("ann", captureAddress, args);
    while (w.net.asked().length === 0) await new Promise((done) => setTimeout(done, 0));
    w.net.waits = null;
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    await w.settle();
    assert.equal((await list(w))[0]?.state, "working");
    w.clock.advance(HOUR);
    await w.settle();
    assert.deepEqual(
      (await list(w)).map(({ state: stands }) => stands),
      ["captured"],
    );
    const [receipts] = [await w.receipts("ann", sha256("the minutes"))];
    assert.equal(receipts.length, 1);
  },

  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  "a part of a page is filed on its own at the page's letter, once": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: HTML, body: html('<img src="/seal.png">') });
    w.net.on("https://records.example.gov/seal.png", { headers: { "content-type": "image/png" }, body: "a seal" });
    const { document } = await w.captured("ann", PAGE);
    const given = { page: document, part: sha256("a seal"), weighing: FACT };
    const filed = await w.done("bo", fileOnItsOwn, given);
    if (filed.outcome !== "captured") assert.fail(filed.outcome);
    assert.deepEqual([filed.grade.letter, filed.grade.rests], ["B", "page"]);
    const held = await w.heldBy("cy", filed.document);
    assert.equal(held.servedWith, document);
    assert.equal(held.address, "https://records.example.gov/seal.png");
    const [receipt] = await w.receipts("cy", sha256("a seal"));
    assert.equal(receipt?.route, "with_page");
    const again = await w.done("ann", fileOnItsOwn, given);
    assert.deepEqual([again.outcome, again.document], ["already_held", filed.document]);
    const { items } = await w.done("ann", partsOf, { document, after: null, limit: 10 });
    assert.equal(items[0]?.document, filed.document);
    refusedWith(await w.ask("ann", fileOnItsOwn, { ...given, part: sha256("x") }), "part_unknown");
    refusedWith(await w.ask("ann", fileOnItsOwn, { ...given, page: "INFO-none" }), "document_unknown");
    w.here.idle.add("ann");
    refusedWith(await w.ask("ann", fileOnItsOwn, given), "capability_missing");
  },

  "a stylesheet two pages were seen with lately stands in for a fetch, and says so": async (state, env) => {
    const w = await world(state, env);
    const css = "https://records.example.gov/site.css";
    w.net.on(css, { headers: { "content-type": "text/css" }, body: "body{}" });
    for (const path of ["a", "b", "c"]) {
      const address = `https://records.example.gov/${path}`;
      w.net.on(address, { headers: HTML, body: html(`<link rel="stylesheet" href="/site.css"><p>${path}</p>`) });
      const { document } = await w.captured("ann", address);
      const { items } = await w.done("ann", partsOf, { document, after: null, limit: 10 });
      assert.equal(items[0]?.reused, path === "c");
      assert.equal(items[0]?.held?.capture, sha256("body{}"));
    }
    assert.equal(w.net.asked().filter((address) => address === css).length, 2);
  },

  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  "a copy an archive served is held at C as a version of the document's own address": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, "unreachable");
    for (let i = 0; i < 3; i += 1) await w.capture("ann", PAGE);
    w.net.on(/^https:\/\/web\.archive\.org\/cdx\//, {
      headers: { "content-type": "application/json" },
      body: JSON.stringify([
        ["urlkey", "timestamp", "original", "mimetype", "statuscode", "digest", "length"],
        ["gov,example,records)/minutes/2026-03", "20260401000000", PAGE, "text/plain", "200", "AAAA", "11"],
      ]),
    });
    w.net.on(/^https:\/\/web\.archive\.org\/web\//, {
      headers: { "content-type": "text/plain", "memento-datetime": "Wed, 01 Apr 2026 00:00:00 GMT" },
      body: "the minutes",
    });
    const outcome = await w.captured("ann", PAGE);
    assert.deepEqual([outcome.grade.letter, outcome.grade.rests], ["C", "archived"]);
    const held = await w.heldBy("ann", outcome.document);
    assert.equal(held.address, PAGE);
    const [receipt] = await w.receipts("ann", outcome.capture);
    assert.equal(receipt?.route, "archive");
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const direct = await w.capture("bo", PAGE);
    // canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
    assert.equal(direct.outcome === "already_held" && direct.grade.letter, "B");
  },
});

const args = {
  address: PAGE,
  page: "as_served",
  weighing: FACT,
  purpose: NOTHING,
  archiveSave: "declined",
  signIn: null,
} as const;

const list = async (w: Awaited<ReturnType<typeof world>>) =>
  (await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 })).items;

/** Answers for a file, or the rest of one that is asked for, each piece of which takes half a second to come; and notes
 *  the range each request asked for. */
const slowFile =
  (w: World, bytes: Uint8Array, asked: (string | undefined)[]) =>
  ({ headers }: Pick<Sent, "headers">): Page => {
    const range = headers.find(({ name }) => name === "range")?.value;
    asked.push(range);
    const from = range === undefined ? 0 : Number(/bytes=(\d+)-/.exec(range)?.[1]);
    const left = bytes.subarray(from);
    const pieces = Array.from({ length: Math.ceil(left.length / MIB) }, (_, i) => left.slice(i * MIB, (i + 1) * MIB));
    return {
      status: range === undefined ? 200 : 206,
      headers: {
        "content-type": "application/octet-stream",
        etag: '"whole"',
        ...(range === undefined ? {} : { "content-range": `bytes ${from}-${bytes.length - 1}/${bytes.length}` }),
      },
      body: slowly(pieces, () => w.clock.advance(SECOND / 2)),
    };
  };

/** A body whose every piece takes some of the cases' time to come. */
function slowly(pieces: readonly Uint8Array[], each: () => void): readonly Uint8Array[] {
  return new Proxy(pieces as Uint8Array[], {
    get: (target, name) => {
      if (name === "map")
        return (convert: (piece: Uint8Array) => Uint8Array) =>
          slowly(
            target.map((piece) => convert(piece)),
            each,
          );
      if (typeof name === "string" && /^\d+$/.test(name)) each();
      return Reflect.get(target, name) as unknown;
    },
  });
}

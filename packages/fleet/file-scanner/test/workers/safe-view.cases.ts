import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type SafeView, scannerLimits } from "../../contract.ts";
import type { ContainerFetch } from "../../src/deps.ts";
import { bytesOf, HOUR, json, passing, stored, world } from "./world.ts";

const MIB = 1 << 20;
/** A renderer that reads the document whole and answers `mebibytes` of a view with the headers given. */
const answering =
  (mebibytes: number, headers: Record<string, string> = {}): ContainerFetch =>
  async (_path, init) => {
    await new Response(init?.body ?? null).arrayBuffer();
    let left = mebibytes;
    const body = new ReadableStream({
      pull(c) {
        if (left-- > 0) c.enqueue(new Uint8Array(MIB));
        else c.close();
      },
    });
    return new Response(body, {
      headers: {
        "x-digest": "ab".repeat(32),
        "x-pages": "2",
        "x-source-pages": "2",
        "x-source-pages-exact": "true",
        ...headers,
      },
    });
  };
const refusing =
  (body: object, status = 422): ContainerFetch =>
  async (_path, init) => {
    await new Response(init?.body ?? null).arrayBuffer();
    return json(body, status);
  };
const particulars = ({ pdf, ...rest }: SafeView) => rest;

export const Cases = casesObject({
  // canon:mmht2j — Safe view
  "a document is drawn within the limits the scanner states, and the view's particulars come with it": async (
    _s,
    env,
  ) => {
    let asked = new URL("http://none");
    let sent = "";
    const w = world(env.BUCKET, {
      renderer: async (path, init) => {
        asked = new URL(path, "http://image");
        const copy = await new Response(init?.body ?? null).text();
        sent = copy;
        return answering(1)(path);
      },
    });
    const target = await stored(env.BUCKET, bytesOf("%PDF-1.4 a document"), 5);
    const view = await w.scanner.safeView({ target, route: "pdf" });
    assert.ok(view.ok);
    assert.equal((await new Response(view.pdf).arrayBuffer()).byteLength, MIB);
    assert.deepEqual(particulars(view), {
      ok: true,
      digest: "ab".repeat(32),
      pages: 2,
      sourcePages: 2,
      sourcePagesExact: true,
      truncated: false,
    });
    assert.equal(sent, "%PDF-1.4 a document");
    assert.deepEqual(Object.fromEntries(asked.searchParams), {
      route: "pdf",
      dpi: String(scannerLimits.safeViewDpi),
      pages: "500",
      bytes: String(scannerLimits.safeViewBytes),
      ms: String(scannerLimits.renderMs),
      entries: String(scannerLimits.clamav.files),
      directoryBytes: String(scannerLimits.clamav.directoryBytes),
    });
  },

  // canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
  "a view of fewer pages than the document has says that it stops there": async (_s, env) => {
    const target = await stored(env.BUCKET, bytesOf("a long one"));
    const renderer = answering(1, { "x-pages": "500", "x-source-pages": "501", "x-source-pages-exact": "false" });
    const view = await world(env.BUCKET, { renderer }).scanner.safeView({ target, route: "office" });
    assert.ok(view.ok);
    await view.pdf.cancel();
    assert.deepEqual([view.pages, view.sourcePages, view.sourcePagesExact, view.truncated], [500, 501, false, true]);
  },

  "each refusal of the renderer is stated with whether a later call may succeed": async (_s, env) => {
    const target = await stored(env.BUCKET, bytesOf("a document"));
    const drawingFailed = { ok: false, code: "render-failed", cause: "drawing-failed" };
    const cases: [ContainerFetch, object][] = [
      [refusing({ ok: false, code: "encrypted" }), { ok: false, code: "encrypted", again: false }],
      [refusing({ ok: false, code: "time-limit" }), { ok: false, code: "time-limit", again: true }],
      [
        refusing({ ok: false, code: "not-renderable", cause: "conversion-failed" }),
        { ok: false, code: "not-renderable", cause: "conversion-failed", again: false },
      ],
      [
        refusing({ ...drawingFailed, cause: "first-page-over-limit" }),
        { ...drawingFailed, cause: "first-page-over-limit", again: false },
      ],
      [refusing(drawingFailed), { ...drawingFailed, again: false }],
      [refusing({ ok: false, code: "container-failed" }, 500), { ...drawingFailed, again: true }],
      [answering(1, { "x-pages": "none" }), { ...drawingFailed, again: false }],
      ...[503, 500, 429].map((status): [ContainerFetch, object] => [
        // As the platform says that no container could be had.
        async (_path, init) => {
          await new Response(init?.body ?? null).arrayBuffer();
          return new Response("There is no Container instance available at this time.", { status });
        },
        { ...drawingFailed, cause: "renderer-unavailable", again: true },
      ]),
      [() => Promise.reject(new Error("down")), { ...drawingFailed, cause: "renderer-unavailable", again: true }],
      [
        answering(1, { "content-length": String(scannerLimits.safeViewBytes + 1) }),
        { ...drawingFailed, cause: "view-over-limit", again: false },
      ],
    ];
    for (const [renderer, refusal] of cases) {
      assert.deepEqual(await world(env.BUCKET, { renderer }).scanner.safeView({ target, route: "pdf" }), refusal);
    }
    let hanging = false;
    const w = world(env.BUCKET, {
      renderer: async (_path, init) => {
        await new Response(init?.body ?? null).arrayBuffer();
        hanging = true;
        return new Promise<Response>(() => {});
      },
    });
    const never = w.scanner.safeView({ target, route: "pdf" });
    await passing(w, HOUR, () => hanging);
    assert.deepEqual(await never, { ok: false, code: "time-limit", again: true });
  },

  "a view that streams more than its most ends in an error, and one of exactly its most is whole": async (_s, env) => {
    const target = await stored(env.BUCKET, bytesOf("a document"));
    const most = scannerLimits.safeViewBytes / MIB;
    const over = await world(env.BUCKET, { renderer: answering(most + 1) }).scanner.safeView({ target, route: "pdf" });
    assert.ok(over.ok);
    await assert.rejects(new Response(over.pdf).arrayBuffer());
    const exact = await world(env.BUCKET, { renderer: answering(most) }).scanner.safeView({ target, route: "pdf" });
    assert.ok(exact.ok);
    assert.equal((await new Response(exact.pdf).arrayBuffer()).byteLength, scannerLimits.safeViewBytes);
  },

  // canon:w8k4kq — The file scanner reads a duplicate of the stored bytes, never changes a capture, and sends only to the tool named for the call
  "a document that does not hold to its digest is never drawn, whatever the renderer answered": async (_s, env) => {
    const target = await stored(env.BUCKET, bytesOf("the document as captured"));
    await env.BUCKET.put(target.objects[0]?.key ?? "", "the document as tampered");
    const renderer: ContainerFetch = async (path, init) => {
      await new Response(init?.body ?? null).arrayBuffer().catch(() => {});
      return answering(1)(path);
    };
    const w = world(env.BUCKET, { renderer });
    assert.deepEqual(await w.scanner.safeView({ target, route: "pdf" }), { ok: false, code: "digest-mismatch" });
    const large = await stored(env.BUCKET, new Uint8Array(4 * MIB));
    const hasty = world(env.BUCKET, { renderer: () => answering(1)("") });
    assert.deepEqual(await hasty.scanner.safeView({ target: large, route: "pdf" }), {
      ok: false,
      code: "render-failed",
      cause: "drawing-failed",
      again: true,
    });
  },

  "a request that names no stored document or no route is refused, and nothing is drawn": async (_s, env) => {
    const { scanner } = world(env.BUCKET);
    const target = await stored(env.BUCKET, bytesOf("a document"));
    const none = { digest: "1".repeat(64), objects: [{ key: "files/no", bytes: 1, digest: "1".repeat(64) }] };
    const large = { ...none, objects: none.objects.map((o) => ({ ...o, bytes: scannerLimits.scanBytes + 1 })) };
    const code = async (request: object) => {
      const answer = await scanner.safeView(request as Parameters<typeof scanner.safeView>[0]);
      return answer.ok ? null : answer.code;
    };
    assert.equal(await code({ target, route: "spreadsheet" }), "bad-route");
    assert.equal(await code({ target: { digest: "z" }, route: "pdf" }), "bad-target");
    assert.equal(await code({ target: none, route: "pdf" }), "file-not-found");
    assert.equal(await code({ target: large, route: "pdf" }), "too-large");
    const unbound = await world(null).scanner.safeView({ target, route: "pdf" });
    assert.deepEqual(unbound, { ok: false, code: "store-not-bound" });
  },
});

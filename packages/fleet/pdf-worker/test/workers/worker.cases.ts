// The worker's entry, driven through the contract's client over a binding that calls it, as the main program does.

import assert from "node:assert/strict";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type PagesRead, type PdfWorker, type PdfWorkerBinding, pdfWorker, type ReadRequest } from "../../contract.ts";
import worker, { type Env } from "../../src/worker.ts";
import { type Body, digestOf, linesOf, pdfOf, textPdf } from "./pdf.ts";

/** A service binding to the worker deployed with `env`. */
const bindingTo = (env: Env): PdfWorkerBinding => ({
  fetch: (url, init) => worker.fetch(new Request<unknown, IncomingRequestCfProperties>(url, init), env),
});

/** What a file store gives for a file, as far as the worker reads it. */
type Stored = Pick<R2ObjectBody, "size" | "body" | "arrayBuffer">;

const stored = (bytes: Uint8Array, size = bytes.length): Stored => {
  const response = new Response(bytes.slice());
  return { size, body: response.body as ReadableStream, arrayBuffer: () => response.arrayBuffer() };
};

/** A file store of captured files, keeping what was asked of it: the name of every member used and every key got. */
class Files {
  readonly used = new Set<string>();
  readonly got: string[] = [];
  readonly #get: (key: string) => Stored | null;

  constructor(get: (key: string) => Stored | null) {
    this.#get = get;
  }

  get store(): Pick<R2Bucket, "get"> {
    const target = {
      get: async (key: string) => {
        this.got.push(key);
        return this.#get(key);
      },
    };
    return new Proxy(target, {
      get: (object, name) => {
        this.used.add(String(name));
        return Reflect.get(object, name);
      },
    }) as unknown as Pick<R2Bucket, "get">;
  }
}

/** The worker over a store holding `bytes` as one capture of the record, and the request for it. */
function holding(bytes: Uint8Array): { worker: PdfWorker; request: ReadRequest; files: Files } {
  const capture = digestOf(bytes);
  const files = new Files((key) => (key === `bio/captures/${capture}` ? stored(bytes) : null));
  return {
    worker: pdfWorker(bindingTo({ CAPTURES: files.store, VERSION: "1.2.3" })),
    request: { capture, namespace: "bio" },
    files,
  };
}

async function readOf(bytes: Uint8Array, range: Pick<ReadRequest, "from" | "count"> = {}): Promise<PagesRead> {
  const { worker, request } = holding(bytes);
  const answer = await worker.readText({ ...request, ...range });
  assert.ok(answer.ok, JSON.stringify(answer));
  return answer;
}

const linesIn = (text: string): readonly string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

const pagesOfLines = (count: number, lines = 4): readonly (readonly string[])[] =>
  Array.from({ length: count }, (_, page) => linesOf(page, lines));

const tenPages = textPdf(pagesOfLines(10));

/** The first `share` of a file's bytes. */
const cutAt = (bytes: Uint8Array, share: number): Uint8Array => bytes.slice(0, Math.floor(bytes.length * share));

export const Cases = casesObject({
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  "each page's text is read, in fonts that state no character map": async () => {
    const pages = pagesOfLines(6);
    const read = await readOf(textPdf(pages, { fonts: ["WinAnsiEncoding", "MacRomanEncoding"] }));
    assert.deepEqual(
      read.pages.map((page) => [page.page, linesIn(page.text), page.unread]),
      pages.map((lines, page) => [page, lines, null]),
    );
    assert.deepEqual([read.pageCount, read.from, read.cutShort], [6, 0, false]);
  },

  // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
  "a page with no text, or only white space, says that none was recovered": async () => {
    const read = await readOf(textPdf([["first"], [], ["   "], ["last"]]));
    assert.deepEqual(
      read.pages.map((page) => page.unread),
      [null, "no-text-recovered", "no-text-recovered", null],
    );
  },

  "only the pages asked for are answered, and a count past the end stops at the last page": async () => {
    for (const [range, from, pages] of [
      [{ from: 3, count: 3 }, 3, [3, 4, 5]],
      [{ from: 8, count: 50 }, 8, [8, 9]],
      [{ from: 7 }, 7, [7, 8, 9]],
      [{ count: 2 }, 0, [0, 1]],
      [{ from: 2, count: 0 }, 2, []],
      [{ from: 50 }, 50, []],
    ] as const) {
      const read = await readOf(tenPages, range);
      assert.deepEqual([read.pageCount, read.from], [10, from]);
      assert.deepEqual(
        read.pages.map((page) => [page.page, linesIn(page.text)]),
        pages.map((page) => [page, linesOf(page)]),
      );
    }
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a damaged page, and those after it that the engine cannot reach, are named and never dropped": async () => {
    const page = (contents: number): string =>
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contents} 0 R >>`;
    const shows = (text: string): Body => new TextEncoder().encode(`BT /F1 10 Tf 72 700 Td (${text}) Tj ET`);
    const read = await readOf(
      pdfOf([
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [4 0 R 5 0 R 6 0 R] /Count 3 >>",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
        page(7),
        "(not a page)",
        page(8),
        shows("first"),
        shows("last"),
      ]),
    );
    assert.deepEqual(read.pages, [
      { page: 0, text: "first", unread: null },
      { page: 1, text: "", unread: "page-unreadable" },
      { page: 2, text: "", unread: "page-unreadable" },
    ]);
  },

  "a file cut short is read as far as it goes, and the pages it lost are named": async () => {
    const pages = pagesOfLines(30, 6);
    const cut = cutAt(textPdf(pages), 0.7);
    const read = await readOf(cut);
    assert.deepEqual([read.pageCount, read.cutShort, read.pages.length], [30, true, 30]);
    const lost = read.pages.findIndex((page) => page.unread !== null);
    // Seven tenths of the bytes hold about seven tenths of the pages.
    assert.ok(lost >= 19 && lost <= 23, `the first page lost is ${lost}`);
    for (const { page, text, unread } of read.pages) {
      if (page < lost) assert.deepEqual([linesIn(text), unread], [pages[page], null]);
      // The cut may fall between the first page lost and its content.
      else if (page === lost) assert.equal(text, "");
      else assert.deepEqual([text, unread], ["", "page-unreadable"]);
    }
    const range = await readOf(cut, { from: lost - 1, count: 2 });
    assert.deepEqual(range.pages, read.pages.slice(lost - 1, lost + 1));
  },

  "a file cut inside a later revision is read, and said to be cut short": async () => {
    const whole = textPdf(pagesOfLines(3));
    const revision = new TextEncoder().encode(`4 0 obj\n<< /Type /Page ${"/Filler (of a page) ".repeat(80)}`);
    const cut = new Uint8Array(whole.length + revision.length);
    cut.set(whole);
    cut.set(revision, whole.length);
    // The last object still whole is followed by the first revision's closing index.
    assert.equal((await readOf(cut)).cutShort, false);
    const second = new TextEncoder().encode("9 0 obj\n<< >>\nendobj\n");
    const later = new Uint8Array(whole.length + second.length + revision.length);
    later.set(whole);
    later.set(second, whole.length);
    later.set(revision, whole.length + second.length);
    const read = await readOf(later);
    assert.equal(read.cutShort, true);
    assert.deepEqual(
      read.pages.map((page) => linesIn(page.text)),
      pagesOfLines(3),
    );
  },

  "a cut file that declares more pages than a document may have is read for the pages it holds": async () => {
    const read = await readOf(cutAt(textPdf(pagesOfLines(30), { count: 2_000_000_000 }), 0.7), { count: 1 });
    assert.ok(read.pageCount <= 30, `${read.pageCount} pages`);
    assert.deepEqual(linesIn(read.pages[0]?.text ?? ""), linesOf(0));
  },

  "an encrypted document is read when its password is empty, and refused by name when one is needed": async () => {
    for (const method of ["rc4", "aes"] as const) {
      const pages = pagesOfLines(3);
      const open = await readOf(textPdf(pages, { encryption: { method, user: "" } }));
      assert.deepEqual(
        open.pages.map((page) => linesIn(page.text)),
        pages,
      );
      const { worker, request } = holding(textPdf(pages, { encryption: { method, user: "secret" } }));
      assert.deepEqual(await worker.readText(request), { ok: false, build: "1.2.3", code: "password-required" });
    }
  },

  "a file that is not a PDF, and a PDF with no pages to open, are unreadable": async () => {
    for (const bytes of [
      new TextEncoder().encode("this is not a pdf at all"),
      new Uint8Array(0),
      new TextEncoder().encode(
        "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n",
      ),
    ]) {
      const { worker, request } = holding(bytes);
      assert.deepEqual(await worker.readText(request), { ok: false, build: "1.2.3", code: "document-unreadable" });
    }
  },

  "a request the contract does not describe is refused by its first wrong field, and the store is not asked":
    async () => {
      const { request, files } = holding(tenPages);
      const binding = bindingTo({ CAPTURES: files.store });
      const ask = async (body: string): Promise<unknown> =>
        (await binding.fetch("https://pdf-worker/read", { method: "POST", body })).json();
      const { capture } = request;
      const wrong: readonly (readonly [field: string, body: unknown])[] = [
        ["body", null],
        ["body", 7],
        ["capture", {}],
        ["capture", { ...request, capture: capture.slice(1) }],
        ["capture", { ...request, capture: `${capture}a` }],
        ["capture", { ...request, capture: `g${capture.slice(1)}` }],
        ["capture", { ...request, capture: "A".repeat(64) }],
        ["capture", { capture: 12, namespace: "other", from: -1 }],
        ["namespace", { capture }],
        ["namespace", { ...request, namespace: "Scratch" }],
        ["namespace", { ...request, namespace: "" }],
        ["namespace", { ...request, namespace: "constructor" }],
        ["namespace", { ...request, namespace: ["bio"], from: -1 }],
        ...[-1, 1.5, "2", null].flatMap((value) => [
          ["from", { ...request, from: value, count: value }] as const,
          ["count", { ...request, count: value }] as const,
        ]),
      ];
      for (const [field, body] of wrong) {
        const refused = { ok: false, build: null, code: "request-malformed", field };
        assert.deepEqual(await ask(JSON.stringify(body)), refused, JSON.stringify(body));
      }
      assert.deepEqual(await ask("{not json"), { ok: false, build: null, code: "request-malformed", field: "body" });
      assert.deepEqual(files.got, []);
    },

  // canon:zj31fe — Scratch
  "a capture is read from the namespace named, and one the store has no file for is said to have none": async () => {
    const { worker, request, files } = holding(tenPages);
    const none = { ok: false, build: "1.2.3", code: "no-file-at-digest" };
    assert.deepEqual(await worker.readText({ ...request, namespace: "scratch" }), none);
    assert.deepEqual(await worker.readText({ ...request, capture: "f".repeat(64) }), none);
    assert.deepEqual(files.got, [`scratch/captures/${request.capture}`, `bio/captures/${"f".repeat(64)}`]);
  },

  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  "a file over the worker's bound is not opened, and its size and the bound are given": async () => {
    const bound = boundOf("pdf", "worker_bytes");
    const request = { capture: digestOf(tenPages), namespace: "bio" } as const;
    let opened = 0;
    const ofSize = (size: number): PdfWorker => {
      const files = new Files(() => {
        const file = stored(tenPages, size);
        return {
          ...file,
          arrayBuffer: () => {
            opened++;
            return file.arrayBuffer();
          },
        };
      });
      return pdfWorker(bindingTo({ CAPTURES: files.store }));
    };
    assert.deepEqual(await ofSize(bound + 1).readText(request), {
      ok: false,
      build: null,
      code: "over-worker-bound",
      size: bound + 1,
      bound,
      key: "limit.pdf.worker_bytes",
    });
    assert.equal(opened, 0);
    assert.equal((await ofSize(bound).readText(request)).ok, true);
    assert.equal(opened, 1);
  },

  "a file store not bound, one that fails, and a file that breaks off are each said": async () => {
    const request = { capture: digestOf(tenPages), namespace: "bio" } as const;
    const codeOver = async (env: Env): Promise<unknown> => {
      const answer = await pdfWorker(bindingTo(env)).readText(request);
      return answer.ok ? "read" : answer.code;
    };
    const failing = new Files(() => {
      throw new Error("the store is down");
    });
    const breaking = new Files(() => ({
      ...stored(tenPages),
      arrayBuffer: () => Promise.reject(new Error("the connection was lost")),
    }));
    assert.equal(await codeOver({}), "file-store-unbound");
    assert.equal(await codeOver({ CAPTURES: failing.store }), "file-store-failed");
    assert.equal(await codeOver({ CAPTURES: breaking.store }), "file-store-failed");
  },

  // canon:qjapzr — A fleet member holds no record and writes nothing to it
  "the file store is only ever read from": async () => {
    for (const bytes of [tenPages, cutAt(tenPages, 0.7), new Uint8Array(3)]) {
      const { worker, request, files } = holding(bytes);
      await worker.readText(request);
      assert.deepEqual([...files.used], ["get"]);
    }
  },

  "the same request is answered the same, whatever was read before or beside it": async () => {
    const { worker, request } = holding(tenPages);
    const locked = holding(textPdf([["held"]], { encryption: { method: "aes", user: "secret" } }));
    const first = await worker.readText(request);
    await locked.worker.readText(locked.request);
    const [beside, again] = await Promise.all([
      worker.readText(request),
      worker.readText(request),
      locked.worker.readText(locked.request),
    ]);
    assert.deepEqual([beside, again], [first, first]);
  },

  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "every answer says which build gave it, and none is invented for a deployment that states none": async () => {
    const files = new Files(() => stored(tenPages)).store;
    const request = { capture: digestOf(tenPages), namespace: "bio", count: 1 } as const;
    for (const [env, build] of [
      [{ CAPTURES: files, VERSION: "4.5.6" }, "4.5.6"],
      [{ CAPTURES: files }, null],
      [{ CAPTURES: files, VERSION: "" }, null],
    ] as const) {
      const client = pdfWorker(bindingTo(env));
      assert.deepEqual(await client.version(), { ok: true, worker: "pdf-worker", build });
      const read = await client.readText(request);
      assert.ok(read.ok);
      assert.equal(read.build, build);
    }
  },

  // canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
  "nothing else is answered": async () => {
    const env = { VERSION: "1.2.3" };
    for (const [method, path] of [
      ["GET", "/read"],
      ["POST", "/version"],
      ["PUT", "/read"],
      ["GET", "/"],
      ["POST", "/"],
      ["GET", "/version/x"],
    ] as const) {
      const request = new Request<unknown, IncomingRequestCfProperties>(`https://pdf-worker${path}`, { method });
      const response = await worker.fetch(request, env);
      assert.deepEqual([response.status, await response.text()], [404, ""], `${method} ${path}`);
    }
  },
});

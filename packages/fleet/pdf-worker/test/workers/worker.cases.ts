// The worker's entry, driven through the contract's client over a binding that calls it, as the main program does.

import assert from "node:assert/strict";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type PagesRead, type PdfWorker, type PdfWorkerBinding, pdfWorker, type ReadRequest } from "../../contract.ts";
import worker, { type Env } from "../../src/worker.ts";
import { type Body, beforeIndex, compositeFont, digestOf, linesOf, pageOf, pdfOf, textPdf } from "./pdf.ts";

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

const linesIn = (text: string): readonly string[] => (text === "" ? [] : text.split("\n"));

const latin1 = (text: string): Uint8Array => Uint8Array.from(text, (character) => character.charCodeAt(0));

const joined = (...parts: readonly Uint8Array[]): Uint8Array => new Uint8Array(Buffer.concat(parts));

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

  "a line feed stands between one line and the next, and nowhere else": async () => {
    const read = await readOf(textPdf([["one line", "and the next", "the last"], ["alone"]]));
    assert.deepEqual(
      read.pages.map((page) => page.text),
      ["one line\nand the next\nthe last", "alone"],
    );
  },

  "text placed outside the page's box is left out": async () => {
    const shown = "BT /F1 12 Tf 72 700 Td (inside) Tj 0 -2000 Td (below) Tj 1000 2000 Td (right) Tj ET";
    assert.equal((await readOf(pageOf(shown))).pages[0]?.text, "inside");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
  "a character the engine cannot decode is left out and counted, never given as its glyph's number": async () => {
    const glyphs = "/F2 12 Tf <0024002500260027> Tj";
    const amongText = `BT /F1 12 Tf 72 700 Td (Total due) Tj 0 -20 Td ${glyphs} /F1 12 Tf 0 -20 Td (end) Tj ET`;
    const map = latin1(
      "begincmap 1 begincodespacerange <0000> <FFFF> endcodespacerange 2 beginbfchar <0024> <0041> <0026> <0042> endbfchar endcmap",
    );
    const unmapped = compositeFont("Unmapped", "Identity-H", "Identity");
    const read = async (content: string, others: readonly Body[]) => {
      const [page] = (await readOf(pageOf(content, "/F2 6 0 R", others))).pages;
      return [page?.text, page?.unread, page?.undetermined];
    };
    assert.deepEqual(await read(amongText, [unmapped]), ["Total due\n\nend", null, 4]);
    assert.deepEqual(await read(`BT 72 700 Td ${glyphs} ET`, [unmapped]), ["", "no-text-recovered", 4]);
    // The font in force before the state was saved is in force again once it is restored.
    const restored =
      "BT /F1 12 Tf 72 700 Td (kept) Tj ET q BT /F2 12 Tf 72 680 Td <0024> Tj ET Q BT 72 660 Td (too) Tj ET";
    assert.deepEqual(await read(restored, [unmapped]), ["kept\n\ntoo", null, 1]);
    const partly = [compositeFont("Partly", "Identity-H", "Identity", "/ToUnicode 7 0 R"), map];
    assert.deepEqual(await read(`BT 72 700 Td ${glyphs} ET`, partly), ["AB", null, 2]);
    // Glyph 0x41 is not decoded and would be given as the letter that glyph 0x24 truly shows.
    assert.deepEqual(await read("BT 72 700 Td /F2 12 Tf <002400410026> Tj ET", partly), ["", "no-text-recovered", 3]);
  },

  "a page showing text in a font the engine cannot open says its undetermined characters are not counted": async () => {
    const content =
      "BT /F1 12 Tf 72 700 Td (Total due) Tj 0 -20 Td /F2 12 Tf <0024002500260027> Tj 0 -20 Td /F1 12 Tf (end) Tj ET";
    for (const [encoding, ordering] of [
      ["90ms-RKSJ-H", "Japan1"],
      ["Identity-H", "Japan1"],
      ["UniGB-UCS2-H", "GB1"],
    ] as const) {
      const read = await readOf(pageOf(content, "/F2 6 0 R", [compositeFont("Predefined", encoding, ordering)]));
      assert.deepEqual(read.pages, [{ page: 0, text: "Total due\nend", unread: null, undetermined: null }], encoding);
    }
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

  "only the pages asked for are decoded": async () => {
    const contents = Array.from({ length: 10 }, (_, page) => ({
      deflated: latin1(`BT /F1 10 Tf 72 700 Td (page ${page}) Tj ET`),
    }));
    const bytes = pdfOf([
      "<< /Type /Catalog /Pages 2 0 R >>",
      `<< /Type /Pages /Kids [${contents.map((_, page) => `${4 + 2 * page} 0 R`).join(" ")}] /Count 10 >>`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      ...contents.flatMap((content, page): Body[] => [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * page} 0 R >>`,
        content,
      ]),
    ]);
    // Every page's content is compressed, and each is decompressed by the platform when it is decoded.
    const runtime = globalThis as unknown as { DecompressionStream: typeof DecompressionStream };
    const platforms = runtime.DecompressionStream;
    let decoded = 0;
    runtime.DecompressionStream = class extends platforms {
      constructor(format: ConstructorParameters<typeof DecompressionStream>[0]) {
        super(format);
        decoded++;
      }
    };
    const decodedFor = async (range: Pick<ReadRequest, "from" | "count">): Promise<number> => {
      decoded = 0;
      const read = await readOf(bytes, range);
      assert.ok(read.pages.every(({ page, text }) => text === `page ${page}`));
      return decoded;
    };
    try {
      const forOne = await decodedFor({ from: 4, count: 1 });
      assert.ok(forOne > 0);
      assert.equal(await decodedFor({ from: 3, count: 2 }), 2 * forOne);
      assert.equal(await decodedFor({}), 10 * forOne);
    } finally {
      runtime.DecompressionStream = platforms;
    }
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "whole pages beyond the number the page tree states are read, not called unreadable": async () => {
    const pages = pagesOfLines(5);
    for (const encryption of [undefined, { method: "aes", user: "" }] as const) {
      for (const count of [2, 0, -1]) {
        const file = holding(textPdf(pages, { count, ...(encryption === undefined ? {} : { encryption }) }));
        const read = await file.worker.readText(file.request);
        assert.ok(read.ok);
        assert.deepEqual([read.pageCount, read.cutShort], [5, false]);
        assert.deepEqual(
          read.pages.map((page) => linesIn(page.text)),
          pages,
        );
      }
    }
    const cut = await readOf(beforeIndex(textPdf(pages, { count: 2 })), { from: 3 });
    assert.deepEqual(
      [cut.pageCount, cut.cutShort, cut.pages.map((page) => linesIn(page.text))],
      [5, true, pages.slice(3)],
    );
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
      { page: 0, text: "first", unread: null, undetermined: 0 },
      { page: 1, text: "", unread: "page-unreadable", undetermined: null },
      { page: 2, text: "", unread: "page-unreadable", undetermined: null },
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
    const second = latin1("9 0 obj\n<< >>\nendobj\n");
    // The first is cut before any object of the later revision ends, and the second after one has.
    for (const file of [cut, joined(whole, second, revision)]) {
      const read = await readOf(file);
      assert.equal(read.cutShort, true);
      assert.deepEqual(
        read.pages.map((page) => linesIn(page.text)),
        pagesOfLines(3),
      );
    }
    // What follows a whole file and is no object is no later revision.
    assert.equal((await readOf(joined(whole, latin1("\0".repeat(3000))))).cutShort, false);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a cut file is read by its catalog, however its catalog is written and whatever else mentions one": async () => {
    const shown = "BT /F1 12 Tf 72 700 Td (first) Tj ET";
    const longCatalog = `/Lang (en) /ViewerPreferences << /Note (${"y".repeat(300)}) >> /Type /Catalog`;
    for (const file of [
      pageOf(shown, "", [], longCatalog),
      pageOf(shown, "", ["<< /Title (records /Catalog) >>", "<< /Kind /Catalog >>", "<< /Type /Catalog >>"]),
    ]) {
      const read = await readOf(beforeIndex(file));
      assert.deepEqual([read.cutShort, read.pages.map((page) => page.text)], [true, ["first"]]);
    }
  },

  "a cut encrypted document is read or refused as a whole one is, and unreadable once its key is lost": async () => {
    const pages = pagesOfLines(3);
    const answerTo = async (bytes: Uint8Array): Promise<unknown> => {
      const { worker, request } = holding(bytes);
      const answer = await worker.readText(request);
      return answer.ok ? answer.pages.map((page) => linesIn(page.text)) : answer.code;
    };
    const cut = (method: "rc4" | "aes" | "aes256", user: string): Uint8Array =>
      beforeIndex(textPdf(pages, { encryption: { method, user } }));
    assert.deepEqual(await answerTo(cut("aes256", "")), pages);
    assert.equal(await answerTo(cut("aes256", "secret")), "password-required");
    // Each of these keys is made from the identifier that went with the trailer.
    for (const method of ["rc4", "aes"] as const) {
      for (const user of ["", "secret"]) assert.equal(await answerTo(cut(method, user)), "document-unreadable");
    }
    // A trailer at the front, as a linearized file has, names an encryption dictionary that was cut away.
    const front = latin1("%PDF-1.7\ntrailer\n<< /Root 1 0 R /Encrypt 99 0 R /ID [<00> <00>] >>\n");
    const lost = cutAt(textPdf(pages, { encryption: { method: "aes", user: "" } }), 0.5);
    assert.equal(await answerTo(joined(front, lost)), "document-unreadable");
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

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a file over the bound is refused the same when the store fails as it is let go": async () => {
    const size = boundOf("pdf", "worker_bytes") + 1;
    const files = new Files(() => {
      const body = new ReadableStream({ cancel: () => Promise.reject(new Error("the connection was lost")) });
      return { size, body, arrayBuffer: () => Promise.reject(new Error("the file was asked for")) };
    });
    const answer = await pdfWorker(bindingTo({ CAPTURES: files.store, VERSION: "1.2.3" })).readText({
      capture: digestOf(tenPages),
      namespace: "bio",
    });
    assert.deepEqual([answer.ok, "code" in answer && answer.code], [false, "over-worker-bound"]);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "bytes that are not the capture's are not read as it": async () => {
    const files = new Files(() => stored(tenPages));
    const client = pdfWorker(bindingTo({ CAPTURES: files.store, VERSION: "1.2.3" }));
    assert.deepEqual(await client.readText({ capture: "b".repeat(64), namespace: "bio" }), {
      ok: false,
      build: "1.2.3",
      code: "digest-mismatched",
    });
  },

  "a cut file the store loses, fails to give or gives short at its second reading is a failure of the store":
    async () => {
      const cut = cutAt(tenPages, 0.7);
      const short = { ...stored(cut.slice(1)), size: cut.length };
      const seconds: readonly (() => Stored | null)[] = [
        () => null,
        () => {
          throw new Error("the store is down");
        },
        () => short,
      ];
      for (const second of seconds) {
        let asked = 0;
        const files = new Files(() => (asked++ === 0 ? stored(cut) : second()));
        const client = pdfWorker(bindingTo({ CAPTURES: files.store, VERSION: "1.2.3" }));
        assert.deepEqual(await client.readText({ capture: digestOf(cut), namespace: "bio" }), {
          ok: false,
          build: "1.2.3",
          code: "file-store-failed",
        });
        assert.equal(asked, 2);
      }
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
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "a request of another build's is refused by name, with the build it reached": async () => {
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
      const refused = { ok: false, build: "1.2.3", code: "request-unrecognized" };
      assert.deepEqual([response.status, await response.json()], [404, refused], `${method} ${path}`);
    }
  },
});

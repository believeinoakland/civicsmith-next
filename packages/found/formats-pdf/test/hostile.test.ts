// Files built to cost: each structure a hostile file can repeat, nest, fan out or overstate is held to a ceiling, so a
// small file never buys unbounded work or memory, and what passes a ceiling is stated, never read as clean or whole.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import type { PdfDocument } from "../contract.ts";
import {
  hostile,
  openPdf,
  openPdfRange,
  pageFacts,
  pageImages,
  pageShowsText,
  pdfTitle,
  readActive,
  readPdf,
} from "./support/contract.ts";
import { build, bytesOf, cat, doc, flate } from "./support/pdf.ts";

const MIB = 1_048_576;
const elapsed = async <T>(fn: () => Promise<T>): Promise<{ value: T; ms: number }> => {
  const t = performance.now();
  const value = await fn();
  return { value, ms: performance.now() - t };
};

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a file of 100,000 unclosed object headers, or as many unclosed trailers, opens in time proportional to its length", async () => {
  const headers = (n: number) => bytesOf(`%PDF-1.7\n${"1 0 obj <<\n".repeat(n)}`);
  const trailers = (n: number) => bytesOf(`%PDF-1.7\n${"trailer <<\n".repeat(n)}`);
  const a1 = await elapsed(() => openPdf(headers(25_000)));
  const a4 = await elapsed(() => openPdf(headers(100_000)));
  const b1 = await elapsed(() => readPdf(trailers(25_000)));
  const b4 = await elapsed(() => readPdf(trailers(100_000)));
  assert.ok(a4.value, "it opens");
  assert.equal(b4.value.ok, true);
  // Four times the input: linear work costs about four times as long, quadratic sixteen. A ratio, not a wall-clock
  // figure, so a slower machine does not fail it (56px7a); the floor keeps a fast small run from inflating it.
  const ratio = (big: number, small: number) => big / Math.max(small, 50);
  assert.ok(ratio(a4.ms, a1.ms) < 9, `headers: ${a1.ms} ms, then ${a4.ms} ms`);
  assert.ok(ratio(b4.ms, b1.ms) < 9, `trailers: ${b1.ms} ms, then ${b4.ms} ms`);
});

test("the files within are looked for in time proportional to the length, however often one part of it is named, left open or repeated", async () => {
  const shapes: Record<string, (n: number) => Uint8Array> = {
    specifications: (n) =>
      build({
        1: "<< /Type /Catalog >>",
        6: { data: "x" },
        7: `[${"() 6 0 R ".repeat(n)}]`,
        8: "<< /F 7 0 R >>",
        9: `[${"<< /RF 8 0 R >>".repeat(n)}]`,
      }),
    unclosed: (n) => bytesOf(`%PDF-1.7\n${Array.from({ length: n }, (_, i) => `${i + 1} 0 obj <<\n`).join("")}`),
    "strings never closed": (n) =>
      bytesOf(`%PDF-1.7\n${Array.from({ length: n * 4 }, (_, i) => `${i + 1} 0 obj (a\n`).join("")}`),
    "streams with no end": (n) =>
      bytesOf(`%PDF-1.7\n${Array.from({ length: n * 4 }, (_, i) => `${i + 1} 0 obj<<>>stream\n`).join("")}`),
    "one label": (n) =>
      build({
        1: "<< /Type /Catalog >>",
        3: `(${"x".repeat(n * 100)})`,
        6: { data: "x" },
        7: `<< /RF << /F [${Array.from({ length: n / 20 }, (_, i) => `3 0 R ${100 + i} 0 R`).join(" ")}] >> >>`,
        ...Object.fromEntries(Array.from({ length: n / 20 }, (_, i) => [100 + i, { data: "x" }])),
      }),
    "one list of names": (n) =>
      build({
        1: "<< /Type /Catalog /Names << /EmbeddedFiles 3 0 R >> >>",
        3: `<< /Kids [${Array.from({ length: n }, (_, i) => `${100 + i} 0 R`).join(" ")}] >>`,
        4: `[${"() 6 0 R ".repeat(n)}]`,
        6: "<< /EF << /F 7 0 R >> >>",
        7: { data: "x" },
        ...Object.fromEntries(Array.from({ length: n }, (_, i) => [100 + i, "<< /Names 4 0 R /Kids 3 0 R >>"])),
      }),
    "one place in an object stream": (n) => {
      const head = Array.from({ length: n * 2 }, (_, i) => `${100 + i} 0 `).join("");
      return build({
        1: "<< /Type /Catalog >>",
        5: { dict: `/Type /ObjStm /N ${n * 2} /First ${head.length}`, data: `${head}[${"1 ".repeat(n * 20)}]` },
      });
    },
    ends: (n) => bytesOf(`%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n${"startxref 1\n".repeat(n * 20)}`),
  };
  for (const [name, shape] of Object.entries(shapes)) {
    const [few, many] = [shape(2_000), shape(8_000)];
    const small = await elapsed(() => readPdf(few));
    const big = await elapsed(() => readPdf(many));
    // A ratio, as above.
    assert.ok(big.ms / Math.max(small.ms, 50) < 9, `${name}: ${small.ms} ms, then ${big.ms} ms`);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("object streams whose objects name one another's are not inflated again without end, and the answer says where it stopped", async () => {
  const streams = 12;
  const file = (each: number): Uint8Array => {
    const objs: Record<number, any> = { 1: "<< /Type /Catalog >>" };
    for (let s = 0; s < streams; s++) {
      const nums = Array.from({ length: each }, (_, i) => 1000 + i * streams + s);
      const values = nums.map((n) => `<< /EF << /F ${n + 1} 0 R /UF ${n + 5} 0 R >> /RF ${n + 7} 0 R >>`);
      let [head, at] = ["", 0];
      nums.forEach((n, i) => {
        head += `${n} ${at} `;
        at += values[i]!.length + 1;
      });
      const data = flate(`${head}${values.join(" ")}${" ".repeat(2e6)}`);
      objs[10 + s] = { dict: `/Type /ObjStm /N ${each} /First ${head.length} /Filter /FlateDecode`, data };
    }
    return build(objs);
  };
  const small = await elapsed(() => readPdf(file(4)));
  const big = await elapsed(() => readPdf(file(48)));
  assert.ok(big.value.active.some(({ kind }: any) => kind === "unread"));
  assert.ok(big.value.notes.some(({ code }: any) => code === "links-unread"));
  // Twelve times as many objects in as many streams, of which each was inflated for every object.
  assert.ok(big.ms / Math.max(small.ms, 50) < 6, `${small.ms} ms, then ${big.ms} ms`);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a small file of very many specifications is answered within a worker's memory, and says where it stopped", async () => {
  const many = (values: readonly string[]): Uint8Array => {
    const nums = values.map((_, i) => 50 + i);
    let [head, at] = ["", 0];
    nums.forEach((n, i) => {
      head += `${n} ${at} `;
      at += values[i]!.length + 1;
    });
    const dict = `/Type /ObjStm /N ${values.length} /First ${head.length} /Filter /FlateDecode`;
    return build({ 1: "<< /Type /Catalog >>", 5: { dict, data: flate(head + values.join(" ")) } });
  };
  for (const values of [Array(8).fill(`[${"<</EF<<>>>>".repeat(60_000)}]`), Array(200_000).fill("<</EF<<>>>>")]) {
    const script = `const { readPdf } = await import(${JSON.stringify(new URL("../contract.ts", import.meta.url).href)});
      const bytes = [];
      for await (const part of process.stdin) bytes.push(part);
      console.log(JSON.stringify((await readPdf(new Uint8Array(Buffer.concat(bytes)))).active));`;
    const args = ["--max-old-space-size=110", "--max-semi-space-size=4", "--input-type=module", "-e", script];
    const { stdout } = spawnSync(process.execPath, args, { input: many(values), encoding: "utf8" });
    const active = JSON.parse(stdout);
    assert.ok(active.some(({ kind, detail }: any) => kind === "unread" && detail === "over-bound"));
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a figure too large to be counted from ends no loop late: widths, code maps, the index and an object stream", async () => {
  const font = (w: string, map = "") =>
    doc([{ content: "BT /F3 10 Tf <0001> Tj ET", resources: "/Font << /F3 30 0 R >>" }], {
      objs: {
        30: "<< /Type /Font /Subtype /Type0 /BaseFont /B /Encoding /Identity-H /DescendantFonts [31 0 R] /ToUnicode 32 0 R >>",
        31: `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /B /W [${w}] >>`,
        32: { data: `begincodespacerange <0000> <FFFF> endcodespacerange 1 beginbfrange ${map} endbfrange` },
      },
    });
  const huge = "9007199254740992";
  const endless = "9".repeat(400);
  const page = { 1: "<< /Type /Catalog /Pages 2 0 R >>", 2: "<< /Type /Pages /Kids [] /Count 0 >>" };
  const index = (dict: string) =>
    build({ ...page, 9: { dict: `/Type /XRef /W [1 1 1] /Root 1 0 R ${dict}`, data: "\x01\x01\x00".repeat(9) } });
  for (const [way, file] of Object.entries({
    "one width": font(`${huge} ${huge} 500`),
    "a width to no end": font(`1 ${endless} 500 ${endless} ${endless} 500 0 ${huge} 500`),
    "a list of widths": font(`${huge} [500 500]`),
    "a code map": font("", `<20000000000000> <20000000000000> <0041> <${"F".repeat(400)}> <${"F".repeat(400)}> <0041>`),
    "an index": index(`/Size ${huge} /Index [${huge} ${huge} 0 ${huge}]`),
    "a size": index(`/Size ${huge}`),
    "an object stream": build({ ...page, 9: { dict: `/Type /ObjStm /N ${huge} /First ${huge}`, data: "5 0 1" } }),
  }))
    assert.equal((await readPdf(file)).ok, true, way);
});

test("an object stream's /N past the pairs its header holds reads those pairs and costs nothing more", async () => {
  const f = build({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [] /Count 0 >>",
    5: { dict: "/Type /ObjStm /N 1000000000 /First 5", data: "10 0 << /Type /Font >>" },
  });
  const { value: d, ms } = await elapsed(() => openPdf(f));
  assert.deepEqual(
    d.dictOf({ t: "ref", n: 10, g: 0 }),
    Object.assign(Object.create(null), { Type: { t: "name", v: "Font" } }),
  );
  assert.ok(ms < 500, `${ms} ms`);
});

// Forms that each paint the next form ten times, `depth` deep, the last showing one character.
function fanOut(depth: number, leaf = "BT /F1 1 Tf (x) Tj ET", K = 10) {
  const objs: Record<number, any> = {};
  const res = (n: number) => `/Resources << /Font << /F1 10 0 R >> /XObject << /X ${n} 0 R >> >>`;
  for (let i = 0; i < depth; i++) {
    const n = 200 + i;
    const body = i === depth - 1 ? leaf : Array(K).fill("/X Do").join(" ");
    objs[n] = { dict: `/Type /XObject /Subtype /Form /BBox [0 0 10 10] ${res(n + 1)}`, data: body };
  }
  return doc(
    [{ content: Array(K).fill("/X Do").join(" "), resources: "/Font << /F1 10 0 R >> /XObject << /X 200 0 R >>" }],
    { objs },
  );
}

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a cross-reference stream under no filter that states a predictor leaves the file's own bytes as they are", async () => {
  const data = "\x02\x01\x01\x01".repeat(9);
  const f = build({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [] /Count 0 >>",
    9: { dict: "/Type /XRef /W [1 1 1] /Root 1 0 R /Size 9 /DecodeParms << /Predictor 12 /Columns 3 >>", data },
  });
  const at = Buffer.from(f).toString("latin1").indexOf("9 0 obj");
  const s = Buffer.from(f)
    .toString("latin1")
    .replace(/startxref\s+\d+/, `startxref\n${at}`);
  const file = Uint8Array.from(s, (c) => c.charCodeAt(0));
  const before = file.slice();
  await openPdf(file);
  assert.deepEqual(file, before);
});

test("forms fanned out past the page ceiling are stated over it, never expanded without end", {
  timeout: 120_000,
}, async () => {
  // 10^9 leaf runs: what the page expands to passes the 64 MiB page ceiling long before.
  const f = fanOut(8, `BT /F1 1 Tf ${"(x) Tj ".repeat(200)} ET`);
  assert.ok(f.length < 8192, `${f.length} bytes`);
  const r = await readPdf(f);
  assert.equal(r.text.pages[0].text, "");
  const m = r.text.pages[0].undetermined.find((x: any) => x.reason === "page-over-bound");
  assert.ok(m, "the page is stated over its ceiling");
  assert.equal(m.key, "limit.pdf.page_content");
  assert.equal(m.bound, 24 * MIB);
  assert.ok(m.size > m.bound);
  const d = await openPdf(f);
  assert.deepEqual(await pageImages(d, 0), { images: null, why: { code: "page-over-bound", page: 0 } });
  // text is found before the ceiling, so the page shows text; a fan-out that shows none is undetermined past it
  assert.equal(await pageShowsText(d, 0), true);
  const paths = await openPdf(fanOut(8, "0 0 1 1 re f ".repeat(200)));
  assert.equal(await pageShowsText(paths, 0), null);
});

test("a form painted many times is read each time within the ceiling, its text each time", async () => {
  const r = await readPdf(fanOut(3));
  assert.equal(r.text.pages[0].text.replace(/\s/g, ""), "x".repeat(1000));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a code map of many large ranges is expanded to its budget, then read no further, and says so", async () => {
  const lines = Array(400).fill("<0000> <FFFE> <0041>").join("\n");
  const cmap = `begincodespacerange <0000> <FFFF> endcodespacerange 400 beginbfrange\n${lines}\nendbfrange`;
  const f = doc([{ content: "BT /F3 10 Tf <0001> Tj ET", resources: "/Font << /F3 30 0 R >>" }], {
    objs: {
      30: "<< /Type /Font /Subtype /Type0 /BaseFont /Big /Encoding /Identity-H /DescendantFonts [31 0 R] /ToUnicode 32 0 R >>",
      31: `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Big /W [${Array(400).fill("0 65535 500").join(" ")}] >>`,
      32: { data: cmap },
    },
  });
  const { value: r, ms } = await elapsed(() => readPdf(f));
  assert.ok(ms < 2000, `${ms} ms`);
  // the first range read maps the code; the rest stated
  assert.equal(r.text.pages[0].text, "B");
  assert.ok(r.notes.some((n: any) => n.code === "over-bound" && n.key === "limit.pdf.bfrange_codes"));
});

test("a name tree whose node names itself twice as a kid is walked once", async () => {
  const f = doc([{ content: "" }], {
    catalog: "/Names << /Dests 10 0 R /EmbeddedFiles 10 0 R >>",
    objs: { 10: "<< /Kids [10 0 R 10 0 R] >>" },
    pagesExtra: "",
  });
  const { value: r, ms } = await elapsed(() => readPdf(f));
  assert.equal(r.ok, true);
  assert.ok(ms < 1000, `${ms} ms`);
});

// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("a script address hidden by spaces, controls, tabs or line breaks is refused, as a browser would open it", async () => {
  const uris = [
    " javascript:alert(1)",
    "java\tscript:alert(1)",
    "\x01javascript:alert(1)",
    "java\nscript:alert(1)",
    "JaVaScRiPt:x",
  ];
  const annots = uris.map((_, i) => `${300 + i} 0 R`).join(" ");
  const objs: Record<number, string> = {};
  uris.forEach((u, i) => {
    objs[300 + i] =
      `<< /Type /Annot /Subtype /Link /Rect [0 0 10 10] /A << /S /URI /URI <${Buffer.from(u, "latin1").toString("hex")}> >> >>`;
  });
  const r = await readPdf(doc([{ content: "", extra: `/Annots [${annots}]` }], { objs }));
  assert.deepEqual(
    r.links.map((l: any) => [l.partition, l.target.url]),
    uris.map((u) => ["refused", u]),
  );
  assert.equal(r.counts.refused, uris.length);
  assert.equal(r.counts.deferred, 0);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a predictor's row is never allocated past the data it is given: an overstated row does not decode", async () => {
  const f = doc([
    {
      content: {
        dict: "/Filter /FlateDecode /DecodeParms << /Predictor 12 /Columns 100000000000 /Colors 4 >>",
        data: flate("\x02abc"),
      },
    },
  ]);
  const before = process.memoryUsage().arrayBuffers;
  const r = await readPdf(f);
  assert.ok(process.memoryUsage().arrayBuffers - before < 64 * MIB);
  assert.equal(r.ok, true);
  assert.deepEqual(
    r.text.pages[0].undetermined.map((m: any) => m.reason),
    ["content-stream-undecodable", "images-undetermined"],
  );
  const d = await openPdf(f);
  assert.deepEqual(await pageImages(d, 0), { images: null, why: { code: "content-stream-undecodable", page: 0 } });
  // the page is the document's: its facts are stated, its content unread
  const facts = await pageFacts(d, 0);
  assert.equal(facts.page, 0);
  assert.equal(facts.textShown, null);
  assert.equal(facts.imagesUnread, "content-stream-undecodable");
});

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
test("an object past the direct-object ceiling is not examined, and the scan says so rather than answer clean", async () => {
  const pad = "x".repeat(4 * MIB + 16);
  const f = doc([{ content: "", extra: "/Annots [7 0 R]" }], {
    objs: { 7: `<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /A << /S /JavaScript /JS (${pad}) >> >>` },
  });
  const r = await readPdf(f);
  assert.deepEqual(r.active, [{ kind: "unread", where: null, detail: "over-bound" }]);
  assert.deepEqual(readActive(await openPdf(f)), r.active);
  assert.ok(r.notes.some((n: any) => n.code === "over-bound" && n.key === "limit.pdf.direct_object"));
});

test("a document this reader did not open is examined by no one: its active content is unread, never clean", () => {
  assert.deepEqual(readActive(hostile<PdfDocument>({ pageCount: 0 })), [
    { kind: "unread", where: null, detail: "examination-failed" },
  ]);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("an unfiltered code map past its ceiling is not held, as a filtered one is not", async () => {
  const big = `begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <41> <41> <0058> endbfrange\n%${"p".repeat(MIB)}`;
  const f = doc([{ content: "BT /F3 10 Tf (A) Tj ET", resources: "/Font << /F3 30 0 R >>" }], {
    objs: {
      30: "<< /Type /Font /Subtype /TrueType /BaseFont /Big /ToUnicode 31 0 R >>",
      31: { data: big },
      32: { dict: "/Type /CMap", data: big },
    },
  });
  const r = await readPdf(f);
  assert.equal(r.text.pages[0].text, "");
  assert.deepEqual(
    r.text.pages[0].undetermined.map((m: any) => m.reason),
    ["no-tounicode"],
  );
  assert.ok(r.notes.some((n: any) => n.code === "stream-over-bound" && n.key === "limit.pdf.cmap"));
  const d = await openPdf(f);
  // a stream that states itself a code map is held to that ceiling when asked for directly
  assert.equal(await d.streamDecoded(d.resolve({ t: "ref", n: 32, g: 0 })), null);
  // an unfiltered object stream past its ceiling is not held either
  const objstm = build({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [] /Count 0 >>",
    5: { dict: "/Type /ObjStm /N 1 /First 5", data: `10 0 1 ${" ".repeat(32 * MIB)}` },
  });
  const o = await readPdf(objstm);
  assert.ok(o.notes.some((n: any) => n.code === "objstm-undecodable"));
  assert.ok(o.notes.some((n: any) => n.code === "stream-over-bound" && n.key === "limit.pdf.object_stream"));
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("objects in object streams count against the object ceiling: past it they are not placed, and that is noted", {
  timeout: 180_000,
}, async () => {
  const per = 1_100_000;
  const pairs = (from: number) => {
    const head: string[] = [];
    for (let i = 0; i < per; i++) head.push(`${from + i} ${i * 2}`);
    return head.join(" ");
  };
  const stream = (from: number) => {
    const head = pairs(from);
    return {
      dict: `/Type /ObjStm /N ${per} /First ${head.length + 1} /Filter /FlateDecode`,
      data: flate(`${head} ${"0 ".repeat(per)}`),
    };
  };
  const f = build({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [] /Count 0 >>",
    5: stream(10),
    6: stream(10 + per),
  });
  const d = await openPdf(f);
  assert.equal(d.resolve({ t: "ref", n: 10 + 2 * per - 1, g: 0 }), null);
  assert.equal(d.resolve({ t: "ref", n: 10, g: 0 }), 0);
  const ranged = await openPdfRange(f);
  assert.ok(
    ranged.notes.some((n: any) => n.code === "over-bound" && n.key === "limit.pdf.objects" && n.bound === 2_000_000),
  );
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a page that paints one image a million times is listed to the ceiling and stated over it, never a partial list", async () => {
  const content = flate("q 1 0 0 1 0 0 cm /I Do Q\n".repeat(100_000));
  const f = doc([{ content: { dict: "/Filter /FlateDecode", data: content }, resources: "/XObject << /I 40 0 R >>" }], {
    objs: {
      40: {
        dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /BitsPerComponent 8 /ColorSpace /DeviceGray",
        data: "\x00",
      },
    },
  });
  const r = await readPdf(f);
  assert.equal(r.images, null);
  assert.deepEqual(r.imagesWhy, { code: "images-over-bound", page: 0 });
  const d = await openPdf(f);
  assert.deepEqual(await pageImages(d, 0), { images: null, why: { code: "images-over-bound", page: 0 } });
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("an XMP packet past its ceiling gives no title, even one in its first part", () => {
  const packet = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">Cut</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta>`;
  const file = (pad: number) =>
    build({
      1: "<< /Type /Catalog /Pages 2 0 R /Metadata 3 0 R >>",
      2: "<< /Type /Pages /Kids [] /Count 0 >>",
      3: { dict: "/Type /Metadata /Subtype /XML /Filter /FlateDecode", data: flate(packet + " ".repeat(pad)) },
    });
  assert.equal(pdfTitle(file(0)), "Cut");
  assert.equal(pdfTitle(file(2 * MIB)), null);
});

// canon:vv43kp — A page has a text layer when something on it shows text
test("a page that declares an image and paints only a path is not stated as lacking a text layer", async () => {
  const res = "/XObject << /I 40 0 R >>";
  const objs = {
    40: {
      dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /BitsPerComponent 8 /ColorSpace /DeviceGray",
      data: "\x00",
    },
  };
  const pathOnly = await readPdf(doc([{ content: "0 0 10 10 re f", resources: res }], { objs }));
  assert.deepEqual(pathOnly.text.pages[0].undetermined, []);
  const painted = await readPdf(doc([{ content: "q 10 0 0 10 0 0 cm /I Do Q", resources: res }], { objs }));
  assert.deepEqual(
    painted.text.pages[0].undetermined.map((m: any) => m.reason),
    ["no-text-layer"],
  );
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("runs on one baseline in separate text objects are one line, whatever operand placed them", async () => {
  const r = await readPdf(
    doc([{ content: "BT /F1 10 Tf 72 700 Td (Hello) Tj ET BT /F1 10 Tf 300 700 Td (World) Tj ET" }]),
  );
  assert.equal(r.text.pages[0].text, "Hello World");
  const down = await readPdf(doc([{ content: "BT /F1 10 Tf 72 700 Td (Column) Tj 0 -12 Td (two) Tj ET" }]));
  assert.equal(down.text.pages[0].text, "Column\ntwo");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("words placed apart in a font that states no widths are joined only with the join stated undetermined", async () => {
  for (const content of [
    "BT /F2 10 Tf 72 700 Td (Hello) Tj 200 0 Td (World) Tj ET",
    "BT /F2 10 Tf 1 0 0 1 72 700 Tm (Hello) Tj 1 0 0 1 300 700 Tm (World) Tj ET",
  ]) {
    const r = await readPdf(doc([{ content }]));
    assert.equal(r.text.pages[0].text, "HelloWorld");
    assert.deepEqual(r.text.pages[0].undetermined, [
      { page: 0, reason: "word-gap-undetermined", font: null, codes: "", count: 1 },
    ]);
  }
  // with widths, the gap is judged and nothing is undetermined
  const w = await readPdf(doc([{ content: "BT /F1 10 Tf 72 700 Td (Hello) Tj 200 0 Td (World) Tj ET" }]));
  assert.equal(w.text.pages[0].text, "Hello World");
  assert.deepEqual(w.text.pages[0].undetermined, []);
});

test("ranges of one opened document asked for at once answer as each would alone", async () => {
  const f = doc([
    { content: { dict: "/Filter /FlateDecode", data: "not flate" } },
    { content: "BT /F1 10 Tf 72 700 Td (two) Tj ET" },
  ]);
  const alone = await (await openPdfRange(f)).range({ from: 1, count: 1 });
  const opened = await openPdfRange(f);
  const [a, b] = await Promise.all([opened.range({ from: 0, count: 1 }), opened.range({ from: 1, count: 1 })]);
  assert.deepEqual(b, alone);
  assert.ok(a.notes.some((n: any) => n.code === "content-stream-undecodable"));
  assert.ok(!b.notes.some((n: any) => n.code === "content-stream-undecodable"));
});

test("a signature with no version is no PDF, as the contract states", async () => {
  const body = cat([bytesOf("%PDF-\n"), build({ 1: "<< /Type /Catalog >>" }, { header: "" })]);
  assert.equal(await openPdf(body), null);
  assert.deepEqual(await readPdf(body), { ok: false, code: "not-a-pdf" });
});

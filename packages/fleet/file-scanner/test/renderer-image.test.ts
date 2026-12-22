// The safe-view image's server behind the Worker's code. The programs it runs are stood for by test/programs, whose
// documents say how many pages they have, so that every limit is met with the figures the Worker sends; the last test
// draws with the machine's own LibreOffice and Poppler, where it has them.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { before, test } from "node:test";
import { readContainer, readPart } from "@civicsmith/found-formats-container";
import { start } from "../container/renderer.mts";
import { type SafeView, type SafeViewRefused, type SafeViewRoute, scannerLimits } from "../contract.ts";
import type { ContainerFetch } from "../src/deps.ts";
import {
  depsOver,
  folder,
  memoryStore,
  noted,
  scannerOver,
  serving,
  sha256,
  standIn,
  stored,
  zipOf,
} from "./images.ts";

const conversions = standIn("soffice");
standIn("pdfinfo");
standIn("pdftoppm");
const store = memoryStore();
let image: ContainerFetch;
before(async () => {
  image = await serving({ start });
});

const draw = async (
  source: Uint8Array | string,
  route: SafeViewRoute,
  renderer: ContainerFetch = image,
): Promise<SafeView | SafeViewRefused> =>
  scannerOver(depsOver(store, { renderer })).safeView({ target: await stored(store, source), route });

async function drawn(
  ...asked: Parameters<typeof draw>
): Promise<{ readonly view: Omit<SafeView, "pdf">; readonly pdf: Buffer }> {
  const answer = await draw(...asked);
  assert.ok(answer.ok, JSON.stringify(answer));
  const { pdf, ...view } = answer;
  return { view, pdf: Buffer.from(await new Response(pdf).arrayBuffer()) };
}
const pagesOf = ({ pages, sourcePages, sourcePagesExact, truncated }: Omit<SafeView, "pdf">): unknown => ({
  pages,
  sourcePages,
  sourcePagesExact,
  truncated,
});
/** A Word document that says how many pages it has, and what it says of itself. */
const docx = (says: string, stated = "", zip64 = false): Buffer =>
  zipOf(
    [
      { name: "[Content_Types].xml", data: "<Types/>", deflated: true },
      { name: "docProps/app.xml", data: `<Properties>${stated}</Properties>`, deflated: true },
      { name: "word/document.xml", data: says },
    ],
    zip64,
  );
/** An OLE2 container that holds a stream of the name given. */
const ole2 = (stream: string, says = ""): Buffer =>
  Buffer.concat([Buffer.from("d0cf11e0a1b11ae1", "hex"), Buffer.from(stream, "utf16le"), Buffer.from(says)]);
const MOST = scannerLimits.safeViewPages;

// canon:mmht2j — Safe view
test("a safe view is a PDF of one picture a page and nothing else, under its own digest", async () => {
  const { view, pdf } = await drawn("%PDF-1.4 PAGES:3; /JavaScript (Secret)", "pdf");
  assert.equal(view.digest, sha256(pdf));
  assert.deepEqual(pagesOf(view), { pages: 3, sourcePages: 3, sourcePagesExact: true, truncated: false });
  const text = pdf.toString("latin1");
  assert.deepEqual(
    [...text.matchAll(/^(\d+) 0 obj$/gm)].map((m) => Number(m[1])),
    Array.from({ length: 11 }, (_, i) => i + 1),
  );
  const types = [...text.matchAll(/\/Type \/(\w+)/g)].map((m) => m[1]);
  assert.deepEqual(types, ["Catalog", "Pages", ...Array(3).fill(["Page", "XObject"]).flat()]);
  assert.doesNotMatch(text, /Secret|JavaScript/);
  // Each object is where the table at the end says it is.
  const table = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(text)?.[1]);
  const rows = [...text.slice(table).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  for (const [i, at] of rows.entries()) assert.ok(text.slice(at).startsWith(`${i + 1} 0 obj\n`), `object ${i + 1}`);
  assert.equal(rows.length, 11);
});

// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
test("a document of the most pages is shown whole, and one of a page more stops there and says so", async () => {
  const whole = { pages: MOST, sourcePages: MOST, sourcePagesExact: true, truncated: false };
  const cut = { ...whole, sourcePages: MOST + 1, truncated: true };
  assert.deepEqual(pagesOf((await drawn(`%PDF-1.4 PAGES:${MOST};`, "pdf")).view), whole);
  assert.deepEqual(pagesOf((await drawn(`%PDF-1.4 PAGES:${MOST + 1};`, "pdf")).view), cut);
  assert.deepEqual(pagesOf((await drawn(docx(`PAGES:${MOST};`), "office")).view), whole);
  // An office document is converted no further than a page past the most, so its length is what it states, if it does.
  const more = await drawn(docx("PAGES:1875;"), "office");
  assert.deepEqual(pagesOf(more.view), { ...cut, sourcePagesExact: false });
  const { filter } = noted<{ filter: string }>(conversions);
  assert.equal(filter, `pdf:writer_pdf_Export:{"PageRange":{"type":"string","value":"1-${MOST + 1}"}}`);
  const stated = await drawn(docx("PAGES:1875;", "<Pages>1875</Pages>"), "office");
  assert.deepEqual(pagesOf(stated.view), { ...cut, sourcePages: 1875 });
  const untrue = await drawn(docx("PAGES:1875;", "<Pages>3</Pages>"), "office");
  assert.deepEqual(pagesOf(untrue.view), { ...cut, sourcePagesExact: false });
  const heedless = await drawn(docx(`PAGES:${MOST + 9}; WHOLE`), "office");
  assert.equal(heedless.view.pages, MOST);
});

test("a view is cut at the last page that fits its most bytes, and refused when the first does not", async () => {
  const third = Math.floor(scannerLimits.safeViewBytes / 3);
  const { view, pdf } = await drawn(`%PDF-1.4 PAGES:4; PICTURE:${third};`, "pdf");
  assert.deepEqual(pagesOf(view), { pages: 2, sourcePages: 4, sourcePagesExact: true, truncated: true });
  assert.ok(pdf.length <= scannerLimits.safeViewBytes && pdf.length > 2 * third);
  assert.deepEqual(await draw(`%PDF-1.4 PAGES:1; PICTURE:${scannerLimits.safeViewBytes};`, "pdf"), {
    ok: false,
    code: "render-failed",
    cause: "first-page-over-limit",
    again: false,
  });
});

test("each kind of office document goes to the application that opens it", async () => {
  const of = async (source: Uint8Array | string) => {
    await drawn(source, "office");
    const { filter, name } = noted<{ filter: string; name: string }>(conversions);
    return `${name} ${filter.split("_")[0]}`;
  };
  assert.equal(await of(docx("PAGES:1;")), "source.docx pdf:writer");
  assert.equal(await of(zipOf([{ name: "ppt/slide.xml", data: "PAGES:1;" }])), "source.docx pdf:impress");
  const odp = { name: "mimetype", data: "application/vnd.oasis.opendocument.presentation" };
  assert.equal(await of(zipOf([odp, { name: "content.xml", data: "PAGES:1;" }])), "source.docx pdf:impress");
  assert.equal(await of(ole2("WordDocument", "PAGES:1;")), "source.doc pdf:writer");
  assert.equal(await of(ole2("PowerPoint Document", "PAGES:1;")), "source.ppt pdf:impress");
  assert.equal(await of("{\\rtf1 PAGES:1;}"), "source.rtf pdf:writer");
});

test("a package written as streams are, which the pinned converter cannot load, is given it as a plain one", async () => {
  const members = [
    { name: "[Content_Types].xml", data: "<Types/>".repeat(50), deflated: true },
    { name: "word/document.xml", data: "PAGES:2; the text" },
    { name: "word/empty.xml", data: "" },
  ];
  assert.equal((await drawn(zipOf(members, true), "office")).view.pages, 2);
  const given = readFileSync(`${conversions}.document`);
  const container = readContainer(given);
  assert.ok(container.ok);
  assert.deepEqual(
    container.entries.map((e) => e.name),
    members.map((m) => m.name),
  );
  for (const m of members) {
    const part = await readPart(given, container, m.name);
    assert.ok(part.ok && Buffer.from(part.bytes).equals(Buffer.from(m.data)), m.name);
  }
  // A member that is not where the directory says cannot be copied, and the package is converted as it came.
  const astray = docx("PAGES:2;");
  astray.writeUInt32LE(7, astray.lastIndexOf(Buffer.from("PK\x01\x02", "latin1")) + 42);
  assert.equal((await drawn(astray, "office")).view.pages, 2);
  assert.ok(readFileSync(`${conversions}.document`).equals(astray));
});

// canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
test("an encrypted document is said to be so", async () => {
  const encrypted = { ok: false, code: "encrypted", again: false };
  const sealed = zipOf([{ name: "word/document.xml", data: "x", encrypted: true }]);
  assert.deepEqual(await draw(readFileSync(new URL("encrypted.pdf", import.meta.url)), "pdf"), encrypted);
  for (const source of [sealed, ole2("EncryptedPackage"), docx("PASSWORD")])
    assert.deepEqual(await draw(source, "office"), encrypted);
});

test("a document that cannot be drawn is refused with why", async () => {
  const no = (cause: string) => ({ ok: false, code: "not-renderable", cause, again: false });
  assert.deepEqual(await draw("just some text", "pdf"), no("not-a-pdf"));
  assert.deepEqual(await draw("", "pdf"), no("not-a-pdf"));
  assert.deepEqual(await draw("%PDF-1.4 with no pages", "pdf"), no("no-pages"));
  const workbook = zipOf([{ name: "xl/workbook.xml", data: "PAGES:1;" }]);
  const astray = docx("PAGES:1;", "", true);
  astray.writeBigUInt64LE(2n ** 63n - 1n, astray.length - 42 + 8);
  for (const source of [
    "just some text",
    "%PDF-1.4 PAGES:1;",
    workbook,
    ole2("Workbook", "PAGES:1;"),
    // Its directory is said to be where no number reaches.
    astray,
  ]) {
    assert.deepEqual(await draw(source, "office"), no("not-an-office-document"));
  }
  assert.deepEqual(await draw(docx("PAGES:0;"), "office"), no("conversion-failed"));
  assert.deepEqual(await draw("%PDF-1.4 PAGES:2; UNDRAWABLE", "pdf"), {
    ok: false,
    code: "render-failed",
    cause: "drawing-failed",
    again: false,
  });
});

test("a package whose members share the same bytes is not written out larger than it came", async () => {
  const one = docx(`PAGES:1; ${"x".repeat(100_000)}`);
  const start = one.readUInt32LE(one.length - 6);
  const records = one.subarray(start, one.length - 22);
  const last = Buffer.from(one.subarray(one.length - 22));
  const times = 50;
  last.writeUInt16LE(3 * times, 8);
  last.writeUInt16LE(3 * times, 10);
  last.writeUInt32LE(records.length * times, 12);
  const source = Buffer.concat([one.subarray(0, start), ...Array<Buffer>(times).fill(records), last]);
  await drawn(source, "office");
  assert.ok(readFileSync(`${conversions}.document`).equals(source), "it is converted as it came");
});

test("a render ends at its time even when the converter has started a program of its own", async () => {
  const converter = process.env.SOFFICE;
  const parent = join(folder, "parent");
  writeFileSync(parent, "#!/bin/sh\nsleep 120 &\nwait\n");
  chmodSync(parent, 0o755);
  process.env.SOFFICE = parent;
  try {
    const began = Date.now();
    const answer = await draw(docx("PAGES:1;"), "office", asking("ms", "500"));
    assert.deepEqual(answer, { ok: false, code: "time-limit", again: true });
    assert.ok(Date.now() - began < 60_000, "it did not wait for the program to end");
  } finally {
    process.env.SOFFICE = converter;
  }
});

/** The renderer asked with one of its figures changed. */
const asking =
  (figure: string, value: string): ContainerFetch =>
  (path, init) =>
    image(path.replace(new RegExp(`([?&]${figure})=\\d+`), `$1=${value}`), init);

test("a render past its time or its directory limit is stopped, and one asked without a figure is not begun", async () => {
  assert.deepEqual(await draw(docx("HANG"), "office", asking("ms", "500")), {
    ok: false,
    code: "time-limit",
    again: true,
  });
  assert.deepEqual(await draw(docx("PAGES:1;"), "office", asking("directoryBytes", "10")), {
    ok: false,
    code: "not-renderable",
    cause: "directory-over-limit",
    again: false,
  });
  const answer = await draw("%PDF-1.4 PAGES:1;", "pdf", asking("dpi", "0"));
  assert.equal(answer.ok, false);
});

test("nothing of a document is left once its view, or its refusal, is answered", async () => {
  await drawn("%PDF-1.4 PAGES:2;", "pdf");
  await draw("just some text", "office");
  assert.deepEqual(
    readdirSync(folder).filter((n) => n.startsWith("render-")),
    [],
  );
});

const hasPrograms = ["soffice", "pdftoppm", "pdfinfo", "pdftotext", "pdfimages"].every((program) => {
  try {
    execFileSync("sh", ["-c", `command -v ${program}`]);
    return true;
  } catch {
    return false;
  }
});

// canon:mmht2j — Safe view
test("drawn by LibreOffice and Poppler, a view holds pictures of the pages and no text", {
  skip: !hasPrograms,
}, async () => {
  const saved = ["SOFFICE", "PDFINFO", "PDFTOPPM"].map((name) => [name, process.env[name]] as const);
  for (const [name] of saved) delete process.env[name];
  try {
    const body = "<w:p><w:r><w:t>Secret text</w:t></w:r></w:p>";
    const type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
    const relation = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument";
    const word = zipOf(
      [
        {
          name: "[Content_Types].xml",
          data: `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${type}"/></Types>`,
          deflated: true,
        },
        {
          name: "_rels/.rels",
          data: `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${relation}" Target="word/document.xml"/></Relationships>`,
        },
        {
          name: "word/document.xml",
          data: `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:p><w:r><w:br w:type="page"/></w:r></w:p>${body}</w:body></w:document>`,
          deflated: true,
        },
      ],
      true,
    );
    const { view, pdf } = await drawn(word, "office");
    assert.equal(view.pages, 2);
    const file = join(folder, "view.pdf");
    writeFileSync(file, pdf);
    const say = (program: string, ...args: string[]) => execFileSync(program, args).toString();
    assert.equal(say("pdftotext", file, "-").trim(), "");
    const pictures = say("pdfimages", "-list", file).trim().split("\n").slice(2);
    assert.equal(pictures.length, 2);
    // The view is itself a sound PDF, drawn again as any other, each page the size of the page it shows.
    const again = await drawn(pdf, "pdf");
    assert.equal(again.view.pages, 2);
    assert.match(say("pdfinfo", file), /Page size:\s+(612|595)/);
  } finally {
    for (const [name, value] of saved) if (value !== undefined) process.env[name] = value;
  }
});

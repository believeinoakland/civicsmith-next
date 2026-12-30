// PDFs and office files of a few kilobytes that hold more than a Worker's memory once they are read, each looked through
// and redacted with no more of it than a Worker has; and a file of many whole pages to be taken out, which is not one.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import { type Place, redactFile } from "../contract.ts";
import {
  area,
  type Body,
  bytesOf,
  changed,
  copied,
  FONT,
  fixture,
  holds,
  line,
  MARK,
  pages,
  para,
  said,
  textOf,
} from "./support.ts";

const HEAVY = `[${"()".repeat(75_000)}]`;
const COUNT = 4;

/** A file of one page whose catalog's page labels are made of `values`, each in an object stream of its own. Its index is left
 *  out, since it would place none of them. */
function file(
  values: readonly string[],
  more: Record<number, Body> = {},
  page: { resources?: string } = {},
  before = "",
) {
  const objects: Record<number, Body> = { ...more };
  values.forEach((value, i) => {
    const header = `${200 + i} 0 `;
    objects[300 + i] = {
      dict: `/Type /ObjStm /N 1 /First ${header.length} /Filter /FlateDecode`,
      data: deflateSync(bytesOf(header + value)),
    };
  });
  const named = values.map((_, i) => `${200 + i} 0 R`).join(" ");
  const whole = pages(
    [{ content: before + line(100, 700, "12 Quay Street"), ...page }],
    objects,
    `/PageLabels <</Kids [${named}]>>`,
  );
  const text = Buffer.from(whole).toString("latin1");
  return bytesOf(text.replace(/\nxref\n[\s\S]*?trailer/, "\ntrailer").replace(/startxref\n\d+/, "startxref\n0"));
}

const CONTRACT = new URL("../contract.ts", import.meta.url).href;
/** The places of "Quay" in a file, where `finds`, and its copy without `place`, where `copies`, found and made by
 *  a process with a heap of 110 MB: a thread's `resourceLimits` don't end one that is over them. */
function within(
  bytes: Uint8Array,
  finds: boolean,
  copies: boolean,
  place: Place = area(0, 90, 85, 200, 110),
): { found: any; copy: any } {
  const run = `
    import { readFileSync } from "node:fs";
    const C = await import(${JSON.stringify(CONTRACT)});
    const bytes = new Uint8Array(readFileSync(0));
    const look = (s) => [...s.matchAll(/Quay/g)].map((m) => ({ from: m.index, to: m.index + 4 }));
    const found = ${finds} ? await C.findPlaces(bytes, look) : null;
    const copy = ${copies} ? await C.redactFile(bytes, [${JSON.stringify(place)}]) : null;
    if (copy?.ok) copy.bytes = Buffer.from(copy.bytes).toString("latin1");
    process.stdout.write(JSON.stringify({ found, copy }));`;
  const args = [
    "--no-warnings",
    "--max-old-space-size=110",
    "--max-semi-space-size=4",
    "--input-type=module",
    "-e",
    run,
  ];
  const { status, stdout, stderr } = spawnSync(process.execPath, args, { input: bytes, maxBuffer: 1 << 26 });
  assert.equal(status, 0, stderr.toString("utf8").slice(0, 2000));
  const { found, copy } = JSON.parse(stdout.toString("utf8"));
  if (copy?.ok) copy.bytes = bytesOf(copy.bytes);
  return { found, copy };
}

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a small PDF of heavy objects is copied whole without what was removed, what no page shows looked through too", () => {
  // One that is changed for the copy stands before the many that are read after it.
  const said = "<</Nums [0 <</S /D /P (12 Quay Street)>>] /Limits [(kept)]>>";
  const { found, copy } = within(
    file([said, ...Array.from({ length: COUNT }, () => `<</Limits ${HEAVY}>>`)]),
    true,
    true,
  );
  assert.deepEqual([found.found.length, found.unread], [1, []]);
  assert.ok(copy.ok, JSON.stringify(copy));
  assert.ok(copy.leftOut.includes("hidden_words"));
  assert.doesNotMatch(holds(copy.bytes), /Quay/);
  assert.match(holds(copy.bytes), /kept/);
  assert.equal(textOf(copy.bytes).match(/\[<> [<> ]+\]/g)?.length, COUNT);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a small PDF too heavy to be changed or to be shown is refused, and its page said to be unread", () => {
  const changed = within(file(Array.from({ length: 3 }, () => `<</PieceInfo 1 /Limits ${HEAVY}>>`)), false, true);
  assert.deepEqual([changed.copy.code, changed.copy.detail], ["file_unreadable", "too_large"]);
  // A font that says how wide so many letters are, and as much beside it.
  const widths = `[${"5 ".repeat(900_000)}]`;
  const font = `<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 0 /Widths 201 0 R /X ${widths}>>`;
  const shown = within(
    file([font, widths], {}, { resources: "/Font <</F1 90 0 R /F2 200 0 R>>" }, "/F2 9 Tf "),
    true,
    false,
  );
  assert.deepEqual([shown.found.found[0].places, shown.found.unread.length], [[], 1]);
});

/** `words` over and over, some three million letters of them. */
const full = (words: string): string => words.repeat(Math.ceil(3_000_000 / words.length));

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("an office file of heavy parts is copied without a name written over several runs, wherever a part repeats it", async () => {
  const before = '<w:docVar w:name="who" w:val="MARIA GONZALEZ RUIZ"/>';
  const file = changed(fixture("report.docx"), {
    "word/document.xml": (s) => s.replace("<w:sectPr", `${full("<w:p/>")}<w:sectPr`),
    "word/settings.xml": (s) =>
      s.replace("</w:settings>", `<w:docVars>${before}${full("<w:a/>")}</w:docVars></w:settings>`),
    "word/styles.xml": (s) =>
      s.replace("</w:styles>", `${full('<w:b w:val="1"/>')}<!-- Maria Gonzalez-Ruiz --></w:styles>`),
  });
  const { copy } = within(file, false, true, para(1, [26, 45]));
  assert.ok(copy.ok, JSON.stringify(copy));
  assert.doesNotMatch(holds(copy.bytes), /gonz/i);
  assert.equal(
    (await said(copy.bytes, "docx"))[1],
    `The complaint was made by ${MARK}, who lives at 12 Elm Street, Oakland.`,
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an office file with a part too heavy to be held is refused as too large", () => {
  const file = changed(fixture("payments.xlsx"), {
    "xl/styles.xml": (s) => s.replace("</styleSheet>", `${full("<x/>").repeat(3)}</styleSheet>`),
  });
  const { copy } = within(file, false, true, { at: "metadata", field: "creator" });
  assert.deepEqual([copy.code, copy.detail], ["file_unreadable", "too_large"]);
});

test("an office file whose parts stand in one another by the thousand is copied, or refused as too large", () => {
  const deep = (open: string, close: string): string => open.repeat(200_000) + close.repeat(200_000);
  const hidden = changed(fixture("report.docx"), {
    "word/settings.xml": (s) => s.replace("</w:settings>", `${deep("<w:p>a", "</w:p>")}</w:settings>`),
  });
  assert.ok(within(hidden, false, true, para(1, [26, 45])).copy.ok);
  const shown = changed(fixture("report.docx"), {
    "word/document.xml": (s) =>
      s.replace(
        "<w:sectPr",
        `${deep("<w:sdt><w:sdtContent>", "</w:sdtContent></w:sdt>").replace("><\/", "><w:p><w:r><w:t>end</w:t></w:r></w:p></")}<w:sectPr`,
      ),
  });
  const { copy } = within(shown, false, true, para(1, [26, 45]));
  assert.deepEqual([copy.code, copy.detail], ["file_unreadable", "too_large"]);
});

test("pages taken out whole count the letters of a font they share once, however many they are", async () => {
  const [all, fonts] = [Array.from({ length: 90 }, (_, i) => String.fromCharCode(33 + i)), [...Array(55).keys()]];
  const letters = all.filter((c) => !"()\\".includes(c)).join("");
  const shown = fonts.map((k) => `BT /G${k} 9 Tf 9 ${700 - 10 * k} Td (${letters}) Tj ET`).join("\n");
  const resources = `/Font <<${fonts.map((k) => `/G${k} ${900 + k} 0 R`).join(" ")}>>`;
  const page = { content: shown, resources };
  const more = Object.fromEntries(fonts.map((k) => [900 + k, FONT[90]!]));
  const whole = pages(
    Array.from({ length: 38 }, () => page),
    more,
  );
  const copy = copied(
    await redactFile(
      whole,
      Array.from({ length: 38 }, (_, page) => ({ at: "page", page })),
    ),
  );
  assert.deepEqual([copy.stillShown, copy.unread], [[], []]);
});

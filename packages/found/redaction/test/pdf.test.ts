import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import {
  openPdf,
  type PdfDocument,
  type PdfReading,
  type PdfStream,
  type PdfValue,
  pageFacts,
  readPdf,
} from "@civicsmith/found-formats-pdf";
import { decodePng, imagePixels } from "@civicsmith/found-images";
import { findPlaces, type Place, redactFile } from "../contract.ts";
import { area, bytesOf, copied, fixture, holds, line, pages, refused } from "./support.ts";

async function read(b: Uint8Array): Promise<PdfReading> {
  const r = await readPdf(b);
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
const texts = async (b: Uint8Array): Promise<string[]> => (await read(b)).text.pages.map((p) => p.text);

/** The text `found/formats-pdf` finds in each rectangle of a page, by a link laid over it. */
async function under(b: Uint8Array): Promise<(string | null)[]> {
  return (await read(b)).links.map((l) => l.anchor.text);
}
/** Every object of a document's latest revision. */
function valuesOf(doc: PdfDocument): (PdfValue | PdfStream)[] {
  const file = doc.revision()!;
  return file.reached({ t: "dict", map: file.trailer })!.numbers.map((n) => file.object(n));
}
const link = (x0: number, y0: number, x1: number, y1: number): string =>
  `<</Type /Annot /Subtype /Link /Rect [${x0} ${y0} ${x1} ${y1}] /A <</S /URI /URI (https://x.org)>>>>`;

// "Name: Maria Gonzalez, clerk" in 10-point Helvetica from x = 100: the name is from 132.2 to 202.3.
const NAMED = line(100, 700, "Name: Maria Gonzalez, clerk") + line(100, 680, "Second line");
// Across it, and the line's own height, from the top of a page 800 high.
const NAME = area(0, 132.5, 91, 202, 103);

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("the letters in an area go from the page's own text, those after them stay where they were, and the rest reads as it did", async () => {
  const specs = [
    { content: NAMED, extra: `/Annots [${link(203, 697, 240, 710)}]` },
    { content: line(100, 700, "Page two") },
  ];
  const file = pages(specs);
  assert.deepEqual(await under(file), [", clerk"]);
  const r = copied(await redactFile(file, [NAME]));
  assert.match((await texts(r.bytes))[0]!, /^Name:\s+, clerk\s+Second line$/);
  assert.equal((await texts(r.bytes))[1], "Page two");
  assert.deepEqual(await under(r.bytes), [", clerk"]);
  assert.doesNotMatch(holds(r.bytes), /Maria|Gonzalez/);
  assert.deepEqual([r.format, r.mediaType, r.leftOut, r.unsought], ["pdf", "application/pdf", [], []]);
});

test("a name goes however the page writes it: letter by letter, by lines, turned, in small letters scaled up, in a drawn group", async () => {
  const written: Record<string, string> = {
    "kerned pieces": "BT /F1 10 Tf 131.1 700 Td [(Mar) 20 (ia Gonz) -30 (alez)] TJ ET",
    "next line": "BT /F1 10 Tf 12 TL 131.1 712 Td (Maria Gonzalez) ' ET",
    "next line, spaced": 'BT /F1 10 Tf 12 TL 131.1 712 Td 0 0 (Maria Gonzalez) " ET',
    scaled: "q 10 0 0 10 131.1 700 cm BT /F1 1 Tf (Maria Gonzalez) Tj ET Q",
    "by its matrix": "BT /F1 1 Tf 10 0 0 10 131.1 700 Tm (Maria Gonzalez) Tj ET",
    hexadecimal: `BT /F1 10 Tf 131.1 700 Td <${Buffer.from("Maria Gonzalez").toString("hex")}> Tj ET`,
    invisible: "BT /F1 10 Tf 3 Tr 131.1 700 Td (Maria Gonzalez) Tj ET",
  };
  for (const [how, content] of Object.entries(written)) {
    const r = copied(await redactFile(pages([{ content: `${content}\n${line(100, 600, "Stays")}` }]), [NAME]));
    assert.equal((await texts(r.bytes))[0]!.trim(), "Stays", how);
    assert.doesNotMatch(holds(r.bytes), /Maria|Gonzalez/, how);
  }
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("how wide a name was is told by nothing where no letter follows it: the copy is the same whatever name stood there", async () => {
  const ends = "BT /F1 10 Tf 12 TL 1 0 0 1 300 700 Tm (Black) Tj (denied) ' ET";
  const written: Record<string, (first: string, last: string, to: number) => string> = {
    "in one text": (a, b) => `BT /F1 10 Tf 133 700 Td (${a} ${b}) Tj ET`,
    "word by word, each stretched to its place": (a, b, to) =>
      `BT /F1 10 Tf ${to} Tz 133 700 Td (${a}) Tj ${to / 4} 0 Td 0.${to} Tc (${b}) Tj 100 Tz 0 Tc ET`,
    "with a blank after it at a place of its own": (a, b, to) =>
      `BT /F1 10 Tf 1 0 0 1 133 700 Tm [(${a}) ${to} ( ${b})] TJ ET BT 1 0 0 1 ${133 + to / 2} 700 Tm ( ) Tj ET`,
    "each letter in a text, a state and a move of its own": (a, b, to) =>
      [...`${a} ${b}`]
        .map((c, i) => `q 1 0 0 1 ${133 + (i * to) / 20} 700 cm 0 g BT /F1 10 Tf 1 Tr 0 Tr (${c}) Tj ET Q`)
        .join("\n"),
    "in small capitals, each clipped to its box": (a, b, to) =>
      [a, b]
        .map(
          (w, i) => `q ${133 + i * 9} 699 ${to / 4} 9 re W n BT /F1 ${to / 9} Tf ${133 + i * 9} 700 Td (${w}) Tj ET Q`,
        )
        .join("\n"),
    "drawn as shapes, the page moved for each": (a, b, to) =>
      `${[...`${a}${b}`].map((_, i) => `1 0 0 1 ${i ? to / 20 : 133} ${i ? 0 : 700} cm 0 0 4 7 re f`).join("\n")}`.replace(
        /^/,
        "q\n",
      ) + "\nQ",
    "after a word that stays": (a, b) => `BT /F1 10 Tf 100 700 Td (No.) Tj 33 0 Td (${a} ${b} ) Tj ( ) Tj ET`,
  };
  for (const [how, by] of Object.entries(written)) {
    const copyOf = async (...name: [string, string, number]) =>
      copied(await redactFile(pages([{ content: `${by(...name)}\n${ends}` }]), [NAME])).bytes;
    const [one, other] = [await copyOf("Maria", "Gonzalez", 97), await copyOf("Jo", "Li", 45)];
    assert.equal(holds(one), holds(other), how);
    assert.match((await texts(one))[0]!, /Black\s+denied$/, how);
  }
});

test("a group drawn on two pages is cut on the one marked, and what it shows on the other refuses the copy", async () => {
  const form = {
    100: { dict: "/Type /XObject /Subtype /Form /BBox [0 0 600 800] /Resources <</Font <</F1 90 0 R>>>>", data: NAMED },
  };
  const uses = { content: "/G Do", resources: "/XObject <</G 100 0 R>>" };
  const one = copied(await redactFile(pages([uses, { content: line(100, 700, "Other") }], form), [NAME]));
  assert.doesNotMatch(holds(one.bytes), /Maria/);
  assert.match((await texts(one.bytes))[0]!, /Second line/);
  const both = await redactFile(pages([uses, uses], form), [NAME]);
  assert.ok(!both.ok && both.detail === "still_shown");
  assert.deepEqual(
    both.shownAt.map((e) => e.kind === "pdf-page" && e.page),
    [1],
  );
  const allowed = copied(await redactFile(pages([uses, uses], form), [NAME], { shownElsewhere: "allow" }));
  assert.match((await texts(allowed.bytes))[1]!, /Maria Gonzalez/);
  assert.doesNotMatch((await texts(allowed.bytes))[0]!, /Maria/);
});

test("an area is taken as the page is shown: turned by its rotation, and from its crop box", async () => {
  // Where a point of the page 600 by 800 stands from the top left once it is turned clockwise.
  const shown: Record<number, (x: number, y: number) => [number, number]> = {
    0: (x, y) => [x, 800 - y],
    90: (x, y) => [y, x],
    180: (x, y) => [600 - x, y],
    270: (x, y) => [800 - y, 600 - x],
  };
  for (const [turn, to] of Object.entries(shown)) {
    const [a, b] = [to(132.5, 697), to(202, 709)];
    const box = area(0, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]));
    const r = copied(await redactFile(pages([{ content: NAMED, extra: `/Rotate ${turn}` }]), [box]));
    assert.match((await texts(r.bytes))[0]!, /^Name:\s+, clerk\s+Second line$/, turn);
  }
  const cropped = pages([{ content: NAMED, extra: "/CropBox [50 600 500 750]" }]);
  const r = copied(await redactFile(cropped, [area(0, 82.5, 41, 152, 53)]));
  assert.match((await texts(r.bytes))[0]!, /^Name:\s+, clerk/);
});

test("an extent's rectangle is in the page's own space, and one of a page alone takes the page", async () => {
  const rect: Place = { at: "extent", extent: { kind: "pdf-page", ref: "p", page: 0, rect: [202, 709, 132.5, 697] } };
  assert.match(
    (await texts(copied(await redactFile(pages([{ content: NAMED }]), [rect])).bytes))[0]!,
    /^Name:\s+, clerk/,
  );
  const file = pages([{ content: NAMED }, { content: line(100, 700, "Page two") }]);
  for (const place of [
    { at: "extent", extent: { kind: "pdf-page", ref: "p", page: 0 } },
    { at: "page", page: 0 },
  ] as Place[]) {
    const r = copied(await redactFile(file, [place]));
    const now = await read(r.bytes);
    assert.equal(now.pages, 2);
    assert.deepEqual(
      now.text.pages.map((p) => p.text),
      ["", "Page two"],
    );
    assert.doesNotMatch(holds(r.bytes), /Maria|clerk|Second/);
  }
});

// ---- pictures ----

const W = 20;
const points = (comps: number): Uint8Array =>
  Uint8Array.from({ length: W * W * comps }, (_, i) => 100 + ((i * 7) % 150));
const picture = (dict: string, data: Uint8Array) => ({
  dict: `/Type /XObject /Subtype /Image /Width ${W} /Height ${W} /BitsPerComponent 8 ${dict}`,
  data,
});
/** A picture 200 points square, its foot at 100, 500. */
const DRAWN = { content: "q 200 0 0 200 100 500 cm /I Do Q", resources: "/XObject <</I 100 0 R>>" };

async function pixels(b: Uint8Array, page = 0): Promise<Uint8Array> {
  const facts = await pageFacts((await openPdf(b))!, page);
  assert.equal(facts?.images?.length, 1);
  const image = await imagePixels(facts.images[0]!, { decodeDct: true });
  assert.ok(image.ok, JSON.stringify(image));
  const read = await decodePng(image.bytes);
  assert.ok(read.ok);
  return read.samples;
}

/** The picture a scanned page paints, and the sample of it that shows at a point from the page's top left. */
async function scan(b: Uint8Array) {
  const facts = (await pageFacts((await openPdf(b))!, 0))!;
  const image = await imagePixels(facts.images![0]!, { decodeDct: true });
  assert.ok(image.ok, JSON.stringify(image));
  const read = await decodePng(image.bytes);
  assert.ok(read.ok);
  const { width, height, comps, samples } = read;
  const { rect } = facts.images![0]!;
  const [x0, y0, x1, y1] = (await readPdf(b).then((r) => (r.ok ? r.pageBoxes : null)))!.boxes[0]!.mediaBox;
  // A point of the page beyond the picture reads as black in both files.
  const at = (x: number, y: number): number => {
    const [px, py] = { 0: [x0 + x, y1 - y], 90: [x0 + y, y0 + x], 180: [x1 - x, y0 + y], 270: [x1 - y, y1 - x] }[
      facts.rotate!
    ]!;
    const column = Math.floor(((px! - rect![0]) / (rect![2] - rect![0])) * width);
    const row = Math.floor(((rect![3] - py!) / (rect![3] - rect![1])) * height);
    if (row < 0 || row >= height || column < 0 || column >= width) return 0;
    return samples[(row * width + column) * comps]!;
  };
  return { size: [width, height, comps], at };
}

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a picture that reaches into an area loses its points there, and keeps every other", async () => {
  const data = points(3);
  for (const filter of ["", "/Filter /FlateDecode"]) {
    const stored = filter ? new Uint8Array(deflateSync(data)) : data;
    const file = pages([DRAWN], { 100: picture(`/ColorSpace /DeviceRGB ${filter}`, stored) });
    // From the picture's left edge 55 points in, and 30 down from its top: 6 points of it across, 3 down.
    const r = copied(await redactFile(file, [area(0, 90, 90, 155, 130)]));
    // The same region by a picture's own extent, in the page's space.
    const rect = [90, 670, 155, 710];
    const own = { at: "extent", extent: { kind: "image", ref: "i", page: 0, rect } } as Place;
    assert.deepEqual(copied(await redactFile(file, [own])).bytes, r.bytes);
    const now = await pixels(r.bytes);
    for (let y = 0; y < W; y++)
      for (let x = 0; x < W; x++) {
        const at: number = 3 * (y * W + x);
        const expected = x < 6 && y < 3 ? [0, 0, 0] : [...data.subarray(at, at + 3)];
        assert.deepEqual([...now.subarray(at, at + 3)], expected, `${x},${y}`);
      }
    assert.deepEqual(r.unsought, [0]);
  }
});

test("a picture's mask loses the same part, since a mask draws a shape too", async () => {
  const mask = picture("/ColorSpace /DeviceGray", points(1));
  const file = pages([DRAWN], { 100: picture("/ColorSpace /DeviceRGB /SMask 101 0 R", points(3)), 101: mask });
  const r = copied(await redactFile(file, [area(0, 90, 90, 155, 130)]));
  const doc = (await openPdf(r.bytes))!;
  const masks = valuesOf(doc).flatMap((v) =>
    v !== null && typeof v === "object" && v.t === "stream" && JSON.stringify(v.dict).includes("DeviceGray") ? [v] : [],
  );
  assert.equal(masks.length, 1);
  const now = (await doc.streamDecoded(masks[0]!))!;
  assert.ok([0, 1, 2].every((y) => now.subarray(y * W, y * W + 6).every((v) => v === 0)));
  assert.ok(now.subarray(3 * W).every((v) => v >= 100));
});

test("a picture all in the area goes whole; the same one on another page is named", async () => {
  const objects = { 100: picture("/ColorSpace /DeviceRGB", points(3)) };
  const r = copied(await redactFile(pages([DRAWN, { content: "" }], objects), [area(0, 90, 90, 310, 310)]));
  assert.equal((await read(r.bytes)).images?.length, 0);
  const no = await redactFile(pages([DRAWN, DRAWN], objects), [area(0, 90, 90, 310, 310)]);
  assert.ok(!no.ok && no.detail === "still_shown");
  assert.deepEqual(
    no.shownAt.map((e) => e.kind === "pdf-page" && e.page),
    [1],
  );
});

test("pages that share one list of pictures do not keep in it what is no longer painted, nor what never was", async () => {
  const objects = {
    100: picture("/ColorSpace /DeviceRGB", points(3)),
    101: {
      dict: "/Type /XObject /Subtype /Form /BBox [0 0 9 9] /Resources <</Font <</F1 90 0 R>>>>",
      data: line(0, 0, "never shown"),
    },
    102: "<</I 100 0 R /N 101 0 R>>",
  };
  const shared = { resources: "/XObject 102 0 R" };
  const file = pages(
    [
      { ...DRAWN, ...shared },
      { content: line(100, 700, "Two"), ...shared },
    ],
    objects,
  );
  for (const place of [area(0, 90, 90, 155, 130), area(0, 90, 90, 310, 310), { at: "page", page: 0 }] as Place[]) {
    const r = copied(await redactFile(file, [place]));
    assert.doesNotMatch(holds(r.bytes), /never shown/);
    assert.ok(!Buffer.from(holds(r.bytes), "latin1").includes(Buffer.from(points(3))), JSON.stringify(place));
  }
});

test("a page whose content is not read here refuses the copy, wherever the place is", async () => {
  const file = pages([{ content: NAMED }, { content: "" }], { 13: { dict: "/Filter /LZWDecode", data: "\x80\x0b" } });
  assert.equal(refused(await redactFile(file, [NAME])), "removal_unproven/page_unread/null");
});

test("scans in every coding a page carries are cut and read back black", async () => {
  for (const name of ["scan-fax.pdf", "scan-jbig2.pdf", "scan-jpeg.pdf", "scan-jpx.pdf"]) {
    const r = copied(await redactFile(fixture(name), [area(0, 100, 100, 300, 200)]));
    const [was, now] = [await scan(fixture(name)), await scan(r.bytes)];
    assert.deepEqual(now.size, was.size, name);
    let paper = 0;
    for (let y = 0.5; y < 400; y += 3)
      for (let x = 40.5; x < 560; x += 3) {
        // A scan set a little askew on its page is measured here as if it were straight.
        const inside = x > 108 && x < 292 && y > 108 && y < 192;
        // A JPEG written again keeps the blocks it does not cover, and every other coding every point.
        if (inside) assert.ok(now.at(x, y) <= 8, `${name} ${x},${y}`);
        else if (x < 80 || x > 320 || y < 80 || y > 220) assert.equal(now.at(x, y), was.at(x, y), `${name} ${x},${y}`);
        if (inside && was.at(x, y) > 128) paper++;
      }
    assert.ok(paper > 0, name);
  }
});

test("a picture whose coding is not read here refuses the copy", async () => {
  const file = pages([DRAWN], { 100: picture("/ColorSpace /DeviceRGB /Filter /LZWDecode", points(3)) });
  assert.equal(refused(await redactFile(file, [area(0, 90, 90, 155, 130)])), "removal_unproven/picture_unread/null");
});

// ---- drawings ----

test("shapes in an area go; one that reaches past it goes whole and is told of; rules and grounds across it stay", async () => {
  const content = [
    "0.9 g 0 0 600 800 re f", // the page's ground
    "160 696.5 1 13 re f", // the stroke of a letter drawn as a shape, a little taller than the area
    "50 705 m 550 705 l S", // a rule across
    "140 700 m 145 709 150 709 155 700 c f", // a letter drawn as a shape
    "190 700 m 200 709 210 709 220 700 c f", // one that reaches past the area
    "300 300 10 10 re f",
  ].join("\n");
  const r = copied(await redactFile(pages([{ content }]), [NAME]));
  const now = holds(r.bytes);
  assert.match(now, /0 0 600 800 re/);
  assert.match(now, /50 705 m 550 705 l|50 705 m\n550 705 l/);
  assert.match(now, /300 300 10 10 re/);
  assert.doesNotMatch(now, /145 709|200 709|160 696/);
  assert.deepEqual(r.leftOut, ["drawings"]);
});

test("a small picture written into the page goes whole", async () => {
  const content = `q 40 0 0 9 150 699 cm BI /W 2 /H 1 /BPC 8 /CS /G ID zq EI Q\n${line(100, 600, "Stays")}`;
  const r = copied(await redactFile(pages([{ content }]), [NAME]));
  assert.doesNotMatch(holds(r.bytes), /ID zq/);
  assert.equal((await texts(r.bytes))[0]!.trim(), "Stays");
});

test("a pattern that draws words, and a mesh, refuse the copy", async () => {
  const pattern = {
    100: {
      dict: "/Type /Pattern /PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 90 20] /XStep 90 /YStep 20 /Resources <</Font <</F1 90 0 R>>>>",
      data: line(0, 5, "Maria Gonzalez"),
    },
  };
  const painted = { content: "/Pattern cs /P scn 0 0 600 800 re f", resources: "/Pattern <</P 100 0 R>>" };
  assert.equal(refused(await redactFile(pages([painted], pattern), [NAME])), "removal_unproven/drawing_unread/0");
  const mesh = { content: "/M sh", resources: "/Shading <</M <</ShadingType 4 /ColorSpace /DeviceGray>>>>" };
  assert.equal(refused(await redactFile(pages([mesh]), [NAME])), "removal_unproven/drawing_unread/0");
});

// ---- what stands beside the page's text ----

test("a field and a note in the area go with their values, and a link beside it stays", async () => {
  const widget = {
    100: "<</Type /Annot /Subtype /Widget /FT /Tx /T (who) /V (Maria Gonzalez) /Rect [130 697 198 709] /Parent 101 0 R>>",
    101: "<</T (group) /FT /Tx /V (Maria Gonzalez) /Kids [100 0 R]>>",
    102: "<</Type /Annot /Subtype /Text /Contents (Ask Maria Gonzalez) /Rect [140 700 150 710]>>",
  };
  const file = pages(
    [{ content: line(100, 700, "Name:"), extra: `/Annots [100 0 R 102 0 R ${link(300, 300, 310, 310)}]` }],
    widget,
    "/AcroForm <</Fields [101 0 R]>>",
  );
  const r = copied(await redactFile(file, [NAME]));
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  assert.equal((await read(r.bytes)).links.length, 1);
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a name no page shows goes from bookmarks, descriptions, properties and layers", async () => {
  const more = {
    100: "<</Type /Outlines /First 101 0 R /Last 101 0 R /Count 1>>",
    101: "<</Title (Statement of MARIA GONZALEZ) /Parent 100 0 R /Dest [10 0 R /Fit]>>",
    102: "<</Type /StructTreeRoot /K 103 0 R>>",
    103: "<</Type /StructElem /S /P /P 102 0 R /Pg 10 0 R /ActualText (Maria Gonzalez) /K 0>>",
    104: "<</Title <FEFF004D006100720069006100200047006F006E007A0061006C0065007A> /Author (Jane Doe)>>",
    105: { dict: "/Type /Metadata /Subtype /XML", data: "<x>Maria Gonzalez</x>" },
  };
  const content = `/Span <</ActualText (Maria Gonzalez) /MCID 0>> BDC\n${NAMED}EMC`;
  const file = pages(
    [{ content }],
    more,
    "/Outlines 100 0 R /StructTreeRoot 102 0 R /Metadata 105 0 R",
    "/Info 104 0 R",
  );
  const r = copied(await redactFile(file, [NAME]));
  const now = holds(r.bytes);
  assert.doesNotMatch(now.replaceAll("\0", ""), /maria|gonzalez/i);
  assert.match(now, /Jane Doe/);
  assert.deepEqual([...r.leftOut].sort(), ["file_details", "hidden_words", "text_descriptions"]);
});

test("a file's earlier saved state does not stay", async () => {
  const first = Buffer.from(pages([{ content: NAMED }]));
  const prev = first.lastIndexOf("xref\n0");
  const content = line(100, 700, "Name: withheld, clerk");
  const at = first.length;
  const again = `11 0 obj\n<</Length ${content.length}>>\nstream\n${content}\nendstream\nendobj\n`;
  const file = Buffer.concat([
    first,
    Buffer.from(
      `${again}xref\n11 1\n${String(at).padStart(10, "0")} 00000 n\r\ntrailer\n<</Size 92 /Root 1 0 R /Prev ${prev}>>\nstartxref\n${at + again.length}\n%%EOF\n`,
    ),
  ]);
  assert.match(holds(new Uint8Array(file)), /Maria/);
  const r = copied(await redactFile(new Uint8Array(file), [area(0, 131, 91, 165, 103)]));
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  assert.deepEqual(r.leftOut, ["earlier_versions"]);
});

test("attached files, scripts, signatures and page thumbnails never stay, and the copy says so", async () => {
  const more = {
    100: "<</Names [(a) <</Type /Filespec /F (a.txt) /EF <</F 101 0 R>>>>]>>",
    101: { dict: "/Type /EmbeddedFile", data: "the whole original" },
    102: "<</S /JavaScript /JS (app.alert)>>",
    103: "<</FT /Sig /T (s) /V <</Type /Sig /ByteRange [0 1 2 3] /Contents (signedby)>>>>",
    104: { dict: "/Width 1 /Height 1 /BitsPerComponent 8 /ColorSpace /DeviceGray", data: "T" },
  };
  const file = pages(
    [{ content: NAMED, extra: "/Thumb 104 0 R" }],
    more,
    "/Names <</EmbeddedFiles 100 0 R>> /OpenAction 102 0 R /AcroForm <</Fields [103 0 R] /SigFlags 3>>",
  );
  const r = copied(await redactFile(file, [NAME]));
  assert.doesNotMatch(holds(r.bytes), /whole original|app\.alert|signedby|Thumb/);
  assert.deepEqual([...r.leftOut].sort(), ["active_content", "attached_files", "signatures", "thumbnails"]);
});

test("a property goes by its name, and its words are not looked for on the page", async () => {
  const file = pages(
    [{ content: NAMED }],
    { 100: "<</Author (Maria Gonzalez) /Subject (Kept)>>" },
    "",
    "/Info 100 0 R",
  );
  const r = copied(await redactFile(file, [{ at: "metadata", field: "Author" }]));
  assert.match(holds(r.bytes), /Kept/);
  assert.doesNotMatch(holds(r.bytes), /Author/);
  assert.match((await texts(r.bytes))[0]!, /Maria Gonzalez/);
  assert.equal(refused(await redactFile(file, [{ at: "metadata", field: "Editor" }])), "place_unknown/place_absent/0");
});

/** The name on the page's line, and on a page nobody marked what a test puts there. */
const beside = (
  content: string,
  extra: { extra?: string; resources?: string } = {},
  more = {},
  catalog = "",
): Uint8Array =>
  pages([{ content: NAMED }, { content: line(100, 700, "Page two") + content, ...extra }], more, catalog);
const annotation = (more: string): string => `/Annots [<</Type /Annot /Rect [300 300 340 320] ${more}>>]`;
const HELV = "/Resources <</Font <</F1 90 0 R>>>>";

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a name a page holds and does not paint goes: stated for a screen reader, in a remark, given to no operator", async () => {
  const held: Record<string, string> = {
    "stated for those who cannot see": "/Span <</ActualText (Maria Gonzalez)>> BDC EMC",
    "a remark": "% Maria Gonzalez\n0 g",
    "a remark within an operation": "0 % Maria\n% Gonzalez\n0 1 rg",
    "an unknown operator": "BX (Maria Gonzalez) frob EX",
    "unknown words": "BX Maria Gonzalez EX",
    "words with no operator": "(Maria Gonzalez)",
    "words where an operator shows none": 'BT /F1 10 Tf (Maria Gonzalez) TJ (Maria Gonzalez) 0 () " ET',
    "a mark's own name": "/Maria#20Gonzalez BMC EMC",
  };
  for (const [how, content] of Object.entries(held)) {
    const r = copied(await redactFile(beside(content), [NAME]));
    assert.doesNotMatch(holds(r.bytes), /Maria|Gonzalez/, how);
    assert.equal((await texts(r.bytes))[1], "Page two", how);
    assert.deepEqual(r.leftOut, ["hidden_words"], how);
  }
  const cut = copied(await redactFile(pages([{ content: NAMED.replace("Tj ET", "% Maria Gonzalez\nTj ET") }]), [NAME]));
  assert.doesNotMatch(holds(cut.bytes), /Maria/);
});

test("patterns, masks and drawn letters no page paints do not stay, nor a stream a program left that repeats a name", async () => {
  const drawing = {
    dict: `/Type /XObject /Subtype /Form /BBox [0 0 90 20] ${HELV}`,
    data: line(0, 5, "Maria Gonzalez"),
  };
  const more = {
    100: {
      ...drawing,
      dict: `/PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 90 20] /XStep 90 /YStep 20 ${HELV}`,
    },
    101: drawing,
    102: "<</Type /ExtGState /SMask <</S /Luminosity /G 101 0 R>>>>",
    103: { dict: "", data: "left by Maria Gonzalez" },
    104: `<</Type /Font /Subtype /Type3 /FontBBox [0 0 9 9] /FontMatrix [0.1 0 0 0.1 0 0] /FirstChar 65 /LastChar 65 /Widths [9] /Encoding <</Differences [65 /A]>> /CharProcs <</A 101 0 R>> ${HELV}>>`,
  };
  const file = pages(
    [
      {
        content: NAMED,
        extra: "/Private 103 0 R /Drawn 101 0 R",
        resources: "/Pattern <</P 100 0 R>> /ExtGState <</G 102 0 R>> /T3 <<>>",
      },
      { content: "", extra: "/Resources <</Font <</F1 90 0 R /F3 104 0 R>>>>" },
    ],
    more,
  );
  const r = copied(await redactFile(file, [NAME]));
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  assert.deepEqual(r.leftOut, ["program_data"]);
});

/** Two ways a page writes the name that no search of its bytes finds. */
const CODED_NAME = [
  `BT /F1 10 Tf <${Buffer.from("Maria Gonzalez").toString("hex")}> Tj ET`,
  "BT /F1 10 Tf [(Mar)-20(ia Gon)10(zalez)] TJ ET",
];
const PACKED = new Uint8Array(deflateSync("left by Maria Gonzalez"));
const holdsBytes = (b: Uint8Array, one: Uint8Array): boolean => Buffer.from(b).includes(Buffer.from(one));

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("what no page leads to isn't in the copy, whatever still names it", async () => {
  const note = "/Type /Annot /Rect [300 300 340 320]";
  const packed = { dict: "", data: PACKED };
  const gone = (content: string): Record<number, string | { dict: string; data: string }> => ({
    100: "<</Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents 101 0 R /Resources <</Font <</F1 90 0 R>>>>>>",
    101: { dict: "", data: content },
    102: "<</Type /Outlines /First 103 0 R /Last 103 0 R /Count 1>>",
    103: "<</Title (The minutes) /Parent 102 0 R /Dest [100 0 R /Fit]>>",
  });
  const field = (more: string) => ({ 100: `<</FT /Tx /T (who) /Subtype /Widget /Rect [0 0 9 9] ${more}>>` });
  const form = "/AcroForm <</Fields [100 0 R]>>";
  const ways: Record<string, readonly [Uint8Array, string]> = {
    "a field": [beside("", {}, field("/V (Maria Gonzalez)"), form), "hidden_words"],
    "a field's choices": [beside("", {}, field("/Opt [(Maria Gonzalez)]"), form), "hidden_words"],
    "a comment's window": [
      beside(
        "",
        { extra: "/Annots [100 0 R]" },
        {
          100: `<<${note} /Subtype /Text /Contents (See there) /Popup 101 0 R>>`,
          101: `<<${note} /Subtype /Popup /Contents (Maria Gonzalez) /Parent 100 0 R>>`,
        },
      ),
      "hidden_words",
    ],
    "the comment another answers": [
      beside(
        "",
        { extra: "/Annots [100 0 R]" },
        {
          100: `<<${note} /Subtype /Text /Contents (I agree) /IRT 101 0 R>>`,
          101: `<<${note} /Subtype /Text /Contents (Maria Gonzalez)>>`,
        },
      ),
      "hidden_words",
    ],
    "a page taken out, in codes": [beside("", {}, gone(CODED_NAME[0]!), "/Outlines 102 0 R"), "hidden_words"],
    "a page taken out, in pieces": [beside("", {}, gone(CODED_NAME[1]!), "/Outlines 102 0 R"), "hidden_words"],
    "a key of a page's": [beside("", { extra: "/Vendor 100 0 R" }, { 100: packed }), "program_data"],
    "a key of the catalog's": [beside("", {}, { 100: packed }, "/URI <</X 100 0 R>>"), "program_data"],
    "a picture's mask that is none": [
      beside(
        " q 9 0 0 9 9 9 cm /I Do Q",
        { resources: "/XObject <</I 101 0 R>>" },
        { 100: packed, 101: picture("/ColorSpace /DeviceGray /SMask 100 0 R", points(1)) },
      ),
      "program_data",
    ],
    "a file a link names": [
      beside(
        "",
        {
          extra: annotation(
            "/Subtype /Link /A <</S /GoToR /D [0 /Fit] /F <</Type /Filespec /F (a) /RF <</F [(a) 100 0 R]>>>>>>",
          ),
        },
        { 100: packed },
      ),
      "attached_files",
    ],
  };
  for (const [how, [file, told]] of Object.entries(ways)) {
    const r = copied(await redactFile(file, [NAME]));
    assert.doesNotMatch(holds(r.bytes), /Maria|\(Mar\)|Gonzalez/, how);
    assert.ok(!holdsBytes(r.bytes, PACKED), how);
    assert.deepEqual(r.leftOut, [told], how);
    assert.equal((await read(r.bytes)).pages, 2, how);
    if (how.startsWith("a page")) assert.match(holds(r.bytes), /The minutes/, how);
  }
});

test("a picture that is cut stays under no other name, nor does what stands behind a picture's points", async () => {
  const whole = picture("/ColorSpace /DeviceRGB", points(3));
  const cut = area(0, 90, 90, 155, 130);
  const other = "q 90 0 0 90 400 300 cm /J Do Q";
  const mask = picture("/ColorSpace /DeviceGray", points(1));
  const ways: Record<string, Uint8Array> = {
    "a part of the structure": pages(
      [DRAWN],
      {
        100: whole,
        101: "<</Type /StructTreeRoot /K 102 0 R>>",
        102: "<</Type /StructElem /S /Figure /P 101 0 R /Pg 10 0 R /K <</Type /OBJR /Obj 100 0 R>>>>",
      },
      "/StructTreeRoot 101 0 R",
    ),
    "another's second form": pages(
      [{ content: `${DRAWN.content} ${other}`, resources: "/XObject <</I 100 0 R /J 101 0 R>>" }],
      { 100: whole, 101: picture("/ColorSpace /DeviceGray /Alternates [<</Image 100 0 R>>]", points(1)) },
    ),
    "a button's face": pages([{ ...DRAWN, extra: annotation("/Subtype /Widget /FT /Btn /T (b) /MK <</I 100 0 R>>") }], {
      100: whole,
    }),
  };
  for (const [how, file] of Object.entries(ways)) {
    const r = copied(await redactFile(file, [cut]));
    assert.ok(!holdsBytes(bytesOf(holds(r.bytes)), points(3)), how);
  }
  // A mask draws what it masks: whole beside another picture, it still shows the part that went.
  const masked = pages([DRAWN, { content: other, resources: "/XObject <</J 101 0 R>>" }], {
    100: picture("/ColorSpace /DeviceRGB /SMask 102 0 R", points(3)),
    101: picture("/ColorSpace /DeviceGray /SMask 102 0 R", new Uint8Array(W * W)),
    102: mask,
  });
  const no = await redactFile(masked, [cut]);
  assert.ok(!no.ok && no.detail === "still_shown");

  const behind = Buffer.concat([points(3), Buffer.from(" Maria Gonzalez")]);
  for (const [filter, data] of [
    ["", behind],
    ["/Filter /FlateDecode", deflateSync(behind)],
    ["/Filter /FlateDecode", Buffer.concat([deflateSync(points(3)), Buffer.from(" Maria Gonzalez")])],
  ] as const) {
    const file = pages([{ content: NAMED }, DRAWN], {
      100: picture(`/ColorSpace /DeviceRGB ${filter}`, new Uint8Array(data)),
    });
    const r = copied(await redactFile(file, [NAME]));
    assert.doesNotMatch(holds(r.bytes), /Maria/);
    assert.deepEqual(await pixels(r.bytes, 1), points(3));
  }
});

test("a name is found in the letters of a bookmark's own encoding, between a text's tags and in a packed picture", async () => {
  const title = (said: string): Record<number, string> => ({
    100: "<</Type /Outlines /First 101 0 R /Last 101 0 R /Count 1>>",
    101: `<</Title ${said} /Parent 100 0 R>>`,
  });
  // The two letters "fi" are one sign, numbered 0x93 there.
  const file = pages(
    [{ content: line(100, 700, "Name: Sofia Zfinner, clerk") }],
    title("(Of Sofia Z\\223nner)"),
    "/Outlines 100 0 R",
  );
  const r = copied(await redactFile(file, [area(0, 131, 91, 190, 103)]));
  assert.doesNotMatch(holds(r.bytes), /nner/);
  // A field's rich value, held above the part of it that a page lists.
  const rich = beside(
    "",
    { extra: "/Annots [100 0 R]" },
    {
      100: "<</Type /Annot /Subtype /Widget /Rect [300 300 340 320] /Parent 101 0 R>>",
      101: "<</FT /Tx /T (who) /Kids [100 0 R] /RV (<p>Ma<b>ria</b> Gonzalez</p>)>>",
    },
    "/AcroForm <</Fields [101 0 R]>>",
  );
  const left = holds(copied(await redactFile(rich, [NAME])).bytes);
  assert.doesNotMatch(left, /ria/);
  assert.match(left, /\/T who/);
  const inline = `BI /W 5 /H 5 /BPC 8 /CS /G /F /AHx ID ${Buffer.from("left by Maria Gonzalez...").toString("hex")}> EI`;
  assert.equal(refused(await redactFile(beside(inline), [NAME])), "removal_unproven/still_hidden/null");
  const twice = pages([{ content: NAMED }, { content: PACKED.reduce((s, b) => s + String.fromCharCode(b), "") }]);
  assert.equal(refused(await redactFile(twice, [NAME])), "removal_unproven/still_hidden/null");
  // A stream of what a page is read by that is something else, packed or in codes, isn't known for what it is.
  const packed = { dict: "/N 1", data: PACKED };
  const map = `1 beginbfchar <7e> <${Buffer.from("Maria Gonzalez", "utf16le").swap16().toString("hex")}> endbfchar`;
  for (const [resources, more] of [
    ["/ColorSpace <</C [/ICCBased 100 0 R]>>", { 100: packed }],
    ["/ExtGState <</G <</TR 100 0 R>>>>", { 100: { ...packed, dict: "/FunctionType 4" } }],
    [
      "/Font <</F1 101 0 R>>",
      { 100: { dict: "", data: map }, 101: "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /ToUnicode 100 0 R>>" },
    ],
    // What can't be read can't be known for a colour's profile, nor for a font's program.
    ["/ColorSpace <</C [/ICCBased 100 0 R]>>", { 100: { dict: "/N 1 /Filter /Other", data: "Maria Gonzalez" } }],
    [
      "/Font <</F1 101 0 R>>",
      {
        100: { dict: "/Filter /Other", data: "Maria Gonzalez" },
        101: "<</Type /Font /Subtype /TrueType /BaseFont /X /FontDescriptor <</Type /FontDescriptor /FontFile2 100 0 R>>>>",
      },
    ],
  ] as const)
    assert.equal(
      refused(await redactFile(beside("", { resources }, more), [NAME])),
      "removal_unproven/still_hidden/null",
      resources,
    );
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a year or a word that maps of codes and functions are written in refuses no file, and one hidden in them does", async () => {
  const map = (more: string): string =>
    `/CIDInit /ProcSet findresource begin 12 dict begin begincmap ${more} /CIDSystemInfo <</Registry (Adobe) /Ordering (UCS)>> ` +
    "def 1 begincodespacerange <00> <ff> endcodespacerange 2 beginbfrange <20> <7e> <0020> <80> <80> <2019> endbfrange endcmap";
  const spot = (more: string): string => `{dup 0.2019 mul ${more} exch dup 3 1 roll}`;
  const file = (word: string, more = ""): Uint8Array =>
    pages(
      [
        { content: line(100, 700, word) },
        {
          content: `BT /F2 10 Tf 100 700 Td (Page two) Tj ET /C cs 0.5 sc`,
          resources: "/Font <</F2 100 0 R>> /ColorSpace <</C [/Separation /Spot /DeviceRGB 102 0 R]>>",
        },
      ],
      {
        100: "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /ToUnicode 101 0 R>>",
        101: { dict: "", data: map(more) },
        102: { dict: "/FunctionType 4 /Domain [0 1] /Range [0 1 0 1 0 1]", data: spot(more) },
      },
    );
  const all = area(0, 95, 91, 300, 103);
  for (const word of ["2019", "Adobe UCS", "roll"]) copied(await redactFile(file(word), [all]));
  for (const [word, more] of [
    ["2019", "% 2019\n"],
    ["John Begin", "John Begin"],
    ["Maria Gonzalez", "(Maria Gonzalez)"],
  ] as const)
    assert.equal(refused(await redactFile(file(word, more), [all])), "removal_unproven/still_hidden/null", word);
});

test("an object that stands for two things keeps in each place what that place holds", async () => {
  // A field's value is the address that links go from, too, and a page's font a part of the structure.
  const more = {
    100: "<</Type /Annot /Subtype /Widget /FT /Tx /T (who) /Rect [300 300 340 320] /V 101 0 R>>",
    101: "[(Maria Gonzalez)]",
    102: "<</Type /StructTreeRoot /K 90 0 R /IDTree 101 0 R>>",
  };
  const file = beside("", { extra: "/Annots [100 0 R]" }, more, "/StructTreeRoot 102 0 R /URI <</Base 101 0 R>>");
  const r = copied(await redactFile(file, [NAME], { shownElsewhere: "allow" }));
  const name = Buffer.from("Maria Gonzalez").toString("hex");
  assert.equal(Buffer.from(r.bytes).toString("latin1").match(new RegExp(name, "gi"))?.length, 1);
  assert.match((await texts(r.bytes))[1]!, /Page two/);
});

test("a form, a structure and bookmarks that lead to the pages stay whole", async () => {
  const more = {
    100: "<</Type /Annot /Subtype /Widget /Rect [300 300 340 320] /Parent 101 0 R /MK <</CA (Press)>> /StructParent 1>>",
    101: "<</FT /Tx /T (clerk) /V (Jane Doe) /Kids [100 0 R]>>",
    102: "<</Type /StructTreeRoot /K 103 0 R /ParentTree <</Nums [0 [null 103 0 R] 1 104 0 R]>> /RoleMap <</Lead /P>>>>",
    103: "<</Type /StructElem /S /Lead /P 102 0 R /Pg 12 0 R /Alt (Kept) /K [1 104 0 R]>>",
    104: "<</Type /StructElem /S /Form /P 103 0 R /Pg 12 0 R /K <</Type /OBJR /Obj 100 0 R>>>>",
    105: "<</Type /Outlines /First 106 0 R /Last 106 0 R /Count 1>>",
    106: "<</Title (Page two) /Parent 105 0 R /Dest (two)>>",
    107: "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica>>",
  };
  const catalog =
    "/AcroForm <</Fields [101 0 R] /DR <</Font <</Helv 107 0 R>>>> /DA (/Helv 0 Tf)>> /StructTreeRoot 102 0 R /Outlines 105 0 R " +
    "/Names <</Dests <</Names [(two) [12 0 R /Fit]]>>>> /PageLabels <</Nums [0 <</S /D>>]>> /Lang (en)";
  const r = copied(await redactFile(beside("", { extra: "/Annots [100 0 R]" }, more, catalog), [NAME]));
  assert.deepEqual(r.leftOut, []);
  const now = holds(r.bytes);
  for (const kept of [
    /\/Fields \[\d+ 0 R\] \/DR <<\/Font <<\/Helv \d+ 0 R>>>> \/DA/,
    /\/T clerk \/V Jane Doe \/Kids \[\d+ 0 R\]/,
    /\/MK <<\/CA Press>>/,
    /\/Nums \[0 \[null \d+ 0 R\] 1 \d+ 0 R\]>> \/RoleMap <<\/Lead \/P>>/,
    /\/Alt Kept/,
    /\/Type \/OBJR \/Obj \d+ 0 R/,
    /\/Names \[two \[\d+ 0 R \/Fit\]\]/,
    /\/Dest two/,
    /\/Nums \[0 <<\/S \/D>>\]/,
  ])
    assert.match(now, kept);
  // The name a form's letters are set by is changed with the font's own.
  const named = "/AcroForm <</DR <</Font <</Maria#20Gonzalez 90 0 R>>>> /DA (/Maria#20Gonzalez 0 Tf)>>";
  const renamed = holds(copied(await redactFile(beside("", {}, {}, named), [NAME])).bytes);
  assert.match(renamed, /\/Font <<\/Renamed1 \d+ 0 R>>>> \/DA \/Renamed1 0 Tf/);
});

test("a name an annotation nobody marked shows refuses the copy, however it holds it, and allowed, stays", async () => {
  const look = { 100: { dict: `/Subtype /Form /BBox [0 0 90 20] ${HELV}`, data: line(0, 5, "Maria Gonzalez") } };
  const ways: Record<string, readonly [string, Record<number, string | { dict: string; data: string }>]> = {
    "a list's choices": ["/Subtype /Widget /FT /Ch /T (w) /Opt [(Maria Gonzalez) (B)]", {}],
    "a value in a list": ["/Subtype /Widget /FT /Ch /T (w) /V [(Maria Gonzalez)]", {}],
    "a value apart": ["/Subtype /Widget /FT /Ch /T (w) /V 100 0 R", { 100: "[(Maria Gonzalez)]" }],
    "a button's caption": ["/Subtype /Widget /FT /Btn /T (w) /MK <</CA (Maria Gonzalez)>>", {}],
    "a rich text": ["/Subtype /FreeText /RC 100 0 R", { 100: { dict: "", data: "<p>Maria <b>Gonz&#225;lez</b></p>" } }],
    "what it draws": ["/Subtype /Stamp /AP <</N 100 0 R>>", look],
  };
  for (const [how, [said, more]] of Object.entries(ways)) {
    const file = beside("", { extra: annotation(said) }, more);
    const no = await redactFile(file, [NAME]);
    assert.ok(!no.ok && no.detail === "still_shown", how);
    assert.deepEqual(no.shownAt, [{ kind: "pdf-page", ref: "page 2", page: 1 }], how);
    const yes = copied(await redactFile(file, [NAME], { shownElsewhere: "allow" }));
    assert.deepEqual(yes.stillShown, no.shownAt, how);
    assert.match(holds(yes.bytes), /Maria/, how);
  }
});

test("a name in an address's codes, a destination, a button's state or a resource goes, and what they lead to stays", async () => {
  const file = beside(
    "/MariaGonzalez Do",
    {
      extra: `/Annots [<</Type /Annot /Subtype /Link /Rect [300 300 340 320] /A <</S /URI /URI (https://x.org/?q=Maria%20Gonzalez)>>>> <</Type /Annot /Subtype /Link /Rect [300 200 340 220] /Dest /MariaGonzalez>> <</Type /Annot /Subtype /Widget /FT /Btn /Rect [300 100 340 120] /AS /Maria#20Gonzalez /AP <</N <</Maria#20Gonzalez 100 0 R>>>>>>]`,
      resources: "/XObject <</MariaGonzalez 100 0 R>>",
    },
    { 100: { dict: `/Subtype /Form /BBox [0 0 600 800] ${HELV}`, data: line(100, 600, "Drawn") } },
    "/Dests <</MariaGonzalez [10 0 R /Fit]>>",
  );
  const r = copied(await redactFile(file, [NAME]));
  const now = holds(r.bytes);
  assert.doesNotMatch(now, /Maria/);
  assert.match((await texts(r.bytes))[1]!, /Page two\s+Drawn/);
  const made = /\/Dests <<\/(\w+) /.exec(now)![1]!;
  assert.ok(now.includes(`/Dest /${made}`));
  assert.match(now, /\/AS \/(\w+) \/AP <<\/N <<\/\1 /);
});

test("a comment that only reaches into an area goes whole and is told of; one within it is what was marked", async () => {
  const note = (rect: string): Uint8Array =>
    pages([
      {
        content: NAMED,
        extra: `/Annots [<</Type /Annot /Subtype /FreeText /Contents (Other words) /Rect [${rect}]>>]`,
      },
    ]);
  assert.deepEqual(copied(await redactFile(note("10 100 460 705"), [NAME])).leftOut, ["notes"]);
  assert.deepEqual(copied(await redactFile(note("140 698 150 708"), [NAME])).leftOut, []);
});

test("a picture's own details go where they repeat a name", async () => {
  const jpeg = Buffer.from(fixture("phone-turned.jpg"));
  const remark = Buffer.from("\xff\xfe\x00\x1cTaken by Maria Gonzalez...", "latin1");
  const data = new Uint8Array(Buffer.concat([jpeg.subarray(0, 2), remark, jpeg.subarray(2)]));
  const at = jpeg.findIndex((b, i) => b === 0xff && (jpeg[i + 1] === 0xc0 || jpeg[i + 1] === 0xc1));
  const [h, w] = [jpeg.readUInt16BE(at + 5), jpeg.readUInt16BE(at + 7)];
  const image = {
    dict: `/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode`,
    data,
  };
  const r = copied(await redactFile(pages([{ content: NAMED }, DRAWN], { 100: image }), [NAME]));
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  assert.deepEqual(r.leftOut, ["file_details"]);
  // Nor is a picture's own content read, and the copy says where one is.
  assert.deepEqual(r.unread, [{ kind: "pdf-page", ref: "page 2", page: 1 }]);
});

test("a font carried in a real file no longer tells the letters that went, and the rest of the page reads as it did", async () => {
  // LibreOffice carries only the letters a file uses: "z" stands in the name alone.
  const file = fixture("report.pdf");
  const was = (await texts(file))[0]!;
  assert.equal(was.match(/z/g)?.length, 3);
  const { links } = await read(file);
  assert.equal(links.length, 0);
  const r = copied(await redactFile(file, [area(0, 217, 116, 312, 127)]));
  const now = (await texts(r.bytes))[0]!;
  assert.doesNotMatch(now, /Maria|Gonzalez|Ruiz/);
  assert.match(now, /who lives at 12 Elm Street/);
  assert.ok(r.leftOut.includes("fonts"));
  const maps = holds(r.bytes).match(/beginbfchar[\s\S]*?endbfchar/g) ?? [];
  assert.ok(maps.length > 0);
  // Of the font the name was written in, nothing says it ever held a "z".
  assert.ok(maps.some((m) => m.includes("\0h")) && !maps.some((m) => m.includes("\0z")));
});

test("a compact font numbered by codes keeps its numbers and loses the glyphs of letters removed", async () => {
  const program = fixture("letters.bin");
  const hex = (codes: readonly number[]): string => codes.map((c) => c.toString(16).padStart(4, "0")).join("");
  // Glyphs 1 to 3 are written once, in the area; 4 to 6 stay.
  // The six letters before its name, by which such a font is known, are a custom, and no proof without them.
  for (const base of ["ABCDEF+X", "X"]) {
    const file = pages(
      [{ content: `BT /F1 10 Tf 131.1 700 Td <${hex([1, 2, 3])}> Tj 0 -100 Td <${hex([4, 5, 6])}> Tj ET` }],
      {
        90: `<</Type /Font /Subtype /Type0 /BaseFont /${base} /Encoding /Identity-H /DescendantFonts [91 0 R] /ToUnicode 92 0 R>>`,
        91: `<</Type /Font /Subtype /CIDFontType0 /BaseFont /${base} /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>> /DW 600 /FontDescriptor 93 0 R>>`,
        92: {
          dict: "",
          data: "1 begincodespacerange <0000> <ffff> endcodespacerange 1 beginbfrange <0001> <0006> <0051> endbfrange",
        },
        93: `<</Type /FontDescriptor /FontName /${base} /Flags 4 /FontFile3 94 0 R>>`,
        94: { dict: "/Subtype /CIDFontType0C", data: program },
      },
    );
    assert.equal((await texts(file))[0], "QRS\nTUV");
    const r = copied(await redactFile(file, [NAME]));
    assert.equal((await texts(r.bytes))[0], "TUV");
    assert.deepEqual(r.leftOut, ["fonts"]);
    // What was there of the first three is told by nothing: of a file that never had them the copy is the same.
    const doc = (await openPdf(r.bytes))!;
    const kept = valuesOf(doc).flatMap((v) =>
      v !== null && typeof v === "object" && v.t === "stream" && JSON.stringify(v.dict).includes("CIDFontType0C")
        ? [v]
        : [],
    );
    const now = Buffer.from((await doc.streamDecoded(kept[0]!))!);
    assert.ok(now.length < program.length / 2);
    const glyph = (n: number): Buffer => compactGlyphs(Buffer.from(program))[n]!;
    assert.deepEqual(compactGlyphs(now), [glyph(0), glyph(4), glyph(5), glyph(6)]);
  }
});

/** The outlines of a compact program's glyphs, by the offsets its first dictionary states. */
function compactGlyphs(d: Buffer): Buffer[] {
  const index = (at: number): { items: Buffer[]; end: number } => {
    const n = d.readUInt16BE(at);
    if (n === 0) return { items: [], end: at + 2 };
    const size = d[at + 2]!;
    const offset = (i: number): number => at + 2 + (n + 1) * size + d.readUIntBE(at + 3 + i * size, size);
    return { items: Array.from({ length: n }, (_, i) => d.subarray(offset(i), offset(i + 1))), end: offset(n) };
  };
  const top = index(index(d[2]!).end).items[0]!;
  const numbers: number[] = [];
  for (let i = 0; i < top.length; ) {
    const b = top[i++]!;
    if (b === 17) return index(numbers.at(-1)!).items;
    if (b === 12) i++;
    else if (b === 28) {
      numbers.push(top.readInt16BE(i));
      i += 2;
    } else if (b === 29) {
      numbers.push(top.readInt32BE(i));
      i += 4;
    } else if (b === 30) {
      while ((top[i]! & 15) !== 15) i++;
      i++;
    } else if (b >= 247) {
      const more = top[i++]!;
      numbers.push(b < 251 ? (b - 247) * 256 + more + 108 : -(b - 251) * 256 - more - 108);
    } else if (b >= 32) numbers.push(b - 139);
  }
  throw new Error("no glyphs");
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("the letters of a font are numbered anew where their numbers told the first words written in it", async () => {
  // LibreOffice gives each letter the next number as it first comes: its map read by number says "Complaint re".
  const lettersIn = async (b: Uint8Array): Promise<string[]> => {
    const doc = (await openPdf(b))!;
    const found: string[] = [];
    for (const v of valuesOf(doc)) {
      if (v === null || typeof v !== "object" || v.t !== "stream") continue;
      const map = /beginbfchar([\s\S]*?)endbfchar/.exec(
        Buffer.from((await doc.streamDecoded(v)) ?? []).toString("latin1"),
      );
      const letters = [...(map?.[1] ?? "").matchAll(/<\w+> <(\w+)>/g)].map(([, hex]) =>
        String.fromCharCode(Number.parseInt(hex!, 16)),
      );
      if (letters.length > 0) found.push(letters.join(""));
    }
    return found;
  };
  const file = fixture("report.pdf");
  assert.ok((await lettersIn(file)).includes("Complaint re"));
  const was = (await texts(file))[0]!.split("\n");
  const r = copied(await redactFile(file, [area(0, 85, 90, 135, 125)]));
  const now = await lettersIn(r.bytes);
  const isSorted = (map: string): boolean => [...map].sort().join("") === map;
  assert.ok(now.some((map) => map.length > 30 && isSorted(map)));
  assert.ok(!now.some((map) => map.startsWith("Compl")));
  const says = (await texts(r.bytes))[0]!;
  assert.ok(was.slice(-3).every((one) => says.includes(one)));
});

test("a font's list of widths ends where its letters now end", async () => {
  const font = {
    90: `<</Type /Font /Subtype /TrueType /BaseFont /Arial /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 122 /Widths [${Array.from({ length: 91 }, () => 500).join(" ")}]>>`,
  };
  const content = `${line(133, 700, "Lopez")}${line(100, 600, "Black")}`;
  const r = copied(await redactFile(pages([{ content }], font), [NAME]));
  assert.match(holds(r.bytes), /\/FirstChar 66/);
  assert.match(holds(r.bytes), /\/LastChar 108/);
});

/** A TrueType program of a square for each place of its one map: the glyph after the first is one unit wide, and so on. */
function squares(platform: number, encoding: number, places: readonly number[]): Buffer {
  const u16 = (...all: number[]): Buffer => Buffer.from(all.flatMap((n) => [(n >> 8) & 255, n & 255]));
  const glyph = (n: number): Buffer =>
    Buffer.concat([u16(1, 0, 0, n, n, 3, 0), Buffer.from([1, 1, 1, 1]), u16(0, n, 0, -n, 0, 0, n, 0)]);
  const count = places.length + 1;
  const glyphs = Array.from({ length: count }, (_, i) => glyph(i + 1));
  const size = glyphs[0]!.length;
  const by = [...places.entries()].sort((a, b) => a[1] - b[1]);
  const n = by.length + 1;
  const map =
    platform === 1
      ? Buffer.concat([u16(0, 262, 0), Buffer.from(Array.from({ length: 256 }, (_, c) => places.indexOf(c) + 1))])
      : Buffer.concat([
          u16(4, 16 + 8 * n, 0, 2 * n, 0, 0, 0, ...by.map(([, c]) => c), 0xffff, 0, ...by.map(([, c]) => c), 0xffff),
          u16(...by.map(([i, c]) => i + 1 - c), 1, ...Array.from({ length: n }, () => 0)),
        ]);
  const head = Buffer.alloc(54);
  head.writeUInt16BE(1000, 18);
  const hhea = Buffer.alloc(36);
  hhea.writeUInt16BE(count, 34);
  const tables: [string, Buffer][] = [
    ["cmap", Buffer.concat([u16(0, 1, platform, encoding, 0, 12), map])],
    ["glyf", Buffer.concat(glyphs)],
    ["head", head],
    ["hhea", hhea],
    ["hmtx", u16(...glyphs.flatMap(() => [600, 0]))],
    ["loca", u16(...Array.from({ length: count + 1 }, (_, i) => (i * size) / 2))],
    ["maxp", u16(1, 0, count)],
  ];
  let at = 12 + 16 * tables.length;
  const list = tables.map(([name, d]) => {
    const entry = Buffer.alloc(16);
    entry.write(name, "latin1");
    entry.writeUInt32BE(at, 8);
    entry.writeUInt32BE(d.length, 12);
    at += d.length;
    return entry;
  });
  return Buffer.concat([u16(1, 0, tables.length, 0, 0, 0), ...list, ...tables.map(([, d]) => d)]);
}
/** The widths of the squares a copy's program shows for places of its first map; 0 where it shows none. */
async function squaresAt(b: Uint8Array, places: readonly number[]): Promise<number[]> {
  const doc = (await openPdf(b))!;
  for (const v of valuesOf(doc)) {
    if (v === null || typeof v !== "object" || v.t !== "stream") continue;
    const d = Buffer.from((await doc.streamDecoded(v)) ?? []);
    if (d.length < 12 || d.readUInt32BE(0) !== 0x00010000) continue;
    const table = (name: string): Buffer => {
      for (let i = 12; ; i += 16)
        if (d.toString("latin1", i, i + 4) === name)
          return d.subarray(d.readUInt32BE(i + 8)).subarray(0, d.readUInt32BE(i + 12));
    };
    const [cmap, loca, glyf] = [table("cmap"), table("loca"), table("glyf")];
    const map = cmap.subarray(cmap.readUInt32BE(8));
    return places.map((place) => {
      let glyph = 0;
      if (map.readUInt16BE(0) === 6) {
        const i = place - map.readUInt16BE(6);
        glyph = i >= 0 && i < map.readUInt16BE(8) ? map.readUInt16BE(10 + 2 * i) : 0;
      } else {
        const n = map.readUInt16BE(6) / 2;
        for (let i = 0; i < n; i++)
          if (map.readUInt16BE(14 + 2 * i) === place) glyph = (place + map.readUInt16BE(16 + 4 * n + 2 * i)) & 0xffff;
      }
      const from = loca.readUInt32BE(4 * glyph);
      return glyph === 0 || loca.readUInt32BE(4 * glyph + 4) === from ? 0 : glyf.readUInt16BE(from + 6);
    });
  }
  throw new Error("no program");
}
const own = (encoding: string, program: Buffer, map = "", key = "FontFile2") => ({
  90:
    `<</Type /Font /Subtype /${key === "FontFile" ? "Type1" : "TrueType"} /BaseFont /ABCDEF+X /FirstChar 0 /LastChar 255 /Widths [${"600 ".repeat(256)}] ` +
    `${encoding && `/Encoding ${encoding} `}/FontDescriptor 101 0 R ${map && "/ToUnicode 103 0 R"}>>`,
  101: `<</Type /FontDescriptor /FontName /X /Flags 32 /${key} 102 0 R>>`,
  102: { dict: "", data: program },
  103: { dict: "", data: map },
});

test("each letter that stays keeps its glyph, by whichever map its font's program is read", async () => {
  // A quote mark after the name, whose place in the Macintosh's encoding is another than in Windows'.
  const content = "BT /F1 10 Tf 131.1 700 Td (JB) Tj 0 -100 Td (A\\222\\351) Tj ET";
  const older = own("/WinAnsiEncoding", squares(1, 0, [0x4a, 0x42, 0x41, 0xd5, 0x8e, 0x92]));
  const mac = copied(await redactFile(pages([{ content }], older), [NAME]));
  assert.deepEqual(await squaresAt(mac.bytes, [0x41, 0xd5, 0x8e, 0x4a]), [4, 5, 6, 0]);
  const newer = own("/WinAnsiEncoding", squares(3, 1, [0x4a, 0x42, 0x41, 0x2019, 0xe9]));
  const windows = copied(await redactFile(pages([{ content }], newer), [NAME]));
  assert.deepEqual(await squaresAt(windows.bytes, [0x41, 0x2019, 0xe9, 0x4a]), [4, 5, 6, 0]);
});

test("a letter that went is in no program of a font that names none, though its code was the place of one that stays", async () => {
  // The name is of codes 33 and 34, and "!" follows by code 35: the place of "!" in the program's map was the name's.
  const map =
    "1 begincodespacerange <00> <ff> endcodespacerange 3 beginbfchar <21> <004A> <22> <004B> <23> <0021> endbfchar";
  const content = (went: string, stays: string) => `BT /F1 10 Tf 131.1 700 Td <${went}> Tj 0 -100 Td <${stays}> Tj ET`;
  const fonts = own("", squares(1, 0, [0x21, 0x22, 0x23]), map);
  const anew = copied(await redactFile(pages([{ content: content("2122", "23") }], fonts), [NAME]));
  assert.deepEqual(await squaresAt(anew.bytes, [1, 0x21, 0x22]), [4, 0, 0]);
  // So where the codes came in no order, and stay.
  const kept = copied(await redactFile(pages([{ content: content("2221", "23") }], fonts), [NAME]));
  assert.deepEqual(await squaresAt(kept.bytes, [0x21, 0x22, 0x23]), [0, 0, 4]);
});

test("a letter that went is in no program of a font that names its letters, though its place is the code of one that stays", async () => {
  // In the Macintosh's encoding the accented letter that went stands where Windows' has the quote mark that stays.
  const content = "BT /F1 10 Tf 131.1 700 Td (J\\355) Tj 0 -100 Td (A\\222\\351) Tj ET";
  const fonts = own("/WinAnsiEncoding", squares(1, 0, [0x41, 0x4a, 0x92, 0xd5, 0x8e]));
  const r = copied(await redactFile(pages([{ content }], fonts), [NAME]));
  assert.deepEqual(await squaresAt(r.bytes, [0x41, 0x4a, 0x92, 0xd5, 0x8e]), [2, 0, 0, 5, 6]);
});

test("a font numbered anew names the letters that its encoding had by their codes alone, and a joined letter keeps its glyph", async () => {
  // The name is of codes 1 and 2, and "AB" and a joined "fi" follow, so that all came in the order of their codes.
  const encoding = "<</Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [1 /J /K 150 /fi]>>";
  const map =
    "1 begincodespacerange <00> <ff> endcodespacerange 5 beginbfchar <01> <004A> <02> <004B> <41> <0041> <42> <0042> <96> <00660069> endbfchar";
  const content = "BT /F1 10 Tf 131.1 700 Td <0102> Tj 0 -100 Td <414296> Tj ET";
  const program = squares(3, 1, [0x4a, 0x4b, 0x41, 0x42, 0xfb01]);
  const r = copied(await redactFile(pages([{ content }], own(encoding, program, map)), [NAME]));
  assert.equal((await texts(r.bytes))[0]!.trim(), "ABfi");
  assert.match(holds(r.bytes), /\/Differences \[1 \/A 2 \/B 3 \/fi\]/);
  assert.deepEqual(await squaresAt(r.bytes, [0x41, 0x42, 0xfb01, 0x4a]), [4, 5, 6, 0]);
  // An older program goes, and its joined letters are named too.
  const older = own(encoding, Buffer.from("%!PS-AdobeFont-1.0"), map, "FontFile");
  const plain = copied(await redactFile(pages([{ content }], older), [NAME]));
  assert.match(holds(plain.bytes), /\/Differences \[1 \/A 2 \/B 3 \/fi\]/);
});

test("a drawn group written again names its own font, though the page's has the same name and size", async () => {
  const form = {
    100: {
      dict: "/Type /XObject /Subtype /Form /BBox [0 0 600 800] /Resources <</Font <</F1 101 0 R>>>>",
      data: "BT /F1 10 Tf 131.1 700 Td (AB) Tj 0 -100 Td (CD) Tj ET",
    },
    101: "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding <</BaseEncoding /WinAnsiEncoding /Differences [67 /X /Y]>> /ToUnicode 102 0 R>>",
    102: {
      dict: "",
      data: "1 begincodespacerange <00> <ff> endcodespacerange 4 beginbfchar <41> <0041> <42> <0042> <43> <0058> <44> <0059> endbfchar",
    },
  };
  const content = "BT /F1 10 Tf 100 500 Td (Stays) Tj ET /G Do";
  const r = copied(await redactFile(pages([{ content, resources: "/XObject <</G 100 0 R>>" }], form), [NAME]));
  assert.match((await texts(r.bytes))[0]!, /XY/);
});

test("an older font whose glyphs are named by their letters is left out, and its text still reads", async () => {
  // "Zyx Quincy-Vaughn came in" and "the rest stays here", in a Type 1 program LibreOffice carries.
  const r = copied(await redactFile(fixture("type1.pdf"), [area(0, 90, 75, 193, 83)]));
  assert.match((await texts(r.bytes))[0]!, /came in\s+the rest stays here/);
  assert.ok(r.leftOut.includes("fonts"));
  const file = Buffer.from(r.bytes).toString("latin1");
  assert.doesNotMatch(file, /FontFile/);
  assert.match(file, /\/Differences \[/);
  assert.doesNotMatch(file, /\/Q[ \]]/);
});

// ---- refusals ----

test("letters whose font does not say what they are, or how wide, refuse the copy", async () => {
  const own = (font: string) => ({
    100: font,
    101: "<</Type /FontDescriptor /FontName /X /Flags 4 /FontFile2 102 0 R>>",
    102: { dict: "", data: "x" },
  });
  const page = { content: "BT /F2 10 Tf 131.1 700 Td (Maria) Tj ET", resources: "" };
  const with2 = (font: string): Uint8Array =>
    pages([{ ...page, content: page.content.replace("F2", "F1") }], { ...own(font), 90: font });
  const unknown =
    "<</Type /Font /Subtype /TrueType /BaseFont /X /FirstChar 0 /LastChar 255 /Widths [" +
    "600 ".repeat(256) +
    "] /FontDescriptor 101 0 R>>";
  assert.equal(refused(await redactFile(with2(unknown), [NAME])), "removal_unproven/letters_unknown/0");
  const unplaced = "<</Type /Font /Subtype /Type1 /BaseFont /Unheard /Encoding /WinAnsiEncoding>>";
  assert.equal(refused(await redactFile(with2(unplaced), [NAME])), "removal_unproven/letters_unplaced/0");
  // Seen by no reader anywhere, they refuse the copy; seen on a page nobody marked, the page is told of.
  const other = (mode: number): Uint8Array =>
    pages([{ content: NAMED }, { content: `BT ${mode} Tr /F2 10 Tf 100 700 Td (Maria) Tj ET`, resources: "" }], {
      ...own(unknown),
      12: "<</Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents 13 0 R /Resources <</Font <</F2 100 0 R>>>>>>",
    });
  assert.equal(refused(await redactFile(other(3), [NAME])), "removal_unproven/letters_unknown/null");
  assert.deepEqual(copied(await redactFile(other(0), [NAME])).unread, [{ kind: "pdf-page", ref: "page 2", page: 1 }]);
  // One letter of a name that its font does not tell is enough.
  const partly = unknown.replace("/FontDescriptor", "/ToUnicode 103 0 R /FontDescriptor");
  const map = "1 begincodespacerange <00> <ff> endcodespacerange 1 beginbfrange <20> <79> <0020> endbfrange";
  const name = pages([{ content: "BT /F1 10 Tf 131.1 700 Td (Gonzalez) Tj ET" }], {
    ...own(partly),
    90: partly,
    103: { dict: "", data: map },
  });
  assert.equal(refused(await redactFile(name, [NAME])), "removal_unproven/letters_unknown/0");
});

test("a letter drawn by a content of its own is placed by the box it states, and refuses the copy where none does", async () => {
  // A glyph three ems tall on a line below the area, in a font that states no box.
  const tall = (start: string) =>
    pages([{ content: "BT /F1 10 Tf 140 670 Td (A) Tj ET" }], {
      90: "<</Type /Font /Subtype /Type3 /FontBBox [0 0 0 0] /FontMatrix [0.001 0 0 0.001 0 0] /FirstChar 65 /LastChar 65 /Widths [600] /Encoding <</Differences [65 /A]>> /CharProcs <</A 100 0 R>> /Resources <<>>>>",
      100: { dict: "", data: `${start} 0 0 500 3000 re f` },
    });
  assert.equal(refused(await redactFile(tall("600 0 d0"), [NAME])), "removal_unproven/letters_unplaced/0");
  const r = copied(await redactFile(tall("600 0 0 0 500 3000 d1"), [NAME]));
  assert.doesNotMatch(holds(r.bytes), /3000 re/);
  // And a width stated nowhere is not nothing.
  const wide = pages([{ content: "BT /F1 10 Tf 131.1 700 Td (~Maria) Tj ET" }], {
    90: "<</Type /Font /Subtype /Type1 /BaseFont /X /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 125 /Widths [600]>>",
  });
  assert.equal(refused(await redactFile(wide, [NAME])), "removal_unproven/letters_unplaced/0");
});

test("a page measured in a unit of its own is marked in points as it is shown", async () => {
  const file = pages([{ content: NAMED, extra: "/UserUnit 2" }]);
  const r = copied(await redactFile(file, [area(0, 265, 182, 404, 206)]));
  assert.match((await texts(r.bytes))[0]!, /^Name:\s+, clerk/);
});

test("a font that would tell the letters removed, and cannot be cut down, refuses the copy", async () => {
  const font =
    "<</Type /Font /Subtype /TrueType /BaseFont /ABCDEF+X /FirstChar 0 /LastChar 255 /Widths [" +
    "600 ".repeat(256) +
    "] /FontDescriptor 101 0 R /ToUnicode 103 0 R>>";
  const more = {
    90: font,
    101: "<</Type /FontDescriptor /FontName /X /Flags 4 /FontFile2 102 0 R>>",
    102: { dict: "", data: "no program" },
    103: {
      dict: "",
      data: "1 begincodespacerange <00> <ff> endcodespacerange 2 beginbfchar <01> <004D> <02> <E000> endbfchar",
    },
  };
  const content = "BT /F1 10 Tf 131.1 700 Td <01010101> Tj 0 -100 Td <02> Tj ET";
  assert.equal(refused(await redactFile(pages([{ content }], more), [NAME])), "removal_unproven/font_tells/null");
});

test("a place a PDF does not have, or has nothing in, is refused by its index", async () => {
  const file = pages([{ content: NAMED }]);
  const refusals: readonly (readonly [Place, string])[] = [
    [area(0, 300, 300, 400, 400), "place_empty"],
    [area(0, 700, 0, 800, 10), "place_absent"],
    [area(3, 0, 0, 10, 10), "place_absent"],
    [{ at: "page", page: 1 }, "place_absent"],
    [{ at: "page", page: -1 }, "place_malformed"],
    [area(0, 5, 5, 5, 9), "place_malformed"],
    [{ at: "extent", extent: { kind: "pdf-page", ref: "p", page: 0, run: 1 } }, "place_kind"],
    [{ at: "extent", extent: { kind: "doc-para", ref: "¶1", para: 0 } }, "place_kind"],
    [{ at: "metadata", field: "" }, "place_malformed"],
  ];
  for (const [place, detail] of refusals)
    assert.equal(refused(await redactFile(file, [NAME, place])), `place_unknown/${detail}/1`, JSON.stringify(place));
});

test("an encrypted PDF and one that cannot be read are refused as unreadable", async () => {
  const locked = pages(
    [{ content: NAMED }],
    { 100: "<</Filter /Standard /V 1 /R 2 /O (o) /U (u) /P 0>>" },
    "",
    "/Encrypt 100 0 R",
  );
  assert.equal(refused(await redactFile(locked, [NAME])), "file_unreadable/encrypted/null");
  assert.equal(refused(await redactFile(bytesOf("%PDF-1.7\nnothing"), [NAME])), "file_unreadable/damaged/null");
});

// ---- marked by sight ----

/** A scan's page: its picture 500 points wide and 700 high, white and a name marked on it. */
const SCANNED = "q 500 0 0 700 50 50 cm /I Do Q\n";
const SHEET = {
  100: picture("/ColorSpace /DeviceGray", new Uint8Array(W * W).fill(255)),
  101: "<</Type /ExtGState /ca 0>>",
  102: "<</Type /OCG /Name (Read)>>",
  103: "<</Type /ExtGState /BM /Multiply>>",
};
const ON_SCAN = "/XObject <</I 100 0 R>> /ExtGState <</None 101 0 R /Dark 103 0 R>> /Properties <</L 102 0 R>>";
const LAYERS = "/OCProperties <</OCGs [102 0 R] /D <</OFF [102 0 R]>>>>";
const SEEN = area(0, 100, 200, 300, 220);
const SHOWN = line(60, 60, "Filed 12 May");
const JANE = line(300, 300, "Jane Doe, Black");
const scanned = (content: string, extra = "") => pages([{ content, resources: ON_SCAN, extra }], SHEET, LAYERS);

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("where a place marked by sight lies on a picture, words that show nothing leave the page wherever they stand", async () => {
  const unseen = {
    "a scan's layer, set off from it": `${SCANNED}BT 3 Tr /F1 10 Tf 300 300 Td (Jane Doe, Black) Tj ET 0 Tr\n`,
    "beneath the picture": JANE + SCANNED,
    "beneath a box": `${SCANNED}${JANE}0 g 290 290 200 30 re f\n`,
    "beneath a thick line": `${SCANNED}${JANE}20 w 290 303 m 500 303 l S\n`,
    "white, on a white box": `${SCANNED}1 g 200 200 300 300 re f\n${JANE}0 g\n`,
    "without ink": `${SCANNED}q /None gs\n${JANE}Q\n`,
    "clipped away": `${SCANNED}q 60 60 10 10 re W n\n${JANE}Q\n`,
    "off the page": SCANNED + line(300, 900, "Jane Doe, Black"),
    "a speck": `${SCANNED}BT /F1 0.5 Tf 300 300 Td (Jane Doe, Black) Tj ET\n`,
    "on a layer switched off": `${SCANNED}/OC /L BDC\n${JANE}EMC\n`,
  };
  for (const [how, content] of Object.entries(unseen)) {
    const file = scanned(content + SHOWN);
    const r = copied(await redactFile(file, [SEEN], { bySight: [0] }));
    assert.doesNotMatch(holds(r.bytes), /Jane|Black/, how);
    assert.deepEqual([await texts(r.bytes), r.leftOut], [["Filed 12 May"], ["hidden_words"]], how);
    // A place found by its words needs none of it.
    assert.match(holds(copied(await redactFile(file, [SEEN])).bytes), /Jane/, how);
  }
  const noted = scanned(
    SCANNED + SHOWN,
    "/Annots [<</Type /Annot /Subtype /Text /F 2 /Rect [300 300 340 320] /Contents (Jane)>>]",
  );
  assert.doesNotMatch(holds(copied(await redactFile(noted, [SEEN], { bySight: [0] })).bytes), /Jane/);
});

test("words that show on such a page stay, and those of which it can't be told refuse the copy", async () => {
  const shown = [
    line(60, 60, "Filed 12 May"),
    "0 g 60 100 300 20 re f 1 g", // a heading's ground
    line(70, 105, "White heading"),
    `0 g ${line(60, 140, "Struck out")} 60 143 60 0.8 re f`,
    `${line(60, 180, "Marked in yellow")} q /Dark gs 1 1 0 rg 55 175 200 20 re f Q`,
    "q 50 200 400 40 re W n",
    line(60, 210, "Clipped to its cell"),
    "Q",
  ].join("\n");
  const file = scanned(`${JANE}${SCANNED}${shown}`);
  const r = copied(await redactFile(file, [SEEN], { bySight: [0] }));
  const [now] = await texts(r.bytes);
  for (const one of ["Filed 12 May", "White heading", "Struck out", "Marked in yellow", "Clipped to its cell"])
    assert.ok(now!.includes(one), one);
  assert.doesNotMatch(now!, /Jane/);

  const pale = scanned(`${SCANNED}1 g ${JANE}`);
  assert.equal(refused(await redactFile(pale, [SEEN], { bySight: [0] })), "removal_unproven/letters_unseen/0");
  // Marked on words that show, on a page without a picture, nothing else goes.
  const plain = pages([{ content: `${NAMED}BT 3 Tr /F1 10 Tf 300 300 Td (Unseen) Tj ET` }]);
  assert.match(holds(copied(await redactFile(plain, [NAME], { bySight: [0] })).bytes), /Unseen/);
});

/** A copy of a page without the words `gone`, found as a program finds them. */
async function without(
  gone: string,
  content: string,
  resources = "",
  more: Parameters<typeof pages>[1] = {},
  extra = "",
  also = "",
) {
  const file = pages([{ content, resources, extra }], more);
  const all = await findPlaces(file, (words) => {
    return [gone, also].flatMap((one) => {
      const from = one === "" ? -1 : words.indexOf(one);
      return from < 0 ? [] : [{ from, to: from + one.length }];
    });
  });
  assert.ok(all.ok);
  return copied(
    await redactFile(
      file,
      all.found.flatMap(({ places }) => places),
    ),
  );
}
const blackOn = (copy: Uint8Array): readonly string[] =>
  [...holds(copy).matchAll(/q 0 g ([\d.]+) [\d.]+ ([\d.]+) [\d.]+ re f Q/g)].map(([, x, width]) => `${x} ${width}`);

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("the black over words found is the same whichever they were, and ends at the side of a table; words beside them are set anew", async () => {
  const [short, long] = ["4 Elm St", "12345 Martin Luther King Junior Way"];
  const over = async (words: string, beside = "") => (await without(words, line(100, 700, words) + beside)).bytes;
  assert.deepEqual(blackOn(await over(short)), ["0 600"]);
  assert.deepEqual(await over(short), await over(long));
  // Words before and behind it stay, on a line that is closed up.
  const beside = `${line(60, 700, "At")}${line(420, 700, "Oakland")}`;
  const ended = await over(short, beside);
  assert.deepEqual(ended, await over(long, beside));
  assert.match(holds(ended), /Oakland/);
  const [from, width] = blackOn(ended)[0]!.split(" ").map(Number);
  assert.ok(from! > 72 && from! < 74 && Math.abs(width! - 20) < 0.1);
  assert.equal(blackOn(await over(short, "400 650 1 90 re f\n"))[0], "0 400");
  // The line beneath them, and the ground behind them, end where they do.
  const lined = (words: string, across: number) =>
    over(words, `100 698 ${across} 0.5 re f 1 1 0 rg 98 694 ${across + 4} 18 re f\n`);
  assert.deepEqual(await lined(short, 38), await lined(long, 165));
  // An area that somebody drew is as they drew it.
  const drawn = pages([{ content: line(100, 700, short) }]);
  assert.deepEqual(blackOn(copied(await redactFile(drawn, [area(0, 90, 85, 200, 105)])).bytes), ["90 110"]);
});

test("a picture that words stand on loses its points as far as the black goes, and the copy says so", async () => {
  const scan = (words: string) =>
    without(words, `q 600 0 0 800 0 0 cm /Im Do Q\n${line(100, 700, words)}`, "/XObject <</Im 100 0 R>>", {
      100: {
        dict: "/Type /XObject /Subtype /Image /Width 60 /Height 80 /BitsPerComponent 8 /ColorSpace /DeviceGray",
        data: new Uint8Array(4800).fill(200),
      },
    });
  const one = await scan("4 Elm St");
  assert.deepEqual(one.leftOut, ["drawings"]);
  assert.deepEqual(one.bytes, (await scan("12345 Martin Luther King Junior Way")).bytes);
});

test("words before a column are told of, and those with other words on their line aren't, since that is closed up", async () => {
  const [above, below] = [line(100, 712, "The council met in May to hear"), line(100, 688, "the matter in June.")];
  const told = async (...content: readonly string[]) => (await without("4 Elm St", content.join(""))).followed;
  assert.deepEqual(await told(above, line(100, 700, "from 4 Elm St, Oakland"), below), []);
  assert.deepEqual(await told(above, line(100, 700, "Seen at 4 Elm St"), below), []);
  // A column may be as wide as the cell; what stands apart in no column by any other row is a word of the line,
  // but nothing shows that it was one.
  const row = (y: number, words: string) => line(100, y, words) + line(155, y, "Black");
  assert.deepEqual(await told(row(712, "9 Oak"), row(700, "4 Elm St"), row(688, "8 Bay Rd")), [0]);
  assert.deepEqual(await told(line(100, 700, "4 Elm St"), line(147, 700, "Black")), [0]);
  // A line above set so close that it reaches a hair into theirs doesn't end the black. It is told of all the
  // same: a word by itself behind their end may be of a column that is blank beside them.
  const one = await without("4 Elm St", line(145, 708.5, "denied") + line(100, 700, "4 Elm St"));
  assert.deepEqual([blackOn(one.bytes), one.followed], [["0 600"], [0]]);
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("one figure is covered along its line, and what ends where the words do goes wherever it begins and stops no black", async () => {
  const [short, long] = ["4 Elm St", "12345 Martin Luther King Junior Way"];
  assert.deepEqual(blackOn((await without("4", line(100, 700, "4"))).bytes), ["0 600"]);
  // A line and a ground beneath the words before too, a box of four lines about the words, and a clip.
  const about = (words: string, across: number) =>
    without(
      words,
      `50 698 ${across + 51} 0.5 re f 1 1 0 rg 20 694 ${across + 82} 18 re f 0 g
${across + 102} 694 0.5 18 re f 98 694 ${across + 4} 0.5 re f 98 711 ${across + 4} 0.5 re f
q 50 694 ${across + 52} 18 re W n ${line(60, 700, "At")}${line(100, 700, words)}Q
`,
    );
  const one = await about(short, 38);
  assert.deepEqual(one.bytes, (await about(long, 165)).bytes);
  // A line drawn beneath words tells, in a browser's file, whether a letter of theirs reached below.
  assert.deepEqual(one.followed, [0]);
  assert.match(holds(one.bytes), /At/);
});

test("words whose width the page still tells otherwise are told of: on a slanted line, before a drawing or a comment; words behind them, a number that goes too or not, tell nothing", async () => {
  const told = async (content: string) => (await without("4 Elm St", content)).followed;
  const set = (matrix: string, words: string) => `BT /F1 10 Tf ${matrix} Tm (${words}) Tj ET\n`;
  assert.deepEqual(await told(set("0.9994 0.0349 -0.0349 0.9994 100 700", "4 Elm St")), [0]);
  assert.deepEqual(await told(`${line(100, 700, "4 Elm St")}142 700 6 6 re f\n`), [0]);
  // A line to write on, drawn from the words' end to the margin.
  assert.deepEqual(await told(`${line(100, 700, "4 Elm St")}140 698 300 0.5 re f\n`), [0]);
  // A comment set where the words end.
  const noted = "/Annots [<</Type /Annot /Subtype /Text /Rect [142 698 160 716] /Contents (Seen)>>]";
  assert.deepEqual((await without("4 Elm St", line(100, 700, "4 Elm St"), "", {}, noted)).followed, [0]);
  const above = line(100, 712, "The council met in May to hear the matter");
  // A number that goes too is one gap with them.
  const both = async (words: string) =>
    (await without("4 Elm St", above + line(100, 700, words), "", {}, "", "510 555 0134")).followed;
  assert.deepEqual(await both("4 Elm St 510 555 0134 by day"), []);
  assert.deepEqual(await both("4 Elm St 510 555 0134"), []);
  // Upside down, the words before stand to the right and those after to the left.
  const over = set("-1 0 0 -1 500 688", "The council met in May to hear the matter");
  assert.deepEqual(await told(over + set("-1 0 0 -1 500 700", "4 Elm St, Oakland")), []);
  assert.deepEqual(await told(over + set("-1 0 0 -1 500 700", "Seen at 4 Elm St")), []);
});

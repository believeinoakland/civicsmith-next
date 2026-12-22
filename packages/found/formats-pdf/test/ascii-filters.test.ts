// Streams under the ASCII filters before Flate are read as the chain states them: a page so written is a text page.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import { openPdf, pdfTitle, readPdf } from "./support/contract.ts";

import { bytesOf, doc, indexed, notesOf } from "./support/pdf.ts";

const CONTENT = "BT /F1 10 Tf 40 700 Td (The council adopted the budget.) Tj 0 -14 Td (Item two was continued.) Tj ET";
const WORDS = ["The council adopted the budget.", "Item two was continued."];

/** ASCII85 as reportlab writes it: `<~`-less, groups of five, `z` for four zero bytes, a final short group, `~>`. */
function a85(bytes: any, { wrap = 0, marks = false }: any = {}) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 4) {
    const n = Math.min(4, bytes.length - i);
    let v = 0;
    for (let k = 0; k < 4; k++) v = v * 256 + (k < n ? bytes[i + k] : 0);
    if (n === 4 && v === 0) {
      out += "z";
      continue;
    }
    const g = [];
    for (let k = 0; k < 5; k++) {
      g.unshift(String.fromCharCode(33 + (v % 85)));
      v = Math.floor(v / 85);
    }
    out += g.slice(0, n + 1).join("");
  }
  out += "~>";
  if (marks) out = "<~" + out;
  return wrap ? out.replace(new RegExp(`(.{${wrap}})`, "g"), "$1\n") : out;
}
const ahx = (bytes: any) =>
  Buffer.from(bytes)
    .toString("hex")
    .toUpperCase()
    .replace(/(.{32})/g, "$1\n") + ">";
const pageOf = (stream: any) => doc([{ content: stream }]);
const read = async (stream: any) => await readPdf(pageOf(stream));
const flat = () => new Uint8Array(deflateSync(Buffer.from(CONTENT, "latin1")));
const texts = (r: any) => r.text.pages[0].text;

test("a content stream under [/ASCII85Decode /FlateDecode] is read, and its words are the page's text", async () => {
  const r = await read({ dict: "/Filter [/ASCII85Decode /FlateDecode]", data: a85(flat(), { wrap: 64 }) });
  assert.equal(r.ok, true);
  for (const w of WORDS) assert.ok(texts(r).includes(w), `${JSON.stringify(texts(r))} lacks ${w}`);
  assert.ok(!notesOf(r).includes("content-stream-undecodable"));
  assert.deepEqual(
    r.text.pages[0].undetermined.map((m: any) => m.reason).filter((x: any) => x === "content-stream-undecodable"),
    [],
  );
});

test("the other ways a producer chains the ASCII filters are read the same way", async () => {
  const z = flat();
  const plain = new Uint8Array(Buffer.from(CONTENT, "latin1"));
  const cases = {
    "ASCIIHexDecode then Flate": { dict: "/Filter [/ASCIIHexDecode /FlateDecode]", data: ahx(z) },
    "the short names, A85 and Fl": { dict: "/Filter [/A85 /Fl]", data: a85(z) },
    "AHx and Fl": { dict: "/Filter [/AHx /Fl]", data: ahx(z).toLowerCase() },
    "ASCII85Decode alone": { dict: "/Filter /ASCII85Decode", data: a85(plain, { wrap: 40 }) },
    "ASCIIHexDecode alone, an odd last digit": {
      dict: "/Filter [/ASCIIHexDecode]",
      data: ahx(plain).replace(/>$/, "") + ">",
    },
    "ASCII85Decode with its <~ mark": { dict: "/Filter [/ASCII85Decode]", data: a85(plain, { marks: true }) },
    "ASCII85 then ASCIIHex then Flate": {
      dict: "/Filter [/ASCII85Decode /ASCIIHexDecode /FlateDecode]",
      data: a85(bytesOf(ahx(z))),
    },
  };
  for (const [name, stream] of Object.entries(cases)) {
    const r = await read(stream);
    for (const w of WORDS) assert.ok(texts(r).includes(w), `${name}: ${JSON.stringify(texts(r))}`);
    assert.ok(!notesOf(r).includes("content-stream-undecodable"), name);
  }
});

test("streamDecoded undoes ASCII85Decode byte for byte, `z` groups and a final group of 2, 3 and 4 characters included", async () => {
  for (const len of [0, 1, 2, 3, 4, 5, 7, 8, 11, 64, 257]) {
    const bytes = new Uint8Array(len).map((_, i) => (i % 9 === 0 ? 0 : (i * 37 + 11) & 0xff)); // zero runs make `z`
    const d = await openPdf(doc([{ content: { dict: "/Filter /ASCII85Decode", data: a85(bytes) } }]));
    const st = d.resolve({ t: "ref", n: 101 });
    assert.deepEqual(Array.from(await d.streamDecoded(st)), Array.from(bytes), `length ${len}`);
  }
  const zeros = new Uint8Array(12);
  assert.ok(a85(zeros).startsWith("zzz"));
  const d = await openPdf(doc([{ content: { dict: "/Filter /ASCII85Decode", data: a85(zeros) } }]));
  assert.deepEqual(Array.from(await d.streamDecoded(d.resolve({ t: "ref", n: 101 }))), Array.from(zeros));
});

test("any other filter, or a malformed ASCII stream, is stated undecodable and never guessed", async () => {
  const z = flat();
  const bad = {
    LZWDecode: { dict: "/Filter /LZWDecode", data: CONTENT },
    "ASCII85Decode then LZWDecode": { dict: "/Filter [/ASCII85Decode /LZWDecode]", data: a85(z) },
    RunLengthDecode: { dict: "/Filter /RunLengthDecode", data: CONTENT },
    "an unknown filter name": { dict: "/Filter [/ASCII85Decode /Mystery]", data: a85(z) },
    "Flate then ASCII85Decode": { dict: "/Filter [/FlateDecode /ASCII85Decode]", data: a85(z) },
    "a character ASCII85 does not have": {
      dict: "/Filter [/ASCII85Decode /FlateDecode]",
      data: a85(z).replace(/^./, "v"),
    },
    "a lone final ASCII85 character": { dict: "/Filter /ASCII85Decode", data: '87cURD]i,"Ebo8~>'.replace("Ebo8", "E") },
    "a character ASCIIHex does not have": {
      dict: "/Filter [/ASCIIHexDecode /FlateDecode]",
      data: ahx(z).replace(/^./, "G"),
    },
  };
  for (const [name, stream] of Object.entries(bad)) {
    const r = await read(stream);
    assert.equal(r.text.pages[0].text, "", name);
    assert.deepEqual(
      r.text.pages[0].undetermined.map((m: any) => m.reason),
      ["content-stream-undecodable", "images-undetermined"],
      name,
    );
    assert.ok(notesOf(r).includes("content-stream-undecodable"), name);
  }
});

test("a /ToUnicode map under ASCII85Decode and Flate is read, its characters decoded", async () => {
  const toUni =
    "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange end";
  const r = await readPdf(
    doc([{ content: CONTENT }], {
      objs: {
        11: {
          dict: "/Filter [/ASCII85Decode /FlateDecode]",
          data: a85(new Uint8Array(deflateSync(Buffer.from(toUni, "latin1")))),
        },
      },
    }),
  );
  for (const w of WORDS) assert.ok(texts(r).includes(w), JSON.stringify(texts(r)));
  assert.deepEqual(r.text.undetermined, []);
});

test("pdfTitle reads an XMP title written under ASCII85Decode and Flate", () => {
  const xmp = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">Housing Notice</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta>`;
  const file = indexed(
    {
      1: "<< /Type /Catalog /Pages 2 0 R /Metadata 4 0 R >>",
      2: "<< /Type /Pages /Kids [] /Count 0 >>",
      4: {
        dict: "/Type /Metadata /Subtype /XML /Filter [/ASCII85Decode /FlateDecode]",
        data: a85(new Uint8Array(deflateSync(Buffer.from(xmp, "latin1")))),
      },
    },
    { trailer: "/Root 1 0 R" },
  );
  assert.equal(pdfTitle(file), "Housing Notice");
});

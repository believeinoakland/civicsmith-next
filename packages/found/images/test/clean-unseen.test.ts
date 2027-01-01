// What a member's document says that no page shows, by which whoever gave it may be named: none of it is in the cleaned
// copy, and what the pages show still is.

import assert from "node:assert/strict";
import { test } from "node:test";
import { inflateSync } from "node:zlib";
import * as I from "../contract.ts";
import { docx, enc, FLAVOURS, latin, makePdf, makeZip, openPdf, partsOf } from "./clean-support.ts";

async function copy(bytes: Uint8Array): Promise<Uint8Array> {
  const r = await I.cleanDocument(bytes, { openPdf, flavours: FLAVOURS });
  assert.ok(r.ok && !r.clean, JSON.stringify(r).slice(0, 300));
  return r.bytes;
}
/** A copy's bytes with its strings in hexadecimals read, and every stream that is packed unpacked. */
function saidIn(bytes: Uint8Array): string {
  const s = latin(bytes);
  let all = s.replace(/<([0-9A-F]+)>/g, (_, hex: string) => `(${Buffer.from(hex, "hex").toString("latin1")})`);
  for (const m of s.matchAll(/\/Filter \/FlateDecode \/Length (\d+)>>\nstream\n/g)) {
    const from = m.index + m[0].length;
    all += inflateSync(bytes.subarray(from, from + Number(m[1]))).toString("latin1");
  }
  return all;
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a PDF's copy says nothing that no page shows, and keeps what its pages show and where its links lead", async () => {
  const file = makePdf([
    "<< /Type /Catalog /Pages 2 0 R /Outlines 6 0 R /Names << /Dests << /Names [(Vera Colt) [3 0 R /Fit]] >> >> " +
      "/PageLabels << /Nums [0 << /S /D /P (Colt ) >>] >> /OpenAction << /S /JavaScript /JS (Colt) >> " +
      "/StructTreeRoot 8 0 R /AcroForm << /Fields [10 0 R] >> /OCProperties << /OCGs [11 0 R] /D << /Name (Colt) /Order [(Colt) 11 0 R] /ON [11 0 R] >> >> >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /E 5 0 R /T 5 0 R >> >> /Contents 4 0 R /Annots [7 0 R 10 0 R 12 0 R] >>",
    {
      dict: "<< >>",
      data: enc(
        "% Colt\n/Span << /MCID 0 /ActualText (Vera \\(Colt) /Alt <436F6C74> >> BDC BT /E 9 Tf (100% Shown) Tj ET EMC",
      ),
    },
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Outlines /First 13 0 R /Last 13 0 R /Count 1 >>",
    "<< /Type /Annot /Subtype /Link /Rect [0 0 9 9] /Contents (Colt) /Dest (Vera Colt) >>",
    "<< /Type /StructTreeRoot /K 9 0 R >>",
    "<< /Type /StructElem /S /Figure /P 8 0 R /Pg 3 0 R /Alt (Colt) /T (Colt) /K 0 >>",
    "<< /Type /Annot /Subtype /Widget /FT /Tx /T (Colt) /TU (Colt) /V (Answer) /Rect [0 0 9 9] >>",
    "<< /Type /OCG /Name (Colt) >>",
    "<< /Type /Annot /Subtype /Text /Rect [0 0 9 9] /Contents (Noted) /Subj (Colt) /NM (Colt) >>",
    "<< /Title (Colt) /Parent 6 0 R >>",
  ]);
  const bytes = await copy(file);
  const said = saidIn(bytes);
  assert.doesNotMatch(said, /Colt|Outlines|OpenAction/);
  for (const kept of [
    /\(100% Shown\) Tj/,
    /\/Dest \[\d+ 0 R \/Fit\]/,
    /\/V \(Answer\)/,
    /\/Contents \(Noted\)/,
    /\/S \/D/,
    /\/E \d+ 0 R/,
  ])
    assert.match(said, kept);
  assert.match(said, /\/T \(Field-10-1\)/);
  // The copy holds nothing more to take out.
  assert.deepEqual(await I.cleanDocument(bytes, { openPdf, flavours: FLAVOURS }), {
    ok: true,
    clean: true,
    format: "pdf",
  });
});

test("a package whose properties stand elsewhere loses them too, and a web page its title and what it says it is about", async () => {
  const file = makeZip(
    partsOf(docx({ meta: false })).map(({ name, data }) => ({
      name: name === "docProps/core.xml" ? "about/core.xml" : name,
      data:
        name === "docProps/core.xml"
          ? '<cp:coreProperties xmlns:cp="a" xmlns:dc="b"><dc:subject>Vera Colt</dc:subject></cp:coreProperties>'
          : name === "_rels/.rels"
            ? latin(data).replace("docProps/core.xml", "about/core.xml")
            : data,
    })),
  );
  const out = partsOf(await copy(file)).find(({ name }) => name === "about/core.xml");
  assert.ok(out && !latin(out.data).includes("Colt"));
  const page = '<html><head><title>Vera Colt</title><meta name="keywords" content="Colt"></head><p>Shown</p></html>';
  assert.equal(latin(await copy(enc(page))), "<html><head><title></title></head><p>Shown</p></html>");
});

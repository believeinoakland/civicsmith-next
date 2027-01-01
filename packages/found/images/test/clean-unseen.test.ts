// What a member's document says that no page shows, by which whoever gave it may be named: none of it is in the cleaned
// copy, and what the pages show still is.

import assert from "node:assert/strict";
import { test } from "node:test";
import { inflateSync } from "node:zlib";
import * as I from "../contract.ts";
import { docx, enc, FLAVOURS, latin, makePdf, makeZip, odf, openPdf, partsOf } from "./clean-support.ts";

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

test("a PDF's copy has no page that was taken out, nothing of a field that no page shows, and no address on a computer", async () => {
  const file = makePdf([
    "<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [5 0 R 6 0 R 7 0 R] >> /StructTreeRoot 9 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R /Annots [5 0 R 6 0 R 8 0 R 12 0 R] /PTEX.FileName (Colt.pdf) >>",
    { dict: "<< >>", data: enc("/Artifact << /Lang (en) /Title (Colt) >> BDC q Q EMC") },
    "<< /Type /Annot /Subtype /Widget /FT /Tx /T (a) /V (Answer) /Rect [0 0 9 9] >>",
    "<< /Type /Annot /Subtype /Widget /FT /Tx /T (b) /V (Colt) /F 2 /Rect [0 0 9 9] >>",
    "<< /FT /Tx /T (c) /V (Colt) >>",
    "<< /Type /Annot /Subtype /Link /Rect [0 0 9 9] /A << /S /URI /URI (file:///C:/Users/Colt/a.pdf) >> >>",
    "<< /Type /StructTreeRoot /K << /Type /StructElem /S /P /P 9 0 R /Pg 10 0 R /K 0 >> >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 11 0 R >>",
    { dict: "<< >>", data: enc("BT (Colt) Tj ET") },
    "<< /Type /Annot /Subtype /Link /Rect [0 0 9 9] /A << /S /URI /URI (https://example.org/) >> >>",
  ]);
  const bytes = await copy(file);
  const said = saidIn(bytes);
  assert.doesNotMatch(said, /Colt|PTEX/);
  for (const kept of [/\/V \(Answer\)/, /\/URI \(https:\/\/example\.org\/\)/, /\/Lang \(en\)/])
    assert.match(said, kept);
  const again = await I.cleanDocument(bytes, { openPdf, flavours: FLAVOURS });
  assert.deepEqual(again, { ok: true, clean: true, format: "pdf" });
});

test("an office file's copy has no picture of its first page, no signature, no address on a computer and no number of a sitting", async () => {
  const rels = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const settings =
    '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:zoom/><w:rsids><w:rsid w:val="0C01700A"/></w:rsids></w:settings>';
  const footer =
    '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p w:rsidR="0C01700A"><w:r><w:instrText>LINK "C:\\\\Colt\\\\a.doc"</w:instrText></w:r><w:r><w:instrText>PAGE</w:instrText></w:r></w:p></w:ftr>';
  const links =
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    `<Relationship Id="rId1" Type="${rels}/hyperlink" Target="file:///C:/Users/Colt/a.doc" TargetMode="External"/>` +
    `<Relationship Id="rId2" Type="${rels}/hyperlink" Target="https://example.org/" TargetMode="External"/></Relationships>`;
  const bytes = await copy(
    docx({
      extra: [
        { name: "docProps/thumbnail.jpeg", data: "Colt" },
        { name: "_xmlsignatures/sig1.xml", data: "<Signature>Colt</Signature>" },
        { name: "word/settings.xml", data: settings },
        { name: "word/footer1.xml", data: footer },
        { name: "word/_rels/footer1.xml.rels", data: links },
      ],
    }),
  );
  const parts = new Map(partsOf(bytes).map(({ name, data }) => [name, latin(data)]));
  assert.ok(!parts.has("docProps/thumbnail.jpeg") && !parts.has("_xmlsignatures/sig1.xml"));
  for (const said of parts.values()) assert.doesNotMatch(said, /Colt|0C01700A/);
  assert.match(parts.get("word/footer1.xml")!, /<w:instrText>ADDIN<\/w:instrText>.*PAGE/);
  assert.match(parts.get("word/_rels/footer1.xml.rels")!, /Target="x" TargetMode="External".*https:\/\/example\.org\//);
});

test("a web page's copy holds nothing of its scripts and hidden fields, and no address on a computer", async () => {
  const page = (own: string, said: string, where: string) =>
    `<html><script>${said}</script><form>${own}<input name="q"></form><a href="${where}">Shown</a><a href="/b">b</a></html>`;
  const given = page('<input type="hidden" name="user" value="Colt">', 'user = "Colt"', "file:///C:/Users/Colt/a.html");
  assert.equal(latin(await copy(enc(given))), page("", "", ""));
});

test("a field that draws a property goes on showing it, and a linked file is named by a number wherever it is named", async () => {
  const header =
    '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:r><w:instrText> TITLE </w:instrText></w:r><w:r><w:t>Bylaw 12</w:t></w:r><w:fldSimple w:instr=" DOCPROPERTY Colt "><w:r><w:t>Draft</w:t></w:r></w:fldSimple></w:hdr>';
  const word = partsOf(await copy(docx({ extra: [{ name: "word/header1.xml", data: header }] })));
  const head = latin(word.find(({ name }) => name === "word/header1.xml")!.data);
  assert.match(head, /<w:instrText>ADDIN<\/w:instrText>.*Bylaw 12.*w:instr="ADDIN"><w:r><w:t>Draft/);

  const mark = (kind: string, held = "") => `<w:r><w:fldChar w:fldCharType="${kind}">${held}</w:fldChar></w:r>`;
  const told = (text: string, el = "instrText") => `<w:r><w:${el}>${text}</w:${el}></w:r>`;
  const field = (held: string, ...parts: string[]) =>
    `${mark("begin", held)}${parts.join("")}${mark("separate")}<w:r><w:t>Shown</w:t></w:r>${mark("end")}`;
  const footer = (data: string, link: string, page: string, gone: string) =>
    `<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${field(data, link)}${field("", page)}${gone}</w:ftr>`;
  const given = footer(
    "<w:fldData>Q29sdA==</w:fldData>",
    told('LINK "C:\\\\Us') + told('ers\\\\Colt"'),
    told("PA") + told("GE"),
    told('LINK "C:\\\\Colt"', "delInstrText"),
  );
  const parted = partsOf(await copy(docx({ extra: [{ name: "word/footer1.xml", data: given }] })));
  assert.equal(
    latin(parted.find(({ name }) => name === "word/footer1.xml")!.data),
    footer("", told("ADDIN") + told(""), told("PA") + told("GE"), told("ADDIN", "delInstrText")),
  );

  const quoted = (name: string) => `&apos;file:///home/O&apos;&apos;Colt/${name}.ods&apos;#$Data`;
  const styles =
    '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0">' +
    `<text:p>About <text:title>Bylaw 12</text:title>.</text:p><table:table-cell table:formula="of:=[${quoted("a")}.A1]+[${quoted("b")}.A1]"/><table:table table:name="${quoted("b")}"/></office:document-styles>`;
  const file = makeZip(
    partsOf(odf("ods")).map(({ name, data }) => ({
      name,
      data: name === "styles.xml" ? styles : data,
      // The kind of the file has to lie there unpacked.
      method: name === "mimetype" ? 0 : 8,
    })),
  );
  const sheet = latin(partsOf(await copy(file)).find(({ name }) => name === "styles.xml")!.data);
  assert.match(sheet, /<text:p>About Bylaw 12\.<\/text:p>/);
  assert.ok(sheet.includes('"of:=[&apos;file:///1&apos;#$Data.A1]+[&apos;file:///2&apos;#$Data.A1]"'));
  assert.ok(sheet.includes('table:name="&apos;file:///2&apos;#$Data"') && !sheet.includes("Colt"));
});

test("a PDF that another program draws from a form of its own is refused, since the copy would show none of it", async () => {
  const file = makePdf([
    "<< /Type /Catalog /Pages 2 0 R /NeedsRendering true /AcroForm << /Fields [] /XFA 4 0 R >> >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>",
    { dict: "<< >>", data: enc("<xdp/>") },
  ]);
  const r = await I.cleanDocument(file, { openPdf, flavours: FLAVOURS });
  assert.ok(!r.ok && r.code === "document-unreadable");
});

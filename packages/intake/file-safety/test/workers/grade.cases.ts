// How risky a file is to open, and when its original opens: the reasons each kind of file is given, an archive judged
// by its files, and a scan made first where the last clean one is old.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askDeeperCheck, type OriginalOpens, openOriginal, type ThreatGrade, verdictNotes } from "../../contract.ts";
import { zip } from "./archives.ts";
import { docx, pdf, png } from "./made.ts";
import {
  bytesOf,
  CLEAN,
  collected,
  DAY,
  everyRow,
  foundAs,
  HOUR,
  MINUTE,
  PAGE,
  refusedWith,
  SECOND,
  TIPS,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";

const BOTH = ["own_device", "macros_off"] as const;
const at = (name: string) => `https://records.example.gov/files/${name}`;
const reasonsOf = (grade: ThreatGrade): readonly string[] => (grade.threat === "low" ? [] : grade.reasons);

/** A rich text file whose fields only number a page and lead to an address. */
const FIELDS_ONLY =
  '{\\rtf1\\ansi{\\fonttbl{\\f0 Arial;}}{\\field{\\*\\fldinst PAGE}{\\fldrslt 1}}{\\field{\\*\\fldinst {HYPERLINK "https://city.example/link"}}{\\fldrslt here}}\\u8217\\\'92 {\\pict 0a1b}}\r\n\0';

/** A mail message whose first part is words, and the lines after it. */
const mail = (lines: readonly string[]): string =>
  [
    "From: a@example.org",
    "To: b@example.org",
    "Subject: hi",
    "Message-ID: <1@example.org>",
    "MIME-Version: 1.0",
    "Content-Type: multipart/mixed; boundary=B",
    "",
    "--B",
    "Content-Type: text/plain",
    "",
    "Hello",
    ...lines,
  ].join("\r\n");

/** A file fetched and scanned, and its grade. */
async function graded(w: World, name: string, body: string | Uint8Array, type = "application/octet-stream") {
  const document = await w.fetched("ann", at(name), body, type);
  await w.settle();
  const { threat } = await w.shown("ann", document);
  return { document, threat, reasons: reasonsOf(threat), active: threat.threat === "low" ? [] : threat.active };
}
/** Pieces of a file, one after another. */
const bytes = (...pieces: readonly (string | Uint8Array)[]): Uint8Array =>
  Buffer.concat(pieces.map((one) => Buffer.from(one as Uint8Array)));
/** A ZIP with a program between its last entry and its directory, which its end record places rightly. */
function hollow(whole: Uint8Array): Uint8Array {
  const end = whole.length - 22;
  const place = new DataView(whole.buffer, whole.byteOffset).getUint32(end + 16, true);
  const made = bytes(whole.subarray(0, place), "MZ a program", whole.subarray(place));
  new DataView(made.buffer, made.byteOffset).setUint32(made.length - 6, place + 12, true);
  return made;
}
const open = async (w: World, document: Id<string>, confirmed: readonly (typeof BOTH)[number][] = []) =>
  openOriginal(w.safety, await w.as("ann"), { document, file: null }, confirmed);

export const Cases = casesObject({
  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "a file the team fetched is low where nothing in it could act, whatever its kind": async (state, env) => {
    const w = await world(state, env);
    for (const [name, body, type] of [
      ["a.txt", "the minutes", "text/plain"],
      ["b.pdf", pdf(), "application/pdf"],
      [
        "c.docx",
        docx([{ type: "hyperlink", target: "https://city.example/agenda", external: true }]),
        "application/zip",
      ],
      ["d.png", await png(4, 3), "image/png"],
      ["d.gif", "GIF89a\x01\0\x01\0\0\0\0;", "image/gif"],
      ["d.webp", "RIFF\x04\0\0\0WEBPVP8 ", "image/webp"],
      ["d.tiff", new Uint8Array([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0, 0, 0]), "image/tiff"],
      ["e.csv", "a,b\n1,2\n", "text/csv"],
      // Letters of two bytes each, and what an old program fills a file up with.
      [
        "wide.txt",
        bytes(new Uint8Array([0xff, 0xfe]), Buffer.from("the minutes ".repeat(6_000), "utf16le")),
        "text/plain",
      ],
      ["filled.txt", bytes("the minutes ".repeat(6_000), new Uint8Array(300)), "text/plain"],
      // A cell that a program filled up with NULs, far into a table; and what a site or a transfer adds to a file.
      ["cells.csv", bytes("a,b\n".repeat(20_000), "a,\0\0\n1,2\n"), "text/csv"],
      ["added.docx", bytes(docx(), "\r\n"), "application/zip"],
      ["added.pdf", bytes(new Uint8Array([0xef, 0xbb, 0xbf]), pdf()), "application/pdf"],
      ["f.html", "<!doctype html><html><body><p>The minutes</p></body></html>", "text/html"],
      [
        "g.html",
        '<!doctype html><html><body onload="x()"><script src="https://cdn.example/a.js"></script></body></html>',
        "text/html",
      ],
      ["h.rtf", FIELDS_ONLY, "application/rtf"],
      ["i.eml", mail(["--B", "Content-Type: text/html; charset=utf-8", "", "<p>Hi</p>"]), "message/rfc822"],
    ] as const) {
      const { threat, document } = await graded(w, name, body, type);
      assert.deepEqual(threat, { threat: "low" }, name);
      const { original } = await w.shown("ann", document);
      assert.deepEqual(original, { opens: "in_one_step", after: "low", scanFirst: false } satisfies OriginalOpens);
    }
  },

  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
  "what in a file could act makes it high, each kind named, whatever the file is called": async (state, env) => {
    const w = await world(state, env);
    const script = { objects: ["<< /S /JavaScript /JS (app.alert\\(1\\)) >>"] };
    const cases = [
      ["script.pdf", pdf("/OpenAction 4 0 R", script), ["active_content"], ["open_action", "script"]],
      ["here.pdf", pdf("/OpenAction [3 0 R /Fit]"), [], []],
      ["launch.pdf", pdf("/OpenAction << /S /Launch /F (calc.exe) >>"), ["active_content"], ["open_action", "launch"]],
      ["form.pdf", pdf("/AcroForm << /XFA (x) /Fields [] >>"), ["active_content"], ["form_action"]],
      [
        "object.txt",
        docx(
          [{ type: "oleObject", target: "embeddings/oleObject1.bin" }],
          [{ name: "word/embeddings/oleObject1.bin", body: "x" }],
        ),
        ["active_content"],
        ["embedded_object"],
      ],
      [
        "template.docx",
        docx([{ type: "attachedTemplate", target: "https://bad.example/t.dotm", external: true }]),
        ["active_content"],
        ["outside_reference"],
      ],
      [
        "entity.xml",
        '<?xml version="1.0"?><!DOCTYPE a [<!ENTITY x SYSTEM "https://bad.example/x">]><a>&x;</a>',
        ["active_content"],
        ["outside_reference"],
      ],
      [
        "styled.xml",
        '<?xml version="1.0"?><?xml-stylesheet type="text/xsl" href="https://bad.example/x.xsl"?><a/>',
        ["active_content"],
        ["outside_reference"],
      ],
      ["locked.pdf", pdf("", { trailer: "/Encrypt << /Filter /Standard /R 4 /V 4 >>" }), ["structure_unread"], []],
      ["two.pdf", new Uint8Array([...pdf(), ...zip({ name: "a.txt", body: "x" })]), ["structure_unread"], []],
      // What is joined to a file, before it, after it or between its parts, may be a second one.
      ["before.pdf", bytes("MZ a program\n", pdf()), ["structure_unread"], []],
      ["after.pdf", bytes(pdf(), "MZ a program"), ["structure_unread"], []],
      [
        "far.pdf",
        bytes(pdf("/OpenAction 4 0 R", script), zip({ name: "a.txt", body: "x" }), " ".repeat(70_000)),
        ["structure_unread", "active_content"],
        ["open_action", "script"],
      ],
      ["between.docx", hollow(docx()), ["structure_unread"], []],
      ["joined.xml", bytes("<?xml version='1.0'?><a/>", zip({ name: "a.txt", body: "x" })), ["structure_unread"], []],
      ["joined.txt", bytes("the minutes ".repeat(6_000), zip({ name: "a.txt", body: "x" })), ["structure_unread"], []],
      ["joined.docx", bytes(docx(), "\nMZ a program"), ["structure_unread"], []],
      ["noise", new Uint8Array([1, 2, 3, 0, 255, 254, 9]), ["format_unchecked"], []],
    ] as const;
    // Bytes that are no text are not taken for a table because a server said so.
    const program = await graded(w, "a.csv", new Uint8Array([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 255, 255]), "text/csv");
    assert.deepEqual(program.reasons, ["format_unchecked"]);
    for (const [name, body, reasons, active] of cases) {
      const seen = await graded(w, name, body);
      assert.deepEqual(seen.reasons, reasons, name);
      assert.deepEqual([...seen.active].sort(), [...active].sort(), name);
    }
  },

  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "what in a web page could act is a reason where the team did not fetch it, and is shown where it did": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const pages = [
      ["<script>x()</script>", "script"],
      ['<p style="background: url(//cdn.example/a.png)">x</p>', "outside_reference"],
      ['<style>@import "https://cdn.example/a.css";</style>', "outside_reference"],
      ['<img srcset="a.png 1x, https://cdn.example/b.png 2x">', "outside_reference"],
      ['<base href="https://cdn.example/"><img src="a.png">', "outside_reference"],
      ['<img alt="a > b" src="https://cdn.example/a.png">', "outside_reference"],
      ['<a href="java&#115;cript&colon;x()">x</a>', "script"],
      ['<iframe srcdoc="&lt;script&gt;x()&lt;/script&gt;"></iframe>', "script"],
      ['&lt;script&gt; <a href="https://city.example/">x</a><img src="data:image/png;base64,//8=">', null],
    ] as const;
    for (const [body, part] of pages) {
      const document = await w.scanned("ann", `<!doctype html><html><body>${body}</body></html>`);
      const { threat } = await w.shown("ann", document);
      const reasons = part === null ? ["not_fetched"] : ["not_fetched", "active_content"];
      assert.deepEqual(threat, { threat: "high", reasons, active: part === null ? [] : [part] }, body);
    }
    // One of an archive the team fetched is judged by that fetch; one from a listed address is high for that alone.
    const page = "<!doctype html><html><body><script>x()</script></body></html>";
    assert.deepEqual((await graded(w, "site.zip", zip({ name: "a.html", body: page }))).threat, { threat: "low" });
    w.scanner.list(at("bad.html"));
    const early = await graded(w, "early.html", `${page}\n\n\n`);
    assert.deepEqual(early.threat, { threat: "low" });
    await w.reputation();
    const waited = (await w.shown("ann", early.document)).threat;
    const { threat } = await graded(w, "bad.html", `${page}\n`);
    assert.deepEqual(threat, { threat: "high", reasons: ["address_listed"], active: ["script"] });
    // One whose address waited, and then could not be looked up, was high for that alone too.
    assert.deepEqual(waited, { threat: "high", reasons: ["address_waiting"], active: ["script"] });
    w.scanner.answers.checkAddress = { ok: false, code: "list-absent" };
    const unchecked = await graded(w, "unchecked.html", `${page}\n\n`);
    assert.deepEqual([unchecked.reasons, unchecked.active], [["address_unchecked"], ["script"]]);
  },

  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "a rich text file is low only where its control words name nothing that could act, and all of it was read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rtf = (body: string): string => `{\\rtf1\\ansi ${body}}`;
    const inField = (instruction: string): string => rtf(`{\\field{\\*\\fldinst ${instruction}}{\\fldrslt words}}`);
    const shape = (...properties: readonly string[]): string =>
      rtf(`{\\shp{\\*\\shpinst${properties.map((property) => `{\\sp${property}}`).join("")}}}`);
    const long = "words ".repeat(174_763);
    const acts = ["active_content"];
    const unread = ["structure_unread"];
    for (const [body, reasons, active] of [
      [rtf("hello {\\object\\objemb{\\*\\objdata 0105000002000000}}"), acts, ["embedded_object"]],
      [rtf("{\\object\\objocx{\\*\\objdata 01}}"), acts, ["control", "embedded_object"]],
      [rtf("{\\*\\template https://bad.example/t.dotm}"), acts, ["outside_reference"]],
      [inField('INCLUDEPICTURE "https://bad.example/a.png" \\\\d'), acts, ["outside_reference"]],
      [inField("{\\b D}{\\i\nDEAUTO} cmd"), acts, ["outside_reference"]],
      [inField(" EMBED Package"), acts, ["embedded_object"]],
      ...["LINK", "INCLUDE", "INCLUDETEXT", "IMPORT", "DATABASE", "RD"].map(
        (name) => [inField(` ${name} "https://bad.example/a"`), acts, ["outside_reference"]] as const,
      ),
      [rtf("{\\*\\nextfile https://bad.example/a.rtf}"), acts, ["outside_reference"]],
      [rtf("{\\subdocument1 }"), acts, ["outside_reference"]],
      [`\uFEFF${rtf("{\\object x}")}`, acts, ["embedded_object"]],
      [`\uFEFF${rtf("hello")}`, [], []],
      // How a name looks says nothing of it; words that are not shown where they stand may hide it, as quotes may.
      [
        inField("{\\rtlch\\fcs1 \\af0 \\ltrch\\fcs0 \\lang1024\\langfe1024\\noproof\\insrsid12 PAGE  \\\\* ROMAN}"),
        [],
        [],
      ],
      [inField(" = 1 + 1"), [], []],
      ...["{\\comment PAGE }DDEAUTO cmd", "{\\footnote PAGE }DDEAUTO cmd", '"DDEAUTO" cmd', "\\~DDEAUTO cmd"].map(
        (instruction) => [inField(instruction), acts, ["outside_reference"]] as const,
      ),
      // A picture of a drawn shape, by the name it was put in by, and one that is linked.
      [shape("{\\sn pibName}{\\sv C:\\\\pictures\\\\a.png}", "{\\sn pibFlags}{\\sv 2}"), [], []],
      ...[
        ["{\\sn pibName}{\\sv http://bad.example/a.png}"],
        ["{\\sn fillBlipName}{\\sv \\\\\\\\bad.example\\\\a.png}"],
        ["{\\sn pibName}{\\sv a.png}", "{\\sn pibFlags}{\\sv 14}"],
        ["{\\sn \\'70ibName}{\\sv a.png}"],
        ["{\\sn pibName}{\\sv \\'68ttp://bad.example/a.png}"],
      ].map((properties) => [shape(...properties), acts, ["outside_reference"]] as const),
      ...["{\\mmdatasource https://bad.example/a}", "{\\mmconnectstr Provider=x}"].map(
        (source) => [rtf(`{\\*\\mailmerge\\mmlinktoquery${source}}`), acts, ["outside_reference"]] as const,
      ),
      // A name spelled in numbers, or worked out by a field within it, is not one that can be read here.
      [inField("\\'44\\u68?E cmd"), acts, ["outside_reference"]],
      [inField("{\\field{\\*\\fldinst QUOTE 68 68 69}{\\fldrslt DDE}} cmd"), acts, ["outside_reference"]],
      [inField("IF 1 = 1 {\\field{\\*\\fldinst DDE cmd}}"), acts, ["outside_reference"]],
      // The words of a file longer than is read at once, with the control cut in two.
      ...[1, 4, 8].map((cut) => {
        const before = `{\\rtf1\\ansi ${long}`.slice(0, 1_048_576 - cut);
        return [`${before}\\objdata 01}`, acts, ["embedded_object"]] as const;
      }),
      [rtf("{\\pict\\bin12 {\\object}{{{}hello"), [], []],
      [rtf("\\bin999 x"), unread, []],
      ["{\\rtf1 {cut", unread, []],
      [`${rtf("hello")}\\par\\'41\\'42`, unread, []],
      [`${rtf("hello")}\\'41`, unread, []],
      [`${rtf("hello")}{\\object}`, [...unread, ...acts], ["embedded_object"]],
      [rtf("he\0llo"), unread, []],
    ] as const) {
      const seen = await graded(w, `${sha256(bytesOf(body))}.rtf`, body);
      const told = body.length > 200 ? "a long file" : body;
      assert.deepEqual(seen.reasons, reasons, told);
      assert.deepEqual([...seen.active].sort(), active, told);
    }
  },

  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "a mail message is low only where it carries nothing but its words, whatever its boundary is said to be": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const acts = ["active_content"];
    const file = ["embedded_file"];
    const page = (encoding = "8bit"): readonly string[] => [
      "--B",
      "Content-Type: text/html",
      `Content-Transfer-Encoding: ${encoding}`,
      "",
    ];
    const lettersOf = (text: string): readonly string[] => btoa(text).match(/.{1,76}/g) ?? [];
    for (const [parts, reasons, active] of [
      [
        [
          "--B",
          "Content-Type: application/octet-stream",
          'Content-Disposition: attachment; filename="run.exe"',
          "",
          "TVo=",
        ],
        acts,
        file,
      ],
      [["--B", "Content-Type: text/plain", "Content-Disposition:", "\tattachment", "", "x"], acts, file],
      [["--B", "Content-Type: text/plain;", " name*0=run.js", "", "x"], acts, file],
      [["--other", "content-type : (x) image/png", "", "x"], acts, file],
      [["--B", "Content-Type: message/rfc822", "", "Subject: x", "Content-Type: application/pdf", "", "x"], acts, file],
      [["--B", "Content-Type: message/external-body; access-type=URL", "", ""], acts, ["outside_reference"]],
      [["--B", "", "begin 644 run.exe", "#0V%T", "end"], acts, file],
      [
        ["--B", "Content-Type: message/rfc822", "Content-Transfer-Encoding: base64", "", "U3ViamVjdA=="],
        ["structure_unread"],
        [],
      ],
      [["--B", "", "Please begin 644 letters; name=x", "-- ", "Ann", "", "--B--"], [], []],
      // A file among the words where they look like a part's end or a header.
      [["-- ", "Ann", "begin 644 run.exe", "#0V%T", "end"], acts, file],
      [["--B", "", "Note: the file is here", "begin-base64 644 run.exe", "TVo="], acts, file],
      [["--B", 'Content-Type: text/plain; a="("; name="run.js"; b=")"', "", "x"], acts, file],
      [["--B", 'Content-Disposition: inline; a="("; filename="run.js"; b=")"', "", "x"], acts, file],
      [["--B", "Content-Type: text/calendar", "", "BEGIN:VCALENDAR"], acts, file],
      [["--B", 'Content-Type: text/plain (a (b) c); a="\\")"', "", "x"], [], []],
      // The words of a page, as they stand and as they are written.
      [[...page(), '<img src="https://bad.example/a.png">'], acts, ["outside_reference"]],
      [[...page(), '<a href="https://city.example/">here</a>'], [], []],
      [["--B", "Content-Type: text/plain", "", '<img src="https://bad.example/a.png">'], [], []],
      [[...page("quoted-printable"), '<img src=3D"https://bad.example/a=', '.png">'], acts, ["outside_reference"]],
      [[...page("quoted-printable"), "<!--", "-->", "", "<scr=", "ipt>x()</script>"], acts, ["script"]],
      [[...page("quoted-printable"), "<p>There is only=", " one =3D 1</p>"], [], []],
      [[...page("base64"), ...lettersOf(`<p>${"x".repeat(80)}</p><script>x()</script>`)], acts, ["script"]],
      [[...page("base64"), ...lettersOf(`<p>${"x".repeat(80)}</p>`)], [], []],
      [[...page(), `<p>${"x".repeat(70_000)}`, "</p><script>x()</script>"], acts, ["script"]],
      [[...page(), `${"x ".repeat(600_000)}<script>x()</script>`], acts, ["script"]],
      [
        [
          "--B",
          "Content-Type: text/plain",
          "Content-Transfer-Encoding: base64",
          "",
          ...lettersOf("x\nbegin 644 a.exe\n"),
        ],
        acts,
        file,
      ],
      [
        [
          "--B",
          "Content-Transfer-Encoding: base64",
          "",
          "eHh4",
          "--B",
          "Content-Transfer-Encoding: base64",
          "",
          ...lettersOf("begin 644 a.exe"),
        ],
        acts,
        file,
      ],
      [["--B", "Content-Transfer-Encoding: x-own", "", "x"], ["structure_unread"], []],
      [["--B", `X-Long: ${"x".repeat(1_100_000)}`, "", "x"], ["structure_unread"], []],
      [
        ["--B", ...Array.from({ length: 1100 }, () => `X-Long: ${"x".repeat(1000)}`), "", "x"],
        ["structure_unread"],
        [],
      ],
    ] as const) {
      const seen = await graded(w, `${sha256(bytesOf(parts.join()))}.eml`, mail(parts));
      assert.deepEqual(seen.reasons, reasons, parts.join("|"));
      assert.deepEqual(seen.active, active, parts.join("|"));
    }
    // One served as a text, whatever its headers are folded over; one of two bytes a letter; and a mailbox.
    const attached = [
      "Content-Type: multipart/mixed; boundary=B",
      "",
      "--B",
      "Content-Disposition: attachment",
      "",
      "x",
    ];
    const [from, subject] = ["From: a@example.org", "Subject: hi"];
    const folded = ["Received: from a.example", ...Array.from({ length: 20 }, () => "\tby b.example with SMTP")];
    const delivered = [...folded, from, subject, "MIME-Version: 1.0", ...attached].join("\r\n");
    const wide = new Uint8Array([0xff, 0xfe, ...[...mail(attached)].flatMap((letter) => [letter.charCodeAt(0), 0])]);
    const box = ["From a@example.org Thu May  4 10:00:00 2026", from, subject, "", "Hello", ""];
    for (const [name, body, type] of [
      ["a.txt", delivered, "text/plain"],
      ["b.txt", wide, "text/plain"],
      ["c.txt", [...box, ...box.slice(0, 3), ...attached].join("\n"), "text/plain"],
    ] as const)
      assert.deepEqual((await graded(w, name, body, type)).active, file, name);
    assert.deepEqual((await graded(w, "d.txt", [...box, ...box].join("\n"), "text/plain")).threat, { threat: "low" });
    // A line end cut in two where the file is read in pieces ends one line, and not the headers as well.
    const head = mail([]);
    const tail = "Content-Type: text/plain";
    const words = "x".repeat(1_048_576 - head.length - "--B\r\n".length - tail.length - "\r\n".length - 1);
    const cut = `${head}${words}\r\n--B\r\n${tail}\r\nContent-Disposition: attachment\r\n\r\nx`;
    assert.equal(cut[1_048_575], "\r");
    assert.deepEqual((await graded(w, "cut.eml", cut)).active, file);
  },

  // canon:z09fy7 — An upload, or a knock a member pulled, is never low
  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "an upload is high, and one the team fetched as well is graded by the fetch, and only for who may see it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "the minutes");
    assert.deepEqual(reasonsOf((await w.shown("ann", document)).threat), ["not_fetched"]);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const { captureAddress } = await import("@civicsmith/intake-gathering");
    const again = await w.done("bo", captureAddress, {
      address: PAGE,
      page: "as_served",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      archiveSave: "declined",
      signIn: null,
    });
    assert.equal(again.outcome, "already_held");
    assert.deepEqual((await w.shown("ann", document)).threat, { threat: "low" });
  },

  "a file is high until its structure has been looked at": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", PAGE, "the minutes");
    assert.deepEqual(reasonsOf((await w.shown("ann", document)).threat), ["structure_waiting"]);
  },

  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  "an archive with a locked file in it is encrypted though the scanner called it clean, and its original stays shut":
    async (state, env) => {
      const w = await world(state, env);
      const { document, reasons } = await graded(w, "a.zip", zip({ name: "a.txt", body: "x", locked: true }));
      assert.ok(reasons.includes("encrypted"));
      const use = await w.use("ann", document);
      assert.deepEqual(use.use === "held" && [use.why, use.limit], ["encrypted", "zip"]);
      refusedWith(await open(w, document, BOTH), "file_not_in_use", { why: "encrypted" });
    },

  // canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  "an archive rests on its files: low where each is, high for a link, a file not cut or a file that is high": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const good = await graded(w, "good.zip", zip({ name: "a.txt", body: "one" }, { name: "b.pdf", body: pdf() }));
    assert.deepEqual(good.threat, { threat: "low" });
    const link = await graded(w, "link.zip", zip({ name: "a.txt", body: "one" }, { name: "l", link: "/etc/passwd" }));
    assert.deepEqual(link.reasons, ["archive_link"]);
    const short = await graded(w, "short.zip", zip({ name: "a.txt", body: "one", bad: true }));
    assert.deepEqual(short.reasons, ["archive_not_open"]);
    const bad = await graded(w, "bad.zip", zip({ name: "x.pdf", body: pdf("/OpenAction << /S /Launch /F (a) >>") }));
    assert.deepEqual(bad.reasons, ["archive_file_high"]);
    const inner = zip({ name: "deep.pdf", body: pdf("/AcroForm << /XFA (x) /Fields [] >>") });
    const nested = await graded(w, "nested.zip", zip({ name: "inner.zip", body: inner }));
    assert.deepEqual(nested.reasons, ["archive_file_high"]);
  },

  // canon:zwx918 — A document from a site known to be bad is still captured, as high risk, and opens first in the safe view
  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "the address counts by what every reputation tool last said: waiting, unlisted, listed, or not to be told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", PAGE, "the minutes");
    await w.settle();
    const reasons = async () => reasonsOf((await w.shown("ann", document)).threat);
    assert.deepEqual(await reasons(), [], "no tool is on");
    w.scanner.list(PAGE);
    await w.reputation();
    assert.deepEqual(await reasons(), ["address_waiting"]);
    await w.settle();
    assert.deepEqual(await reasons(), ["address_listed"]);
    const shown = await w.shown("ann", document);
    assert.deepEqual(shown.original, { opens: "after_warnings", confirm: BOTH, scanFirst: false });
    assert.equal(await w.why(document), null, "it is in use all the same");
    w.scanner.unlist(PAGE);
    await w.pass(WEEK);
    assert.deepEqual(await reasons(), []);
    const fresh = await w.fetched("ann", at("later"), "another page");
    w.scanner.answers.checkAddress = { ok: false, code: "list-absent" };
    await w.settle();
    assert.deepEqual(reasonsOf((await w.shown("ann", fresh)).threat), ["address_unchecked"]);
    const notes = await w.done("ann", verdictNotes, { document: fresh, file: null, after: null, limit: 50 });
    const note = notes.items.find(({ looked }) => looked === "address");
    assert.deepEqual([note?.result, note?.why], ["not_scanned", "list-absent"]);
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    assert.ok(!everyRow(w).includes("records.example.gov"), "no address is kept here");
  },

  // canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
  "a reputation tool turned on while an address is being looked up is asked of it from the next firing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", PAGE, "the minutes");
    const reasons = async () => reasonsOf((await w.shown("ann", document)).threat);
    await w.reputation();
    let end: () => void = () => undefined;
    const ended = new Promise<void>((resolve) => {
      end = resolve;
    });
    const unlisted = { ok: true, listed: false, categories: [], risks: [], privacy: "hash-prefix" } as const;
    w.scanner.answers.checkAddress = async () => {
      await ended;
      return unlisted;
    };
    await w.settle();
    w.clock.advance(SECOND);
    w.scanner.answers.checkAddress = unlisted;
    await w.reputation();
    await w.settle();
    assert.deepEqual(await reasons(), []);
    const asked = w.scanner.called("checkAddress").length;
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await w.settle();
    assert.equal(w.scanner.called("checkAddress").length, asked, "the look begun first asks nothing more");
    assert.deepEqual(await reasons(), []);
  },

  // canon:a6888d — When the original of a file opens
  "a low file opens in one step; a high one once both warnings are confirmed; a held one never": async (state, env) => {
    const w = await world(state, env);
    const low = await graded(w, "a.txt", "the minutes", "text/plain");
    const opened = value(await open(w, low.document));
    assert.deepEqual([opened.size, opened.name, opened.mediaType], [11, null, "text/plain"], "its source named none");
    assert.deepEqual(await collected(opened.bytes), bytesOf("the minutes"));
    const high = await w.scanned("ann", "from a stranger", { name: "a.txt" });
    for (const confirmed of [[], ["own_device"], ["macros_off"]] as const)
      refusedWith(await open(w, high, confirmed), "warnings_unconfirmed");
    assert.equal(value(await open(w, high, BOTH)).name, "a.txt");
    w.scanner.say("clamav", "bad", foundAs("Win.Test"));
    const bad = await w.scanned("ann", "bad");
    refusedWith(await open(w, bad, BOTH), "file_not_in_use", { why: "scan_hold" });
    assert.deepEqual((await w.shown("ann", bad)).original, { opens: "not_now", why: "file_not_in_use" });
    refusedWith(await open(w, await w.bring("ann", "new"), BOTH), "file_not_in_use", { why: "awaiting_scan" });
  },

  "an original is refused outside a member's own session, unseen, unknown, or asked for with what is no warning":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.scanned("ann", "in confidence", { limitedTo: [TIPS] });
      const asked = { document, file: null };
      for (const who of ["run", "away", "scheduler"] as const)
        refusedWith(await openOriginal(w.safety, await w.as(who), asked, BOTH), "not_a_session");
      refusedWith(await openOriginal(w.safety, await w.as("cy"), asked, BOTH), "document_unknown");
      const ann = await w.as("ann");
      refusedWith(await openOriginal(w.safety, ann, { document, file: "x" }, BOTH), "file_unknown");
      refusedWith(await openOriginal(w.safety, ann, asked, ["yes"] as never), "arguments_malformed");
      refusedWith(await openOriginal(w.safety, ann, { document } as never, BOTH), "arguments_malformed");
    },

  // canon:a6888d — When the original of a file opens
  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  "where no clean scan of the week stands the file is scanned first, by the built-in scanner alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.tools.set("metadefender-core");
    const { document } = await graded(w, "a.txt", "the minutes", "text/plain");
    w.clock.advance(WEEK + MINUTE);
    assert.deepEqual((await w.shown("ann", document)).original, {
      opens: "in_one_step",
      after: "low",
      scanFirst: true,
    });
    const before = w.scanner.called("scan").length;
    value(await open(w, document));
    assert.equal(w.scanner.called("scan").length, before + 1);
    assert.deepEqual(w.scanner.sentTo("the minutes"), []);
    // A scan that finds something then holds the file as any scan's would.
    w.clock.advance(WEEK + MINUTE);
    w.scanner.say("clamav", "the minutes", foundAs("Win.Test"));
    refusedWith(await open(w, document), "file_not_in_use", { why: "scan_hold" });
    assert.deepEqual(await w.flagged(), [`source_status ${document}`]);
  },

  // canon:a6888d — When the original of a file opens
  "a scan that cannot be made keeps an original shut while the file stays in use, and one not ended says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document } = await graded(w, "a.txt", "the minutes", "text/plain");
    w.clock.advance(WEEK + MINUTE);
    w.scanner.answers.scan = { ok: false, code: "scanner-absent" };
    refusedWith(await open(w, document), "scan_not_fresh");
    assert.deepEqual((await w.shown("ann", document)).original, { opens: "not_now", why: "scan_not_fresh" });
    assert.equal(await w.why(document), null);
    let end: () => void = () => undefined;
    const waits = new Promise<void>((resolve) => {
      end = resolve;
    });
    w.scanner.answers.scan = async (targets) => {
      await waits;
      return { ok: true, verdicts: targets.map(({ digest }) => w.scanner.verdict("clamav", digest, CLEAN)) };
    };
    const from = w.scanner.called("scan").length;
    refusedWith(await open(w, document), "scan_pending");
    refusedWith(await open(w, document), "scan_pending");
    assert.equal(w.scanner.called("scan").length, from + 1, "the second ask joins the first");
    end();
    await new Promise((resolve) => setTimeout(resolve, 0));
    value(await open(w, document));
  },

  "an original asked for while its weekly scan goes on waits for that scan, and asks for no other": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document } = await graded(w, "a.txt", "the minutes", "text/plain");
    w.scanner.answers.scan = () => new Promise(() => undefined);
    await w.pass(WEEK);
    w.clock.advance(MINUTE);
    const asked = w.scanner.called("scan").length;
    refusedWith(await open(w, document), "scan_pending");
    assert.equal(w.scanner.called("scan").length, asked);
  },

  // canon:a6888d — When the original of a file opens
  // canon:7e07pa — A deeper check
  "a high file whose deeper check ended clean within the day opens in one step": async (state, env) => {
    const w = await world(state, env);
    const tool = w.tools.set("metadefender-core");
    const document = await w.scanned("ann", "from a stranger");
    await w.done("ann", askDeeperCheck, { document, file: null, tools: [tool.tool] });
    await w.settle();
    const { original, deeperCheck } = await w.shown("ann", document);
    assert.equal(deeperCheck?.ended?.result, "clean");
    assert.deepEqual(original, { opens: "in_one_step", after: "deeper_check", scanFirst: false });
    value(await open(w, document));
    w.clock.advance(DAY + SECOND);
    refusedWith(await open(w, document), "warnings_unconfirmed");
  },

  // canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
  "nothing kept says that a file was opened, looked at or asked about, or by whom": async (state, env) => {
    const w = await world(state, env);
    const { document } = await graded(w, "a.txt", "the minutes", "text/plain");
    const before = everyRow(w);
    value(await open(w, document));
    await w.shown("bo", document);
    await w.done("cy", verdictNotes, { document, file: null, after: null, limit: 5 });
    assert.equal(everyRow(w), before);
    w.clock.advance(WEEK + HOUR);
    value(await open(w, document));
    await w.settle();
    const after = everyRow(w);
    for (const member of ["ann", "bo", "cy"]) assert.ok(!after.includes(`"${member}"`), member);
  },
});

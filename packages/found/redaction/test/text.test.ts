import assert from "node:assert/strict";
import { test } from "node:test";
import { type Place, redactFile } from "../contract.ts";
import { bytesOf, cells, copied, MARK, para, refused, textOf, utf8 } from "./support.ts";

const as = (declaredType: string) => ({ declaredType });
/** What stands in a web page's copy for a comment. */
const NONE = "<!---->";

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a plain text loses the characters named and keeps every other, its line ends included", async () => {
  const file = utf8("First paragraph\r\nsecond line of it\r\n\r\nPhone: 510-555-0147 call\r\n\r\nEnd.");
  const some = copied(await redactFile(file, [para(1, [7, 19])]));
  assert.equal(textOf(some.bytes), `First paragraph\r\nsecond line of it\r\n\r\nPhone: ${MARK} call\r\n\r\nEnd.`);
  assert.equal(some.mediaType, "text/plain");
  const all = copied(await redactFile(file, [para(0)]));
  assert.equal(textOf(all.bytes), `${MARK}\r\n\r\nPhone: 510-555-0147 call\r\n\r\nEnd.`);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("neither the blanks after a name in a column nor what a page says of it beside its words tell which it was", async () => {
  const copies: string[] = [];
  for (const name of ["Jane Quigley", "Bo Li"]) {
    const listed = utf8(`Name              Race\n\n${name.padEnd(18)}Black\n\nEnd.`);
    copies.push(textOf(copied(await redactFile(listed, [para(1, [0, name.length])])).bytes));
  }
  assert.equal(copies[0], `Name              Race\n\n${MARK}  Black\n\nEnd.`);
  assert.equal(copies[0], copies[1]);
  // Two such beside each other share the blanks between them.
  const both = copied(await redactFile(utf8("Ng        Li      Black\n\nEnd."), [para(0, [0, 2]), para(0, [10, 12])]));
  assert.equal(textOf(both.bytes), `${MARK}  ${MARK}  Black\n\nEnd.`);
  const page = utf8(
    '<html><body><main><p id="q-4711" title="Quigley, Jane A."><span aria-label="Ms. Q">Jane Quigley</span></p><p title="Kept">was heard</p></main></body></html>',
  );
  const r = copied(await redactFile(page, [para(0)]));
  assert.doesNotMatch(textOf(r.bytes), /4711|Quigley|Ms\. Q/);
  assert.match(textOf(r.bytes), /title="Kept"/);
});

test("a passage written with other spacing, dashes, case or accents is still found", async () => {
  for (const again of ["510 555 0147", "(510) 555–0147", "5105550147"]) {
    const no = await redactFile(utf8(`Call 510-555-0147 now\n\nOr ${again}, again`), [para(0, [5, 17])]);
    assert.equal(refused(no), "removal_unproven/still_shown/null", again);
    assert.deepEqual(!no.ok && no.shownAt.map((e) => e.kind === "doc-para" && e.para), [1]);
  }
  const name = await redactFile(utf8("By José Muñoz\n\nJOSE MUNOZ, clerk"), [para(0, [3, 13])]);
  assert.equal(refused(name), "removal_unproven/still_shown/null");
  // A number inside a longer one is another number.
  copied(await redactFile(utf8("Call 5551 now\n\nOr 955512"), [para(0, [5, 9])]));
});

test("a passage that runs over two paragraphs, and is in neither alone, refuses the copy", async () => {
  const no = await redactFile(utf8("By Ana Maria Lopez\n\nseen: Ana Maria\n\nLopez"), [para(0, [3, 18])]);
  assert.equal(refused(no), "removal_unproven/still_hidden/null");
});

test("a text in another encoding is written in UTF-8 and says so", async () => {
  const r = copied(
    await redactFile(bytesOf("Caf\xe9 one\n\nSe\xf1or Quintana"), [para(1)], as("text/plain; charset=iso-8859-1")),
  );
  assert.deepEqual([...r.bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  assert.equal(textOf(r.bytes.subarray(3)), `Café one\n\n${MARK}`);
});

test("JSON and XML are texts; one that writes a removed letter by its number refuses the copy", async () => {
  const json = utf8('{"name": "Zoë Quick",\n\n"again": "Zo\\u00eb Quick"}');
  assert.equal(
    refused(await redactFile(json, [para(0, [10, 19])], as("application/json"))),
    "removal_unproven/still_hidden/null",
  );
  const xml = utf8('<?xml version="1.0" encoding="UTF-8"?>\n<a><b>Zoë Quick</b>\n\n<c>stays</c></a>');
  const at = '<?xml version="1.0" encoding="UTF-8"?>\n<a><b>'.length;
  const r = copied(await redactFile(xml, [para(0, [at, at + 9])], as("application/xml")));
  assert.equal(textOf(r.bytes), textOf(xml).replace("Zoë Quick", MARK));
  assert.equal(r.format, "xml");
});

const page =
  '<!doctype html><html><head><meta charset="utf-8"><title>Maria Gonzalez hearing</title>' +
  '<meta name="description" content="Hearing of Maria Gonzalez"></head><body><nav><a href="/x">Home</a></nav><main>' +
  '<h1>Hearing notes</h1><p>We heard <a href="mailto:maria.gonzalez@x.org">Maria <b>Gonz&aacute;lez</b></a> on 4&nbsp;May.</p>' +
  '<p>Second &amp; last.</p><!-- Maria González --></main><script>var a={"w":"Maria Gonz\\u00e1lez"}</script></body></html>';

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a web page loses a name in its text, its title, its attributes, its comments and its scripts", async () => {
  const r = copied(await redactFile(utf8(page), [para(1, [9, 23])], as("text/html")));
  const now = textOf(r.bytes);
  assert.doesNotMatch(now, /gonz|maria/i);
  assert.match(now, new RegExp(`We heard <a href="#">${MARK}`));
  assert.match(now, /<h1>Hearing notes<\/h1>.*on 4&nbsp;May.*Second &amp; last\./s);
  assert.deepEqual([...r.leftOut].sort(), ["active_content", "hidden_words", "links", "program_data"]);
});

test("a name in a page's menu, which has no place to be marked by, refuses the copy", async () => {
  const no = await redactFile(utf8(page.replace("Home", "Maria Gonzalez")), [para(1, [9, 23])], as("text/html"));
  assert.equal(refused(no), "removal_unproven/still_hidden/null");
});

test("a name a web page writes with any of its named letters, with or without their semicolon, is found", async () => {
  const web = (title: string, more = ""): Uint8Array =>
    utf8(
      `<!doctype html><html><head><title>${title}</title></head><body><nav>${more}</nav><main><h1>Notes</h1>` +
        "<p>We heard &Aacute;ngel Garc&iacute;a on 4 May about the fence.</p><p>Second passage here.</p></main></body></html>",
    );
  for (const name of ["&Aacute;ngel Garc&iacute;a", "Angel Garc&iacutea", "&#193;ngel Garc&#xED;a"]) {
    const r = copied(await redactFile(web(`${name} hearing`), [para(1, [9, 21])], as("text/html")));
    assert.match(textOf(r.bytes), new RegExp(`<title></title>.*<p>We heard ${MARK} on 4 May about the fence`), name);
    const no = await redactFile(web("Hearing", `<a href="/">${name}</a>`), [para(1, [9, 21])], as("text/html"));
    assert.equal(refused(no), "removal_unproven/still_hidden/null", name);
  }
});

test("a passage allowed to stand where it is shown is still not allowed where it has no place", async () => {
  const allow = (type: string) => ({ ...as(type), shownElsewhere: "allow" as const });
  const web = page.replace("Second &amp; last.", "Maria Gonzalez spoke last.");
  const shown = copied(await redactFile(utf8(web), [para(1, [9, 23])], allow("text/html")));
  assert.equal(shown.stillShown.length, 1);
  const files: readonly (readonly [string, Place, string])[] = [
    [web.replace("Home", "Maria Gonzalez"), para(1, [9, 23]), "text/html"],
    ['{"a": "Zoë Quick",\n\n"b": "Zoë Quick",\n\n"c": "Zo\\u00eb Quick"}', para(0, [7, 16]), "application/json"],
    ["By Ana Maria Lopez\n\nAna Maria Lopez\n\nseen: Ana Maria\n\nLopez", para(0, [3, 18]), "text/plain"],
    // Over two cells it has a place (`across-cells.test.ts`), and written by a code it has none.
    ["a,b\nPeter Marsh,x\nPeter Marsh,y\nx,Peter\\u0020Marsh\n", cells("csv", "A2"), "text/csv"],
  ];
  for (const [file, place, type] of files)
    assert.equal(
      refused(await redactFile(utf8(file), [place], allow(type))),
      "removal_unproven/still_hidden/null",
      type,
    );
});

test("a name broken by an escape, an address's codes or a tag refuses the copy", async () => {
  const files: readonly (readonly [string, string, string])[] = [
    ['"Ana Lopez"\n\n"Ana\\nLopez"', "application/json", "still_hidden/null"],
    ['"Ana Lopez"\n\n"https://x.org/?q=Ana%4C%6Fpez"', "application/json", "still_shown/null"],
    ["<a>Ana Lopez</a>\n\n<b><c>Ana</c><d>Lopez</d></b>", "application/xml", "still_hidden/null"],
    ["<a>Ana Lopez</a>\n\n<b>Ana <![CDATA[Lopez]]></b>", "application/xml", "still_hidden/null"],
    ["<a>Ana Lopez</a>\n\n<b>Ana &lt;b&gt;Lopez</b>", "application/xml", "still_hidden/null"],
    ['<!DOCTYPE a [<!ENTITY l "Lopez">]><a>Ana Lopez</a>\n\n<b>Ana &l;</b>', "application/xml", "still_hidden/null"],
    ['<a>Ana Lopez</a>\n\n<b>Ana<!-- x > y --> <i t="a>b"/>Lopez</b>', "application/xml", "still_hidden/null"],
    ["Ana Lopez\n\nWritten: Ana=20Lopez", "text/plain", "still_hidden/null"],
    ["Ana Lopez\n\n?by=Ana%u0020Lopez", "text/plain", "still_hidden/null"],
    [`Ana Lopez\n\n/files/${b64("Ana Lopez")}/last`, "text/plain", "still_hidden/null"],
    ['"Ana Lopez"\n\n"Ana <b>L</b>opez"', "application/json", "still_hidden/null"],
    ['"Ana Lopez"\n\n"Ana\\\\u0020L&oacute;pez"', "application/json", "still_hidden/null"],
    [`"Ana Lopez"\n\n"data:text/plain;base64,${b64("Ana Lopez")}"`, "application/json", "still_hidden/null"],
    ['"Ana Lopez"\n\n"data:image/png;base64,iVBORw0KGgo="', "application/json", "part_unread/null"],
    ["FN:Ana Lopez\n\nN;ENCODING=QUOTED-PRINTABLE:Ana=20Lop=\nez", "text/vcard", "still_hidden/null"],
  ];
  for (const [file, type, detail] of files) {
    const at = file.indexOf("Ana");
    const no = await redactFile(utf8(file), [para(0, [at, at + 9])], as(type));
    assert.equal(refused(no), `removal_unproven/${detail}`, file);
  }
});

test("a passage of several words is found run on to another; one of one word, and a figure, are not", async () => {
  const no = await redactFile(utf8("By Maria Gonzalez\n\nOther wordsMaria Gonzalezes"), [para(0, [3, 17])]);
  assert.equal(refused(no), "removal_unproven/still_shown/null");
  copied(await redactFile(utf8("By Gonzalez\n\nThe Gonzalezes"), [para(0, [3, 11])]));
  copied(await redactFile(utf8("By 5105 5501\n\n951055501"), [para(0, [3, 12])]));
});

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("a web page of many scripts is read in one pass", async () => {
  // Read again for each script, this page would be gone over 60,000 times: minutes, where one pass takes under a second.
  const web = `<html><body><main><p>We heard Maria Gonzalez on 4 May.</p>${"<script>x</script>".repeat(60_000)}</main></body></html>`;
  const r = copied(await redactFile(utf8(web), [para(0, [9, 23])], as("text/html")));
  assert.equal(r.bytes.length, web.length - "Maria Gonzalez".length + 3 * MARK.length - 60_000);
});

const b64 = (s: string): string => Buffer.from(s).toString("base64");
const heard = "<p>We heard Maria Gonzalez on 4 May.</p>";
const body = (more: string): Uint8Array => utf8(`<html><head></head><body><main>${heard}${more}</main></body></html>`);

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a web page's copy holds only what the page shows, whatever way the rest is written", async () => {
  const [plain, broken] = ["Maria Gonzalez", "Maria <b>Gonzalez</b>"];
  const rest: readonly (readonly [string, string, string])[] = [
    [`<!-- <p>${broken}</p> -->`, NONE, "program_data"],
    [`<! ${plain} >`, NONE, "program_data"],
    [`<template><p>${broken}</p></template>`, "<template></template>", "program_data"],
    ["<script>x = String.fromCharCode(77, 97)</script>", "<script></script>", "active_content"],
    [`<p onclick="tell(77, 97)">x</p>`, "<p >x</p>", "active_content"],
    [`<iframe srcdoc="Maria&amp;nbsp;Gonzalez"></iframe>`, "<iframe ></iframe>", "attached_files"],
    [`<a href="data:text/plain;base64,${b64(plain)}">x</a>`, "<a >x</a>", "attached_files"],
    ['<img src="data:image/png;base64,iVBORw0KGgo=" alt="x">', '<img  alt="x">', "attached_files"],
    [
      "<style>p{color:red;background:url(data:image/gif;base64,R0lG)}</style>",
      "<style>p{color:red;background:url()}</style>",
      "attached_files",
    ],
    ["<style>p::after{content:'\\4d aria Gonzalez'}</style>", "<style></style>", "hidden_words"],
    [`<div data-maria-gonzalez="1" class="a">x</div>`, '<div  class="a">x</div>', "program_data"],
    ['<img alt=Maria Gonzalez width="4">', '<img alt=Maria  width="4">', "program_data"],
    ["<img alt=Maria&#32;Gonzalez class='a b'>", "<img  class='a b'>", "hidden_words"],
    [`<i id="u_${b64(plain)}">x</i>`, '<i id="">x</i>', "hidden_words"],
    ['<a href="data:x,words">x</a>', "<a >x</a>", "attached_files"],
    [`<img src="/p?s=${"aB3".repeat(90)}">`, "<img >", "attached_files"],
    // A quote inside a value that began with none is a character of it, and the tag ends at the next `>`.
    ['<i a=b="c>d words">x</i>', '<i >d words">x</i>', "program_data"],
    ['<meta charset="utf-8" name="author" content="A">', '<meta charset="utf-8"  >', "program_data"],
    [`<script>a = "</scripts> b"</script>`, "<script></script>", "active_content"],
    [
      "<template><p>a</p><template>b</template><p>c</p></template>",
      "<template></template><p>c</p></template>",
      "program_data",
    ],
    [`<div>x</div title="${plain}">`, "<div>x</div>", ""],
    ["<maria-gonzalez>x</maria-gonzalez>", "<x-x>x</x-x>", "hidden_words"],
    ['<input type="hidden" name="s" value="TWFy">', '<input type="hidden" name="s" >', "program_data"],
    [`<meta name="author" content="${plain}">`, "<meta>", "program_data"],
  ];
  for (const [had, has, told] of rest) {
    const r = copied(await redactFile(body(had), [para(0, [9, 23])], as("text/html")));
    assert.equal(textOf(r.bytes), textOf(body(has)).replace(plain, MARK), had);
    assert.deepEqual(r.leftOut, told === "" ? [] : [told], had);
  }
});

test("an XML's copy names its own encoding, and is given whatever the file's was", async () => {
  const xml = (encoding: string, name: string) =>
    `<?xml version="1.0" encoding="${encoding}"?>\n<a>\n  <b>${name}</b>\n</a>\n`;
  for (const encoding of ["utf-8", "iso-8859-1"]) {
    const at = [para(2, [3, 17])];
    const r = copied(await redactFile(utf8(xml(encoding, "Maria Gonzalez")), at, as("application/xml")));
    assert.equal(textOf(r.bytes).replace("\ufeff", ""), xml("UTF-8", MARK));
  }
});

test("a page's text that names it in digits or codes of any kind refuses the copy", async () => {
  for (const again of [b64("By Maria Gonzalez"), "Maria%2520Gonzalez", "Maria&amp;amp;nbsp;Gonzalez"]) {
    const no = await redactFile(body(`<p>Seen: ${again}</p>`), [para(0, [9, 23])], as("text/html"));
    assert.equal(refused(no), "removal_unproven/still_hidden/null", again);
  }
});

const table = 'name,phone,note\n"Marsh, Peter",510-555-0147,"he said ""no"""\nLee,,x\n';

test("a delimited file's cells go with their quotes, and every other cell keeps its place", async () => {
  const r = copied(await redactFile(utf8(table), [cells("csv", "A2:A2"), cells("csv", "C2:C3")], as("text/csv")));
  assert.equal(textOf(r.bytes), `name,phone,note\n${MARK},510-555-0147,${MARK}\nLee,,${MARK}\n`);
  assert.equal(r.mediaType, "text/csv");
  // "x" alone is too short to be told from chance.
  assert.deepEqual(r.unsought, [1]);
});

const inCell = (sheet: string, cell: string, ...chars: readonly [number, number]): Place => ({
  at: "extent",
  extent: { kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell },
  chars,
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("some characters of a delimited file's cell go, one mark for those that touch, and the rest of it stays in its quotes", async () => {
  const at = [inCell("csv", "A2", 0, 3), inCell("csv", "A2", 3, 5), inCell("csv", "C2", 8, 12)];
  const r = copied(await redactFile(utf8(table), at, as("text/csv")));
  assert.equal(textOf(r.bytes), `name,phone,note\n"${MARK}, Peter",510-555-0147,"he said ${MARK}"\nLee,,x\n`);
  // A place that takes all of the cell takes what another leaves of it.
  const whole = copied(await redactFile(utf8(table), [cells("csv", "A2"), ...at], as("text/csv")));
  assert.match(textOf(whole.bytes), new RegExp(`\\n${MARK},510`));
  for (const [place, detail] of [
    [inCell("csv", "A2", 6, 99), "place_absent"],
    [inCell("csv", "A2", 6, 7), "place_empty"],
    [{ ...cells("csv", "A2:B2"), chars: [0, 1] } as Place, "place_kind"],
  ] as const)
    assert.equal(refused(await redactFile(utf8(table), [place], as("text/csv"))), `place_unknown/${detail}/0`);
});

test("a cell's words in another cell are named by that cell", async () => {
  const no = await redactFile(utf8(`${table}"Peter Marsh / Marsh, Peter",,\n`), [cells("csv", "A2")], as("text/csv"));
  assert.ok(!no.ok && no.detail === "still_shown");
  assert.deepEqual(
    no.shownAt.map((e) => e.kind === "sheet-cell" && e.cell),
    ["A4"],
  );
});

test("a cell that writes a removed one with escapes or references refuses the copy", async () => {
  for (const again of ["Peter\\u0020Marsh", "Peter&#32;Marsh", "<i>P</i>eter Marsh"]) {
    const no = await redactFile(utf8(`a,b\nPeter Marsh,1\nx,${again}\n`), [cells("csv", "A2")], as("text/csv"));
    assert.equal(refused(no), "removal_unproven/still_hidden/null", again);
  }
});

test("a copy that does not read back as the file did is not given", async () => {
  // Without its first row the table reads as one of commas.
  const file = utf8('x,y|1,5|1,5\nlonger words|1,5|b;c\nb;c|a|"s,t"');
  const no = await redactFile(file, [cells("csv", "A1:B1")], as("text/csv"));
  assert.equal(refused(no), "removal_unproven/copy_differs/null");
});

test("a place a text does not have is refused", async () => {
  const refusals: readonly (readonly [Place, string, string])[] = [
    [cells("csv", "B3"), "text/csv", "place_empty"],
    [cells("csv", "A9"), "text/csv", "place_absent"],
    [cells("Sheet1", "A1"), "text/csv", "place_absent"],
    [para(0), "text/csv", "place_kind"],
    [{ at: "area", page: 0, box: [0, 0, 1, 1] }, "text/csv", "place_kind"],
    [{ at: "metadata", field: "Author" }, "text/plain", "place_absent"],
    [para(7), "text/plain", "place_absent"],
    [{ at: "extent", extent: { kind: "document", ref: "all" } }, "text/plain", "place_kind"],
  ];
  for (const [place, type, detail] of refusals)
    assert.equal(
      refused(await redactFile(utf8(table), [place], as(type))),
      `place_unknown/${detail}/0`,
      JSON.stringify(place),
    );
});

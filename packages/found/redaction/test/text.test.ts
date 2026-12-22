import assert from "node:assert/strict";
import { test } from "node:test";
import { type Place, redactFile } from "../contract.ts";
import { bytesOf, cells, copied, MARK, para, refused, textOf, utf8 } from "./support.ts";

const as = (declaredType: string) => ({ declaredType });

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a plain text loses the characters named and keeps every other, its line ends included", async () => {
  const file = utf8("First paragraph\r\nsecond line of it\r\n\r\nPhone: 510-555-0147 call\r\n\r\nEnd.");
  const some = copied(await redactFile(file, [para(1, [7, 19])]));
  assert.equal(textOf(some.bytes), `First paragraph\r\nsecond line of it\r\n\r\nPhone: ${MARK} call\r\n\r\nEnd.`);
  assert.equal(some.mediaType, "text/plain");
  const all = copied(await redactFile(file, [para(0)]));
  assert.equal(textOf(all.bytes), `${MARK}\r\n\r\nPhone: 510-555-0147 call\r\n\r\nEnd.`);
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
  assert.deepEqual([...r.leftOut].sort(), ["hidden_words", "links"]);
});

test("a name in a page's menu, which has no place to be marked by, refuses the copy", async () => {
  const no = await redactFile(utf8(page.replace("Home", "Maria Gonzalez")), [para(1, [9, 23])], as("text/html"));
  assert.equal(refused(no), "removal_unproven/still_hidden/null");
});

const table = 'name,phone,note\n"Marsh, Peter",510-555-0147,"he said ""no"""\nLee,,x\n';

test("a delimited file's cells go with their quotes, and every other cell keeps its place", async () => {
  const r = copied(await redactFile(utf8(table), [cells("csv", "A2:A2"), cells("csv", "C2:C3")], as("text/csv")));
  assert.equal(textOf(r.bytes), `name,phone,note\n${MARK},510-555-0147,${MARK}\nLee,,${MARK}\n`);
  assert.equal(r.mediaType, "text/csv");
  // "x" alone is too short to be told from chance.
  assert.deepEqual(r.unsought, [1]);
});

test("a cell's words in another cell are named by that cell", async () => {
  const no = await redactFile(utf8(`${table}"Peter Marsh / Marsh, Peter",,\n`), [cells("csv", "A2")], as("text/csv"));
  assert.ok(!no.ok && no.detail === "still_shown");
  assert.deepEqual(
    no.shownAt.map((e) => e.kind === "sheet-cell" && e.cell),
    ["A4"],
  );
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

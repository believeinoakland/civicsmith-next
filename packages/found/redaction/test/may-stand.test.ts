// The places whose words may stand elsewhere where a reader sees them (`mayStand`), and nowhere else.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Place, redactFile } from "../contract.ts";
import {
  area,
  cells,
  changed,
  copied,
  fixture,
  holds,
  line,
  MARK,
  pages,
  para,
  refused,
  textOf,
  unzip,
  utf8,
} from "./support.ts";

const HIDDEN = "removal_unproven/still_hidden/null";
const SHOWN = "removal_unproven/still_shown/null";
const FIRST = { mayStand: [0] };

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("the pieces of one address are looked for together: a street's name alone may stand, the address may not", async () => {
  const piece = (cell: string, to: number): Place => ({
    at: "extent",
    extent: { kind: "sheet-cell", ref: `csv!${cell}`, sheet: "csv", cell },
    chars: [0, to],
  });
  const csv = (note: string) =>
    utf8(`No,Street,Unit,Note\n1234,"Main, Oakland",Apt 4,x\n77,Main contractor,Apt 4,${note}\n`);
  const pieces = [piece("A2", 4), piece("B2", 4), piece("C2", 5)];
  const make = (note: string, together?: number[][]) =>
    redactFile(csv(note), pieces, { declaredType: "text/csv", ...(together ? { together } : {}) });
  assert.equal(refused(await make("x")), SHOWN);
  const r = copied(await make("Main hall", [[0, 1, 2]]));
  // What of it is a house number and its street is told by itself, though the unit isn't there.
  assert.equal(refused(await make("at 1234 MAIN", [[0, 1, 2]])), SHOWN);
  assert.equal(textOf(r.bytes).split("\n")[1], `${MARK},"${MARK}, Oakland",${MARK},x`);
  assert.deepEqual(r.unsought, []);
  // A piece that is a thing by itself too is looked for by itself, and so are those of which one says several things.
  assert.equal(refused(await make("Main hall", [[0, 1, 2], [1]])), SHOWN);
  const two = [piece("A2", 4), cells("csv", "B2:C2")];
  assert.equal(refused(await redactFile(csv("x"), two, { declaredType: "text/csv", together: [[0, 1]] })), SHOWN);
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("words that may stand stay where a reader sees them, and the same words taken out by another place may not", async () => {
  const csv = utf8("First,Last,Race\nJames,Black,Black\nMaria,White,White\n");
  const type = { declaredType: "text/csv" };
  const last = cells("csv", "B2:B3");
  assert.equal(refused(await redactFile(csv, [last], type)), SHOWN);
  const r = copied(await redactFile(csv, [last], { ...type, ...FIRST }));
  assert.equal(textOf(r.bytes), `First,Last,Race\nJames,${MARK},Black\nMaria,${MARK},White\n`);
  assert.deepEqual([r.stillShown, r.unsought], [[], []]);
  // By another place, by an index of none, and beside words that nobody let stand.
  const each = [cells("csv", "B2"), cells("csv", "B3")];
  for (const mayStand of [[0], [1], [2], []])
    assert.equal(refused(await redactFile(csv, each, { ...type, mayStand })), SHOWN, mayStand.join());
  const twice = utf8("First,Last,Race\nJames,Black,Black\nMaria,Black,White\n");
  assert.equal(refused(await redactFile(twice, each, { ...type, ...FIRST })), SHOWN);
  const both = copied(await redactFile(csv, each, { ...type, shownElsewhere: "allow", mayStand: [0] }));
  assert.deepEqual(
    both.stillShown.map((e) => e.kind === "sheet-cell" && e.cell),
    ["C3"],
  );
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("words that may stand are looked for in every hidden part: emptied there, or the copy refused", async () => {
  const [report, name] = [fixture("report.docx"), para(1, [26, 45])];
  const file = changed(report, {
    "word/header1.xml": (s) => s.replace("City of Oakland", "On Maria Gonzalez Ruiz"),
    "docProps/core.xml": (s) => s.replace("Report on 12 Elm Street", "On Maria Gonzalez Ruiz"),
  });
  const r = copied(await redactFile(file, [name], FIRST));
  const parts = Object.entries(unzip(r.bytes)).filter(([, data]) => /Maria/.test(textOf(data)));
  assert.deepEqual(
    parts.map(([part]) => part),
    ["word/header1.xml"],
  );
  assert.ok(r.leftOut.includes("hidden_words"));

  // A cell that states them beside what it shows, though another cell shows them.
  const row = (c: string) =>
    changed(fixture("payments.xlsx"), {
      "xl/worksheets/sheet2.xml": (s) => s.replace("</sheetData>", `<row r="50">${c}</row></sheetData>`),
    });
  const again = '<c r="B50" t="inlineStr"><is><t>Maria Gonzalez</t></is></c>';
  const cell = [cells("Payments", "A2")];
  copied(await redactFile(row(again), cell, FIRST));
  const beside = '<c r="A50"><v>5</v><is><t>To Maria Gonzalez, 12 May</t></is></c>';
  assert.equal(refused(await redactFile(row(beside + again), cell, FIRST)), HIDDEN);

  // Out of sight a remark or a deletion is no place for them, and is told where the caller allows that.
  const deleted = changed(report, {
    "word/document.xml": (s) =>
      s.replace(
        "<w:sectPr",
        '<w:p><w:del w:id="9" w:author="A"><w:r><w:delText>Maria Gonzalez Ruiz</w:delText></w:r></w:del></w:p><w:sectPr',
      ),
  });
  const remark =
    '<comments xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><authors><author/></authors><commentList>' +
    '<comment ref="A1" authorId="0"><text><t>Maria Gonzalez again</t></text></comment></commentList></comments>';
  const noted = changed(fixture("payments.xlsx"), { "xl/comments1.xml": () => remark });
  for (const [aside, at] of [
    [deleted, [name]],
    [noted, cell],
  ] as const) {
    assert.equal(refused(await redactFile(aside, at, FIRST)), SHOWN);
    const told = copied(await redactFile(aside, at, { shownElsewhere: "allow", ...FIRST }));
    assert.equal(told.stillShown.length, 1);
  }

  // One that no sheet names, whose words are in two runs, is shown to nobody.
  const runs = remark.replace("<t>Maria Gonzalez again</t>", "<r><t>Mar</t></r><r><t>ia Gonzalez</t></r>");
  const loose = copied(await redactFile(changed(fixture("payments.xlsx"), { "xl/comments9.xml": runs }), cell, FIRST));
  assert.doesNotMatch(holds(loose.bytes), /ia Gonzalez/);

  // Of a text what is written by codes, and of a web page what its menu says, whatever its passages show.
  const json = utf8('{"name": "Zoë Quick",\n\n"again": "Zoë Quick",\n\n"coded": "Zo\\u00eb Quick"}');
  // One that stands less often once the codes are undone excuses no other.
  const csv = utf8('Last,Race\nJane Doering,x\nBlack,Black\n\\black\\black,"Jane D\\u006fering"\n');
  const two = [cells("csv", "A3"), cells("csv", "A2")];
  assert.equal(refused(await redactFile(csv, two, { declaredType: "text/csv", ...FIRST })), HIDDEN);
  const zoe = [para(0, [10, 19])];
  assert.equal(refused(await redactFile(json, zoe, { declaredType: "application/json", ...FIRST })), HIDDEN);
  const page = (menu: string, title: string) =>
    utf8(
      `<!doctype html><html><head><title>${title}</title></head><body><nav><a href="/x">${menu}</a></nav><main>` +
        "<p>The first is Maria Gonzalez, who applied for a permit in May.</p>" +
        "<p>The second is Maria Gonzalez again, as the clerk wrote it down.</p></main></body></html>",
    );
  const maria = [para(0, [13, 27])];
  const shown = copied(await redactFile(page("Home", "On Maria Gonzalez"), maria, FIRST));
  assert.equal(textOf(shown.bytes).match(/Maria Gonzalez/g)?.length, 1);
  assert.equal(refused(await redactFile(page("On Maria Gonzalez", "Permits"), maria, FIRST)), HIDDEN);

  // What an element of the page hides is out of sight, and what stands beside it in the same passage isn't.
  const third = (inside: string) =>
    utf8(
      textOf(page("Home", "Permits"))
        .replace("</main>", `${inside}</main>`)
        .replace("The second is Maria Gonzalez", "It is she"),
    );
  const came = "Then came Maria Gonzalez again to the counter in June.";
  for (const inside of [
    `<p hidden>${came}</p>`,
    `<div style="color: red; Display : none"><p>${came}</p></div>`,
    `<p>Then came another to the counter in June. <span style="visibility:hidden">Maria Gonzalez</span></p>`,
    `<noscript><p>${came}</p></noscript>`,
  ]) {
    assert.equal(refused(await redactFile(third(inside), maria, FIRST)), SHOWN, inside);
    const told = copied(await redactFile(third(inside), maria, { shownElsewhere: "allow", ...FIRST }));
    assert.equal(told.stillShown.length, 1, inside);
  }
  const besideIt = third(`<p>${came} <span hidden>Nobody else</span></p>`);
  assert.deepEqual(copied(await redactFile(besideIt, maria, FIRST)).stillShown, []);

  // A PDF's properties, beside a page that shows them.
  const said = line(100, 700, "Name: Maria Gonzalez, clerk");
  const pdf = pages(
    [{ content: said }, { content: said }],
    { 100: "<</Author (Maria Gonzalez) /Subject (Kept)>>" },
    "",
    "/Info 100 0 R",
  );
  const there = [area(0, 132.5, 91, 202, 103)];
  assert.equal(refused(await redactFile(pdf, there)), SHOWN);
  const cut = copied(await redactFile(pdf, there, FIRST));
  assert.match(holds(cut.bytes), /\(Name: Maria Gonzalez, clerk\) Tj/);
  assert.doesNotMatch(holds(cut.bytes), /Author \(Maria/);
  assert.ok(cut.leftOut.includes("hidden_words"));
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a list of thousands of names is looked through in one pass, and a name of it is found wherever it stands", async () => {
  const count = 6000;
  const name = (i: number) =>
    [...String(i).padStart(5, "0")].map((d) => "bdfgklmnpr"[Number(d)]! + "aeiou"[Number(d) % 5]!).join("");
  const rows = Array.from({ length: count }, (_, i) => `${name(i)},${name(i + count)},Black,denied`);
  const file = (...more: readonly string[]) => utf8(`Last,First,Race,Outcome\n${[...rows, ...more].join("\n")}\n`);
  const [names, type] = [[cells("csv", `A2:B${count + 1}`)], { declaredType: "text/csv" }];
  copied(await redactFile(file(), names, type));
  // By itself, by its codes, and within a longer word, where it is another.
  const [shown, coded] = [name(5000), name(7000).replace("b", "\\u0062")];
  const no = await redactFile(file(`,,Black,for ${shown}`), names, type);
  assert.deepEqual([refused(no), !no.ok && no.shownAt.map((e) => e.ref)], [SHOWN, [`csv!D${count + 2}`]]);
  copied(await redactFile(file(`,,Black,for ${shown}`), names, { ...type, ...FIRST }));
  assert.equal(refused(await redactFile(file(`,,Black,for ${coded}`), names, { ...type, ...FIRST })), HIDDEN);
  copied(await redactFile(file(`,,Black,for x${shown}`), names, type));
  // The same letters taken out in one word and in two are found wherever either would be.
  const runOn = utf8("Name,Note\nMary Anne,xMaryAnnex\nMaryAnne,\n");
  assert.equal(refused(await redactFile(runOn, [cells("csv", "A2:A3")], type)), SHOWN);
});

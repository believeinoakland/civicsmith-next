// Documents of more changes, links, boxes, notes and tables than are held at once, read whole by pieces in the memory a
// Worker has.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";
import * as D from "./support/doc.ts";
import { DOCX_MAIN, opc } from "./support/files.ts";
import { odf } from "./support/odf.ts";
import { readMany, times } from "./support/pieces.ts";
import { REL, rels } from "./support/zip.ts";

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a Word document of more changes, links, boxes, tables and comments than are held at once is read whole", async () => {
  const COUNT = 40_000;
  const signed = 'w:author="A Clerk" w:date="2024-01-01T00:00:00Z"';
  const run = (words: string): string => `<w:r><w:t>${words}</w:t></w:r>`;
  const body = times(COUNT, (n) =>
    [
      `<w:p><w:bookmarkStart w:name="b${n}"/><w:ins ${signed}>${run(`added ${n}`)}</w:ins>`,
      `<w:del ${signed}><w:r><w:delText>struck ${n}</w:delText></w:r></w:del>`,
      `<w:hyperlink w:anchor="b${COUNT - 1 - n}">${run("there")}</w:hyperlink>`,
      `<w:r><w:pict><w:txbxContent><w:p>${run(`boxed ${n}`)}</w:p></w:txbxContent></w:pict></w:r>`,
      `<w:r><w:commentReference w:id="${n}"/></w:r></w:p>`,
      `<w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>`,
    ].join(""),
  );
  const comments = times(COUNT, (n) => `<w:comment w:id="${n}" ${signed}><w:p>${run(`said ${n}`)}</w:p></w:comment>`);
  const relationship = `<Relationship Id="c" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>`;
  const bytes = opc(
    DOCX_MAIN,
    "word/document.xml",
    [
      { name: "word/comments.xml", data: `<w:comments ${W}>${comments}</w:comments>` },
      {
        name: "word/_rels/document.xml.rels",
        data: `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relationship}</Relationships>`,
      },
    ],
    `<w:document ${W}><w:body>${body}</w:body></w:document>`,
  );
  const { kinds, beside } = await readMany(bytes, "docx");
  assert.deepEqual(kinds, { body: COUNT, "tracked-deletion": COUNT, "text-box": COUNT, comment: COUNT });
  const { items, end } = beside;
  assert.deepEqual([items.tables, items.links, items.envelope], [COUNT, COUNT, 3 * COUNT]);
  assert.deepEqual([end.facts.tables, end.facts.paragraphs], [COUNT, 3 * COUNT]);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a Word document from before 2007 of more changes and links than are held at once is read whole", async () => {
  const COUNT = 105_000;
  const struck = D.deletedBy(0, D.time(2001, 2, 3, 4, 5));
  const { bytes } = D.doc({
    stories: {
      body: Array.from({ length: COUNT }, (_, n) =>
        D.p([`struck ${n}`, struck], `\u0013 HYPERLINK "http://x.org/${n}" \u0014there\u0015`),
      ),
    },
  });
  const { kinds, beside } = await readMany(bytes, "doc");
  assert.deepEqual(kinds, { body: COUNT, "tracked-deletion": COUNT });
  assert.deepEqual([beside.items.links, beside.items.envelope], [COUNT, COUNT]);
  assert.equal(beside.end.facts.tables, 0);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("an OpenDocument text of more changes, links, boxes, tables and notes than are held at once is read whole", async () => {
  const COUNT = 20_000;
  const by = "<dc:creator>A Clerk</dc:creator><dc:date>2024-01-01T00:00:00</dc:date>";
  const changed = (id: string, what: string): string =>
    `<text:changed-region text:id="${id}">${what}</text:changed-region>`;
  const info = `<office:change-info>${by}</office:change-info>`;
  const declared = times(COUNT, (n) =>
    [
      changed(`d${n}`, `<text:deletion>${info}<text:p>struck ${n}</text:p></text:deletion>`),
      changed(`i${n}`, `<text:insertion>${info}</text:insertion>`),
    ].join(""),
  );
  const body = times(COUNT, (n) =>
    [
      `<text:p><text:bookmark text:name="b${n}"/>said ${n}<text:change text:change-id="d${n}"/>`,
      `<text:change-start text:change-id="i${n}"/>added ${n}<text:change-end text:change-id="i${n}"/>`,
      `<text:a xlink:href="#b${COUNT - 1 - n}">there</text:a>`,
      `<text:note text:note-class="footnote"><text:note-body><text:p>noted ${n}</text:p></text:note-body></text:note>`,
      `<office:annotation>${by}<text:p>remarked ${n}</text:p></office:annotation></text:p>`,
      `<draw:frame><draw:text-box><text:p>boxed ${n}</text:p></draw:text-box></draw:frame>`,
      "<table:table><table:table-row><table:table-cell/></table:table-row></table:table>",
    ].join(""),
  );
  // One that no mark places is a deletion of the document all the same.
  const lost = changed("lost", `<text:deletion>${info}<text:p>unplaced</text:p></text:deletion>`);
  const bytes = odf("odt", `<text:tracked-changes>${declared}${lost}</text:tracked-changes>${body}`);
  const { kinds, beside } = await readMany(bytes, "odt", 1);
  assert.deepEqual(kinds, {
    body: COUNT,
    footnote: COUNT,
    comment: COUNT,
    "tracked-deletion": COUNT + 1,
    "text-box": COUNT,
  });
  const { items, end } = beside;
  assert.deepEqual([items.tables, items.links, items.envelope], [COUNT, COUNT, 3 * COUNT + 1]);
  assert.deepEqual([end.facts.tables, end.facts.paragraphs], [COUNT, 2 * COUNT]);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("an OpenDocument deck of more notes, comments and links than are held at once is read whole", async () => {
  const COUNT = 40_000;
  const slides = times(COUNT, (n) =>
    [
      `<draw:page draw:name="p${n}"><draw:frame><draw:text-box><text:p>said ${n}`,
      `<text:a xlink:href="#p${COUNT - 1 - n}">there</text:a></text:p></draw:text-box></draw:frame>`,
      `<office:annotation><text:p>remarked ${n}</text:p></office:annotation>`,
      `<presentation:notes><draw:frame><draw:text-box><text:p>noted ${n}</text:p></draw:text-box></draw:frame></presentation:notes></draw:page>`,
    ].join(""),
  );
  const { kinds, beside } = await readMany(odf("odp", slides), "odp");
  assert.deepEqual(kinds, { "text-box": COUNT, "speaker-note": COUNT, comment: COUNT });
  assert.deepEqual([beside.items.links, beside.items.envelope], [COUNT, 2 * COUNT]);
  assert.equal(beside.end.facts.slides, COUNT);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("notes of more than are held at once each hang at their mark, and a piece is the same in a new opening", async () => {
  const COUNT = 170_000;
  const body = times(COUNT, (n) => `<w:p><w:r><w:t>said</w:t><w:footnoteReference w:id="${n}"/></w:r></w:p>`);
  const notes = times(COUNT, (n) => `<w:footnote w:id="${n}"><w:p><w:r><w:t>noted ${n}</w:t></w:r></w:p></w:footnote>`);
  const parts = [
    { name: "word/footnotes.xml", data: `<w:footnotes ${W}>${notes}</w:footnotes>` },
    {
      name: "word/_rels/document.xml.rels",
      data: rels([{ id: "n", type: `${REL}/footnotes`, target: "footnotes.xml" }]),
    },
  ];
  const bytes = opc(DOCX_MAIN, "word/document.xml", parts, `<w:document ${W}><w:body>${body}</w:body></w:document>`);
  const opened = async (): Promise<C.OpenedDocument> => {
    const doc = await C.openDocument(bytes, "docx");
    assert.ok(doc.ok);
    return doc;
  };
  const doc = await opened();
  let met = 0;
  let last: { readonly cursor: C.UnitsCursor; readonly after: C.UnitsPiece } | null = null;
  for (let cursor: C.UnitsCursor | null = null; ; ) {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
    assert.ok(piece.ok);
    for (const u of piece.units) {
      if (u.kind !== "footnote") continue;
      const wanted = [`noted ${met}`, `footnote ${met}`, `¶${met + 1}`];
      if (`${[u.text, u.place.ref, u.anchor?.ref]}` !== `${wanted}`)
        assert.deepEqual([u.text, u.place, u.anchor], wanted);
      met++;
    }
    if (piece.next === null) break;
    if (cursor !== null) last = { cursor, after: piece };
    cursor = piece.next;
  }
  assert.equal(met, COUNT);
  assert.ok(last !== null);
  assert.deepEqual(await (await opened()).units(last.cursor), last.after);

  // One of the structure's is none of the units', nor another document's.
  const beside = await doc.structurePiece(null);
  assert.ok(beside.ok && beside.end !== null && beside.next === null);
  assert.deepEqual(await doc.structurePiece(last.cursor as string as C.StructureCursor), {
    ok: false,
    code: "cursor-differs",
    detail: null,
  });
});

test("a structure in small pieces is the whole of it, list by list, in a new opening for each piece", async () => {
  const run = (words: string): string => `<w:r><w:t>${words}</w:t></w:r>`;
  const body = times(5, (n) =>
    [
      `<w:p><w:bookmarkStart w:name="b${n}"/><w:ins w:author="A">${run(`added ${n}`)}</w:ins>`,
      `<w:hyperlink w:anchor="b${4 - n}">${run("there")}</w:hyperlink></w:p><w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>`,
    ].join(""),
  );
  const bytes = opc(DOCX_MAIN, "word/document.xml", [], `<w:document ${W}><w:body>${body}</w:body></w:document>`);
  const opened = async (): Promise<C.OpenedDocument> => {
    const doc = await C.openDocument(bytes, "docx");
    assert.ok(doc.ok);
    return doc;
  };
  const whole = await (await opened()).structure();
  assert.ok(whole.ok);
  for (const budget of [{ units: 1 }, { units: 4 }, { bytes: 8 }, { units: 0 }]) {
    const lists: Record<string, unknown[]> = {};
    let end: C.StructureEnd | null = null;
    let pieces = 0;
    for (let cursor: C.StructureCursor | null = null; end === null; pieces++) {
      const piece: C.StructurePiece | C.DocumentRefusal = await (await opened()).structurePiece(cursor, budget);
      assert.ok(piece.ok);
      for (const [name, items] of Object.entries(piece.lists)) lists[name] = [...(lists[name] ?? []), ...items];
      ({ next: cursor, end } = piece);
    }
    assert.ok(pieces > 3);
    const { facts, properties, imagesWhy, ok: _, ...told }: C.DocumentStructure = whole;
    assert.deepEqual(lists, told);
    assert.deepEqual(end, { facts, properties, imagesWhy, unestablished: [] });
  }
  // A text establishes no table, and says so at the end.
  const text = await C.openDocument(new TextEncoder().encode("one\n\ntwo"), "text");
  assert.ok(text.ok);
  const [piece, all] = [await text.structurePiece(null), await text.structure()];
  assert.ok(piece.ok && all.ok);
  assert.deepEqual(
    piece.end?.unestablished,
    (["tables", "images", "links", "active"] as const).filter((name) => all[name] === null),
  );
});

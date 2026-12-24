// What an OpenDocument package holds beside its text, the same for a text and a deck.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { served } from "./support/files.ts";
import { contentXml, FLAVOURS, type Flavour, metaXml, odf, readOdf, type Spec, unread } from "./support/odf.ts";
import { enc } from "./support/zip.ts";

const structureOf = async (f: Flavour, o: Spec = {}, body = ""): Promise<C.DocumentStructure> =>
  (await readOdf(f, odf(f, body, o))).structure;
const sha = (data: string): string => createHash("sha256").update(enc(data)).digest("hex");
const members = (data: Readonly<Record<string, string>>) =>
  Object.entries(data).map(([name, d]) => ({ name, data: d }));
const noted = (part: string, code: C.UnreadCode, detail: C.Unread["detail"]): C.Unread =>
  // Of the styles' part, which holds the headers' words, some may be lost; of the manifest and the properties, none.
  // Of the styles' part no unit is, whatever refused it; and the properties may name a page to go on to.
  unread(code, {
    ...(part === "styles.xml" ? { apart: true } : { textLost: false }),
    ...(part === "meta.xml" && detail !== "part-absent" ? { misses: ["active"] } : {}),
    part,
    detail,
  });
const listener = (event: string): string =>
  `<script:event-listener script:language="ooo:script" script:event-name="${event}" xlink:href="vnd.sun.star.script:Standard.M.Main?language=Basic"/>`;

// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("the properties are read by what they mean, the author never the last editor, each null where the file omits it", async () => {
  const meta = metaXml({
    "meta:initial-creator": "First Author",
    "dc:creator": "Last Editor",
    "meta:creation-date": "2026-01-01T00:00:00",
    "dc:date": "2026-02-02T00:00:00",
    "dc:title": "A &amp; B  budget",
    "meta:editing-cycles": " 7 ",
    "dc:description": "not given",
  });
  for (const f of FLAVOURS) {
    const { head, structure } = await readOdf(f, odf(f, "", { meta }));
    assert.deepEqual(structure.properties, {
      creator: "First Author",
      lastModifiedBy: "Last Editor",
      created: "2026-01-01T00:00:00",
      modified: "2026-02-02T00:00:00",
      title: "A & B  budget",
      revision: " 7 ",
    });
    assert.equal(head.title, "A & B budget");
    assert.deepEqual(structure.unread, []);
    const sparse = await structureOf(f, { meta: metaXml({ "dc:title": "" }) });
    const none = { creator: null, lastModifiedBy: null, created: null, modified: null, title: null, revision: null };
    assert.deepEqual(sparse.properties, none);
  }
});

// canon:66ax1y — What an OpenDocument reader does not open, stated
test("properties and a manifest that are absent or cannot be read are stated, and the text is read", async () => {
  const cases: readonly (readonly [Spec, C.Unread])[] = [
    [{ meta: null }, noted("meta.xml", "properties-unread", "part-absent")],
    [{ meta: "<not-meta/>" }, noted("meta.xml", "properties-unread", null)],
    [{ meta: metaXml({ "dc:title": "&#xD800;" }) }, noted("meta.xml", "properties-unread", null)],
    [{ broken: ["meta.xml"] }, noted("meta.xml", "properties-unread", "size-mismatch")],
    [
      { meta: metaXml({ "dc:title": "x".repeat(readBounds.office.structural_part_bytes.standard) }) },
      noted("meta.xml", "properties-unread", "over-limit"),
    ],
    [{ listed: [{ encrypted: "meta.xml" }] }, noted("meta.xml", "properties-unread", "member-encrypted")],
    [
      {
        manifest: `<manifest:manifest>${" ".repeat(readBounds.office.structural_part_bytes.standard)}</manifest:manifest>`,
      },
      noted("META-INF/manifest.xml", "links-unread", "over-limit"),
    ],
    [{ manifest: "<nothing/>" }, noted("META-INF/manifest.xml", "links-unread", null)],
    [{ broken: ["META-INF/manifest.xml"] }, noted("META-INF/manifest.xml", "links-unread", "size-mismatch")],
  ];
  for (const [spec, want] of cases) {
    const bytes = odf("odt", "<text:p>words</text:p>", spec);
    const { piece, structure } = await readOdf("odt", bytes);
    assert.deepEqual(structure.unread, [want]);
    assert.equal(structure.properties === null, want.code === "properties-unread");
    // Properties not looked into may name a page to go on to.
    const looked = want.code !== "properties-unread" || want.detail === "part-absent";
    assert.deepEqual(
      structure.active,
      looked ? [] : [{ kind: "unread", part: "meta.xml", code: want.detail ?? "part-malformed" }],
    );
    assert.deepEqual(
      piece.units.map((u) => u.text),
      ["words"],
    );
  }
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("each embedded file is a link by its hash, the document's own parts, pictures and fonts none, and a failure is stated", async () => {
  const data = {
    "Object 1/content.xml": "<office:document-content>chart</office:document-content>",
    "Object 1/styles.xml": "<styles/>",
    "ObjectReplacements/Object 1": "likeness",
    "blob.bin": "OLE blob",
    "Pictures/image.png": "PNG bytes",
    "Pictures/legacy.svm": "SVM bytes",
    "Fonts/font1.ttf": "font one",
    "Fonts/font2.ttf": "font two, named nowhere",
    "Thumbnails/thumbnail.png": "thumb",
    "Configurations2/accelerator/current.xml": "<x/>",
    "settings.xml": "<s/>",
    "manifest.rdf": "<rdf/>",
    "layout-cache": "machinery",
    "Basic/Standard/M.xml": "Sub Main",
    "secret.bin": "ciphertext",
    "unlisted.bin": "not in the manifest",
    "short.bin": "cut",
  };
  const listed = Object.keys(data).filter((n) => n !== "secret.bin" && n !== "unlisted.bin");
  const styles = `<style:font-face style:name="F1"><svg:font-face-src><svg:font-face-uri xlink:href="Fonts/font1.ttf"/></svg:font-face-src></style:font-face>`;
  const spec = { styles, extra: members(data), broken: ["short.bin"] };
  const at = {
    odt: ["<text:p>", "</text:p>", { kind: "doc-para", ref: "¶1", para: 0 }],
    odp: ["<draw:page>", "</draw:page>", { kind: "slide-shape", ref: "slide 1", slide: 1, shape: 0 }],
  } as const;
  for (const f of FLAVOURS) {
    const [open, close, place] = at[f];
    const body = `${open}<draw:frame><draw:object xlink:href="./Object 1"/><draw:image xlink:href="./ObjectReplacements/Object 1"/></draw:frame>${close}`;
    const { links } = await structureOf(
      f,
      { ...spec, listed: [...listed, "Object 1/", "blob.bin", "missing.bin", { encrypted: "secret.bin" }] },
      body,
    );
    const intra = (part: keyof typeof data, from: object | null = null): object => ({
      partition: "intra",
      sha256: sha(data[part]),
      part,
      name: part.slice(part.lastIndexOf("/") + 1),
      from,
    });
    const lost = (why: string, target: string): object => ({ partition: "undetermined", why, target, from: null });
    assert.deepEqual(links, [
      intra("Object 1/content.xml", place),
      intra("Object 1/styles.xml", place),
      intra("ObjectReplacements/Object 1", place),
      intra("blob.bin"),
      intra("Pictures/legacy.svm"),
      intra("Fonts/font2.ttf"),
      lost("embedded-unreadable", "short.bin"),
      lost("target-absent", "missing.bin"),
      lost("embedded-unreadable", "secret.bin"),
      intra("unlisted.bin"),
    ]);
  }
});

test("an embedded object's text is stated as not opened, where it is drawn, and one that is not there as absent", async () => {
  const draw = (tag: string, href: string): string => `<draw:frame><draw:${tag} xlink:href="${href}"/></draw:frame>`;
  const extra = members({ "Object 1/content.xml": "<x/>", "Object 2": "OLE", "Object 3/content.xml": "<x/>" });
  const at = (para: number): C.Unread["at"] => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
  const { piece } = await readOdf(
    "odt",
    odf(
      "odt",
      `<text:p>${draw("object", "./Object 1")}</text:p><text:p>${draw("object-ole", "./Object 2")}${draw("object", "./Object 9")}${draw("object", "https://example.org/o")}</text:p>`,
      { extra },
    ),
  );
  assert.deepEqual(piece.unread, [
    unread("part-not-opened", { part: "Object 1/content.xml", at: at(0) }),
    unread("part-not-opened", { part: "Object 3/content.xml" }),
    unread("part-not-opened", { part: "Object 2", at: at(1) }),
    unread("part-unreadable", { part: "Object 9", at: at(1), detail: "part-absent" }),
  ]);
});

test("an object is placed where it is first drawn, however each drawing spells its name, a header among the places", async () => {
  const draw = (href: string): string =>
    `<text:p><draw:frame><draw:object xlink:href="${href}"/></draw:frame></text:p>`;
  const extra = members({ "Object 1/content.xml": "<x/>", "Object 2/content.xml": "<x/>" });
  const { piece, structure } = await readOdf(
    "odt",
    odf("odt", draw("./Object 1") + draw("Object 1"), {
      extra,
      master: `<style:master-page style:name="S"><style:header>${draw("./Object 2")}</style:header></style:master-page>`,
    }),
  );
  const places = [
    { kind: "doc-para", ref: "¶1", para: 0 },
    { kind: "doc-part", ref: "S (header)", part: "styles.xml", element: "S (header)" },
  ];
  assert.deepEqual(
    piece.unread.map((u) => u.at),
    places,
  );
  assert.deepEqual(
    structure.links?.map((l) => l.from),
    places,
  );
});

// canon:2c79mb — Every link is put in one of four partitions
test("a link to a file of the package is that file by its hash, from where the link stands, and the file is listed once", async () => {
  const a = (href: string): string => `<text:p><text:a xlink:href="${href}">w</text:a></text:p>`;
  const hrefs = ["./attach%20one.pdf#page=2", "attach one.pdf", "Pictures/p.png", "secret.bin", "elsewhere.pdf"];
  const extra = members({ "attach one.pdf": "pdf", "Pictures/p.png": "png", "secret.bin": "x", "other.bin": "o" });
  const { links } = await structureOf("odt", { extra, listed: [{ encrypted: "secret.bin" }] }, hrefs.map(a).join(""));
  const from = (n: number): object => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
  const intra = (part: string, data: string, at: object | null): object => ({
    partition: "intra",
    sha256: sha(data),
    part,
    name: part.slice(part.lastIndexOf("/") + 1),
    from: at,
  });
  assert.deepEqual(links, [
    intra("attach one.pdf", "pdf", from(0)),
    intra("attach one.pdf", "pdf", from(1)),
    intra("Pictures/p.png", "png", from(2)),
    { partition: "undetermined", why: "embedded-unreadable", target: "secret.bin", from: from(3) },
    { partition: "deferred", url: "elsewhere.pdf", from: from(4) },
    intra("other.bin", "o", null),
  ]);
});

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:2j973e — A container's extents have three states, and are never zero
test("the pictures are listed by their hashes, or null with why, and are among the parts a citation may name", async () => {
  const extra = members({ "Pictures/a.png": "png-a", "Pictures/b.JPG": "jpg-b", "Other/d.png": "d" });
  for (const f of FLAVOURS) {
    const { images, imagesWhy, facts } = await structureOf(f, { extra });
    assert.deepEqual(
      images?.map((i) => [i.part, i.mime, i.name]),
      [
        [sha("png-a"), "image/png", "a.png"],
        [sha("jpg-b"), "image/jpeg", "b.JPG"],
      ],
    );
    assert.equal(imagesWhy, null);
    for (const part of ["content.xml", sha("png-a")]) assert.ok(facts.parts?.includes(part));
    assert.deepEqual((await structureOf(f)).images, []);
    const lost = await structureOf(f, { extra, broken: ["Pictures/a.png"] });
    assert.deepEqual([lost.images, lost.facts.parts, lost.imagesWhy?.code], [null, null, "media-part-unreadable"]);
  }
});

const macros = (part: string): C.ActivePart => ({
  kind: "macros",
  part,
  macros: {
    parts: [part],
    modules: [],
    autoRun: [],
    suspicious: [],
    events: [],
    unread: [{ part, code: "macro-not-read" }],
  },
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:66ax1y — What an OpenDocument reader does not open, stated
test("every part that can act is listed in the package's order, and none where nothing can", async () => {
  const extra = members({
    "Basic/script-lc.xml": "<library:libraries/>",
    "Basic/Standard/Module1.xml": 'Sub Main\n  Shell("calc")\nEnd Sub',
    "Scripts/python/macro.py": "import os",
    "Dialogs/Standard/D.xml": "<dlg:window/>",
    "Object 1/content.xml": "<chart/>",
    "Object 1/Basic/m.xml": "inside an object",
    "Object 2": "OLE compound file",
    "Object 3": "no likeness names it",
    "ObjectReplacements/Object 1": "likeness",
    "ObjectReplacements/Object 2": "likeness",
    "sub/Basic/m.xml": "not the root's",
    "Pictures/p.png": "png",
  });
  for (const f of FLAVOURS) {
    assert.deepEqual((await structureOf(f, { extra: members({ "Pictures/p.png": "p" }), master: "" })).active, []);
    const { active } = await structureOf(f, {
      extra,
      content: contentXml(f, "", listener("dom:load")),
      master: listener("dom:focus"),
    });
    assert.deepEqual(active, [
      { kind: "script-event", part: "content.xml" },
      { kind: "script-event", part: "styles.xml" },
      macros("Basic/script-lc.xml"),
      macros("Basic/Standard/Module1.xml"),
      macros("Scripts/python/macro.py"),
      macros("Dialogs/Standard/D.xml"),
      { kind: "embedded-file", part: "Object 1/content.xml" },
      { kind: "embedded-file", part: "Object 1/Basic/m.xml" },
      { kind: "object", part: "Object 2" },
    ]);
  }
});

test("a script event is known by its namespace, and a commented one or another namespace's is none", async () => {
  const event = async (body: string): Promise<C.DocumentStructure["active"]> =>
    (await structureOf("odt", {}, `<text:p>${body}</text:p>`)).active;
  const bound = [{ kind: "script-event", part: "content.xml" }];
  assert.deepEqual(
    await event(
      '<s:event-listener xmlns:s="urn:oasis:names:tc:opendocument:xmlns:script:1.0" s:event-name="dom:click"/>',
    ),
    bound,
  );
  assert.deepEqual(
    await event(`<!-- ${listener("dom:load")} --><x:event-listener xmlns:x="urn:x" x:event-name="e"/>`),
    [],
  );
  assert.deepEqual(await event('<presentation:event-listener presentation:action="next-page"/>'), []);
});

// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("what a program would fetch from outside the file on opening it is listed, and a link a person follows is not", async () => {
  const { active } = await structureOf(
    "odt",
    {
      extra: members({ "Pictures/a.png": "a" }),
      meta: metaXml({}).replace(
        "<office:meta>",
        '<office:meta><meta:template xlink:href="https://from.example"/><meta:auto-reload xlink:href="https://next.example"/>',
      ),
    },
    `<text:dde-connection-decl office:name="d" office:dde-application="soffice" office:dde-topic="/tmp/x.ods" office:dde-item="A1"/>
     <text:section><text:section-source xlink:href="../other.odt"/><text:p><text:a xlink:href="https://person.example">a</text:a>
     <draw:frame><draw:image xlink:href="https://track.example/p.png"/></draw:frame><draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame><draw:frame><draw:applet draw:code="Run.class"/></draw:frame></text:p></text:section>`,
  );
  const link = (type: string, target: string): object => ({
    kind: "external",
    link: { part: "content.xml", type, target },
  });
  assert.deepEqual(active, [
    link("dde-connection-decl", "soffice|/tmp/x.ods!A1"),
    link("section-source", "../other.odt"),
    link("image", "https://track.example/p.png"),
    link("applet", "Run.class"),
    { kind: "external", link: { part: "meta.xml", type: "auto-reload", target: "https://next.example" } },
  ]);
});

test("master pages that cannot be read are stated among the units and among what can act", async () => {
  const cases: readonly (readonly [Spec, C.Unread, string])[] = [
    [{ master: "", broken: ["styles.xml"] }, noted("styles.xml", "part-unreadable", "size-mismatch"), "size-mismatch"],
    [
      { master: "", listed: [{ encrypted: "styles.xml" }] },
      noted("styles.xml", "part-unreadable", "member-encrypted"),
      "member-encrypted",
    ],
    [
      { extra: [{ name: "styles.xml", data: "not markup" }] },
      noted("styles.xml", "part-malformed", null),
      "part-malformed",
    ],
    [{ master: "&#0;" }, noted("styles.xml", "part-malformed", null), "part-malformed"],
    [
      { extra: [{ name: "styles.xml", data: '<?xml version="1.0" encoding="EBCDIC-CP-US"?><x/>' }] },
      noted("styles.xml", "part-undecodable", null),
      "part-undecodable",
    ],
  ];
  for (const f of FLAVOURS)
    for (const [spec, want, code] of cases) {
      const { piece, structure } = await readOdf(f, odf(f, "", spec));
      assert.deepEqual([piece.unread, structure.unread], [[want], [want]]);
      assert.deepEqual(structure.active, [{ kind: "unread", part: "styles.xml", code }]);
    }
});

test("a part whose bytes its encoding cannot read is read, and the characters lost are counted", async () => {
  const body = enc(contentXml("odt", "<text:p>words ######## on</text:p>"));
  const content = body.map((b) => (b === 0x23 ? 0xff : b));
  const { piece } = await readOdf("odt", odf("odt", "", { content }));
  assert.deepEqual(
    piece.units.map((u) => u.text),
    ["words \ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd on"],
  );
  assert.deepEqual(piece.unread, [unread("part-partly-decoded", { count: 8 })]);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a file whose text parts declare more than their limit is refused before any of it is read", async () => {
  const { standard, key } = readBounds.office.streamed_text_bytes;
  const small = odf("odt", "", { meta: null });
  const at = Buffer.from(small).lastIndexOf("content.xml") - 46 + 24;
  const bytes = small.slice();
  new DataView(bytes.buffer).setUint32(at, standard + 1, true);
  assert.deepEqual(await C.openDocument(bytes, "odt"), {
    ok: false,
    code: "over-limit",
    key,
    limit: standard,
    size: standard + 1,
  });
});

test("what a part beside the text would make the reader hold is counted too, and refuses the file", async () => {
  const { retained_objects, decoded_chars } = readBounds.office;
  const over = ({ key, standard }: { readonly key: string; readonly standard: number }): object => ({
    ok: false,
    code: "over-limit",
    key,
    limit: standard,
    size: standard + 1,
  });
  const meta = `<office:document-meta>${"<office:meta>".repeat(retained_objects.standard)}`;
  assert.deepEqual(await C.openDocument(odf("odt", "", { meta }), "odt"), {
    ...over(retained_objects),
    size: retained_objects.standard + 2,
  });
  const master = `<style:master-page><style:header><text:p><text:s text:c="${decoded_chars.standard}"/></text:p></style:header></style:master-page>`;
  const doc = await C.openDocument(odf("odt", "", { master }), "odt");
  assert.ok(doc.ok);
  const answer = await doc.units(null);
  assert.ok(!answer.ok && answer.code === "over-limit" && answer.key === decoded_chars.key);
});

test("a source lost at any read refuses the reading, one that comes back is read, and the host is let run", async () => {
  const bytes = odf("odt", "<text:p>a</text:p>", {
    master: "",
    listed: ["blob.bin"],
    extra: members({ "blob.bin": "b", "Pictures/a.png": "p" }),
  });
  const lost = { ok: false, code: "source-unreadable", detail: null };
  const whole = served(bytes);
  const all = await C.openDocument(whole, "odt");
  assert.ok(all.ok && (await all.units(null)).ok && (await all.structure()).ok);
  for (let good = 0; good < whole.asked.length; good++) {
    let asked = 0;
    const source = {
      size: bytes.length,
      read: async (at: number, n: number): Promise<Uint8Array> => {
        if (asked++ === good) throw new Error("lost");
        return bytes.slice(at, at + n);
      },
    };
    const doc = await C.openDocument(source, "odt");
    if (!doc.ok) {
      assert.deepEqual(doc, lost, `read ${good}`);
      continue;
    }
    const first = await doc.units(null);
    if (!first.ok) assert.deepEqual(first, lost, `read ${good}`);
    const second = await doc.units(null);
    assert.ok(second.ok && second.units.length === 1, `read ${good}`);
    const structure = await doc.structure();
    if (!structure.ok) assert.deepEqual(structure, lost, `read ${good}`);
    assert.ok((await doc.structure()).ok, `read ${good}`);
  }
  let yields = 0;
  const doc = await C.openDocument(odf("odt", "<text:p>words</text:p>".repeat(100_000)), "odt", {
    yieldNow: () => yields++,
  });
  assert.ok(doc.ok);
  yields = 0;
  assert.ok((await doc.units(null)).ok);
  assert.ok(yields > 1);
});

test("no bytes make a reader throw, and the same bytes read twice are read the same", async () => {
  let x = 38;
  const random = (n: number): number => {
    x = (Math.imul(x, 1_664_525) + 1_013_904_223) >>> 0;
    return Math.floor((x / 4_294_967_296) * n);
  };
  for (const f of FLAVOURS) {
    const body = `<text:tracked-changes><text:changed-region text:id="c"><text:deletion><text:p>d</text:p></text:deletion></text:changed-region></text:tracked-changes><draw:page><draw:g><text:p>a<text:change text:change-id="c"/><office:annotation><text:p>b</text:p></office:annotation></text:p></draw:g><presentation:notes><draw:frame><draw:text-box><text:p>n</text:p></draw:text-box></draw:frame></presentation:notes></draw:page>`;
    const xml = contentXml(f, body);
    const start = xml.indexOf("<office:body>");
    for (let k = 0; k < 150; k++) {
      // Tags moved, lost and doubled, so that anything stands in anything.
      const tags = xml.slice(start).split(/(?=<)/);
      for (let j = 0; j <= random(6); j++) {
        const [tag = ""] = tags.splice(random(tags.length), random(3));
        tags.splice(random(tags.length), 0, tag, ...(random(2) === 0 ? [tag] : []));
      }
      const bytes = odf(f, "", { content: xml.slice(0, start) + tags.join(""), master: tags.slice(2, 9).join("") });
      const answers = [];
      for (let twice = 0; twice < 2; twice++) {
        const doc = await C.openDocument(bytes, f);
        answers.push(doc.ok ? [await doc.units(null), await doc.structure()] : doc);
      }
      assert.deepEqual(answers[0], answers[1]);
      const [units] = answers[0] as readonly (C.UnitsPiece | C.DocumentRefusal)[];
      if (units !== undefined && !units.ok) assert.ok("code" in units && units.code === "part-malformed");
    }
  }
});

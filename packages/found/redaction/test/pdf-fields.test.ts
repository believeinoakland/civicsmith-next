// What a reader's program draws itself of a covered copy: a field's value, a choice, a caption, a note's words.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type LeftOut, type Place, redactFile } from "../contract.ts";
import { area, type Body, copied, holds, line, pages, refused } from "./support.ts";

/** Where the word stands that is covered. */
const WORD = area(0, 132.5, 91, 202, 103);
/** A font carried in the file, from the object `n` on. */
const carried = (n: number, more = "/Encoding /WinAnsiEncoding"): Record<number, Body> => ({
  [n]:
    `<</Type /Font /Subtype /Type1 /BaseFont /ABCDEF+ZedSerif${n} ${more} /FirstChar 0 /LastChar 255 ` +
    `/Widths [${"600 ".repeat(256)}] /FontDescriptor ${n + 1} 0 R>>`,
  [n + 1]: `<</Type /FontDescriptor /FontName /ABCDEF+ZedSerif${n} /Flags 34 /FontFile ${n + 2} 0 R>>`,
  [n + 2]: { dict: "", data: "%!PS-AdobeFont" },
});
// The fixtures' own font is object 90, with its map in 91.
const FONTS = { ...carried(110), 90: carried(110)[110]! };
const widget = (more: string): string => `<</Type /Annot /Subtype /Widget /Rect [300 300 400 320] ${more}>>`;
const field = (more: string): string => widget(`/FT /Tx /T (f) ${more}`);

interface Made {
  /** The word covered, and what else the first page says in its font. */
  readonly word?: string;
  readonly left?: string;
  /** What the form's fonts are beside that one, and what else it says. */
  readonly fonts?: string;
  readonly form?: string;
  readonly more?: Record<number, Body>;
  readonly isOnFirst?: boolean;
}
/** A form whose fields are in the font of the word covered, `/TF`: object 100 is an annotation. */
function made(annotation: string, { word = "Zoe", left = "ebra puck", ...of }: Made = {}): Uint8Array {
  const annots = { extra: `/Annots [100 0 R ${of.more?.[101] ? "101 0 R" : ""}]` };
  const first = { content: line(133, 700, word) + (left && line(100, 600, left)) };
  return pages(
    of.isOnFirst ? [{ ...first, ...annots }] : [first, { content: "", ...annots }],
    { ...FONTS, 100: annotation, ...of.more },
    `/AcroForm <</DR <</Font <</TF 90 0 R ${of.fonts ?? ""}>>>> /DA (/TF 10 Tf 0 g) ${of.form ?? ""}>>`,
    of.more?.[109] ? "/Info 109 0 R" : "",
  );
}
interface Read {
  readonly all: string;
  readonly leftOut: readonly LeftOut[];
  /** By which string an annotation says that a text is drawn, found by a word of its own. */
  readonly look: (word: string) => string | undefined;
  /** The font that the form has by a name. */
  readonly font: (name: string) => string | undefined;
}
async function copy(file: Uint8Array, place: Place = WORD): Promise<Read> {
  const { bytes, leftOut } = copied(await redactFile(file, [place]));
  const all = holds(bytes);
  const rows = all.split("\n");
  return {
    all,
    leftOut,
    look: (word) => /\/DA (\/\S+ \S+ Tf(?: \d g)?)/.exec(rows.find((row) => row.includes(word)) ?? "")?.[1],
    font: (name) => rows[rows.indexOf(`${new RegExp(`/${name} (\\d+) 0 R`).exec(all)?.[1]} 0 obj`) + 1],
  };
}
const TIMES = "<</Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding>>";
const ZEBRA = field("/V (Zebra puck)");

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a value in a font that was cut is given a reader's own font, by what is left alone: the copy is the same whichever word was covered", async () => {
  const one = await copy(made(ZEBRA));
  assert.match(one.all, /\/V Zebra puck/);
  assert.equal(one.look("Zebra puck"), "/Fn1 10 Tf 0 g");
  assert.equal(one.font("Fn1"), TIMES);
  assert.deepEqual(one.leftOut, ["fonts"]);
  assert.equal((await copy(made(ZEBRA, { word: "Joe" }))).all, one.all);
  // With every letter of it left on the page nothing is changed, whichever they were.
  const whole = await copy(made(ZEBRA, { left: "Zebra puck" }));
  assert.doesNotMatch(whole.all, /\/Fn\d/);
  assert.equal((await copy(made(ZEBRA, { left: "Zebra puck", word: "Joe" }))).all, whole.all);
});

test("whatever a program draws itself is given such a font, wherever the value, its look and the font are stated", async () => {
  const above = (more: string) => ({ 102: `<</FT /Tx /T (g) /Kids [100 0 R] ${more}>>` });
  const drawn = { 103: { dict: "/Subtype /Form /BBox [0 0 9 9]", data: "0 0 4 4 re f" } };
  const ways: Record<string, readonly [string, Made, string?]> = {
    "the font went whole": [ZEBRA, { left: "" }],
    "no blank is left": [ZEBRA, { left: "Zebra) Tj 0 -20 Td (puck" }],
    "stated by the field above": [
      widget("/Parent 102 0 R /Lang (Zebra)"),
      { more: above("/V (Zebra) /DA (/TF 8 Tf 1 g)") },
      "/Fn1 8 Tf 1 g",
    ],
    "in a font that only the field above has": [
      widget("/Parent 102 0 R /Lang (Zebra)"),
      { more: { ...above("/V (bra) /DA (/Own 8 Tf) /DR <</Font <</Own 110 0 R>>>>"), ...carried(110) } },
      "/Fn1 8 Tf",
    ],
    "drawn anew, whatever drawing it has": [
      field("/V (Zebra) /AP <</N 103 0 R>>"),
      { more: drawn, form: "/NeedAppearances true" },
    ],
    "a list's choices, none taken": [widget("/FT /Ch /T (f) /Opt [[(1) (Zebra)] (puck)]"), {}],
    "a button's caption": [widget("/FT /Btn /Ff 65536 /T (f) /MK <</CA (Zebra)>>"), {}],
    "a note": [widget("/Contents (Zebra)").replace("Widget", "FreeText"), {}],
    "a name that the form has already": [ZEBRA, { fonts: "/Fn1 90 0 R" }, "/Fn2 10 Tf 0 g"],
  };
  for (const [how, [annotation, of, look = "/Fn1 10 Tf 0 g"]] of Object.entries(ways)) {
    const r = await copy(made(annotation, of));
    assert.equal(r.look("Zebra"), look, how);
    assert.equal(r.font(/\w+/.exec(look)![0]), TIMES, how);
    assert.ok(r.leftOut.includes("fonts"), how);
  }
  // One that stands in the page's list, and not as an object of its own.
  const note = "<</Type /Annot /Subtype /FreeText /Rect [300 300 400 320] /Contents (Zebra)>>";
  const apart = `/AcroForm <</DR <</Font <</TF 90 0 R>>>> /DA (/TF 10 Tf 0 g)>>`;
  const listed = pages([{ content: line(133, 700, "Zoe"), extra: `/Annots [${note}]` }], FONTS, apart);
  assert.equal((await copy(listed)).look("Zebra"), "/Fn1 10 Tf 0 g");
});

test("what a program doesn't draw by the font that was cut stays as it is", async () => {
  const drawn = (font: number): Record<number, Body> => ({
    103: {
      dict: `/Subtype /Form /BBox [0 0 90 20] /Resources <</Font <</F ${font} 0 R>>>>`,
      data: "BT /F 10 Tf (Any) Tj ET",
    },
  });
  const stamp = "<</Type /Annot /Subtype /Stamp /Rect [300 500 400 520] /AP <</N 103 0 R>>>>";
  const ways: Record<string, readonly [string, Made]> = {
    "a drawing of its own": [field("/V (Zebra) /AP <</N 103 0 R>>"), { more: drawn(90) }],
    "a password": [field("/V (Zebra) /Ff 8192"), {}],
    "a font that nothing was covered in": [
      field("/V (Zebra) /DA (/Own 10 Tf)"),
      { fonts: "/Own 120 0 R", more: { ...carried(120), ...drawn(120), 101: stamp } },
    ],
  };
  for (const [how, [annotation, of]] of Object.entries(ways))
    assert.doesNotMatch((await copy(made(annotation, of))).all, /\/Fn\d/, how);
  // But a font that shares its program with the one that was cut would tell by it what that one had.
  const sharing = { fonts: "/Own 110 0 R", more: { ...drawn(110), 101: stamp } };
  const shared = await copy(made(field("/V (Zebra) /DA (/Own 10 Tf)"), sharing));
  assert.equal(shared.look("Zebra"), "/Fn1 10 Tf");
  assert.doesNotMatch(shared.all, /%!PS/);
  // Of two that take their look from the field above them, the one that loses a letter alone is given another.
  const two = await copy(
    made(widget("/Parent 102 0 R /V (Zebra)"), {
      more: {
        101: widget("/Parent 102 0 R /V (bra)"),
        102: "<</FT /Tx /T (group) /DA (/TF 10 Tf) /Kids [100 0 R 101 0 R]>>",
      },
    }),
  );
  assert.deepEqual(
    [two.look("/V Zebra"), two.look("/V bra"), two.look("/FT /Tx /T ")],
    ["/Fn1 10 Tf", undefined, "/TF 10 Tf"],
  );
});

test("fonts that no page shows text in, that aren't carried or that are numbered anew never pass for whole", async () => {
  // Nothing was covered in a page: a property goes, and with it the form's own font, as from every copy.
  const own = made(field("/V (Zebra) /DA (/Own 10 Tf)"), {
    fonts: "/Own 110 0 R",
    more: { ...carried(110), 109: "<</Author (Somebody)>>" },
  });
  const unshown = await copy(own, { at: "metadata", field: "Author" });
  assert.equal(unshown.look("Zebra"), "/Fn1 10 Tf");
  assert.deepEqual(unshown.leftOut, ["fonts"]);
  const stated = `<</Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding /FirstChar 0 /LastChar 255 /Widths [${"600 ".repeat(256)}]>>`;
  const plain = await copy(made(ZEBRA, { more: { 90: stated } }));
  assert.equal(plain.font("Fn1"), TIMES.replace("Times-Roman", "Helvetica-Bold"));
  // Its codes were given as its letters came, so both letters are left and stand under others now.
  const map =
    "1 begincodespacerange <00> <ff> endcodespacerange 3 beginbfchar <01> <005a> <02> <006f> <03> <0065> endbfchar";
  const byOrder = { 90: carried(110, "/ToUnicode 104 0 R")[110]!, 104: { dict: "", data: map } };
  const anew = await copy(made(field("/V (Ze)"), { word: "\\1\\2\\3", left: "\\1\\3", more: byOrder }));
  assert.equal(anew.look("/V Ze"), "/Fn1 10 Tf 0 g");
});

test("a value in letters or signs that no font of a reader's surely shows refuses the copy, but where nobody sees it", async () => {
  const greek = "/V <FEFF03B103B2>";
  assert.equal(refused(await redactFile(made(field(greek)), [WORD])), "removal_unproven/font_tells/null");
  const onFirst = made(field(greek), { isOnFirst: true });
  assert.equal(refused(await redactFile(onFirst, [WORD])), "removal_unproven/font_tells/0");
  const hidden = await copy(made(field(`${greek} /F 2`)));
  assert.doesNotMatch(hidden.all, /\/Fn\d/);
  const box = widget("/FT /Btn /T (f) /MK <</CA (4)>>");
  assert.equal(refused(await redactFile(made(box), [WORD])), "removal_unproven/font_tells/null");
  assert.doesNotMatch((await copy(made(box, { left: "4" }))).all, /\/Fn\d/);
  // The signs of the one font of them that every reader has are shown by that.
  const signs = String(carried(110)[110]).replace("ABCDEF+ZedSerif110", "ABCDEF+ZapfDingbats");
  const checked = await copy(made(box, { more: { 90: signs } }));
  assert.equal(checked.look("/CA 4"), "/Fn1 10 Tf 0 g");
  assert.equal(checked.font("Fn1"), "<</Type /Font /Subtype /Type1 /BaseFont /ZapfDingbats>>");
  assert.deepEqual(checked.leftOut, ["fonts"]);
});

test("after a state restored within a text the copy says where the pen stands", async () => {
  const within = "BT /F1 10 Tf 100 600 Td (One) Tj q 0 -20 Td (Two) Tj Q ( three) Tj ET";
  const r = copied(await redactFile(pages([{ content: line(133, 700, "Zoe") + within }]), [WORD]));
  assert.match(holds(r.bytes), /Q\n1 0 0 1 118\.89 580 Tm\n\( three\) Tj/);
});

// The form a person reads of a place: kept where the place's own fields bear it out, and else worked out from them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalExtent, type Extent, readExtent } from "../contract.ts";

const H = "0123456789ab".padEnd(64, "c");
const OWN = "Jane Doe, 12 Elm Street";

const read = (value: Readonly<Record<string, unknown>>): Extent => {
  const one = readExtent(value);
  if (!one.ok) assert.fail(`${JSON.stringify(value)}: ${one.code}`);
  return one.extent;
};
const refOf = (value: Readonly<Record<string, unknown>>, ref: string): string => read({ ...value, ref }).ref;

const PAGE = { kind: "pdf-page", page: 2 };
const REGION = { ...PAGE, rect: [0, 0, 5, 5] };
const RANGE = { kind: "sheet-range", sheet: "Fees", range: "A1:D9" };
const PARA = { kind: "doc-para", para: 3 };
const NOTE = { kind: "doc-part", part: "word/footnotes.xml", element: "footnote 3" };
const envelope = (item: string, at: Readonly<Record<string, unknown>> | null = null) => ({
  ...{ kind: "envelope", item, part: "word/comments.xml", at, n: 0 },
});

/** Each place, the form worked out for it, and the forms that are kept as they were sent. */
const PLACES: readonly (readonly [Readonly<Record<string, unknown>>, string, readonly string[]])[] = [
  [{ kind: "document" }, "document", ["the document", "the whole document"]],
  [PAGE, "page 3", ["p. 3"]],
  [REGION, "page 3, region", ["page 3", "p. 3", "p. 3, region"]],
  [{ ...REGION, run: 1 }, "page 3, region, part 2", ["page 3", "page 3, part 2", "p. 3, part 2"]],
  [{ kind: "sheet-cell", sheet: " Fees ", cell: "$B$2" }, "Fees!$B$2", [" Fees !$B$2", "$B$2"]],
  [RANGE, "Fees!A1:D9", ["A1:D9", "Fees", "Fees!1:9", "Fees!A:D"]],
  [{ ...RANGE, range: "A3:XFD9" }, "Fees!A3:XFD9", ["Fees!3:9"]],
  [{ ...RANGE, range: "B1:D1048576", run: 0 }, "Fees!B1:D1048576, part 1", ["Fees!B1:D1048576", "Fees!B:D"]],
  [{ kind: "slide-shape", slide: 2 }, "slide 2", []],
  [{ kind: "slide-shape", slide: 2, shape: 0, run: 1 }, "slide 2, shape 0, part 2", ["slide 2", "slide 2, shape 0"]],
  [PARA, "¶4", []],
  [{ ...PARA, run: 1 }, "¶4, part 2", ["¶4"]],
  [{ kind: "doc-table", table: 0, cell: "B2" }, "table 1, B2", ["table 1", "B2"]],
  [{ kind: "image", part: H }, "image 0123456789ab", ["image", `image ${H}`]],
  [{ kind: "image", part: OWN }, "image", []],
  [{ kind: "image", page: 0, rect: [0, 0, 5, 5] }, "image on page 1", ["image", "page 1, image"]],
  [NOTE, "footnote 3", ["part"]],
  [{ ...NOTE, element: "footnote 3 (picture) #2, part 4" }, "footnote 3 (picture) #2, part 4", ["part"]],
  [{ ...NOTE, element: "¶4 run 2" }, "¶4 run 2", ["part"]],
  [{ ...NOTE, element: "table 1 (description)" }, "table 1 (description)", ["part"]],
  [{ ...NOTE, element: "section 2 first header (drawn text)" }, "section 2 first header (drawn text)", ["part"]],
  [{ ...NOTE, element: "slide 3 shape 2" }, "slide 3 shape 2", ["part"]],
  [{ ...NOTE, element: "slide 3, part 2" }, "slide 3, part 2", ["part", "slide 3 (notes), part 2"]],
  [{ ...NOTE, element: "comment 4" }, "comment 4", ["part", "slide 3 (comment 4)"]],
  [{ ...NOTE, element: "Fees!C4" }, "C4", ["part"]],
  [envelope("comment"), "envelope: comment", ["comment 3"]],
  [
    envelope("comment", { kind: "slide-shape", ref: OWN, slide: 3 }),
    "envelope: comment at slide 3",
    ["comment 3", "slide 3 (comment 1)"],
  ],
  [
    envelope("tracked-change", { ...PARA, ref: OWN }),
    "envelope: tracked change at ¶4",
    ["envelope: tracked-change at ¶4", "envelope: tracked change", "tracked change ¶4"],
  ],
  [
    envelope("tracked-change", { ...PARA, run: 1, ref: "¶4" }),
    "envelope: tracked change at ¶4",
    ["tracked change ¶4", "tracked change ¶4 run 2"],
  ],
  [
    envelope("speaker-note", { kind: "slide-shape", ref: "slide 3", slide: 3 }),
    "envelope: speaker note at slide 3",
    ["slide 3 (notes)"],
  ],
];

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("a form of the sender's own words is written anew from the place's fields, in an envelope's anchor too", () => {
  for (const [place, worked] of PLACES) {
    const first = read({ ...place, ref: OWN });
    assert.equal(first.ref, worked);
    if (first.kind === "envelope" && first.at !== null) assert.ok(!first.at.ref.includes("Jane"), first.at.ref);
    // Read again it is the same, and it is one address with the place as it was sent.
    assert.deepEqual(readExtent(first), { ok: true, extent: first });
  }
});

test("a form that the readers, the pages or a piece of content write for just that place is kept as it was sent", () => {
  for (const [place, worked, kept] of PLACES)
    for (const ref of [worked, ...kept]) assert.equal(refOf(place, ref), ref, JSON.stringify(place));
});

test("a form that is another place's is written anew", () => {
  const others: readonly (readonly [Readonly<Record<string, unknown>>, string, string])[] = [
    [PAGE, "page 4", "page 3"],
    [PAGE, "page 3, region", "page 3"],
    [PARA, "¶4, part 2", "¶4"],
    [{ ...RANGE, range: "B2:C3" }, "Fees", "Fees!B2:C3"],
    [{ ...RANGE, range: "B2:C3" }, "Fees!2:3", "Fees!B2:C3"],
    [{ ...RANGE, range: "B2:C3" }, "Fees!B:C", "Fees!B2:C3"],
    [RANGE, "Wages!A1:D9", "Fees!A1:D9"],
    [NOTE, "footnote 4", "footnote 3"],
    [{ ...NOTE, element: "comment 4" }, "slide 3 (comment 5)", "comment 4"],
    [{ ...NOTE, element: "comment 4" }, "slide 4155551234 (comment 4)", "comment 4"],
    [envelope("comment", { ...PARA, ref: "¶4" }), "envelope: comment at ¶5", "envelope: comment at ¶4"],
    [envelope("comment"), "tracked change ¶4", "envelope: comment"],
    [envelope("comment"), "comment 4155551234", "envelope: comment"],
    [envelope("comment"), "slide 3 (comment 1)", "envelope: comment"],
    [envelope("tracked-change", { ...PARA, ref: "¶4" }), "tracked change ¶9", "envelope: tracked change at ¶4"],
    [
      envelope("speaker-note", { kind: "slide-shape", ref: "slide 3", slide: 3 }),
      "slide 4 (notes)",
      "envelope: speaker note at slide 3",
    ],
  ];
  for (const [place, ref, worked] of others) assert.equal(refOf(place, ref), worked, ref);
});

test("an element, a sheet or a picture's name that is no reader's word is not told by the form", () => {
  for (const element of [
    "jane doe 12",
    "Jane Doe",
    "comment on Jane 4",
    "footnote 3 (Jane)",
    "¶4 Jane",
    "Jane, part 2",
  ])
    assert.equal(refOf({ ...NOTE, element }, element), "part", element);
  assert.equal(refOf({ ...NOTE, element: "Jane Doe!C4" }, "Jane Doe!C4"), "C4");
  // Neither is one past the last cell that a sheet can have.
  assert.equal(refOf({ ...NOTE, element: "Jane!Bob5551234" }, "Bob5551234"), "part");
  assert.equal(refOf({ kind: "image", part: OWN }, `image ${OWN.slice(0, 12)}`), "image");
  assert.equal(refOf(envelope("comment"), "comment on Fees!B2"), "envelope: comment");
});

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
test("two readings of one place under two forms are one address", () => {
  for (const [place, worked] of PLACES)
    assert.equal(canonicalExtent(read({ ...place, ref: OWN })), canonicalExtent(read({ ...place, ref: worked })));
});

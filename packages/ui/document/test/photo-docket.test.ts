// A photo that a member called public: a home address or a telephone number in it is marked for a docket, and for nothing
// else.
import assert from "node:assert/strict";
import test from "node:test";
import type { MarkId, PhotoCopy, PhotoShown } from "@civicsmith/slice-renditions";
import { actsIn, keysIn } from "@civicsmith/ui-shell";
import { homeMarked, photo } from "../src/keeping.ts";

const PHOTO = "INFO-2026-0000000000000001" as PhotoShown["document"];
const digestOf = (two: string) => two.repeat(32) as PhotoCopy["digest"];
const OFFICE = { office: "The city clerk" } as const;
const copy: PhotoShown["copy"] = {
  is: "made",
  copy: {
    ...{ digest: digestOf("a1"), bytes: 8, format: "png", width: 40, height: 20 },
    ...{ covered: false, pixels: digestOf("b2") },
  },
};
const byWord: PhotoShown = {
  document: PHOTO,
  checked: "public",
  publicBy: { by: "member", where: OFFICE },
  marks: [
    {
      mark: `mark-${"0a".repeat(16)}` as MarkId,
      ...{ mine: false, areas: [], lists: null, publicAt: OFFICE, withdrawn: null },
    },
  ],
  copy,
  uncoverable: null,
};
const nobody: PhotoShown = { ...byWord, checked: "unchecked", publicBy: null, marks: [], copy: { is: "unmarked" } };
const drawn = (value: PhotoShown) => {
  const view = photo({ readings: { photo: { is: "read", value } } }, { document: PHOTO, mediaType: "image/png" });
  return {
    keys: keysIn(view) as readonly string[],
    marks: actsIn(view).filter((name) => name === "mark_photo").length,
  };
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a home address can be marked for a docket on a photo that a member called public, and on that alone", () => {
  const [label, says] = ["screen.document.photo-docket", "screen.document.photo-docket-says"];
  const shown = drawn(byWord);
  assert.ok(shown.keys.includes(label) && shown.keys.includes(says));
  // Nothing else is asked of it again: neither what the area shows, nor whether it is a list, nor where it is had.
  for (const key of ["area-shows", "photo-lists", "photo-anybody"])
    assert.equal(shown.keys.includes(`screen.document.${key}`), false, key);
  assert.equal(shown.marks, 1);
  const found = drawn({ ...byWord, publicBy: { by: "record" }, marks: [] });
  assert.deepEqual([found.keys.includes(label), found.marks], [false, 0]);
  const unasked = drawn(nobody);
  assert.deepEqual([unasked.keys.includes(label), unasked.keys.includes("screen.document.area-shows")], [false, true]);
});

test("what is marked for a docket is one area of home details, with nothing else said", () => {
  const edges: Readonly<Record<string, string>> = {
    ...{ "area-left": "0", "area-top": "4", "area-right": "10", "area-bottom": "20" },
  };
  assert.deepEqual(homeMarked(PHOTO, { typed: (name) => edges[name] ?? "" }), {
    document: PHOTO,
    areas: [{ box: [0, 4, 10, 20], shows: "home_details", reason: null }],
    lists: null,
    publicAt: null,
  });
  const partly = homeMarked(PHOTO, { typed: (name) => (name === "area-top" ? "" : (edges[name] ?? "")) });
  assert.deepEqual(partly, { missing: "screen.document.photo-docket-needed" });
});

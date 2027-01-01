// A photo no area of which can be covered: its page says so before anything is marked, and asks for no edges.
import assert from "node:assert/strict";
import test from "node:test";
import type { PhotoShown } from "@civicsmith/slice-renditions";
import { keysIn } from "@civicsmith/ui-shell";
import { areaTyped, photo } from "../src/keeping.ts";

const PHOTO = "INFO-2026-0000000000000001" as PhotoShown["document"];
const unchecked: PhotoShown = {
  ...{ document: PHOTO, checked: "unchecked", publicBy: null, marks: [] },
  copy: { is: "unmarked" },
  uncoverable: "unsupported-jpeg-process",
};
const keys = (value: PhotoShown) =>
  keysIn(
    photo({ readings: { photo: { is: "read", value } } }, { document: PHOTO, mediaType: "image/jpeg" }),
  ) as readonly string[];

// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
test("a photo that can't be covered says why and the way on, and asks for no area, called public or not", () => {
  const asks = (value: PhotoShown) =>
    ["screen.document.photo-other-file", "screen.document.area-says", "screen.document.photo-picture"].map((key) =>
      keys(value).includes(key),
    );
  assert.deepEqual(asks(unchecked), [true, false, false]);
  assert.deepEqual(
    asks({ ...unchecked, checked: "public", publicBy: { by: "member", where: { office: "The clerk" } } }),
    [true, false, false],
  );
  assert.deepEqual(asks({ ...unchecked, uncoverable: null }), [false, true, true]);
  const given = { typed: () => "", chosen: () => null, ticked: () => [] } as unknown as Parameters<typeof areaTyped>[0];
  assert.deepEqual(areaTyped(given, false, false), { missing: "screen.document.photo-nothing-needed" });
});

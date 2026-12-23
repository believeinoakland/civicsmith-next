// A document's carried text, a passage found in it, and the digests of what is no file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import {
  checkPassage,
  checkPassages,
  type ExtractedUnit,
  lensFingerprint,
  pixelsDigest,
  startPixelsDigest,
  writeExtractedText,
} from "../contract.ts";
import { digest, extent, LEASE, MINUTES, PAGE_3, passage, statement } from "./support.ts";

const page = (place: number, rect?: readonly number[]) =>
  extent({
    kind: "pdf-page",
    ref: `page ${place + 1}`,
    page: place,
    ...(rect === undefined ? {} : { rect, space: "user" }),
  });
const unit = (at: ExtractedUnit["extent"], text: string): ExtractedUnit => ({ extent: at, text });
const UNITS = [
  unit(page(2), "The Board met."),
  unit(page(3), "The Board approved the lease\nwithout a vote. It was illegal."),
  unit(page(4), "It adjourned."),
];
const code = (
  quoted: string,
  over: Parameters<typeof passage>[2] = {},
  text: string | null = writeExtractedText(UNITS),
) => {
  const read = checkPassage(passage(MINUTES, quoted, over), text);
  return read.ok ? "found" : read.code;
};

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("a passage is found word for word at its own place, and at no other", () => {
  assert.equal(code("approved the lease without a vote"), "found");
  assert.equal(code("approved the lease with a vote"), "passage_not_found");
  assert.equal(code("Approved the lease"), "passage_not_found");
  assert.equal(code("legal"), "passage_not_found");
  assert.equal(code("The Board met."), "passage_not_found");
  assert.equal(code("The Board met.", { extent: page(2) }), "found");
  // A part of the page is within the page's text, and the whole document holds every page's, in order.
  assert.equal(code("without a vote", { extent: page(3, [0, 0, 10, 10]) }), "found");
  const whole = extent({ kind: "document", ref: "the whole document" });
  assert.equal(code("It was illegal. It adjourned.", { extent: whole }), "found");
  assert.equal(code("The Board met. It adjourned.", { extent: whole }), "passage_not_found");
});

test("a passage with no words is found only where it is an image cited as itself", () => {
  assert.equal(code(""), "passage_not_found");
  assert.equal(code("", { extent: extent({ kind: "image", ref: "a photo", part: "a.jpg" }) }), "found");
});

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
test("an address that is not the passage's own is refused, whether or not the case carries a text", () => {
  const over = { address: digest("elsewhere") as never };
  for (const text of [writeExtractedText(UNITS), null, "not a text"])
    assert.equal(code("The Board", over, text), "passage_address_differs");
  assert.equal(code("approved", { chain: "read by hand" }), "found");
});

// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
test("a text the case does not carry is said to be that, and one that is no extracted text to be malformed", () => {
  assert.equal(code("approved", {}, null), "passage_text_not_carried");
  const text = writeExtractedText(UNITS);
  for (const other of [
    "",
    "{}",
    "[1]",
    '[{"extent":{},"text":""}]',
    `${text} `,
    text.replace('"text":', '"more":1,"text":'),
    "[".repeat(100_000),
  ])
    assert.equal(code("approved", {}, other), "extracted_text_malformed", other.slice(0, 40));
  assert.equal(code("approved", {}, "[]"), "passage_not_found");
});

test("the extracted text is the same bytes for the same units, and leaves out what is no part of a unit", () => {
  assert.equal(writeExtractedText(UNITS.map((one) => ({ seq: 1, ...one }))), writeExtractedText(UNITS));
  assert.notEqual(writeExtractedText([...UNITS].reverse()), writeExtractedText(UNITS));
});

// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
test("the lens fingerprint is of what is in force, in whatever order it is given, and tells nothing of its evidence", () => {
  const [one, two] = [statement(), statement({ id: "s2", text: "Another." })];
  const both = lensFingerprint([one, two]);
  assert.equal(lensFingerprint([two, one]), both);
  assert.equal(
    lensFingerprint([{ ...one, justification: "Other", citations: [], withheld: 9 } as typeof one, two]),
    both,
  );
  for (const other of [{ text: "x" }, { subject: "x" }, { kind: "pattern" as const }, { id: "s9" }])
    assert.notEqual(lensFingerprint([{ ...one, ...other }, two]), both);
  // Made again by anyone from what is printed.
  assert.equal(
    lensFingerprint([one]),
    sha256(JSON.stringify([{ id: one.id, kind: one.kind, subject: one.subject, text: one.text }])),
  );
});

// canon:fdjans — A published rendering that is an image is verified by its pixels
test("a picture's digest is of its size and its samples, and samples of another size are a defect", () => {
  const samples = Uint8Array.from({ length: 2 * 3 * 3 }, (_, place) => place);
  const read = pixelsDigest(2, 3, samples);
  assert.equal(pixelsDigest(2, 3, samples.slice()), read);
  assert.notEqual(pixelsDigest(3, 2, samples), read);
  const other = samples.slice();
  other[17] = 0;
  assert.notEqual(pixelsDigest(2, 3, other), read);
  assert.equal(
    read,
    sha256(Uint8Array.from([...`civicsmith-pixels/1\n2x3\n`].map((one) => one.charCodeAt(0)).concat([...samples]))),
  );
  for (const [width, height] of [
    [2, 2],
    [0, 0],
    [-2, -3],
    [1.5, 4],
    [Number.NaN, 3],
  ] as const)
    assert.throws(() => pixelsDigest(width, height, samples), RangeError);
  const begun = startPixelsDigest(2, 3).update(samples.slice(0, 5));
  assert.throws(() => begun.digest(), RangeError);
  assert.equal(begun.update(samples.slice(5)).digest(), read);
  assert.throws(() => startPixelsDigest(2, 3).update(new Uint8Array(19)), RangeError);
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("many passages of one document are each answered as by themselves, in order, from one reading", () => {
  const text = writeExtractedText([{ extent: PAGE_3, text: "The Board approved the lease." }]);
  const cited = [
    passage(MINUTES, "approved the lease"),
    passage(MINUTES, "refused the lease"),
    { ...passage(MINUTES, "approved"), address: passage(LEASE, "approved").address },
  ];
  for (const against of [text, "[", null])
    assert.deepEqual(
      checkPassages(cited, against),
      cited.map((one) => checkPassage(one, against)),
    );
  assert.deepEqual(
    checkPassages(cited, text).map((one) => (one.ok ? null : one.code)),
    [null, "passage_not_found", "passage_address_differs"],
  );
  assert.deepEqual(checkPassages([], text), []);
});

test("many passages, and many places, of a long text are answered from one reading of it", () => {
  const units = Array.from({ length: 20_000 }, (_, n) =>
    unit(extent({ kind: "pdf-page", ref: "page 4", page: 3, run: n }), `Item ${n} of the long report was read aloud.`),
  );
  const text = writeExtractedText(units);
  const cited = Array.from({ length: 400 }, (_, n) =>
    passage(MINUTES, `Item ${n * 7} of`, { extent: n % 2 === 0 ? PAGE_3 : page(3, [0, 0, n, n]) }),
  );
  // Each set against every unit anew, as they once were, these took the best part of a minute.
  const read = checkPassages(cited, text);
  // A part of the page holds none of its runs, which are chunks of the page whole.
  assert.ok(read.every((one, n) => one.ok === (n % 2 === 0)));
});

test("a passage at a place of its own past what one document is given is not looked for, which is never not found", () => {
  const units = Array.from({ length: 70_000 }, (_, n) => unit(page(n + 10), "x"));
  const cited = Array.from({ length: 2_000 }, (_, n) => passage(MINUTES, "x", { extent: page(n + 10) }));
  const read = checkPassages(cited, writeExtractedText(units)).map((one) => (one.ok ? "found" : one.code));
  assert.deepEqual([...new Set(read)], ["found", "passage_not_looked_for"]);
  assert.equal(read[0], "found");
});

test("words that stand many times over in the middle of others are read through once, and found where they are whole", () => {
  const long = "ab ".repeat(100_000);
  const within = (text: string, quoted: string) => code(quoted, {}, writeExtractedText([unit(PAGE_3, text)]));
  const quoted = `${"ab ".repeat(20_000)}a`;
  assert.equal(within(long, quoted), "passage_not_found");
  assert.equal(within(`${long}a day`, quoted), "found");
  assert.equal(within("x".repeat(200_000), "x".repeat(50_000)), "passage_not_found");
});

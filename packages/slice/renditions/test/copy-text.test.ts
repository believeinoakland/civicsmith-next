// The text of a covered copy against the copy's own file, in every format of which such a copy is made.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import { findPlaces, type Place, type RedactableFormat, redactFile } from "@civicsmith/found-redaction";
import { COVERED_MARK } from "@civicsmith/slice-case-facts";
import { markedAtGaps, textOfCopy } from "../src/copy-text.ts";

const made = (name: string): Uint8Array =>
  new Uint8Array(readFileSync(new URL(`../../../found/redaction/test/fixtures/${name}`, import.meta.url)));
const written = (text: string): Uint8Array => new TextEncoder().encode(text);
const LINES = "Jane Quill,Black,denied\nPeter Marsh,white,granted\nOlga Reed,Asian,granted\n";
const FILES: Readonly<Record<string, readonly [Uint8Array, string | null]>> = {
  docx: [made("report.docx"), null],
  odt: [made("report.odt"), null],
  pptx: [made("deck.pptx"), null],
  odp: [made("deck.odp"), null],
  xlsx: [made("payments.xlsx"), null],
  ods: [made("payments.ods"), null],
  pdf: [made("report.pdf"), null],
  delimited: [written(`Who,Race,Outcome\n${LINES}`), "text/csv"],
  text: [written(`${LINES.replaceAll("\n", "\n\n")}Heard in the spring.\n`), "text/plain"],
  html: [
    written(`<html><body><main><p>Jane Quill was denied</p><p>Peter Marsh stayed</p></main></body></html>`),
    "text/html",
  ],
  json: [written(`{"who": "Jane Quill",\n\n"race": "Black",\n\n"also": "Peter Marsh"}`), "application/json"],
  xml: [
    written("<list>\n\n<who>Jane Quill</who>\n\n<race>Black</race>\n\n<who>Peter Marsh</who>\n\n</list>"),
    "application/xml",
  ],
};
const spaced = (text: string): string => ` ${[...text.matchAll(/[\p{L}\p{N}]+/gu)].join(" ")} `;

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
for (const [format, [file, declaredType]] of Object.entries(FILES))
  test(`no word of a covered place stands in the text of its copy: ${format}`, async () => {
    // Each passage, and each longer word by itself, with every place it stands at.
    const found = await findPlaces(
      file,
      (text) => [
        ...(text.trim() === "" ? [] : [{ from: 0, to: text.length }]),
        ...[...text.matchAll(/\p{L}{5,}/gu)].map(({ 0: word, index }) => ({ from: index, to: index + word.length })),
      ],
      { declaredType },
    );
    assert.ok(found.ok);
    const none = { cut: new Set<number>(), unread: new Set<number>(), untold: new Set<number>() };
    const before = await textOfCopy(file, file, format as RedactableFormat, null, none);
    const saidAt = new Map(before?.units.map(({ extent, text }) => [canonicalExtent(extent), text]));
    const covers = new Map<string, Place[]>();
    for (const { words, places } of found.found)
      covers.set(spaced(words), [...(covers.get(spaced(words)) ?? []), ...places]);
    const asked = [...covers].filter(([words, places]) => words.length > 6 && places.length > 0);
    const step = Math.ceil(asked.length / 24);
    let copies = 0;
    let marks = 0;
    for (const [words, places] of asked.filter((_, n) => n % step === 0)) {
      const copy = await redactFile(file, places, { declaredType });
      // Words that stand elsewhere too, run on to others, refuse the copy.
      if (!copy.ok) continue;
      copies++;
      const pages = new Set(places.flatMap((one) => pageOf(one) ?? []));
      const text = await textOfCopy(file, copy.bytes, copy.format, null, { ...none, cut: pages });
      assert.ok(text !== null);
      const told = text.units.map((one) => one.text).join("\n");
      assert.ok(!spaced(told).includes(words), `${words} in ${told}`);
      if (told.includes(COVERED_MARK)) marks++;
      // Whatever has no mark reads as it did, where it did; and only what was covered is left out, and a chart that told it.
      for (const { extent, text: now } of text.units)
        assert.ok(now.includes(COVERED_MARK) || now === saidAt.get(canonicalExtent(extent)), extent.ref);
      for (const extent of text.leftOut)
        assert.ok(spaced(saidAt.get(canonicalExtent(extent)) ?? "").includes(words) || extent.kind === "doc-part");
    }
    assert.ok(copies >= 2 && marks > 0, `${copies} copies, ${marks} with a mark, of ${asked.length}`);
  });
const pageOf = (place: Place): number | null =>
  place.at === "area" || place.at === "page"
    ? place.page
    : place.at === "extent"
      ? ((place.extent as Extent & { readonly page?: number }).page ?? null)
      : null;

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("a passage cited in a covered copy's text is found at its own place, though the words before it are gone", async () => {
  const none = { cut: new Set<number>(), unread: new Set<number>(), untold: new Set<number>() };
  // So long that each is read in several parts, which end elsewhere once a word is gone.
  const rows = Array.from({ length: 12_000 }, (_, n) => `Person ${n},number ${n},paid once`);
  for (const [format, whole] of [
    ["delimited", rows.join("\n")],
    ["text", `Heard.\n\n${rows.join(" ")}\n\nClosed.`],
  ] as const) {
    const copy = whole.replace(/Person (?:1|2|3|9999),/g, `${COVERED_MARK},`);
    const read = async (text: string) => {
      const answer = await textOfCopy(written(whole), written(text), format, null, none);
      return (answer ?? assert.fail()).units;
    };
    const [before, after] = [await read(whole), await read(copy)];
    assert.ok(before.length > 2);
    assert.deepEqual(
      after.map(({ extent, text }) => [extent, spaced(text)]),
      before.map(({ extent, text }) => [
        extent,
        spaced(text.replace(/Person (?:1|2|3|9999)([,\t])/g, `${COVERED_MARK}$1`)),
      ]),
    );
  }
  // A page of a PDF has no mark of its own: its words are set against the original's, row by row.
  const page = "Doe, Jane B denied\nBrown, Al W granted\nBlack, James B denied";
  assert.equal(
    markedAtGaps(page, "B denied\nBrown, Al W granted\nB denied"),
    "█████ B denied\nBrown, Al W granted\n█████ B denied",
  );
  assert.equal(markedAtGaps(page, page.slice(0, 9)), `Doe, Jane ${COVERED_MARK}`);
  // Half a word covered, or words read in another order, can't be told so.
  assert.equal(markedAtGaps(page, page.replace("Jane", "Ja")), null);
  assert.equal(markedAtGaps(page, "Al W granted\nJane B denied"), null);
});

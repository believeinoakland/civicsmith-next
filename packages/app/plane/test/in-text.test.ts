// What a text is told to hold: words entered as its own, and the day read in it, in each form in which a paper may write
// one; and what is told where that isn't sure.
import assert from "node:assert/strict";
import { test } from "node:test";
import { heldView } from "@civicsmith/found-recognisers";
import { givesDay, hasWords } from "../src/in-text.ts";

const read = (...pieces: readonly string[]) => ({ pieces, isWhole: true });
const inPart = (...pieces: readonly string[]) => ({ pieces, isWhole: false });

// canon:8ghvb1 — Undetermined is a first-class answer
test("words are found however lines, quotes and dashes are written, and an invented sentence isn't", () => {
  const bylaw = read(
    "Clause 5. The Harbour Master may lease a pier\nfor up to ten",
    "years, except as the “Board” says.",
  );
  assert.equal(hasWords(bylaw, "may lease a pier for up to ten years"), true);
  assert.equal(hasWords(bylaw, 'as the "Board" says'), true);
  assert.equal(hasWords(bylaw, "may lease a pier for up to ten years."), false, "the paper goes on");
  assert.equal(hasWords(bylaw, "The Harbour Master may close any pier for ever."), false);
  assert.equal(hasWords(inPart("Clause 5."), "The Harbour Master may close any pier."), null);
  assert.equal(hasWords(inPart("Clause 5."), "Clause 5."), true);
  assert.equal(hasWords(bylaw, " "), null);
  assert.equal(hasWords(bylaw, "“The harbour master may lease a pier”"), true, "in small letters, and in quotes");
  assert.equal(
    hasWords(read("The Har-\nbour Mas", "ter may of\ufb01ciate."), "The Harbour Master may officiate."),
    true,
  );
  assert.equal(hasWords(bylaw, "may lease a pier ... ten years"), null, "it says that it leaves something out");
  const paged = read("may lease a pier for up to ten\nPort Ellery Code, page 3", "Title 9\nyears, but no longer.");
  assert.equal(
    hasWords(paged, "may lease a pier for up to ten years, but no longer."),
    null,
    "a page's foot is between",
  );
  assert.equal(hasWords(paged, "may lease a pier for up to ninety years, but no longer."), false);
  assert.equal(hasWords(bylaw, "The Harbour Master may lease a pier * * * ten years"), null, "stars leave out too");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("words within a longer word or number aren't the paper's, and a court's line numbers part none", () => {
  const rules = read("§ 12. The Board—may release a pier under 2.20.080 for $5,000,000.");
  for (const within of ["§ 1", "The Board may re", "lease a pier", "under 2.20", "for $5,000"])
    assert.equal(hasWords(rules, within), null, within);
  for (const own of ["§ 12", "may release a pier", "2.20.080", "$5,000,000"])
    assert.equal(hasWords(rules, own), true, own);
  assert.equal(hasWords(read("§ 12a. A pier is let."), "§ 12"), null);
  assert.equal(hasWords(read("§ 12(a). A pier is let."), "§ 12"), true);
  assert.equal(hasWords(read("港務長可以出租碼頭。"), "出租碼頭"), true, "a script that parts no words");
  const order = read("4  the City shall file\n5  its answer within ten days\u00b2 of this order");
  assert.equal(hasWords(order, "the City shall file its answer within ten days of this order"), null);
  assert.equal(hasWords(order, "the City shall file its answer within six days of this order"), false);
  const noted = read("The City shall answer within ten days2 of this order.3 It may appeal.");
  assert.equal(hasWords(noted, "within ten days of this order. It may appeal."), null, "the numbers of its notes");
  assert.equal(hasWords(noted, "within six days of this order"), false);
});

const view = heldView();
const day = (value: string) => ({ value, precision: "day", zone: "America/New_York" }) as const;

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
test("a day is found in each form a paper writes it in, and one mistyped is not", () => {
  for (const words of [
    "sitting of 14 September 2026",
    "MINUTES, September 14, 2026",
    "on Monday, September 14th, 2026",
    "this 14th day of September, 2026",
    "Sept. 14, 2026",
    "2026-09-14",
    "14-Sep-2026",
    "9/14/2026",
  ]) {
    assert.equal(givesDay(read(words), day("2026-09-14"), view), true, words);
    assert.equal(givesDay(read(words), day("2026-09-15"), view), false, words);
  }
  assert.equal(givesDay(read("The Board may let a pier."), day("2026-09-14"), view), false, "it gives no day");
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("where a day may stand in the words and can't be read surely, it isn't told as missing", () => {
  const typed = day("2026-09-15");
  for (const words of [
    "Posted September 14, 2026, for the sitting of September 15",
    "Posted September 14, 2026, for the fifteenth of September",
    "Posted September 14, 2026; sitting 15.9.2026",
    "Posted September 14, 2026; sitting 9/15 at noon",
    "Posted September 14, 2026, for the 15th",
    "Sitting of 15 and 16 September 2026",
    "S\u00e9ance du 15 septembre 2026",
    "Audiencia el quince de septiembre",
    "Posted September 14, 2026. La audiencia se celebra en la alcald\u00eda el quince de septiembre",
    "\u4e5d\u6708\u5341\u4e94\u65e5\u958b\u6703",
    "Posted September 14, 2026, for the Tuesday after",
    "The City shall answer within 30 days of this order.",
  ])
    assert.equal(givesDay(read(words), typed, view), null, words);
  const early = { value: "2026-09-15T01:30", precision: "minute", zone: "UTC" } as const;
  assert.equal(givesDay(read("Sent September 14, 2026"), early, view), null, "elsewhere it was the day before");
  assert.equal(givesDay(read("Dated 9/10/2026"), day("2026-10-09"), view), null, "elsewhere its day comes first");
  assert.equal(givesDay(inPart("Posted September 14, 2026"), typed, view), null, "it wasn't read whole");
  assert.equal(givesDay(read("Posted September 1", "5, 2026"), typed, view), null, "it may be parted");
  const edtf = (value: string) => ({ value, precision: "edtf", zone: "America/New_York" }) as const;
  assert.equal(givesDay(read("September 14, 2026"), edtf("2026-10"), view), null);
  const years = read("from July 1, 2025 to June 30, 2026");
  assert.equal(givesDay(years, edtf("2025-07-01/2026-06-30"), view), true);
  assert.equal(givesDay(years, edtf("2025-07-01/2026-06-29"), view), null);
});

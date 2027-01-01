// Whether a passage stands in a newer copy of its document, by its words alone.
import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { cutPaidAddress } from "@civicsmith/intake-withholding";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { askHold, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ContentShown,
  markCitable,
  NEWER_COMPARED_MAX,
  newerCopiesOf,
  recordObservation,
  type Survival,
  survivesIn,
  typePart,
} from "../../contract.ts";
import { pdf, SCAN, workbook } from "./made.ts";
import { actor, bytesOf, DUES, fakeOcr, id, MINUTE, sha256Of, TIPS, value, type World, world } from "./support.ts";

const PARA = (para: number) => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
const PAGE = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
const FEE = "The fee for a sign is 40.5 dollars, paid once a year in May.";
const OTHER = "The office opens at nine and closes at five on every weekday.";
const text = (...paragraphs: readonly string[]): string => `${paragraphs.join("\n\n")}\n`;

const mark = (w: World, document: string, place: JsonValue): Promise<ContentShown> =>
  w.done("ann", markCitable, { document, place, quote: null });
const named = ({ document, address }: ContentShown) => ({ document, address });
async function survives(w: World, piece: ContentShown, document: string): Promise<Survival> {
  return value(await survivesIn(w.contents, await w.as("ann"), named(piece), id(document)));
}
const why = (survival: Survival): string => (survival.grade === "undetermined" ? survival.why : survival.grade);

export const Cases = casesObject({
  // canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
  // canon:e1dcb1 — That the extent exists in the newer capture signals a candidate, never that the passage is the same
  // canon:rqrw41 — The grade is computed from the text held for both captures, never from whether the extent still exists
  "a passage is the same there, moved, like, or not found, and a moved decimal point is a change": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const piece = await mark(w, await w.read(text(FEE, OTHER)), PARA(0));
    const against = async (...paragraphs: readonly string[]) => survives(w, piece, await w.read(text(...paragraphs)));
    assert.deepEqual(await against(FEE, "Another line."), { grade: "A" });
    const moved = await against(OTHER, "A new line.", FEE);
    assert.deepEqual([moved.grade, moved.grade === "B" && moved.at.ref], ["B", "¶3"]);
    const within = await against(OTHER, `Note: ${FEE} That is all.`);
    assert.deepEqual([within.grade, within.grade === "B" && within.at.ref], ["B", "¶2"]);
    const changed = await against(FEE.replace("40.5", "405"), OTHER);
    assert.deepEqual([changed.grade, changed.grade === "C" && changed.likeness], ["C", 0.928]);
    const elsewhere = await against(OTHER, FEE.replace("May", "June"));
    assert.deepEqual([elsewhere.grade, elsewhere.grade === "C" && elsewhere.at.ref], ["C", "¶2"]);
    assert.equal((await against(FEE.replace("The fee", "The  fee"), OTHER)).grade, "C");
    assert.deepEqual(await against(OTHER, "Page one was rewritten."), { grade: "not_found" });
  },
  "a passage of several paragraphs is found where they stand together, and a cell is no part of a longer number":
    async (state, env) => {
      const w = await world(state, env);
      const whole = await mark(w, await w.read(text(FEE, OTHER)), null);
      assert.equal((await survives(w, whole, await w.read(text(FEE, OTHER, "More.")))).grade, "B");
      const cell = await mark(w, await w.read(workbook()), {
        kind: "sheet-cell",
        ref: "Fees!B1",
        sheet: "Fees",
        cell: "B1",
      });
      const rows = (fee: number) => ({ name: "fees.csv", mediaType: "text/csv", body: `Sign,${fee}\nTotal,80\n` });
      const there = async (fee: number) => {
        const { body, ...given } = rows(fee);
        return (await survives(w, cell, await w.read(body, given))).grade;
      };
      assert.equal(await there(40), "B");
      assert.equal(await there(1400), "not_found");
    },
  // canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
  // canon:xcncd6 — "Unaffected" is said only on positive evidence, and "not found" only where the newer text is held whole
  "what cannot be told is said with its cause, and never as not found": async (state, env) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const document = await w.read(text(FEE, OTHER));
    const piece = await mark(w, document, PARA(0));
    const scan = await w.read(pdf([SCAN]));
    const cause = async (one: ContentShown, other: string) => why(await survives(w, one, other));
    assert.equal(await cause(piece, scan), "there_unread");
    assert.equal(await cause(piece, await w.read(pdf([{}]))), "there_without_text");
    const partly = pdf([{ text: ["Nothing alike"] }, SCAN]);
    const inPart = await w.read(partly);
    const page = await mark(w, await w.read(pdf([{ text: [FEE] }, { text: [OTHER] }, { text: ["Three"] }])), PAGE(0));
    assert.equal(await cause(page, inPart), "there_read_in_part");
    const third = await mark(w, page.document, PAGE(2));
    assert.equal(await cause(third, inPart), "outside_there");
    const image = await mark(w, scan, { kind: "image", ref: "it", page: 0, rect: [0, 0, 600, 800] });
    assert.equal(await cause(image, document), "no_words");
    const typed = await w.done("ann", typePart, { document: scan, place: PAGE(0), typed: "A sign of old" });
    assert.equal(await cause(typed, document), "typed");
    const waiting = await w.bring("ann", "Unscanned.");
    assert.equal(await cause(piece, waiting), "there_held");
    const damaged = await w.read(bytesOf("%PDF-1.7\nnothing of one"));
    assert.equal(await cause(piece, damaged), "there_refused");
    await w.hold(sha256Of(bytesOf(text(FEE, OTHER))));
    const ctx = await w.as("ann");
    const held = await survivesIn(w.contents, ctx, named(piece), id(scan));
    assert.equal(!held.ok && held.code, "document_not_in_use");
    const unknown = await survivesIn(w.contents, ctx, named(page), id("INFO-none"));
    assert.equal(!unknown.ok && unknown.code, "document_unknown");
  },
  // canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
  // canon:pr6j14 — "No newer version" is said only where the version history was read
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "the newer copies of a page a member fetched are compared, the last served first": async (state, env) => {
    const w = await world(state, env);
    const first = await w.fetched("ann", "fees", text(FEE, OTHER));
    const piece = await mark(w, first, PARA(0));
    const asked = named(piece);
    assert.deepEqual(await w.done("ann", newerCopiesOf, asked), { historyRead: true, newer: [], more: false });
    w.clock.advance(MINUTE);
    const second = await w.fetched("ann", "fees", text(OTHER, FEE));
    w.clock.advance(MINUTE);
    const third = await w.fetched("ann", "fees", text("All of it is gone."));
    const { newer } = await w.done("ann", newerCopiesOf, asked);
    assert.deepEqual(
      newer.map((one) => [one.document, one.survives.grade, one.affected]),
      [
        [third, "not_found", "affected"],
        [second, "B", "unaffected"],
      ],
    );
    const own = await mark(w, await w.read("Of no address.\n"), PARA(0));
    assert.deepEqual(await w.done("ann", newerCopiesOf, named(own)), { historyRead: true, newer: [], more: false });
    assert.equal(await w.refused("run", newerCopiesOf, asked), "class_refused");
    const seen = await w.done("ann", recordObservation, {
      words: "I saw it",
      observedAt: "2026-12-20",
      where: null,
      basis: "I was there",
      relays: null,
      project: TIPS,
      draft: null,
    });
    const account = { document: seen.observation, address: seen.address };
    assert.deepEqual(await w.done("ann", newerCopiesOf, account), { historyRead: true, newer: [], more: false });
    assert.equal(await w.refused("cy", newerCopiesOf, account), "content_unknown");
  },
  // canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
  "a newer copy limited to a project is told to its members alone, and to no other that there is one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const piece = await mark(w, await w.fetched("ann", "fees", text(FEE, OTHER)), PARA(0));
    w.clock.advance(MINUTE);
    const hidden = await w.fetched("cy", "fees", text(OTHER, FEE));
    await w.limit("cy", hidden, [DUES]);
    const asked = named(piece);
    const { newer } = await w.done("cy", newerCopiesOf, asked);
    assert.deepEqual(
      newer.map((one) => [one.document, one.survives.grade]),
      [[hidden, "B"]],
    );
    assert.deepEqual(await w.done("bo", newerCopiesOf, asked), { historyRead: true, newer: [], more: false });
    const unseen = await survivesIn(w.contents, await w.as("bo"), asked, id(hidden));
    assert.equal(!unseen.ok && unseen.code, "document_unknown");
  },
  // canon:pr6j14 — "No newer version" is said only where the version history was read
  "a history that cannot be read is said not to have been read, and more copies than are compared are said to be more":
    async (state, env) => {
      const w = await world(state, env);
      const first = id(await w.fetched("ann", "fees?for=signs", text(FEE, OTHER)));
      const piece = await mark(w, first, PARA(0));
      for (let n = 0; n <= NEWER_COMPARED_MAX; n += 1) {
        w.clock.advance(MINUTE);
        await w.fetched("ann", "fees?for=signs", text(FEE, `Line ${n}.`));
      }
      const { newer, more } = await w.done("ann", newerCopiesOf, named(piece));
      assert.deepEqual([newer.length, more], [NEWER_COMPARED_MAX, true]);
      const ctx = await w.as("ann");
      const [arrived] = arrivalsOf(w.capturing, first);
      const as = { producedBy: { component: w.aboveName, version: "1.0.0" }, actor: actor("ann") };
      value(
        await askHold(w.aboveStore, { form: "whole" }, (hold) =>
          transact(w.aboveStore, as, (tx) =>
            cutPaidAddress(w.withholding, tx, hold, ctx, first, arrived?.at ?? ("" as never), null),
          ),
        ),
      );
      const unread = await w.done("ann", newerCopiesOf, named(piece));
      assert.deepEqual(unread, { historyRead: false, newer: [], more: false });
    },
  // canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  "words read in a picture are looked for in every picture of the newer copy, and so is a passage of its text": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const [here, there] = [
      [100, 100, 500, 500],
      [120, 120, 520, 520],
    ] as const;
    const SIGN = "WEIGHT LIMIT 3 TONS";
    for (const rect of [here, there]) ocr.say(`rect ${rect}`, [SIGN]);
    const [one, other, bare] = [
      await w.read(pdf([{ text: ["A bridge"], pictures: [here] }])),
      await w.read(pdf([{ text: ["A bridge"], pictures: [there] }])),
      await w.read(pdf([{ text: ["A bridge"] }])),
    ];
    for (const document of [one, other]) await w.again(document, "pictures");
    const sign = await mark(w, one, { kind: "image", ref: "x", page: 0, rect: [...here], citedAs: "text" });
    const moved = await survives(w, sign, other);
    const at = moved.grade === "B" ? moved.at : assert.fail(moved.grade);
    assert.deepEqual(at.kind === "image" && [at.page, at.rect], [0, there]);
    assert.deepEqual(await survives(w, sign, bare), { grade: "not_found" });
    const words = await mark(w, await w.read(text(SIGN, "More.")), PARA(0));
    assert.equal((await survives(w, words, other)).grade, "B");
    const like = await mark(w, await w.read(text("WEIGHT LIMIT 5 TONS", "More.")), PARA(0));
    assert.equal((await survives(w, like, other)).grade, "C");
  },
  // canon:t8dwf6 — A portion means only that portion
  // canon:xcncd6 — "Unaffected" is said only on positive evidence, and "not found" only where the newer text is held whole
  "a region whose words are the whole page's is not called changed for a line that may lie outside it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = (last: string) => w.read(pdf([{ text: ["Top line of the page", last] }]));
    // Its first line goes on past the region's edge, so that no line is the region's own.
    const region = await mark(w, await page("Bottom line"), { ...PAGE(0), rect: [30, 730, 100, 760] });
    assert.deepEqual(await survives(w, region, await page("Quite other")), {
      grade: "undetermined",
      why: "words_wider",
    });
    const same = await w.read(pdf([{ text: ["Top line of the page", "Bottom line"] }, { text: ["More"] }]));
    assert.deepEqual(await survives(w, region, same), { grade: "A" });
  },
});

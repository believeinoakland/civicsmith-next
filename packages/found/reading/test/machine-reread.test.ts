import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { chainKindFor, derivationCap, readChain, type Step } from "@civicsmith/found-text-chain";
import { beginReading, compareProvenance, type HeldReading, nextStep, type ReadingPurpose } from "../contract.ts";
import {
  drive,
  failed,
  folio,
  heldOf,
  heldRecords,
  heldUnits,
  type MadePage,
  ocr,
  ocrAnswer,
  ocrRefused,
  pdf,
  rangeOf,
  scan,
  textOf,
  told,
} from "./machine-support.ts";
import { mark, missing } from "./rules-support.ts";

const pages: MadePage[] = [{ text: "typed words" }, scan(1), folio(2, "3"), scan(3)];
const texts = [{ page: 2, text: "3" }];
const at = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page }) as const;

const { calibration = () => assert.fail() } = ocr;

/** The document read before, its scans but the last read. */
const earlier = () =>
  drive(told(), {
    ...pdf(pages),
    ...ocr,
    "ocr-worker": ({ page }) => (page === 3 ? failed() : ocrAnswer(page, `old ${page}`)),
  });
const unscanned = () => drive(told({ workers: { pdf: true, ocr: false } }), pdf(pages));

const purposeOf = (
  read: "ocr-pages" | "transcribe-pages",
  asked: readonly number[],
  held: HeldReading,
): ReadingPurpose => ({ read, pages: asked, held });

// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
test("only the pages a member asks for are read again, and everything else stands as held", async () => {
  const before = await earlier();
  const { pieces, finished, asks } = await drive(told({ purpose: purposeOf("ocr-pages", [3, 1], heldOf(before)) }), {
    ...ocr,
    "ocr-worker": ({ page }) => ocrAnswer(page, `new ${page}`, { engine: { name: "tess", version: "6" } }),
  });
  assert.deepEqual(asks, ["ocr 3", "calibration", "ocr 1"]);
  assert.deepEqual(
    pieces.map((piece) => [piece.pages.map(({ page }) => page), piece.kept, piece.first, piece.progress]),
    [
      [[3], [0, 2], null, { of: "pages", read: 1, total: 2 }],
      [[1], [], null, { of: "pages", read: 2, total: 2 }],
    ],
  );
  assert.deepEqual(textOf(heldUnits(pieces, heldUnits(before.pieces))), [
    [0, "typed words"],
    [1, "new 1"],
    [2, "3\nold 2"],
    [3, "new 3"],
  ]);
  assert.deepEqual(finished.counters, { written: 4, skipped: 0, owed: 0, failed: 0 });
  assert.equal(finished.completeness, "whole");
  assert.equal(finished.words.read, 9);
  assert.equal(finished.facts, null);
  assert.ok(finished.chain);
  assert.deepEqual(
    finished.chain.map(({ step, version, extent }) => [step, version ?? null, (extent as { pages: number[] }).pages]),
    [
      ["layer", null, [0, 2]],
      ["pixels", null, [2]],
      ["ocr", "5.3", [2]],
      ["pixels", null, [1, 3]],
      ["ocr", "6", [1, 3]],
    ],
  );
  assert.deepEqual(
    finished.provenance.pages?.map((page) => page.producers.map(({ tier, version }) => [tier, version])),
    [
      [[1, null]],
      [[3, "6"]],
      [
        [1, null],
        [3, "5.3"],
      ],
      [[3, "6"]],
    ],
  );
});

test("a page number stays under the layer that read it when its picture is read again", async () => {
  const before = await earlier();
  const purpose = purposeOf("ocr-pages", [2], heldOf(before, texts));
  const { pieces, finished } = await drive(told({ purpose }), {
    ...ocr,
    "ocr-worker": ({ page }) => ocrAnswer(page, "new", { engine: { name: "other", version: "1" } }),
  });
  assert.deepEqual(textOf(pieces[0]?.units ?? []), [[2, "3\nnew"]]);
  assert.deepEqual(
    pieces[0]?.pages[0]?.producers.map(({ tier, engine }) => [tier, engine]),
    [
      [1, null],
      [3, "other"],
    ],
  );
  const over = finished.chain
    ?.filter((step) => (step.extent as { pages: number[] }).pages.includes(2))
    .map(({ step, engine }) => [step, engine ?? null]);
  assert.deepEqual(over, [
    ["layer", null],
    ["pixels", null],
    ["ocr", "other"],
  ]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a page read before keeps its text when it cannot be read again, and one unread says the new reason", async () => {
  const before = await earlier();
  const { pieces, finished } = await drive(told({ purpose: purposeOf("ocr-pages", [1, 3], heldOf(before)) }), {
    "ocr-worker": () => ocrRefused("page-refused", "frame-too-long"),
  });
  assert.deepEqual(
    pieces.map((piece) => [piece.pages.map(({ page, unread }) => [page, unread]), piece.kept]),
    [
      [[], [1, 0, 2]],
      [[[3, "refused"]], []],
    ],
  );
  assert.deepEqual(finished.chain, before.finished.chain);
  assert.deepEqual(finished.owed, [{ page: 3, why: "refused" }]);
});

test("a scan first read without an OCR worker, which has no chain, is read when one is asked for", async () => {
  const before = await drive(told({ workers: { pdf: true, ocr: false } }), pdf([scan(0), scan(1)]));
  const held = heldOf(before);
  assert.equal(held.chain, null);
  const { finished, pieces } = await drive(told({ purpose: purposeOf("ocr-pages", [0], held) }), ocr);
  assert.deepEqual(finished.owed, [{ page: 1, why: "no-ocr-worker" }]);
  assert.deepEqual(
    finished.chain?.map(({ step, extent }) => [step, extent ?? null]),
    [
      ["pixels", null],
      ["ocr", null],
    ],
  );
  assert.deepEqual(pieces[0]?.classify?.scope, { of: "pages", from: 0, to: 1 });
});

test("a document read whole again keeps the pages an engine read, and asks for the rest", async () => {
  const before = await earlier();
  const purpose: ReadingPurpose = { read: "whole", held: heldOf(before) };
  const { pieces, finished, asks } = await drive(told({ purpose }), { ...pdf(pages), ...ocr });
  assert.deepEqual(asks, ["format", "pages 0+100", "ocr 3", "calibration"]);
  assert.deepEqual(pieces[0]?.kept, [1, 2]);
  assert.deepEqual(
    pieces[0]?.pages.map(({ page }) => page),
    [0, 3],
  );
  assert.deepEqual(finished.counters, { written: 4, skipped: 0, owed: 0, failed: 0 });
  assert.equal(finished.completeness, "whole");
  assert.deepEqual(finished.words, { read: 9, total: null }, "what an earlier floor discarded is not known");
  assert.equal(finished.chain && chainKindFor(finished.chain, at(1)), "ocr");
  assert.deepEqual(
    finished.provenance.pages?.slice(1, 3).map(({ textSha256 }) => textSha256),
    heldRecords(before.pieces)
      .slice(1, 3)
      .map(({ textSha256 }) => textSha256),
  );
  const all = await drive(
    told({ purpose: { read: "whole", held: heldOf(await drive(told(), { ...pdf([scan(0)]), ...ocr })) } }),
    {
      ...pdf([scan(0)]),
    },
  );
  assert.equal(all.finished.completeness, "whole", "every page kept is a document with text");
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a page of which a part is held is asked for anew by a whole reading, and stands where that fails", async () => {
  const held = heldOf(await earlier());
  const part = held.pages.map((page) => (page.page === 1 ? { ...page, unread: "reader-ended" as const } : page));
  const purpose: ReadingPurpose = { read: "whole", held: { ...held, pages: part } };
  const again = await drive(told({ purpose }), { ...pdf(pages), ...ocr });
  assert.deepEqual(again.asks, ["format", "pages 0+100", "ocr 1", "calibration", "ocr 3"]);
  assert.equal(again.finished.completeness, "whole");
  const down = await drive(told({ purpose }), { ...pdf(pages), "ocr-worker": () => failed() });
  assert.deepEqual(
    down.pieces.map(({ kept }) => kept),
    [[1, 2], [1], []],
  );
  assert.equal(down.finished.chain && chainKindFor(down.finished.chain, at(1)), "ocr");
  assert.equal(down.finished.completeness, "partial");
});

test("a page kept from an earlier reading gives way to text of its own that is now decoded", async () => {
  const before = await earlier();
  const now: MadePage[] = [
    pages[0] as MadePage,
    { text: "decoded at last" },
    pages[2] as MadePage,
    pages[3] as MadePage,
  ];
  const { pieces, finished } = await drive(told({ purpose: { read: "whole", held: heldOf(before) } }), {
    ...pdf(now),
    ...ocr,
  });
  assert.deepEqual(pieces[0]?.kept, [2]);
  assert.equal(finished.chain && chainKindFor(finished.chain, at(1)), "layer");
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a page kept from an earlier reading keeps its text when this program's reader fails on it", async () => {
  const before = await earlier();
  const purpose: ReadingPurpose = { read: "whole", held: heldOf(before) };
  const ends = await drive(told({ purpose }), {
    ...pdf(pages),
    ...ocr,
    pages: (step) =>
      step.from <= 1 && step.from + step.count > 1
        ? failed({ ended: true })
        : { ok: true, range: rangeOf(pages, step) },
  });
  const marked = await drive(told({ purpose }), {
    ...pdf([pages[0] as MadePage, { text: "", marks: [mark(1, "page-unreadable")] }, ...pages.slice(2)]),
    ...ocr,
    "pdf-worker": () => failed(),
  });
  for (const { pieces, finished } of [ends, marked]) {
    assert.deepEqual(pieces.flatMap(({ kept }) => kept).sort(), [1, 2]);
    assert.deepEqual(finished.counters, { written: 4, skipped: 0, owed: 0, failed: 0 });
    assert.equal(finished.chain && chainKindFor(finished.chain, at(1)), "ocr");
  }
});

// canon:7kjcr1 — Reading provenance
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
test("a document read whole again to the same text is compared as the same", async () => {
  for (const made of [pages, [scan(0), scan(1)], [folio(0, "1"), scan(1)]]) {
    const readers = { ...pdf(made), ...ocr };
    const before = await drive(told(), readers);
    const held = heldOf(before);
    const after = await drive(told({ purpose: { read: "whole", held } }), readers);
    assert.deepEqual(compareProvenance(before.finished.provenance, after.finished.provenance), { compared: "agrees" });
  }
  const { finished } = await drive(
    told({
      purpose: {
        read: "whole",
        held: { ...heldOf(await drive(told(), { ...pdf([scan(0)]), ...ocr })), provenance: null },
      },
    }),
    pdf([scan(0)]),
  );
  assert.equal(finished.provenance.noDigest, "text-kept", "text stands, and no digest of it is known");
});

test("a scan more of which is read the second time is told apart, by the page", async () => {
  const before = await earlier();
  const after = await drive(told({ purpose: { read: "whole", held: heldOf(before) } }), { ...pdf(pages), ...ocr });
  const compared = compareProvenance(before.finished.provenance, after.finished.provenance);
  assert.deepEqual(compared.compared === "differs" && compared.changed.map((of) => of.pages), [[3]]);
});

// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
test("a model reads the pages no engine read, in one part with no letter, and what it leaves stands as held", async () => {
  const before = await unscanned();
  const held = heldOf(before, texts);
  const purpose = purposeOf("transcribe-pages", [1, 2, 3], held);
  const { pieces, finished, asks } = await drive(told({ purpose, workers: { pdf: false, ocr: false } }), {
    calibration,
    transcriber: () => ({
      ok: true,
      model: "vision",
      version: "3",
      pages: [
        { page: 1, text: "seen" },
        { page: 2, text: "seen too" },
        { page: 3, text: " " },
        { page: 0, text: "not asked" },
      ],
    }),
  });
  assert.deepEqual(asks, ["transcriber 1,2,3", "calibration"]);
  assert.deepEqual(textOf(heldUnits(pieces, heldUnits(before.pieces))), [
    [0, "typed words"],
    [1, "seen"],
    [2, "3\nseen too"],
  ]);
  assert.deepEqual(pieces[0]?.kept, [3, 0]);
  assert.equal(finished.tier, 4);
  assert.deepEqual(finished.owed, [{ page: 3, why: "no-ocr-worker" }]);
  assert.deepEqual(
    finished.chain
      ?.filter(({ step }) => step === "ai_transcription")
      .map(({ engine, version, cap }) => [engine, version, cap]),
    [["vision", "3", null]],
  );
  const again = await drive(
    told({ purpose: { read: "whole", held: heldOf({ pieces: [...before.pieces, ...pieces], finished, asks }) } }),
    {
      ...pdf(pages),
      ...ocr,
    },
  );
  assert.deepEqual(again.asks.slice(2), ["ocr 3", "calibration"], "a model's pages are kept and asked of nobody");
});

// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
test("a model's text carries the letter of its version's live calibration, asked for once for each version, and none without one", async () => {
  const most = readBounds.reading.ocr_pages.standard;
  const scans = Array.from({ length: 3 * most }, (_, page) => scan(page));
  const before = await drive(told({ workers: { pdf: true, ocr: false } }), pdf(scans));
  const purpose = purposeOf(
    "transcribe-pages",
    scans.map((_, page) => page),
    heldOf(before),
  );
  const live = { id: "cal-1", letter: "B", measuredBy: "team pages" } as const;
  const asked: string[] = [];
  const { finished } = await drive(told({ purpose }), {
    transcriber: ({ pages: of }) => ({
      ok: true,
      model: "vision",
      version: of.includes(most) ? "4" : "3",
      pages: of.map((page) => ({ page, text: "seen" })),
    }),
    calibration: ({ engine, version }) => {
      asked.push(`${engine} ${version}`);
      return { ok: true, calibration: version === "3" ? live : null };
    },
  });
  assert.deepEqual(asked, ["vision 3", "vision 4"]);
  assert.deepEqual(
    finished.chain
      ?.filter(({ step }) => step === "ai_transcription")
      .map(({ version, cap, measuredBy, calibration }) => [version, cap, measuredBy, calibration]),
    [
      ["3", "B", "team pages", "cal-1"],
      ["4", null, null, null],
    ],
  );
  assert.ok(finished.chain);
  assert.deepEqual(derivationCap(finished.chain, at(0)), { letter: "B" });
});

// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("a model that fails for good, or does not name its version, leaves every page as it was", async () => {
  const before = await unscanned();
  const purpose = purposeOf("transcribe-pages", [1], heldOf(before));
  const nameless = { ok: true, model: "vision", version: "", pages: [{ page: 1, text: "seen" }] } as const;
  for (const answer of [failed(), nameless]) {
    const { pieces, finished } = await drive(told({ purpose }), { transcriber: () => answer });
    assert.deepEqual(pieces[0]?.pages, []);
    assert.deepEqual(finished.chain, before.finished.chain);
    assert.deepEqual(finished.owed, before.finished.owed);
  }
});

// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
test("pages a model read apart are not said to be all of the document", async () => {
  const before = await drive(told({ workers: { pdf: true, ocr: false } }), pdf([0, 1, 2].map(scan)));
  const { finished } = await drive(told({ purpose: purposeOf("transcribe-pages", [0, 1], heldOf(before)) }), {
    calibration,
    transcriber: () => ({ ok: true, model: "vision", version: "3", pages: [{ page: 0, text: "seen" }] }),
  });
  assert.deepEqual(finished.provenance.scope, { of: "pages", from: 0, to: 1 });
  const ends = await drive(told({ purpose: purposeOf("transcribe-pages", [0, 2], heldOf(before)) }), {
    calibration,
    transcriber: ({ pages: asked }) => ({
      ok: true,
      model: "vision",
      version: "3",
      pages: asked.map((page) => ({ page, text: "seen" })),
    }),
  });
  assert.deepEqual(ends.finished.provenance.scope, { of: "pages", from: 0, to: 3 });
});

test("a model is asked for no more pages at once than one step takes, each lot landed", async () => {
  const most = readBounds.reading.ocr_pages.standard;
  const all = Array.from({ length: most + 1 }, (_, i) => i);
  const before = await drive(told({ workers: { pdf: true, ocr: false } }), pdf(all.map(scan)));
  let calls = 0;
  const { pieces, asks } = await drive(told({ purpose: purposeOf("transcribe-pages", all, heldOf(before)) }), {
    calibration,
    transcriber: ({ pages: asked }) =>
      calls++ === 1
        ? failed({ again: true })
        : { ok: true, model: "vision", version: "3", pages: asked.map((page) => ({ page, text: "seen" })) },
  });
  assert.deepEqual(asks, [
    `transcriber ${all.slice(0, most).join()}`,
    "calibration",
    `transcriber ${most}`,
    `transcriber ${most}`,
  ]);
  assert.deepEqual(
    pieces.map((piece) => piece.pages.length),
    [most, 1],
  );
});

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("a long document's page numbers and first pages are looked up once, not again for each page", async () => {
  const count = readBounds.document.pages.standard;
  const before = await drive(told(), { ...pdf([folio(0, "1"), scan(1)]), ...ocr });
  const [folioPage, scanPage] = heldOf(before).pages;
  assert.ok(folioPage && scanPage);
  const all = Array.from({ length: count }, (_, page) => page);
  const over = (part: readonly number[]) => ({ kind: "pages", pages: part });
  const steps = [
    { step: "layer", tier: 1, container: "pdf", cap: null, extent: over(all) },
    { step: "pixels", cap: "C", extent: { ...over(all), part: 1 } },
    { step: "ocr", engine: "tess", version: "5.3", cap: "C", extent: { ...over(all), part: 1 } },
  ];
  const chain = readChain(steps);
  assert.ok(chain.ok, JSON.stringify(chain));
  const held: HeldReading = {
    pages: all.map((page) => ({ ...folioPage, page })),
    chain: chain.chain,
    texts: all.map((page) => ({ page, text: "1" })),
    provenance: null,
  };
  const half = count / 2;
  const spent = (asked: readonly number[]): number => {
    const started = process.cpuUsage();
    const begins = beginReading(told({ purpose: purposeOf("ocr-pages", asked, held), first: all.slice(0, half) }));
    assert.ok(begins.ok);
    for (let i = 0; i < 500; i++) {
      const step = nextStep(begins.state);
      assert.ok(step.ask === "ocr-worker" && step.page === half);
    }
    const { user, system } = process.cpuUsage(started);
    return user + system;
  };
  // Held to the processor time of asking for one page of the same document, so a busy or a slow machine changes
  // nothing: read again for each page, the chain alone took about eighty times that.
  spent([half]);
  const one = spent([half]);
  const many = spent(all.slice(half));
  assert.ok(many < 20 * one, `${many / one} times`);
});

test("a reading of some pages is refused where nothing could be read of them", async () => {
  const held = heldOf(await earlier(), texts);
  const refused = (purpose: ReadingPurpose, more = {}) => {
    const begins = beginReading(told({ purpose, ...more }));
    return begins.ok ? "begun" : [begins.code, ...("page" in begins ? [begins.page] : [])].join(" ");
  };
  assert.equal(refused(purposeOf("ocr-pages", [], held)), "no-page-asked");
  assert.equal(refused(purposeOf("ocr-pages", [1, 4], held)), "no-such-page 4");
  assert.equal(refused(purposeOf("ocr-pages", [Number.NaN], held)), "no-such-page NaN");
  assert.equal(refused(purposeOf("ocr-pages", [1], held), { workers: { pdf: true, ocr: false } }), "no-ocr-worker");
  assert.equal(refused(purposeOf("ocr-pages", [3, 0], held)), "page-not-a-picture 0");
  assert.equal(refused(purposeOf("ocr-pages", [2], { ...held, texts: [] })), "page-number-not-given 2");
  assert.equal(refused(purposeOf("ocr-pages", [1, 1, 2, 3], held)), "begun");
  assert.equal(refused(purposeOf("transcribe-pages", [1], held)), "page-not-a-picture 1", "an engine read it");
  assert.equal(refused(purposeOf("transcribe-pages", [3], held)), "begun");
  const odd = await drive(
    told({ workers: { pdf: false, ocr: false } }),
    pdf([
      { text: "", marks: missing(0, 2) },
      { text: " ", marks: [mark(1, "image-content-undetermined")] },
    ]),
  );
  assert.equal(
    refused(purposeOf("ocr-pages", [0], heldOf(odd))),
    "page-not-a-picture 0",
    "its text is there, undecoded",
  );
  assert.equal(refused(purposeOf("ocr-pages", [1], heldOf(odd))), "begun");
});

// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
test("a conversion heads the chain, and one that cannot is refused before anything is read", async () => {
  const conversion: Step = { step: "convert", engine: "host", format: "pdf" };
  const converted = await drive(told({ conversion }), { ...pdf(pages), ...ocr });
  assert.equal(converted.finished.chain?.[0]?.step, "convert");
  const refused = (more: object) => {
    const begins = beginReading(told(more));
    return !begins.ok && begins.code === "conversion-refused" ? begins.why.code : begins;
  };
  assert.equal(refused({ conversion: { step: "layer" } }), "step_misplaced");
  assert.equal(refused({ conversion: { step: "convert", engine: "host" } }), "step_unnamed");
  const held = heldOf(converted);
  assert.equal(
    refused({ conversion: { ...conversion, engine: "other" }, purpose: { read: "whole", held } }),
    "step_misplaced",
  );
  const strong = heldOf(
    await drive(told(), { ...pdf([scan(0)]), ...ocr, "ocr-worker": () => ocrAnswer(0, "text", { cap: "A" }) }),
  );
  const measured = { ...conversion, cap: "B", calibration: "cal-h" };
  assert.equal(refused({ conversion: measured, purpose: { read: "whole", held: strong } }), "chain_strengthens");
  const kept = await drive(told({ purpose: purposeOf("ocr-pages", [1], held) }), ocr);
  assert.equal(kept.finished.chain?.[0]?.step, "convert", "the held conversion stands where none is told");
});

// Small files that name the same large part again and again, so that each naming would have it read anew. The work is
// counted, never timed: every byte of an object that is parsed is first made a character of.
import assert from "node:assert/strict";
import { test } from "node:test";
import { openPdf, openPdfRange, pageShowsText, readPdf, readPdfRange } from "./support/contract.ts";
import { type Body, build, doc, FONTS, flate } from "./support/pdf.ts";

const MIB = 1_048_576;
const WORK = { code: "over-bound", key: "limit.pdf.work_bytes" };
const isWork = ({ code, key }: any): boolean => code === WORK.code && key === WORK.key;
const isUnread = ({ kind, detail }: any): boolean => kind === "unread" && detail === "over-bound";

async function readBy<T>(fn: () => Promise<T>): Promise<{ value: T; read: number }> {
  let read = 0;
  const made = String.fromCharCode;
  String.fromCharCode = (...codes: number[]) => {
    read += codes.length;
    return made(...codes);
  };
  try {
    return { value: await fn(), read };
  } finally {
    String.fromCharCode = made;
  }
}

/** An object stream of `values`, by their numbers. */
function packed(values: Record<number, string>): Body {
  let [head, at] = ["", 0];
  for (const [n, value] of Object.entries(values)) {
    head += `${n} ${at} `;
    at += value.length + 1;
  }
  const dict = `/Type /ObjStm /N ${Object.keys(values).length} /First ${head.length} /Filter /FlateDecode`;
  return { dict, data: flate(head + Object.values(values).join(" ")) };
}
const link = (size: number): string =>
  `<< /Subtype /Link /A << /S /URI /URI (http://a.b/) >> /X [${"0 ".repeat(size / 2)}] >>`;
/** A page whose annotations name `n` large objects in turn, `turns` times. */
const inTurn = (n: number, size: number, turns: number): Uint8Array => {
  const nums = Array.from({ length: n }, (_, i) => 50 + i);
  const objs: Record<number, Body> = Object.fromEntries(
    nums.map((num) => [num + 100_000, packed({ [num]: link(size) })]),
  );
  const names = Array.from({ length: turns }, () => nums.map((num) => `${num} 0 R`).join(" ")).join(" ");
  return doc([{ content: "BT /F1 10 Tf (here) Tj ET", extra: `/Annots [${names}]` }], { objs });
};

test("large objects that a page names in turn are kept, and each is read a few times however often it is named", async () => {
  const [n, size] = [6, MIB / 4];
  const { value, read } = await readBy(() => readPdfRange(inTurn(n, size, 200), { from: 0 }));
  assert.equal(value.links.length, n * 200);
  assert.ok(!value.notes.some(isWork));
  assert.ok(read < 8 * n * size, `${read} characters`);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("more of them than are kept end at the bound on the work, which the notes and the active content say, and the page's text is read", async () => {
  const file = inTurn(9, 3 * MIB, 40);
  for (const reading of [() => readPdfRange(file, { from: 0 }), () => readPdf(file)]) {
    const { value, read } = await readBy(reading);
    assert.equal(value.text.pages[0].text, "here");
    assert.ok(value.notes.some(isWork));
    assert.ok(value.notes.some(({ code }: any) => code === "links-unread"));
    assert.ok(value.active.some(isUnread));
    // What the annotations not come to may say is told as unread.
    assert.equal(value.text.pages[0].undetermined.at(-1)?.reason, "form-text-unread");
    // Named 360 times, they would be read for over 1 GB at each look.
    assert.ok(read < 200 * MIB, `${read} characters`);
  }
});

test("pages that together cost more than one range may are read whole, by more ranges", async () => {
  const pages = 16;
  const kids = Array.from({ length: pages }, (_, i) => 100 + i);
  const file = build({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: `<< /Type /Pages /Count ${pages} /Kids [${kids.map((n) => `${n} 0 R`).join(" ")}] >>`,
    4: { dict: "/Filter /FlateDecode", data: flate(`%${"x".repeat(16 * MIB)}`) },
    ...Object.fromEntries(kids.map((n) => [n, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 9 9] /Contents 4 0 R >>"])),
  });
  const opened = await openPdfRange(file);
  let ranges = 0;
  for (let from = 0; from < pages; ranges++) {
    const range = await opened.range({ from });
    assert.ok(range.count > 0);
    assert.ok(!range.notes.some(isWork));
    assert.deepEqual(range.text.undetermined, []);
    from += range.count;
  }
  assert.ok(ranges > 1);
  const whole = await readPdf(file);
  assert.ok(whole.notes.some(isWork));
  assert.ok(whole.active.some(isUnread));
  assert.ok(whole.text.undetermined.some(({ reason }: any) => reason === "text-extraction-error"));
});

test("a form that does not decode is inflated once at each look at the page, however often it is painted", async () => {
  const inflated = async (file: Uint8Array): Promise<number> => {
    let made = 0;
    const { DecompressionStream: Real } = globalThis;
    globalThis.DecompressionStream = class extends Real {
      constructor(format: any) {
        super(format);
        made++;
      }
    } as typeof Real;
    try {
      await readPdfRange(file, { from: 0 });
    } finally {
      globalThis.DecompressionStream = Real;
    }
    return made;
  };
  const file = (times: number): Uint8Array =>
    doc([{ contents: "40 0 R", resources: "/XObject << /X 41 0 R >>" }], {
      objs: {
        40: { data: "/X Do ".repeat(times) },
        41: { dict: "/Type /XObject /Subtype /Form /Filter /FlateDecode", data: "no deflate" },
      },
    });
  assert.equal(await inflated(file(50)), await inflated(file(1)));
});

test("fonts of large code maps that a page takes in turn end at the bound, or are kept", async () => {
  const map = (codes: string): Body => ({
    data: `1 begincodespacerange <0000> <ffff> endcodespacerange 1 beginbfrange <0000> <${codes}> <0000> endbfrange`,
  });
  const file = (fonts: number, codes: string, times: number): Uint8Array => {
    const nums = Array.from({ length: fonts }, (_, i) => 50 + i);
    const font = (toUni: number): string =>
      `<< /Type /Font /Subtype /Type0 /BaseFont /B /Encoding /Identity-H /DescendantFonts [44 0 R] /ToUnicode ${toUni} 0 R >>`;
    const taken = nums.map((n) => `/F${n} 9 Tf `).join("");
    return doc(
      [
        {
          content: `BT ${taken.repeat(times)}<0041> Tj ET`,
          resources: `/Font << ${nums.map((n) => `/F${n} ${n} 0 R`).join(" ")} >>`,
        },
      ],
      {
        objs: {
          44: "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /B /DW 500 >>",
          ...Object.fromEntries(
            nums.flatMap((n) => [
              [n, font(n + 100_000)],
              [n + 100_000, map(codes)],
            ]),
          ),
        },
      },
    );
  };
  // Each map's code is made a character of as the map is made.
  const kept = await readBy(() => readPdfRange(file(2, "9fff", 100), { from: 0 }));
  assert.equal(kept.value.text.pages[0].text, "A");
  assert.ok(kept.read < MIB, `${kept.read} characters`);
  const ended = await readBy(() => readPdfRange(file(4, "ffff", 1000), { from: 0 }));
  assert.ok(ended.value.notes.some(isWork));
  assert.ok(ended.value.active.some(isUnread));
  assert.ok(ended.read < 64 * MIB, `${ended.read} characters`);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an object of few bytes that would weigh more than one may, or a page tree of such, is not placed, and the notes and the active content say so", async () => {
  const isHeavy = ({ code, key, textLost }: any): boolean =>
    code === "over-bound" && key === "limit.pdf.object_weight" && textLost;
  const page = { content: "BT /F1 10 Tf (here) Tj ET" };
  const many = (item: string, times: number): string => `[${item.repeat(times)}]`;
  const lists = [many("()", 2_000_000), many("<<>>", 1_000_000), many("[]", 2_000_000), many("/A ", 1_300_000)];
  for (const value of lists) {
    const read = await readPdf(doc([page], { objs: { 50: packed({ 60: value }) } }));
    assert.equal(read.text.pages[0].text, "here");
    assert.ok(read.notes.some(isHeavy));
    assert.ok(read.active.some(isUnread));
  }
  // As many figures as one object can be written in are read.
  const figures = await readPdf(doc([page], { objs: { 50: packed({ 60: many("0 ", 1_500_000) }) } }));
  assert.ok(!figures.notes.some(isHeavy));
  const nodes = Array.from({ length: 20 }, (_, i) => 60 + i);
  const tree = await readPdf(
    build({
      1: "<< /Type /Catalog /Pages 60 0 R >>",
      50: packed(
        Object.fromEntries(nodes.map((n) => [n, `<< /Type /Pages /Kids [${n + 1} 0 R] /X ${many("()", 50_000)} >>`])),
      ),
    }),
  );
  assert.ok(tree.notes.some(isHeavy));
});

test("a page whose content makes far more than its bytes is read as far as it is held, or said to be over the ceiling", async () => {
  const link = "<< /Subtype /Link /Rect [0 0 9 9] /A << /S /URI /URI (http://a.b/) >> >>";
  const shown = async (content: string, extra = ""): Promise<any> =>
    readPdf(doc([{ content: { dict: "/Filter /FlateDecode", data: flate(content) }, extra }]));
  // Marks that weigh more than the page may, then glyphs more than are placed.
  const marked = await shown("(a)Tj ".repeat(3_500_000));
  assert.deepEqual(
    marked.text.undetermined.map(({ reason }: any) => reason),
    ["page-over-bound"],
  );
  const placed = await shown(`BT /F1 9 Tf (${"a".repeat(300_000)}) Tj ET`, `/Annots [${link}]`);
  assert.equal(placed.text.pages[0].text.length, 300_000);
  assert.deepEqual(placed.links[0].anchor, { text: null, why: "text-not-read", tier: 1 });
  const long = await shown(
    `BT /F1 9 Tf (${"\\a".repeat(100_000)}) Tj <${"62".repeat(100_000)}> Tj ET /${"N".repeat(100_000)} gs`,
  );
  assert.equal(long.text.pages[0].text, "a".repeat(100_000) + "b".repeat(100_000));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("what nested forms, a tree of names or a content's saved states hold together is held to a ceiling, past which the answer says what was not read", async () => {
  const isHeavy = ({ key }: any): boolean => key === "limit.pdf.object_weight";
  const reasons = (read: any): unknown[] => read.text.undetermined.map(({ reason, count }: any) => [reason, count]);
  const heavy = (times: number): string => `/Z [${"()".repeat(times)}]`;
  // Each form paints the next; the last shows text, and so do the others where `says` is given.
  const nested = (forms: number, times: number, says = "", painted = "/X Do"): Uint8Array => {
    const objs: Record<number, Body> = {
      [40 + forms]: { dict: `/Subtype /Form /Resources << ${FONTS} >>`, data: "BT /F1 9 Tf (deep) Tj ET" },
    };
    for (let i = 0; i < forms; i++) {
      objs[1000 + i] = packed({ [60 + i]: `<< /XObject << /X ${41 + i} 0 R >> ${FONTS} ${heavy(times)} >>` });
      objs[40 + i] = { dict: `/Subtype /Form /Resources ${60 + i} 0 R`, data: `${says}/X Do` };
    }
    return doc([{ content: painted, resources: "/XObject << /X 40 0 R >>" }], { objs });
  };
  const entered = await readPdf(nested(3, 20_000, "", "/X Do ".repeat(20)));
  assert.equal(entered.text.pages[0].text, "deep".repeat(20));
  assert.deepEqual([entered.notes.some(isHeavy), reasons(entered)], [false, []]);
  for (const [says, count] of [
    ["", 0],
    ["BT /F1 9 Tf (abc) Tj ET ", 3],
  ] as const) {
    const file = nested(3, 30_000, says);
    const left = await readPdf(file);
    assert.ok(left.notes.some(isHeavy));
    assert.deepEqual(reasons(left), [
      ["form-text-unread", count],
      ["images-undetermined", 0],
    ]);
    assert.equal(left.imagesWhy.code, "images-unreadable");
    assert.equal(await pageShowsText(await openPdf(file), 0), says === "" ? null : true);
  }

  const kids = Array.from({ length: 8 }, (_, i) => 60 + i);
  const names = kids.map((n) => [n, `<< /Names [(k${n}) << /D [100 0 R /Fit] ${heavy(30_000)} >>] >>`] as const);
  const to = (n: number): string => `<< /Subtype /Link /Rect [0 0 9 9] /Dest (k${n}) >>`;
  const linked = await readPdf(
    doc([{ content: "", extra: `/Annots [${to(60)} ${to(67)}]` }], {
      objs: Object.fromEntries(names.map(([n, value]) => [n + 1000, packed({ [n]: value })])),
      catalog: `/Names << /Dests << /Kids [${kids.map((n) => `${n} 0 R`).join(" ")}] >> >>`,
    }),
  );
  assert.deepEqual([linked.links[0].target.page, linked.links[1].target.why], [0, "named-dest-unresolved"]);
  assert.ok(linked.notes.some(isHeavy));

  const drawn = async (content: string): Promise<unknown[]> =>
    reasons(await readPdf(doc([{ content: { dict: "/Filter /FlateDecode", data: flate(content) } }])));
  assert.deepEqual(await drawn("q Q ".repeat(1_000_000)), []);
  assert.deepEqual(await drawn("q ".repeat(1_000_000)), [
    ["page-over-bound", 0],
    ["images-undetermined", 0],
  ]);
});

test("a heavy value after the word `trailer` that is no dictionary takes no room of the trailers, and nothing is lost for it", async () => {
  const text = `trailer [${"()".repeat(60_000)}]\n`.repeat(2);
  const file = doc([{ content: "BT /F1 10 Tf (here) Tj ET" }], {
    objs: { 50: { data: text }, 51: "<< /Title (Of the file) >>" },
    trailer: "trailer\n<< /Root 1 0 R /Info 51 0 R >>\n",
  });
  assert.equal((await readPdf(file)).metadata?.title, "Of the file");
});

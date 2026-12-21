// Text over the whole-read bound is read in bounded pieces: `textPlan` says how a declared size is read, and
// `readPartPieces` inflates a member in windows and hands it over as text in pieces, with readPart's refusals and its
// verification, made as the member ends.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateRawSync } from "node:zlib";
import * as C from "../contract.ts";
import { archiveTotalMax, memberMax, streamedTextBound, textBound } from "./support/limits.ts";
import { buildZip } from "./support/zip.ts";

const { textPlan, readPartPieces, pieceWhy, readPart, readContainer, cutAfterTag, cutBefore }: any = C;

const MIB = 1024 * 1024;
const BOUND = textBound;
const CEIL = streamedTextBound;

/** All the pieces of member `name`, and the answer. */
async function pieces(bytes: any, name: any, cut: any = cutAfterTag) {
  const container = readContainer(bytes);
  assert.equal(container.ok, true);
  const got: any[] = [];
  const r = await readPartPieces(bytes, container, name, cut, (p: any) => got.push(p));
  return { r, got };
}

/** `n` characters of markup with a `>` every 40, and a few multi-byte characters. */
function markup(n: any) {
  const unit = '<a x="é€😀">abcdefghijklmnopqrstu</a>'; // 31 chars, bytes differ (multi-byte)
  let s = "";
  while (s.length < n) s += unit;
  return s.slice(0, n);
}

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a text is read whole up to the bound, in pieces up to the ceiling, and not at all over it", () => {
  assert.equal(BOUND, 20 * MIB);
  assert.equal(CEIL, 32 * MIB);
  assert.deepEqual(textPlan(0), { read: "whole" });
  assert.deepEqual(textPlan(BOUND), { read: "whole" });
  for (const size of [BOUND + 1, 30 * MIB, CEIL]) {
    assert.deepEqual(textPlan(size), {
      read: "pieces",
      piecewise: {
        declared: size,
        bound: BOUND,
        key: "limit.office.text_bytes",
        metric: "declared-uncompressed-text-part-bytes",
      },
    });
  }
  const over = textPlan(CEIL + 1);
  assert.equal(over.read, "none");
  assert.deepEqual(over.guard, {
    ok: false,
    text: "undetermined",
    code: "over-size-bound",
    size: CEIL + 1,
    bound: CEIL,
    key: "limit.office.streamed_text_bytes",
    metric: "declared-uncompressed-text-part-bytes",
    final: true,
  });
  for (const odd of [undefined, null, NaN, "big", {}]) assert.equal(textPlan(odd).read, "none", String(odd));
});

test("a deflated member comes back in pieces that join to the whole member, each cut where asked", async () => {
  const text = markup(6 * MIB);
  const bytes = buildZip([{ name: "p.xml", data: text }]);
  const { r, got } = await pieces(bytes, "p.xml");
  assert.deepEqual(r, { ok: true, size: new TextEncoder().encode(text).length });
  assert.ok(got.length >= 3, `${got.length} pieces`);
  assert.equal(got.join(""), text);
  for (const p of got.slice(0, -1)) assert.ok(p.endsWith(">"), "a piece ends after a >");
  const whole = await readPart(bytes, readContainer(bytes), "p.xml");
  assert.equal(new TextDecoder().decode(whole.bytes), got.join(""));
});

test("a stored member, a byte-order mark and characters split across windows are decoded as a whole decode would", async () => {
  const text = "﻿" + markup(3 * MIB);
  for (const method of [0, 8]) {
    const bytes = buildZip([{ name: "p.xml", data: text, method }]);
    const { r, got } = await pieces(bytes, "p.xml");
    assert.equal(r.ok, true, `method ${method}`);
    assert.equal(got.join(""), text.slice(1), `method ${method}: the BOM is dropped as the one-shot decoder drops it`);
  }
});

test("a member read in pieces is never held whole", async () => {
  const text = markup(60 * MIB);
  const bytes = buildZip([{ name: "big.xml", data: text }]);
  assert.ok(bytes.length < 4 * MIB, `a highly compressible member: ${bytes.length} bytes`);
  const container = readContainer(bytes);
  let most = 0,
    total = 0,
    count = 0;
  const r = await readPartPieces(bytes, container, "big.xml", cutAfterTag, (p: any) => {
    most = Math.max(most, p.length);
    total += p.length;
    count++;
  });
  assert.equal(r.ok, true);
  assert.equal(total, text.length);
  assert.ok(most < 4 * MIB, `largest piece ${most}`);
  assert.ok(count > 30, `${count} pieces`);
});

test("a piece cut before an element ends before the last start of one", async () => {
  const row = (i: any) => `<row r="${i}"><c><v>${"9".repeat(60)}</v></c></row>`;
  let xml = "<s>";
  for (let i = 1; xml.length < 3 * MIB; i++) xml += row(i);
  xml += "</s>";
  const bytes = buildZip([{ name: "s.xml", data: xml }]);
  const { r, got } = await pieces(bytes, "s.xml", cutBefore(/<row\b/g));
  assert.equal(r.ok, true);
  assert.equal(got.join(""), xml);
  for (const p of got.slice(1)) assert.ok(p.startsWith("<row"), "a later piece starts at a row");
  for (const p of got.slice(0, -1)) assert.ok(!p.endsWith("<row"), "no piece ends inside the start of one");
});

test("a member read in pieces is refused as a whole read refuses it, verified as it ends", async () => {
  const text = markup(2 * MIB);
  const good: any[] = [{ name: "p.xml", data: text }];
  const cases: any[] = [
    ["crc-mismatch", buildZip([{ ...good[0], cd: { crc: 0x12345678 } }])],
    ["size-mismatch", buildZip([{ ...good[0], cd: { usize: text.length - 1000 } }])],
    ["size-mismatch", buildZip([{ ...good[0], cd: { usize: text.length + 1000 } }])],
    ["member-truncated", buildZip([{ ...good[0], cd: { csize: 1e8 } }])],
    ["unsupported-compression-method", buildZip([{ ...good[0], cd: { method: 12 }, local: { method: 12 } }])],
    ["inflate-failed", buildZip([{ ...good[0], compressed: new Uint8Array(5000).fill(0xff) }])],
  ];
  for (const [code, bytes] of cases) {
    const { r } = await pieces(bytes, "p.xml");
    assert.equal(r.ok, false, code);
    assert.equal(r.code, code);
    assert.equal(r.name, "p.xml");
    const whole = await readPart(bytes, readContainer(bytes), "p.xml");
    assert.equal(whole.code, code, `readPart refuses it the same way`);
  }
  const absent = await pieces(buildZip(good), "nope.xml");
  assert.deepEqual(absent.r, { ok: false, code: "part-absent", name: "nope.xml" });
  const bomb = await pieces(buildZip([{ ...good[0], cd: { usize: memberMax + 1 } }]), "p.xml");
  assert.deepEqual(bomb.r, {
    ok: false,
    code: "over-limit",
    key: "limit.archive.member_bytes",
    name: "p.xml",
    declared: memberMax + 1,
    limit: memberMax,
    final: true,
  });
  const total = await pieces(
    buildZip([good[0], { name: "other.xml", data: "x", cd: { usize: archiveTotalMax } }]),
    "p.xml",
  );
  assert.deepEqual([total.r.code, total.r.key], ["over-limit", "limit.archive.unpacked_bytes"]);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a member with no place to end a piece is refused with its size, final", async () => {
  const text = "<a>" + "x".repeat(9 * MIB) + "</a>";
  const bytes = buildZip([{ name: "p.xml", data: text }]);
  const { r } = await pieces(bytes, "p.xml", cutBefore(/<row\b/g));
  assert.deepEqual(r, { ok: false, code: "piece-unbounded", name: "p.xml", size: text.length, final: true });
});

test("a piece handler that throws is a stated refusal", async () => {
  const bytes = buildZip([{ name: "p.xml", data: markup(3 * MIB) }]);
  const container = readContainer(bytes);
  const r = await readPartPieces(bytes, container, "p.xml", cutAfterTag, () => {
    throw new Error("no");
  });
  assert.deepEqual(r, { ok: false, code: "reader-failed", name: "p.xml" });
  assert.deepEqual(await readPartPieces(bytes, container, "p.xml", cutAfterTag, () => {}), {
    ok: true,
    size: new TextEncoder().encode(markup(3 * MIB)).length,
  });
});

test("bytes given as an ArrayBuffer are read as bytes in a view are", async () => {
  const text = markup(2 * MIB);
  const bytes = buildZip([{ name: "p.xml", data: text }]);
  const container = readContainer(bytes);
  const viaBuffer: any[] = [];
  const r = await readPartPieces(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    container,
    "p.xml",
    cutAfterTag,
    (p: any) => viaBuffer.push(p),
  );
  assert.equal(r.ok, true);
  assert.equal(viaBuffer.join(""), text);
  const raw = deflateRawSync(Buffer.from(text));
  assert.ok(raw.length > 0);
});

test("a member with no place to end a piece is stated over the size bound, and any other refusal as it is", () => {
  assert.deepEqual(pieceWhy({ ok: false, code: "piece-unbounded", name: "p.xml", size: 99, final: true }), {
    code: "over-size-bound",
    detail: "piece-unbounded",
    size: 99,
    final: true,
  });
  assert.deepEqual(pieceWhy({ ok: false, code: "crc-mismatch", name: "p.xml" }), { code: "crc-mismatch" });
  assert.deepEqual(pieceWhy(undefined), { code: undefined });
});

test("the next piece waits for the handler's promise, so a reader can yield between pieces", async () => {
  const bytes = buildZip([{ name: "p.xml", data: markup(5 * MIB) }]);
  const container = readContainer(bytes);
  const events: any[] = [];
  const handler = async (piece: any) => {
    events.push("piece");
    await new Promise((resolve: any) => setTimeout(resolve, 3));
    events.push("yielded");
    return piece.length;
  };
  const r = await readPartPieces(bytes, container, "p.xml", cutAfterTag, handler);
  assert.equal(r.ok, true);
  assert.ok(events.filter((e: any) => e === "piece").length >= 4, events.join());
  // never two pieces without the handler's own yield between them
  for (let i = 0; i < events.length; i += 2) assert.deepEqual(events.slice(i, i + 2), ["piece", "yielded"]);
  // a timer that fires while the handler waits runs between two pieces
  const order: any[] = [];
  const timer = setInterval(() => order.push("tick"), 1);
  await readPartPieces(bytes, container, "p.xml", cutAfterTag, async () => {
    order.push("piece");
    await new Promise((resolve: any) => setTimeout(resolve, 5));
  });
  clearInterval(timer);
  const firstTwo = order.slice(order.indexOf("piece") + 1, order.indexOf("piece", order.indexOf("piece") + 1));
  assert.ok(firstTwo.includes("tick"), order.join());
  // a handler that returns nothing behaves as before, and a promise that rejects is reader-failed
  const plain: any[] = [];
  assert.equal(
    (
      await readPartPieces(bytes, container, "p.xml", cutAfterTag, (p: any) => {
        plain.push(p);
      })
    ).ok,
    true,
  );
  assert.equal(plain.join("").length, 5 * MIB);
  const rejected = await readPartPieces(bytes, container, "p.xml", cutAfterTag, () => Promise.reject(new Error("no")));
  assert.deepEqual(rejected, { ok: false, code: "reader-failed", name: "p.xml" });
});

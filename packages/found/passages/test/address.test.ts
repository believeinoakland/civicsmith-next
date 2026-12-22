// The content address against addresses the earlier system computed (`fixtures/imported-addresses.json`: capture,
// extent, the chain's canonical text, address), so the expectation is never this package's own output.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contentAddress, type Extent, readExtent } from "../contract.ts";

const sha256 = (text: string): string => createHash("sha256").update(text, "utf8").digest("hex");
const rows = JSON.parse(
  readFileSync(new URL("./fixtures/imported-addresses.json", import.meta.url), "utf8"),
) as readonly (readonly [string, unknown, string | null, string])[];

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
test("every kind of extent, with a chain and without, gives the address imported content already has", () => {
  assert.ok(rows.some(([, , chain]) => chain !== null) && rows.some(([, , chain]) => chain === null));
  for (const [capture, value, chain, address] of rows) {
    const read = readExtent(value);
    assert.ok(read.ok, JSON.stringify(value));
    assert.equal(contentAddress(capture, read.extent, chain, sha256), address, JSON.stringify(value));
  }
});

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
test("another capture, another passage or another chain is another address; another human form is not", () => {
  const page: Extent = { kind: "pdf-page", ref: "page 1", page: 0 };
  const of = (capture: string, extent: Extent, chain: string | null) => contentAddress(capture, extent, chain, sha256);
  const one = of("aa", page, null);
  assert.notEqual(of("ab", page, null), one);
  assert.notEqual(of("aa", { ...page, page: 1 }, null), one);
  assert.notEqual(of("aa", page, "[]"), one, "an empty chain is not an absent one");
  assert.equal(of("aa", { ...page, ref: "the first page" }, null), one);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { laterVersion } from "../contract.ts";

const safari = (version: string): string =>
  `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Safari/605.1.15`;
const iphone = (system: string): string =>
  `Mozilla/5.0 (iPhone; CPU iPhone OS ${system} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148`;
const pixel = (model: string, version = "150.0.0.0"): string =>
  `Mozilla/5.0 (Linux; Android 16; Pixel ${model}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version} Mobile`;
const later = (before: string | null, now: string | null): boolean =>
  laterVersion({ identification: before, hints: [] }, { identification: now, hints: [] });

// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
test("a browser is followed to its later version, and never to another browser", () => {
  const followed: readonly (readonly [string, string])[] = [
    [safari("26.0"), safari("26.0.1")],
    [safari("26.0.1"), safari("26.1")],
    [safari("9.1"), safari("26.0")],
    [iphone("18_5"), iphone("18_6_2")],
    [iphone("18_6_2"), iphone("18_7")],
    [iphone("18_7"), iphone("26_0")],
    [pixel("8", "149.0.0.0"), pixel("8", "150.0.0.0")],
    ["Agent/99999999999999999998", "Agent/99999999999999999999"],
  ];
  for (const [before, now] of followed) assert.equal(later(before, now), true, `${before} then ${now}`);
  const others: readonly (readonly [string | null, string | null])[] = [
    [safari("26.0"), safari("26.0")],
    [safari("26.0"), safari("26.0.0")],
    [safari("26.1"), safari("26.0.1")],
    [pixel("8"), pixel("9")],
    [pixel("8", "149.0.0.0"), pixel("9", "150.0.0.0")],
    [safari("26.0"), iphone("26_1")],
    ["A/1 B/2", "A/2 B/1"],
    [null, safari("26.0")],
    [safari("26.0"), null],
  ];
  for (const [before, now] of others) assert.equal(later(before, now), false, `${before} then ${now}`);
});

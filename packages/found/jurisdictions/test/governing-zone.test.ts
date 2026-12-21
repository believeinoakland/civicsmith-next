import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, governingZone, list } from "./support.ts";

const IDS: any = list().map((p: any) => p.id);
const zoneOf: any = (ids: any) => {
  const r = combine(ids);
  return r.ok && r.view.time_zone ? r.view.time_zone.value : null;
};
const ONE: any = IDS.find((id: any) => zoneOf([id]) !== null);

test("A valid team zone wins over the profiles' zone, and holds with no profile", () => {
  assert.ok(ONE, "control: a held profile states a zone");
  assert.notEqual(zoneOf([ONE]), "Asia/Tokyo");
  assert.equal(governingZone([ONE], "Asia/Tokyo"), "Asia/Tokyo");
  assert.equal(governingZone([], "Asia/Tokyo"), "Asia/Tokyo");
  assert.equal(governingZone(null, "UTC"), "UTC");
  assert.equal(governingZone(undefined, "America/Toronto"), "America/Toronto");
  assert.equal(governingZone(["no-such-profile"], "Europe/Paris"), "Europe/Paris");
});

test("An invalid or absent team zone falls back to the combined view's zone", () => {
  const want: any = zoneOf([ONE]);
  for (const bad of [
    undefined,
    null,
    "",
    "Not/AZone",
    "Oakland",
    5,
    {},
    [],
    true,
    "america/los_angeles ",
    () => 1,
  ] as any[])
    assert.equal(governingZone([ONE], bad), want, String(bad));
  assert.equal(governingZone([ONE], undefined), want);
});

test("No profiles, a list that does not combine, and non-list inputs answer null (or the team zone) without throwing", () => {
  const bad: any = [
    [],
    ["no-such-profile"],
    "oakland-alameda",
    null,
    undefined,
    7,
    {},
    { 0: ONE, length: 1 },
    [null],
    [{}],
    [5],
  ];
  for (const ids of bad) {
    assert.equal(governingZone(ids, undefined), null, JSON.stringify(ids));
    assert.equal(governingZone(ids, "x"), null, JSON.stringify(ids));
    assert.equal(governingZone(ids, "Asia/Tokyo"), "Asia/Tokyo", JSON.stringify(ids));
  }

  if (IDS.length > 1 && combine(IDS).ok && !zoneOf(IDS)) assert.equal(governingZone(IDS, undefined), null);
});

test("Never throws, whatever the inputs", () => {
  const hostile: any = {
    get length() {
      throw new Error("x");
    },
  };
  const toxic: any = {
    toString() {
      throw new Error("x");
    },
  };
  const proxy = new Proxy([], {
    get() {
      throw new Error("x");
    },
  });
  for (const a of [hostile, toxic, proxy, Symbol("s"), 1n, NaN] as any[])
    for (const b of [hostile, toxic, Symbol("s"), 1n, NaN] as any[]) assert.doesNotThrow(() => governingZone(a, b));
  assert.equal(governingZone.length, 2);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { compareInstants, type Instant, instantAt, parseInstant } from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const instant = (s: string): Instant => value(parseInstant(s));

test("an instant is read in either written form", () => {
  for (const ok of [
    "2026-09-30T12:00:00Z",
    "2026-09-30T12:00:00.000Z",
    "2026-09-30T23:59:59.999Z",
    "0000-01-01T00:00:00Z",
    "9999-12-31T23:59:59Z",
    "2024-02-29T00:00:00Z",
    "2000-02-29T00:00:00Z",
  ]) {
    assert.equal(value(parseInstant(ok)), ok);
  }
});

test("a value in neither written form, or naming no real moment, is instant_malformed", () => {
  for (const bad of [
    "2026-09-30T12:00:00+00:00",
    "2026-09-30T12:00:00",
    "2026-09-30 12:00:00Z",
    "2026-09-30t12:00:00Z",
    "2026-09-30T12:00:00z",
    "26-09-30T12:00:00Z",
    "2026-9-30T12:00:00Z",
    "2026-09-30T12:00Z",
    " 2026-09-30T12:00:00Z",
    "2026-09-30T12:00:00Z ",
    "2026-09-30T12:00:00Z\n",
    "2026-09-30",
    "2026-09-30T12:00:00.0Z",
    "2026-09-30T12:00:00.0000Z",
    "0000-00-00T00:00:00Z",
    "2026-13-01T00:00:00Z",
    "2026-04-31T00:00:00Z",
    "2026-02-29T00:00:00Z",
    "1900-02-29T00:00:00Z",
    "2026-09-30T24:00:00Z",
    "2026-09-30T12:60:00Z",
    "2026-09-30T12:00:60Z",
    "+02026-09-30T12:00:00Z",
    "",
    null,
    1,
    new Date(0),
  ]) {
    refusedWith(parseInstant(bad), "instant_malformed", String(bad));
  }
});

test("instantAt writes a clock's moment to the second, cutting the milliseconds, or to the millisecond", () => {
  assert.equal(instantAt(0, "second"), "1970-01-01T00:00:00Z");
  assert.equal(instantAt(0, "millisecond"), "1970-01-01T00:00:00.000Z");
  assert.equal(instantAt(1790856000999, "second"), "2026-10-01T12:00:00Z");
  assert.equal(instantAt(1790856000999, "millisecond"), "2026-10-01T12:00:00.999Z");
  assert.equal(instantAt(-1, "second"), "1969-12-31T23:59:59Z");
  for (const ms of [0, -1, 1, 951782400000, 253402300799999, -62167219200000]) {
    for (const precision of ["second", "millisecond"] as const) {
      assert.equal(parseInstant(instantAt(ms, precision)).ok, true, `${ms} ${precision}`);
    }
  }
});

test("instants compare as moments across precisions, never as text", () => {
  assert.equal(compareInstants(instant("2026-09-30T12:00:00Z"), instant("2026-09-30T12:00:00.000Z")), 0);
  assert.ok(compareInstants(instant("2026-09-30T12:00:00Z"), instant("2026-09-30T12:00:00.001Z")) < 0);
  // As text, `.` sorts before `Z`, so the later moment would sort first.
  assert.ok(compareInstants(instant("2026-09-30T12:00:01Z"), instant("2026-09-30T12:00:00.999Z")) > 0);
  assert.ok(compareInstants(instant("0999-12-31T23:59:59Z"), instant("1000-01-01T00:00:00Z")) < 0);
  let seed = 11;
  const rnd = (): number => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed;
  };
  for (let i = 0; i < 500; i++) {
    const a = (rnd() % 253402300799) * 1000 + (rnd() % 1000) - 62135596800000 / 2;
    const b = a + ((rnd() % 5000) - 2500);
    const pa = i % 2 === 0 ? "second" : "millisecond";
    const ia = instantAt(a, pa);
    const ib = instantAt(b, "millisecond");
    const want = Math.sign(Date.parse(ia) - Date.parse(ib));
    assert.equal(Math.sign(compareInstants(ia, ib)), want, `${ia} ${ib}`);
  }
});

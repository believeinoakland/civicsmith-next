import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type JsonValue } from "../contract.ts";

const sortDeep = (v: JsonValue): JsonValue =>
  Array.isArray(v)
    ? v.map(sortDeep)
    : v !== null && typeof v === "object"
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, sortDeep((v as { [key: string]: JsonValue })[k] as JsonValue)]),
        )
      : v;

test("canonical JSON is compact, sorts keys at every depth, keeps array order and writes scalars as JSON does", () => {
  assert.equal(
    canonicalJson({ b: 1, a: [3, { d: null, c: "x" }], "": true }),
    '{"":true,"a":[3,{"c":"x","d":null}],"b":1}',
  );
  for (const s of [0, -0, 1.5, -2, "", 'é "\\', true, false, null, 1e21]) {
    assert.equal(canonicalJson(s), JSON.stringify(s), String(s));
  }
});

test("a number that is not finite is written null", () => {
  assert.equal(canonicalJson(Number.NaN), "null");
  assert.equal(canonicalJson([Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]), "[null,null]");
  assert.equal(canonicalJson({ a: Number.NaN }), '{"a":null}');
});

test("keys sort by UTF-16 code unit, not by locale", () => {
  assert.equal(
    canonicalJson({ b: 0, B: 0, a: 0, "10": 0, "9": 0, é: 0, Z: 0, "\u{1F600}": 0, "\uFFFF": 0 }),
    '{"10":0,"9":0,"B":0,"Z":0,"a":0,"b":0,"é":0,"\u{1F600}":0,"\uFFFF":0}',
  );
});

test("equal values built in any key order give the same text, and the text parses back to the value", () => {
  let seed = 7;
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const gen = (d: number): JsonValue => {
    const r = rnd();
    if (d > 3 || r < 0.3) return [null, true, false, 0, -1, 2.5, "s", "", "é"][Math.floor(rnd() * 9)] as JsonValue;
    if (r < 0.6) return Array.from({ length: Math.floor(rnd() * 4) }, () => gen(d + 1));
    const o: { [key: string]: JsonValue } = {};
    for (let i = Math.floor(rnd() * 5); i > 0; i--) o[`k${Math.floor(rnd() * 20)}`] = gen(d + 1);
    return o;
  };
  const shuffle = (v: JsonValue): JsonValue =>
    Array.isArray(v)
      ? v.map(shuffle)
      : v !== null && typeof v === "object"
        ? Object.fromEntries(
            Object.keys(v)
              .reverse()
              .map((k) => [k, shuffle((v as { [key: string]: JsonValue })[k] as JsonValue)]),
          )
        : v;
  for (let i = 0; i < 500; i++) {
    const v = gen(0);
    const c = canonicalJson(v);
    assert.equal(c, JSON.stringify(sortDeep(v)));
    assert.equal(canonicalJson(shuffle(v)), c);
    assert.equal(canonicalJson(JSON.parse(c) as JsonValue), c);
  }
});

test("a hole or undefined that a cast lets through is written as JSON.stringify writes it, so the text is JSON", () => {
  const holes = [1, , 3] as unknown as JsonValue;
  assert.equal(canonicalJson(holes), "[1,null,3]");
  assert.equal(canonicalJson([undefined] as unknown as JsonValue), "[null]");
  assert.equal(canonicalJson({ b: 1, a: undefined, c: [undefined] } as unknown as JsonValue), '{"b":1,"c":[null]}');
  for (const v of [holes, { a: undefined, b: { c: undefined } }] as unknown as JsonValue[])
    assert.deepEqual(JSON.parse(canonicalJson(v)), JSON.parse(JSON.stringify(v)));
});

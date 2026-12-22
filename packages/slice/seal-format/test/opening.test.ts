import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import {
  OPENING_BYTES,
  OPENING_LINES,
  type Opening,
  readOpening,
  SEAL_FORMAT,
  SEAL_TOKEN_BYTES,
  writeOpening,
} from "../contract.ts";
import { b64, hash, record, sealed, tokenOver, value } from "./support.ts";

const OPENING = sealed(3);
const TEXT = writeOpening(OPENING);
const WHOLE = { ok: false, code: "opening_malformed" };
const at = (path: string) => ({ ...WHOLE, at: path });

/** The opening as canonical text with one field, by its path, set to a value or, for `undefined`, taken away. */
function altered(path: readonly (string | number)[], to: unknown): string {
  const copy = JSON.parse(TEXT);
  let holder = copy;
  for (const step of path.slice(0, -1)) holder = holder[step];
  const last = path[path.length - 1] as string | number;
  if (to === undefined) delete holder[last];
  else holder[last] = to;
  return canonicalJson(copy as JsonValue);
}

test("an opening is read back from its text as it was written, and the same opening gives the same bytes", () => {
  assert.deepEqual(value(readOpening(TEXT)), OPENING);
  assert.equal(TEXT, canonicalJson(JSON.parse(TEXT)));
  const { format, ...rest } = OPENING;
  assert.equal(writeOpening({ ...rest, format }), TEXT);
});

// canon:md8pv8 — Nothing crosses to the public outside a signed case
test("what a caller's value carries beside an opening's fields is not written", () => {
  const more = {
    ...OPENING,
    closed: 12,
    work: OPENING.work.map((line) => ({ ...line, member: "alice", place: { ...line.place, of: 40 } })),
    project: { ...OPENING.project, secret: hash("secret"), place: { ...OPENING.project.place, of: 3 } },
    timestamp: { ...OPENING.timestamp, tried: 2 },
  } as unknown as Opening;
  assert.equal(writeOpening(more), TEXT);
});

test("the largest opening, with the longest token, is within the most bytes and is read", () => {
  let more = SEAL_TOKEN_BYTES;
  const stated = "20261222120000Z";
  while (tokenOver(hash("any"), stated, more).length > SEAL_TOKEN_BYTES) more--;
  const token = tokenOver(hash("any"), stated, more);
  assert.equal(token.length, SEAL_TOKEN_BYTES);
  const text = writeOpening(sealed(OPENING_LINES, { ...OPENING.timestamp, token: b64(token) }));
  assert.ok(Buffer.byteLength(text) < OPENING_BYTES);
  assert.equal(value(readOpening(text)).work.length, OPENING_LINES);

  const long = (id: string): Id<string> => id.padEnd(2000, "a") as Id<string>;
  const opening = value(readOpening(text));
  const longest = {
    ...opening,
    case: long(opening.case) as string as Id<"CASE">,
    edition: Number.MAX_SAFE_INTEGER,
    part: Number.MAX_SAFE_INTEGER,
    parts: Number.MAX_SAFE_INTEGER,
    team: long(opening.team) as string as Opening["team"],
    work: opening.work.map((line) => ({ ...line, record: long(line.record) })) as unknown as Opening["work"],
    timestamp: { ...opening.timestamp, service: "a".repeat(2000) },
  };
  assert.equal(readOpening(writeOpening(longest)).ok, true, "ids of 2,000 bytes");
});

test("an opening whose ids make it longer than one may be is written, and refused when read", () => {
  const work = sealed(OPENING_LINES).work.map((line) => ({ ...line, record: line.record.padEnd(6000, "a") }));
  const text = writeOpening({ ...OPENING, work: work as unknown as Opening["work"] });
  assert.ok(Buffer.byteLength(text) > OPENING_BYTES);
  assert.deepEqual(readOpening(text), WHOLE);
});

test("a text that names no format read here is refused as such, whatever else it holds", () => {
  const unknown = { ok: false, code: "opening_format_unknown" };
  for (const text of [
    altered(["format"], "civicsmith-weekly-seal/2"),
    altered(["format"], undefined),
    altered(["format"], [SEAL_FORMAT]),
    '{ "format": "civicsmith-case/1" }',
    "{}",
  ]) {
    assert.deepEqual(readOpening(text), unknown, text.slice(0, 80));
  }
});

test("a text that as a whole is no opening is refused with no path", () => {
  for (const [why, text] of [
    ["no text", ""],
    ["not JSON", TEXT.slice(0, -1)],
    ["a list", `[${TEXT}]`],
    ["a string", JSON.stringify(TEXT)],
    ["null", "null"],
    ["a line break after it", `${TEXT}\n`],
    ["a byte order mark", `\uFEFF${TEXT}`],
    ["space within", JSON.stringify(JSON.parse(TEXT), null, 1)],
    ["fields in another order", JSON.stringify({ week: 1, ...JSON.parse(TEXT) })],
    ["a field twice", TEXT.replace('"part":1,', '"part":1,"part":1,')],
    ["a number written another way", TEXT.replace('"edition":1,', '"edition":1.0,')],
    ["a character needlessly escaped", TEXT.replace("CASE-", "\\u0043ASE-")],
    ["not a text", undefined],
  ] as const) {
    assert.deepEqual(readOpening(text as string), WHOLE, why);
  }
});

test("a text over the most bytes is refused, counted in UTF-8 and not in characters", () => {
  const room = OPENING_BYTES - Buffer.byteLength(altered(["timestamp", "service"], ""));
  const service = (text: string) => readOpening(altered(["timestamp", "service"], text));
  assert.equal(service("a".repeat(room)).ok, true);
  assert.deepEqual(service("a".repeat(room + 1)), WHOLE);
  for (const [character, bytes] of [
    ["é", 2],
    ["語", 3],
    ["𝄞", 4],
  ] as const) {
    const most = Math.floor(room / bytes);
    assert.equal(service(character.repeat(most)).ok, true, character);
    assert.deepEqual(service(character.repeat(most + 1)), WHOLE, character);
  }
});

test("each field that is not as an opening has it is named by its path", () => {
  const h = hash("other");
  const [first] = OPENING.work;
  const beside = first.place.beside;
  const cases: readonly (readonly [readonly (string | number)[], unknown, string?])[] = [
    [["case"], "DOC-2026-0001-meeting-minutes"],
    [["case"], "CASE-26-1"],
    [["edition"], 0],
    [["edition"], 1.5],
    [["edition"], "1"],
    [["team"], "Example Team"],
    [["week"], "2025-W53"],
    [["week"], 51],
    [["part"], 0],
    [["part"], 2],
    [["parts"], 0],
    [["root"], h.toUpperCase()],
    [["work"], []],
    [["work"], {}],
    [["work", 1], null],
    [["work", 1, "record"], "minutes"],
    [["work", 1, "as"], "read"],
    [["work", 1, "salt"], h.slice(1)],
    [["work", 1, "place"], 5],
    [["work", 1, "place", "at"], -1],
    [["work", 1, "place", "at"], 2 ** 24],
    [["work", 1, "place", "at"], 0.5],
    [["work", 1, "place", "beside"], beside.slice(1)],
    [
      ["work", 1, "place", "beside"],
      [...beside, h],
    ],
    [["work", 1, "place", "beside", 23], "", "work[1].place.beside[23]"],
    [["project", "project"], ""],
    [["project", "project"], "PROJ-2026-0001-secret-merger"],
    [["project", "project"], "PROJ-2026-0a1b2c3d4e5f6a7b-secret-merger"],
    [["project", "project"], "PROJ-2026-0001"],
    [["project", "project"], "DOC-2026-0001-secret-merger"],
    [["project", "project"], "DOC-2026-0a1b2c3d4e5f6a7b"],
    [["project", "root"], null],
    [["project", "salt"], 1],
    [["project", "place", "at"], 2 ** 24],
    [["timestamp", "service"], null],
    [["timestamp", "states"], "2026-12-22"],
  ];
  const written = (path: readonly (string | number)[]): string =>
    path.reduce<string>(
      (so, step) => (typeof step === "number" ? `${so}[${step}]` : so === "" ? step : `${so}.${step}`),
      "",
    );
  for (const [path, to, named] of cases) {
    assert.deepEqual(readOpening(altered(path, to)), at(named ?? written(path)), `${written(path)}: ${String(to)}`);
  }

  // Every field is needed, and none besides is passed over.
  const fields: (readonly (string | number)[])[] = [
    ...Object.keys(OPENING).map((name) => [name]),
    ...Object.keys(first).map((name) => ["work", 0, name]),
    ...Object.keys(first.place).map((name) => ["work", 0, "place", name]),
    ...Object.keys(OPENING.project).map((name) => ["project", name]),
    ...Object.keys(OPENING.timestamp).map((name) => ["timestamp", name]),
  ].filter(([name]) => name !== "format");
  for (const path of fields) assert.deepEqual(readOpening(altered(path, undefined)), at(written(path)), written(path));
  for (const holder of [[], ["work", 0], ["work", 0, "place"], ["project"], ["timestamp"]]) {
    const path = [...holder, "note"];
    assert.deepEqual(readOpening(altered(path, 1)), at(written(path)), written(path));
  }
});

test("where several fields are wrong the first is named, in the order an opening declares them", () => {
  const several = (...changes: readonly (readonly [readonly (string | number)[], unknown])[]): string => {
    const copy = JSON.parse(TEXT);
    for (const [path, to] of changes) {
      const holder = path.slice(0, -1).reduce((one, step) => one[step], copy);
      holder[path[path.length - 1] as string | number] = to;
    }
    return canonicalJson(copy as JsonValue);
  };
  const root = [["root"], "x"] as const;
  const first = record(1);
  for (const [changes, path] of [
    [[[["part"], 2], root], "part"],
    [
      [
        [["part"], 2],
        [["parts"], 0],
      ],
      "parts",
    ],
    [[[["work", 2, "record"], first], root], "work[2].record"],
    [
      [
        [["work", 2, "record"], first],
        [["work", 2, "salt"], "x"],
      ],
      "work[2].record",
    ],
    [
      [
        [["work", 2, "record"], first],
        [["work", 1, "salt"], "x"],
      ],
      "work[1].salt",
    ],
    [
      [
        [["work", 2, "record"], first],
        [["work", 2, "as"], { toString: 1 }],
      ],
      "work[2].as",
    ],
    [
      [
        [["work", 2, "place", "at"], 5],
        [["work", 2, "place", "beside"], []],
      ],
      "work[2].place.at",
    ],
    [
      [
        [["work", 1, "place", "at"], 5],
        [["work", 2, "record"], first],
      ],
      "work[1].place.at",
    ],
    [[[["aaa"], 1], root], "root"],
    [[[["work", 0, "aaa"], 1], root], "work[0].aaa"],
  ] as const) {
    assert.deepEqual(readOpening(several(...changes)), at(path), JSON.stringify(changes));
  }
});

test("more lines than one opening holds, a line twice, and two lines at one place are refused", () => {
  assert.deepEqual(readOpening(writeOpening(sealed(OPENING_LINES + 1))), at("work"));
  assert.deepEqual(readOpening(altered(["work", 2, "record"], record(1))), at("work[2].record"));
  assert.equal(readOpening(altered(["work", 1, "record"], record(1))).ok, true, "worked on, and cited too");
  assert.deepEqual(readOpening(altered(["work", 2, "place", "at"], 5)), at("work[2].place.at"));
});

test("a token is padded base64 in its one spelling, and no longer than a token may be", () => {
  const token = (text: string) => readOpening(altered(["timestamp", "token"], text));
  for (const good of ["TQ==", "TWE=", "TWFu", b64(new Uint8Array(SEAL_TOKEN_BYTES))]) {
    assert.equal(token(good).ok, true, good.slice(0, 8));
  }
  for (const bad of [
    "TQ",
    "TR==",
    "TWF=",
    "T===",
    "TW Fu",
    "TWF-",
    "TWFu\n",
    b64(new Uint8Array(SEAL_TOKEN_BYTES + 1)),
  ]) {
    assert.deepEqual(token(bad), at("timestamp.token"), bad.slice(0, 8));
  }
});

test("a hostile text is refused and never throws", () => {
  const deep = (open: string, close: string): string => {
    const n = Math.floor((OPENING_BYTES - TEXT.length - 100) / (open.length + close.length));
    return `${open.repeat(n)}1${close.repeat(n)}`;
  };
  assert.deepEqual(readOpening("[".repeat(OPENING_BYTES)), WHOLE);
  assert.deepEqual(readOpening(deep("[", "]")), WHOLE);
  for (const nested of [deep("[", "]"), deep('{"a":', "}")]) {
    assert.deepEqual(readOpening(TEXT.replace('"edition":1', () => `"edition":${nested}`)), at("edition"));
    // One space makes it no canonical text, however deep a value nests.
    assert.deepEqual(readOpening(TEXT.replace('"edition":1', () => ` "edition":${nested}`)), WHOLE);
    assert.deepEqual(readOpening(`{"format":"another/1","x":${nested}}`), {
      ok: false,
      code: "opening_format_unknown",
    });
  }
  const long = `DOC-2026-0001${"-a".repeat(150_000)}`;
  assert.equal(readOpening(altered(["work", 0, "record"], long)).ok, true);
  assert.deepEqual(readOpening(altered(["work", 0, "record"], `${long}!`)), at("work[0].record"));
  assert.deepEqual(readOpening(altered(["team"], `${"a-".repeat(150_000)}!`)), at("team"));
  assert.deepEqual(readOpening(`{"__proto__":{"a":1},${TEXT.slice(1)}`), at("__proto__"));
  assert.deepEqual(readOpening(`{"__proto__":{"format":"${SEAL_FORMAT}"}}`), {
    ok: false,
    code: "opening_format_unknown",
  });
});

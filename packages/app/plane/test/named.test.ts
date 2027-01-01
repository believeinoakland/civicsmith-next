// What an answer's words are of where they rest on a thing that is held no more, and was limited to some projects.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { type Known, named, namedInImported, type Way } from "../src/named.ts";

const id = (text: string) => text as Id<string>;
const [HELD, OPEN, LIMITED, BOTH, LATE] = [
  id("INFO-2026-aaaaaaaaaaaaaaaa"),
  id("INFO-2026-bbbbbbbbbbbbbbbb"),
  id("INFO-2026-cccccccccccccccc"),
  id("INFO-2026-dddddddddddddddd"),
  id("INFO-2026-eeeeeeeeeeeeeeee"),
];
const NORM = id("NORM-2026-aaaaaaaaaaaaaaaa");
const [A, B] = [id("PROJ-2026-aaaaaaaaaaaaaaaa"), id("PROJ-2026-bbbbbbbbbbbbbbbb")];
const [OF_OPEN, OF_LIMITED, OF_BOTH] = ["1".repeat(64), "2".repeat(64), "3".repeat(64)];

const WAYS: { readonly [key: string]: Way } = {
  [OF_OPEN]: { project: null, ids: [HELD, OPEN] },
  [OF_LIMITED]: { project: null, ids: [HELD, LIMITED] },
  [OF_BOTH]: { project: A, ids: [BOTH] },
};
const LIMITS: { readonly [id: string]: readonly Id<string>[] } = {
  [LIMITED]: [A],
  [BOTH]: [A, B],
  [LATE]: [A],
  [NORM]: [A, B],
};
const KNOWN: Known = {
  isHeld: (one) => one === HELD,
  workOf: () => null,
  goneLately: () => new Set([LATE]),
  limitAsGone: (one) => {
    // One still held is judged by itself, by how it is limited when the words are shown.
    assert.notEqual(one, HELD);
    return LIMITS[one] ?? null;
  },
  behindKey: (digest) => [WAYS[digest] ?? []].flat(),
  holding: () => [],
};
const of = (answered: JsonValue) => named(KNOWN)({}, answered);

// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
test("words of a table that rests on a limited paper gone long ago are of that paper, among the things", () => {
  assert.deepEqual(of({ table: OF_LIMITED }), {
    documents: [HELD],
    things: [LIMITED],
    work: [],
  });
  assert.deepEqual(of({ table: OF_OPEN }), { documents: [HELD], things: [], work: [] });
  // One limited to several is named once, beside the project that the table was made in.
  assert.deepEqual(of({ table: OF_BOTH }), {
    documents: [],
    things: [BOTH],
    work: [
      { project: A, what: OF_BOTH },
      { project: A, what: BOTH },
    ],
  });
});

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
test("so are words that name such a paper outright; a norm's are of each project it was limited to; and a paper just removed is named beside", () => {
  assert.deepEqual(of([HELD, LIMITED, NORM]), {
    documents: [HELD],
    things: [LIMITED],
    work: [
      { project: A, what: NORM },
      { project: B, what: NORM },
    ],
  });
  assert.deepEqual(of(LATE), { documents: [LATE], things: [LATE], work: [] });
});

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
test("what came published from elsewhere is of no project's own, whatever a paper that it names was limited to", () => {
  assert.deepEqual(namedInImported(KNOWN)({}, [HELD, LIMITED]), { documents: [HELD], things: [], work: [] });
});

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
test("a question that a case from elsewhere names is no thing that the record is asked of, as it is in any other answer", () => {
  const QUESTION = id("INQ-2026-aaaaaaaaaaaaaaaa");
  const known: Known = { ...KNOWN, isHeld: (one) => one === HELD || one === QUESTION };
  const edition = { findings: [{ question: QUESTION }], documents: [HELD] };
  assert.deepEqual(named(known)({}, edition), { documents: [HELD], things: [QUESTION], work: [] });
  assert.deepEqual(namedInImported(known)({}, edition), { documents: [HELD], things: [], work: [] });
});

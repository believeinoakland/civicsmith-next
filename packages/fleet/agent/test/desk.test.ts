import assert from "node:assert/strict";
import { test } from "node:test";
import { answerDesk, type CallTold, type Desk, type Held } from "../contract.ts";

const HELD: Held = { run: "RUN-1", segment: "SEG-1", bearer: "bearer-1" };
const NONE = { input: null, output: null, cache_read: null, cache_write: null, cache_write_long: null, search: null };
const TOLD: CallTold = {
  call: "call-1",
  connecting: 1,
  at: "2026-12-23T10:00:00.000Z",
  metered: NONE,
  cost: null,
  answeredBy: null,
  ended: "answered",
  charged: "not_said",
  opening: null,
  searched: [{ words: "w", engine: null, came: "answered" }],
  trouble: { what: "limit", until: null },
};
const halts: Desk = {
  next: async () => ({ halt: true }),
  leave: async () => ({ halt: true }),
  told: async () => ({ halt: true }),
  use: async () => ({ halt: true }),
  toldLater: async () => ({ known: true }),
};
const ask = async (desk: Desk, path: string, given: unknown, method = "POST") => {
  const body = method === "GET" ? {} : { body: typeof given === "string" ? given : JSON.stringify(given) };
  const answer = await answerDesk(desk, new Request(`https://desk/${path}`, { method, ...body }));
  const said = await answer.text();
  return { status: answer.status, said: said === "" ? null : (JSON.parse(said) as unknown) };
};

// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
test("each thing asked reaches the desk as it was asked, and its answer goes back", async () => {
  const heard: unknown[][] = [];
  const desk: Desk = {
    ...halts,
    next: async (...given) => (heard.push(given), { halt: true }),
    use: async (...given) => (heard.push(given), { said: "FOUND" }),
  };
  const did = { step: "STEP-1", answer: { text: "x" }, cut: false };
  assert.deepEqual((await ask(desk, "next", { held: HELD, did })).said, { desk: { halt: true } });
  await ask(desk, "next", { held: HELD, did: null });
  const call = { id: "c:0", tool: "find", takes: null };
  assert.deepEqual((await ask(desk, "use", { held: HELD, step: "STEP-1", call })).said, { desk: { said: "FOUND" } });
  assert.deepEqual(heard, [
    [HELD, did],
    [HELD, null],
    [HELD, "STEP-1", call],
  ]);
  assert.deepEqual((await ask(desk, "toldLater", { call: TOLD })).said, { desk: { known: true } });
});

test("what the desk does not take never reaches it, and a fault of its own is answered with nothing said", async () => {
  const none = new Proxy({} as Desk, {
    get: () => () => {
      throw new Error("the bearer was bearer-1");
    },
  });
  for (const [path, given, status] of [
    ["elsewhere", { held: HELD, did: null }, 404],
    ["next", "{", 400],
    ["next", { held: { ...HELD, bearer: "" }, did: null }, 400],
    ["next", { held: HELD, did: { step: "s" } }, 400],
    ["leave", { held: HELD, call: { id: "c" } }, 400],
    // A call told of while its stretch goes on says what its searches brought; one without is not that.
    ["told", { held: HELD, step: "s", call: TOLD }, 400],
    ["toldLater", { call: { ...TOLD, ended: "maybe" } }, 400],
    ["next", { held: HELD, did: null }, 500],
  ] as const)
    assert.deepEqual(await ask(none, path, given), { status, said: null }, `${path} ${status}`);
  assert.equal((await ask(none, "next", "", "GET")).status, 404);
});

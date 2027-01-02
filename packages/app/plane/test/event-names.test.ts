// By which id an event is named in an answer and asked of in a question, both ways round the door, with what a call is told
// of each id made up.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { DoorRequest } from "@civicsmith/kernel-ops";
import { byKnownIds, type EventNames } from "../src/event-names.ts";

const [A, B, C] = ["EVT-2026-aaaaaaaaaaaaaaaa", "EVT-2026-bbbbbbbbbbbbbbbb", "EVT-2026-cccccccccccccccc"];

/** What Bo is told, who knew A alone, which was joined into B; and Ann, who knew both. C stands by itself. */
const bo: EventNames = {
  told: (id) => (id === B ? A : id),
  meant: (id) => (id === A ? B : id),
  stands: (id) => id !== A,
};
const ann: EventNames = { ...bo, told: (id) => id, meant: (id) => id };

/** A door that answers what is given, whom it admits, and what came to it. */
function door(answer: unknown, names: EventNames = bo, isAdmitted = true) {
  const [came, admitted]: [DoorRequest[], unknown[]] = [[], []];
  const ask = byKnownIds({
    admit: async (credential) => {
      admitted.push(credential);
      return isAdmitted ? { ok: true, value: names } : { ok: false, code: "session_ended" };
    },
    serve: async (request) => {
      came.push(request);
      return answer;
    },
  });
  return {
    came,
    admitted,
    ask: (args: unknown, target?: unknown) => ask({ op: "x", args, credential: "k", dryRun: false, target }),
  };
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("an answer names each event by the id it was known by, wherever that stands, and leaves words and bytes", async () => {
  const bytes = new TextEncoder().encode(B);
  const answer = {
    ok: true,
    value: {
      id: B,
      pair: `${B}>ENT-2026-dddddddddddddddd`,
      next: `2026-12-01|${B}`,
      json: JSON.stringify([...Array(20).fill(B), 1]),
      address: `/events/${B}?from=%7C${B}#x`,
      by: { [B]: 1, [C]: 2 },
      longer: `X${B} EVT-2026-zz`,
      other: `${B}b`,
      words: `It is ${B}.`,
      bytes,
      none: null,
    },
  };
  const { ask } = door(answer);
  assert.deepEqual(await ask({}), {
    ok: true,
    value: {
      id: A,
      pair: `${A}>ENT-2026-dddddddddddddddd`,
      next: `2026-12-01|${A}`,
      json: JSON.stringify([...Array(20).fill(A), 1]),
      address: `/events/${A}?from=%7C${A}#x`,
      by: { [A]: 1, [C]: 2 },
      longer: `X${B} EVT-2026-zz`,
      other: `${B}b`,
      words: `It is ${B}.`,
      bytes,
      none: null,
    },
  });
  assert.deepEqual(await door({ ok: false, code: "already_said", items: [B] }).ask({}), {
    ...{ ok: false, code: "already_said", items: [A] },
  });
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("what was named so comes back as the id that stands, and who knew both is changed nothing", async () => {
  const answer = { ok: true, value: C };
  const given = { event: A, after: `2026-12-01|${A}`, each: { [B]: 1, [A]: 2 }, said: `Of ${A}.` };
  const his = door(answer);
  assert.equal(await his.ask(given, { kind: "event", id: A }), answer, "the very same answer");
  assert.deepEqual(his.came[0], {
    ...{ op: "x", credential: "k", dryRun: false },
    args: { event: B, after: `2026-12-01|${B}`, each: { [B]: 1 }, said: `Of ${A}.` },
    target: { kind: "event", id: B },
  });
  assert.equal(his.admitted.length, 1);
  const hers = door({ ok: true, value: B }, ann);
  assert.deepEqual([await hers.ask(given), hers.came[0]?.args === given], [{ ok: true, value: B }, true]);
  const own = JSON.parse(`{"__proto__":"${A}"}`);
  const inherits = door(answer);
  await inherits.ask(own);
  assert.equal(JSON.stringify(inherits.came[0]?.args), `{"__proto__":"${B}"}`);
});

// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
test("who asks is admitted once, before what they ask is done, and who isn't is answered by the door alone", async () => {
  const answer = { ok: true, value: { id: "DOC-2026-0001" } };
  const plain = door(answer);
  assert.equal(await plain.ask({ document: "DOC-2026-0001" }), answer, "the very same answer");
  const order: string[] = [];
  const ask = byKnownIds({
    admit: async () => {
      order.push("admitted");
      return { ok: true, value: bo };
    },
    serve: async () => {
      order.push("served");
      return { ok: true, value: B };
    },
  });
  assert.deepEqual(await ask({ op: "x", args: {}, credential: "k", dryRun: false, target: undefined }), {
    ok: true,
    value: A,
  });
  assert.deepEqual(order, ["admitted", "served"]);
  const refused = { ok: false, code: "credential_expired" };
  const left = door(refused, bo, false);
  assert.equal(await left.ask({ event: A }), refused);
  assert.deepEqual(left.came[0]?.args, { event: A });
});

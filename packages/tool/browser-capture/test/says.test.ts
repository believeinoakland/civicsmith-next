// The one reading of what the tool and the team's page say to each other.
import assert from "node:assert/strict";
import test from "node:test";
import { readPageSays, readToolSays, STATED_LIMITS } from "../contract.ts";
import { OFFERED } from "./hosts.ts";

const offer = (change: object = {}) => ({ civicsmith: "offer", protocol: 1, offered: { ...OFFERED, ...change } });
const PDF = { mediaType: "application/pdf", copy: "as_sent", left: [], name: "a.pdf" };

test("each message is read as it was said, and nothing beside what is known here goes further", () => {
  for (const said of [
    { civicsmith: "hello", protocols: [2, 1], tool: "1.0" },
    offer(),
    offer({ title: null }),
    offer(PDF),
    { civicsmith: "piece", index: 0, bytes: Uint8Array.of(1) },
    { civicsmith: "stopped" },
  ])
    assert.deepEqual(readToolSays({ ...said, more: 1 }), { ok: true, value: said });
  for (const said of [
    { civicsmith: "here" },
    { civicsmith: "sign_in" },
    { civicsmith: "ready", protocol: 1 },
    { civicsmith: "refused", why: "tool_too_old" },
    { civicsmith: "refused", why: "no_shared_protocol" },
    { civicsmith: "refused", why: "address_not_taken" },
    { civicsmith: "next", index: 3 },
    { civicsmith: "have_it" },
    { civicsmith: "stopped" },
  ])
    assert.deepEqual(readPageSays({ ...said, more: 1 }), { ok: true, value: said });
});

// canon:z4kz1j — Product packages are written in strict TypeScript
test("a message of any other shape, or that states more than it may, is not ours", () => {
  const long = (most: number): string => "a".repeat(most);
  const wrong: readonly unknown[] = [
    null,
    undefined,
    "hello",
    [],
    {},
    { civicsmith: "here" },
    { civicsmith: "toString" },
    { civicsmith: "hello", protocols: [], tool: "1.0" },
    { civicsmith: "hello", protocols: Array(STATED_LIMITS.protocols + 1).fill(1), tool: "1.0" },
    { civicsmith: "hello", protocols: [1.5], tool: "1.0" },
    { civicsmith: "hello", protocols: [1], tool: "one" },
    { civicsmith: "offer", protocol: 0, offered: OFFERED },
    { civicsmith: "offer", protocol: 1 },
    offer({ address: "" }),
    offer({ address: long(STATED_LIMITS.address + 1) }),
    offer({ title: "" }),
    offer({ title: "a  b" }),
    offer({ title: "a\u202Eb" }),
    offer({ title: long(STATED_LIMITS.title + 1) }),
    offer({ name: "../a.html" }),
    offer({ name: "a\\b.html" }),
    offer({ name: ".html" }),
    offer({ name: "a\u202Elmth.html" }),
    offer({ name: "a.exe" }),
    offer({ name: `${long(STATED_LIMITS.fileName - 4)}.html` }),
    offer({ mediaType: "html" }),
    offer({ mediaType: `text/${long(STATED_LIMITS.mediaType)}` }),
    offer({ copy: "as_fetched" }),
    offer({ ...PDF, copy: "as_shown" }),
    offer({ copy: "as_sent", left: [] }),
    offer({ bytes: -1 }),
    offer({ bytes: 1.5 }),
    offer({ takenAt: "yesterday" }),
    offer({ left: [{ what: "cookies", count: 1 }] }),
    offer({ left: [{ what: "hidden", count: 0 }] }),
    offer({
      left: [
        { what: "hidden", count: 1 },
        { what: "hidden", count: 1 },
      ],
    }),
    offer({ ...PDF, left: [{ what: "hidden", count: 1 }] }),
    offer({ browser: "opera" }),
    offer({ tool: "" }),
    { civicsmith: "piece", index: -1, bytes: Uint8Array.of(1) },
    { civicsmith: "piece", index: 0, bytes: [1] },
  ];
  for (const said of wrong) assert.deepEqual(readToolSays(said), { ok: false, code: "not_ours" }, JSON.stringify(said));
  for (const said of [
    null,
    { civicsmith: "hello", protocols: [1], tool: "1.0" },
    { civicsmith: "ready" },
    { civicsmith: "ready", protocol: "1" },
    { civicsmith: "refused", why: "no" },
    { civicsmith: "next", index: 0.5 },
  ])
    assert.deepEqual(readPageSays(said), { ok: false, code: "not_ours" }, JSON.stringify(said));
  assert.ok(readToolSays(offer({ address: long(STATED_LIMITS.address), title: long(STATED_LIMITS.title) })).ok);
  assert.ok(readToolSays(offer({ name: `${long(STATED_LIMITS.fileName - 5)}.html` })).ok);
});

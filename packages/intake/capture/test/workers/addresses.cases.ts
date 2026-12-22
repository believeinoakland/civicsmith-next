// An address captured: what is filed, what is only seen again, what brings nothing in, and what goes on by itself.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { captureAddress, captureRequests, filesArrived, heldAt, partsOf, transportOf } from "../../contract.ts";
import { FACT, html, id, NOTHING, PAGE, refusedWith, TIPS, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
  "an address is captured as a document at collected, with its receipt, its grade note and what was observed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain", etag: '"1"' }, body: "the minutes" });
    const outcome = await w.captured("ann", PAGE);
    assert.equal(outcome.capture, sha256("the minutes"));
    assert.deepEqual(outcome.grade, {
      letter: "B",
      rests: "fetched",
      by: null,
      coAttested: false,
      owed: ["timestamp"],
      lowered: false,
      unprotected: false,
      gap: "no_replayable_archive",
    });
    assert.equal(outcome.page, null);
    const held = await w.heldBy("bo", outcome.document);
    assert.equal(held.state, "collected");
    assert.equal(held.address, PAGE);
    assert.equal(held.name, "2026-03");
    assert.deepEqual(held.weighing, { ...FACT, by: "ann" });
    const [receipt] = await w.receipts("ann", outcome.capture);
    assert.equal(receipt?.route, "direct");
    assert.equal(receipt?.fetch?.onBehalfOf, "ann");
    assert.equal(receipt?.authority.status, "determined");
    const [observed] = value(transportOf(w.capturing, await w.as("ann"), outcome.document));
    assert.equal(observed?.status, 200);
    assert.equal(observed?.presented, true);
    const { files } = filesArrived(w.capturing, null, 10);
    assert.deepEqual(
      files.map(({ capture, is, sound, fetched }) => ({ capture, is, sound, fetched })),
      [{ capture: outcome.capture, is: "document", sound: true, fetched: true }],
    );
  },

  // canon:047g5p — Re-capturing a held document creates an observation, not a new document
  "the same address asked again is a second sighting, by the same bytes or the source's own word": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, ({ headers }) =>
      headers.some(({ name }) => name === "if-none-match")
        ? { status: 304 }
        : { headers: { "content-type": "text/plain", etag: '"1"' }, body: "the minutes" },
    );
    const first = await w.captured("ann", PAGE);
    const again = await w.capture("bo", PAGE);
    assert.equal(again.outcome, "already_held");
    assert.equal(again.outcome === "already_held" && again.confirmed, "said_unchanged");
    w.net.on("https://mirror.example.gov/a", { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const elsewhere = await w.capture("bo", "https://mirror.example.gov/a");
    assert.equal(elsewhere.outcome === "already_held" && elsewhere.confirmed, "same_bytes");
    assert.equal(elsewhere.outcome === "already_held" && elsewhere.document, first.document);
  },

  // canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
  "new bytes at an address are a new document, which names the one held before it": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "one" });
    const first = await w.captured("ann", PAGE);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "two" });
    w.clock.advance(60_000);
    const second = await w.captured("ann", PAGE);
    assert.equal(second.earlier, first.document);
    const { items } = await w.done("bo", heldAt, { at: { address: PAGE }, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ document, by }) => ({ document, by })),
      [
        { document: second.document, by: "publisher" },
        { document: first.document, by: "publisher" },
      ],
    );
  },

  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  // canon:mqs8ht — A failed supporting file is recorded as failed
  "a page is captured with its parts, each its own file, and says which it lacks": async (state, env) => {
    const w = await world(state, env);
    const page = html('<img src="/seal.png"><img src="/gone.png"><img src="https://ads.example.com/a.png">');
    w.net.on(PAGE, { headers: { "content-type": "text/html" }, body: page });
    w.net.on("https://records.example.gov/seal.png", { headers: { "content-type": "image/png" }, body: "a seal" });
    w.net.on("https://records.example.gov/gone.png", { status: 404 });
    const outcome = await w.captured("ann", PAGE);
    assert.deepEqual(outcome.page, {
      rendered: null,
      partsHeld: 1,
      partsNotHeld: [
        { why: "source_refused", count: 1 },
        { why: "third_party", count: 1 },
      ],
      outstanding: 0,
      shell: false,
    });
    const { items } = await w.done("bo", partsOf, { document: outcome.document, after: null, limit: 10 });
    assert.equal(items.find(({ held }) => held !== null)?.held?.capture, sha256("a seal"));
    const { files } = filesArrived(w.capturing, null, 10);
    assert.deepEqual(files.map(({ is }) => is).sort(), ["document", "part"]);
  },

  // canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  "a source that refuses or fails brings nothing in, and says why and what could be done": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { status: 401, headers: { "www-authenticate": "Basic" } });
    const refused = await w.capture("ann", PAGE);
    if (refused.outcome !== "not_captured") assert.fail(refused.outcome);
    assert.equal(refused.why, "source_refused");
    assert.equal(refused.reason, "login");
    assert.equal(refused.status, 401);
    assert.equal(refused.next[0]?.step, "sign_in");
    const failed = await w.capture("ann", "https://down.example.gov/a");
    assert.equal(failed.outcome === "not_captured" && failed.why, "source_failed");
    const { items } = await w.done("ann", captureRequests, { which: "refused", after: null, limit: 10 });
    assert.equal(items.length, 2);
    const { items: others } = await w.done("bo", captureRequests, { which: "all", after: null, limit: 10 });
    assert.deepEqual(others, []);
  },

  "a call that may not capture is refused before anything is sent": async (state, env) => {
    const w = await world(state, env);
    const args = {
      address: PAGE,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: "declined",
      signIn: null,
    } as const;
    w.here.idle.add("ann");
    refusedWith(await w.ask("ann", captureAddress, args), "capability_missing");
    w.here.idle.clear();
    w.here.gone.add("ann");
    refusedWith(await w.ask("ann", captureAddress, args), "not_a_session");
    w.here.gone.clear();
    refusedWith(await w.ask("ann", captureAddress, { ...args, address: "ftp://a.example.gov" }), "address_not_https");
    refusedWith(await w.ask("ann", captureAddress, { ...args, address: "nowhere" }), "address_malformed");
    refusedWith(await w.ask("ann", captureAddress, { ...args, address: "https://localhost/" }), "address_not_public");
    refusedWith(await w.ask("ann", captureAddress, { ...args, address: "https://team.example.org/" }), "own_host");
    const hidden = { question: null, project: TIPS };
    refusedWith(await w.ask("cy", captureAddress, { ...args, purpose: hidden }), "purpose_unknown");
    const unknown = { question: id("INQ-nothing"), project: null };
    refusedWith(await w.ask("ann", captureAddress, { ...args, purpose: unknown }), "purpose_unknown");
    assert.equal(await w.atDoor("ann", "capture_address", { address: PAGE }), "arguments_malformed");
    assert.deepEqual(w.net.asked(), []);
    const { items } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 });
    assert.deepEqual(items, []);
  },
});

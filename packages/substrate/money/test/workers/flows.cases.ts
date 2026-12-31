// Money as the one exploration walks it: the flow read, following a flow, the chain of authority, and the money lane.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { chooseGoverning, setStatus } from "@civicsmith/substrate-time";
import { DEPTH_DEFAULT, NODES_MAX } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import { authorityChain, flowKind, followFlow, moneyLane, withdrawFact } from "../../contract.ts";
import {
  act,
  day,
  document,
  entity,
  event,
  fact,
  looked,
  onPage,
  party,
  pkg,
  refusedWith,
  relate,
  value,
  world,
  wrote,
} from "./support.ts";

const MONEY = pkg("substrate-money");
const AT = "2026-03-01T20:00:00Z" as Instant;

export const Cases = casesObject({
  // canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
  // canon:2wmmkp — Payer and payee live on the money fact, once, and are never roles on an event
  "each standing fact naming both ends is one flow from payer to payee over its period, graded by its reading with the parties' grades as its ends":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Acme Paving");
      const flow = await fact(w, doc, { payer: party(city), payee: party(vendor) });
      await fact(w, doc, { payer: party(city) });
      const gone = await fact(w, doc, { payer: party(city), payee: party(vendor) });
      await wrote(w, withdrawFact, { fact: gone, reason: "a duplicate" });
      const ask = { node: vendor as Id<string>, kinds: null, at: AT, after: null, limit: 100 };
      const page = value(neighbours(w.reader, w.ctx.ann, MONEY, ask));
      assert.deepEqual(
        page.items.map((one) => [one.id, one.from, one.to, one.kind, one.undeterminedAt]),
        [[flow, city, vendor, flowKind(w.money), false]],
      );
      const [item] = page.items;
      assert.deepEqual(item?.grounds, {
        basis: { cites: [doc] },
        grade: { scale: "connection", letter: "C" },
        ends: {
          from: { scale: "testimony", letter: "D", author: "ann" },
          to: { scale: "testimony", letter: "D", author: "ann" },
          weaker: { scale: "testimony", letter: "D", author: "ann" },
        },
      });
      assert.deepEqual(item?.valid, {
        valid: { from: "2026-03-01", to: "2026-03-01", precision: "day", zone: "America/Los_Angeles" },
      });
      const later = value(neighbours(w.reader, w.ctx.ann, MONEY, { ...ask, at: "2026-04-02T00:00:00Z" as Instant }));
      assert.deepEqual(
        later.items.map((one) => [one.id, one.undeterminedAt, one.valid.valid.from, one.valid.valid.to]),
        [[flow, true, "2026-03-01", null]],
      );
      const any = value(neighbours(w.reader, w.ctx.ann, MONEY, { ...ask, at: null }));
      assert.equal(any.items.length, 1);
    },

  // canon:m6svhy — A money fact follows its source's visibility
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "a flow resting on a document the call may not see is not walked, and the hub bound names a node's set size": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = document(w, true);
    const city = await entity(w, "body", "Town of Harbor");
    const vendor = await entity(w, "institution", "Acme Paving");
    await fact(w, hidden, { payer: party(city), payee: party(vendor) });
    const ask = { node: city as Id<string>, kinds: null, at: AT, after: null, limit: 100 };
    assert.deepEqual(value(neighbours(w.reader, w.ctx.bo, MONEY, ask)).items, []);
    assert.equal(value(neighbours(w.reader, w.ctx.ann, MONEY, ask)).items.length, 1);
    const doc = document(w);
    for (let n = 0; n < 1000; n++) await fact(w, doc, { payer: party(city), payee: party(vendor) });
    assert.deepEqual(value(neighbours(w.reader, w.ctx.ann, MONEY, ask)), {
      items: [],
      next: null,
      hub: { setSize: 1001 },
    });
    assert.equal(value(neighbours(w.reader, w.ctx.bo, MONEY, ask)).hub, null);
  },

  // canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
  "following a flow walks the flow kind alone as of a moment, and refuses an unknown entity, a bad moment or depth":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const fund = await entity(w, "fund", "Street Fund");
      const vendor = await entity(w, "institution", "Acme Paving");
      const first = await fact(w, doc, { kind: "transfer", payer: party(city), payee: { stated: true, fund } });
      const second = await fact(w, doc, { payer: { stated: true, fund }, payee: party(vendor) });
      const walked = await looked(w, followFlow, { from: city, to: vendor, at: AT, depth: null });
      assert.equal(walked.reached, true);
      assert.deepEqual(
        walked.paths.at(-1)?.hops.map((hop) => hop.id),
        [first, second],
      );
      const outside = await looked(w, followFlow, { from: city, to: vendor, at: "2026-02-01T00:00:00Z", depth: null });
      assert.equal(outside.reached, false);
      refusedWith(await act(w, followFlow, { from: "ENT-2026-9999", to: null, at: AT, depth: null }), "entity_unknown");
      refusedWith(await act(w, followFlow, { from: city, to: "ENT-2026-9999", at: AT, depth: null }), "entity_unknown");
      refusedWith(await act(w, followFlow, { from: city, to: null, at: "March", depth: null }), "arguments_malformed");
      refusedWith(await act(w, followFlow, { from: city, to: null, at: AT, depth: 11 }), "depth_over");
    },

  // canon:bh5774 — A payment's chain of authority is read through the events that authorize it, each hop cited and graded
  "a chain of authority walks only toward the events authorizing, never to an event a link in it authorizes": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const resolution = await event(w, "adoption", "2026-01-10");
    const award = await event(w, "award", "2026-01-20");
    const payment = await event(w, "payment", "2026-03-01");
    const refund = await event(w, "payment", "2026-04-01");
    const sibling = await event(w, "payment", "2026-03-05");
    await relate(w, resolution.id, award.id, "authorizes");
    await relate(w, award.id, payment.id, "authorizes");
    await relate(w, payment.id, refund.id, "authorizes");
    await relate(w, award.id, sibling.id, "authorizes");
    const paid = await fact(w, doc, { concerns: [payment.id] });
    const [one] = (await looked(w, authorityChain, { fact: paid })).chains;
    assert.deepEqual(
      one?.hops.map((hop) => [hop.to, hop.from]),
      [
        [payment.id, award.id],
        [award.id, resolution.id],
      ],
    );
    const atRefund = await fact(w, doc, { concerns: [refund.id] });
    const [fromRefund] = (await looked(w, authorityChain, { fact: atRefund })).chains;
    assert.deepEqual(
      fromRefund?.hops.map((hop) => hop.from),
      [payment.id, award.id, resolution.id],
    );
    const atResolution = await fact(w, doc, { concerns: [resolution.id] });
    const [top] = (await looked(w, authorityChain, { fact: atResolution })).chains;
    assert.deepEqual([top?.held, top?.hops, top?.cut], [false, [], null]);
    const links: string[] = [];
    for (let n = 1; n <= 10; n++) links.push((await event(w, "adoption", `2025-02-${String(n).padStart(2, "0")}`)).id);
    for (let n = 1; n < links.length; n++) await relate(w, links[n] as string, links[n - 1] as string, "authorizes");
    const deep = await fact(w, doc, { concerns: [links[0] as string] });
    const [long] = (await looked(w, authorityChain, { fact: deep })).chains;
    assert.deepEqual([long?.hops.length, long?.cut], [DEPTH_DEFAULT, "depth"]);
  },

  // canon:n3kccs — A hub is named "too common to walk" by its measured size
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "an authorizing event too common to walk is cut as a hub, and the chain's other events are still walked": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const appropriation = await event(w, "adoption", "2025-07-01");
    const award = await event(w, "award", "2026-01-20");
    const resolution = await event(w, "adoption", "2026-01-10");
    const charter = await event(w, "adoption", "2020-01-01");
    const payment = await event(w, "payment", "2026-03-01");
    await relate(w, appropriation.id, payment.id, "authorizes");
    await relate(w, award.id, payment.id, "authorizes");
    await relate(w, resolution.id, award.id, "authorizes");
    await relate(w, charter.id, resolution.id, "authorizes");
    const [before] = (await looked(w, authorityChain, { fact: await fact(w, doc, { concerns: [payment.id] }) })).chains;
    assert.equal(before?.cut, null);
    for (let n = 0; n < 1000; n++) {
      const other = await event(w, "payment", "2026-03-02");
      await relate(w, appropriation.id, other.id, "authorizes");
    }
    const [chain] = (await looked(w, authorityChain, { fact: await fact(w, doc, { concerns: [payment.id] }) })).chains;
    assert.equal(chain?.cut, "hub");
    assert.deepEqual(
      new Set(chain?.hops.map((hop) => `${hop.to}<${hop.from}`)),
      new Set([
        `${payment.id}<${appropriation.id}`,
        `${payment.id}<${award.id}`,
        `${award.id}<${resolution.id}`,
        `${resolution.id}<${charter.id}`,
      ]),
    );
  },

  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "a chain of authority past the node bound stops and is cut by nodes, each hop it found kept": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const payment = await event(w, "payment", "2026-03-01");
    for (let n = 0; n < 999; n++) {
      // Each act is its own request in production; yielding to a timer here lets the object commit its implicit
      // transaction, so the fixture's writes, each id's place in the ledger among them, are never one storage
      // operation near the platform's limit.
      if (n % 20 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
      const award = await event(w, "award", "2026-01-20");
      await relate(w, award.id, payment.id, "authorizes");
      for (let m = 0; m < 5; m++)
        await relate(w, (await event(w, "adoption", "2026-01-10")).id, award.id, "authorizes");
    }
    const [chain] = (await looked(w, authorityChain, { fact: await fact(w, doc, { concerns: [payment.id] }) })).chains;
    assert.equal(chain?.cut, "nodes");
    assert.equal(chain?.hops.length, NODES_MAX);
  },

  // canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
  // canon:bh5774 — A payment's chain of authority is read through the events that authorize it, each hop cited and graded
  "a payment's chain of authority is read from each event it concerns, each hop graded, with the level searched":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const resolution = await event(w, "adoption", "2026-01-10");
      const award = await event(w, "award", "2026-01-20");
      const payment = await event(w, "payment", "2026-03-01");
      await relate(w, resolution.id, award.id, "authorizes");
      await relate(w, award.id, payment.id, "authorizes");
      const paid = await fact(w, doc, { concerns: [payment.id] });
      const chain = await looked(w, authorityChain, { fact: paid });
      assert.equal(chain.level, "meaning");
      const [one] = chain.chains;
      assert.deepEqual([one?.event, one?.held, one?.cut], [payment.id, true, null]);
      assert.deepEqual(new Set(one?.hops.map((hop) => hop.from)), new Set([award.id, resolution.id]));
      assert.ok(one?.hops.every((hop) => hop.grade.scale === "testimony"));
      const unconnected = await fact(w, doc, { concerns: [(await event(w, "payment", "2026-03-02")).id] });
      const none = await looked(w, authorityChain, { fact: unconnected });
      assert.deepEqual(
        none.chains.map((c) => [c.held, c.hops]),
        [[false, []]],
      );
      assert.deepEqual((await looked(w, authorityChain, { fact: await fact(w, doc) })).chains, []);
      refusedWith(await act(w, authorityChain, { fact: "MNY-2026-9999" }), "fact_unknown");
    },

  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "the money lane places each fact at the when of the event it concerns, never its period, with its parties": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const contract = await entity(w, "contract", "Paving contract");
    const vendor = await entity(w, "institution", "Acme Paving");
    const payment = await event(w, "payment", "2026-06-15");
    const placed = await fact(w, doc, {
      concerns: [payment.id, contract],
      payee: party(vendor),
      period: day("2026-03-01"),
    });
    const nowhere = await fact(w, doc, { concerns: [contract] });
    const lane = moneyLane(w.money);
    const items = value(lane(w.ctx.ann, { over: [contract], from: null, to: null }));
    assert.deepEqual(
      items.map((one) => [one.id, one.lane, one.kind, one.when?.value ?? null, one.source]),
      [
        [placed, "what_they_did", "money_payment", "2026-06-15", "money"],
        [nowhere, "what_they_did", "money_payment", null, "money"],
      ].sort(([a], [b]) => String(a).localeCompare(String(b))),
    );
    const item = items.find((one) => one.id === placed);
    assert.deepEqual(item?.concerns, [payment.id, contract, vendor]);
    assert.deepEqual(item?.cites, [onPage(doc)]);
    assert.deepEqual(
      value(lane(w.ctx.ann, { over: [contract], from: "2026-07-01", to: null })).map((one) => one.id),
      [nowhere],
    );
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "a payment put off or canceled is nowhere in the money lane until its day is known, never at another event's": async (
    s,
  ) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const july = await event(w, "payment", "2026-07-01");
    const signing = await event(w, "signing", "2020-01-15");
    const id = await fact(w, document(w), { concerns: [contract, july.id, signing.id] });
    const placed = () =>
      value(moneyLane(w.money)(w.ctx.ann, { over: [contract], from: null, to: null })).map((one) => [
        one.id,
        one.when?.value ?? null,
      ]);
    assert.deepEqual(placed(), [[id, "2026-07-01"]]);
    const said = (date: string | null) => ({ testimony: { basis: "The notice says so.", date } });
    for (const status of ["canceled", "postponed"]) {
      await wrote(w, setStatus, { event: july.id, status, attestation: said(null) });
      assert.deepEqual(placed(), [[id, null]], status);
    }
    const attestation = said("2026-08-03");
    const moved = await wrote(w, setStatus, { event: july.id, status: "rescheduled", attestation });
    const governs = moved.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: july.id, attestation: governs, reason: "The later notice." });
    assert.deepEqual(placed(), [[id, "2026-08-03"]]);
  },
});

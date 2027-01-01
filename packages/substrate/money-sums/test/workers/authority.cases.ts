// The chain of authority above a money fact: its hops, each bound that cuts it, and what is told where one of them went.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdEvent, relateEvents } from "@civicsmith/substrate-time";
import { DEPTH_DEFAULT, NODES_MAX } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import { authorityChain } from "../../contract.ts";
import {
  act,
  dated,
  document,
  event,
  expunged,
  fact,
  fireOnce,
  givesWay,
  looked,
  refusedWith,
  relate,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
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

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
  "a chain of authority says that what authorized it went with a letter's old file, to whoever could see the letter":
    async (s) => {
      const w = await world(s);
      const [letter, follows] = [document(w, true), document(w)];
      await expunged(w, follows, { ground: "unlawful_to_hold" });
      const [paying, award] = [await event(w, "payment", "2026-03-01"), await event(w, "award", "2026-01-20")];
      const paid = await fact(w, document(w), { concerns: [paying.id] });
      const attestation = { datedFact: await dated(w, letter, "2026-01-10"), passage: null };
      const held = { kind: "adoption", status: "scheduled", where: null, concerns: [], within: null };
      const resolution = await wrote(w, holdEvent, { ...held, attestation });
      await relate(w, award.id, paying.id, "authorizes");
      await wrote(w, relateEvents, { from: resolution.id, to: award.id, kind: "authorizes", attestation });
      const read = async (ctx: CallContext) => {
        const { chains, removed } = await looked(w, authorityChain, { fact: paid }, ctx);
        return [chains[0]?.hops.length, removed.map((note) => note.document)];
      };
      const all = async () => [await read(w.ctx.ann), await read(w.ctx.bo)];
      assert.deepEqual(await all(), [
        [2, []],
        [1, []],
      ]);
      w.clock.advance(1000);
      await givesWay(w, letter, follows);
      const gone = [
        [1, [letter]],
        [1, []],
      ];
      assert.deepEqual(await all(), gone);
      await fireOnce(w);
      assert.deepEqual(await all(), gone, "told alike once it is taken");
    },
});

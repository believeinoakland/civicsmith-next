// Subcontracts: joined to the contract they fall under by `subcontract_of`, a relationship from contract to contract
// registered with `kernel/dimension` and walked as any other.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { CONTRACTS_PACKAGE, joinSubcontract, subcontractKind, withdrawSubcontract } from "../../contract.ts";
import { act, captured, entity, page, refusedWith, value, whole, world } from "./support.ts";

type W = Awaited<ReturnType<typeof world>>;

const around = (w: W, node: string, at: string | null = null, ctx = w.ctx.ann) =>
  value(
    neighbours(w.reader, ctx, CONTRACTS_PACKAGE.name, {
      node: node as never,
      kinds: null,
      at: at as Instant | null,
      after: null,
      limit: 100,
    }),
  );

export const Cases = casesObject({
  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  // canon:fdx1z9 — An explicit link or an explicit textual reference is not a hunch, but an earned connection of grade A or B
  "a subcontract is joined to its contract by subcontract_of, citing the passage that states it, and walked from either end":
    async (s) => {
      const w = await world(s);
      const [main, sub] = [await entity(w), await entity(w, "contract", "A subcontract")];
      const doc = captured(w);
      const answer = value(await act(w, joinSubcontract, { subcontract: sub, contract: main, cites: page(doc, 2) }));
      assert.deepEqual(answer.written, { subcontract: sub, contract: main });
      assert.equal(answer.by, "ann");
      const kind = subcontractKind(w.contracts);
      assert.equal(kind, "subcontract_of");
      for (const node of [main, sub]) {
        const read = around(w, node);
        assert.equal(read.hub, null);
        assert.equal(read.next, null);
        assert.deepEqual(
          read.items.map((r) => [r.from, r.to, r.kind, r.owner, r.grounds, r.undeterminedAt]),
          [
            [
              sub,
              main,
              kind,
              CONTRACTS_PACKAGE.name,
              { basis: { cites: [doc] }, grade: { scale: "connection", letter: "B" } },
              false,
            ],
          ],
        );
      }
      assert.equal(
        around(w, main, "2026-01-01T00:00:00.000Z").items[0]?.undeterminedAt,
        true,
        "a join states no period",
      );
    },

  "a withdrawn join is walked no more, and the two may be joined again": async (s) => {
    const w = await world(s);
    const [main, sub] = [await entity(w), await entity(w)];
    const cites = whole(captured(w));
    value(await act(w, joinSubcontract, { subcontract: sub, contract: main, cites }));
    const answer = value(
      await act(w, withdrawSubcontract, { subcontract: sub, contract: main, reason: "Read the wrong exhibit" }),
    );
    assert.deepEqual(answer.written, { subcontract: sub });
    assert.deepEqual(around(w, main).items, []);
    refusedWith(
      await act(w, withdrawSubcontract, { subcontract: sub, contract: main, reason: "again" }),
      "subcontract_absent",
    );
    value(await act(w, joinSubcontract, { subcontract: sub, contract: main, cites }));
    assert.equal(around(w, sub).items.length, 1);
  },

  "a join is refused one contract on both ends, a join already standing, an entity that is no contract, and a passage unseen":
    async (s) => {
      const w = await world(s);
      const [main, sub] = [await entity(w), await entity(w)];
      const doc = captured(w);
      const hidden = captured(w, true);
      const join = (args: object, ctx = w.ctx.ann) =>
        act(w, joinSubcontract, { subcontract: sub, contract: main, cites: whole(doc), ...args }, ctx);
      refusedWith(await join({ subcontract: main }), "subcontract_self");
      refusedWith(await join({ contract: await entity(w, "person", "Pat") }), "not_a_contract");
      refusedWith(await join({ cites: whole("DOC-2026-9999") }), "passage_unknown");
      refusedWith(await join({ cites: whole(hidden) }, w.ctx.bo), "passage_unknown");
      refusedWith(await join({ cites: { document: doc } }), "arguments_malformed");
      refusedWith(await join({ contract: 3 }), "arguments_malformed");
      value(await join({}));
      refusedWith(await join({ cites: page(doc, 1) }), "subcontract_held");
      refusedWith(await join({}, w.ctx.assistant), "assistant_fenced");
    },

  "a withdrawal is refused a blank or overlong reason, and an entity that is no contract": async (s) => {
    const w = await world(s);
    const [main, sub] = [await entity(w), await entity(w)];
    value(await act(w, joinSubcontract, { subcontract: sub, contract: main, cites: whole(captured(w)) }));
    const withdraw = (args: object) =>
      act(w, withdrawSubcontract, { subcontract: sub, contract: main, reason: "r", ...args });
    refusedWith(await withdraw({ reason: "  " }), "text_malformed");
    refusedWith(await withdraw({ reason: "x".repeat(2001) }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(await withdraw({ reason: "https://db.example.com/?q=jane doe" }), "text_malformed");
    refusedWith(await withdraw({ contract: await entity(w, "fund", "F") }), "not_a_contract");
    refusedWith(await withdraw({ reason: null }), "arguments_malformed");
    assert.equal(around(w, main).items.length, 1, "nothing was withdrawn");
  },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  "a join is as one not made to a caller who may not see the document stating it, who may state it themselves": async (
    s,
  ) => {
    const w = await world(s);
    const [main, sub, other] = [await entity(w), await entity(w), await entity(w)];
    const [secret, open] = [captured(w, true), captured(w)];
    const join = (subcontract: string, document: string, ctx = w.ctx.ann) =>
      act(w, joinSubcontract, { subcontract, contract: main, cites: whole(document) }, ctx);
    value(await join(sub, secret));
    value(await join(other, open));
    const alone = { items: around(w, other).items, next: null, hub: null };
    assert.deepEqual(around(w, main, null, w.ctx.bo), alone);
    assert.deepEqual(around(w, sub, null, w.ctx.bo), { items: [], next: null, hub: null });
    const withdraw = (ctx = w.ctx.ann) =>
      act(w, withdrawSubcontract, { subcontract: sub, contract: main, reason: "Misread." }, ctx);
    refusedWith(await withdraw(w.ctx.bo), "subcontract_absent");
    value(await join(sub, open, w.ctx.bo));
    assert.deepEqual(
      around(w, sub).items.map((r) => r.grounds.basis.cites),
      [[secret]],
      "one who sees both walks one hop",
    );
    assert.deepEqual(
      around(w, sub, null, w.ctx.bo).items.map((r) => [r.id === around(w, sub).items[0]?.id, r.grounds.basis.cites]),
      [[true, [open]]],
    );
    value(await withdraw());
    assert.deepEqual([around(w, sub).items, around(w, sub, null, w.ctx.bo).items], [[], []]);
  },

  // canon:n3kccs — A hub is named "too common to walk" by its measured size
  "a page is read in order after its position, and a position this read did not make is refused": async (s) => {
    const w = await world(s);
    const main = await entity(w);
    const cites = whole(captured(w));
    const subs = [await entity(w), await entity(w), await entity(w)];
    for (const sub of subs) value(await act(w, joinSubcontract, { subcontract: sub, contract: main, cites }));
    const ask = (after: string | null) =>
      value(
        neighbours(w.reader, w.ctx.ann, CONTRACTS_PACKAGE.name, {
          node: main as never,
          kinds: null,
          at: null,
          after: after as never,
          limit: 2,
        }),
      );
    const first = ask(null);
    assert.deepEqual(
      first.items.map((r) => r.from),
      subs.slice(0, 2),
    );
    const second = ask(first.next);
    assert.deepEqual([second.items.map((r) => r.from), second.next], [subs.slice(2), null]);
    refusedWith(
      neighbours(w.reader, w.ctx.ann, CONTRACTS_PACKAGE.name, {
        node: main as never,
        kinds: null,
        at: null,
        after: "x" as never,
        limit: 2,
      }),
      "position_malformed",
    );
    // A position is a join's own id, so once that join is withdrawn the walk begins again.
    value(await act(w, withdrawSubcontract, { subcontract: subs[1], contract: main, reason: "Read wrongly." }));
    refusedWith(
      neighbours(w.reader, w.ctx.ann, CONTRACTS_PACKAGE.name, {
        node: main as never,
        kinds: null,
        at: null,
        after: first.next as never,
        limit: 2,
      }),
      "position_malformed",
    );
    assert.deepEqual(
      ask(null).items.map((r) => r.from),
      [subs[0], subs[2]],
    );
  },

  // canon:n3kccs — A hub is named "too common to walk" by its measured size
  "a contract joined by more than a thousand subcontracts is a hub, answered by its size": async (s) => {
    const w = await world(s);
    const main = await entity(w);
    const cites = whole(captured(w));
    for (let i = 0; i < 1001; i++)
      value(await act(w, joinSubcontract, { subcontract: await entity(w), contract: main, cites }));
    assert.deepEqual(around(w, main), { items: [], next: null, hub: { setSize: 1001 } });
  },
});

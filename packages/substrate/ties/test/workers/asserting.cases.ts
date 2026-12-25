// A member's connections: asserted at D with its author and basis, apart from derived ones, never by a machine,
// refused for an end the call cannot see, for one end named twice, and for a hypothesis; and withdrawn with the act
// kept.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { run, sql } from "@civicsmith/kernel-store";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  assertConnection,
  asserted,
  connectionKinds,
  connectionsOf,
  declareTheme,
  withdrawConnection,
} from "../../contract.ts";
import { CONNECTION } from "../../src/tables.ts";
import { act, actor, capture, entity, refusedWith, value, world, writing } from "./support.ts";

const AT = "2026-12-21T10:00:00Z" as Instant;

export const Cases = casesObject({
  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  // canon:rqwfmm — What grade D lacks is a captured document, not a basis
  // canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
  "a member's connection is graded D as testimony, with its author and basis, and asserted again writes nothing":
    async (state) => {
      const w = await world(state);
      const a = capture(w);
      const b = capture(w);
      const made = value(
        await act(w, assertConnection, { from: a, to: b, nature: "referential", basis: " I was there " }),
      );
      const connection = made.written;
      assert.equal(connection.kind, "asserted_referential");
      assert.equal(connection.nature, "referential");
      assert.deepEqual(connection.assertedBy, { by: "member", member: actor("ann") });
      assert.deepEqual(connection.grade, { scale: "testimony", letter: "D", author: actor("ann") });
      assert.equal(connection.basis, "I was there");
      assert.deepEqual(
        [connection.through, connection.ends, connection.derivation, connection.inferred],
        [null, null, null, false],
      );
      const again = value(await act(w, assertConnection, { from: a, to: b, nature: "referential", basis: "again" }));
      assert.equal(again.written.id, connection.id);
      assert.equal(again.written.basis, "I was there");
      const listed = value(await act(w, asserted, { document: a, limit: 10 }));
      assert.deepEqual(
        listed.member.map((c) => c.id),
        [connection.id],
      );
      assert.deepEqual([listed.source, listed.containment], [[], []]);
    },

  // canon:dcw5xt — An id carries no count and is never issued again
  "a connection's id tells nothing of those made before it, between documents the caller may not see among them":
    async (state) => {
      const w = await world(state);
      const made = value(
        await act(w, assertConnection, { from: capture(w), to: capture(w), nature: "referential", basis: "x" }),
      );
      assert.match(String(made.written.id), /^CNX-\d{4}-[a-z0-9]{16}$/);
    },

  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a connection held under an id of the earlier form is read, paged from and withdrawn by it": async (state) => {
    const w = await world(state);
    const [a, b, c] = [capture(w), capture(w), capture(w)];
    for (const to of [b, c])
      value(await act(w, assertConnection, { from: a, to, nature: "referential", basis: "I was there" }));
    const page = async (after: string | null, limit: number) =>
      value(await act(w, connectionsOf, { of: a, after, limit }));
    const made = (await page(null, 10)).items;
    writing(state, (tx) => {
      for (const [at, { id }] of made.entries())
        value(run(tx, sql`UPDATE ${CONNECTION} SET id = ${`tie-${at + 7}`} WHERE id = ${id}`));
    });
    const first = await page(null, 1);
    const second = await page(first.next, 1);
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.id),
      ["tie-7", "tie-8"],
    );
    const withdrawn = value(await act(w, withdrawConnection, { connection: "tie-7", reason: "mistaken" }));
    assert.deepEqual(withdrawn.written, { connection: "tie-7" });
    assert.deepEqual(
      (await page(null, 10)).items.map((one) => one.id),
      ["tie-8"],
    );
  },

  // canon:ekyegk — Referential and temporal connections are never collapsed into one, and are shown apart
  // canon:5gcabv — A temporal connection is strictly directional
  "a temporal connection is its own kind, from the earlier, apart from a referential one on the same ends": async (
    state,
  ) => {
    const w = await world(state);
    const a = capture(w);
    const b = capture(w);
    const referential = value(await act(w, assertConnection, { from: a, to: b, nature: "referential", basis: "x" }));
    const temporal = value(await act(w, assertConnection, { from: a, to: b, nature: "temporal", basis: "after" }));
    assert.notEqual(referential.written.id, temporal.written.id);
    assert.deepEqual(
      [temporal.written.kind, temporal.written.nature, temporal.written.from, temporal.written.to],
      ["asserted_temporal", "temporal", a, b],
    );
  },

  "an end may be an entity, and the assertion is refused for a malformed nature, a machine, an end unknown, one end named twice or a blank basis, writing nothing":
    async (state) => {
      const w = await world(state);
      const a = capture(w);
      const hidden = capture(w, { hidden: true });
      const person = await entity(w, "Pat Lee");
      value(await act(w, assertConnection, { from: a, to: person, nature: "referential", basis: "named" }));
      refusedWith(
        await act(w, assertConnection, { from: a, to: person, nature: "sideways", basis: "x" }),
        "arguments_malformed",
      );
      refusedWith(await act(w, assertConnection, { from: a }), "arguments_malformed");
      refusedWith(
        await act(w, assertConnection, { from: a, to: person, nature: "referential", basis: "x" }, w.ctx.operator),
        "not_a_member",
      );
      refusedWith(
        await act(w, assertConnection, { from: a, to: person, nature: "referential", basis: "x" }, w.ctx.assistant),
        "assistant_fenced",
      );
      refusedWith(
        await act(w, assertConnection, { from: a, to: "DOC-2026-9999", nature: "referential", basis: "x" }),
        "end_unknown",
      );
      refusedWith(
        await act(w, assertConnection, { from: a, to: hidden, nature: "referential", basis: "x" }, w.ctx.bo),
        "end_unknown",
      );
      refusedWith(
        await act(w, assertConnection, { from: a, to: a, nature: "referential", basis: "x" }),
        "connection_self",
      );
      refusedWith(
        await act(w, assertConnection, { from: a, to: person, nature: "temporal", basis: "  " }),
        "text_malformed",
      );
      refusedWith(
        await act(w, assertConnection, { from: a, to: person, nature: "temporal", basis: "x".repeat(4001) }),
        "text_malformed",
      );
      const listed = value(await act(w, connectionsOf, { of: a, after: null, limit: 10 }));
      assert.equal(listed.items.length, 1);
    },

  // canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
  // canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
  // canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
  "a theme is no end of a member's connection: naming one is refused as unknown, and nothing is walked to it": async (
    state,
  ) => {
    const w = await world(state);
    const a = capture(w);
    const theme = value(await act(w, declareTheme, { name: "Water", test: "about water" })).written;
    refusedWith(
      await act(w, assertConnection, { from: a, to: theme.id, nature: "referential", basis: "about water" }),
      "end_unknown",
    );
    refusedWith(
      await act(w, assertConnection, { from: theme.id, to: a, nature: "temporal", basis: "after it" }),
      "end_unknown",
    );
    refusedWith(await act(w, connectionsOf, { of: theme.id, after: null, limit: 10 }), "end_unknown");
    const kind = connectionKinds(w.ties).asserted_referential;
    assert.deepEqual(
      value(walk(w.traverse, w.ctx.ann, { from: a, to: null, kinds: [kind], at: AT, depth: 1 })).paths,
      [],
    );
  },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "an end naming a hypothesis is refused by name, and until the test is filled every assertion is refused": async (
    state,
  ) => {
    const unfilled = await world(state, { hypothesisTest: false });
    const a = capture(unfilled);
    const b = capture(unfilled);
    refusedWith(
      await act(unfilled, assertConnection, { from: a, to: b, nature: "referential", basis: "x" }),
      "hypotheses_unreadable",
    );
  },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "an end the test names a hypothesis is refused, naming it": async (state) => {
    const w = await world(state);
    const a = capture(w);
    const b = capture(w);
    w.hypotheses.add(b);
    refusedWith(
      await act(w, assertConnection, { from: a, to: b, nature: "referential", basis: "x" }),
      "hypothesis_cited",
      [b],
    );
  },

  "a member's connection is withdrawn with a reason, the withdrawal kept, and is no longer read": async (state) => {
    const w = await world(state);
    const a = capture(w);
    const b = capture(w);
    const hidden = capture(w, { hidden: true });
    const made = value(await act(w, assertConnection, { from: a, to: b, nature: "referential", basis: "x" })).written;
    const secret = value(
      await act(w, assertConnection, { from: a, to: hidden, nature: "referential", basis: "x" }),
    ).written;
    refusedWith(await act(w, withdrawConnection, { connection: made.id, reason: "x" }, w.ctx.operator), "not_a_member");
    refusedWith(await act(w, withdrawConnection, { connection: "tie-99", reason: "x" }), "connection_unknown");
    refusedWith(
      await act(w, withdrawConnection, { connection: secret.id, reason: "x" }, w.ctx.bo),
      "connection_unknown",
    );
    refusedWith(await act(w, withdrawConnection, { connection: made.id, reason: " " }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, withdrawConnection, { connection: made.id, reason: "https://db.example.com/?q=jane doe" }),
      "text_malformed",
    );
    refusedWith(await act(w, withdrawConnection, { connection: made.id }), "arguments_malformed");
    const bos = value(
      await act(w, assertConnection, { from: a, to: b, nature: "referential", basis: "y" }, w.ctx.bo),
    ).written;
    assert.notEqual(bos.id, made.id);
    assert.deepEqual(bos.assertedBy, { by: "member", member: actor("bo") });
    refusedWith(
      await act(w, withdrawConnection, { connection: made.id, reason: "not so" }, w.ctx.bo),
      "not_the_author",
    );
    assert.deepEqual(value(await act(w, withdrawConnection, { connection: made.id, reason: "mistaken" })).written, {
      connection: made.id,
    });
    refusedWith(
      await act(w, withdrawConnection, { connection: bos.id, reason: "an administrator's" }, w.ctx.ada),
      "not_the_author",
    );
    value(await act(w, withdrawConnection, { connection: bos.id, reason: "mine" }, w.ctx.bo));
    refusedWith(await act(w, withdrawConnection, { connection: made.id, reason: "again" }), "connection_unknown");
    const listed = value(await act(w, connectionsOf, { of: b, after: null, limit: 10 }));
    assert.deepEqual(listed.items, []);
  },
});

// What is recorded of an office: that it relied on a policy for a decision, and that it is outside a norm, or outside all
// of a body.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindingChangesSeen,
  bindingResting,
  bindingsChangedAfter,
  outsideOf,
  recordAdoption,
  recordOutside,
  recordReliance,
  whomItBinds,
  withdrawBinding,
} from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  entity,
  event,
  expunged,
  fireOnce,
  hiddenEvent,
  norm,
  PROJECT_A,
  page,
  refusedTelling,
  refusedWith,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const ids = (facts: readonly { readonly id: string }[]) => facts.map(({ id }) => id);
const why = (code: string) => [{ name: "reason", code, owner: "@civicsmith/substrate-norm-binding" }];

/** A city, its auditor and the city's policy; and what records, by the document given, that the auditor relied on the
 *  policy for a decision, and that it is outside all of the city. */
async function records(w: World) {
  const [city, auditor] = [await entity(w), await entity(w, "body", "Port Auditor")];
  const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", issuer: { entity: city } });
  const recorded = async (doc: string) => {
    const decision = await attestedEvent(w, doc, "2025-02-01", "vote", [auditor]);
    const relying = {
      norm: policy.id,
      body: auditor,
      decision: decision.id,
      cites: page(doc, 6),
      reason: "It says so.",
    };
    const outside = {
      of: { allOf: city, kinds: null },
      body: auditor,
      cites: page(doc, 7),
      from: "2019-07-04",
      to: null,
    };
    return [
      await wrote(w, recordReliance, relying),
      await wrote(w, recordOutside, { ...outside, reason: "The charter says so." }),
    ] as const;
  };
  return { city, auditor, policy, recorded };
}

export const Cases = casesObject({
  // canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "an office's reliance is of a policy or a commitment, for a dated decision that names the office, in a document of it, and the refusal tells which it isn't":
    async (s) => {
      const w = await world(s);
      const { auditor, policy } = await records(w);
      const [doc, other] = [captured(w), captured(w)];
      const decision = await attestedEvent(w, doc, "2025-02-01", "vote", [auditor]);
      const relying = { norm: policy.id, body: auditor, decision: decision.id, cites: page(doc, 1), reason: "So." };
      for (const kind of ["statute", "standard"]) {
        const { id } = await norm(w, { kind, citation: `A ${kind}`, detail: null });
        const refused = await act(w, recordReliance, { ...relying, norm: id });
        refusedTelling(refused, "reliance_refused", why("kind"), kind);
      }
      const elsewhere = await act(w, recordReliance, { ...relying, cites: page(other, 1) });
      refusedTelling(elsewhere, "reliance_refused", why("passage"));
      const notItsOwn = await attestedEvent(w, doc, "2025-02-01", "vote");
      const undated = await event(w, null, "vote", [auditor]);
      for (const [given, code] of [
        [notItsOwn, "office"],
        [undated, "decision"],
      ] as const)
        refusedTelling(
          await act(w, recordReliance, { ...relying, decision: given.id }),
          "reliance_refused",
          why(code),
          code,
        );
      refusedWith(await act(w, recordReliance, { ...relying, decision: "EVT-2026-9999" }), "event_unknown");
      refusedWith(await act(w, recordReliance, relying, w.ctx.sessionless), "not_a_member");
      const commitment = await norm(w, { kind: "commitment", citation: "Pledge 1" });
      const held = await wrote(w, recordReliance, { ...relying, norm: commitment.id });
      assert.deepEqual([held.decision, held.cites, held.withdrawn], [decision.id, page(doc, 1), null]);
    },

  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  "an office is not recorded as outside what it issued, a court's or an agency's decision, or itself, nor for days that end before they begin":
    async (s) => {
      const w = await world(s);
      const { city, auditor, policy } = await records(w);
      const doc = captured(w);
      const outside = {
        of: { norm: policy.id },
        body: auditor,
        cites: whole(doc),
        from: null,
        to: null,
        reason: "So.",
      };
      const own = await norm(w, { kind: "policy", citation: "Audit rule 1", issuer: { entity: auditor } });
      const same = await entity(w, "body", "Auditor of the port");
      w.corrected.set(same, auditor);
      const refused: [object, string][] = [
        [{ of: { allOf: city, kinds: [] } }, "arguments_malformed"],
        [{ of: { allOf: city, kinds: ["policy", "policy"] } }, "arguments_malformed"],
        [{ of: { allOf: city, kinds: ["rule"] } }, "arguments_malformed"],
        [{ from: "2025-02-01", to: "2025-01-31" }, "period_inverted"],
        [{ from: "2025-03", to: "2025-02" }, "period_inverted"],
        [{ from: "2025-02-30" }, "date_malformed"],
        [{ to: "2025-13" }, "date_malformed"],
        [{ from: "2025?" }, "date_malformed"],
        [{ of: { norm: policy.id, allOf: city, kinds: null } }, "arguments_malformed"],
        [{ of: { allOf: "ENT-2026-9999", kinds: null } }, "entity_unknown"],
        [{ of: { norm: "STD-2026-9999" } }, "norm_unknown"],
      ];
      for (const [over, code] of refused)
        refusedWith(await act(w, recordOutside, { ...outside, ...over }), code, JSON.stringify(over));
      const decided = await norm(w, { kind: "court", citation: "A judgment" });
      for (const [of, code] of [
        [{ norm: own.id }, "own_issue"],
        [{ allOf: same, kinds: null }, "one_body"],
        [{ norm: decided.id }, "court"],
        [{ allOf: city, kinds: ["agency"] }, "court"],
      ] as const)
        refusedTelling(await act(w, recordOutside, { ...outside, of }), "outside_refused", why(code), code);
      const day = { from: "2025-02-01", to: "2025-02-01" };
      const held = await wrote(w, recordOutside, { ...outside, ...day });
      assert.deepEqual([held.of, held.from, held.to], [{ norm: policy.id }, day.from, day.to]);
      const span = await wrote(w, recordOutside, { ...outside, from: "2025", to: "2025-02" });
      assert.deepEqual([span.from, span.to], ["2025", "2025-02"], "as exact as the passage has them");
    },

  // canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
  // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
  "an office outside all of a body is listed at each norm, of the kinds named, that the caller sees the body issued or adopted, and at no other, until withdrawn":
    async (s) => {
      const w = await world(s);
      const { city, auditor, policy, recorded } = await records(w);
      const [code, other] = [
        await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }),
        await norm(w, {
          kind: "policy",
          citation: "Elsewhere 1",
          issuer: { entity: await entity(w, "body", "Elsewhere") },
        }),
      ];
      const actDoc = captured(w);
      const resolution = await norm(w, { issuer: { entity: city } }, actDoc);
      const adopting = { norm: code.id, body: null, act: { norm: resolution.id }, cites: whole(actDoc), detail: null };
      const from = { date: "2025-01-01" };
      await wrote(w, recordAdoption, { takes: { whole: true }, ...adopting, from, reason: "Adopted." });
      // Bo doesn't see the event at which this one starts, and so not that the city adopted it.
      const hidden = await norm(w, { kind: "standard", citation: "MHS 102", detail: {} });
      const closed = { event: (await hiddenEvent(w)).id };
      await wrote(w, recordAdoption, {
        takes: { whole: true },
        ...adopting,
        norm: hidden.id,
        from: closed,
        reason: "Adopted.",
      });
      const listed = async (id: string) => {
        const whom = value(await act(w, whomItBinds, { norm: id }));
        return [ids(whom.reliances), ids(whom.outside)];
      };
      const { next } = bindingsChangedAfter(w.bindings, null, 500);
      const [reliance, outside] = await recorded(captured(w));
      const all = async () => [await listed(policy.id), await listed(code.id), await listed(other.id)];
      assert.deepEqual(await all(), [
        [[reliance.id], [outside.id]],
        [[], [outside.id]],
        [[], []],
      ]);
      const ofPolicies = await wrote(w, recordOutside, {
        ...{ of: { allOf: city, kinds: ["policy"] }, body: auditor, cites: whole(actDoc), from: null, to: null },
        reason: "Its policies alone.",
      });
      assert.deepEqual(
        [(await listed(policy.id))[1], (await listed(code.id))[1]],
        [[outside.id, ofPolicies.id], [outside.id]],
      );
      await wrote(w, withdrawBinding, { fact: ofPolicies.id, reason: "Read wrongly." });
      const seenAt = async (ctx = w.ctx.ann) => ids(value(await act(w, whomItBinds, { norm: hidden.id }, ctx)).outside);
      assert.deepEqual([await seenAt(), await seenAt(w.ctx.bo)], [[outside.id], []]);
      const ofOffice = async () => value(await act(w, outsideOf, { body: auditor }));
      assert.deepEqual(await ofOffice(), { outside: [outside], removed: [] });
      for (const { id } of [reliance, outside]) await wrote(w, withdrawBinding, { fact: id, reason: "Read wrongly." });
      assert.deepEqual(await all(), Array(3).fill([[], []]));
      assert.deepEqual(await ofOffice(), { outside: [], removed: [] });
      const told = bindingsChangedAfter(w.bindings, next, 500).changes.filter(({ fact }) => fact !== ofPolicies.id);
      assert.deepEqual(
        told.map(({ fact, is, norms, allOf, body, did }) => [fact, is, norms, allOf, body, did]),
        ["recorded", "withdrawn"].flatMap((did) => [
          [reliance.id, "reliance", [policy.id], null, auditor, did],
          [outside.id, "outside", [], city, auditor, did],
        ]),
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "whoever may not see the document of either record learns of neither, by a list, the feed or a refusal": async (
    s,
  ) => {
    const w = await world(s);
    const { auditor, policy, recorded } = await records(w);
    const read = async (ctx = w.ctx.bo) => [
      value(await act(w, whomItBinds, { norm: policy.id }, ctx)),
      value(await act(w, outsideOf, { body: auditor }, ctx)),
    ];
    const before = await read();
    const { next } = bindingsChangedAfter(w.bindings, null, 500);
    const both = await recorded(captured(w, { restrictedTo: [PROJECT_A] }));
    assert.deepEqual(await read(), before);
    assert.notDeepEqual(await read(w.ctx.ann), before);
    const positions = bindingsChangedAfter(w.bindings, next, 500).changes.map(({ position }) => position);
    const seen = [w.ctx.ann, w.ctx.bo].map((ctx) => bindingChangesSeen(w.bindings, ctx, positions));
    assert.deepEqual(seen, [
      ["seen", "seen"],
      ["withheld", "withheld"],
    ]);
    for (const { id } of both)
      refusedWith(await act(w, withdrawBinding, { fact: id, reason: "Wrong." }, w.ctx.bo), "fact_unknown");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  "both records go with their document: what was read there is taken out, each is told once as withdrawn, and the lists say that something went":
    async (s) => {
      const w = await world(s);
      const { auditor, policy, recorded } = await records(w);
      const doc = captured(w);
      w.passages.of = (document) => (document === doc ? null : true);
      const both = await recorded(doc);
      const { next } = bindingsChangedAfter(w.bindings, null, 500);
      const kept = (words: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => name.includes("substrate_norm_binding"))
          .some((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(words));
      const words = ["page 7", "page 8", "2019-07-04"];
      assert.deepEqual(words.map(kept), [true, true, true]);
      await expunged(w, doc, { ground: "confidential" });
      await fireOnce(w);
      assert.deepEqual(words.map(kept), [false, false, false]);
      const told = bindingsChangedAfter(w.bindings, next, 500).changes;
      assert.deepEqual(
        told.map(({ fact, did }) => [fact, did]),
        both.map(({ id }) => [id, "withdrawn"]),
      );
      const whom = value(await act(w, whomItBinds, { norm: policy.id }));
      const office = value(await act(w, outsideOf, { body: auditor }));
      assert.deepEqual([whom.reliances, whom.outside, office.outside], [[], [], []]);
      assert.deepEqual(
        [whom.reliancesRemoved, whom.outsideRemoved, office.removed].map((notes) => notes.map((one) => one.document)),
        [[doc], [doc], [doc]],
      );
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a policy rests on a document by a reliance, and an office outside all of a body by itself, until withdrawn": async (
    s,
  ) => {
    const w = await world(s);
    const { policy, recorded } = await records(w);
    const doc = captured(w);
    const both = await recorded(doc);
    const resting = () => bindingResting(w.bindings)([doc], [PROJECT_A], [PROJECT_A]);
    assert.deepEqual([...(resting() ?? [])].sort(), [policy.id, both[1].id].sort());
    for (const { id } of both) await wrote(w, withdrawBinding, { fact: id, reason: "Read wrongly." });
    assert.deepEqual(resting(), []);
  },
});

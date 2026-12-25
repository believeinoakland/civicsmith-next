// Relating laws: a relation of a role law claims, written through the core as a member's act, and each refusal.
import assert from "node:assert/strict";
import { type Norm, relationsAt } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { relateLaw } from "../../contract.ts";
import {
  act,
  captured,
  citedOver,
  event,
  hiddenEvent,
  norm,
  portion,
  refusedOver,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

/** The first text passage of a norm. */
const textOf = (n: Norm) => {
  const first = n.held.state === "text" ? n.held.text[0] : undefined;
  if (first === undefined) assert.fail("the norm holds text");
  return first;
};

/** The arguments of an amendment from one law to another, effective on a date, each overridable. */
const amends = (from: Norm, to: Norm, over: Record<string, unknown> = {}) => ({
  role: "amends",
  from: { norm: from.id, path: null },
  to: { norm: to.id, path: null },
  cites: textOf(from),
  effective: { date: "2025-01-01" },
  reason: "Section 2 of the amending bylaw rewrites it.",
  ...over,
});

/** Two laws, the second with a portion at `20(b)`, the first with one at `10(a)`. */
async function two(w: World) {
  const a = await norm(w, { citation: "P.E.B.L. § 10" });
  const b = await norm(w, { citation: "P.E.B.L. § 20" });
  await portion(w, a, "10(a)");
  await portion(w, b, "20(b)");
  return { a, b };
}

export const Cases = casesObject({
  // canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
  // canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
  "a member relates two laws by a temporal role, citing the amending passage with its effective date": async (s) => {
    const w = await world(s);
    const { a, b } = await two(w);
    const written = value(
      await act(w, relateLaw, amends(a, b, { from: { norm: a.id, path: "10(a)" }, to: { norm: b.id, path: "20(b)" } })),
    ).written;
    assert.deepEqual(
      [written.kind, written.set, written.from, written.to, written.effective, written.by, written.withdrawn],
      [
        "law_amends",
        "temporal",
        { norm: a.id, path: "10(a)" },
        { norm: b.id, path: "20(b)" },
        { date: "2025-01-01" },
        "ann",
        null,
      ],
    );
    assert.deepEqual(written.cites, textOf(a));
    assert.deepEqual(
      value(relationsAt(w.norms, w.ctx.bo, b.id, "temporal")).map((one) => one.id),
      [written.id],
      "written through the core, and read there",
    );
  },

  // canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
  "a temporal relation may take effect at an enactment event": async (s) => {
    const w = await world(s);
    const { a, b } = await two(w);
    const at = await event(w, "2025-03-01");
    for (const role of ["amends", "repeals", "renumbers", "recodifies"]) {
      const written = value(await act(w, relateLaw, amends(a, b, { role, effective: { event: at.id } }))).written;
      assert.deepEqual([written.kind, written.effective], [`law_${role}`, { event: at.id }]);
    }
  },

  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  "refers to, defines and excepts run from a law to a norm of any kind, with no effective date": async (s) => {
    const w = await world(s);
    const { a } = await two(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    for (const role of ["refers_to", "defines", "excepts"]) {
      const written = value(await act(w, relateLaw, amends(a, policy, { role, effective: null }))).written;
      assert.deepEqual([written.kind, written.set, written.effective], [`law_${role}`, "referential", null]);
    }
  },

  "a role law does not claim is refused role_not_laws": async (s) => {
    const w = await world(s);
    const { a, b } = await two(w);
    for (const role of ["implements", "incorporates", "supersedes", "law_amends"])
      refusedWith(await act(w, relateLaw, amends(a, b, { role, effective: null })), "role_not_laws", role);
  },

  // canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
  "only a member in their own session relates; the assistant is fenced by ops": async (s) => {
    const w = await world(s);
    const { a, b } = await two(w);
    refusedWith(await act(w, relateLaw, amends(a, b), w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, relateLaw, amends(a, b), w.ctx.assistant), "assistant_fenced");
  },

  "arguments not of their type are refused arguments_malformed": async (s) => {
    const w = await world(s);
    const { a, b } = await two(w);
    const bad: Record<string, unknown>[] = [
      { from: a.id },
      { to: { norm: b.id } },
      { to: { norm: b.id, path: null, extra: 1 } },
      { from: { norm: a.id, path: "" } },
      { cites: "page 1" },
      { cites: { document: "DOC-1", extent: { kind: "nothing" } } },
      { effective: "2025-01-01" },
      { effective: { date: "2025-01-01", event: "EVT-1" } },
      { role: "refers_to", effective: { date: "2025-01-01" } },
      { reason: 7 },
      { merit: "good" },
      // A key an object inherits is not one of the op's arguments.
      { toString: "x" },
      { constructor: 1 },
    ];
    for (const over of bad)
      refusedWith(await act(w, relateLaw, amends(a, b, over)), "arguments_malformed", JSON.stringify(over));
  },

  "each ground the core judges is refused with its code, nothing written": async (s) => {
    const w = await world(s);
    const { a, b } = await two(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    const other = captured(w);
    const hidden = await hiddenEvent(w);
    const cases: [Record<string, unknown>, string][] = [
      [{ reason: "  " }, "text_malformed"],
      [{ effective: { date: "2025-02-30" } }, "date_malformed"],
      [{ from: { norm: "STD-2026-9999", path: null } }, "norm_unknown"],
      [{ to: { norm: b.id, path: "99" } }, "portion_unknown"],
      [{ to: { norm: policy.id, path: null } }, "relation_ends_refused"],
      [{ to: { norm: a.id, path: null } }, "relation_self"],
      [{ cites: textOf(b) }, "relation_uncited"],
      [{ cites: whole(other) }, "relation_uncited"],
      [{ effective: null }, "effective_missing"],
      [{ effective: { event: "EVT-2026-abcdefghijklmnop" } }, "event_unknown"],
    ];
    for (const [over, code] of cases) refusedWith(await act(w, relateLaw, amends(a, b, over)), code, code);
    refusedWith(
      await act(w, relateLaw, amends(a, b, { effective: { event: hidden.id } }), w.ctx.bo),
      "event_unknown",
      "an event the member may not see",
    );
    refusedWith(
      await act(w, relateLaw, amends(policy, a, { role: "refers_to", effective: null })),
      "relation_ends_refused",
      "a referential relation runs from a law",
    );
    assert.deepEqual(value(relationsAt(w.norms, w.ctx.ann, b.id, "temporal")), []);
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refused relation says which end is of a kind the role doesn't take": async (s) => {
    const w = await world(s);
    const { a } = await two(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    assert.deepEqual(await act(w, relateLaw, amends(a, policy)), {
      ok: false,
      code: "relation_ends_refused",
      facts: [{ name: "field", code: "to", owner: "@civicsmith/substrate-norms" }],
    });
  },

  "a portion and its whole are two ends": async (s) => {
    const w = await world(s);
    const { a } = await two(w);
    const written = value(
      await act(
        w,
        relateLaw,
        amends(a, a, { role: "refers_to", effective: null, from: { norm: a.id, path: "10(a)" } }),
      ),
    ).written;
    assert.deepEqual([written.from.path, written.to.path], ["10(a)", null]);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a relation is refused where its document is not in use or does not hold the passage, and says a place not told":
    async (s) => {
      const w = await world(s);
      const { a, b } = await two(w);
      const { refused, written } = await citedOver(w, () => act(w, relateLaw, amends(a, b)));
      assert.deepEqual(refused, refusedOver(textOf(a).document));
      assert.deepEqual(written.written.placeUndetermined, [{ ...textOf(a), ...UNCHECKED }]);
    },
});

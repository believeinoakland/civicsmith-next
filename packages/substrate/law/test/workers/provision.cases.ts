// Reading a provision on a date: the version in force, its quoted requirements, its exceptions, definitions and
// cross-references, and the limits of the reading.
import assert from "node:assert/strict";
import { holdPortion, type Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readProvision, relateLaw } from "../../contract.ts";
import { act, captured, norm, on, refusedWith, value, type World, whole, world, wrote } from "./support.ts";

/** A law at the citation given, in force from 2020 through 2030 (its period resting on its own text), holding a
 *  portion at each path given whose requirement is the whole text. */
async function law(w: World, citation: string, paths: readonly string[], over: Record<string, unknown> = {}) {
  const doc = captured(w);
  const held = await norm(
    w,
    { citation, period: { start: on("2020-01-01", whole(doc)), end: on("2030-12-31", whole(doc)) }, ...over },
    doc,
  );
  for (const path of paths)
    await wrote(w, holdPortion, { norm: held.id, path, passage: whole(doc), requires: [whole(doc)] });
  return { norm: held, doc };
}

/** Relates two norms by a referential role, citing the first's text. */
async function relate(w: World, role: string, from: Norm, fromPath: string | null, to: Norm, toPath: string | null) {
  const text = from.held.state === "text" ? from.held.text[0] : undefined;
  return value(
    await act(w, relateLaw, {
      role,
      from: { norm: from.id, path: fromPath },
      to: { norm: to.id, path: toPath },
      cites: text,
      effective: null,
      reason: "Its words say so.",
    }),
  ).written;
}

export const Cases = casesObject({
  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  // canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
  "a provision is read with its requirements quoted, its exceptions, definitions and cross-references": async (s) => {
    const w = await world(s);
    const { norm: a, doc } = await law(w, "P.E.B.L. § 12", ["12", "13"]);
    const { norm: x } = await law(w, "P.E.B.L. § 30", ["30"]);
    const { norm: d } = await law(w, "P.E.B.L. § 1", []);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    const except = await relate(w, "excepts", x, "30", a, "12");
    await relate(w, "excepts", x, "30", a, "13");
    const define = await relate(w, "defines", d, null, a, null);
    const refer = await relate(w, "refers_to", a, "12", policy, null);
    await relate(w, "refers_to", a, "13", policy, null);
    const read = value(await act(w, readProvision, { norm: a.id, path: "12", date: "2025-06-01" }, w.ctx.bo));
    assert.equal(read.norm, a.id);
    assert.equal(read.path, "12");
    assert.deepEqual([read.inForce.answer, read.inForce.version], ["in_force", a.id]);
    assert.deepEqual(read.requires, [whole(doc)]);
    assert.deepEqual(
      [read.exceptions.map((r) => r.id), read.definitions.map((r) => r.id), read.references.map((r) => r.id)],
      [[except.id], [define.id], [refer.id]],
      "each read with the provision, an exception to another provision not",
    );
    assert.deepEqual(read.limits, []);
    assert.ok(!JSON.stringify(read).includes("the law is"), "the record's words only");
  },

  "a reading states its limits: an answer not in force, and no definition linked": async (s) => {
    const w = await world(s);
    const { norm: a } = await law(w, "P.E.B.L. § 12", ["12"]);
    const before = value(await act(w, readProvision, { norm: a.id, path: "12", date: "2019-06-01" }));
    assert.equal(before.inForce.answer, "not_in_force");
    assert.deepEqual(before.limits, ["not_in_force_answered", "no_definition_linked"]);
  },

  // canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
  "the provision is read at the version in force on the date": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const first = await norm(
      w,
      { period: { start: on("2010-01-01", whole(doc)), end: on("2019-12-31", whole(doc)) } },
      doc,
    );
    await wrote(w, holdPortion, { norm: first.id, path: "12", passage: whole(doc), requires: [whole(doc)] });
    const { norm: later, doc: laterDoc } = await law(w, "P.E.B.L. § 12", ["12"], { supersedes: first.id });
    const read = value(await act(w, readProvision, { norm: first.id, path: "12", date: "2025-06-01" }));
    assert.deepEqual([read.norm, read.inForce.version, read.requires], [later.id, later.id, [whole(laterDoc)]]);
    const old = value(await act(w, readProvision, { norm: first.id, path: "12", date: "2015-06-01" }));
    assert.deepEqual([old.norm, old.requires], [first.id, [whole(doc)]]);
  },

  "each refusal: arguments, an unknown norm, a norm not a law, an unknown portion, a malformed date": async (s) => {
    const w = await world(s);
    const { norm: a } = await law(w, "P.E.B.L. § 12", ["12"]);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    refusedWith(await act(w, readProvision, { norm: a.id, path: null, date: "2025-06-01" }), "arguments_malformed");
    refusedWith(await act(w, readProvision, { norm: a.id, path: "", date: "2025-06-01" }), "arguments_malformed");
    refusedWith(await act(w, readProvision, { norm: "STD-2026-9999", path: "12", date: "2025-06-01" }), "norm_unknown");
    refusedWith(await act(w, readProvision, { norm: policy.id, path: "12", date: "2025-06-01" }), "not_a_law");
    refusedWith(await act(w, readProvision, { norm: a.id, path: "99", date: "2025-06-01" }), "portion_unknown");
    refusedWith(await act(w, readProvision, { norm: a.id, path: "12", date: "2025-02-30" }), "date_malformed");
  },
});

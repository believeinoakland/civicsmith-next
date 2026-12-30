// Reading a provision on a date: the version in force, its quoted requirements, its exceptions, definitions and
// cross-references, and the limits of the reading.
import assert from "node:assert/strict";
import { holdPortion, type Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readProvision, relateLaw } from "../../contract.ts";
import {
  act,
  captured,
  givesWay,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  refusedWith,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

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

/** Relates two norms by a role law claims, citing the first's text, effective as given (none for a referential
 *  role). */
async function relate(
  w: World,
  role: string,
  from: Norm,
  fromPath: string | null,
  to: Norm,
  toPath: string | null,
  effective: unknown = null,
) {
  const text = from.held.state === "text" ? from.held.text[0] : undefined;
  return value(
    await act(w, relateLaw, {
      role,
      from: { norm: from.id, path: fromPath },
      to: { norm: to.id, path: toPath },
      cites: text,
      effective,
      reason: "Its words say so.",
    }),
  ).written;
}

/** Reads the provision on each date, and answers each reading. */
async function readOn(w: World, n: Norm, path: string, dates: readonly string[]) {
  const out = [];
  for (const date of dates) out.push(value(await act(w, readProvision, { norm: n.id, path, date })));
  return out;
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
  },

  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  // canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
  "an exception or a definition is read with the provision only on a date its own provision is in force": async (s) => {
    const w = await world(s);
    const docA = captured(w);
    const a = await norm(
      w,
      {
        citation: "P.E.B.L. § 12",
        period: { start: on("2010-01-01", whole(docA)), end: on("2040-12-31", whole(docA)) },
      },
      docA,
    );
    await wrote(w, holdPortion, { norm: a.id, path: "12", passage: whole(docA), requires: [whole(docA)] });
    const { norm: x } = await law(w, "P.E.B.L. § 30", ["30"]);
    const { norm: d } = await law(w, "P.E.B.L. § 1", []);
    const except = await relate(w, "excepts", x, "30", a, "12");
    const define = await relate(w, "defines", d, null, a, null);
    const [before, during, after] = await readOn(w, a, "12", ["2015-01-01", "2025-06-01", "2035-01-01"]);
    for (const [read, label] of [
      [before, "before the excepting law"],
      [after, "after it"],
    ] as const) {
      assert.equal(read?.inForce.answer, "in_force", label);
      assert.deepEqual([read?.exceptions, read?.definitions, read?.limits], [[], [], ["no_definition_linked"]], label);
    }
    assert.deepEqual(
      [during?.exceptions.map((r) => r.id), during?.definitions.map((r) => r.id), during?.limits],
      [[except.id], [define.id], []],
    );
  },

  // canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
  "an exception whose own provision is undetermined on the date is read with it, and the reading says so": async (
    s,
  ) => {
    const w = await world(s);
    const { norm: a } = await law(w, "P.E.B.L. § 12", ["12"]);
    const docY = captured(w);
    const y = await norm(w, { citation: "P.E.B.L. § 31" }, docY);
    await wrote(w, holdPortion, { norm: y.id, path: "31", passage: whole(docY), requires: [] });
    const except = await relate(w, "excepts", y, "31", a, "12");
    const [read] = await readOn(w, a, "12", ["2025-06-01"]);
    assert.deepEqual(
      [read?.exceptions.map((r) => r.id), read?.limits],
      [[except.id], ["no_definition_linked", "related_undetermined"]],
    );
  },

  // canon:z7mmxa — A machine's explanation of a rule quotes the provision, states its limits, and is legal information, not legal advice
  "a reading states its limits: an answer not in force, and no definition linked": async (s) => {
    const w = await world(s);
    const { norm: a } = await law(w, "P.E.B.L. § 12", ["12"]);
    const before = value(await act(w, readProvision, { norm: a.id, path: "12", date: "2019-06-01" }));
    assert.equal(before.inForce.answer, "not_in_force");
    assert.deepEqual(before.limits, ["not_in_force_answered", "no_definition_linked"]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "what went with a letter's old file of an exception's repeal is told beside the provision, to whoever sees the letter":
    async (s) => {
      const w = await world(s);
      const [{ norm: a }, { norm: x }] = [await law(w, "P.E.B.L. § 12", ["12"]), await law(w, "P.E.B.L. § 30", ["30"])];
      const { norm: r } = await law(w, "P.E.B.L. § 50", []);
      const except = await relate(w, "excepts", x, "30", a, "12");
      const letter = captured(w, { restrictedTo: [PROJECT_A] });
      const ending = await hiddenEvent(w, "2024-01-01", letter);
      await relate(w, "repeals", r, null, x, null, { event: ending.id });
      const read = async (ctx = w.ctx.ann) => {
        const provision = { norm: a.id, path: "12", date: "2025-06-01" };
        const { exceptions, inForce, relatedRemoved } = value(await act(w, readProvision, provision, ctx));
        return [exceptions.map(({ id }) => id), inForce.removed, relatedRemoved];
      };
      const bos = await read(w.ctx.bo);
      assert.deepEqual([await read(), bos[2]], [[[], undefined, []], []]);
      await givesWay(w, letter);
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      assert.deepEqual(await read(), [[except.id], undefined, removed]);
      assert.deepEqual(await read(w.ctx.bo), bos);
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

  // canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
  "a period's first and last days are in force; the day before and the day after are not": async (s) => {
    const w = await world(s);
    const { norm: a } = await law(w, "P.E.B.L. § 12", ["12"]);
    const reads = await readOn(w, a, "12", ["2019-12-31", "2020-01-01", "2030-12-31", "2031-01-01"]);
    assert.deepEqual(
      reads.map((read) => read.inForce.answer),
      ["not_in_force", "in_force", "in_force", "not_in_force"],
    );
  },

  // canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  "a repeal's effective date is the provision's first day out": async (s) => {
    const w = await world(s);
    const { norm: a } = await law(w, "P.E.B.L. § 12", ["12"]);
    const { norm: r } = await law(w, "P.E.B.L. § 50", []);
    await relate(w, "repeals", r, null, a, "12", { date: "2025-01-01" });
    const [last, out] = await readOn(w, a, "12", ["2024-12-31", "2025-01-01"]);
    assert.deepEqual([last?.inForce.answer, out?.inForce.answer], ["in_force", "not_in_force"]);
  },

  // canon:s6q2d5 — Law is held at the version in force on the date of an act, at section level, with the standing of the copy
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  "on an amendment's effective date the amended version is read, and the day before the earlier one": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const first = await norm(w, { period: { start: on("2010-01-01", whole(doc)), end: UNSTATED } }, doc);
    await wrote(w, holdPortion, { norm: first.id, path: "12", passage: whole(doc), requires: [whole(doc)] });
    const laterDoc = captured(w);
    const later = await norm(
      w,
      {
        period: { start: on("2020-01-01", whole(laterDoc)), end: on("2030-12-31", whole(laterDoc)) },
        supersedes: first.id,
      },
      laterDoc,
    );
    await wrote(w, holdPortion, { norm: later.id, path: "12", passage: whole(laterDoc), requires: [whole(laterDoc)] });
    await relate(w, "amends", later, "12", first, "12", { date: "2020-01-01" });
    const [before, on_] = await readOn(w, first, "12", ["2019-12-31", "2020-01-01"]);
    assert.deepEqual(
      [before?.norm, before?.inForce.answer, on_?.norm, on_?.inForce.answer],
      [first.id, "in_force", later.id, "in_force"],
    );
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

// What was done to a part of a rule that an act is judged by whole, to a section that a part had left, and to the section
// by which a law imposes a rule: none of it is said firmly where the papers that count in the project leave it open.
import assert from "node:assert/strict";
import { recordAdoption, recordImposition, recordOutside } from "@civicsmith/substrate-norm-binding";
import { holdPortion, roleKinds, type TemporalRole, writeRelation } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import type { EventId } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { stoodFor } from "../../contract.ts";
import { adopts, BYLAW, begun, declared, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

type Relation = Parameters<typeof writeRelation>[2];
const reason = "It says so.";
const first = (document: string) => ({ document, extent: paragraph(0) });
const holds = (w: World, norm: string, path: string, document: string) =>
  w.done("ann", holdPortion, { norm, path, passage: first(document), requires: [] });
/** Has an ordinance of its own do something to a portion of a norm. */
async function does(w: World, role: TemporalRole, norm: string, path: string, effective: Relation["effective"]) {
  const { document } = await bring(w, `Of ${norm}, ${path}: an ordinance ${role} it (${JSON.stringify(effective)}).`);
  const from = await declared(w, document, "2019-05-01", undefined, `Harbour ${role} ${path}`, undefined, {
    kind: "ordinance",
  });
  const relation = {
    ...{ kind: roleKinds(normsOf(w))[role], from: { norm: from, path: null }, to: { norm, path }, effective },
    ...{ cites: first(document), detail: null, reason, proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Relation));
}
type Asked = { readonly norm: string; readonly portion: string | null };
const stood = (w: Parameters<typeof answersOf>[0], act: Awaited<ReturnType<typeof begun>>["of"], of: Asked) =>
  stoodFor(answersOf(w), { ...act, ...of } as Parameters<typeof stoodFor>[1], null, null) ?? assert.fail("it is held");
const open = (why: string) => ({ reads: "not_known", why });

export const Cases = casesObject({
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a rule judged whole isn't known to have stood once a part of it was repealed or displaced; nor is a section of which a part was displaced, or a part that had left one before that was repealed":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const yes = { reads: "yes" };
      const its = async (citation: string) => {
        const { document } = await bring(w, `Order on ${citation}: it goes before those rules.`);
        const order = await declared(w, document, "2020-01-01", undefined, `Order on ${citation}`);
        await holds(w, order, "1", document);
        await adopts(w, order, act.office);
        return { order, document };
      };
      const ruled = async (citation: string, paths: readonly string[], kind = "ordinance") => {
        const { document } = await bring(w, `${citation}. ${BYLAW}`);
        const norm = await declared(w, document, "2019-05-01", undefined, citation, undefined, { kind });
        for (const path of paths) await holds(w, norm, path, document);
        return norm;
      };
      const reads = (norm: string, portion: string | null) => stood(w, act, { norm, portion }).inForce;

      const part = await ruled("Harbour rules 2", ["4", "5"]);
      await does(w, "repeals", part, "5", { date: "2026-02-01" });
      assert.deepEqual(
        [reads(part, null), reads(part, "4"), reads(part, "5")],
        [open("partChanged"), yes, { reads: "no" }],
      );

      const displaced = await ruled("Harbour rules 3", ["7", "7(a)", "7(b)"], "policy");
      const { order, document } = await its("Harbour rules 3");
      await w.done("ann", recordOverride, {
        ...{ by: { norm: order, path: "1" }, target: { norm: displaced, path: "7(a)" } },
        ...{ until: { revision: true }, cites: first(document), reason },
      });
      for (const portion of [null, "7"]) assert.deepEqual(reads(displaced, portion), open("overriddenBy"));
      assert.deepEqual(reads(displaced, "7(b)"), yes);
      assert.deepEqual(
        stood(w, act, { norm: displaced, portion: "7(a)" }).by.map((one) => one.inForce?.answer),
        ["overridden"],
      );

      const left = await ruled("Harbour rules 4", ["9", "9(a)", "9(b)"]);
      await does(w, "renumbers", left, "9(a)", { date: "2024-01-01" });
      await does(w, "repeals", left, "9", { date: "2026-02-01" });
      assert.deepEqual([reads(left, "9(a)"), reads(left, "9(b)")], [open("movedBy"), { reads: "no" }]);
    },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  "that the section by which a law imposed a rule was repealed frees an office outside it only where a paper that counts here says from when":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document: text } = await bring(w, "A port posts its tolls at the gate.");
      const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules");
      const { document } = await bring(w, "Harbour Act: every port keeps the harbour rules.");
      const law = await declared(w, document, "2010-01-01", undefined, "Test Stat. § 7.1", undefined, {
        kind: "statute",
      });
      await holds(w, law, "4", document);
      const imposing = {
        takes: { whole: true },
        norm,
        body: act.office,
        by: { norm: law, path: null },
        cites: first(document),
        reason,
      };
      await w.done("ann", recordImposition, imposing);
      const { document: paper } = await bring(w, "The harbour rules are not for the city.");
      const outside = { body: act.office, of: { norm }, cites: first(paper), from: null, to: null, reason };
      await w.done("ann", recordOutside, outside);
      const binds = () => stood(w, act, { norm, portion: null }).binds;
      assert.deepEqual(binds(), { reads: "yes" }, "what a law imposes binds one that is outside too");

      const { document: theirs } = await bring(w, "The new hall opened on 1 January 2026.", { limitedTo: [DUES] });
      const opened = (await eventOn(w, theirs, "2026-01-01")) as EventId;
      await does(w, "repeals", law, "4", { event: opened });
      assert.deepEqual(binds(), open("not_recorded"));
      await does(w, "repeals", law, "4", { date: "2026-02-01" });
      assert.deepEqual(binds(), { reads: "no" });
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "that the act by which an office adopted a rule was repealed, or a later version of a law had begun, isn't settled by a paper that doesn't count here":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document: theirs } = await bring(w, "The new hall opened on 1 January 2026.", { limitedTo: [DUES] });
      const opened = (await eventOn(w, theirs, "2026-01-01")) as EventId;
      const rule = async (citation: string) => {
        const { document } = await bring(w, `${citation}: a port posts its tolls at the gate.`);
        return declared(w, document, "2019-05-01", undefined, citation);
      };
      const binds = (norm: string) => stood(w, act, { norm, portion: null }).binds;

      const adopted = await rule("Harbour rules 5");
      const { document: text } = await bring(w, "The city keeps harbour rules 5.");
      const by = await declared(w, text, "2019-05-01", undefined, "City order 5", undefined, {
        ...{ kind: "ordinance", issuer: { entity: act.office } },
      });
      await w.done("ann", recordAdoption, {
        takes: { whole: true },
        ...{ norm: adopted, body: null, act: { norm: by }, from: { date: "2019-05-01" }, detail: null, reason },
        cites: first(text),
      });
      const { document: paper } = await bring(w, "Harbour rules 5 are not for the city.");
      const outside = { body: act.office, of: { norm: adopted }, cites: first(paper), from: null, to: null, reason };
      await w.done("ann", recordOutside, outside);
      assert.deepEqual(binds(adopted), { reads: "yes" });
      const { document: repeal } = await bring(w, "City order 5 is repealed once the new hall opens.");
      const from = await declared(w, repeal, "2019-05-01", undefined, "City order 6", undefined, { kind: "ordinance" });
      const relation = {
        ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: from, path: null }, to: { norm: by, path: null } },
        ...{ effective: { event: opened }, cites: first(repeal), detail: null, reason, proposal: null },
      };
      value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Relation));
      assert.deepEqual(binds(adopted), open("adoption_undetermined"));

      const imposed = await rule("Harbour rules 6");
      const { document } = await bring(w, "Harbour Act: every port keeps harbour rules 6.");
      const law = await declared(w, document, "2010-01-01", undefined, "Test Stat. § 8", undefined, {
        kind: "statute",
      });
      const imposing = {
        takes: { whole: true },
        norm: imposed,
        body: act.office,
        by: { norm: law, path: null },
        cites: first(document),
        reason,
      };
      await w.done("ann", recordImposition, imposing);
      assert.deepEqual(binds(imposed), { reads: "yes" });
      const { document: revised } = await bring(w, "Harbour Act, revised: every port keeps its own rules.");
      const { document: told } = await bring(w, "The revised act holds from 1 January 2027.", { limitedTo: [DUES] });
      const start = { stated: true, event: await eventOn(w, told, "2027-01-01") };
      await declared(w, revised, "2027-01-01", undefined, "Test Stat. § 8", undefined, { kind: "statute", start });
      assert.deepEqual(binds(imposed), open("not_recorded"));
    },
});

// By what a law may have ended, moved or given way (`mayEndBy`), each with its papers; that a law binds as before once all
// of it counts for nothing; and that a norm which only says nothing still tells how others stood.
import assert from "node:assert/strict";
import {
  holdPortion,
  type Norm,
  roleKinds,
  versionInForce,
  writeOverride,
  writeRelation,
} from "@civicsmith/substrate-norms";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindsWithout, mayEndBy, recordAdoption, recordImposition } from "../../contract.ts";
import { captured, entity, event, norm, on, page, value, type World, whole, world, wrote } from "./support.ts";

const reason = "It says so.";
const STANDS = ["2010-01-01", "2030-12-31"] as const;
const DAY = "2024-01-01";

/** A board, and what makes norms, their impositions and their sections. A first day may be read in a document of its own. */
async function harbour(s: Parameters<typeof world>[0]) {
  const w = await world(s);
  const board = await entity(w);
  const made = async (
    kind: string,
    citation: string,
    [from, to]: readonly [string, string],
    { startsBy, ...over }: { readonly startsBy?: string } & Readonly<Record<string, unknown>> = {},
  ) => {
    const doc = captured(w);
    const period = { start: on(from, page(startsBy ?? doc, 0)), end: on(to, page(doc, 0)) };
    return { norm: await norm(w, { kind, citation, period, ...over }, doc), doc };
  };
  const imposes = async (law: Awaited<ReturnType<typeof made>>, its: Norm) =>
    wrote(w, recordImposition, {
      ...{ takes: { whole: true }, norm: its.id, body: board, by: { norm: law.norm.id, path: null } },
      ...{ cites: whole(law.doc), reason },
    });
  const section = async (its: Awaited<ReturnType<typeof made>>, path: string) =>
    wrote(w, holdPortion, { norm: its.norm.id, path, passage: page(its.doc, 0), requires: [] });
  const code = async (citation: string) => (await made("standard", citation, STANDS, { detail: {} })).norm;
  const told = ({ id }: Norm, without: readonly string[], silent: readonly string[] = []) => {
    const ask = { path: null, norm: id, body: board, date: DAY };
    const answer = value(bindsWithout(w.bindings, w.ctx.ann, ask, new Set(without), new Set(silent)));
    return answer.answer === "undetermined" ? answer.why : answer.answer;
  };
  return { w, board, made, imposes, section, code, told };
}
const vote = async (w: World, day: string) => (await event(w, day, "vote")).id;
const [BINDS, GONE, FORCE] = ["binds", "not_recorded", "in_force_undetermined"] as const;

export const Cases = casesObject({
  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "all by which a law may have ended is named, each with its papers and its days apart; and a law that was replaced binds as before once its repeal and what replaced it count for nothing":
    async (s) => {
      const { w, made, imposes, section, code, told } = await harbour(s);
      const law = await made("statute", "Harbour Act s. 4", STANDS);
      const its = await code("MHS 1");
      await imposes(law, its);
      await section(law, "2");
      assert.equal(told(its, []), BINDS);

      const [enacting, reversing, repealing, until] = [
        await vote(w, "2022-12-01"),
        await vote(w, "2025-01-01"),
        await vote(w, "2023-06-01"),
        await vote(w, "2023-03-01"),
      ];
      const day = captured(w);
      const next = await made("statute", "Harbour Act s. 4", ["2023-01-01", "2030-12-31"], {
        ...{ startsBy: day, supersedes: law.norm.id, basis: { enactment: { event: enacting } } },
      });
      const undone = await wrote(w, relateEvents, {
        ...{ from: reversing, to: enacting, kind: "reverses" },
        attestation: { testimony: { basis: "The minutes say so.", date: null } },
      });
      const other = await made("statute", "Harbour Act s. 5", STANDS);
      const repeal = value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals ?? assert.fail("the laws have the role"),
          ...{ from: { norm: other.norm.id, path: null }, to: { norm: law.norm.id, path: null } },
          ...{ cites: whole(other.doc), effective: { event: repealing }, detail: null, reason, proposal: null },
        }),
      );
      const order = await made("policy", "HSO 4/21", STANDS);
      await section(order, "1");
      const override = value(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          by: { norm: order.norm.id, path: "1" as never },
          target: { norm: law.norm.id, path: "2" as never },
          ...{ until: { event: until }, cites: whole(order.doc), reason },
        }),
      );
      const revised = await made("policy", "HSO 4/21", ["2023-02-01", "2030-12-31"]);

      const all = mayEndBy(w.bindings, w.ctx.ann, [law.norm.id]);
      const itself = [law, next, other, order, revised].map(({ doc }) => [doc, [doc]] as const);
      assert.deepEqual(
        new Map(all.map(({ id, documents }) => [id as string, documents as readonly string[] | null])),
        new Map<unknown, unknown>([
          ...itself,
          [day, [day]],
          [next.norm.id, [next.doc]],
          [undone.id, []],
          [repeal.id, [other.doc]],
          [other.norm.id, [other.doc]],
          [override.id, [order.doc]],
          [order.norm.id, [order.doc]],
          [revised.norm.id, [revised.doc]],
          ...[reversing, repealing, until].map((one) => [one, null] as const),
        ]),
      );

      const replaced = [repeal.id, next.norm.id];
      for (const [without, is] of [
        [[], GONE],
        [[next.norm.id], GONE],
        [[repeal.id], FORCE],
        [replaced, BINDS],
        [[...replaced, until], FORCE],
        [[...replaced, until, override.id], BINDS],
      ] as const)
        assert.equal(told(its, without), is, JSON.stringify(without));

      const rule = await made("policy", "HSO 5/21", STANDS);
      const enacted = { basis: { enactment: { event: enacting } } };
      await made("policy", "HSO 5/21", ["2023-01-01", "2030-12-31"], enacted);
      const named = mayEndBy(w.bindings, w.ctx.ann, [rule.norm.id]).map(({ id }) => String(id));
      assert.ok(named.includes(String(undone.id)), "what took back the vote behind a version of its key alone");
    },

  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a repeal goes by its own letter, where another part of the text of the law that repeals doesn't count; and nothing is then told by an event at which that law started, nor by which vote it was enacted":
    async (s) => {
      const { w, made, imposes, code, told } = await harbour(s);
      const annex = captured(w);
      const repeals = async (citation: string, to: Norm, effective: object, over: (letter: string) => object) => {
        const letter = captured(w);
        const text = { state: "text", text: [whole(letter), whole(annex)] };
        const by = await norm(w, { kind: "statute", citation, held: text, ...over(letter) }, letter);
        const relation = {
          ...{ kind: roleKinds(w.norms).repeals, from: { norm: by.id, path: null }, to: { norm: to.id, path: null } },
          ...{ cites: whole(letter), effective, detail: null, reason, proposal: null },
        };
        value(await writeRelation(w.layers.law, w.ctx.ann, relation as Parameters<typeof writeRelation>[2]));
        const all = mayEndBy(w.bindings, w.ctx.ann, [to.id]);
        const lost = all.filter(({ documents }) => documents?.includes(annex)).map(({ id }) => String(id));
        assert.deepEqual(lost, [by.id]);
        return lost;
      };
      const [its, law] = [await code("MHS 4"), await made("statute", "Harbour Act s. 7", STANDS)];
      await imposes(law, its);
      const [enacting, reversing] = [await vote(w, "2022-12-01"), await vote(w, "2023-12-01")];
      const attestation = { testimony: { basis: "The minutes say so.", date: null } };
      await wrote(w, relateEvents, { from: reversing, to: enacting, kind: "reverses", attestation });
      const lost = await repeals("Harbour Act s. 8", law.norm, { date: "2023-01-01" }, (letter) => ({
        period: { start: on("2023-01-01", page(letter, 0)), end: on("2030-12-31", page(letter, 0)) },
        basis: { enactment: { event: enacting } },
      }));
      assert.deepEqual([told(its, []), told(its, lost)], [FORCE, GONE]);

      const [open, starting] = [await event(w, null, "vote"), await vote(w, "2026-06-01")];
      const { norm: next } = await made("statute", "Harbour Act s. 9", STANDS);
      const later = await repeals("Harbour Act s. 10", next, { event: open.id }, (letter) => ({
        period: { start: { stated: true, event: starting }, end: on("2030-12-31", page(letter, 0)) },
      }));
      const { norm: third } = await made("statute", "Harbour Act s. 11", STANDS);
      const dated = await repeals("Harbour Act s. 12", third, { event: open.id }, (letter) => ({
        period: { start: on("2026-06-01", page(letter, 0)), end: on("2030-12-31", page(letter, 0)) },
      }));
      const ended = ({ id }: Norm, uncounted: readonly string[]) =>
        value(versionInForce(w.norms, w.ctx.ann, { norm: id, path: null, date: DAY, uncounted: new Set(uncounted) }))
          .ended;
      assert.deepEqual([ended(next, []), ended(next, later), ended(third, dated)], ["no", "not_known", "no"]);
    },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "a law that only says nothing still ends the one before it, and an act of adoption that only says nothing leaves the adoption open":
    async (s) => {
      const { w, made, board, imposes, code, told } = await harbour(s);
      const [its, law] = [await code("MHS 2"), await made("statute", "Harbour Act s. 6", STANDS)];
      const over = { supersedes: law.norm.id };
      const next = await made("statute", "Harbour Act s. 6", ["2023-01-01", "2030-12-31"], over);
      for (const one of [law, next]) await imposes(one, its);
      const id = next.norm.id;
      assert.deepEqual([told(its, []), told(its, [id]), told(its, [], [id])], [BINDS, BINDS, FORCE]);

      const taken = await code("MHS 3");
      const act = await made("ordinance", "P.E.B.L. § 9", STANDS, { issuer: { entity: board } });
      const from = { date: "2020-01-01" };
      const by = { body: null, act: { norm: act.norm.id }, cites: whole(act.doc), from, detail: null, reason };
      await wrote(w, recordAdoption, { takes: { whole: true }, norm: taken.id, ...by });
      assert.deepEqual([told(taken, []), told(taken, [], [act.norm.id])], [BINDS, "adoption_undetermined"]);
    },
});

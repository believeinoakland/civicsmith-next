// What a body issued, asked of that body itself: a law, a policy or a commitment binds it by that, and a standard, an
// order or a judgment doesn't.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type Norm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type BindingRead, binds, bodiesBound, recordAdoption, recordOutside } from "../../contract.ts";
import { captured, entity, norm, on, page, value, type World, whole, world, wrote } from "./support.ts";

const DAY = "2024-06-03";
const reason = "It says so.";

const read = (w: World, { id }: Norm, body: EntityId, date = DAY): BindingRead =>
  value(binds(w.bindings, w.ctx.ann, { path: null, norm: id, body, date }));
/** The answer in short: the reason where it is undetermined, and what each ground named is. */
const told = (...of: Parameters<typeof read>): readonly string[] => {
  const answer = read(...of);
  return [
    answer.answer === "undetermined" ? answer.why : answer.answer,
    ...answer.restsOn.flatMap((one) => Object.keys(one)),
  ];
};
const named = (w: World, { id }: Norm) => value(bodiesBound(w.bindings, w.ctx.ann, id));

/** A town and its port; and what makes a norm of a kind that a body issued, in force from 2020 through 2030, and records
 *  that a body adopted one by a resolution of its own. */
async function town(s: Parameters<typeof world>[0]) {
  const w = await world(s);
  const [city, port] = [await entity(w, "body", "Port Ellery"), await entity(w, "body", "Harbour Board")];
  const valid = { from: "2000-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" };
  w.parts.push({ from: port, line: { line: "L1" as Id<string>, of: city, valid: { valid } as never, shownOn: null } });
  const doc = captured(w);
  const bound = (day: string) => on(day, page(doc, 0));
  const period = { start: bound("2020-01-01"), end: bound("2030-12-31") };
  const made = (kind: string, citation: string, issuer: object) =>
    norm(w, { kind, citation, issuer, period, ...(kind === "standard" ? { detail: {} } : {}) }, doc);
  const adopts = async (code: Norm, body: EntityId, date: string) => {
    const act = await made("ordinance", `Resolution on ${code.citation}`, { entity: body });
    const adopting = { norm: code.id, body: null, act: { norm: act.id }, cites: whole(doc), from: { date } };
    return wrote(w, recordAdoption, { takes: { whole: true }, ...adopting, detail: null, reason });
  };
  const takesIn = async (from: Norm, to: Norm): Promise<string> => {
    const written = await writeRelation(w.layers.standards, w.ctx.ann, {
      kind: roleKinds(w.norms).incorporates ?? assert.fail("the standards have the role"),
      from: { norm: from.id, path: null },
      to: { norm: to.id, path: null },
      cites: whole(doc),
      effective: null,
      detail: { edition: "2018" },
      reason,
      proposal: null,
    });
    return value(written).id;
  };
  return { w, city, port, doc, made, adopts, takesIn };
}

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
  "a law, a policy and a commitment bind the body that issued them; of a standard, an order and an agency's decision that is undetermined, and never that they don't":
    async (s) => {
      const { w, city, made } = await town(s);
      const issuer = { entity: city };
      for (const kind of ["statute", "regulation", "ordinance", "policy", "commitment"]) {
        const its = await made(kind, `The town's ${kind}`, issuer);
        assert.deepEqual(read(w, its, city), { answer: "binds", restsOn: [{ issued: true }], removed: [] }, kind);
        assert.deepEqual(named(w, its), [{ body: city, binds: true }], kind);
      }
      for (const kind of ["standard", "court", "agency"]) {
        const its = await made(kind, `The town's ${kind}`, issuer);
        const restsOn = [{ kindDefault: "undetermined" }];
        const open = { answer: "undetermined", why: "not_recorded", restsOn, removed: [] };
        assert.deepEqual(read(w, its, city), open, kind);
        assert.deepEqual(named(w, its), kind === "standard" ? [{ body: city, binds: null }] : [], kind);
      }
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
  "a standard binds the body that issued it, and its parts, from the day that body adopted it, or once a law of its own takes it in; and by a standard of its own that takes another in it isn't bound to that one":
    async (s) => {
      const { w, city, port, made, adopts, takesIn } = await town(s);
      const issuer = { entity: city };
      const [pier, crane] = [await made("standard", "Pier code", issuer), await made("standard", "Crane code", issuer)];
      await adopts(pier, city, "2022-01-01");
      assert.deepEqual(told(w, pier, city, "2021-12-31"), ["not_recorded", "adoption", "kindDefault"]);
      assert.deepEqual(
        [told(w, pier, city), told(w, pier, port)],
        [
          ["binds", "adoption"],
          ["binds", "partOf"],
        ],
      );
      assert.deepEqual(named(w, pier), [{ body: city, binds: true }]);
      const other = await made("standard", "MHS 100", { name: "The Harbour Code Council" });
      await takesIn(crane, other);
      assert.deepEqual(told(w, other, city), ["not_recorded", "incorporatedBy", "kindDefault"]);
      assert.deepEqual(named(w, other), [{ body: city, binds: null }]);
      const law = await made("ordinance", "P.E.B.L. § 12", issuer);
      const relation = await takesIn(law, crane);
      assert.deepEqual(read(w, crane, city).restsOn, [
        { incorporatedBy: { relation, norm: law.id, restsOn: [{ issued: true }] } },
      ]);
      assert.deepEqual([told(w, crane, city)[0], told(w, other, city)[0]], ["binds", "binds"]);
    },

  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  "an office may be recorded as outside a standard that it issued itself and its city adopted, which then doesn't bind it":
    async (s) => {
      const { w, city, port, doc, made, adopts } = await town(s);
      const pier = await made("standard", "Pier code", { entity: port });
      await adopts(pier, city, "2022-01-01");
      assert.deepEqual(told(w, pier, port), ["binds", "partOf"]);
      const outside = { of: { norm: pier.id }, body: port, cites: whole(doc), from: null, to: null, reason };
      await wrote(w, recordOutside, outside);
      assert.deepEqual(told(w, pier, port), ["benchmark", "outside"]);
      assert.deepEqual(named(w, pier), [
        { body: city, binds: true },
        { body: port, binds: false },
      ]);
    },
});

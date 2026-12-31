// What a leg says of a rule that a policy of another project bears on, which that one keeps to itself though its paper is
// open: what the project's own record says, with the conflict beside it that a record not shown disagrees.
import assert from "node:assert/strict";
import { drawCaseId } from "@civicsmith/slice-publication";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { holdPortion } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { findingKey } from "../../src/chain.ts";
import { answersOf, bound, disclosed, first, LAST, office, reason, repeals, stated } from "./rules-by.ts";
import { CODE, composed, drafted, finding, normIn, pause, worded } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "a leg says that a rule binds where only a policy that another project keeps to itself repeals, overrides or replaces it, with the conflict beside it, and not that it does where such a one alone adopts it":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const { document: open } = await capture(w, "https://port.example.gov/orders", "Orders 31 to 34 on the harbour.");
      const portion = async (norm: string, document: string) => {
        await w.done("ann", holdPortion, { norm, path: "1", passage: first(document), requires: [] } as never);
        return norm;
      };
      const rule = async (citation: string, issuer: object = { entity: board }) => {
        const period = { start: bound("2019-01-01", code), end: bound(LAST, code) };
        return portion(await normIn(w, code, { kind: "policy", citation, issuer, period }), code);
      };
      const theirs = async (citation: string) => {
        const period = { start: bound("2020-02-01", open), end: bound(LAST, open) };
        const given = { kind: "policy", citation, issuer: { entity: board }, period, restrictedTo: [DUES] };
        return portion(await normIn(w, open, given, 1), open);
      };

      const repealed = await rule("Harbour rules 31");
      const repeal = await theirs("Order 31");
      await repeals(w, { norm: repeal, document: open }, repealed, "2020-02-01");
      const displaced = await rule("Harbour rules 32");
      const order = await theirs("Order 32");
      await w.done("ann", recordOverride, {
        ...{ by: { norm: order, path: "1" }, target: { norm: displaced, path: "1" }, until: { revision: true } },
        ...{ cites: first(open), reason },
      });
      const replaced = await rule("Harbour rules 33");
      const next = await theirs("Harbour rules 33");
      const adopted = await rule("Harbour rules 34", { name: "Pier Institute" });
      const resolution = await theirs("Order 34");
      await w.done("ann", recordAdoption, {
        ...{ takes: { whole: true }, norm: adopted, body: null, act: { norm: resolution }, cites: first(open) },
        ...{ from: { date: "2020-02-01" }, detail: null, reason },
      });
      await w.settle();

      const legs = [repealed, displaced, replaced, adopted].map(
        (norm) => ({ target: { kind: "standard", norm, portion: norm === displaced ? "1" : null } }) as never,
      );
      const question = await finding(w, legs, { about: [{ entity: board }] as never });
      const draft = await drafted(w, [question], [code]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      await pause();
      await w.pass(SECOND);
      const made = await composed(w, draft, { as }, "ann", worded(question));
      assert.deepEqual(answersOf(made), ["binds", "binds", "binds", "undetermined"]);
      const at = (leg: number) => ({ to: "leg", finding: findingKey(question), leg });
      const says = ["Harbour rules 31", "Harbour rules 32, 1", "Harbour rules 33"];
      assert.deepEqual(
        disclosed(made),
        says.map((one, leg) => stated(question, at(leg), one)),
      );
      for (const hidden of [repeal, order, next, resolution, DUES])
        assert.ok(!JSON.stringify(made.evidence.facts).includes(hidden), hidden);
    },
});

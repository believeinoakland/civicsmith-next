// The section of a held norm by which it adopts another, where the member names it; and the overrides of a norm's portions,
// as `readNorm` tells them.
import assert from "node:assert/strict";
import type { PortionPath } from "@civicsmith/found-passages";
import {
  holdPortion,
  type Norm,
  roleKinds,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { binds, readNorm, recordAdoption } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  norm,
  on,
  page,
  portion,
  refusedWith,
  UNSTATED,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "It says so.";
const path = (of: string) => of as PortionPath;

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
  "an adoption names the section that adopts, and goes by it and not by another entered at the same page": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const made = async (kind: string, over: object = {}) => {
      const doc = captured(w);
      const period = { start: on("2010-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
      return { doc, norm: await norm(w, { kind, period, ...over }, doc) };
    };
    const [code, other, third, bylaw, repealing] = [
      await made("standard"),
      await made("standard", { citation: "Harbor code 2" }),
      await made("standard", { citation: "Harbor code 3" }),
      await made("ordinance", { citation: "By-law 4", issuer: { entity: board } }),
      await made("ordinance", { citation: "By-law 9" }),
    ];
    for (const [its, at] of [
      ["5", 4],
      ["5(a)", 4],
      ["6", 5],
    ] as const)
      await wrote(w, holdPortion, { norm: bylaw.norm.id, path: its, passage: page(bylaw.doc, at), requires: [] });
    const adoption = (section: string | null, its = code) => ({
      ...{ norm: its.norm.id, body: null, cites: page(bylaw.doc, 4), from: { date: "2020-01-01" } },
      act: { norm: bylaw.norm.id, path: section },
      ...{ takes: { whole: true }, detail: null, reason },
    });
    refusedWith(await act(w, recordAdoption, adoption("7")), "portion_unknown");
    refusedWith(await act(w, recordAdoption, adoption("6")), "adopting_act_refused");
    refusedWith(await act(w, recordAdoption, adoption("")), "arguments_malformed");
    const unnamed = await wrote(w, recordAdoption, adoption(null, third));
    assert.deepEqual(unnamed.act, { norm: bylaw.norm.id });
    const named = await wrote(w, recordAdoption, adoption("5"));
    assert.deepEqual(named.act, { norm: bylaw.norm.id, path: "5" });
    await wrote(w, recordAdoption, adoption("5(a)", other));

    const repealed = async (its: string, date: string) =>
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals ?? assert.fail("the laws have the role"),
          from: { norm: repealing.norm.id, path: null },
          to: { norm: bylaw.norm.id, path: path(its) },
          ...{ cites: whole(repealing.doc), effective: { date }, detail: null, reason, proposal: null },
        }),
      );
    const answerOn = (date: string, its = code) => {
      const read = value(binds(w.bindings, w.ctx.ann, { norm: its.norm.id, path: null, body: board, date }));
      return read.answer === "undetermined" ? read.why : read.answer;
    };
    // The item that shares the page was repealed: what that item adopted is over, and of the section around it that can't
    // be told.
    await repealed("5(a)", "2024-03-01");
    assert.deepEqual([answerOn("2024-02-29"), answerOn("2024-03-01")], ["binds", "adoption_undetermined"]);
    assert.deepEqual([answerOn("2024-02-29", other), answerOn("2024-03-01", other)], ["binds", "not_recorded"]);
    await repealed("5", "2025-03-01");
    assert.equal(answerOn("2025-03-01"), "not_recorded");
    // One that names none may be by a section on that page that nobody entered.
    assert.deepEqual(
      [answerOn("2024-02-29", third), answerOn("2025-03-01", third)],
      ["binds", "adoption_undetermined"],
    );
  },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "readNorm tells what overrides a norm's portions, on the page of the one displaced, until it is withdrawn": async (
    s,
  ) => {
    const w = await world(s);
    const policy = async (citation: string): Promise<Norm> => {
      const doc = captured(w);
      const period = { start: on("2010-01-01", page(doc, 0)), end: UNSTATED };
      const its = await norm(w, { kind: "policy", citation, period }, doc);
      await portion(w, its, "3");
      return its;
    };
    const [base, order] = [await policy("Policy 7"), await policy("HSO 4/21")];
    const [cites] = order.held.state === "text" ? order.held.text : [];
    const held = value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        ...{ by: { norm: order.id, path: path("3") }, target: { norm: base.id, path: path("3") } },
        ...{ until: { revision: true }, cites: cites ?? assert.fail("the order holds text"), reason },
      }),
    );
    const told = async ({ id }: Norm) => value(await act(w, readNorm, { norm: id })).overrides;
    assert.deepEqual([await told(base), await told(order)], [[held], []]);
    await wrote(w, withdrawFact, { fact: held.id, reason: "It never did." });
    assert.deepEqual(await told(base), []);
  },
});

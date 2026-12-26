// What members are told of a candidate, and by which acts each item leads on.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, at, START, TAKING, world } from "./support.ts";

export const Cases = casesObject({
  // canon:csg1xb — Noticed item, To-do and Status item
  // canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  "a lead is noticed and a duty is a to-do, each with the acts that would not be refused": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const duty = await w.flag(one.side, other.side);
    const report = await w.read("It paid 90,000 dollars.\n");
    const lead = await w.flag(one.side, await w.passage(report));
    const items = await w.items("dee");
    assert.deepEqual(
      items.map((item) => [item.kind.name, item.kind.class, item.summary.code, item.subject.id, item.addressed]),
      [
        ["member_leads", "noticed", "may_conflict", lead, "all_who_see"],
        ["member_duties", "to_do", "to_resolve", duty, "nobody_yet"],
      ],
    );
    const doors = (item: (typeof items)[number] | undefined) =>
      Array.isArray(item?.door) ? item.door.map((act) => String(act.op.name)) : [];
    assert.deepEqual(doors(items[0]), ["take_up_candidate", "dismiss_lead"]);
    assert.deepEqual(doors(items[1]), ["say_how_they_differ", "say_one_is_wrong", "take_up_candidate"]);
    // A page holds what was asked for, and the next goes on from it.
    const first = await w.itemsAfter("dee", null, 1);
    assert.deepEqual([first.items.length, first.items[0]?.subject.id], [1, lead]);
    const second = await w.itemsAfter("dee", first.next, 1);
    assert.equal(second.items[0]?.subject.id, duty);

    const question = await w.takeUp(duty);
    const [, taken] = await w.items("dee");
    assert.deepEqual([doors(taken), taken?.case], [["conclude_candidate"], { kind: "question", id: question }]);
    // canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
    await w.done("ann", C.dismissLead, { candidate: lead, as: "same_fact", words: null });
    assert.deepEqual(await w.told("dee"), [["member_duties", "to_resolve"]]);
    const args = await w.conclude(question, { kind: "irreconcilable" });
    await w.done("ann", C.concludeCandidate, args);
    assert.deepEqual(await w.items("dee"), []);
  },

  // canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
  // canon:sxt8qr — What a leg may rest on, and nothing else
  "a lead on an amount read from no passage offers no taking up, which would be refused": async (state, env) => {
    const [table, binding] = ["a".repeat(64), "b".repeat(64)] as const;
    const adopted = { table: table as never, binding: binding as never, adoptedBy: actor("ann"), at: at(START) };
    const w = await world(state, env, {
      bindings: () => ({ ok: true, value: adopted }),
    });
    const { one } = await w.apart();
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const source = { tableRow: { table, row: "1", binding } };
    const amount = await w.paid("", "$90,000", town, firm, { source, method: "table_binding" });
    const candidate = await w.flag(one.side, { amount });
    const item = (await w.items("ann")).find((each) => each.subject.id === candidate);
    const doors = Array.isArray(item?.door) ? item.door.map((act) => String(act.op.name)) : [];
    assert.deepEqual(doors, ["dismiss_lead"]);
    assert.equal(await w.refused("ann", C.takeUpCandidate, { ...TAKING, candidate }), "side_uncitable");
  },
});

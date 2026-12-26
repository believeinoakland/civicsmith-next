// What members are told when what an action rests on moved.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { preparedOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { ACTION_PACKAGE } from "../../contract.ts";
import { change, move, started, world } from "./world.ts";

export const Cases = casesObject({
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "whoever answers for an action under way is told while what it rests on doesn't stand": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const { action } = await started(w, one.office, { rests });
    const other = await started(w, one.office, { rests });
    await started(w, one.office, { rests: [{ ...rests[0], as: "advances" }] });
    const codes = async (who: "ann" | "bo" | "cy") =>
      (await w.items(who, ACTION_PACKAGE)).map((item) => [item.subject.id, item.summary.code]);
    assert.deepEqual(await codes("ann"), []);

    const { held } = preparedOf(w);
    preparedOf(w).held = { ...held, stands: () => ({ is: "void", why: [], findings: [] }) };
    const said = (id: string) => [id, "basis_undetermined"];
    assert.deepEqual(await codes("bo"), [said(other.action), said(action)]);
    assert.deepEqual(await codes("cy"), []);
    const contact = await change(w, action, { set: "contact", contact: "bo" });
    value(contact);
    const [, told] = await w.items("ann", ACTION_PACKAGE);
    assert.deepEqual(told?.addressed, [{ to: "member", member: "bo" }]);
    // It leaves by the act of a member: another basis, or an end.
    value(await change(w, action, { set: "rests", rests: [] }));
    value(await move(w, other.action, { to: "abandoned" }));
    assert.deepEqual(await codes("ann"), []);
  },
});

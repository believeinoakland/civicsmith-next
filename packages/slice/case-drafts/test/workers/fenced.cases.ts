// What an AI proposed for a draft, for an owner from whom something that its run had read is kept: its sentences are not
// there, and a sentence that it flagged is told without why. Bo is that owner; Ann sees it all.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, says, TIPS, world } from "./support.ts";

const WHY = "Zanzibar signed it.";

export const Cases = casesObject({
  // canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a sentence that an AI flagged waits for an owner who isn't told why, and is set aside by them for all": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    await w.write(draft, { account: [says("It was leased.", { as: "fact" })] });
    const { stamp } = (await w.shown(draft)).parts.account;
    const sent = async (proposal: object) =>
      String((await w.done("run", C.proposeDrafting, { request: null, proposal } as never)).proposal);
    const of = { project: TIPS, draft };
    const sentences = [says("It was leased by zanzibar.", { as: "fact" })];
    const drafted = await sent({ ...of, is: "account", framing: "in_time", sentences });
    const flagged = await sent({ ...of, is: "flags", over: stamp, flags: [{ sentence: 0, why: WHY }] });
    w.here.keptFrom.add("bo");
    const told = async (who: CallerName, aside = false) => {
      const asked = { project: TIPS, request: null, after: null, limit: 9, aside };
      return (await w.done(who, C.openDraftings, asked)).map((one) => [
        ...[String(one.id), one.proposal.is === "flags" ? one.proposal.flags : one.proposal.is],
        ...(one.aside === undefined ? [] : [one.aside.by, one.aside.reason]),
      ]);
    };
    const flag = (why: string) => [flagged, [{ sentence: 0, why }]];
    assert.deepEqual([await told("ann"), await told("bo")], [[[drafted, "account"], flag(WHY)], [flag("")]]);

    const reason = "The lease says so.";
    const setting = { project: TIPS, proposal: flagged, reason };
    assert.equal((await w.ask("bo", C.setDraftingAside, setting as never)).ok, true);
    assert.deepEqual([await told("ann"), await told("bo")], [[[drafted, "account"]], []]);
    assert.deepEqual(
      [await told("ann", true), await told("bo", true)],
      [[[...flag(WHY), "bo", reason]], [[...flag(""), "bo", reason]]],
    );
  },
});

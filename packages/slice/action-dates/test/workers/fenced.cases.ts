// What an AI proposed for an action, for a member from whom something that its run had read is kept: an open one is not
// there, and one taken up is told without the AI's words. Bo is that member; Ann sees it all.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, type Who } from "@civicsmith/world";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  type ActionProposal,
  acceptForAction,
  openActionProposals,
  proposeForAction,
  setActionProposalAside,
} from "../../contract.ts";
import { runsOf } from "./runs.ts";
import { changed, opened, shown, words, world } from "./world.ts";

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "one taken up in an edit that names what is there no more stays among those set aside, without why": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const city = (citation: string) => ({ level: "city", citation: words(citation), norm: null }) as const;
    const laws = [city("P.E.B.L. § 21"), city("P.E.B.L. § 22")];
    const action = await opened(w, (await oneOfEach(w)).office, { laws });
    const [first, second] = (await shown(w, action)).laws.map(({ law }) => String(law));
    assert.ok(first !== undefined && second !== undefined);
    const sent = async (proposal: ActionProposal) =>
      (await w.done(aiIn(TIPS), proposeForAction, { request: null, proposal })).proposal ?? assert.fail("it is held");
    const why = "It sets the fine.";
    const taken = await sent({ action, propose: "laws", laws: [{ law: first }], why });
    const open = await sent({ action, propose: "tier", tier: "file_with_caution", why });
    await w.done("ann", setActionProposalAside, { proposal: taken, reason: "It sets none." });
    const third = { level: "city", citation: "P.E.B.L. § 23", norm: null } as const;
    const content = { action, propose: "laws", laws: [{ law: first }, { law: second }, third], why } as const;
    const { seen } = await shown(w, action);
    const how = { taken: { uptake: "edited", content }, seen, reason: words("All three do.") } as const;
    await w.done("ann", acceptForAction, { proposal: taken, ...how });

    runsOf(w).isKeptFrom = (caller) => caller === "bo";
    const told = async (who: Who, aside: boolean) =>
      (await w.done(who, openActionProposals, { request: null, after: null, limit: 9, aside })).map((one) => [
        ...[one.id, "why" in one.proposal ? one.proposal.why : null],
        ...[one.aside?.reason ?? null, one.taken?.by ?? null],
      ]);
    assert.deepEqual([await told("ann", false), await told("bo", false)], [[[open, why, null, null]], []]);
    // What Ann left as it was is hers to whoever sees all that her edit names, and the AI's to nobody else.
    assert.deepEqual(await told("bo", true), [[taken, why, null, "ann"]]);
    await changed(w, action, { set: "laws", laws: [{ law: first }] });
    assert.deepEqual(
      [await told("ann", true), await told("bo", true)],
      [[[taken, why, "It sets none.", "ann"]], [[taken, "", null, "ann"]]],
    );
  },
});

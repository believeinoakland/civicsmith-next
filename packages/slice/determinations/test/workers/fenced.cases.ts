// A comparison that an AI proposed, for a member from whom something that its run had read is kept: there is none until a
// determination draws on it, and then it is told without the AI's words. Bo is that member; Ann sees it all.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { beginDetermination, openComparisons, proposeComparison, setComparisonAside } from "../../contract.ts";
import { runsOf } from "./runs.ts";
import { adopts, day, entity, event, finding, norm, stating } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a comparison set aside is told once it is drawn on to a member who isn't told its words, without them": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Port Ellery Board");
    const its = await norm(w, "LP 101");
    await adopts(w, its, office);
    const act = await event(w, day("2024-06-03"));
    const did = { piece: await passage(w, (await bring(w, "The minutes: the lease was signed.")).document) };
    const requires = await passage(w, its.document, 0);
    const note = { words: "It says zanzibar.", drafted: null };
    const rows = [{ requires, did, reading: "open", note }] as const;
    const { proposal } = await w.done(aiIn(TIPS), proposeComparison, {
      request: null,
      proposal: {
        ...{ project: TIPS, event: act, office, unanswered: ["Was zanzibar told?"] },
        norms: [{ norm: its.norm, portion: null, found: [], rows }],
      },
    });
    assert.ok(proposal !== null, "it is held");
    runsOf(w).isKeptFrom = (caller) => caller === "bo";
    const told = async (who: Who, aside: boolean) =>
      (await w.done(who, openComparisons, { request: null, after: null, limit: 9, aside })).map((one) => [
        ...[one.id, one.proposal.norms.flatMap((each) => each.rows.map((row) => row.note?.words ?? null))],
        ...[one.proposal.unanswered, one.aside?.reason ?? null],
      ]);
    assert.deepEqual(await told("bo", false), []);
    await w.done("ann", setComparisonAside, { proposal, reason: "Not zanzibar." });
    const whole = [proposal, ["It says zanzibar."], ["Was zanzibar told?"], "Not zanzibar."];
    assert.deepEqual([await told("ann", true), await told("bo", true)], [[whole], []]);

    const found = await finding(w);
    const rests = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const by = await stating(w, { event: act, office, findings: [rests], norms: [its] });
    await w.done("ann", beginDetermination, { project: TIPS, ...by, comparison: proposal });
    assert.deepEqual([await told("ann", true), await told("bo", true)], [[whole], [[proposal, [null], [], null]]]);
  },
});

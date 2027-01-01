// A determination on a published finding, as editions of its case come out and are withdrawn.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { determinationOf, findingStands, judgeFinding } from "../../contract.ts";
import { adopts, day, determined, entity, event, finding, looked, norm } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "one stands as long as an edition with its finding does, by the newest, and falls once each is withdrawn": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Port Ellery Board");
    const its = await norm(w, "LP 101");
    await adopts(w, its, office);
    const act = await event(w, day("2024-06-03"));
    const found = await finding(w);
    const first = await found.publish();
    const asked = { from: "published", ...first, finding: found.question } as const;
    const all = determinationsOf(w);
    const { pin } = value(await judgeFinding(all, await w.as("ann"), null, asked));
    const id = await determined(w, { event: act, office, findings: [asked], norms: [its] });
    const reads = async () => {
      const { standing, rests } = value(determinationOf(all, await w.as("ann"), id));
      const editions = rests.map((one) => (one.from === "published" ? one.at.edition : one.from));
      return [standing.is === "undetermined" ? standing.because.join(" ") : standing.is, ...editions];
    };
    const withdraw = (edition: number) =>
      entered(
        w,
        { ...first, edition },
        { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." },
        null,
      );

    await found.publish({ of: first.case });
    await found.publish({ of: first.case });
    assert.deepEqual(await reads(), ["live", 1]);
    await withdraw(1);
    assert.deepEqual(await reads(), ["live", 3]);
    // What names the first edition itself, as a letter does, goes with it.
    const { rests, because } = findingStands(all, pin);
    assert.deepEqual([rests.from === "published" && rests.at.edition, because], [1, ["edition_withdrawn"]]);

    await w.pass(SECOND);
    assert.ok((await looked(w, id)).ok);
    assert.deepEqual(await reads(), ["live", 3]);
    await withdraw(3);
    assert.deepEqual(await reads(), ["live", 2]);
    await withdraw(2);
    assert.deepEqual(await reads(), ["edition_withdrawn", 3]);
    await found.publish({ of: first.case });
    assert.deepEqual(await reads(), ["live", 4]);

    // An edition in which the finding says something else holds it up by no means but a member's look.
    await found.publish({ of: first.case }, "It was put to a vote after all");
    await withdraw(4);
    assert.deepEqual(await reads(), ["edition_withdrawn", 3]);
    await w.pass(SECOND);
    assert.ok((await looked(w, id)).ok);
    assert.deepEqual(await reads(), ["live", 5]);
  },
});

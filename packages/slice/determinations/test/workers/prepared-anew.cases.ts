// A determination on a finding of a held case whose check fell, as the case is prepared again, published from that, or
// prepared without the finding.
import assert from "node:assert/strict";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, SECOND, TIPS, value } from "@civicsmith/world";
import { breachStands, determinationOf, type HeldCases } from "../../contract.ts";
import { adopts, day, determined, entity, event, finding, looked, norm } from "./support.ts";
import { determinationsOf, preparedOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "one whose held finding fell stands again by the case prepared after it, and moves to the edition of that": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Port Ellery Board");
    const its = await norm(w, "LP 101");
    await adopts(w, its, office);
    const act = await event(w, day("2024-06-03"));
    const found = await finding(w);
    const prepared = (preparation: string, version: string) =>
      ({
        ...{ preparation, as: { case: "CASE-2026-aaaaaaaaaaaaaaaa", edition: 1 }, finding: found.question },
        ...{ version, role: "finding", checkedAt: at(w.clock.now()) },
      }) as unknown as HeldFinding;
    const first = prepared("PREP-1", "first");
    await w.pass(SECOND);
    const again = prepared("PREP-2", "second");
    const VOID: HeldState = { is: "void", why: ["ended"], findings: [] };
    let now: ReturnType<HeldCases["now"]> = { finding: first, stands: { is: "held" } };
    preparedOf(w).held = {
      findings: () => ({ held: now?.stands.is === "held" ? [now.finding] : [], untold: false }),
      stands: (_project, preparation) => (preparation === now?.finding.preparation ? now.stands : VOID),
      now: (project) => (project === TIPS ? now : null),
      movedAfter: (_project, after) => ({ moved: [], next: after }),
    };
    const of = { from: "held", preparation: "PREP-1", finding: found.question } as const;
    const id = await determined(w, { event: act, office, findings: [of], norms: [its] });
    const reads = async () => {
      const { standing, rests } = value(determinationOf(determinationsOf(w), await w.as("ann"), id));
      return [
        standing.is === "undetermined" ? standing.because.join(" ") : standing.is,
        breachStands(determinationsOf(w), id as never)?.is,
        rests,
      ];
    };
    const held = (one: HeldFinding) => [{ from: "held", ...one }];
    assert.deepEqual(await reads(), ["live", "no_breach", held(first)]);

    // Void with nothing prepared after it, or only without the finding.
    now = { finding: first, stands: VOID };
    assert.deepEqual(await reads(), ["check_void", "undetermined", held(first)]);
    const refused = await looked(w, id);
    assert.ok(!refused.ok);
    assert.equal(refused.code, "not_held");

    now = { finding: again, stands: { is: "held" } };
    assert.deepEqual(await reads(), ["live", "no_breach", held(again)]);
    now = { finding: again, stands: { is: "undetermined" } };
    assert.deepEqual(await reads(), ["check_unread", "undetermined", held(again)]);

    // "The same ones" keeps it as it stands now, and that is what falls or is published from then on.
    now = { finding: again, stands: { is: "held" } };
    await w.pass(SECOND);
    assert.ok((await looked(w, id)).ok);
    assert.deepEqual(await reads(), ["live", "no_breach", held(again)]);

    const edition = await found.publish();
    now = { finding: again, stands: { is: "published", as: edition } };
    await w.pass(SECOND);
    const { finding: question, checkedAt } = again;
    assert.deepEqual(await reads(), [
      "live",
      "no_breach",
      [{ from: "published", at: edition, finding: question, checkedAt }],
    ]);
  },
});

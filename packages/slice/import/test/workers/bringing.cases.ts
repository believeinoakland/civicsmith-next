// Bringing a case in from its publisher's own page, and from files.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type CasesEnv, caseOf, DREDGED, LEASED, LOCKED, Publisher, pack, world } from "./support.ts";

export const Cases = casesObject({
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  "a case asked for by its address comes in whole, recreated, and shown to be its team's": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    const came = await w.bring(theirs.casePage());
    const at = w.editionIn(came);
    const edition = await w.shown(at);
    assert.equal(edition.shown, "shown");
    assert.deepEqual(edition.marks, { findings: 3, recreated: 3, recreated_in_part: 0, did_not_recreate: 0 });
    const findings = await w.findings(at);
    assert.deepEqual(
      findings.map(({ ref, mark, role }) => [ref.finding, role, mark]),
      [
        [LEASED, "relied_on", "recreated"],
        [DREDGED, "supporting", "recreated"],
        [LOCKED, "beneath", "recreated"],
      ],
    );
  },
});

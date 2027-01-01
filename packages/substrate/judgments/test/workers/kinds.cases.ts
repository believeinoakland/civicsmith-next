// A proceeding whose kind the team's places don't list: stated as just that, corrected to it and away, and found by it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  correctProceeding,
  KIND_NOT_LISTED,
  type ProceedingFacet,
  proceedings,
  registerProceeding,
} from "../../contract.ts";
import {
  act,
  entity,
  facetArgs,
  jurisdiction,
  looked,
  proceeding,
  refusedWith,
  type World,
  world,
  wrote,
} from "./support.ts";

type Listed = { readonly items: readonly ProceedingFacet[]; readonly next: string | null };

/** The proceedings listed as of a kind that the places don't list. */
async function notListed(w: World): Promise<readonly string[]> {
  const asked = { forum: null, kind: KIND_NOT_LISTED, after: null, limit: 10 };
  return (await looked<unknown, Listed, string>(w, proceedings, asked)).items.map((one) => one.proceeding);
}

export const Cases = casesObject({
  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  // canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
  "where the places list no kinds, a proceeding is registered as of a kind not listed, and of no other": async (s) => {
    const w = await world(s);
    const forum = await entity(w, "institution", "Marlow County Court");
    const held = await entity(w, "proceeding", "Harbour Trust v. Port Ellery");
    w.setJurisdiction(jurisdiction());
    refusedWith(await act(w, registerProceeding, facetArgs(held, forum)), "proceeding_kind_unknown");
    const facet = await wrote(w, registerProceeding, facetArgs(held, forum, { kind: KIND_NOT_LISTED }));
    assert.equal(facet.kind, "kind_not_listed");
  },

  "beside the kinds that the places list, a correction states that it is none of them, and one of them again": async (
    s,
  ) => {
    const w = await world(s);
    const { proceeding: held, forum } = await proceeding(w);
    assert.deepEqual(await notListed(w), []);
    const corrected = await wrote(w, correctProceeding, facetArgs(held, forum, { kind: KIND_NOT_LISTED }));
    assert.equal(corrected.kind, "kind_not_listed");
    assert.deepEqual(await notListed(w), [held]);
    await wrote(w, correctProceeding, facetArgs(held, forum, { kind: "harbour_inquiry" }));
    assert.deepEqual(await notListed(w), []);
  },
});

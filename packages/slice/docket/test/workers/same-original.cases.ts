// A redacted copy that was wrong, and a better one of the same original in its place.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { restateFiling } from "../../contract.ts";
import { type World, world } from "./world.ts";

/** What stating a disclosure anew on a copy answers: how it then stands, or the code it is refused with. */
async function onCopy(w: World, filing: string, copy: string, who: "ann" | "bo" = "ann"): Promise<string> {
  const { seen } = await w.shown(filing, who);
  const states = w.states("disclosure", { printed: { is: "covered" } }) as never;
  const answer = await w.ask(who, restateFiling, { filing, seen, states, why: "More is covered.", copy });
  return answer.ok ? answer.value.stands.is : answer.code;
}

export const Cases = casesObject({
  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:yz1ber — There are no confidential docket entries
  "a better copy of the same original takes a wrong one's place, and one of another original doesn't": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = await w.fetched("minutes", w.letter());
    const { filing } = await w.file(w.states("disclosure"), w.on(page));
    const wrong = await w.redacted(page, "identity", "The minutes, the street covered and the number left.\n");
    assert.equal(await onCopy(w, filing, wrong), "to_place");
    const other = await w.redacted(await w.fetched("agenda", w.letter()), "identity", "The agenda, covered.\n");
    assert.equal(await onCopy(w, filing, other), "copy_not_fitting");
    assert.equal(await onCopy(w, filing, wrong), "copy_not_fitting", "it stands there already");
    const better = await w.redacted(page, "identity", "The minutes, the street and the number covered.\n");
    assert.equal(await onCopy(w, filing, better), "to_place");
    assert.equal((await w.shown(filing)).document, better);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of a filing made on a copy, a better one is taken from whoever sees the original, and from nobody else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = await w.fetched("minutes", w.letter());
    const wrong = await w.redacted(page, "identity", "The minutes, the street covered and the number left.\n");
    const { filing } = await w.file(w.states("disclosure", { printed: { is: "covered" } }), w.on(wrong), "bo");
    const better = await w.redacted(page, "identity", "The minutes, the street and the number covered.\n");
    await w.limit(page, [TIPS]);
    assert.equal(await onCopy(w, filing, better, "bo"), "to_place");
    const again = await w.redacted(page, "identity", "The minutes, all of it covered.\n");
    const { seen } = await w.shown(filing, "cy");
    const states = w.states("disclosure", { printed: { is: "covered" } }) as never;
    const asked = { filing, seen, states, why: "More is covered.", copy: again };
    assert.equal(await w.refused("cy", restateFiling, asked), "copy_not_fitting");
  },

  // canon:yq4kcs — Only the submitter redacts its own material
  "copies of two originals that came to the same words let no copy of the other one in": async (state, env) => {
    const w = await world(state, env);
    const [page, agenda] = [await w.fetched("minutes", w.letter()), await w.fetched("agenda", w.letter())];
    const { filing } = await w.file(w.states("disclosure"), w.on(page));
    const [words, less] = ["All of it is covered.\n", "The agenda, the street covered and the number left.\n"];
    const covered = await w.redacted(page, "identity", words);
    assert.equal(await w.redacted(agenda, "identity", words), covered, "one document, made from both");
    assert.equal(await onCopy(w, filing, covered), "to_place");
    assert.equal(await onCopy(w, filing, await w.redacted(agenda, "identity", less)), "copy_not_fitting");
    const better = await w.redacted(page, "identity", "The minutes, the names covered.\n");
    assert.equal(await onCopy(w, filing, better), "to_place");
  },
});

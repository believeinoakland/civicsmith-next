// What a search tells a caller who only reads a project, as an administrator does who hasn't joined it: that project's own
// work, and of what is limited to it in confidence nothing, in no answer, count or value.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { browse, countMatches, countValues, search } from "../../contract.ts";
import { asked, idsOf, searched, WHOLE } from "./asks.ts";
import { type CallerName, DUES, type World, world } from "./support.ts";

/** Everything find tells a caller of a word, but for the instant and the opaque positions. */
async function told(w: World, who: CallerName): Promise<string> {
  const answers = [
    await w.done(who, search, { ask: asked("levy"), after: null, limit: 1 }),
    await w.done(who, search, { ask: asked("levy sort:name:asc"), after: null, limit: 50 }),
    await w.done(who, countMatches, { ask: asked("levy") }),
    await w.done(who, countValues, { ask: asked("state:draft"), lane: "team", field: "type" }),
    await w.done(who, browse, { kinds: null, within: WHOLE, only: null, order: null, after: null, limit: 50 }),
  ];
  return JSON.stringify(answers, (key, held: unknown) => (key === "at" || key === "next" ? held !== null : held));
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  // canon:m3nb22 — A count is a disclosure
  "who only reads a project finds its own work, and is told nothing of what is limited to it in confidence": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { deeds: true });
    await w.read("The levy: a short notice.\n", { name: "open.txt" });
    const deed = await w.note({ title: "Levy", body: "The levy is due.", type: "deed", limitedTo: [DUES] });
    const team = async (who: CallerName) => idsOf(await searched(w, "levy", {}, who), "team");
    assert.deepEqual([await team("dee"), await team("bo")], [[deed], []], "before the index has taken it in");
    await w.settle();
    assert.deepEqual([await team("dee"), await team("bo")], [[deed], []], "and after");

    const before = await told(w, "dee");
    const secret = await w.bring("cy", "The levy levy notice.\n", { name: "secret.txt", limitedTo: [DUES] });
    const note = await w.note({ title: "Levy", body: "levy levy", limitedTo: [DUES] });
    assert.equal(await told(w, "dee"), before, "before the index has taken any of it in");
    await w.settle();
    assert.equal(await told(w, "dee"), before, "and after");
    assert.ok(idsOf(await searched(w, "levy", {}, "cy"), "passages").includes(secret));
    assert.ok((await team("cy")).includes(note));
  },
});

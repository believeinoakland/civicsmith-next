// How members are credited in a case: each chooses for each edition, is asked wherever they are, and nobody else is told
// whose a contribution is; and what they wrote here is removed for good when it must be.
import assert from "node:assert/strict";
import { recordObservation } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import { type CallerName, ON, TIPS, type World, world } from "./support.ts";

const GONE = { ground: "unlawful_to_hold" } as never;

/** What a member saw, for the whole team, under a finding that also rests on a page. */
async function witnessed(w: World, who: CallerName) {
  const { asked, document } = await w.evidenced("Was the harbor lease paid?");
  const { observation } = await w.done(who, recordObservation, {
    words: "The clerk said that no payment had come in.",
    observedAt: "2026-12-01",
    where: null,
    basis: "I stood at the counter.",
    relays: null,
    project: null,
    draft: null,
  });
  await w.cite(asked, observation);
  await w.version(asked, "second");
  await w.conclude(asked, "second", {}, "ann");
  return { asked, document, observation, draft: await w.drafted(asked) };
}
const credits = async (w: World, draft: string, who: CallerName) =>
  (await w.done(who, C.credits, { project: TIPS, draft, after: null, limit: 50 })).credits.items;
const by = (level: "team" | "project" | "cover" | "name") => ({ credit: { level }, reason: "It is how I want it." });

export const Cases = casesObject({
  // canon:9xr2xx — Choose how I am named for my observation in a case
  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a member outside the project is asked how they would be named, and nobody else learns whose it is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { draft, observation } = await witnessed(w, "cy");
    const on = { project: TIPS, draft };
    assert.ok((await w.wants(draft)).includes("credit"));
    // The owner is shown that nobody chose, and not who has not.
    const [shown] = (await credits(w, draft, "ann")).filter((one) => typeof one.for === "object");
    assert.deepEqual(shown, { for: { observation }, mine: false, chosen: null, last: null, asked: null });
    assert.deepEqual(await w.done("ann", C.askForCredits, on), { asked: 1, withheld: false });
    assert.deepEqual(await w.done("ann", C.askForCredits, on), { asked: 0, withheld: false });
    // They are told that some case would carry their words, and never which.
    const [item] = await w.items("cy");
    assert.equal(item?.summary.code, "observation_in_a_case");
    assert.ok(!JSON.stringify(item).includes(TIPS) && !JSON.stringify(item).includes(draft));
    const ask = item?.subject.id ?? "";
    assert.equal(await w.refused("bo", C.creditAsked, { ask }), "ask_unknown");
    assert.equal((await w.done("cy", C.creditAsked, { ask })).open, true);
    assert.equal(
      await w.refused("ann", C.chooseCredit, { on: { ...on, for: { observation } }, ...by("team") }),
      "not_your_contribution",
    );
    const mine = await w.done("cy", C.chooseCredit, { on: { ask }, ...by("cover") });
    assert.deepEqual([mine.chosen?.level, mine.chosen?.name, mine.last], ["cover", "Heron", null]);
    assert.deepEqual(await w.items("cy"), []);
    const [now] = (await credits(w, draft, "ann")).filter((one) => typeof one.for === "object");
    assert.deepEqual([now?.chosen?.level, now?.chosen?.name], ["cover", null]);
  },

  // canon:9xr2xx — Choose how I am named for my observation in a case
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  "the next edition keeps the level the last one showed, and waits only until its member is asked again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked, draft, observation } = await witnessed(w, "bo");
    const mine = { on: { project: TIPS, draft, for: { observation } } } as const;
    await w.done("bo", C.chooseCredit, { ...mine, ...by("name") });
    await w.ready(draft);
    const { preparation } = await w.prepare(draft);
    const { case: of } = await publish(w, preparation);
    // It is out, so nobody changes how they are named in it.
    assert.equal(await w.refused("bo", C.chooseCredit, { ...mine, ...by("team") }), "draft_published");
    const next = await w.drafted(asked, TIPS, of);
    const shown = (await credits(w, next, "bo")).find((one) => typeof one.for === "object");
    assert.deepEqual([shown?.chosen?.kept, shown?.chosen?.name, shown?.last], [1, "bo", "name"]);
    // Though they left since, it stands, and nobody is told that they did.
    w.here.left.add("bo");
    assert.ok((await w.wants(next)).includes("credit_asked"));
    await w.done("ann", C.askForCredits, { project: TIPS, draft: next });
    await w.ready(next);
    assert.deepEqual(await w.wants(next), []);
    const again = await w.prepare(next);
    const { text } = await w.done("ann", C.readPrepared, { project: TIPS, preparation: again.preparation });
    assert.ok(text?.includes('"name":"bo"'));
    // The publisher's own is never kept.
    const own = (await credits(w, next, "ann")).find((one) => one.for === "publishing");
    assert.equal(own?.chosen?.kept, null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "reasons and names are removed for good, and a case that quotes one is void by it": async (state, env) => {
    const w = await world(state, env);
    const { document, draft, prepared } = await w.held();
    const kept = () => w.keeps("The city's own site shows it.");
    assert.ok(kept().length > 0);
    const place = { at: "acknowledgment", draft, document } as const;
    const removing = { project: TIPS, places: [place], ground: GONE, reason: "Nobody may hold it." };
    assert.equal(await w.refused("bo", C.expungeFromPreparation, removing), "not_an_owner");
    w.here.hold = true;
    const inConfidence = { ...removing, ground: { ground: "confidential" } as never };
    assert.equal(await w.refused("ann", C.expungeFromPreparation, inConfidence), "hold_in_place");
    assert.deepEqual(await w.done("ann", C.expungeFromPreparation, removing), { expunged: 1 });
    assert.deepEqual(kept(), []);
    assert.ok(w.voidedBy(prepared.preparation)?.includes("check_fails"));
    assert.equal(await w.refused("ann", C.expungeFromPreparation, removing), "nothing_there");
    const { expunged } = C.preparationsExpungedUnderHold(w.preparing, TIPS, null, 10);
    assert.deepEqual(
      expunged.map(({ hold, ground }) => [hold, ground]),
      [["in_place", "unlawful_to_hold"]],
    );
    // A member's own credit is theirs to remove, and none is in force until they choose again.
    const on = { project: TIPS, draft, for: "publishing" } as const;
    await w.done("ann", C.expungeMyCredit, { on, ground: GONE, reason: "I gave a name by mistake." });
    assert.deepEqual(w.keeps("I stand by it."), []);
    assert.ok((await w.wants(draft)).includes("credit"));
    const checked = await w.done("ann", C.checkCase, { project: TIPS, draft, ...ON });
    assert.equal(checked.ready, false);
  },
});

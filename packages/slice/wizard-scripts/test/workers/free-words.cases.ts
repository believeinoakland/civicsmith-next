// To whom an AI's script is told, whose its words are once a member took it up, and what goes of it once something that
// its run had read is expunged.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, DUES, TIPS, type World } from "@civicsmith/world";
import {
  acceptScriptProposal,
  expungeScriptWords,
  openScriptProposals,
  proposeScript,
  type ScriptBody,
  scriptWordsExpungedUnderHold,
  setAsideScriptProposal,
  WIZARD_SCRIPTS_PACKAGE,
} from "../../contract.ts";
import { forgets, runsOf } from "./runs.ts";
import { bodyOf, read, scriptsOf, step, used, world } from "./world.ts";

const asIs = { uptake: "as_proposed" } as const;
const sends = async (w: World, body: ScriptBody, script: string | null = null) =>
  (await w.done(aiIn(TIPS), proposeScript, { request: null, proposal: { script, body } })).proposal;
const listed = async (w: World, who: string, aside = false) =>
  (await w.done(who, openScriptProposals, { request: null, after: null, limit: 9, aside })).items;
const open = async (w: World, who: string) => (await listed(w, who)).map(({ id }) => id);
const apart = async (w: World, who: string) =>
  (await listed(w, who, true)).map(({ id, aside, taken }) => [id, aside?.reason, taken?.by]);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's script is told to whoever may see all that it had read, and to nobody else while its text stands or once it went":
    async (state, env) => {
      const w = world(state, env);
      const { script } = await used(w, bodyOf("Check a claim", step("question")));
      const proposal = await sends(w, bodyOf("Check any claim", step("question")), script);
      runsOf(w).seesAll = (caller) => caller === "ann";
      const ground = { ground: "confidential" } as const;
      const place = { request: null, after: proposal, limit: 9 };
      const refusals = async () => [
        await w.refused("bo", openScriptProposals, place),
        await w.refused("bo", acceptScriptProposal, { proposal, taken: asIs }),
        await w.refused("bo", setAsideScriptProposal, { proposal, reason: null }),
        await w.refused("bo", expungeScriptWords, { item: { proposal }, ground }),
      ];
      const none = ["arguments_malformed", "proposal_unknown", "proposal_unknown", "proposal_unknown"];
      assert.deepEqual([await open(w, "ann"), await open(w, "bo")], [[proposal], []]);
      assert.deepEqual(await refusals(), none);
      const version = { item: { script, version: 1 }, ground };
      assert.deepEqual((await w.done("bo", expungeScriptWords, version)).stillHeld, [{ script, version: 2 }]);
      // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
      w.here.hold = DUES;
      assert.equal(await w.refused("ann", expungeScriptWords, { item: { proposal }, ground }), "hold_in_place");
      w.here.hold = false;
      await w.done("ann", expungeScriptWords, { item: { proposal }, ground });
      assert.deepEqual(await refusals(), none);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:2fvj3r — Expunging
  "what a member took up as it was is theirs, and all else of an AI's scripts goes with what its run had read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const from = at(w.clock.now()) as Instant;
    const says = (name: string) => bodyOf(name, step("document"));
    const [stands, aside, asProposed, same, edited] = [
      await sends(w, says("Stands")),
      await sends(w, says("Aside")),
      await sends(w, says("Taken")),
      await sends(w, says("Same")),
      await sends(w, says("Edited")),
    ];
    for (const proposal of [aside, asProposed, same, edited])
      await w.done("ann", setAsideScriptProposal, { proposal, reason: "Not now." });
    const taking = (proposal: typeof same, body: ScriptBody) =>
      w.done("ann", acceptScriptProposal, { proposal, taken: { uptake: "edited", content: { script: null, body } } });
    await w.done("ann", acceptScriptProposal, { proposal: asProposed, taken: asIs });
    await taking(same, says("Same"));
    const became = await taking(edited, says("Reworded"));
    runsOf(w).seesAll = (caller) => caller === "ann";
    assert.deepEqual(await apart(w, "bo"), [
      [asProposed, null, "ann"],
      [same, null, "ann"],
    ]);
    assert.deepEqual(await apart(w, "ann"), [
      [aside, "Not now.", undefined],
      [asProposed, "Not now.", "ann"],
      [same, "Not now.", "ann"],
      [edited, "Not now.", "ann"],
    ]);
    w.here.hold = DUES;
    const kept = await forgets(w, from, "confidential");
    assert.equal(!kept.ok && kept.code, "hold_in_place");
    assert.deepEqual(await open(w, "ann"), [stands]);
    assert.deepEqual(
      [await forgets(w, from, "unlawful_to_hold"), await forgets(w, from, "unlawful_to_hold")],
      [true, false].map((went) => ({ ok: true, value: went })),
    );
    const theirs = [
      [asProposed, null, "ann"],
      [same, null, "ann"],
    ];
    assert.deepEqual([await open(w, "ann"), await apart(w, "ann"), await apart(w, "bo")], [[], theirs, theirs]);
    assert.deepEqual(
      ["Stands", "Aside", "Edited", "Not now."].map((said) => w.keeps(WIZARD_SCRIPTS_PACKAGE, said)),
      [[], [], [], []],
    );
    assert.equal((await read(w, became.script, became.version)).body?.name, "Reworded");
    const { expunged } = scriptWordsExpungedUnderHold(scriptsOf(w), null, 9);
    assert.deepEqual(
      expunged.map(({ ground, by, hold }) => [ground, by, hold]),
      [["unlawful_to_hold", "ann", "in_place"]],
    );
  },
});

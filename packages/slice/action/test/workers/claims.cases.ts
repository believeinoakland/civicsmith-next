// What carries a claim that a norm was broken, through each act that can make or break it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { preparedOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { type ActionAsked, createAction, type OverrideAsked } from "../../contract.ts";
import { change, changeFor, shown, started, states, words, world } from "./world.ts";

const facts = (one: object) => (one as { readonly facts?: readonly { readonly code?: string }[] }).facts;
const FALLS: OverrideAsked = {
  ground: { ground: "legal_deadline", cites: words("P.E.B.L. § 9"), day: "2027-06-30" },
  reason: words("The appeal closes before a case can be published."),
};

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
  // canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
  "a claim starts on a live determination alone, and asking needs none": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const start = (given: Partial<ActionAsked>) => w.ask("ann", createAction, states(one.office, given));
    const on = { determination: one.determination };
    const refused = await start({ claimsBreach: true, rests: [{ on, as: "advances" }] });
    assert.equal(refused.ok, false);
    assert.equal((refused as { readonly code: string }).code, "breach_ungrounded");
    assert.deepEqual(
      facts(refused)?.map((fact) => fact.code),
      ["legal_deadline", "irreversible_act"],
    );
    await started(w, one.office);
    await started(w, one.office, { claimsBreach: true, rests: [{ on, as: "rests_on" }] });

    preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void", why: [], findings: [] }) };
    await w.refused("ann", createAction, states(one.office, { claimsBreach: true, rests: [{ on, as: "rests_on" }] }));
  },
  // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
  // canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
  "a claim is made and kept by an act only while something carries it": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const code = (done: object) => (done as { readonly code?: string }).code ?? "done";
    const { action } = await started(w, one.office);
    const claim = (claims: boolean, ground: OverrideAsked["ground"] | null = null) =>
      changeFor(w, action, { set: "claims_breach", claims, ground });

    assert.equal(code(await claim(true)), "breach_ungrounded");
    assert.equal(code(await change(w, action, { set: "rests", rests })), "done");
    assert.equal(code(await claim(true)), "done");
    assert.equal(code(await change(w, action, { set: "rests", rests: [] })), "breach_ungrounded");
    assert.equal(
      code(await change(w, action, { set: "to", to: { is: "audience", described: words("Everyone on the pier") } })),
      "breach_needs_office",
    );
    assert.equal(code(await claim(true)), "nothing_changed");
    assert.equal(code(await claim(true, FALLS.ground)), "done");
    // A ground that was given is disclosed on, whatever carries the claim, until the claim goes.
    assert.equal(code(await change(w, action, { set: "rests", rests: [] })), "done");
    assert.deepEqual(
      (await shown(w, action)).discloses.map((it) => it.discloses),
      ["override"],
    );
    assert.equal(code(await claim(false)), "done");
    assert.equal((await shown(w, action)).override, null);
  },
  // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
  "a deadline that has passed grounds nothing": async (state, env) => {
    const w = world(state, env);
    const { office } = await oneOfEach(w);
    const ground = { ground: "legal_deadline", cites: words("P.E.B.L. § 9"), day: "2020-06-30" } as const;
    const given = { claimsBreach: true, override: { ...FALLS, ground } };
    assert.equal(await w.refused("ann", createAction, states(office, given)), "day_malformed");
    value(await w.ask("ann", createAction, states(office, { claimsBreach: true, override: FALLS })));
  },
});

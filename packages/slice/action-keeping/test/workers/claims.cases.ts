// What an action rests on, and what that says of it: whether its claim is carried, what is disclosed, and what moved.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, value } from "@civicsmith/world";
import { aboveOf, preparedOf } from "@civicsmith/world-actions";
import { oneOfEach, succeeded } from "@civicsmith/world-actions/cases";
import { type ActionSays, actionsHeld, claimStands, type OverrideGround } from "../../contract.ts";
import { heldOf, opened, said, shown, words, world, wrote } from "./world.ts";

const DEADLINE: NonNullable<ActionSays["override"]> = {
  ground: { ground: "legal_deadline", cites: words("P.E.B.L. § 9"), day: "2026-06-30" },
  reason: words("The appeal closes before a case can be published."),
};
const EVERY = {
  project: null,
  kind: null,
  state: null,
  move: null,
  to: null,
  restsOn: null,
  basisMoved: false,
} as const;

export const Cases = casesObject({
  // canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  "a claim is carried by a live determination, and by none that fell": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const action = await opened(w, one.office, { rests, claimsBreach: true });
    const held = heldOf(w);
    assert.equal(claimStands(held, action), "determination");
    const first = await shown(w, action);
    assert.deepEqual(first.discloses, [{ discloses: "checked_not_published", checkedAt: one.checkedAt }]);
    assert.deepEqual(
      [first.basisMoved, first.withheld, first.rests[0]?.on],
      [
        false,
        false,
        { determination: one.determination, breach: { is: "live", norms: [{ norm: one.norm, portion: null }] } },
      ],
    );
    const plain = await opened(w, one.office, { rests });
    assert.equal(claimStands(held, plain), null);

    preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void", why: [], findings: [] }) };
    assert.equal(claimStands(held, action), "ungrounded");
    const ctx = await w.as("ann");
    const listed = value(actionsHeld(held, ctx, { ...EVERY, basisMoved: true }, null, 10));
    assert.deepEqual(
      listed.items.map((it) => it.action),
      [plain, action],
    );
    assert.deepEqual(value(actionsHeld(held, ctx, { ...EVERY, restsOn: one.determination }, null, 10)).items.length, 2);
  },
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a norm that is broken and may not be told of is left out, and said to be withheld": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { project: MINE });
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const action = await opened(w, one.office, { project: MINE, rests, claimsBreach: true });
    const { opened: open, tells } = aboveOf(w);
    open.set(MINE, "team");
    const read = async () => {
      const { rests: shows, withheld } = await shown(w, action, "dee");
      return [shows.map(({ on }) => ("determination" in on ? on.breach : null)), withheld];
    };
    assert.deepEqual(await read(), [[{ is: "live", norms: [{ norm: one.norm, portion: null }] }], false]);
    tells.add(one.norm);
    assert.deepEqual(await read(), [[{ is: "live", norms: [] }], true]);
    // Nor is it listed by what it rests on, once that is withheld.
    const by = { ...EVERY, restsOn: one.determination };
    const listed = async () => value(actionsHeld(heldOf(w), await w.as("dee"), by, null, 5)).items.length;
    assert.equal(await listed(), 1);
    tells.add(one.determination);
    assert.equal(await listed(), 0);
  },
  // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
  // canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
  "an override carries a claim, is disclosed, and stays when a determination carries it": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const action = await opened(w, one.office, { claimsBreach: true, override: DEADLINE });
    assert.equal(claimStands(heldOf(w), action), "override");
    const { override, discloses } = await shown(w, action);
    assert.equal(
      (override?.ground as Extract<OverrideGround, { ground: "legal_deadline" }>).cites.words,
      "P.E.B.L. § 9",
    );
    assert.deepEqual([override?.carriedSince, discloses.map((it) => it.discloses)], [false, ["override"]]);

    // Another who states the claim again gave no ground, and it stays its giver's.
    const { seen } = await shown(w, action);
    const again = { write: "says", set: "claims_breach", says: { claimsBreach: true }, seen, why: null } as const;
    value(await wrote(w, action, again, "bo"));
    assert.deepEqual((await shown(w, action)).override, override);

    value(await said(w, action, "rests", { rests: [{ on: { determination: one.determination }, as: "rests_on" }] }));
    assert.equal(claimStands(heldOf(w), action), "determination");
    const since = await shown(w, action);
    assert.equal(since.override?.carriedSince, true);
    assert.deepEqual(
      since.discloses.map((it) => it.discloses),
      ["override", "checked_not_published"],
    );
  },
  // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
  "no action that claims a breach is held without a ground": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const advances = [{ on: { determination: one.determination }, as: "advances" }] as const;
    await assert.rejects(opened(w, one.office, { claimsBreach: true, rests: advances }));
    await assert.rejects(
      opened(w, one.office, {
        claimsBreach: true,
        override: DEADLINE,
        to: { is: "audience", described: words("Everyone who uses the pier") },
      }),
    );
    assert.deepEqual(value(actionsHeld(heldOf(w), await w.as("ann"), EVERY, null, 10)).items, []);
  },
  // canon:kcwkwe — Recognition is an action, resting on a compliant determination or a success record
  "what a kind that thanks is for": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { outcome: "compliant" });
    const success = await succeeded(w, one);
    const thanks = async (rests: ActionSays["rests"]) =>
      (await shown(w, await opened(w, one.office, { kind: "recognition_letter" as never, rests }))).thanksFor;
    assert.equal(await thanks([]), "promise_only");
    assert.equal(await thanks([{ on: { success }, as: "rests_on" }]), "success");
    assert.equal(await thanks([{ on: { determination: one.determination }, as: "rests_on" }]), "compliant");
    assert.equal((await shown(w, await opened(w, one.office))).thanksFor, null);
  },
});

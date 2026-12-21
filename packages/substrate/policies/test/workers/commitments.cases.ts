// Where a commitment's text came from: refused when its only text is a member's account of what they heard or the
// team's own sending, held when any passage is the body's own; a check's faulty answer refuses rather than admits; and a
// proposed commitment resting on a member's account cannot be taken up.
import assert from "node:assert/strict";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { acceptNormsProposal, declareNorm, proposeToNorms, readProposal } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { judgeNorm } from "../../src/detail.ts";
import { PoliciesState } from "../../src/state.ts";
import {
  act,
  captured,
  policyDeclaration,
  refusedWith,
  requestId,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

/** Judges a commitment's declaration as the core would, its text the passages given. */
const judge = (w: World, text: readonly CitedPassage[]) =>
  judgeNorm(PoliciesState.of(w.policies), w.ctx.ann, {
    kind: "commitment",
    citation: "Harbour Master's letter of 3 May",
    held: "text",
    text,
    issuer: { name: "Harbour Master" },
    detail: null,
  });

/** Declares a commitment as Ann over the documents' whole passages. */
const declared = (w: World, documents: readonly string[]) =>
  act(
    w,
    declareNorm,
    policyDeclaration(
      documents.map((one) => whole(one)),
      { kind: "commitment", citation: "Harbour Master's letter of 3 May" },
    ),
  );

export const Cases = casesObject({
  // canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
  "a commitment whose only text is members' accounts is refused heard_only; the body's letter lands": async (s) => {
    const w = await world(s);
    const heard = captured(w);
    const heardToo = captured(w);
    const letter = captured(w);
    w.origins.set(heard, "member_account");
    w.origins.set(heardToo, "member_account");
    refusedWith(await declared(w, [heard, heardToo]), "detail_refused");
    refusedWith(judge(w, [whole(heard), whole(heardToo)]), "heard_only");
    const held = value(await declared(w, [letter])).written;
    assert.equal(held.kind, "commitment");
    assert.equal(value(await declared(w, [heard, letter])).written.kind, "commitment");
  },

  // canon:xjcen7 — The team's own confirming letter is not the body's confirmation
  "a commitment resting on the team's own sending, alone or with members' accounts, is refused own_sending_only":
    async (s) => {
      const w = await world(s);
      const sent = captured(w);
      const heard = captured(w);
      const letter = captured(w);
      w.origins.set(sent, "team_sending");
      w.origins.set(heard, "member_account");
      refusedWith(await declared(w, [sent]), "detail_refused");
      refusedWith(judge(w, [whole(sent)]), "own_sending_only");
      refusedWith(judge(w, [whole(sent), whole(heard)]), "own_sending_only");
      assert.equal((await declared(w, [sent, heard, letter])).ok, true);
    },

  // canon:fdzy70 — An official's spoken commitment becomes a norm only once the body confirms it in writing or states it publicly
  "a policy is not judged by where its text came from": async (s) => {
    const w = await world(s);
    const heard = captured(w);
    w.origins.set(heard, "member_account");
    const policy = await act(w, declareNorm, policyDeclaration(whole(heard)));
    assert.equal(policy.ok, true);
  },

  "an answer a check should not give is read as its own name, so it refuses": async (s) => {
    const w = await world(s, { checks: ["member_account"] });
    const doc = captured(w);
    const state = PoliciesState.of(w.policies);
    state.checks.set("team_sending", () => "unheard_of" as never);
    refusedWith(judge(w, [whole(doc)]), "own_sending_only");
    state.checks.set("team_sending", () => null);
    assert.equal(judge(w, [whole(doc)]).ok, true, "a document neither check knows is the body's");
  },

  // canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
  "a proposed commitment resting on a member's account cannot be taken up": async (s) => {
    const w = await world(s);
    const heard = captured(w);
    w.origins.set(heard, "member_account");
    const proposal = {
      norm: {
        citation: "Harbour Master's remarks of 3 May",
        kind: "commitment",
        issuer: { name: "Harbour Master" },
        text: [whole(heard)],
        why: "A member heard it said.",
        project: null,
      },
    };
    const held = value(await act(w, proposeToNorms, { request: requestId(1), proposal }, w.ctx.assistant));
    const taken = await act(w, acceptNormsProposal, {
      request: requestId(1),
      taken: { uptake: "as_proposed" },
      declaration: null,
      reason: "We hold them to it.",
    });
    refusedWith(taken, "detail_refused");
    assert.equal(value(await act(w, readProposal, { proposal: held.proposal })).adoptedAs, null);
  },
});

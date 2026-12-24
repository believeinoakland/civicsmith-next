// Where a commitment's text came from: refused when its only text is a member's account of what they heard or the
// team's own sending, held when any passage is the body's own; a check's faulty answer refuses rather than admits; and a
// proposed commitment resting on a member's account cannot be taken up.
import assert from "node:assert/strict";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { acceptNormsProposal, proposeToNorms, readProposal } from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { judgeDetail } from "../../contract.ts";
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
  judgeDetail(w.policies, w.ctx.ann, {
    kind: "commitment",
    citation: "Harbour Master's letter of 3 May",
    held: "text",
    text,
    citedBy: null,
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

  "a policy is not judged by where its text came from": async (s) => {
    const w = await world(s);
    const heard = captured(w);
    w.origins.set(heard, "member_account");
    const policy = await act(w, declareNorm, policyDeclaration(whole(heard)));
    assert.equal(policy.ok, true);
  },

  "an answer a check should not give is read as its own name, so it refuses": async (s) => {
    const faulty = await world(s, { checkAs: { team_sending: () => "unheard_of" as never } });
    refusedWith(judge(faulty, [whole(captured(faulty))]), "own_sending_only");
  },

  "a document neither check knows is the body's": async (s) => {
    const w = await world(s, { checkAs: { team_sending: () => null, member_account: () => null } });
    assert.equal(judge(w, [whole(captured(w))]).ok, true);
  },

  // canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
  // canon:xjcen7 — The team's own confirming letter is not the body's confirmation
  "a commitment held cited is judged by the passage that cites it: refused on a member's account or the team's sending, held on the body's own":
    async (s) => {
      const w = await world(s);
      const [heard, sent, letter] = [captured(w), captured(w), captured(w)];
      w.origins.set(heard, "member_account");
      w.origins.set(sent, "team_sending");
      const citedBy = (document: string) => ({ state: "cited", citedBy: whole(document) });
      const judgeCited = (document: string) =>
        judgeDetail(w.policies, w.ctx.ann, {
          kind: "commitment",
          citation: "Harbour Master's remarks of 3 May",
          held: "cited",
          text: [],
          citedBy: whole(document),
          issuer: { name: "Harbour Master" },
          detail: null,
        });
      const declare = (document: string, kind = "commitment") =>
        act(w, declareNorm, policyDeclaration([], { kind, held: citedBy(document) }));
      refusedWith(await declare(heard), "detail_refused");
      refusedWith(judgeCited(heard), "heard_only");
      refusedWith(await declare(sent), "detail_refused");
      refusedWith(judgeCited(sent), "own_sending_only");
      assert.equal(value(await declare(letter)).written.kind, "commitment", "cited by the body's own letter");
      assert.equal(judgeCited(letter).ok, true);
      assert.equal((await declare(heard, "policy")).ok, true, "a policy held cited is not judged so");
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
      proposal: held.proposal,
      taken: { uptake: "as_proposed" },
      declaration: null,
      reason: "We hold them to it.",
    });
    refusedWith(taken, "detail_refused");
    assert.equal(value(await act(w, readProposal, { proposal: held.proposal })).adoptedAs, null);
  },
});

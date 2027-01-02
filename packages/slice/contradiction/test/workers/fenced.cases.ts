// That a machine recommended a respect at all: told to whoever may see all that its run had read, and to anybody else once a
// member took one from it. The conflict itself rests on its two sides, and stays with whoever sees both.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, DIFFERS, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:gmn2hs — A candidate is shown only to a member who may see both sides
  // canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
  "a machine's recommendation is as one never made to whoever something is kept from that its run had read, until a respect is taken from it":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.judged(one.side, other.side, "record", { reason: "Zanzibar paid both." });
      const hers = await w.recommend(candidate, "precision", "One is rounded.");
      const scope = await w.recommend(candidate, "scope", "Zanzibar counts one pier.", "run");
      const meaning = await w.recommend(candidate, "meaning", "Zanzibar means the pier.", "run");
      const setAside = async (recommendation: typeof scope, words: string, who: CallerName) =>
        value(await w.act(candidate, { did: "recommendation_set_aside", recommendation, words }, who));
      await setAside(meaning, "It says nothing.", "bo");
      w.here.blind.add("bo");

      const told = async (who: CallerName) => {
        const { state: stands, recommended, setAside: aside } = await w.shown(candidate, who);
        const whyOf = ({ respects }: C.RecommendationShown) => respects.map(({ reason }) => reason).join();
        return [
          stands,
          recommended.map(({ proposal }) => proposal),
          aside.map((each) => [each.proposal, whyOf(each), each.aside.reason]),
        ];
      };
      const open = async (who: CallerName, after: string | null = null) =>
        C.recommendationsOpen(w.acting, await w.as(who), { request: null, after, limit: 50 }, w.work).map(
          ({ id }) => id,
        );
      const did = async (who: CallerName) => (await w.history(candidate, who)).map((each) => each.did);
      const mine = [[meaning, "", "It says nothing."]];
      assert.deepEqual(await told("ann"), [
        "open",
        [hers, scope],
        [[meaning, "Zanzibar means the pier.", "It says nothing."]],
      ]);
      // He goes on reading what he set aside himself, without the machine's words.
      assert.deepEqual(await told("bo"), ["open", [hers], mine]);
      assert.deepEqual([await open("ann"), await open("bo")], [[hers, scope], [hers]]);
      // As a place to read on from it is an id that names nothing.
      assert.deepEqual([await open("ann", scope), await open("bo", scope)], [[], [hers]]);

      await setAside(scope, "Zanzibar did not.", "ann");
      const his = ["recommendation_set_aside", "raised"];
      assert.deepEqual([await did("ann"), await did("bo")], [["recommendation_set_aside", ...his], his]);
      // What a member set aside isn't recommended again by a run that isn't told of it.
      w.here.blind.add("ai-1");
      assert.equal(await w.recommend(candidate, "scope", "It counts one pier.", "run"), scope);
      // It stands in the way of nothing that he says himself.
      const own = await w.recommend(candidate, "scope", "It is of one pier.", "bo");
      assert.notEqual(own, scope);
      assert.deepEqual(await told("bo"), ["open", [hers, own], mine]);

      const respects = [{ respect: "scope", accepted: scope, shownBy: [] }] as const;
      value(await w.act(candidate, { ...DIFFERS, respects }));
      const [, , aside] = await told("bo");
      assert.deepEqual(aside, [[scope, "", null], ...mine]);
    },
});

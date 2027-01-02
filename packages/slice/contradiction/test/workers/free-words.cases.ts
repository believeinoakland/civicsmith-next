// The machine's own words on a conflict, why it judged two sides so and why it recommended a respect: told to whoever may
// see all that its run had read, and gone for good once something of that is. Bo, once blind, may not see all of it; to
// whoever is bereft something of it is there no more.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  actor,
  at,
  type CallerName,
  CONFIDENTIAL,
  DIFFERS,
  START,
  UNLAWFUL,
  value,
  type World,
  world,
} from "./support.ts";

/** What a caller is told of why: of the raising, of each respect recommended, and of each set aside with why it was. */
async function told(w: World, candidate: string, who: CallerName) {
  const { raised, recommended, setAside } = await w.shown(candidate, who);
  const whyOf = ({ respects }: C.RecommendationShown) => respects.map(({ reason }) => reason).join();
  return {
    raised: raised.reason,
    recommended: recommended.map(whyOf),
    aside: setAside.map((one) => [whyOf(one), one.aside.reason]),
  };
}
const did = async (w: World, candidate: string, who: CallerName) =>
  (await w.history(candidate, who)).map((each) => [each.did, each.words]);
const setAside = async (w: World, candidate: string, who: CallerName, recommendation: string, words: string) =>
  value(
    await w.act(candidate, { did: "recommendation_set_aside", recommendation: recommendation as never, words }, who),
  );

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "why the machine raised a conflict and recommended a respect is told only to whoever may see all that its run had read":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.judged(one.side, other.side, "record", { reason: "Zanzibar paid both." });
      const scope = String(await w.recommend(candidate, "scope", "Zanzibar counts one pier.", "run"));
      const silent = String(await w.recommend(candidate, "meaning", "", "run"));
      await w.recommend(candidate, "precision", "One is rounded.");
      const all = {
        raised: "Zanzibar paid both.",
        recommended: ["Zanzibar counts one pier.", "", "One is rounded."],
        aside: [],
      };
      assert.deepEqual(await told(w, candidate, "bo"), all);
      const none = await w.raise(one.side, other.side, { reason: "" });
      assert.equal(none.ok ? "accepted" : none.code, "text_malformed", "a member gives a reason");

      w.here.bereft.add("bo");
      assert.deepEqual(await told(w, candidate, "ann"), all);
      const his = { raised: "", recommended: ["", "", "One is rounded."], aside: [] };
      assert.deepEqual(await told(w, candidate, "bo"), his);
      assert.deepEqual(await did(w, candidate, "bo"), [["raised", null]]);
      const open = C.recommendationsOpen(w.acting, await w.as("bo"), { request: null, after: null, limit: 50 }, w.work);
      assert.deepEqual(
        open.map(({ proposal }) => proposal.respects.map(({ reason }) => reason)),
        [[""], [""], ["One is rounded."]],
      );
      // Words that he isn't told are, to him, none that could go.
      const expunging = (words: C.ExpungedWords) => ({
        candidate,
        words: [words],
        ground: UNLAWFUL,
        reason: "It errs.",
      });
      for (const words of [{ raised: true }, { recommendation: scope }] as const)
        assert.equal(await w.refused("bo", C.expungeFromCandidate, expunging(words)), "nothing_there");

      // Why one was set aside may quote the machine: he isn't told Ann's reason, and she goes on reading it; his own he reads.
      await setAside(w, candidate, "ann", scope, "Zanzibar did not.");
      await setAside(w, candidate, "bo", silent, "It says nothing.");
      const asides = [
        ["Zanzibar counts one pier.", "Zanzibar did not."],
        ["", "It says nothing."],
      ];
      assert.deepEqual((await told(w, candidate, "cy")).aside, asides);
      assert.deepEqual((await told(w, candidate, "bo")).aside, [
        ["", null],
        ["", "It says nothing."],
      ]);
      assert.deepEqual(await did(w, candidate, "bo"), [
        ["recommendation_set_aside", "It says nothing."],
        ["recommendation_set_aside", null],
        ["raised", null],
      ]);
      const hers = (await w.history(candidate, "bo")).find((each) => each.by === "ann")?.act;
      assert.equal(await w.refused("bo", C.expungeFromCandidate, expunging({ act: String(hers) })), "nothing_there");
      // He takes a respect, and none of the machine's words.
      const respects = [{ respect: "scope", accepted: scope as never, shownBy: [] }] as const;
      value(await w.act(candidate, { ...DIFFERS, respects }, "bo"));
      assert.deepEqual((await told(w, candidate, "cy")).aside, asides);
      assert.deepEqual((await told(w, candidate, "bo")).aside[0], ["", null]);

      // That somebody expunged words which he wasn't told is told to those who were.
      await w.done("ann", C.expungeFromCandidate, expunging({ raised: true }));
      assert.deepEqual([(await told(w, candidate, "cy")).raised, (await told(w, candidate, "bo")).raised], [null, ""]);
      const newest = async (who: CallerName) => (await did(w, candidate, who))[0]?.[0];
      assert.deepEqual([await newest("cy"), await newest("bo")], ["expunged", "said_to_differ"]);
      await w.done("ann", C.expungeFromCandidate, expunging({ recommendation: scope }));
      const two = ["expunged", "It errs."];
      assert.deepEqual((await did(w, candidate, "cy")).slice(0, 2), [two, two]);
      assert.equal(await newest("bo"), "said_to_differ");
      // Whoever did it goes on reading that, and why.
      w.here.bereft.add("ann");
      assert.deepEqual((await did(w, candidate, "ann")).slice(0, 2), [two, two]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "whoever expunges words that stand in the machine's reason too isn't told that they stood there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const words = "Zanzibar paid both.";
    const candidate = await w.judged(one.side, other.side, "record", { reason: words });
    w.here.blind.add("bo");
    const kept = value(await w.act(candidate, { did: "one_said_wrong", wrong: "a", words }, "bo"));
    const expunging = { candidate, words: [{ act: kept.act }], ground: UNLAWFUL, reason: "It errs." };
    await w.done("bo", C.expungeFromCandidate, expunging);
    assert.deepEqual(w.keeps("Zanzibar"), []);
    const gone = [
      ["one_said_wrong", null],
      ["raised", null],
    ];
    assert.deepEqual(await did(w, candidate, "bo"), [["expunged", "It errs."], ...gone]);
    const all = await did(w, candidate, "ann");
    assert.deepEqual([all.length, all.slice(2)], [4, gone]);
  },

  // canon:m3nb22 — A count is a disclosure
  "a conflict on which nothing but the machine's reason went is told as one no member acted on to whoever wasn't told it":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.judged(one.side, other.side, "record", { reason: "Zanzibar paid both." });
      w.here.blind.add("bo");
      const words = [{ raised: true }] as const;
      await w.done("ann", C.expungeFromCandidate, { candidate, words, ground: UNLAWFUL, reason: "It errs." });
      const touched = async (who: CallerName) => C.candidateToActOn(w.acting, await w.as(who), { candidate })?.touched;
      assert.deepEqual([await touched("ann"), await touched("bo")], [true, false]);
    },

  // canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why the machine judged two to be no conflict is told beside the pair by the same": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    await w.judged(one.side, other.side, "unrelated", { reason: "Zanzibar is another pier." });
    w.here.blind.add("bo");
    const why = async (who: CallerName) => {
      const pairs = [{ a: one.side, b: other.side, through: null }];
      const [pair] = value(C.pairsStanding(w.acting, await w.as(who), null))(pairs);
      return pair?.noConflict?.reason;
    };
    assert.deepEqual([await why("ann"), await why("bo")], ["Zanzibar is another pier.", ""]);
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what was judged stays":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.judged(one.side, other.side, "record", { reason: "It read little by then." });
      w.clock.advance(1000);
      const from = at(w.clock.now());
      const aside = String(await w.recommend(candidate, "scope", "Zanzibar counts one pier.", "run"));
      await w.recommend(candidate, "meaning", "Zanzibar means the pier.", "run");
      await w.recommend(candidate, "precision", "One is rounded.");
      await setAside(w, candidate, "ann", aside, "Zanzibar did not.");
      const forgets = w.forgets ?? assert.fail("nothing was given that removes them");

      const before = await told(w, candidate, "ann");
      w.here.hold = true;
      const kept = await forgets({ by: "ai-1", from }, { ground: CONFIDENTIAL, by: actor("cy") });
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual(await told(w, candidate, "ann"), before);
      const gone = await forgets({ by: "ai-1", from }, { ground: UNLAWFUL, by: actor("cy") });
      assert.deepEqual(gone, { ok: true, value: true });
      assert.deepEqual(w.keeps("Zanzibar"), []);
      assert.deepEqual(await told(w, candidate, "ann"), {
        raised: "It read little by then.",
        recommended: ["", "One is rounded."],
        aside: [["", null]],
      });
      assert.deepEqual((await w.shown(candidate)).setAside[0]?.aside.by, "ann");
      const { expunged, next } = C.contradictionsExpungedUnderHold(w.contradictions, null, 10);
      assert.deepEqual(
        expunged.map((row) => [row.candidate, row.over, row.ground, row.by, row.hold]),
        [[candidate, null, "unlawful_to_hold", "cy", "in_place"]],
      );
      // Asked again, as after a stop, it finds nothing; and of an earlier instant what came before.
      const again = await forgets({ by: "ai-1", from }, { ground: UNLAWFUL, by: actor("cy") });
      assert.deepEqual(again, { ok: true, value: false });
      assert.equal(C.contradictionsExpungedUnderHold(w.contradictions, next, 10).expunged.length, 0);
      const earlier = await forgets({ by: "ai-1", from: at(START) }, { ground: UNLAWFUL, by: actor("cy") });
      assert.deepEqual([earlier, (await told(w, candidate, "ann")).raised], [{ ok: true, value: true }, ""]);
      assert.equal((await w.shown(candidate)).state, "open");
    },
});

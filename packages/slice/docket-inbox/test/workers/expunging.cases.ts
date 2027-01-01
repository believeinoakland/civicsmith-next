// Removing for good what is said here in words: by a member, with a document, and with a filing.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { expungeDocument, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { read, sql, tombstones } from "@civicsmith/kernel-store";
import { expungeFromDocket } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type CallerName, TIPS, value } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import {
  claimsSetAside,
  type DocketInboxPlace,
  docketInboxExpungedUnderHold,
  expungeFromDocketInbox,
  openSuggestedResponses,
  setClaimAside,
  setResponseAside,
  takeUpResponse,
} from "../../contract.ts";
import { DECIDED_WORDS, SUGGESTION } from "../../src/tables.ts";
import { AS_PROPOSED, openTo, reaction, statedOf, suggested } from "./suggestions.ts";
import { type World, world } from "./world.ts";

const CONFIDENTIAL = { ground: "confidential" } as const;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const REASON = "It should not be held.";
const at = {
  claim: (item: string): DocketInboxPlace => ({ at: "claim", item }),
  suggestion: (suggestion: string): DocketInboxPlace => ({ at: "suggestion", suggestion }),
};

/** A case with a claim set aside, an open suggestion of one document and another taken up as a filing. */
async function heldIn(w: World) {
  const { case: of } = await published(w);
  const claim = await w.sent(of, "Buy our pumps.");
  await w.done("bo", setClaimAside, { item: claim, because: "no_response", reason: "It is a sales letter." });
  const document = await w.read("The Rowing Club says that nobody voted.");
  const other = await w.read("The Rowing Club says so again.");
  const open = await suggested(w, "run", reaction(of, document));
  w.clock.advance(1000);
  const taken = await suggested(w, "run", reaction(of, document, { why: "It speaks of the lease." }));
  const up = { proposal: taken, taken: AS_PROPOSED, states: statedOf(w, of), came: null };
  const { filing } = await w.done("dee", takeUpResponse, up);
  w.clock.advance(1000);
  const elsewhere = await suggested(w, "run", reaction(of, other));
  const asked = (over: object, who: CallerName = "dee") =>
    w.refused(who, expungeFromDocketInbox, { places: [], ground: CONFIDENTIAL, reason: REASON, ...over });
  const why = async () => {
    const { items } = await w.done("dee", claimsSetAside, { case: of, after: null, limit: 1 });
    return items[0]?.reason;
  };
  return { of, claim, document, other, open, taken, filing, elsewhere, asked, why };
}
const underHold = (w: World) =>
  docketInboxExpungedUnderHold(w.docketInbox, null, 50).expunged.map(({ position: _, at: __, ...one }) => one);
/** What tombstones say went, by the suggestion or the item. */
const gone = (w: World) =>
  tombstones(w.own, 0, 1000)
    .tombstones.filter(({ owner }) => owner === "@civicsmith/slice-docket-inbox")
    .map(({ key }) => key.suggestion ?? key.item);

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a member removes the words of a claim and of suggestions for good, and what was done stands": async (state, env) => {
    const w = await world(state, env);
    const { claim, open, taken, elsewhere, asked, why } = await heldIn(w);
    const places = [at.claim(claim), at.suggestion(open), at.suggestion(taken), at.claim(claim)];
    w.here.idle.add("cy");
    assert.equal(await asked({ places }, "cy"), "capability_missing");
    assert.equal(await asked({ places }, "unsigned"), "not_a_session");
    assert.equal(await asked({ places: [] }), "arguments_malformed");
    assert.equal(await asked({ places, reason: "https://paid.example.org/search?q=dana" }), "text_malformed");
    const order = { places, ground: { ground: "court_order", order: " " } as const, reason: REASON };
    assert.deepEqual(await w.ask("dee", expungeFromDocketInbox, order), {
      ok: false,
      code: "ground_incomplete",
      facts: [{ name: "field", code: "order" }],
    });
    const demand = { ground: "lawful_demand", demandKind: "retention", demand: "No. 4" };
    assert.equal(await asked({ places, ground: demand }), "demand_kind_unlisted");
    const none = at.suggestion(`proposal-${"0".repeat(32)}`);
    assert.equal(await asked({ places: [...places, none] }), "nothing_there");
    assert.equal(await why(), "It is a sales letter.", "nothing went of what was refused");

    assert.equal(await asked({ places }), "accepted");
    assert.equal(await why(), null);
    assert.deepEqual(await openTo(w, "dee"), [elsewhere]);
    assert.deepEqual(await openTo(w, "dee", 50, open), [elsewhere], "read on from one expunged since");
    assert.deepEqual(await openTo(w, "dee", 50, elsewhere), []);
    const unknown = { request: null, after: none.at === "suggestion" ? none.suggestion : null, limit: 50 };
    assert.equal(await w.refused("dee", openSuggestedResponses, unknown), "arguments_malformed");
    assert.deepEqual(gone(w).sort(), [claim, open, taken].sort());
    for (const place of places) assert.equal(await asked({ places: [place] }), "nothing_there");
    assert.deepEqual(underHold(w), []);
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold on one document stops the confidential ground for all that is named, and any other goes on and is told of":
    async (state, env) => {
      const w = await world(state, env);
      const { of, claim, document, other, open, elsewhere, asked, why } = await heldIn(w);
      const places = [at.claim(claim), at.suggestion(open)];
      w.here.hold = document;
      const all = { places, ground: CONFIDENTIAL, reason: REASON };
      const kept = { ok: false, code: "hold_in_place", items: [open] };
      assert.deepEqual(await w.ask("dee", expungeFromDocketInbox, all), kept, "only what is held is named");
      assert.equal(await why(), "It is a sales letter.");
      const own = await suggested(w, "bo", reaction(of, other));
      assert.equal(await asked({ places: [at.suggestion(own)] }), "accepted", "the hold isn't on this one");
      // An AI's own words may rest on what is held. With locks registered, as they aren't here, they would go into a
      // locked copy.
      assert.equal(await asked({ places: [at.suggestion(elsewhere)] }), "hold_in_place");
      assert.equal(await asked({ places, ground: UNLAWFUL }), "accepted");
      assert.equal(await why(), null);
      const told = { project: TIPS, over: null, ground: "unlawful_to_hold", by: "dee", hold: "in_place" };
      assert.deepEqual(underHold(w), [{ what: { suggestion: open }, ...told }]);
      const { next } = docketInboxExpungedUnderHold(w.docketInbox, null, 1);
      assert.deepEqual(docketInboxExpungedUnderHold(w.docketInbox, next, 1), { expunged: [], next });
    },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an expunging of several things that has begun is ended, though its member lost the right and a hold came between":
    async (state, env) => {
      const w = await world(state, env);
      const { claim, open, elsewhere, asked } = await heldIn(w);
      // Both come true as soon as the first of what is named has gone.
      let isHeld = true;
      Object.defineProperty(w.here, "hold", {
        get: () => {
          if (gone(w).length === 0) return false;
          w.here.idle.add("dee");
          return isHeld;
        },
      });
      assert.equal(
        await asked({ places: [at.suggestion(open), at.suggestion(elsewhere), at.claim(claim)] }),
        "accepted",
      );
      assert.deepEqual(gone(w), [open]);
      await w.pass(2 * DAY);
      assert.deepEqual(gone(w), [open], "the hold still stands");
      isHeld = false;
      await w.pass(2 * DAY);
      assert.deepEqual(gone(w).sort(), [open, elsewhere, claim].sort());
      for (const { by, ground } of tombstones(w.own, 0, 1000).tombstones)
        assert.deepEqual([by, ground], ["dee", CONFIDENTIAL]);
    },
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what was suggested of a document goes with it, taken up or not, and waits for a hold alone, stopping nothing else":
    async (state, env) => {
      const w = await world(state, env);
      const { document, other, open, taken, elsewhere, asked } = await heldIn(w);
      await w.limit(document, [TIPS]);
      await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: REASON });
      await w.done("ann", expungeDocument, { document: other, ground: UNLAWFUL, reason: REASON });
      // No locks are registered in this world: with them it goes the way that the document went, and waits for no hold.
      w.here.hold = document;
      await w.settle();
      assert.deepEqual(gone(w), [elsewhere]);
      await w.pass(2 * DAY);
      assert.deepEqual(gone(w), [elsewhere], "it is tried again, and the hold still stands");
      const unlawful = { places: [at.suggestion(open)], ground: UNLAWFUL };
      assert.equal(await asked(unlawful), "nothing_there", "dee never saw the document as it last was");
      assert.equal(await asked(unlawful, "bo"), "accepted", "whoever saw it may still find the words unlawful to hold");
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual(gone(w).sort(), [elsewhere, open, taken].sort());
      assert.deepEqual(
        underHold(w).map(({ what }) => what),
        [{ suggestion: open }],
      );
      const [first] = tombstones(w.own, 0, 1000).tombstones.filter(({ key }) => key.suggestion === elsewhere);
      assert.deepEqual([first?.by, first?.ground], ["ann", UNLAWFUL]);
    },
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what an AI suggested of a letter goes once a passage went from it, and a member's words and what came since stay":
    async (state, env) => {
      const w = await world(state, env);
      const { withholding } = w.gives;
      const { case: of } = await published(w);
      const passage = "Nobody voted on the lease.";
      const source = await w.read(passage);
      const letter = await w.read(`${passage} Yours, the team.`);
      value(registerSentLetters(withholding, (document) => document === letter));
      const quoting = reaction(of, letter, { why: passage, summary: passage, from: { who: "other", name: passage } });
      const open = await suggested(w, "run", quoting);
      const members = await suggested(w, "bo", reaction(of, letter));
      const aside = await suggested(w, "run", quoting);
      await w.done("dee", setResponseAside, { proposal: aside, reason: "It is our own letter." });
      const taken = await suggested(w, "run", quoting);
      const up = { proposal: taken, taken: AS_PROPOSED, states: statedOf(w, of), came: null };
      await w.done("dee", takeUpResponse, up);
      const says = () =>
        JSON.stringify([SUGGESTION, DECIDED_WORDS].map((table) => read(w.own, sql`SELECT * FROM ${table}`)));

      w.clock.advance(1000);
      await w.done("ann", expungeDocument, { document: source, ground: UNLAWFUL, reason: REASON });
      const words = [{ of: source }, " Yours, the team."];
      value(await removePassage(withholding, await w.as("scheduler"), { document: letter as never, words }));
      w.clock.advance(1000);
      const since = await suggested(w, "run", reaction(of, letter, { from: { who: "other", name: "A rower" } }));
      assert.deepEqual(gone(w), [], "nothing was removed yet");
      assert.deepEqual(await openTo(w, "dee"), [members, since]);
      assert.equal(await w.refused("dee", takeUpResponse, { ...up, proposal: open }), "suggestion_unknown");
      const setting = { proposal: open, reason: null };
      assert.equal(await w.refused("dee", setResponseAside, setting), "suggestion_unknown");

      w.here.hold = letter;
      await w.settle();
      assert.deepEqual(gone(w).sort(), [open, aside, taken].sort());
      assert.deepEqual(await openTo(w, "dee"), [members, since]);
      assert.ok(!says().includes(passage));
      assert.ok(says().includes("It is our own letter."));
      const told = { project: TIPS, over: letter, ground: "unlawful_to_hold", by: "ann", hold: "in_place" };
      const byId = (a: { what: object }, b: { what: object }) =>
        JSON.stringify(a.what).localeCompare(JSON.stringify(b.what));
      assert.deepEqual(
        underHold(w).sort(byId),
        [open, aside, taken].map((suggestion) => ({ what: { suggestion }, ...told })).sort(byId),
      );
      const apart = { request: null, after: null, limit: 9, aside: true };
      assert.deepEqual(await w.done("dee", openSuggestedResponses, apart), []);
      assert.equal(await w.refused("dee", takeUpResponse, { ...up, proposal: aside }), "suggestion_unknown");
      // The reason goes by an act of its own.
      const places = [at.suggestion(aside)];
      const going = { places, ground: UNLAWFUL, reason: REASON };
      w.here.blind.add("bo");
      assert.equal(await w.refused("bo", expungeFromDocketInbox, going), "nothing_there", "he isn't told it");
      w.here.blind.delete("bo");
      await w.done("bo", expungeFromDocketInbox, going);
      assert.ok(!says().includes("It is our own letter."));
      assert.equal(underHold(w).length, 4);
    },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the suggestion that a filing was taken up from goes as the filing is expunged, and is not told of here": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { filing, taken, open, asked } = await heldIn(w);
    w.here.hold = true;
    const places = [{ at: "filing", filing }] as const;
    await w.done("dee", expungeFromDocket, { places, ground: UNLAWFUL, reason: REASON });
    assert.deepEqual(gone(w), [taken]);
    assert.equal(await asked({ places: [at.suggestion(taken)], ground: UNLAWFUL }), "nothing_there");
    assert.deepEqual(underHold(w), []);
    assert.equal(await asked({ places: [at.suggestion(open)], ground: UNLAWFUL }), "accepted");
  },
});

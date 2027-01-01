// An AI's own words in a response that it suggests: told to whoever may see all that its run had read, and gone for good
// once something of that is. Bo, once blind, may not see all of it; Ann and Dee may.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import { read, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, type CallerName } from "@civicsmith/world-docket";
import { OFFICE, published } from "@civicsmith/world-docket/cases";
import {
  DOCKET_INBOX_PACKAGE,
  docketInboxExpungedUnderHold,
  expungeFromDocketInbox,
  openSuggestedResponses,
  type ResponseSuggestion,
  setResponseAside,
  takeUpResponse,
} from "../../contract.ts";
import { DECIDED_WORDS, SUGGESTION } from "../../src/tables.ts";
import { AS_PROPOSED, openTo, reaction, statedOf, suggested, type TakingUp } from "./suggestions.ts";
import { type World, world } from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const SUBJECT = { who: "subject", name: OFFICE } as const;
/** One from the subject, whose name is held to the case. */
const fromSubject = (of: Id<"CASE">, document: string, why: string): ResponseSuggestion => ({
  ...{ case: of, edition: 1, document, kind: "response", from: SUBJECT, why, summary: null },
});
/** What a member states as they file that one. */
const answering = (w: World, of: Id<"CASE">): TakingUp["states"] => ({
  case: of,
  edition: 1,
  reason: "They answered the case.",
  kind: "response",
  from: SUBJECT,
  received: w.today(),
  origin: null,
  contests: true,
  namesPrivatePerson: false,
  where: { on: "public" },
  inPlaceOf: null,
  homeDetails: "none",
});
/** Suggests it, a second after whatever was suggested before. */
const sent = async (w: World, who: CallerName, proposal: ResponseSuggestion) => {
  w.clock.advance(1000);
  return suggested(w, who, proposal);
};
/** What a caller is told of each: its id, why and its summary; and of one set aside why it was. */
const told = async (w: World, who: CallerName, aside = false) =>
  (await w.done(who, openSuggestedResponses, { request: null, after: null, limit: 50, aside })).map((one) => [
    ...[one.id, one.proposal.why, one.proposal.summary],
    ...(one.aside === undefined ? [] : [one.aside.reason]),
  ]);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
  "a name that an AI gives is told only to whoever may see all that its run had read, and one from the subject without its why to others":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const [first, second, third] = [
        await w.read("A rower says that nobody voted."),
        await w.read("The office answers the case."),
        await w.read("The office answers it again."),
      ];
      const other = await sent(w, "run", reaction(of, first, { why: "Zanzibar rows there.", summary: "" }));
      const subject = await sent(w, "run", fromSubject(of, second, "Zanzibar signed it."));
      const silent = await sent(w, "run", fromSubject(of, third, ""));
      const own = await sent(w, "dee", reaction(of, first, { summary: null }));
      const all = [
        [other, "Zanzibar rows there.", null],
        [subject, "Zanzibar signed it.", null],
        [silent, "", null],
        [own, "It names the case.", null],
      ];
      assert.deepEqual(await told(w, "bo"), all);

      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "ann"), all);
      const others = [
        [subject, "", null],
        [silent, "", null],
        [own, "It names the case.", null],
      ];
      assert.deepEqual(await told(w, "bo"), others);
      // One he isn't told of is as one never held, wherever he names it.
      const after = { request: null, after: other, limit: 50 };
      assert.equal(await w.refused("bo", openSuggestedResponses, after), "arguments_malformed");
      assert.deepEqual(await openTo(w, "bo", 50, subject), [silent, own]);
      const taking = { proposal: other, taken: AS_PROPOSED, states: statedOf(w, of, null), came: null };
      assert.equal(await w.refused("bo", takeUpResponse, taking), "suggestion_unknown");
      assert.equal(
        await w.refused("bo", setResponseAside, { proposal: other, reason: "It is no rower." }),
        "suggestion_unknown",
      );
      const places = [{ at: "suggestion", suggestion: other }] as const;
      const going = { places, ground: UNLAWFUL, reason: "It may not be held." };
      assert.equal(await w.refused("bo", expungeFromDocketInbox, going), "nothing_there");

      // Why it was set aside may quote the AI: Bo isn't told Ann's reason, and Ann goes on reading it. His own he reads.
      await w.done("ann", setResponseAside, { proposal: subject, reason: "Zanzibar did not." });
      await w.done("bo", setResponseAside, { proposal: silent, reason: "It says nothing." });
      const kept = [
        [subject, "Zanzibar signed it.", null, "Zanzibar did not."],
        [silent, "", null, "It says nothing."],
      ];
      assert.deepEqual(await told(w, "ann", true), kept);
      const his = [
        [subject, "", null, null],
        [silent, "", null, "It says nothing."],
      ];
      assert.deepEqual(await told(w, "bo", true), his);
      // What Bo takes up is what he was told, so the words that he wasn't don't become his.
      const states = answering(w, of);
      await w.done("bo", takeUpResponse, { proposal: subject, taken: AS_PROPOSED, states, came: null });
      assert.deepEqual([await told(w, "ann", true), await told(w, "bo", true)], [kept, his]);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member took as it was suggested, or left as it was in an edit, is theirs, and what they changed the AI's":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const document = await w.read("A rower says that nobody voted.");
      const again = await w.read("A rower says so again.");
      const reason = "Not yet.";
      const whole = await sent(w, "run", reaction(of, document, { why: "It speaks of the lease." }));
      const proposal = reaction(of, again, { why: "It speaks of the vote." });
      const changed = await sent(w, "run", proposal);
      for (const one of [whole, changed]) await w.done("ann", setResponseAside, { proposal: one, reason });
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", true), []);

      const taking = { proposal: whole, taken: AS_PROPOSED, states: statedOf(w, of), came: null };
      await w.done("dee", takeUpResponse, taking);
      const summary = "The rower wants a vote.";
      const taken = { uptake: "edited", content: { ...proposal, summary } } as const;
      await w.done("dee", takeUpResponse, { proposal: changed, taken, states: statedOf(w, of, summary), came: null });
      assert.deepEqual(await told(w, "bo", true), [
        [whole, "It speaks of the lease.", "A rower says the vote was skipped.", null],
        [changed, "It speaks of the vote.", null, null],
      ]);
      assert.deepEqual((await told(w, "ann", true))[1], [
        ...[changed, "It speaks of the vote.", "A rower says the vote was skipped."],
        reason,
      ]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const first = await w.read("A rower says that nobody voted.");
      const second = await w.read("The office answers the case.");
      const zanzibar = { why: "Zanzibar rows there.", summary: "Zanzibar rows." };
      const before = await sent(w, "run", reaction(of, first, { why: "It read little by then.", summary: null }));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      const whole = await sent(w, "run", reaction(of, first, zanzibar));
      const beside = await sent(w, "run", fromSubject(of, second, "Zanzibar signed it."));
      const aside = await sent(w, "run", reaction(of, first, zanzibar));
      const apart = await sent(w, "run", fromSubject(of, second, "Zanzibar signed that."));
      const taken = await sent(w, "run", reaction(of, first, { why: "It speaks of the lease." }));
      const own = await sent(w, "bo", reaction(of, first, { summary: null }));
      await w.done("ann", setResponseAside, { proposal: aside, reason: "Not zanzibar." });
      await w.done("ann", setResponseAside, { proposal: apart, reason: "Zanzibar did not." });
      await w.done("dee", takeUpResponse, { proposal: taken, taken: AS_PROPOSED, states: statedOf(w, of), came: null });
      const says = () =>
        JSON.stringify([SUGGESTION, DECIDED_WORDS].map((table) => read(w.own, sql`SELECT * FROM ${table}`)));

      const forgets = w.forgetterOf(DOCKET_INBOX_PACKAGE) ?? assert.fail("nothing was given that removes them");
      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        forgets({ by: "ai-1", from }, { ground: { ground }, by: actor("ann") });
      w.here.hold = true;
      const kept = await forgotten("confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual([(await told(w, "ann")).length, (await told(w, "ann", true)).length], [4, 2]);
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(await told(w, "ann"), [
        [before, "It read little by then.", null],
        [beside, "", null],
        [own, "It names the case.", null],
      ]);
      assert.deepEqual(await told(w, "ann", true), [[apart, "", null, null]]);
      assert.equal(says().toLowerCase().includes("zanzibar"), false);
      assert.ok(says().includes("It speaks of the lease."));
      assert.deepEqual(await openTo(w, "ann", 50, whole), [beside, own], "read on from one that went");

      const { expunged, next } = docketInboxExpungedUnderHold(w.docketInbox, null, 50);
      assert.deepEqual(
        expunged.map(({ what }) => ("suggestion" in what ? what.suggestion : null)).sort(),
        [whole, beside, aside, apart].sort(),
      );
      for (const { over, ground, by, hold } of expunged)
        assert.deepEqual([over, ground, by, hold], [null, "unlawful_to_hold", "ann", "in_place"]);
      // Asked again, as after a stop, it finds nothing; and what is left goes by an act of its own.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
      const places = [{ at: "suggestion", suggestion: apart }] as const;
      await w.done("dee", expungeFromDocketInbox, { places, ground: UNLAWFUL, reason: "It may not be held." });
      const later = docketInboxExpungedUnderHold(w.docketInbox, next, 50).expunged;
      assert.deepEqual(
        later.map(({ what }) => what),
        [{ suggestion: apart }],
      );
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const [first, second] = [await w.read("The office answers the case."), await w.read("It answers again.")];
      const open = await sent(w, "run", fromSubject(of, first, "Zanzibar signed it."));
      const aside = await sent(w, "run", fromSubject(of, second, "Zanzibar signed that."));
      w.here.blind.add("bo");
      await w.done("bo", setResponseAside, { proposal: aside, reason: "It came late." });
      const says = () =>
        JSON.stringify([SUGGESTION, DECIDED_WORDS].map((table) => read(w.own, sql`SELECT * FROM ${table}`)));
      const removes = (who: CallerName, ...ids: readonly string[]) => {
        const places = ids.map((suggestion) => ({ at: "suggestion", suggestion }) as const);
        return w.refused(who, expungeFromDocketInbox, {
          ...{ places, ground: { ground: "confidential" }, reason: "It is secret." },
        });
      };

      // No locks are registered in this world: with them these words go too, into a locked copy, and nobody is refused.
      w.here.hold = "elsewhere";
      assert.equal(await removes("ann", open), "hold_in_place");
      assert.equal(await removes("bo", open, aside), "accepted");
      assert.deepEqual([await told(w, "bo"), await told(w, "bo", true)], [[], []]);
      for (const one of [open, aside]) assert.equal(await removes("bo", one), "nothing_there");
      const kept = ["Zanzibar signed it.", "Zanzibar signed that.", "It came late."];
      assert.deepEqual(
        kept.map((one) => says().includes(one)),
        [true, true, false],
      );
      assert.equal(await removes("ann", open), "hold_in_place", "whoever may be told them is");
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.equal(says().includes("Zanzibar"), false);
    },
});

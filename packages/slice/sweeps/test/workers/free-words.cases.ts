// An AI's own words in what it proposes: told to whoever may see all that its run had read, and gone for good once something
// of that is. Bo, once blind, may not see all of it; Ann and Kit may. All here is for one project, which all three take part
// in.
import assert from "node:assert/strict";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { actHistory, expungeStandingWords } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStanding,
  declineStanding,
  openStandingProposals,
  proposedWordsExpungedUnderHold,
  proposeStanding,
  type StandingProposal,
} from "../../contract.ts";
import { actor, at, type CallerName, DUES, request, SITE, TIPS, type World, world } from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const AS_PROPOSED = { uptake: "as_proposed" } as const;
type Asking = Extract<StandingProposal, { readonly of: "request" }>;
const asking = (title: string, why: string): Asking => ({
  of: "request",
  fields: request({ title }),
  project: TIPS,
  why,
});
const SECRET = asking("The zanzibar budget", "It is adopted in June.");

/** A world with a document that has a public address, and what proposes to watch it. */
async function begun(...given: Parameters<typeof world>) {
  const w = await world(...given);
  const document = await w.fetched("ann", `${SITE}/minutes.txt`, "The council met on 4 May.\n");
  const watching = (why: string, of = document): StandingProposal => ({
    ...({ of: "watch", document: of, project: TIPS, page: "as_served", archiveSave: "declined", until: null } as const),
    why,
  });
  return { w, watching };
}
/** Proposes it, a second after whatever was proposed before. */
const sent = async (w: World, who: CallerName, proposal: StandingProposal): Promise<WorkProposalId> => {
  w.clock.advance(1000);
  return (await w.done(who, proposeStanding, { request: null, proposal })).proposal ?? assert.fail("it was not held");
};
/** What a caller is told of each, the newest first: its id and why; and of one set aside why it was, and who took it up. */
const told = async (w: World, who: CallerName, aside = false) =>
  (await w.done(who, openStandingProposals, { request: null, after: null, limit: 50, aside })).items.map((one) => [
    ...[one.id, one.proposal.why],
    ...(one.aside === undefined ? [] : [one.aside.reason, one.taken?.by ?? null]),
  ]);
const expunge = (w: World, who: CallerName, proposal: string) =>
  w.refused(who, expungeStandingWords, { item: { proposal }, ground: UNLAWFUL });
const expungeAct = (w: World, who: CallerName, act: string) =>
  w.refused(who, expungeStandingWords, { item: { act, instead: null }, ground: UNLAWFUL });

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "a request that an AI proposes is told only to whoever may see all that its run had read, and a watch without why to others":
    async (state, env) => {
      const { w, watching } = await begun(state, env);
      const other = await sent(w, "run", SECRET);
      const watch = await sent(w, "run", watching("Zanzibar asked for it."));
      const silent = await sent(w, "run", watching(""));
      const own = await sent(w, "kit", asking("The budget", "It is ours."));
      const all = [
        [own, "It is ours."],
        [silent, ""],
        [watch, "Zanzibar asked for it."],
        [other, "It is adopted in June."],
      ];
      assert.deepEqual(await told(w, "bo"), all);
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "ann"), all);
      assert.deepEqual(await told(w, "bo"), [
        [own, "It is ours."],
        [silent, ""],
        [watch, ""],
      ]);
      // One he isn't told of is as one never held, wherever he names it, and no page tells that more follows.
      const page = await w.done("bo", openStandingProposals, { request: null, after: silent, limit: 1 });
      assert.deepEqual([page.items.map(({ id }) => id), page.next], [[watch], null]);
      const after = { request: null, after: other, limit: 5 };
      assert.equal(await w.refused("bo", openStandingProposals, after), "position_malformed");
      assert.equal(await w.refused("bo", acceptStanding, { proposal: other, taken: AS_PROPOSED }), "proposal_unknown");
      assert.equal(await w.refused("bo", declineStanding, { proposal: other, reason: null }), "proposal_unknown");
      // Nor does he remove what he is told no word of; where the AI gave none, nobody does.
      for (const proposal of [other, watch, silent])
        assert.equal(await expunge(w, "bo", proposal), "nothing_to_expunge");
      assert.equal(await expunge(w, "ann", silent), "nothing_to_expunge");

      // Why it was set aside may quote the AI: Bo isn't told Ann's reason, and reads his own.
      await w.done("ann", declineStanding, { proposal: watch, reason: "Zanzibar did not." });
      await w.done("bo", declineStanding, { proposal: silent, reason: "It says nothing." });
      const kept = (why: string, reason: string | null, by: string | null) => [
        [silent, "", "It says nothing.", null],
        [watch, why, reason, by],
      ];
      assert.deepEqual(await told(w, "ann", true), kept("Zanzibar asked for it.", "Zanzibar did not.", null));
      assert.deepEqual(await told(w, "bo", true), kept("", null, null));
      // What Bo takes up is what he was told, so the words that he wasn't don't become his, and the act doesn't say so.
      const { act } = await w.done("bo", acceptStanding, { proposal: watch, taken: AS_PROPOSED });
      const its = { act: act ?? assert.fail("the act is not seen"), after: null, limit: 5 };
      const made = (await w.done("kit", actHistory, its)).items.find(({ did }) => did === "made");
      assert.ok(made?.did === "made" && made.from?.uptake === "as_proposed");
      assert.deepEqual(await told(w, "ann", true), kept("Zanzibar asked for it.", "Zanzibar did not.", "bo"));
      assert.deepEqual(await told(w, "bo", true), kept("", null, "bo"));
      assert.equal(await expunge(w, "bo", watch), "nothing_to_expunge");
      // By the act neither, and its history doesn't tell him that something went which he was told no word of.
      assert.equal(await expungeAct(w, "bo", its.act), "nothing_to_expunge");
      assert.equal(await expungeAct(w, "ann", its.act), "accepted");
      const lines = (await w.done("bo", actHistory, its)).items.map(({ did }) => did);
      assert.equal(lines.includes("words_expunged"), false);
      assert.deepEqual(await told(w, "ann", true), [[silent, "", "It says nothing.", null]]);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member took as it was proposed, or left as it was in an edit, is theirs, and what they changed the AI's":
    async (state, env) => {
      const { w, watching } = await begun(state, env);
      const ids: WorkProposalId[] = [];
      for (let n = 0; n < 4; n += 1) ids.push(await sent(w, "run", SECRET));
      for (const proposal of ids) await w.done("kit", declineStanding, { proposal, reason: "Not yet." });
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", true), []);
      const taking = [
        AS_PROPOSED,
        { uptake: "edited", content: { ...SECRET, fields: { ...SECRET.fields, cadence: "weekly" } } },
        { uptake: "edited", content: { ...SECRET, why: "It is due." } },
        { uptake: "own_words", content: asking("The budget", SECRET.why) },
      ] as const;
      for (const [n, taken] of taking.entries())
        await w.done("ann", acceptStanding, { proposal: ids[n] ?? assert.fail(), taken });
      const [whole, left, why] = ids;
      assert.deepEqual(await told(w, "bo", true), [
        [why, "", null, "ann"],
        [left, SECRET.why, null, "ann"],
        [whole, SECRET.why, null, "ann"],
      ]);
      assert.equal((await told(w, "kit", true)).length, 4);

      // What Ann left as it was she said of another document: once Bo may not see that, he is told her words no more.
      const other = await w.fetched("ann", `${SITE}/agenda.txt`, "The council meets on 1 June.\n");
      const watch = await sent(w, "run", watching("Zanzibar asked for it."));
      await w.done("kit", declineStanding, { proposal: watch, reason: null });
      const content = watching("Zanzibar asked for it.", other);
      await w.done("ann", acceptStanding, { proposal: watch, taken: { uptake: "edited", content } });
      assert.deepEqual((await told(w, "bo", true))[0], [watch, "Zanzibar asked for it.", null, "ann"]);
      await w.limit("ann", other, [DUES]);
      assert.deepEqual((await told(w, "bo", true))[0], [watch, "", null, "ann"]);
      // Taken up, it is there for him still where something that the run had read is kept from him.
      w.here.runsKept.add("bo");
      assert.deepEqual((await told(w, "bo", true))[0], [watch, "", null, "ann"]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const { w, watching } = await begun(state, env);
      const before = await sent(w, "run", watching("It read little by then."));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      await sent(w, "run", SECRET);
      const watch = await sent(w, "run", watching("They speak of zanzibar."));
      const aside = await sent(w, "run", SECRET);
      const apart = await sent(w, "run", watching("They spoke of zanzibar."));
      const taken = await sent(w, "run", watching("It changes each week."));
      const own = await sent(w, "kit", asking("The budget", "It is ours."));
      await w.done("ann", declineStanding, { proposal: aside, reason: "Not zanzibar." });
      await w.done("ann", declineStanding, { proposal: apart, reason: "Not of zanzibar." });
      await w.done("bo", acceptStanding, { proposal: taken, taken: AS_PROPOSED });

      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forgets({ by: "ai-1", from }, { ground: { ground }, by: actor("ann") });
      w.here.hold = true;
      const kept = await forgotten("confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual([(await told(w, "ann")).length, (await told(w, "ann", true)).length], [4, 2]);
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(w.holding("zanzibar"), []);
      assert.notDeepEqual(w.holding("It changes each week."), []);
      assert.deepEqual(await told(w, "ann"), [
        [own, "It is ours."],
        [watch, ""],
        [before, "It read little by then."],
      ]);
      assert.deepEqual(await told(w, "ann", true), [[apart, "", null, null]]);
      const { expunged } = proposedWordsExpungedUnderHold(w.sweeping, null, 10);
      assert.deepEqual(
        expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[null, "unlawful_to_hold", "ann", "in_place"]],
      );
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
      assert.equal(proposedWordsExpungedUnderHold(w.sweeping, null, 10).expunged.length, 1);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state, env) => {
      const { w, watching } = await begun(state, env);
      const open = await sent(w, "run", SECRET);
      const kept = await sent(w, "run", watching("Zanzibar asked."));
      const gone = await sent(w, "run", watching("Zanzibar again."));
      const own = await sent(w, "ann", watching("The clerk asked."));
      for (const proposal of [kept, gone]) await w.done("bo", declineStanding, { proposal, reason: "It came late." });
      w.here.blind.add("bo");
      const removes = (who: CallerName, proposal: string) =>
        w.refused(who, expungeStandingWords, { item: { proposal }, ground: { ground: "confidential" } });
      const stands = (...says: readonly string[]) => says.map((one) => w.holding(one).length > 0);

      w.here.holds.set("whole", true);
      assert.equal(await removes("ann", open), "hold_in_place");
      assert.equal(await removes("ann", own), "accepted");
      assert.equal(await removes("bo", kept), "accepted");
      w.here.holds.set("whole", false);
      assert.equal(await removes("bo", gone), "accepted");
      assert.deepEqual(stands("It came late.", "The clerk asked.", "Zanzibar asked.", "Zanzibar again."), [
        ...[false, false, true, false],
      ]);
      // Bo finds the same of both, and Ann reads the words that a hold kept.
      assert.deepEqual(await told(w, "bo", true), [
        [gone, "", null, null],
        [kept, "", null, null],
      ]);
      assert.deepEqual(await told(w, "ann", true), [
        [gone, "", null, null],
        [kept, "Zanzibar asked.", null, null],
      ]);
      for (const proposal of [kept, gone]) assert.equal(await removes("bo", proposal), "nothing_to_expunge");
      assert.equal(await removes("ann", kept), "accepted");
      assert.deepEqual(stands("Zanzibar asked."), [false]);
    },
});

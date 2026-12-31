// An AI's own words in what it proposes for an action: told to whoever may see all that its run had read, and gone for good
// once something of that is. Bo sees the project and not all that the run had read; Ann does.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_PACKAGE,
  type ActionProposal,
  acceptForAction,
  actionHistory,
  datesExpungedUnderHold,
  expungeFromAction,
  openActionProposals,
  proposeForAction,
  setActionProposalAside,
} from "../../contract.ts";
import { forgets, runsOf } from "./runs.ts";
import { changed, datesOf, day, opened, shown, stated, words, world } from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const ASKED = { request: null, after: null, limit: 50 };
const AS_PROPOSED = { uptake: "as_proposed" } as const;
type Id = Awaited<ReturnType<typeof sent>>;
const sent = async (w: World, who: Who, proposal: ActionProposal) =>
  (await w.done(who, proposeForAction, { request: null, proposal })).proposal ?? assert.fail("it is held");
/** What is told of each proposal: its id, why it was proposed or what a date is of, and why it was set aside. */
const told = async (w: World, who: Who, given: { readonly aside?: true; readonly after?: Id } = {}) =>
  (await w.done(who, openActionProposals, { ...ASKED, ...given } as never)).map(({ id, proposal, aside }) => [
    ...[id, "why" in proposal ? proposal.why : "says" in proposal ? proposal.says : null],
    ...(aside === undefined ? [] : [aside.reason]),
  ]);
const tier = (action: string, why: string) =>
  ({ action, propose: "tier", tier: "file_with_caution", why }) as const satisfies ActionProposal;
const date = (action: string, says: string) =>
  ({
    ...{ action, propose: "clock", entry: null, says, basis: { basis: "window", date: day("2027-01-20") } },
    ...{ owedBy: "us", law: null },
  }) as const satisfies ActionProposal;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "why an AI proposes something is told to whoever may see all that its run had read, and what is its words alone to nobody else":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office);
      const AI = aiIn(TIPS);
      const risky = await sent(w, AI, tier(action, "The minutes speak of a fine."));
      const dated = await sent(w, AI, date(action, "Ask about the fine"));
      const cited = await sent(w, AI, {
        ...{ action, propose: "laws", why: "It sets the fine." },
        laws: [{ level: "city", citation: "P.E.B.L. § 21", norm: null }],
      });
      const silent = await sent(w, AI, tier(action, ""));
      const own = await sent(w, "ann", tier(action, "The clerk said so."));
      const unexplained = { request: null, proposal: tier(action, "") };
      assert.equal(await w.refused("ann", proposeForAction, unexplained), "text_malformed");
      const all = [
        [risky, "The minutes speak of a fine."],
        [dated, "Ask about the fine"],
        [cited, "It sets the fine."],
        [silent, ""],
        [own, "The clerk said so."],
      ];
      assert.deepEqual(await told(w, "bo"), all);

      runsOf(w).seesAll = (caller) => caller !== "bo";
      assert.deepEqual(await told(w, "ann"), all);
      const others = [
        [risky, ""],
        [silent, ""],
        [own, "The clerk said so."],
      ];
      assert.deepEqual(await told(w, "bo"), others);
      // One he isn't told of is as one never held, wherever he names it.
      assert.deepEqual(await told(w, "bo", { after: dated }), others);
      const { seen } = await shown(w, action);
      const taking = { proposal: dated, taken: AS_PROPOSED, seen, reason: null };
      assert.equal(await w.refused("bo", acceptForAction, taking), "proposal_unknown");
      const gone = { ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." } as const;
      assert.equal(await w.refused("bo", expungeFromAction, { what: [{ proposal: dated }], ...gone }), "nothing_there");

      // Why it was set aside may quote the AI: Bo isn't told Ann's reason, and Ann goes on reading it.
      await w.done("ann", setActionProposalAside, { proposal: risky, reason: "No fine was set." });
      assert.deepEqual(await told(w, "ann", { aside: true }), [
        [risky, "The minutes speak of a fine.", "No fine was set."],
      ]);
      assert.deepEqual(await told(w, "bo", { aside: true }), [[risky, "", null]]);
      // What Bo takes up is what he was told, so the words that he wasn't don't become his.
      const reason = words("A fine may follow.");
      const { tier: now } = (await w.done("bo", acceptForAction, { ...taking, proposal: risky, reason })).action;
      assert.equal(now.stated, "file_with_caution");
      assert.deepEqual(await told(w, "bo", { aside: true }), [[risky, "", null]]);
      assert.deepEqual(await told(w, "ann", { aside: true }), [
        [risky, "The minutes speak of a fine.", "No fine was set."],
      ]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member left as it was in an edit is told as theirs only to whoever sees all that the edit names": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, (await oneOfEach(w)).office, { project: null });
    const { document } = await bring(w, "We answer by 20 January.", { limitedTo: [TIPS] });
    const proposed = date(action, "Ask about the fine");
    const dated = await sent(w, { ai: "ann", over: { kind: "record" } }, proposed);
    await w.done("ann", setActionProposalAside, { proposal: dated, reason: "Not yet." });
    const cites = { document, extent: { kind: "doc-para", ref: "¶1", para: 0 } } as const;
    const content = { ...proposed, basis: { basis: "commitment", date: day("2027-01-20"), cites } } as const;
    const { seen } = await shown(w, action);
    const taken = { uptake: "edited", content } as const;
    await w.done("ann", acceptForAction, { proposal: dated, taken, seen, reason: null });
    runsOf(w).seesAll = (caller) => caller === "ann";
    // Bo sees the letter that Ann rests the date on, and Cy doesn't.
    assert.deepEqual(await told(w, "bo", { aside: true }), [[dated, "Ask about the fine", null]]);
    assert.deepEqual(await told(w, "cy", { aside: true }), []);
    assert.deepEqual(await told(w, "ann", { aside: true }), [[dated, "Ask about the fine", "Not yet."]]);
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "whoever isn't told an AI's words can't remove them, and isn't told that they went; whoever did it goes on reading why":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office);
      const AI = aiIn(TIPS);
      const risky = await sent(w, AI, tier(action, "The minutes speak of a fine."));
      const silent = await sent(w, AI, tier(action, ""));
      const dated = await sent(w, AI, date(action, "Ask about the fine"));
      const [hers, his] = [
        await sent(w, AI, tier(action, "They speak of a lease.")),
        await sent(w, AI, tier(action, "They speak of a pier.")),
      ];
      const own = await sent(w, "ann", tier(action, "The clerk said so."));
      runsOf(w).seesAll = (caller) => caller === "ann";
      await w.done("ann", setActionProposalAside, { proposal: hers, reason: "There is no lease." });
      await w.done("bo", setActionProposalAside, { proposal: his, reason: "There is no pier." });
      const removes = (who: Who, proposal: Id, reason: string) => {
        w.clock.advance(1000);
        return w.refused(who, expungeFromAction, { what: [{ proposal }], ground: UNLAWFUL, reason });
      };
      const went = async (who: Who) =>
        (await w.done(who, actionHistory, { action, after: null, limit: 50 })).items
          .filter(({ did }) => did === "expunged")
          .map(({ by, wrote }) => [by, wrote?.words ?? null]);

      for (const proposal of [risky, silent, dated, hers])
        assert.equal(await removes("bo", proposal, "It may not be held."), "nothing_there");
      assert.equal(await removes("ann", silent, "It may not be held."), "nothing_there", "there are none");
      assert.equal(await removes("ann", risky, "It names the fine."), "accepted");
      assert.equal(await removes("ann", hers, "It names the lease."), "accepted");
      assert.deepEqual(await went("bo"), []);
      // Gone, it answers him as it did, and she may repeat the act.
      assert.equal(await removes("bo", risky, "It may not be held."), "nothing_there");
      assert.equal(await removes("ann", risky, "It names the fine."), "accepted");
      const two = [
        ["ann", "It names the lease."],
        ["ann", "It names the fine."],
      ];
      assert.deepEqual(await went("ann"), two);

      // Whose own words went too is told that they did, and not why.
      assert.equal(await removes("ann", his, "It names the pier."), "accepted");
      assert.deepEqual(await went("bo"), [["ann", null]]);
      // What a member proposed is told to everybody.
      assert.equal(await removes("bo", own, "It names the clerk."), "accepted");
      assert.deepEqual(await went("bo"), [
        ["bo", "It names the clerk."],
        ["ann", null],
      ]);
      const all = [["bo", "It names the clerk."], ["ann", "It names the pier."], ...two];
      assert.deepEqual(await went("ann"), all);
      runsOf(w).seesAll = () => false;
      assert.deepEqual(await went("ann"), all);
      assert.equal(await removes("ann", risky, "It names the fine."), "accepted");
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why another set an AI's proposal aside is removed by whoever wrote it, and what names something gone by whoever is told all of it":
    async (state, env) => {
      const w = world(state, env);
      const city = (citation: string) => ({ level: "city", citation: words(citation), norm: null }) as const;
      const action = await opened(w, (await oneOfEach(w)).office, { laws: [city("P.E.B.L. § 21")] });
      const law = String((await shown(w, action)).laws[0]?.law);
      const AI = aiIn(TIPS);
      const aside = await sent(w, AI, tier(action, "The minutes speak of a fine."));
      const ofLaw = (why: string) => ({ action, propose: "laws", laws: [{ law }], why }) as const;
      await sent(w, AI, ofLaw("It sets the fine."));
      runsOf(w).seesAll = (caller) => caller === "ann";
      await w.done("bo", setActionProposalAside, { proposal: aside, reason: "No fine was set." });
      const removes = (who: Who, what: { readonly proposal: string } | { readonly proposalsOfGone: string }) =>
        w.refused(who, expungeFromAction, { what: [what], ground: UNLAWFUL, reason: "It may not be held." });
      assert.equal(await removes("bo", { proposal: aside }), "accepted");
      assert.equal(await removes("bo", { proposal: aside }), "accepted", "what they removed is passed over");
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, "minutes"), []);

      await changed(w, action, { set: "laws", laws: [city("P.E.B.L. § 22")] });
      const gone = { proposalsOfGone: action };
      assert.equal(await removes("bo", gone), "nothing_there");
      assert.deepEqual([await removes("ann", gone), await removes("ann", gone)], ["accepted", "nothing_there"]);
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, "It sets the fine."), []);
      // One that says nothing answers him as one whose words are kept from him.
      const again = String((await shown(w, action)).laws[0]?.law);
      await sent(w, AI, { ...ofLaw(""), laws: [{ law: again }] });
      await changed(w, action, { set: "laws", laws: [city("P.E.B.L. § 23")] });
      assert.deepEqual([await removes("bo", gone), await removes("ann", gone)], ["nothing_there", "accepted"]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an AI's words removed together with a date's have a line of their own, and their id is then no place in a list":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office);
      const AI = aiIn(TIPS);
      const { says } = await stated(w, action, { says: words("Ask about the pier") });
      const own = await sent(w, "ann", tier(action, "The clerk said so."));
      const aside = await sent(w, AI, tier(action, "The minutes speak of a fine."));
      const dated = await sent(w, AI, date(action, "Ask about the fine"));
      runsOf(w).seesAll = (caller) => caller === "ann";
      await w.done("bo", setActionProposalAside, { proposal: aside, reason: "No fine was set." });
      const what = [{ act: says.act }, { proposal: aside }, { proposal: dated }];
      const reason = "It names the fine.";
      assert.equal(await w.refused("ann", expungeFromAction, { what, ground: UNLAWFUL, reason }), "accepted");
      const went = async (who: Who) =>
        (await w.done(who, actionHistory, { action, after: null, limit: 50 })).items
          .filter(({ did }) => did === "expunged")
          .map(({ on, wrote }) => `${on === null ? "proposed" : "a date"}: ${wrote?.words ?? null}`)
          .sort();
      assert.deepEqual(await went("ann"), [`a date: ${reason}`, `proposed: ${reason}`, `proposed: ${reason}`]);
      assert.deepEqual(await went("bo"), [`a date: ${reason}`, "proposed: null"]);
      // One he was never told of is no place to go on from, gone or not.
      assert.deepEqual(await told(w, "bo", { after: dated }), [[own, "The clerk said so."]]);
      assert.deepEqual(await told(w, "ann", { after: dated }), []);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office);
      const AI = aiIn(TIPS);
      const before = await sent(w, AI, tier(action, "It read little by then."));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      const risky = await sent(w, AI, tier(action, "It says zanzibar."));
      await sent(w, AI, date(action, "Ask about zanzibar"));
      const aside = await sent(w, AI, tier(action, "Again it says zanzibar."));
      const taken = await sent(w, AI, tier(action, "It says so of the lease."));
      const own = await sent(w, "bo", tier(action, "The clerk said so."));
      await w.done("ann", setActionProposalAside, { proposal: aside, reason: "Not zanzibar." });
      await w.done("ann", setActionProposalAside, { proposal: taken, reason: "Not yet." });
      const { seen } = await shown(w, action);
      const reason = words("A fine may follow.");
      await w.done("ann", acceptForAction, { proposal: taken, taken: AS_PROPOSED, seen, reason });

      w.here.hold = true;
      const kept = await forgets(w, from, "confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.equal((await told(w, "ann")).length, 4);
      assert.deepEqual(await forgets(w, from, "unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(await told(w, "ann"), [
        [before, "It read little by then."],
        [risky, ""],
        [own, "The clerk said so."],
      ]);
      assert.deepEqual(await told(w, "ann", { aside: true }), [
        [aside, "", null],
        [taken, "It says so of the lease.", null],
      ]);
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, "zanzibar"), []);
      const { removed, next } = datesExpungedUnderHold(datesOf(w), null, 50);
      assert.ok(removed.length > 0);
      for (const { over, project, ground, by, hold } of removed)
        assert.deepEqual([over, project, ground, by, hold], [null, null, "unlawful_to_hold", "ann", "in_place"]);
      assert.deepEqual(datesExpungedUnderHold(datesOf(w), next, 50), { removed: [], next });
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgets(w, from, "unlawful_to_hold"), { ok: true, value: false });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office);
      const AI = aiIn(TIPS);
      const risky = await sent(w, AI, tier(action, "The minutes speak of a fine."));
      const aside = await sent(w, AI, tier(action, "They speak of a pier."));
      const dated = await sent(w, AI, date(action, "Ask about the lease"));
      const own = await sent(w, "ann", tier(action, "The clerk said so."));
      const quay = await sent(w, AI, date(action, "Ask about the quay"));
      const custom = await sent(w, AI, tier(action, "It is their custom."));
      await w.done("bo", setActionProposalAside, { proposal: quay, reason: "There is no berth." });
      await w.done("ann", setActionProposalAside, { proposal: custom, reason: "They speak of none." });
      const adopting = { proposal: custom, taken: AS_PROPOSED, reason: words("They are late.") };
      await w.done("ann", acceptForAction, { ...adopting, seen: (await shown(w, action)).seen });
      runsOf(w).seesAll = (caller) => caller === "ann";
      await w.done("bo", setActionProposalAside, { proposal: aside, reason: "There is no dock." });
      await w.done("ann", setActionProposalAside, { proposal: dated, reason: null });
      const takes = async (proposal: Id, says: string) => {
        const taken = { uptake: "edited", content: date(action, says) } as const;
        await w.done("ann", acceptForAction, { proposal, taken, seen: (await shown(w, action)).seen, reason: null });
      };
      await takes(dated, "Ask about the child");
      await takes(quay, "Ask about the harbor");
      const { items } = await w.done("ann", actionHistory, { action, after: null, limit: 50 });
      const wrote = items.find((one) => one.wrote?.words === "Ask about the child") ?? assert.fail();
      const harbor = items.find((one) => one.wrote?.words === "Ask about the harbor") ?? assert.fail();
      const late = items.find((one) => one.wrote?.words === "They are late.") ?? assert.fail();

      w.here.hold = "elsewhere";
      const removes = (who: Who, what: { readonly act: string } | { readonly proposal: string }) =>
        w.refused(who, expungeFromAction, {
          what: [what],
          ground: { ground: "confidential" },
          reason: "It is secret.",
        });
      const kept = (...says: readonly string[]) => says.map((one) => w.keeps(ACTION_DATES_PACKAGE, one).length > 0);
      assert.equal(await removes("ann", { proposal: risky }), "hold_in_place");
      assert.equal(await removes("ann", { proposal: own }), "accepted");
      // Beneath what Ann made hers the AI's words stay: she, who is told them, is refused, and Bo isn't told that there are any.
      assert.equal(await removes("ann", { act: wrote.act }), "hold_in_place");
      assert.equal(await removes("bo", { act: wrote.act }), "accepted");
      assert.deepEqual(kept("The clerk said so.", "the child", "the lease"), [false, false, true]);
      // Why Bo had set one aside himself goes with the act on top of it, though he doesn't name it.
      assert.equal(await removes("bo", { act: harbor.act }), "accepted");
      assert.deepEqual(kept("berth", "the quay"), [false, true]);
      // What a member made theirs goes with their act, and why it was set aside before stays, untold.
      assert.deepEqual((await told(w, "bo", { aside: true })).at(-1), [custom, "It is their custom.", null]);
      assert.equal(await removes("bo", { act: late.act }), "accepted");
      assert.deepEqual(kept("custom", "They speak of none."), [false, true]);
      // Bo's own reason goes; that the AI's words stay beneath is told to nobody but whoever may read them.
      for (const _ of [1, 2]) assert.equal(await removes("bo", { proposal: aside }), "accepted");
      assert.deepEqual(kept("dock", "a pier"), [false, true]);
      assert.deepEqual(await told(w, "bo", { aside: true }), []);
      assert.deepEqual(await told(w, "ann", { aside: true }), [
        [aside, "They speak of a pier.", null],
        [dated, "Ask about the lease", null],
        [quay, "Ask about the quay", null],
        [custom, "", "They speak of none."],
      ]);
      w.here.hold = false;
      assert.equal(await removes("ann", { proposal: aside }), "accepted");
      assert.deepEqual(kept("a pier"), [false]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "whoever had set aside an AI's proposal that another removes reads the same of it, whether a hold keeps why they did or not":
    async (state, env) => {
      const w = world(state, env);
      const { office } = await oneOfEach(w);
      const ground = { ground: "confidential" } as const;
      for (const hold of ["elsewhere", false] as const) {
        w.here.hold = false;
        runsOf(w).seesAll = () => true;
        const action = await opened(w, office, { project: null });
        const proposal = await sent(w, { ai: "ann", over: { kind: "record" } }, tier(action, "It is their custom."));
        await w.done("cy", setActionProposalAside, { proposal, reason: "They have none." });
        const { seen } = await shown(w, action);
        const taking = { proposal, taken: AS_PROPOSED, seen, reason: words("They are late.") };
        await w.done("ann", acceptForAction, taking);
        runsOf(w).seesAll = (caller) => caller === "ann";
        w.here.hold = hold;
        const removes = (who: Who) =>
          w.refused(who, expungeFromAction, { what: [{ proposal }], ground, reason: "It is secret." });
        const went = async () =>
          (await w.done("cy", actionHistory, { action, after: null, limit: 50 })).items
            .filter(({ did }) => did === "expunged")
            .map(({ by, wrote }) => [by, wrote?.words ?? null]);
        assert.equal(await removes("bo"), "accepted");
        assert.deepEqual([await told(w, "cy", { aside: true }), await went()], [[], [["bo", null]]]);
        assert.equal(w.keeps(ACTION_DATES_PACKAGE, "They have none.").length > 0, hold !== false);
        // Nor is Cy told that the rest went, once the hold has ended.
        w.here.hold = false;
        assert.equal(await removes("ann"), "accepted");
        assert.deepEqual(await went(), [["bo", null]]);
      }
    },
});

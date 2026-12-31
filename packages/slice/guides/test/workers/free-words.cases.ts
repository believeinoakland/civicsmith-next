// An AI's own words in a guide that it proposes: told to whoever may see all that its run had read, and gone for good
// once something of that is. Bo, once blind, may not see all of it; Ann and Cy may. A proposal is of a project's run only where a case says so.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptGuideProposal,
  expungeGuideWords,
  guideWordsExpungedUnderHold,
  openGuideProposals,
  readGuide,
  setAsideGuideProposal,
} from "../../contract.ts";
import {
  act,
  ask,
  type CallerName,
  given,
  holdsText,
  item,
  look,
  propose,
  reading,
  refusedWith,
  refuses,
  START,
  type World,
  world,
} from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const AS_PROPOSED = { uptake: "as_proposed" } as const;
const SECRET = "Zanzibar";
const actor = (w: World, who: CallerName) => w.ctx[who].caller;
const open = async (w: World, who: CallerName) =>
  (await look(w, who, openGuideProposals, { request: null, after: null, limit: 50 })).items.map((one) => one.id);
/** Those set aside that a caller is told of: which, why, and who took each up since. */
const apart = async (w: World, who: CallerName) =>
  (await look(w, who, openGuideProposals, { request: null, after: null, limit: 50, aside: true })).items.map((one) => [
    one.id,
    one.aside?.reason,
    one.taken?.by,
  ]);
/** One whose words the assistant wrote, a second after the last. */
const sent = async (w: World, words = SECRET, who: CallerName = "annOtherRun") => {
  w.tick(1000);
  return propose(w, who, reading("meeting_minutes", item("Quorum", words)));
};

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "to who may not see all that a run had read there is no guide proposed by it, whether its text stands or went":
    async (state) => {
      const w = await world(state);
      const first = await sent(w);
      const members = await sent(w, "Look at the roll call", "cy");
      const last = await sent(w);
      assert.deepEqual(await open(w, "bo"), [first, members, last]);
      w.blind.add(actor(w, "bo"));
      assert.deepEqual([await open(w, "ann"), await open(w, "bo")], [[first, members, last], [members]]);
      /** Each act and position by which Bo might learn of one: as one that nobody holds. */
      const unknown = async (proposal: typeof first) => {
        await refuses(w, "bo", acceptGuideProposal, { proposal, taken: AS_PROPOSED }, "proposal_unknown");
        await refuses(w, "bo", setAsideGuideProposal, { proposal, reason: null }, "proposal_unknown");
        await refuses(w, "bo", expungeGuideWords, { item: { proposal }, ground: UNLAWFUL }, "proposal_unknown");
        const after = { request: null, after: proposal, limit: 9 };
        refusedWith(await ask(w, "bo", openGuideProposals, after), "position_malformed");
      };
      await unknown(first);
      // Why it was set aside may quote it. Whoever sees all of it reads the reason.
      await act(w, "ann", setAsideGuideProposal, { proposal: first, reason: `Not ${SECRET}.` });
      assert.deepEqual(await apart(w, "cy"), [[first, `Not ${SECRET}.`, undefined]]);
      assert.deepEqual(await apart(w, "bo"), []);
      await act(w, "ann", expungeGuideWords, { item: { proposal: first }, ground: UNLAWFUL });
      await unknown(first);
      // Who may see all of it is told that there is nothing left of it.
      const again = { item: { proposal: first }, ground: UNLAWFUL };
      await refuses(w, "cy", expungeGuideWords, again, "nothing_to_expunge");
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member took with every word left as it was is theirs, and what they changed stays the AI's": async (
    state,
  ) => {
    const w = await world(state);
    const [whole, left, changed] = [await sent(w), await sent(w), await sent(w)];
    for (const proposal of [whole, left, changed])
      await act(w, "cy", setAsideGuideProposal, { proposal, reason: "Not yet." });
    w.blind.add(actor(w, "bo"));
    assert.deepEqual(await apart(w, "bo"), []);
    const as = (label: string) => ({ body: reading("meeting_minutes", item(label, SECRET)), basedOn: null });
    const take = async (proposal: typeof whole, label: string | null) => {
      const taken = label === null ? AS_PROPOSED : ({ uptake: "edited", content: as(label) } as const);
      return (await act(w, "ann", acceptGuideProposal, { proposal, taken })).id;
    };
    const guides = [await take(whole, null), await take(left, "Quorum"), await take(changed, "Who came")];
    // Why another set it aside is judged as the AI's words are, whoever took it up.
    assert.deepEqual(await apart(w, "bo"), [
      [whole, null, "ann"],
      [left, null, "ann"],
    ]);
    assert.deepEqual((await apart(w, "cy")).length, 3);
    // Every member reads the guide, which names the proposal; that the AI's own text is held still is told with the text.
    const gone = async (guide: string) =>
      (await act(w, "bo", expungeGuideWords, { item: { guide }, ground: UNLAWFUL })).remains;
    assert.deepEqual([await gone(String(guides[1])), await gone(String(guides[2]))], [{ proposal: left }, null]);
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run proposed from an instant on goes for good once something it had read is expunged, but what a member took":
    async (state) => {
      let stands: boolean | null = true;
      const w = await world(state, { holds: async () => stands });
      const before = await sent(w, "It read little by then");
      w.tick(1000);
      const from = new Date(START + 2000).toISOString() as Instant;
      const openOne = await sent(w);
      const aside = await sent(w);
      const taken = await sent(w, "Look for who was present");
      const changed = await sent(w);
      const own = await sent(w, "A member's words", "cy");
      await act(w, "ann", setAsideGuideProposal, { proposal: aside, reason: `Not ${SECRET}.` });
      await act(w, "ann", setAsideGuideProposal, { proposal: taken, reason: `Nor ${SECRET}.` });
      const { id } = await act(w, "ann", acceptGuideProposal, { proposal: taken, taken: AS_PROPOSED });
      const content = { body: reading("meeting_minutes", item("Who came", "Look for names")), basedOn: null };
      await act(w, "ann", acceptGuideProposal, { proposal: changed, taken: { uptake: "edited", content } });

      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forgets({ by: "ai-1", from }, { ground: { ground }, by: actor(w, "ann") });
      const told = () => guideWordsExpungedUnderHold(w.guides, null, 10);
      refusedWith(await forgotten("confidential"), "hold_in_place");
      stands = null;
      refusedWith(await forgotten("confidential"), "hold_unknown");
      assert.deepEqual([await open(w, "ann"), told().expunged], [[before, openOne, own], []]);
      stands = true;
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      assert.equal(holdsText(w, SECRET), false);
      assert.deepEqual(await open(w, "ann"), [before, own]);
      assert.deepEqual(await apart(w, "ann"), [[taken, null, "ann"]]);
      assert.notEqual(given(await look(w, "bo", readGuide, { guide: id })).guide.body, null);
      const lines = told().expunged.map(({ project, over, ground, by, hold }) => [project, over, ground, by, hold]);
      assert.deepEqual(lines, [[null, null, "unlawful_to_hold", "ann", "in_place"]]);
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
      assert.equal(told().expunged.length, 1);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state) => {
      // The hold is on something else than the project that the run was over.
      let isElsewhere = true;
      const w = await world(state, { holds: async (over) => isElsewhere && over.form === "whole" });
      const [ais, theirs, quoted] = [
        await sent(w, SECRET, "annRun"),
        await sent(w, "Look for who was present", "annRun"),
        await sent(w, "Look for who was late", "annRun"),
      ];
      await act(w, "ann", setAsideGuideProposal, { proposal: quoted, reason: "The mayor was late." });
      for (const proposal of [theirs, quoted])
        await act(w, "ann", acceptGuideProposal, { proposal, taken: AS_PROPOSED });
      const removal = (proposal: typeof ais) => ({ item: { proposal }, ground: { ground: "confidential" } }) as const;
      for (const proposal of [ais, quoted])
        await refuses(w, "ann", expungeGuideWords, removal(proposal), "hold_in_place");
      await act(w, "ann", expungeGuideWords, removal(theirs));
      // Where the AI's words are kept from her, what is hers goes, her own reason too.
      w.blind.add(actor(w, "ann"));
      await act(w, "ann", expungeGuideWords, removal(quoted));
      assert.deepEqual([holdsText(w, "The mayor was late."), holdsText(w, SECRET)], [false, true]);
      // As of one that was never there: the hold on the whole team stands of any.
      await refuses(w, "ann", expungeGuideWords, removal(ais), "proposal_unknown", "hold_in_place");
      w.blind.clear();
      isElsewhere = false;
      await act(w, "ann", expungeGuideWords, removal(ais));
      assert.equal(holdsText(w, SECRET), false);
    },
});

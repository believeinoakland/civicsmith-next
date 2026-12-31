// An AI's own words in what it proposes for a draft: told to whoever may see all that its run had read, and gone for good
// once something of that is. Bo has joined the project and may not see all that the runs had read; Ann and Dee may.
import assert from "node:assert/strict";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { newCase, publish } from "./editions.ts";
import { type CallerName, id, MINE, says, TIPS, value, type World, world } from "./support.ts";
import { actor, at } from "./world.ts";

const AS_PROPOSED = { uptake: "as_proposed" } as const;
const account = (draft: string, text: string, cites: readonly object[] = [], project: string = TIPS) => ({
  ...{ project, draft, is: "account", framing: "in_time" },
  sentences: [says(text, { as: "fact", cites })],
});
/** Flags the first sentence of the account as it stands. */
const flags = async (w: World, draft: string, why: string) => {
  const { stamp } = (await w.shown(draft)).parts.account;
  return { project: TIPS, draft, is: "flags", over: stamp, flags: [{ sentence: 0, why }] };
};
const sent = async (w: World, who: CallerName, proposal: object) =>
  String((await w.done(who, C.proposeDrafting, { request: null, proposal } as never)).proposal);
/** What is told of each proposal: its id, its words, and of one set aside why it was. */
const told = async (w: World, who: CallerName, given: object = {}) => {
  const asked = { project: TIPS, request: null, after: null, limit: 50, ...given } as never;
  return (await w.done(who, C.openDraftings, asked)).map(({ id, proposal, aside }) => [
    ...[String(id), proposal.is === "flags" ? proposal.flags[0]?.why : proposal.sentences[0]?.text],
    ...(aside === undefined ? [] : [aside.reason]),
  ]);
};
const setAside = (w: World, who: CallerName, proposal: string, reason: string) =>
  w.ask(who, C.setDraftingAside, { project: TIPS, proposal, reason } as never);
async function take(w: World, who: CallerName, draft: string, proposal: string, taken: object) {
  const over = (await w.shown(draft)).parts.account.stamp;
  const answer = await w.ask(who, C.takeUpDrafting, { project: TIPS, proposal, taken, over } as never);
  return answer.ok ? "taken" : answer.code;
}

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "sentences that an AI wrote are told only to whoever may see all that its run had read, and a flag without its why to others":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      await w.write(draft, { account: [says("It was leased.", { as: "fact" })] });
      const drafted = await sent(w, "run", account(draft, "It was leased by zanzibar."));
      const flagged = await sent(w, "run", await flags(w, draft, "Zanzibar signed it."));
      const silent = await sent(w, "run", await flags(w, draft, ""));
      const own = await sent(w, "dee", await flags(w, draft, "The clerk says otherwise."));
      const all = [
        [drafted, "It was leased by zanzibar."],
        [flagged, "Zanzibar signed it."],
        [silent, ""],
        [own, "The clerk says otherwise."],
      ];
      assert.deepEqual(await told(w, "bo"), all);

      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "ann"), all);
      const others = [
        [flagged, ""],
        [silent, ""],
        [own, "The clerk says otherwise."],
      ];
      assert.deepEqual(await told(w, "bo"), others);
      // One he isn't told of is as one never held, wherever he names it.
      assert.deepEqual(await told(w, "bo", { after: drafted }), others);
      assert.deepEqual(await told(w, "bo", { after: flagged }), others.slice(1));
      assert.equal(await take(w, "bo", draft, drafted, AS_PROPOSED), "drafting_unknown");
      assert.deepEqual(await setAside(w, "bo", drafted, "No."), { ok: false, code: "drafting_unknown" });
      const nothing = { code: "nothing_there", place: 0 };
      assert.deepEqual(await w.takeOut(draft, [{ at: "proposal", proposal: drafted }]), nothing);

      // Why it was set aside may quote the AI: Bo isn't told Ann's reason, and Ann goes on reading it.
      assert.equal((await setAside(w, "ann", flagged, "Zanzibar did sign.")).ok, true);
      assert.deepEqual(await told(w, "ann", { aside: true }), [[flagged, "Zanzibar signed it.", "Zanzibar did sign."]]);
      assert.deepEqual(await told(w, "bo", { aside: true }), [[flagged, "", null]]);
      // Nor can he remove words that he isn't told; that the AI gave none is told from that by nothing.
      for (const proposal of [flagged, silent])
        assert.deepEqual(await w.takeOut(draft, [{ at: "proposal", proposal }]), nothing);
      // His own he reads, though the words it is about are kept from him.
      assert.equal((await setAside(w, "bo", silent, "It says nothing.")).ok, true);
      assert.deepEqual((await told(w, "bo", { aside: true }))[1], [silent, "", "It says nothing."]);
      assert.equal(await w.takeOut(draft, [{ at: "proposal", proposal: silent }]), "gone");
      assert.deepEqual(await told(w, "bo", { aside: true }), [[flagged, "", null]]);
      assert.equal(await w.takeOut(draft, [{ at: "proposal", proposal: flagged }], "unlawful_to_hold", "ann"), "gone");
      assert.deepEqual(await told(w, "bo", { aside: true }), []);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "sentences set aside and taken up later are the member's as far as they left them, and the AI's where they changed one":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const reason = "Not yet.";
      const held = async (text: string, cites: readonly object[] = []) => {
        const proposal = await sent(w, "run", account(draft, text, cites));
        assert.equal((await setAside(w, "ann", proposal, reason)).ok, true);
        return proposal;
      };
      const [whole, cited, changed] = [
        await held("It was leased."),
        await held("Nobody voted."),
        await held("Zanzibar signed."),
      ];
      const level = [{ to: "level", level: "content" }];
      const edited = (text: string, cites: readonly object[] = []) => ({
        uptake: "edited",
        content: account(draft, text, cites),
      });
      assert.equal(await take(w, "dee", draft, whole, AS_PROPOSED), "taken");
      assert.equal(await take(w, "dee", draft, cited, edited("Nobody voted.", level)), "taken");
      assert.equal(await take(w, "dee", draft, changed, edited("Somebody signed.")), "taken");
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", { aside: true }), [
        [whole, "It was leased.", null],
        [cited, "Nobody voted.", null],
      ]);
      assert.deepEqual(await told(w, "ann", { aside: true }), [
        [whole, "It was leased.", reason],
        [cited, "Nobody voted.", reason],
        [changed, "Zanzibar signed.", reason],
      ]);
      // What she wrote is hers, and stands in the draft for everybody who sees it.
      assert.equal((await w.shown(draft)).parts.account.words?.[0]?.text, "Somebody signed.");
      // Once it names something gone, Bo can't remove it, since he isn't told why Ann had set it aside.
      const lost = await held("It was added up.", [{ to: "calculation", calculation: "CALC-GONE" }]);
      assert.equal(await take(w, "dee", draft, lost, AS_PROPOSED), "taken");
      w.copies.gone.add("CALC-GONE");
      const sweep = (who: CallerName) => w.takeOut(draft, [{ at: "proposals_of_gone" }], "unlawful_to_hold", who);
      assert.deepEqual(await sweep("bo"), { code: "nothing_there", place: 0 });
      assert.equal(await sweep("ann"), "gone");
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const before = await sent(w, "run", account(draft, "It read little by then."));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      const [taken, changed, aside] = [
        await sent(w, "run", account(draft, "It was leased.")),
        await sent(w, "run", account(draft, "It was leased by zanzibar.")),
        await sent(w, "run", account(draft, "Then zanzibar signed.")),
      ];
      assert.equal((await setAside(w, "ann", taken, "Not zanzibar.")).ok, true);
      assert.equal(await take(w, "dee", draft, taken, AS_PROPOSED), "taken");
      const content = account(draft, "They leased it.");
      assert.equal(await take(w, "dee", draft, changed, { uptake: "edited", content }), "taken");
      assert.equal((await setAside(w, "ann", aside, "Not zanzibar.")).ok, true);
      await sent(w, "run", account(draft, "At last zanzibar paid."));
      const flagged = await sent(w, "run", await flags(w, draft, "Zanzibar leased it."));
      // A run of the same name in another project had read it too.
      const other = await w.start({ project: MINE }, "ann");
      const elsewhere = await sent(w, "hidden", account(other, "So zanzibar was hidden.", [], MINE));

      const forget = (ground: "confidential" | "unlawful_to_hold") =>
        w.forgets()({ by: "ai-1", from }, { ground: { ground } satisfies ExpungeGround, by: actor("ann") });
      w.here.hold = true;
      assert.deepEqual(await forget("confidential"), { ok: false, code: "hold_in_place" });
      assert.equal((await told(w, "ann")).length, 3);
      assert.deepEqual(await forget("unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(await told(w, "ann"), [
        [before, "It read little by then."],
        [flagged, ""],
      ]);
      assert.deepEqual(await told(w, "ann", { aside: true }), [[taken, "It was leased.", null]]);
      assert.deepEqual(await told(w, "ann", { project: MINE }), []);
      assert.deepEqual(await told(w, "ann", { project: MINE, after: elsewhere }), []);
      assert.equal((await w.shown(draft)).parts.account.words?.[0]?.text, "They leased it.");
      const { sql } = state.storage;
      for (const { name } of sql.exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%case_drafts%'",
      )) {
        const rows = JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray());
        assert.ok(!rows.toLowerCase().includes("zanzibar"), String(name));
      }

      // One line for each proposal that lost words, for the package that keeps the holds.
      const feed = (project: typeof TIPS, after: number | null) =>
        C.draftingWordsExpungedUnderHold(w.caseDrafts, project, after, 50);
      const { expunged, next } = feed(TIPS, null);
      assert.deepEqual([expunged.length, feed(MINE, null).expunged.length], [5, 1]);
      for (const { over, ground, by, hold } of expunged)
        assert.deepEqual([over, ground, by, hold], [null, "unlawful_to_hold", "ann", "in_place"]);
      assert.deepEqual(feed(TIPS, next), { expunged: [], next });
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forget("unlawful_to_hold"), { ok: true, value: false });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "by an answer for the project alone what is confidential of a member's goes, and an AI's words stay, untold": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    await w.write(draft, { account: [says("It was leased.", { as: "fact" })] });
    const flagged = await sent(w, "run", await flags(w, draft, "Zanzibar signed it."));
    assert.equal((await setAside(w, "bo", flagged, "It came late.")).ok, true);
    const place = [{ at: "proposal", proposal: flagged }] as const;
    const removes = (who: CallerName) => w.takeOut(draft, place, "confidential", who);
    assert.deepEqual(await removes("ann"), { code: "hold_unknown" });
    w.here.blind.add("bo");
    // Bo is told his own reason alone, which goes; a second time he finds nothing, and Ann reads the rest.
    assert.deepEqual([await removes("bo"), await removes("bo")], ["gone", { code: "nothing_there", place: 0 }]);
    assert.deepEqual(await told(w, "bo", { aside: true }), [], "nothing tells him that something stays");
    assert.deepEqual(await told(w, "ann", { aside: true }), [[flagged, "Zanzibar signed it.", null]]);
    assert.equal(await w.takeOut(draft, place, "unlawful_to_hold", "ann"), "gone");
    assert.deepEqual(await told(w, "ann", { aside: true }), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "what an AI flagged on an account that goes by such an answer stays, and nothing tells whoever may not read it":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      await w.write(draft, { account: [says("It was leased.", { as: "fact" })] });
      await sent(w, "run", await flags(w, draft, "Zanzibar signed it."));
      const aside = await sent(w, "run", await flags(w, draft, "Zanzibar again."));
      const his = await sent(w, "run", await flags(w, draft, "Zanzibar once more."));
      await sent(w, "run", await flags(w, draft, ""));
      assert.equal((await setAside(w, "ann", aside, "Not zanzibar.")).ok, true);
      assert.equal((await setAside(w, "bo", his, "He signed nothing.")).ok, true);
      const as = { case: newCase(w), edition: 1 };
      value(await w.name(draft, as));
      const question = await w.question("Was it put to a vote?");
      await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
      value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as));
      w.here.blind.add("bo");
      const place = [{ at: "part", part: "account" }] as const;
      assert.deepEqual(await w.takeOut(draft, place, "confidential", "ann"), { code: "hold_unknown" });
      assert.equal(await w.takeOut(draft, place, "confidential", "bo"), "gone");
      // He finds what he would have found had all of it gone; Ann reads on what was set aside, but for his own reason.
      assert.deepEqual([await told(w, "bo"), await told(w, "bo", { aside: true })], [[], []]);
      assert.deepEqual(await told(w, "ann", { aside: true }), [
        [aside, "Zanzibar again.", "Not zanzibar."],
        [his, "Zanzibar once more.", null],
      ]);
      // Once something that the run had read is expunged they go whole, as they would have with the account.
      const ground = { ground: "unlawful_to_hold" } as const satisfies ExpungeGround;
      const forgotten = await w.forgets()({ by: "ai-1", from: at(0) }, { ground, by: actor("ann") });
      assert.deepEqual([forgotten, await told(w, "ann", { aside: true })], [{ ok: true, value: true }, []]);
    },
});

// An AI's notes and open questions in a comparison: told to whoever may see all that its run had read, and gone for good
// once something of that is. Bo sees all that the comparison names and not all that the run had read; Ann does.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import {
  beginDetermination,
  type ComparisonProposal,
  comparisonWordsExpungedUnderHold,
  DETERMINATIONS_PACKAGE,
  expungeFromDeterminations,
  openComparisons,
  proposeComparison,
  setComparisonAside,
} from "../../contract.ts";
import { forgets, runsOf } from "./runs.ts";
import { adopts, day, entity, event, finding, norm, stating } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's notes and questions in a comparison are told by all that its run had read, drawn on or not, and go with that":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Port Ellery Board");
      const its = await norm(w, "LP 101");
      await adopts(w, its, office);
      const act = await event(w, day("2024-06-03"));
      const did = { piece: await passage(w, (await bring(w, "The minutes: the lease was signed.")).document) };
      const requires = await passage(w, its.document, 0);
      const comparing = (note: string, ...unanswered: readonly string[]): ComparisonProposal => ({
        ...{ project: TIPS, event: act, office, unanswered },
        norms: [
          {
            ...{ norm: its.norm, portion: null, found: [] },
            rows: [{ requires, did, reading: "open", note: { words: note, drafted: null } }],
          },
        ],
      });
      const sent = async (who: Who, proposal: ComparisonProposal) =>
        (await w.done(who, proposeComparison, { request: null, proposal })).proposal ?? assert.fail("it is held");
      const [first, second, silent] = [
        await sent(aiIn(TIPS), comparing("It says zanzibar.", "Was zanzibar told?")),
        await sent(aiIn(TIPS), comparing("Again zanzibar.")),
        await sent(aiIn(TIPS), comparing("", "")),
      ];
      const own = await sent("bo", comparing("It was signed.", "Who signed it?"));
      const proposal = comparing("");
      assert.equal(await w.refused("bo", proposeComparison, { request: null, proposal }), "text_malformed");
      /** Of each comparison the notes on its rows, what it leaves unanswered, and why it was set aside. */
      const told = async (who: Who, aside = false) =>
        (await w.done(who, openComparisons, { request: null, after: null, limit: 9, aside })).map((one) => [
          ...[one.id, one.proposal.norms.flatMap(({ rows }) => rows.map(({ note }) => note?.words ?? null))],
          ...[one.proposal.unanswered, one.aside?.reason ?? null],
        ]);
      const others = [
        [silent, [null], [], null],
        [own, ["It was signed."], ["Who signed it?"], null],
      ];
      const none = (id: string) => [id, [null], [], null];

      runsOf(w).seesAll = (caller) => caller !== "bo";
      const whole = [first, ["It says zanzibar."], ["Was zanzibar told?"], null];
      assert.deepEqual(await told("ann"), [whole, [second, ["Again zanzibar."], [], null], ...others]);
      assert.deepEqual(await told("bo"), [none(first), none(second), ...others]);
      await w.done("ann", setComparisonAside, { proposal: first, reason: "Not zanzibar." });
      const quoted = [...whole.slice(0, 3), "Not zanzibar."];
      assert.deepEqual([await told("ann", true), await told("bo", true)], [[quoted], [none(first)]]);

      // A determination that draws on one takes none of its words, which stay the AI's.
      const found = await finding(w);
      const rests = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const by = await stating(w, { event: act, office, findings: [rests], norms: [its] });
      await w.done("ann", beginDetermination, { project: TIPS, ...by, comparison: first });
      assert.deepEqual([await told("ann", true), await told("bo", true)], [[quoted], [none(first)]]);

      w.here.hold = true;
      const kept = await forgets(w, at(0), "confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual(await forgets(w, at(0), "unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, "zanzibar"), []);
      assert.deepEqual([await told("ann", true), await told("ann")], [[none(first)], [none(second), ...others]]);
      const { expunged, next } = comparisonWordsExpungedUnderHold(determinationsOf(w), null, 9);
      assert.deepEqual(
        expunged.map(({ over, ground, by: who, hold }) => [over, ground, who, hold]),
        Array.from({ length: 2 }, () => [null, "unlawful_to_hold", "ann", "in_place"]),
      );
      assert.deepEqual(comparisonWordsExpungedUnderHold(determinationsOf(w), next, 9).expunged, []);
      assert.deepEqual(await forgets(w, at(0), "unlawful_to_hold"), { ok: true, value: false });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's comparison that a member removes as confidential is kept while a hold stands anywhere in the team, and a member's goes":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Port Ellery Board");
      const its = await norm(w, "LP 101");
      await adopts(w, its, office);
      const act = await event(w, day("2024-06-03"));
      const did = { piece: await passage(w, (await bring(w, "The minutes: the lease was signed.")).document) };
      const requires = await passage(w, its.document, 0);
      const sent = async (who: Who, words: string) => {
        const rows = [{ requires, did, reading: "open", note: { words, drafted: null } }] as const;
        const norms = [{ norm: its.norm, portion: null, found: [], rows }];
        const proposal = { project: TIPS, event: act, office, unanswered: [], norms };
        return (
          (await w.done(who, proposeComparison, { request: null, proposal })).proposal ?? assert.fail("it is held")
        );
      };
      const byAi = await sent(aiIn(TIPS), "It says zanzibar.");
      const own = await sent("bo", "It was signed.");
      await w.done("bo", setComparisonAside, { proposal: byAi, reason: "It came late." });
      runsOf(w).seesAll = (caller) => caller !== "bo";
      const removes = (who: Who, comparison: string, ground: "confidential" | "unlawful_to_hold" = "confidential") =>
        w.refused(who, expungeFromDeterminations, {
          ...{ what: [{ comparison }], ground: { ground }, reason: "It is secret." },
        });
      const kept = (...says: readonly string[]) => says.map((one) => w.keeps(DETERMINATIONS_PACKAGE, one).length > 0);

      w.here.hold = "elsewhere";
      assert.equal(await removes("ann", byAi), "hold_in_place");
      assert.equal(await removes("ann", own), "accepted");
      // Bo is told his own reason alone, and nothing says that there is more.
      assert.deepEqual([await removes("bo", byAi), await removes("bo", byAi)], ["accepted", "nothing_there"]);
      assert.deepEqual(kept("It was signed.", "It came late.", "zanzibar"), [false, false, true]);
      // On another ground it goes, and whoever placed the hold is told.
      assert.equal(await removes("ann", byAi, "unlawful_to_hold"), "accepted");
      assert.deepEqual(kept("zanzibar"), [false]);
      const { expunged } = comparisonWordsExpungedUnderHold(determinationsOf(w), null, 9);
      assert.deepEqual(
        expunged.map(({ over, ground, hold }) => [over, ground, hold]),
        [[null, "unlawful_to_hold", "in_place"]],
      );
    },
});

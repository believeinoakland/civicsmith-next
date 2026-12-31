// An AI's own words in an account that it suggests: told to whoever may see all that its run had read, and gone for good
// once something of that is. Bo, once blind, may not see all of it; Ann may.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { questionHistory } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptSuggestedVersion,
  CITING_PACKAGE,
  expungeFromQuestion,
  openSuggestedVersions,
  questionsExpungedUnderHold,
  readVersion,
  sayWhetherAgainst,
  setAsideSuggestedVersion,
  suggestionsAgainst,
  suggestVersion,
  type VersionProposal,
  versionsOf,
  writeVersion,
} from "../../contract.ts";
import { TABLES } from "../../src/tables.ts";
import { asked, cited, paragraph, proposed, type World, writing } from "./support.ts";
import { MINE, TIPS, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const AS_PROPOSED = { uptake: "as_proposed" } as const;
const legsOn = (document: string, note: string | null): VersionProposal["legs"] => [
  { rests: { document, place: paragraph(1) }, role: "supports", note, limited: false },
];
/** Has the assistant or Ann suggest an account, and answers its proposal's id. */
const suggested = async (w: World, who: "ai" | "ann", ...account: Parameters<typeof proposed>) =>
  (await w.done(who, suggestVersion, proposed(...account))).proposal ?? assert.fail("it was not held");
/** What a caller is told of each suggested for a question, in the order of their names: its name, its leg's note, and of
 *  one set aside why it was. */
const told = async (w: World, who: "ann" | "bo", question: string, aside = false) =>
  (await w.done(who, openSuggestedVersions, { question, request: null, after: null, limit: 50, aside }))
    .map((one) => [
      ...[one.proposal.name, one.proposal.legs[0]?.note ?? null],
      ...(one.aside === undefined ? [] : [one.aside.reason]),
    ])
    .sort((one, other) => String(one[0]).localeCompare(String(other[0])));

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "an account that an AI suggests is there only for whoever may see all that its run had read, and so are what was done to it and its removal":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const theirs = await suggested(w, "ai", question, legsOn(document, "Zanzibar wrote it."), { name: "A" });
      await suggested(w, "ai", question, legsOn(document, ""), { name: "B" });
      const own = await suggested(w, "ann", question, legsOn(document, "It says so."), { name: "C" });
      const all = [
        ["A", "Zanzibar wrote it."],
        ["B", null],
        ["C", "It says so."],
      ];
      assert.deepEqual(await told(w, "bo", question), all);

      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "ann", question), all);
      assert.deepEqual(await told(w, "bo", question), [["C", "It says so."]]);
      const { items } = await w.done("bo", versionsOf, { question, after: null, limit: 10 });
      assert.deepEqual(
        items.map(({ name }) => name),
        ["C"],
      );
      assert.equal(await w.refused("bo", readVersion, { question, version: theirs }), "version_unknown");
      const taking = { proposal: theirs, taken: AS_PROPOSED };
      assert.equal(await w.refused("bo", acceptSuggestedVersion, taking), "suggestion_unknown");
      const declined = { proposal: theirs, reason: "Zanzibar did not." };
      assert.equal(await w.refused("bo", setAsideSuggestedVersion, declined), "suggestion_unknown");

      await w.done("ann", setAsideSuggestedVersion, declined);
      await w.done("ann", setAsideSuggestedVersion, { proposal: own, reason: "It is another's." });
      assert.deepEqual(await told(w, "bo", question, true), [["C", "It says so.", "It is another's."]]);
      const history = async (who: "ann" | "bo") =>
        (await w.done(who, questionHistory, { question, after: null, limit: 10 })).items.map(({ did }) => did);
      const his = ["suggestion_set_aside", "asked"];
      assert.deepEqual([await history("bo"), await history("ann")], [his, ["suggestion_set_aside", ...his]]);

      // Whoever isn't told of it can't remove it by its id, nor learn that somebody did.
      const removing = async () => ({
        question,
        seen: (await w.read(question)).seen,
        places: [{ at: "version", version: theirs }] as const,
        ground: { ground: "unlawful_to_hold" } as const,
        reason: "It may not be held.",
      });
      assert.equal(await w.refused("bo", expungeFromQuestion, await removing()), `nothing_there, version ${theirs}`);
      await w.done("ann", expungeFromQuestion, await removing());
      assert.deepEqual(await history("bo"), his);
      assert.deepEqual(await history("ann"), ["expunged", "suggestion_set_aside", ...his]);
      w.here.blind.add("ann");
      assert.equal((await history("ann"))[0], "expunged", "whoever did it goes on reading that");
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member took as it was suggested, or left as it was in an edit, is theirs, and what they changed the AI's":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const legs = legsOn(document, "Zanzibar wrote it.");
      const reason = "Not yet.";
      const taken = async (
        name: string,
        uptake: Parameters<typeof proposed>[2] | null,
        note = "Zanzibar wrote it.",
      ) => {
        const proposal = await suggested(w, "ai", question, legs, { name });
        await w.done("ann", setAsideSuggestedVersion, { proposal, reason });
        const { proposal: content } = proposed(question, legsOn(document, note), { name, ...uptake });
        const as = uptake === null ? AS_PROPOSED : ({ uptake: "edited", content } as const);
        await w.done("ann", acceptSuggestedVersion, { proposal, taken: as });
      };
      await taken("A", null);
      await taken("B", {}, "The clerk wrote it.");
      await taken("C", { claim: "The port was billed twice." });
      // Bo doesn't see what the leg of the last rests on in Ann's edit, so the note that she left there isn't told him as hers.
      const secret = await w.document(`${LETTER}\n\nThey told me so.`, { limitedTo: [MINE] });
      await taken("D", { legs: legsOn(secret, "Zanzibar wrote it.").map((leg) => ({ ...leg, limited: true })) });
      const all = ["A", "B", "C", "D"].map((name) => [name, "Zanzibar wrote it.", reason]);
      assert.deepEqual(await told(w, "bo", question, true), all);
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", question, true), [
        ["A", "Zanzibar wrote it.", null],
        ["B", null, null],
        ["D", null, null],
      ]);
      assert.deepEqual(await told(w, "ann", question, true), all);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run suggested from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const plain = legsOn(document, "It says so.");
      const zanzibar = legsOn(document, "Zanzibar wrote it.");
      await suggested(w, "ai", question, plain, { name: "Before" });
      // Whatever is suggested next is so a second later.
      const from = instantAt(w.clock.now() + 1000, "millisecond");
      await suggested(w, "ai", question, zanzibar, { name: "Open" });
      const aside = await suggested(w, "ai", question, zanzibar, { name: "Aside" });
      const taken = await suggested(w, "ai", question, plain, { name: "Taken" });
      await suggested(w, "ann", question, plain, { name: "Own" });
      for (const proposal of [aside, taken])
        await w.done("ann", setAsideSuggestedVersion, { proposal, reason: "Zanzibar did not." });
      await w.done("ann", acceptSuggestedVersion, { proposal: taken, taken: AS_PROPOSED });

      const { caller: by } = await w.as("ann");
      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forgetterOf(CITING_PACKAGE)({ by: "ai-1", from }, { ground: { ground }, by });
      w.here.hold = true;
      const kept = await forgotten("confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.equal((await told(w, "ann", question)).length, 3);
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(await told(w, "ann", question), [
        ["Before", "It says so."],
        ["Own", "It says so."],
      ]);
      assert.deepEqual(await told(w, "ann", question, true), [["Taken", "It says so.", null]]);
      assert.equal(JSON.stringify(TABLES.map(w.rows)).includes("Zanzibar"), false);
      assert.deepEqual(
        (await w.read(question)).versions.map(({ name }) => name),
        ["Taken"],
      );

      const { expunged } = questionsExpungedUnderHold(w.citing, null, 10);
      assert.deepEqual(
        expunged.map((one) => [one.question, one.ground, one.by, one.hold]),
        [[question, "unlawful_to_hold", "ann", "in_place"]],
      );
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const zanzibar = legsOn(document, "Zanzibar wrote it.");
      const open = await suggested(w, "ai", question, zanzibar, { name: "Open" });
      const taken = await suggested(w, "ai", question, zanzibar, { name: "Taken" });
      await w.done("ann", setAsideSuggestedVersion, { proposal: taken, reason: null });
      const { proposal: content } = proposed(question, legsOn(document, "The clerk wrote it."), { name: "Taken" });
      await w.done("ann", acceptSuggestedVersion, { proposal: taken, taken: { uptake: "edited", content } });
      const own = await suggested(w, "ann", question, legsOn(document, "The mayor wrote it."), { name: "Own" });

      const removesAs = async (who: "ann" | "bo", ...versions: readonly string[]) =>
        w.refused(who, expungeFromQuestion, {
          ...{ question, seen: (await w.read(question)).seen, reason: "It is secret." },
          places: versions.map((version) => ({ at: "version", version }) as const),
          ground: { ground: "confidential" },
        });
      const removes = (...versions: readonly string[]) => removesAs("ann", ...versions);
      const kept = (...says: readonly string[]) => says.map((one) => JSON.stringify(TABLES.map(w.rows)).includes(one));
      w.here.hold = "elsewhere";
      assert.equal(await removes(open), "hold_in_place");
      assert.equal(await removes(own), "accepted");
      // What she made hers would go with her version; the note that she changed is the AI's, and stays. She is told it, so
      // she is refused, and Bo isn't told that there is any.
      assert.equal(await removes("Taken"), "hold_in_place");
      w.here.blind.add("bo");
      assert.equal(await removesAs("bo", "Taken"), "accepted");
      assert.deepEqual(kept("The mayor", "Taken", "Zanzibar"), [false, false, true]);
      assert.deepEqual(await told(w, "ann", question), [["Open", "Zanzibar wrote it."]]);
      assert.deepEqual(await told(w, "ann", question, true), [["", "Zanzibar wrote it.", null]]);
      assert.deepEqual(await told(w, "bo", question, true), [], "nothing tells him that something stays");
      w.here.hold = false;
      assert.equal(await removes(open), "accepted");
      assert.equal(await removes(), "accepted");
      assert.deepEqual(kept("Zanzibar"), [false]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "an account that a member took in part, removed by its proposal's id by whoever isn't told its notes, leaves them to a hold elsewhere":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const [supports] = legsOn(document, "Zanzibar wrote it.");
      assert.ok(supports !== undefined);
      const against = { ...supports, rests: { document, place: paragraph(0) }, role: "cuts_against" } as const;
      const proposal = await suggested(w, "ai", question, [supports, against], { name: "Part" });
      const { proposal: content } = proposed(question, legsOn(document, "The clerk wrote it."), { name: "Part" });
      await w.done("ann", acceptSuggestedVersion, { proposal, taken: { uptake: "edited", content } });
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", question), [["Part", null]]);

      const removes = async (who: "ann" | "bo", ...versions: readonly string[]) =>
        w.refused(who, expungeFromQuestion, {
          ...{ question, seen: (await w.read(question)).seen, reason: "It is secret." },
          places: versions.map((version) => ({ at: "version", version }) as const),
          ground: { ground: "confidential" },
        });
      const isKept = () => JSON.stringify(TABLES.map(w.rows)).includes("Zanzibar");
      w.here.hold = "elsewhere";
      assert.equal(await removes("ann", proposal), "hold_in_place");
      assert.equal(await removes("bo", proposal), "accepted");
      assert.deepEqual([await told(w, "bo", question), isKept()], [[], true]);
      assert.equal(await removes("bo", proposal), `nothing_there, version ${proposal}`);
      w.here.hold = false;
      assert.equal(await removes("ann"), "accepted");
      assert.equal(isKept(), false);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "why a member set an AI's account aside themselves goes with the version that they expunge, they still read that they did, and it counts no more":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const ours = await cited(w, question, { document, place: paragraph(1) });
      await w.done("ann", writeVersion, await writing(w, question, "Ours", [ours]));
      const given = { name: "Taken", claim: "The port was billed twice." };
      const proposal = await suggested(w, "ai", question, legsOn(document, "Zanzibar wrote it."), given);
      await w.done("bo", setAsideSuggestedVersion, { proposal, reason: "The mayor denies it." });
      const finding = { question, version: "Ours" };
      await w.done("bo", sayWhetherAgainst, { project: TIPS, version: "Ours", proposal, against: true });
      const { proposal: content } = proposed(question, legsOn(document, "The clerk wrote it."), given);
      await w.done("ann", acceptSuggestedVersion, { proposal, taken: { uptake: "edited", content } });
      const against = async () =>
        suggestionsAgainst(w.citing, await w.as("ann"), TIPS, [finding]).flatMap(({ takenUp }) =>
          takenUp.map(({ id }) => id),
        );
      assert.deepEqual(await against(), [proposal]);
      w.here.blind.add("bo");
      w.here.hold = "elsewhere";
      await w.done("bo", expungeFromQuestion, {
        ...{ question, seen: (await w.read(question)).seen, reason: "It is secret." },
        places: [{ at: "version", version: "Taken" }],
        ground: { ground: "confidential" },
      });
      assert.deepEqual(await told(w, "bo", question, true), []);
      assert.deepEqual(await told(w, "ann", question, true), [["", "Zanzibar wrote it.", null]]);
      assert.equal(JSON.stringify(TABLES.map(w.rows)).includes("The mayor"), false);
      assert.deepEqual(await against(), [], "as one that went with its version");
      const { items } = await w.done("bo", questionHistory, { question, after: null, limit: 10 });
      const his = items.filter(({ by }) => by === "bo").map(({ did }) => did);
      assert.deepEqual(his, ["expunged", "suggestion_set_aside"]);
    },
});

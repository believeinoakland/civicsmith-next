// What may not be held, removed from a question for good, over the real packages beneath.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { actsHeld } from "@civicsmith/slice-question-keeping";
import { questionHistory } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeFromQuestion,
  questionsExpungedUnderHold,
  setAsideSuggestedVersion,
  suggestVersion,
  versionsOf,
  withdrawLeg,
  writeVersion,
} from "../../contract.ts";
import { PAIRED, SUGGESTED, TABLES, TO_INTERPRET, UNDER_HOLD } from "../../src/tables.ts";
import { type ArgsOf, asked, cited, paragraph, proposed, REASON, type World, writing } from "./support.ts";
import { MINE, TIPS, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;

type Removing = ArgsOf<typeof expungeFromQuestion>;
const removing = async (
  w: World,
  question: string,
  places: Removing["places"],
  given: Partial<Removing> = {},
): Promise<Removing> => ({
  question,
  seen: (await w.read(question)).seen,
  places,
  ground: UNLAWFUL,
  reason: REASON,
  ...given,
});
const reword = async (w: World, question: string, words: string) => {
  const { seen } = await w.read(question);
  await w.done("ann", rewordQuestion, { question, seen, words, reason: REASON, acknowledged: [], drafted: null });
};
/** Whether a word stands anywhere in this package's tables. */
const keeps = (w: World, word: string): boolean =>
  TABLES.some((table) => w.rows(table).some((row) => JSON.stringify(row).includes(word)));

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "what is named goes from everywhere it stood, with every earlier state, and a line says who removed it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Did Zebulon bill the port once?");
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const version = await writing(w, question, "Zebulon One", [leg], { claim: "Zebulon billed once." });
    await w.done("ann", writeVersion, version);
    const derived = { derivedFrom: "Zebulon One", description: "What else it shows." };
    await w.done("ann", writeVersion, await writing(w, question, "Two", [leg], derived));
    const at = {
      rests: { document, place: paragraph(2) },
      role: "supports",
      note: "Zebulon.",
      limited: false,
    } as const;
    const { proposal } = await w.done("ai", suggestVersion, proposed(question, [at], { name: "Zebulon Two" }));
    const { proposal: other } = await w.done(
      "ai",
      suggestVersion,
      proposed(question, [{ ...at, note: null }], { name: "Three", derivedFrom: "Zebulon One" }),
    );
    assert.ok(proposal !== null && other !== null);
    // The leg is held by the versions alone, and its passage is still to be interpreted.
    await w.done("ann", withdrawLeg, { question, leg, reason: "Zebulon asked for it." });
    await reword(w, question, "Was the port billed once?");

    const all = [
      { at: "version", version: "Zebulon One" },
      { at: "version", version: "Two" },
      { at: "version", version: proposal },
    ] as const;
    const args = await removing(w, question, all);
    const refused = (given: Partial<Removing>) => w.refused("ann", expungeFromQuestion, { ...args, ...given });
    assert.equal(await refused({ seen: "earlier" }), "question_moved");
    assert.equal(await refused({ places: [{ at: "version", version: "None" }] }), "nothing_there, version None");
    const demand = { ground: "lawful_demand", demandKind: "a letter", demand: "of May" } as const;
    assert.equal(await refused({ ground: demand }), "demand_kind_unlisted");
    assert.equal(
      await refused({ ground: { ...demand, demandKind: "records_act_order", demand: " " } }),
      "ground_incomplete",
    );
    assert.equal(await refused({ reason: " " }), "text_malformed, field reason");
    w.here.idle.add("ann");
    assert.equal(await refused({}), "capability_missing");
    w.here.idle.clear();
    assert.equal(w.rows(SUGGESTED).length, 2, "a refusal removes nothing");

    const { seen } = await w.done("ann", expungeFromQuestion, args);
    const after = await w.read(question);
    assert.deepEqual([after.seen, after.versions], [seen, []]);
    assert.equal(keeps(w, "Zebulon"), false);
    assert.equal(JSON.stringify([after, actsHeld(w.held, after.id, null, 50)]).includes("Zebulon"), false);
    const { items } = await w.done("ann", versionsOf, { question, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ name, derivedFrom }) => [name, derivedFrom]),
      [["Three", null]],
      "one derived from a version removed is derived from none",
    );
    const [line] = actsHeld(w.held, after.id, null, 1);
    assert.deepEqual([line?.did, line?.by, line?.ground, line?.reason], ["expunged", "ann", UNLAWFUL, REASON]);
    assert.deepEqual(w.rows(UNDER_HOLD), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold what is confidential waits, and what else goes is told to whoever keeps the holds": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const at = { rests: { document, place: null }, role: "supports", note: null, limited: false } as const;
    const { proposal } = await w.done("ai", suggestVersion, proposed(question, [at]));
    assert.ok(proposal !== null);
    await w.done("ann", writeVersion, await writing(w, question, "One", [leg]));
    await w.done("ann", withdrawLeg, { question, leg, reason: REASON });
    w.put(
      sql`INSERT INTO ${PAIRED} (question, leg, document, state, at) VALUES (${question}, ${leg}, 'INFO-1', 'answered', '2026-01-01T00:00:00Z')`,
    );

    const suggested = [{ at: "version", version: proposal }] as const;
    const confidential = { ground: { ground: "confidential" } } as const;
    for (const [hold, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      w.here.hold = hold;
      for (const places of [suggested, [{ at: "version", version: "One" }]] as const)
        assert.equal(
          await w.refused("ann", expungeFromQuestion, await removing(w, question, places, confidential)),
          code,
        );
    }
    assert.deepEqual(questionsExpungedUnderHold(w.citing, null, 10), { expunged: [], next: null });

    await w.done("ann", expungeFromQuestion, await removing(w, question, suggested));
    w.here.hold = true;
    await w.done("bo", expungeFromQuestion, await removing(w, question, [{ at: "version", version: "One" }]));
    const { expunged, next } = questionsExpungedUnderHold(w.citing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.question, one.ground, one.by, one.hold]),
      [
        [question, "unlawful_to_hold", "ann", "unknown"],
        [question, "unlawful_to_hold", "bo", "in_place"],
      ],
    );
    const [first] = expunged;
    assert.deepEqual(questionsExpungedUnderHold(w.citing, first?.position ?? null, 10).expunged.length, 1);
    assert.deepEqual(questionsExpungedUnderHold(w.citing, next, 10), { expunged: [], next });
    // The leg stands among those withdrawn, so what is kept of it stays.
    assert.deepEqual([w.rows(PAIRED).length, w.rows(TO_INTERPRET).length], [1, 1]);
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "an account held to a hidden project is removed with a line that this project alone sees": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    await reword(w, question, "Was it billed once?");
    const at = { rests: { document, place: null }, role: "supports", note: null, limited: false } as const;
    const { proposal } = await w.done("ai in mine", suggestVersion, proposed(question, [at]));
    assert.ok(proposal !== null);
    const args = await removing(w, question, [{ at: "version", version: proposal }]);
    assert.equal(await w.refused("bo", expungeFromQuestion, args), `nothing_there, version ${proposal}`);
    await w.done("ann", expungeFromQuestion, args);
    assert.deepEqual(w.rows(SUGGESTED), []);
    const lines = actsHeld(w.held, question as never, null, 10);
    assert.deepEqual(
      lines.map(({ did, suggestion, words, removed }) => [did, suggestion?.over ?? null, words, removed]),
      [
        ["expunged", MINE, null, false],
        ["reworded", null, "Was the port billed once?", false],
        ["asked", null, null, false],
      ],
      "nothing else of the question went",
    );
    // With nothing named, what the question holds and shows no longer goes all the same.
    await w.done("ann", expungeFromQuestion, await removing(w, question, []));
    assert.deepEqual(
      actsHeld(w.held, question as never, null, 10).map(({ did, suggestion, words }) => [
        did,
        suggestion?.over ?? null,
        words,
      ]),
      [
        ["expunged", null, null],
        ["expunged", MINE, null],
        ["reworded", null, null],
        ["asked", null, null],
      ],
    );
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "what was done to an account on something limited is told to those alone who could see it, once it is gone too":
    async (state, env) => {
      const w = await world(state, env);
      const secret = await w.document("Told in confidence.", { limitedTo: [MINE] });
      const open = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const suggested = async (documents: readonly string[], limited: boolean) => {
        const legs = documents.map(
          (document) => ({ rests: { document, place: null }, role: "supports", note: null, limited }) as const,
        );
        const { proposal } = await w.done("ai", suggestVersion, proposed(question, legs));
        assert.ok(proposal !== null);
        return proposal;
      };
      const told = async (who: "ann" | "bo") =>
        (await w.done(who, questionHistory, { question, after: null, limit: 10 })).items.map(({ did }) => did);
      const [apart, shared] = [await suggested([secret], true), await suggested([open], false)];
      for (const proposal of [apart, shared]) await w.done("ann", setAsideSuggestedVersion, { proposal, reason: null });
      assert.deepEqual(await told("ann"), ["suggestion_set_aside", "suggestion_set_aside", "asked"]);
      assert.deepEqual(await told("bo"), ["suggestion_set_aside", "asked"]);

      const places = [apart, shared].map((version) => ({ at: "version" as const, version }));
      await w.done("ann", expungeFromQuestion, await removing(w, question, places));
      assert.deepEqual(await told("bo"), ["expunged", "suggestion_set_aside", "asked"]);
      assert.deepEqual(await told("ann"), [
        "expunged",
        "expunged",
        "suggestion_set_aside",
        "suggestion_set_aside",
        "asked",
      ]);

      // One that rests on things limited to different projects is seen by whoever is of both.
      const other = await w.document("Told in confidence by another.", { limitedTo: [TIPS] });
      const both = await suggested([secret, other], true);
      const before = await told("bo");
      await w.done("ann", setAsideSuggestedVersion, { proposal: both, reason: null });
      const place = { at: "version", version: both } as const;
      await w.done("ann", expungeFromQuestion, await removing(w, question, [place]));
      assert.deepEqual((await told("ann")).slice(0, 3), ["expunged", "suggestion_set_aside", "expunged"]);
      assert.deepEqual(await told("bo"), before);
    },
});

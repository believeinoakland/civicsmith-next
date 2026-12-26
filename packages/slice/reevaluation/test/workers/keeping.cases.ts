// What members noted is held once, and goes for good: by an act, with a document it may repeat, and with something
// purged; and what a copy put back does without the rest.
import assert from "node:assert/strict";
import { DAY, MINUTE } from "@civicsmith/clock";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { purge } from "@civicsmith/kernel-store";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeFromReevaluations,
  reevaluationExpungedUnderHold,
  reevaluationRebuild,
  reevaluations,
  reevaluationWords,
} from "../../contract.ts";
import { value } from "./callers.ts";
import { asked, concluded, holding, looksAgain, onDocument, onQuestion, rest, seenOf, told } from "./support.ts";
import { MINE, type World, world } from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
const WHY = "It names a source.";
const underHold = (w: World) =>
  reevaluationExpungedUnderHold(w.reevaluating, null, 10).expunged.map(({ ground, by, hold }) => [ground, by, hold]);
const wordsOn = async (w: World, question: string, who: "ann" | "bo" = "ann") =>
  (await w.done(who, reevaluationWords, { question, after: null, limit: 10 })).items.map(({ written }) => written);

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a note goes by its act, and the closing stays; a hold keeps one given in confidence alone": async (state, env) => {
    const w = await world(state, env);
    const beneath = await asked(w, "Was it signed?");
    await rest(w, beneath, onDocument(await w.read("It was signed.\n")), { letter: "D" });
    const above = await asked(w, "Did the Board keep its own rules?");
    await rest(w, above, onQuestion(beneath));
    const seen = await seenOf(w, beneath);
    await w.done("ann", setQuestionAside, { question: beneath, seen, to: "deferred", reason: "Lost." });
    await w.settle();
    await looksAgain(w, above, "The clerk Marlow told me so.");
    const [note] = await wordsOn(w, above);
    const act = note?.act ?? "";
    const asks = { what: { acts: [act] }, ground: UNLAWFUL, reason: WHY };
    const refused = (given: object) => w.ask("ann", expungeFromReevaluations, { ...asks, ...given } as never);
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const codes = [
      await refused({ reason: "https://example.org/story it names a source" }),
      await refused({ what: { acts: [act, "another"] } }),
      await refused({ ground: { ground: "court_order", order: " " } }),
      await refused({ ground: { ground: "lawful_demand", demandKind: "a whim", demand: "Remove it" } }),
    ].map((one) => (one.ok ? "accepted" : one.code));
    assert.deepEqual(codes, ["text_malformed", "nothing_there", "ground_incomplete", "demand_kind_unlisted"]);
    w.here.hold = true;
    assert.equal(await w.refused("ann", expungeFromReevaluations, { ...asks, ground: CONFIDENTIAL }), "hold_in_place");
    assert.deepEqual(await w.done("ann", expungeFromReevaluations, asks), { expunged: true });
    assert.deepEqual(underHold(w), [["unlawful_to_hold", "ann", "in_place"]]);
    assert.deepEqual(holding(state, "Marlow"), []);
    assert.equal(holding(state, WHY).length, 1);
    const { codes: stand, closed } = await told(w, above);
    assert.deepEqual([stand, closed.map((one) => [one.by, one.note.words])], [[], [["ann", null]]]);
    assert.equal(await w.refused("ann", expungeFromReevaluations, asks), "nothing_there");
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a note that may repeat a document is answered to nobody once that is gone, and goes with it": async (state, env) => {
    const w = await world(state, env);
    const text = "The Board approved the lease.\n";
    const document = await w.read(text);
    const question = await asked(w, "Was it approved?");
    await rest(w, question, onDocument(document), { letter: "D" });
    await w.hold(text);
    await looksAgain(w, question, "It says that Marlow approved it.");
    // The litigation hold is placed once the document is gone, and keeps the note while it stands.
    await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: WHY });
    w.here.hold = true;
    assert.deepEqual(
      (await wordsOn(w, question)).map(({ words }) => words),
      [null],
    );
    await w.settle();
    assert.equal(holding(state, "Marlow").length, 1);
    w.here.hold = false;
    await w.pass(DAY);
    await w.settle();
    assert.deepEqual([holding(state, "Marlow"), underHold(w)], [[], []]);
    assert.deepEqual((await told(w, question)).codes, ["gone"]);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a note on what is gone can be read and removed after the leg on it was withdrawn": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The Board approved the lease.\n");
    const question = await asked(w, "Was it approved?");
    await rest(w, question, onDocument(document), { letter: "D" });
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: WHY });
    await w.settle();
    await looksAgain(w, question, "The clerk Marlow told me so.");
    w.clock.advance(MINUTE);
    const [leg] = (await w.done("ann", readQuestion, { question })).basis.legs;
    await w.done("ann", withdrawLeg, { question, leg: leg?.leg ?? "", reason: "It is gone." });
    await w.settle();
    const [note] = await wordsOn(w, question);
    assert.equal(note?.words, "The clerk Marlow told me so.");
    const asks = { what: { acts: [note.act] }, ground: UNLAWFUL, reason: WHY };
    assert.deepEqual(await w.done("ann", expungeFromReevaluations, asks), { expunged: true });
    assert.deepEqual(holding(state, "Marlow"), []);
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a note on something purged is withheld, and goes by the thing's id, of which nothing is said": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const beneath = await asked(w, "Was it signed?");
    await rest(w, beneath, onDocument(await w.read("It was signed.\n")), { letter: "D" });
    const above = await asked(w, "Did the Board keep its own rules?");
    await rest(w, above, onQuestion(beneath));
    const seen = await seenOf(w, beneath);
    await w.done("ann", setQuestionAside, { question: beneath, seen, to: "deferred", reason: "Lost." });
    await w.settle();
    await looksAgain(w, above, "The clerk Marlow told me so.");
    const purged = { what: { purged: beneath }, ground: UNLAWFUL, reason: WHY };
    // Held still, it answers as one that names nothing does, and keeps no reason.
    assert.deepEqual(await w.done("bo", expungeFromReevaluations, purged), { expunged: "not_said" });
    assert.deepEqual([holding(state, "Marlow").length, holding(state, WHY).length], [1, 0]);
    value(await purge(w.store, w.named, { form: "bundle", bundle: beneath as never }));
    assert.deepEqual(await wordsOn(w, above), []);
    assert.deepEqual(await w.done("bo", expungeFromReevaluations, purged), { expunged: "not_said" });
    assert.deepEqual([holding(state, "Marlow").length, holding(state, WHY).length], [0, 1]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back each finding is looked at anew, and what was closed is closed": async (state, env) => {
    const w = await world(state, env);
    const beneath = await asked(w, "Was it signed?");
    await rest(w, beneath, onDocument(await w.read("It was signed.\n")), { letter: "D" });
    const above = await asked(w, "Did the Board keep its own rules?");
    await rest(w, above, onQuestion(beneath));
    const own = await asked(w, "Who gained by it?", "ann", MINE);
    await rest(w, own, onQuestion(beneath));
    for (const question of [above, own]) await concluded(w, question, `The answer to ${question}`);
    const seen = await seenOf(w, beneath);
    await w.done("ann", setQuestionAside, { question: beneath, seen, to: "deferred", reason: "Lost." });
    await w.settle();
    await looksAgain(w, above, "It stands.");
    const listed = async () => {
      const { items, asOf } = await w.done("ann", reevaluations, { project: null, after: null, limit: 10 });
      return [items.map(({ question }) => question), asOf === null];
    };
    assert.deepEqual(await listed(), [[own], false]);
    const { rebuild } = reevaluationRebuild(w.reevaluating);
    assert.equal(rebuild(null), null);
    assert.deepEqual(await listed(), [[], true]);
    await w.settle();
    assert.deepEqual(await listed(), [[own], false]);
  },
});

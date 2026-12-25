// The versions of a draft kept while a litigation hold covers its case: what is kept, who reads it, and that it goes.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { newCase, publish } from "./editions.ts";
import { id, leftOut, MINUTE, TIPS, value, type World, world } from "./support.ts";

const page = { project: TIPS, after: null, limit: 50 };
const kept = async (w: World, draft: string, who: "bo" | "dee" = "bo") =>
  w.done(who, C.keptVersions, { ...page, draft });
const titles = async (w: World, draft: string) => (await kept(w, draft)).items.map(({ words }) => words);
/** Every row of the package that holds a word. */
const holding = (state: DurableObjectState, word: string): readonly string[] => {
  const { sql } = state.storage;
  return [
    ...sql.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'project\\_\\_slice\\_%' ESCAPE '\\'",
    ),
  ]
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));
};
const expunging = (draft: string, places: readonly object[], ground = "unlawful_to_hold"): never =>
  ({ project: TIPS, draft, places, ground: { ground }, reason: "Nobody may hold it." }) as never;

export const Cases = casesObject({
  // canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
  "making a link is no work on a draft, and recording an acknowledgment of an earlier statement is, though nothing joins":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start({ title: "First" });
      await w.write(draft, { left_out: leftOut("We left out the minutes.") });
      const worked = (after: number | null = null) => C.draftsWorkedAfter(w.caseDrafts, TIPS, after as never, 50);
      const { next } = worked();
      const link = await w.link(draft);
      const statement = (await w.shown(draft)).parts.left_out.stamp;
      const sent = await w.send(link, { is: "acknowledgment", statement, words: "I read it." });
      assert.deepEqual(worked(next).worked, []);
      await w.write(draft, { left_out: leftOut("We left out the ledger.") });
      const [since, { lastChange }] = [worked().next, await w.copy(draft)];
      w.clock.advance(MINUTE);
      assert.equal((await w.record(sent)).counts, false);
      assert.deepEqual(
        worked(since).worked.map((one) => one.draft),
        [draft],
      );
      assert.deepEqual((await w.copy(draft)).lastChange, lastChange);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an expunging that goes on under a hold reaches the versions kept, by themselves or with their part": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.hold = true;
    const draft = await w.start({ title: "The harbor lease" });
    await w.write(draft, { left_out: leftOut("We left out Vera Holt.") });
    await w.write(draft, { left_out: leftOut("We left out Rosa Lind.") });
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    const [rosa, vera] = (await kept(w, draft)).items;
    assert.ok(rosa !== undefined && vera !== undefined);
    const one = [{ at: "kept_version", version: vera.version }];
    assert.equal(await w.refused("bo", C.expungeFromDraft, expunging(draft, one, "confidential")), "hold_in_place");
    await w.done("bo", C.expungeFromDraft, expunging(draft, one));
    assert.deepEqual(holding(state, "Vera Holt"), []);
    assert.equal(await w.refused("bo", C.expungeFromDraft, expunging(draft, one)), "nothing_there");
    assert.deepEqual(
      (await kept(w, draft)).items.map(({ version }) => version),
      [rosa.version],
    );
    const [told] = C.draftsExpungedUnderHold(w.reviewCopies, TIPS, null, 10).expunged;
    assert.deepEqual([told?.draft, told?.hold, told?.over], [draft, "in_place", TIPS]);

    const as = { case: newCase(w), edition: 1 };
    value(await w.name(draft, as));
    const question = await w.question("Was it put to a vote?");
    await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
    value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as));
    await w.done("bo", C.expungeFromDraft, expunging(draft, [{ at: "part", part: "left_out" }]));
    assert.deepEqual(holding(state, "Rosa Lind"), []);
    assert.deepEqual((await kept(w, draft)).items, []);
  },

  // canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
  "who wrote a statement is never told from a version kept": async (state, env) => {
    const w = await world(state, env);
    w.here.hold = true;
    const draft = await w.start();
    await w.write(draft, { left_out: leftOut("We left out the minutes.") }, "dee");
    const said = (await w.shown(draft)).parts.left_out.words;
    await w.write(draft, { left_out: leftOut("We left out the ledger.") });
    assert.equal((await kept(w, draft)).items.length, 1);
    const facts = C.statementFacts(w.reviewCopies, {
      project: TIPS,
      named: null,
      statement: said,
      publisher: "ann",
    } as never);
    assert.deepEqual(facts.writer, { by: "ann", from: "publishing" });
  },
});

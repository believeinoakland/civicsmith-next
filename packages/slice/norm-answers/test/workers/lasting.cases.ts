// What holds however long a team works: a round of the consumer stopped midway, a project purged, and the most that may
// stand before one question.
import assert from "node:assert/strict";
import { purge, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, project, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import {
  askForMissing,
  keepNorms,
  lay,
  leaveOut,
  NORM_ANSWERS_MAX,
  NORM_ANSWERS_PACKAGE,
  normAnswersChangedAfter,
  normsHeld,
} from "../../contract.ts";
import {
  begun,
  contract,
  eventAlso,
  expunge,
  inProject,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  rested,
  says,
  tableIn,
} from "./support.ts";
import { answersOf, beforeEach, storeOf, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
type W = Parameters<typeof answersOf>[0];
const price = (w: W, document: string) => laying(w, document, "signed_contract", 1, [0]);

export const Cases = casesObject({
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "a round stopped midway goes on where it was: each norm is told once, and none is passed over": async (
    state,
    env,
  ) => {
    const more = Array.from({ length: 11 }, (_, n) => `PROJ-2026-${String(n).padStart(16, "d")}`);
    const projects = Object.fromEntries([TIPS, ...more].map((one) => [one, project(["ann"])]));
    const w = world(state, env, { projects });
    const answers = answersOf(w);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const by = {
      producedBy: { component: NORM_ANSWERS_PACKAGE.name, version: "0" },
      actor: (await w.as("ann")).caller,
    };
    const all = [TIPS, ...more].map((one) => inProject(of, one));
    transact(storeOf(w), by, (tx) => ({ ok: true, value: keepNorms(answers, tx, all) }));
    for (const one of all) await laid(w, one, "over_limit", await price(w, paper));
    await w.pass(DAY);
    const last = normAnswersChangedAfter(answers, null, 500).next;
    const { document: note } = await bring(w, "The signed page was filed on 5 March 2026.");
    await eventAlso(w, of.event, note, "2026-03-05");
    let worked = 0;
    beforeEach.set(w, () => {
      worked++;
      if (worked === 6) throw new Error("the runtime ended here");
    });
    await assert.rejects(w.pass(DAY + 60_000), /a consumer threw/);
    const before = normAnswersChangedAfter(answers, last, 500).changes.length;
    assert.equal(before > 0 && before < all.length, true, `${before} were told`);
    await w.pass(DAY + 60_000);
    const told = normAnswersChangedAfter(answers, last, 500).changes.map((one) => [one.of.project, one.did]);
    assert.deepEqual([...told].sort(), all.map((one) => [one.project, "restated"]).sort());
    for (const one of all.slice(-2))
      assert.deepEqual(
        (await read(w, one)).had.map(({ outcome }) => outcome),
        ["asked_nothing", "undetermined"],
      );
  },

  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  "a purge of a project's records leaves nothing of it here, and another project's as they were": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const answers = answersOf(w);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const dues = inProject(of, DUES);
    const { document: note } = await bring(w, "The signed page was filed on 3 March 2026.");
    await eventAlso(w, of.event, note, "2026-03-03");
    const { document: other } = await bring(w, "Signed again.\n\nThe total price is £72,000.");
    for (const one of [of, dues]) {
      await rested();
      await laid(w, one, "over_limit", await price(w, paper));
      await laid(w, one, "over_limit", await price(w, other));
      await w.done("ann", leaveOut, leaving(one, "over_limit", { document: note }, "says_nothing"));
      const by = { ask: says("Where is the clerk's answer?"), acknowledged: [] };
      await w.done("ann", askForMissing, { ...one, needs: { question: "over_limit" }, by });
    }
    await expunge(w, other);
    await w.pass(1000);
    const held = () => normsHeld(answers, [dues], null);
    const [before, stood] = [await read(w, dues), held()];
    const ofProject = (id: string) =>
      NORM_ANSWERS_PACKAGE.tables
        .map(({ name }) => tableIn(state, name))
        .filter((one) =>
          [...state.storage.sql.exec(`PRAGMA table_info(${one})`)].some(({ name }) => name === "project"),
        )
        .filter((one) => [...state.storage.sql.exec(`SELECT 1 FROM ${one} WHERE project = ?`, id)].length > 0).length;
    const rows = ofProject(DUES);
    assert.equal(ofProject(TIPS), rows);
    assert.equal(rows >= 11, true, `${rows} tables hold something of it`);
    const { next } = normAnswersChangedAfter(answers, null, 500);
    const done = await purge(w.store, "oakland-team" as never, { form: "bundle", bundle: TIPS as never });
    assert.equal(done.ok, true, JSON.stringify(done));
    assert.deepEqual([ofProject(TIPS), ofProject(DUES)], [0, rows]);
    await w.pass(DAY);
    assert.deepEqual([ofProject(TIPS), await read(w, dues), held()], [0, before, stood], "no round brings it back");
    assert.deepEqual(normAnswersChangedAfter(answers, next, 500).changes, []);
  },

  // canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
  "one more than may stand before a question is refused with how many, and a slip is mended at the most all the same":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const asks = (n: number) => ({
        ...{ ...of, needs: { question: "over_limit" } },
        by: { ask: says(`Where is paper ${n}?`), acknowledged: [] },
      });
      for (let n = 0; n < NORM_ANSWERS_MAX.asked; n++) {
        await rested();
        await w.done("ann", askForMissing, asks(n));
      }
      assert.equal(await w.refused("ann", askForMissing, asks(99)), "too_many");

      const lays = await price(w, paper);
      await laid(w, of, "over_limit", lays);
      const { document: other } = await bring(w, "Signed again.\n\nThe total price is £48,000.");
      const another = { ...of, question: "over_limit", lays: await price(w, other), drafted: null };
      /** Makes so many more of the one row of a table that is there, with what must differ named anew. */
      const copied = (name: string, columns: string, anew: string, more: number) =>
        state.storage.sql.exec(
          `WITH RECURSIVE c(k) AS (SELECT 1 UNION ALL SELECT k + 1 FROM c WHERE k < ${more}) INSERT INTO ${tableIn(state, name)} (${columns}) SELECT ${anew} FROM ${tableIn(state, name)}, c`,
        );
      const [most, out] = [NORM_ANSWERS_MAX.laid, NORM_ANSWERS_MAX.leftOut];
      const slot = "slot, project, document, as_kind, day, gone";
      const its = "project, pair, question, act, lays, list, gave_way";
      copied("answers_laid", `laid, ${its}`, `laid || k, ${its}`, most - 1);
      copied("answers_laid_document", `laid, ${slot}`, `laid || k, ${slot}`, most - 1);
      const piece = "slot, part, project, document, address";
      copied("answers_laid_piece", `laid, ${piece}`, `laid || c.k, ${piece}`, most - 1);
      const fact = (code: string, value: number) => ({ name: code, value });
      const refusal = await w.ask("ann", lay, another as never);
      assert.deepEqual(refusal.ok ? [] : [refusal.code, refusal.facts], [
        "too_many",
        [{ name: "field", code: "lays" }, fact("size", most + 1), fact("bound", most)],
      ]);
      await rested();
      // The same passage laid anew takes the place of each that stands.
      const memo = await laid(w, of, "over_limit", await laying(w, paper, "officers_memorandum", 1));
      const isAll = questionOf(memo.norm, "over_limit")?.laid.map(({ is }) => is) ?? [];
      assert.deepEqual([isAll.length, isAll.filter((one) => one === "stands").length], [most + 1, 1]);

      await rested();
      const { document: note } = await bring(w, "The signed page was filed on 3 March 2026.");
      await eventAlso(w, of.event, note, "2026-03-03");
      await w.done("ann", leaveOut, leaving(of, "over_limit", { document: note }, "says_nothing"));
      const left = "project, pair, question, laid, document, why, checked";
      copied("answers_left_out", `act, ${left}`, `act || k, ${left}`, out - 1);
      const { document: second } = await bring(w, "The signed page was bound on 3 March 2026.");
      await eventAlso(w, of.event, second, "2026-03-03");
      await rested();
      const leaves = leaving(of, "over_limit", { document: second }, "says_nothing");
      assert.equal(await w.refused("ann", leaveOut, leaves), "too_many");
      await rested();
    },
});

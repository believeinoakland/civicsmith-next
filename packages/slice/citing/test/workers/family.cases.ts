// What crosses the four packages of a question: one asked, resting on things of several kinds, concluded, published and
// reopened, with a document of its expunged and the team's copy put back on the way.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { expungeDocument } from "@civicsmith/intake-withholding";
import * as kernelStore from "@civicsmith/kernel-store";
import { recordObservation } from "@civicsmith/slice-content";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { flagOf, questionHistory, readQuestion, strengthOf } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { concludeQuestion, writeVersion } from "../../contract.ts";
import { asked, cited, concluding, means, paragraph, REASON, type World, writing } from "./support.ts";
import { value, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const STATEMENT = "Harbor Freight says that it was paid once.";

/** Writes a version of the live basis from some of its legs, and concludes the question on it. */
const concluded = async (w: World, question: string, name: string, legs: readonly string[], claim: string) => {
  await w.done("ann", writeVersion, await writing(w, question, name, legs, { claim }));
  await w.done("ann", concludeQuestion, await concluding(w, question, name));
};
/** What a member reads of a question: its page but for its stamp, which is each installation's own, its strength, and
 *  what was done to it. */
const readOf = async (w: World, question: string) => {
  const { seen: _, ...page } = await w.done("bo", readQuestion, { question });
  const strength = await w.done("bo", strengthOf, { question, version: null, asPublished: false });
  const { items } = await w.done("bo", questionHistory, { question, after: null, limit: 50 });
  return { page, strength, items };
};
/** What has become of what a question rests on: of each leg on which something has, what. */
const became = ({ page }: Awaited<ReturnType<typeof readOf>>) =>
  page.basis.legs.flatMap(({ leg, conditions }) =>
    conditions.length === 0 ? [] : [[leg, conditions.map(({ what }) => what)] as const],
  );

export const Cases = casesObject({
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a question concluded and published stands when its document is expunged and the copy put back, and is reopened and concluded anew there":
    async (state, env) => {
      const w = await world(state, env);
      const letter = await w.document(LETTER);
      const statement = await w.document(STATEMENT);
      const firm = await w.entity("body", "Harbor Freight");
      await means(w, letter, 1, "Harbor Freight", firm);
      const beneath = await asked(w, "Did the port check its invoices?");
      const checked = await cited(w, beneath, { document: letter, place: paragraph(2) });
      await concluded(w, beneath, "First", [checked], "Nobody checked.");
      const { observation, address } = await w.done("ann", recordObservation, {
        ...{ words: "I saw one invoice.", observedAt: "2026-01-01", where: null, basis: "I stood there." },
        ...{ relays: null, project: null, draft: null },
      });

      const question = await asked(w, "Did Harbor Freight bill once?", { about: [{ entity: firm }] });
      const passage = await cited(w, question, { document: letter, place: paragraph(1) });
      const goes = await cited(w, question, { document: statement, place: null });
      const finding = await cited(w, question, { target: { kind: "inquiry", inquiry: beneath } });
      const account = await cited(w, question, { target: { kind: "content", document: observation, address } });
      await concluded(w, question, "First", [passage, goes, finding, account], "It billed once.");
      const above = await asked(w, "Was the second payment a mistake?");
      const rests = await cited(w, above, { target: { kind: "inquiry", inquiry: question } });
      const published = await w.publish(question, letter);

      await w.done("ann", expungeDocument, {
        document: statement,
        ground: { ground: "unlawful_to_hold" },
        reason: REASON,
      });
      await w.settle();
      const [before, over] = [await readOf(w, question), await readOf(w, above)];
      assert.deepEqual(
        [before.page.state, before.page.conclusion?.version, before.page.publishedIn],
        ["concluded", "First", [{ case: published, edition: 1 }]],
      );
      assert.deepEqual(became(before), [[goes, ["gone"]]]);
      assert.deepEqual(
        before.page.conclusion?.conditions.map((one) => one.leg),
        [goes],
      );

      const copy = takeCopy(kernelStore, state, w.store, w.own.name);
      const stood = w.clock.now();
      await state.storage.deleteAll();
      const back = await world(state, env);
      back.clock.advance(stood + DAY - back.clock.now());
      putBack(kernelStore, back.store, back.own.name, copy);
      for (const one of back.rebuilds()) rebuilt(one);
      await back.settle();
      assert.deepEqual([await readOf(back, question), await readOf(back, above)], [before, over]);

      // canon:z7fmf4 — A published finding cannot be set down
      const said = async (reason: string) => ({ question, seen: (await back.read(question)).seen, reason });
      const aside = { ...(await said(REASON)), to: "deferred" } as const;
      assert.equal(await back.refused("ann", setQuestionAside, aside), "conclusion_stands");
      await back.done("ann", reopenQuestion, { ...(await said("Its statement is gone.")), acknowledged: [] });
      assert.deepEqual(became(await readOf(back, above)), [[rests, ["reopened"]]]);
      // canon:1zq178 — A retired object is not citable by any path
      const all = await writing(back, question, "Second", [passage, goes, finding]);
      assert.equal(await back.refused("ann", writeVersion, all), `target_unknown, leg ${goes}`);
      await concluded(back, question, "Second", [passage, finding], "It billed once, by its invoice.");
      await back.settle();
      const [after, anew] = [await readOf(back, question), await readOf(back, above)];
      assert.deepEqual(
        [after.page.conclusion?.version, after.page.conclusion?.conditions, after.page.publishedIn],
        ["Second", [], [{ case: published, edition: 1 }]],
      );
      assert.deepEqual(became(anew), [[rests, ["concluded_anew"]]]);
      assert.deepEqual(
        after.items.slice(0, 3).map(({ did, by }) => [did, by]),
        [
          ["concluded", "ann"],
          ["version_written", "ann"],
          ["reopened", "ann"],
        ],
      );
      // canon:cqpe2q — A cascade flags every direct dependent
      const flag = value(flagOf(back.reading, await back.as("ann"), above as never));
      assert.notEqual(flag, null, "what rests on it is under the flag");
    },
});

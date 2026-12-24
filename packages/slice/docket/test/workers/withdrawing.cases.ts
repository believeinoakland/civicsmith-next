// A response whose sender withdrew it, which is known by the arrival it came by and by nothing else.
import assert from "node:assert/strict";
import { arrivalsOf, expungeDocument } from "@civicsmith/intake-capture";
import { inboxItem, knock, pullItem, recordGiver, recordWithdrawal } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINUTE, STRANGER, type World } from "@civicsmith/world";
import { bring, capture, capturingOf } from "@civicsmith/world/intake-capture";
import { declineFiling, fileToDocket, prepareEntry, readFiling, sendToDocket } from "../../contract.ts";
import { aCase, files, itemsOf, response } from "./signing.ts";
import { world } from "./world.ts";

const STATED = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;
const NEIGHBOR = { from: { who: "other", name: "A neighbor" } } as const;
const WITHDRAWN = ["sender_withdrew"];

const barsOf = async (w: World, filing: string) => (await w.done("ann", readFiling, { filing })).bars;
const owed = async (w: World) => (await itemsOf(w, "ann", "docket-2")).map(({ summary }) => summary.code).sort();
const declines = async (w: World, filing: string) => {
  const { seen } = await w.done("ann", readFiling, { filing });
  return { filing, seen, because: "withdrawn", reason: "They wrote to take it back." } as const;
};
/** States who gave one arrival of a document, counted from 0, and answers the source. */
const givenBy = async (w: World, document: string, nth: number, who = "dee", giver: unknown = "someone_new") => {
  const arrived = arrivalsOf(capturingOf(w), document as never)[nth]?.at;
  const { source } = await w.done(who, recordGiver, { document, arrived, giver, reason: "I asked them." } as never);
  return source ?? assert.fail("it has a source");
};
const withdraws = async (w: World, source: string) => {
  w.clock.advance(MINUTE);
  const given = new Date(w.clock.now()).toISOString();
  const evidence = { words: "They wrote to us.", cites: null };
  await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
  w.clock.advance(MINUTE);
};

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "a withdrawal ends the duty to list what its sender sent, and no other's nor another sending, however the same came":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const sends = async (as: "subject" | "other") => {
        const name = as === "subject" ? "The Port Board" : "A neighbor";
        const letter = { case: one.case, edition: 1, as, name, handed: { text: "We disagree." }, contact: null };
        const { receipt } = await w.done(STRANGER, sendToDocket, letter as never);
        w.clock.advance(MINUTE);
        const rests = { item: receipt, stated: STATED } as const;
        const states = response(one.case, { from: { who: as, name } });
        return (await w.done("dee", fileToDocket, { states: states as never, rests })).filing;
      };
      const [neighbors, subjects] = [await sends("other"), await sends("subject")];
      await w.settle();
      const { document } = await w.done("ann", readFiling, { filing: subjects });
      const letter = document ?? assert.fail("it rests on a document");
      await withdraws(w, await givenBy(w, letter, 0));
      const bars = async (...filings: readonly string[]) => Promise.all(filings.map((filing) => barsOf(w, filing)));
      assert.deepEqual(await bars(neighbors, subjects), [WITHDRAWN, []]);
      assert.deepEqual(await owed(w), ["response_owed", "response_withdrawn"]);
      assert.equal(await w.refused("ann", declineFiling, await declines(w, subjects)), "must_be_listed");

      // Sent again, by a giver who is stated, and found in public besides, the first is withdrawn still.
      const source = await givenBy(w, letter, 1);
      await withdraws(w, source);
      const again = await sends("subject");
      await givenBy(w, letter, 2, "dee", { source });
      await capture(w, "https://port.example.org/answer", "We disagree.");
      assert.deepEqual(await bars(neighbors, subjects, again), [WITHDRAWN, WITHDRAWN, []]);
      assert.equal(await w.refused("ann", prepareEntry, { place: "filing", filing: subjects }), "filing_barred");

      const removal = { document: letter, ground: { ground: "confidential" }, reason: "They asked." };
      await w.done("ann", expungeDocument, removal as never);
      await w.settle();
      assert.deepEqual(await owed(w), ["response_owed", "response_withdrawn", "response_withdrawn"]);
      assert.equal(await w.refused("ann", declineFiling, await declines(w, again)), "must_be_listed");
      for (const filing of [neighbors, subjects]) await w.done("ann", declineFiling, await declines(w, filing));
      assert.deepEqual(await owed(w), ["response_owed"]);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what a member brings in is withdrawn by what its giver took back since the day it came, and by nothing before":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      const today = () => new Date(w.clock.now()).toISOString().slice(0, 10);
      const brings = async (text: string, over: object = {}) => {
        const { document } = await bring(w, text);
        return { document, filing: await files(w, response(one.case, { received: today(), ...over }), document) };
      };
      const first = await brings("We disagree.");
      const source = await givenBy(w, first.document, 0, "ann");
      await withdraws(w, source);
      // The same person's other letter that day, and the same words from a neighbor.
      const other = await brings("We disagree, and here is why.");
      await givenBy(w, other.document, 0, "ann", { source });
      const neighbors = await brings("We disagree.", NEIGHBOR);
      await givenBy(w, first.document, 1, "ann");
      const taken = async () => [
        await barsOf(w, first.filing),
        await barsOf(w, other.filing),
        await barsOf(w, neighbors.filing),
      ];
      assert.deepEqual(await taken(), [WITHDRAWN, [], []]);

      // What came before they took everything back is taken back, though it is brought in days after.
      const came = today();
      await w.pass(3 * DAY);
      const late = await brings("Our first letter.", { received: came });
      await givenBy(w, late.document, 0, "ann", { source });
      const since = await brings("We disagree.");
      await givenBy(w, first.document, 2, "ann", { source });
      assert.deepEqual([await barsOf(w, late.filing), await barsOf(w, since.filing)], [WITHDRAWN, []]);
      assert.deepEqual(await taken(), [WITHDRAWN, [], []]);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "what came by the doorbell is withdrawn by whoever knocked, and by nobody whose own sending is filed by its item or came later":
    async (s, env) => {
      const w = world(s, env);
      const one = await aCase(w);
      /** Somebody knocks, a member pulls it, and answers who knocked and the document. */
      const knocks = async (text: string) => {
        const material = { text };
        const { receipt } = await w.done(STRANGER, knock, { material, note: null, contact: null, secret: null });
        const stated = { ...STATED, purpose: { question: null, project: null }, limitedTo: null };
        const pulled = { item: receipt, stated, reason: "It answers the case." };
        const { filed } = await w.done("dee", pullItem, pulled as never);
        const { source } = await w.done("dee", inboxItem, { item: receipt });
        w.clock.advance(MINUTE);
        return {
          source: source ?? assert.fail("somebody knocked"),
          document: (filed as { document: string }).document,
        };
      };
      const letter = { edition: 1, as: "other", name: "A neighbor", handed: { text: "We disagree." }, contact: null };
      const { receipt } = await w.done(STRANGER, sendToDocket, { case: one.case, ...letter } as never);
      const rests = { item: receipt, stated: STATED } as const;
      await w.done("dee", fileToDocket, { states: response(one.case, NEIGHBOR) as never, rests });
      w.clock.advance(MINUTE);
      const theirs = await knocks("We disagree.");
      const subjects = await files(w, response(one.case), theirs.document);
      await w.settle();
      await withdraws(w, await givenBy(w, theirs.document, 0));
      assert.deepEqual(await barsOf(w, subjects), []);
      await withdraws(w, theirs.source);
      assert.deepEqual(await barsOf(w, subjects), WITHDRAWN);

      const first = await knocks("We still disagree.");
      await bring(w, "We still disagree.", {}, "ann");
      const filing = await files(w, response(one.case), first.document);
      await w.settle();
      await withdraws(w, first.source);
      assert.deepEqual(await barsOf(w, filing), WITHDRAWN);
    },
});

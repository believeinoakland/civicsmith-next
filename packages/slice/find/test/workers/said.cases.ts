// What find says it looked for and in what: never more than it did, and enough to tell one thing listed from another.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { browse, countMatches, type FindAsk, findInThis } from "../../contract.ts";
import { asked, searched, WHOLE } from "./asks.ts";
import { pdf, SCAN } from "./made.ts";
import { TIPS, type World, world } from "./support.ts";

const events = (w: World, within: FindAsk["within"]) =>
  w.done("ann", findInThis, { ask: { within, kinds: ["events"], term: null }, after: null, limit: 50 });
const inOne = (document: string): FindAsk["within"] => ({ in: "documents", documents: [document] });
const listing = async (w: World, kind: string) =>
  (await w.done("ann", browse, { kinds: [kind], within: WHOLE, only: null, order: null, after: null, limit: 50 }))
    .items;

const OPENED = [
  "Record of Proceedings",
  "Harbour Commission",
  "Tuesday, October 6, 2026",
  "The sitting opened at 7:00 pm",
];
const VOTED = [
  "It was proposed by Dana Marsh, supported by Ira Cole, that the matter be approved.",
  "The proposal was agreed.",
  "For: Marsh, Cole. Against: Bell",
  "The sitting closed at 8:15 pm",
];

export const Cases = casesObject({
  // canon:r36beb — "Find in this", and browse
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "a vote under no file number is never said not to be there, and minutes whose items were found say it too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bare = await w.read(pdf([{ text: [...OPENED, ...VOTED] }]), { name: "bare.pdf" });
    const none = await events(w, inOne(bare));
    assert.deepEqual(none.matches, []);
    assert.deepEqual(none.notRead, [{ document: bare, kinds: ["events"], why: "numbered_only" }]);
    assert.deepEqual(none.kinds, [{ kind: "events", cameOut: "none_so_far" }]);
    const numbered = [...OPENED, "Matter: The harbour lease", "1", "M101/26", ...VOTED];
    const listed = await w.read(pdf([{ text: numbered }]), { name: "listed.pdf" });
    const some = await events(w, inOne(listed));
    assert.deepEqual(
      some.matches.map(({ read }) => read.as === "event" && read.item.key),
      ["M101/26"],
    );
    assert.deepEqual(some.notRead, [{ document: listed, kinds: ["events"], why: "numbered_only" }]);
    assert.deepEqual(some.kinds, [{ kind: "events", cameOut: "found" }]);
  },

  // canon:r36beb — "Find in this", and browse
  "a project that names no document has none that was read": async (state, env) => {
    const w = await world(state, env);
    await w.read("Paid $5.\n", { name: "a.txt" });
    const ask = { within: { in: "focus", project: TIPS }, kinds: ["money", "events"], term: null } as const;
    const found = await w.done("ann", findInThis, { ask, after: null, limit: 50 });
    assert.deepEqual([found.inScope, found.lookedIn, found.next], [0, 0, null]);
    assert.deepEqual(
      found.kinds.map(({ cameOut }) => cameOut),
      ["no_documents", "no_documents"],
    );
  },

  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  "what documents say is looked through whole only where the text of each was searched whole": async (state, env) => {
    const w = await world(state, env);
    const content = async () => {
      const { levels, tally } = await searched(w, "nowhere");
      const counted = await w.done("ann", countMatches, { ask: asked("nowhere") });
      const told = [levels, counted.levels].map((all) => all.find(({ level }) => level === "content"));
      assert.deepEqual(told[0], told[1]);
      return [told[0]?.found, told[0]?.whole, tally?.allSearched];
    };
    await w.read("A first page.\n", { name: "read.txt" });
    assert.deepEqual(await content(), ["none", true, true]);
    await w.read(pdf([{ text: ["Read."] }, SCAN]), { name: "scan.pdf" });
    assert.deepEqual(await content(), ["none", false, false]);
  },

  // canon:r36beb — "Find in this", and browse
  "an item with no title is listed with its first words, and one with a title without them": async (state, env) => {
    const w = await world(state, env);
    const nameless = await w.note({ body: "Mend the quay drafted wall." });
    const titled = await w.note({ title: "Quay", body: "Mend it." });
    const told = new Map((await listing(w, "note")).map(({ id, name, begins }) => [String(id), [name, begins]]));
    assert.deepEqual(told.get(String(nameless)), [null, { text: "Mend the quay drafted wall.", machineWritten: true }]);
    assert.deepEqual(told.get(String(titled)), ["Quay", undefined]);
  },
});

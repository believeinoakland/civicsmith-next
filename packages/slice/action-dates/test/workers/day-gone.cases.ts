// A date whose cited paper the record holds no more: nobody can look up its day, so it is told as passed by nobody,
// whatever was found before.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { ACTION_DATES_PACKAGE, deadlinesFile, settleClock } from "../../contract.ts";
import { all, cited, passagesOf, passings, promised, read, told } from "./passages.ts";
import { day, opened, stated, world } from "./world.ts";

const WHY = { ground: { ground: "unlawful_to_hold" }, reason: "It names a child." } as const;
/** Has a paper expunged, of whose passage the day reader then tells nothing, as the true one does. */
async function expunged(w: ReturnType<typeof world>, gives: ReturnType<typeof passagesOf>, document: string) {
  await w.done("ann", expungeDocument, { document, ...WHY });
  gives.set(document, null);
  await w.settle();
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  "a day whose paper is gone is told as passed by nobody, whether it was found there, found missing or never checked":
    async (state, env) => {
      const w = world(state, env);
      const gives = passagesOf(w);
      const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
      const papers: string[] = [];
      const dates: { readonly clock: string }[] = [];
      for (const [words, found] of [
        ["The office answers soon.", false],
        ["The office answers by 24 December 2026.", true],
        ["A scan of a letter.", null],
      ] as const) {
        const { document } = await bring(w, words);
        gives.set(document, found);
        papers.push(document);
        dates.push(await stated(w, action, promised(document, "2026-12-24")));
      }
      const how = async () => (await read(w, action, dates)).map(([stands, mark]) => [stands, mark]);
      assert.deepEqual(await how(), [
        ["pending", true],
        ["pending", false],
        ["pending", false],
      ]);
      for (const document of papers) await expunged(w, gives, document);
      const file = async () => {
        const made = await w.done("ann", deadlinesFile, { actions: [action] });
        const says = made.file.replaceAll("\r\n ", "").match(/can't be found in the words cited for it/g);
        return [says?.length ?? 0, made.undated];
      };
      assert.deepEqual(await read(w, action, dates), Array(3).fill(["pending", true, "2026-12-24"]));
      assert.deepEqual(await file(), [3, 0]);

      await w.pass(4 * DAY);
      assert.deepEqual(await read(w, action, dates), Array(3).fill(["undetermined", true, "2026-12-24"]));
      assert.deepEqual([await passings(w, action), (await told(w)).size], [[], 0]);
      assert.deepEqual(await file(), [0, 3]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:tnxf4b — The removal of cited material is never silent
  "what was told as passed is told no more once its paper is gone, and what was met isn't late": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const { document } = await bring(w, "The office answers by 24 December 2026.");
    const held = (await bring(w, "A scan of a letter.")).document;
    gives.set(document, true);
    const open = await stated(w, action, promised(document, "2026-12-24"));
    const met = await stated(w, action, promised(document, "2026-12-23"));
    const other = await stated(w, action, promised(held, "2026-12-24"));
    const dates = [open, met, other];
    await w.pass(4 * DAY);
    await w.done("ann", settleClock, { clock: met.clock, as: { met: "2026-12-26" }, why: null });
    const how = async () => (await read(w, action, dates)).map(([stands]) => stands);
    const passed = dates.map(({ clock }) => String(clock)).sort();
    assert.deepEqual(await how(), ["overdue", "met_late", "overdue"]);
    assert.deepEqual((await passings(w, action)).sort(), passed);
    assert.deepEqual([...(await told(w)).keys()].sort(), [String(open.clock), String(other.clock)].sort());

    await expunged(w, gives, document);
    assert.deepEqual(await how(), ["undetermined", "met", "overdue"]);
    assert.deepEqual([...(await told(w)).keys()], [other.clock]);
    await w.pass(8 * DAY);
    assert.deepEqual([...(await told(w)).keys()], [other.clock]);
    // What was told stays in the history, once.
    assert.deepEqual((await passings(w, action)).sort(), passed);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who could not see the paper is told of its date what they are of one by an event they may not see": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { project: null, kind: "other" });
    const limited = async (words: string) => (await bring(w, words, { limitedTo: [TIPS] })).document;
    const [document, meeting] = [
      await limited("The office answers by 28 December."),
      await limited("The council meets."),
    ];
    gives.set(document, true);
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage: cited(meeting), directness: "direct" },
      ...{ where: null, concerns: [], within: null },
      date: { passage: cited(meeting), kind: "meeting", value: day("2026-12-29"), method: "read" },
    });
    const before = { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." } as const;
    const byPassage = await stated(w, action, promised(document, "2026-12-28"));
    const byEvent = await stated(w, action, { basis: before });
    // All but the ids, the words and when each was written.
    const both = async () => {
      const items = await all(w, action, "dee");
      return [byPassage, byEvent].map(({ clock: one }) => {
        const held = items.find((date) => date.clock === one) ?? assert.fail("dee sees the action's dates");
        const { clock: _, at: __, says, ...rest } = held;
        return { ...rest, says: says.words };
      });
    };
    assert.deepEqual(
      (await both()).map(({ due, withheld }) => [due === null, withheld]),
      [
        [false, true],
        [true, true],
      ],
    );
    await expunged(w, gives, document);
    const same = async () => {
      const [one, other] = await both();
      assert.deepEqual(one, other);
      assert.deepEqual(
        [one?.stands, one?.due, one?.withheld, one?.isDueUnfound],
        ["undetermined", null, true, undefined],
      );
    };
    await same();
    await w.pass(9 * DAY);
    await same();
    assert.deepEqual(await w.items("dee", ACTION_DATES_PACKAGE), []);
    // Who could see it keeps the day that was entered, with the mark.
    assert.deepEqual(await read(w, action, [byPassage]), [["undetermined", true, "2026-12-28"]]);
    assert.equal((await told(w)).has(byPassage.clock), false);
  },
});

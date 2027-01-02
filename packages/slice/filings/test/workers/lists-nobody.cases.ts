// An exhibit that reads as a list of people by race, by nothing but a heading: whoever approves may say that it lists nobody,
// with why, unless what stands beneath names a race itself.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { approveText, FILINGS_PACKAGE, type ListSaid } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { approve, approving, prepare, readAs, staying } from "./saying.ts";
import { column, columnsOf, opened, world } from "./world.ts";

const VOTE = "The lease was approved without a vote.";
const CONTESTS = ["Mayor", "Treasurer", "Measure Z", "Governor", "City Council, District 2", "Sheriff"];
const why = { words: "It is a list of an election's contests.", drafted: null };

export const Cases = casesObject({
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever approves says why an exhibit lists nobody where a heading alone tells it, which stands by their name for whoever sees that column, and is asked of nobody else":
    async (state, env) => {
      const w = world(state, env);
      const { asked: finding, document } = await findingOf(w);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const { text } = await prepare(w, action, VOTE, { marks: [mark(VOTE, { cites: [{ finding }] })] });
      const told = (...columns: readonly ReturnType<typeof column>[]) => {
        columnsOf(w).of = ({ caller }, one) => (caller === "ann" && one === document ? columns : []);
      };
      const contests = column("Race", CONTESTS);
      told(contests);
      const list = { document, marked: false, columns: [{ heading: "Race", first: CONTESTS.slice(0, 5) }] };
      const { refusedFor, lists } = await approving(w, text);
      assert.deepEqual([refusedFor, lists], [[], [{ ...list, maySay: "nobody", maySayPublic: false }]]);
      assert.deepEqual((await approving(w, text, "bo")).lists, []);

      const refused = async (documents: readonly string[], who: Who = "ann", is: ListSaid = "nobody") => {
        const { seen } = await readAs(w, text, who);
        const stays = await staying(w, text, who);
        const listsNobody = documents.map((one) => ({ document: one, says: is, why }));
        const states = { text, seen, credit: { level: "team" }, stays, details: [], listsNobody } as const;
        const answer = await w.ask(who, approveText, states);
        return answer.ok ? "approved" : [answer.code, "items" in answer ? answer.items : undefined];
      };
      assert.deepEqual(await refused([]), ["exhibit_lists_people", [document]]);
      assert.deepEqual(await refused([document, document]), ["list_unknown", [document]]);
      // Its values name no race, so that it holds figures is no word for it.
      assert.deepEqual(await refused([document], "ann", "figures"), ["list_unknown", [document]]);
      // To one who doesn't see the table it is no list, and nothing is asked of it.
      assert.deepEqual(await refused([document], "bo"), ["list_unknown", [document]]);

      const isTold = async () =>
        (await w.items("ann", FILINGS_PACKAGE)).some(({ summary }) => summary.code === "approved_lists_people");
      await approve(w, text, "bo");
      assert.equal(await isTold(), true);
      await approve(w, text, "ann", [{ document, says: "nobody", why }]);
      assert.equal(await isTold(), false);
      const said = async (who: Who) =>
        (await readAs(w, text, who)).approvals.map(({ by, listsNobody }) => [
          String(by),
          listsNobody.map((one) => [one.document, one.says, one.why.words]),
        ]);
      assert.deepEqual(await said("ann"), [
        ["bo", []],
        ["ann", [[document, "nobody", why.words]]],
      ]);
      assert.deepEqual(await said("bo"), [
        ["bo", []],
        ["ann", []],
      ]);
      // The word is of the columns that they were shown, and of none that came since.
      told(contests, column("Ethnicity", ["1", "2"]));
      assert.equal(await isTold(), true);

      told(column("Race", [...CONTESTS, "Hispanic"]));
      const named = await approving(w, text);
      assert.deepEqual(named.lists, [{ ...list, maySay: null, maySayPublic: false }]);
      assert.deepEqual(named.refusedFor, [
        { code: "exhibit_lists_people", sentences: [], blanks: [], documents: [document] },
      ]);
      assert.deepEqual(await refused([document]), ["exhibit_lists_people", [document]]);
    },
});

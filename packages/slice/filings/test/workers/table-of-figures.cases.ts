// An exhibit with a table of figures by race: whoever approves the letter may say that it is no list of people, with why,
// where the whole table surely holds figures, and nobody may where it may be a list.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { approveText, FILINGS_PACKAGE, type ListSaid } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { approve, approving, prepare, readAs, staying } from "./saying.ts";
import { column, columnsOf, opened, world } from "./world.ts";

const VOTE = "The lease was approved without a vote.";
const why = { words: "The office counted its stops by race.", drafted: null };

export const Cases = casesObject({
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  "whoever approves says why a table holds figures and no list of people where each group stands once over counts, and it is offered of no other":
    async (state, env) => {
      const w = world(state, env);
      const { asked: finding, document } = await findingOf(w);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const { text } = await prepare(w, action, VOTE, { marks: [mark(VOTE, { cites: [{ finding }] })] });
      const told = (...columns: readonly ReturnType<typeof column>[]) => {
        columnsOf(w).of = ({ caller }, one) => (caller === "ann" && one === document ? columns : []);
      };
      const offered = async () => {
        const { refusedFor, lists } = await approving(w, text);
        return [lists.map(({ maySay }) => maySay), refusedFor.map(({ code }) => code)];
      };
      const refusedAs = async (says: ListSaid) => {
        const { seen } = await readAs(w, text, "ann");
        const listsNobody = [{ document, says, why }];
        const stays = await staying(w, text);
        const states = { text, seen, credit: { level: "team" }, stays, details: [], listsNobody } as const;
        const answer = await w.ask("ann", approveText, states);
        return answer.ok ? "approved" : answer.code;
      };
      // Two of one group, a case's number beside each, and a table of which one column can't be read.
      for (const columns of [
        [column("Race", ["Hispanic", "Black", "Black"]), column("Stops", ["120", "80", "40"])],
        [column("Race", ["Hispanic", "Black"]), column("Case no.", ["2104", "2260"])],
        [column("Race", ["Hispanic", "Black"]), column("Stops", ["120", "80"]), column("Notes")],
      ]) {
        told(...columns);
        assert.deepEqual(await offered(), [[null], ["exhibit_lists_people"]]);
        assert.equal(await refusedAs("figures"), "exhibit_lists_people");
      }
      told(column("Race", ["Hispanic", "Black", "Total"]), column("Stops", ["120", "80", "200"]));
      assert.deepEqual(await offered(), [["figures"], []]);
      assert.equal(await refusedAs("nobody"), "list_unknown", "its values name a race");

      const isTold = async () =>
        (await w.items("ann", FILINGS_PACKAGE)).some(({ summary }) => summary.code === "approved_lists_people");
      await approve(w, text, "bo");
      assert.equal(await isTold(), true);
      await approve(w, text, "ann", [{ document, says: "figures", why }]);
      assert.equal(await isTold(), false);
      const said = async (who: Who) =>
        (await readAs(w, text, who)).approvals.flatMap(({ listsNobody }) =>
          listsNobody.map((one) => [one.document, one.says, one.why.words]),
        );
      assert.deepEqual([await said("ann"), await said("bo")], [[[document, "figures", why.words]], []]);
    },
});

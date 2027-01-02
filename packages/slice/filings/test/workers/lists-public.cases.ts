// An exhibit that lists people by race and that anybody can get, as one that the police gave out on a request: a member who
// gave no version of the letter says so, and where, and whoever gave one only where everybody else who may approve it did too.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { approveText, FILINGS_PACKAGE, type ListPlace, type ListSaid } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { approve, approving, prepare, readAs, revise, staying } from "./saying.ts";
import { column, columnsOf, opened, world } from "./world.ts";

const VOTE = "The lease was approved without a vote.";
const PAGE = "https://police.example.gov/stops.csv";
const why = { words: "The police gave it out on a request.", drafted: null };
type Says = ListSaid | { readonly publicAt: ListPlace<string, string> };

export const Cases = casesObject({
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a list of people goes along where another than its writers says where anybody can get it, and a writer may where nobody but writers can approve the letter":
    async (state, env) => {
      const w = world(state, env);
      const { asked: finding, document } = await findingOf(w);
      const { document: answer } = await bring(w, "The police give the list to anybody who asks.");
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const marks = [mark(VOTE, { cites: [{ finding }] })];
      const { text } = await prepare(w, action, VOTE, { marks });
      const declared = (...races: readonly string[]) => {
        const columns = [column("Name", ["Ada", "Ben"]), column("Race", races)];
        columnsOf(w).of = (_, one) => (one === document ? columns : []);
      };
      declared("Hispanic", "Hispanic");
      const offered = async (who: Who) => {
        const { refusedFor, lists } = await approving(w, text, who);
        return [refusedFor.map(({ code }) => code), lists.map(({ maySay, maySayPublic }) => [maySay, maySayPublic])];
      };
      const refused = async (who: Who, ...says: readonly Says[]) => {
        const { seen } = await readAs(w, text, who);
        const stays = await staying(w, text, who);
        const listsNobody = says.map((one) => ({ document, says: one, why }));
        const states = { text, seen, credit: { level: "team" }, stays, details: [], listsNobody } as const;
        const given = await w.ask(who, approveText, states);
        return given.ok ? "approved" : [given.code, "items" in given ? given.items : undefined];
      };
      const open = { publicAt: { address: PAGE } };
      // Ann wrote it, and bo may approve it too.
      assert.deepEqual(await offered("ann"), [["exhibit_lists_people"], [[null, false]]]);
      assert.deepEqual(await refused("ann", open), ["exhibit_lists_people", [document]]);
      const bo = w.here.members.get("bo") ?? assert.fail("bo is a member");
      bo.contributes = false;
      assert.deepEqual(await offered("ann"), [[], [[null, true]]], "nobody else may approve it");
      bo.contributes = true;
      assert.deepEqual(await offered("bo"), [[], [[null, true]]]);
      assert.deepEqual(await refused("bo"), ["exhibit_lists_people", [document]]);
      assert.deepEqual(await refused("bo", "figures"), ["list_unknown", [document]]);
      assert.deepEqual(await refused("bo", { publicAt: { address: "the library" } }), ["address_malformed", undefined]);
      assert.deepEqual(await refused("bo", { publicAt: { document } }), ["document_unknown", [document]]);

      const isTold = async () =>
        (await w.items("ann", FILINGS_PACKAGE)).some(({ summary }) => summary.code === "approved_lists_people");
      const said = async () =>
        (await readAs(w, text)).approvals.flatMap(({ by, version, listsNobody }) =>
          listsNobody.map(({ says }) => {
            if (typeof says === "string") return [String(by), version, says];
            const { publicAt, wrote } = says;
            return [String(by), version, "address" in publicAt ? publicAt.address.words : publicAt.document, wrote];
          }),
        );
      await approve(w, text, "bo", [{ document, says: open, why }]);
      assert.deepEqual([await said(), await isTold()], [[["bo", 1, PAGE, false]], false]);
      declared("Hispanic", "Black");
      assert.equal(await isTold(), true, "the word is of the table as it was");

      // Each has now given a version, though nothing of bo's stands any more, and nobody else may approve it.
      await revise(w, text, `${VOTE} Please answer us.`, { who: "bo", marks });
      await revise(w, text, VOTE, { marks });
      const either = [[], [[null, true]]];
      assert.deepEqual([await offered("ann"), await offered("bo")], [either, either]);
      await approve(w, text, "ann", [{ document, says: { publicAt: { document: answer } }, why }]);
      assert.deepEqual(await said(), [["ann", 3, answer, true]]);
    },
});

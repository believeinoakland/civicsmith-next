// What a letter tells of somebody's home or how they are reached, in its words and in the names of its documents: shown to
// each who approves it, and left in or taken out by them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { approveText, type DetailTold } from "../../contract.ts";
import { detailsOf } from "../../src/details.ts";
import { Eyes } from "../../src/eyes.ts";
import { findingOf, mark } from "./cited.ts";
import { stateOf } from "./kept.ts";
import { approving, prepare, readAs, staying } from "./saying.ts";
import { opened, world } from "./world.ts";

const PAGE = "https://harbour.example/412-Elm-Street";
const [HOME, PHONE, NAMED] = ["412 Elm Street", "510-555-0134", "Complaint 412 Elm Street.txt"];
const VOTE = "The lease was approved without a vote.";
const WRITE = `Please write to Jane at ${HOME}, or call ${PHONE}.`;
const office = (address: string | null) => ({
  ...{ came: "given" as const, from: "The Town Clerk's office", gave: "office" as const },
  where: address === null ? null : { address },
});

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
  "each approver is asked of each address and phone number in a letter and in the names of its documents, and its file names no document whose name they took out, or that is called otherwise since":
    async (state, env) => {
      const w = world(state, env);
      const { document: complaint } = await bring(w, "The pier leaks.", { name: NAMED, arrival: office(null) });
      const { document: page } = await capture(w, PAGE, "Notice of work.");
      const also = [complaint, page].map((document) => ({ document, place: null }));
      const { asked: finding } = await findingOf(w, { also });
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const marks = [mark(VOTE, { cites: [{ finding }] })];
      const { text } = await prepare(w, action, `${VOTE} ${WRITE}`, { marks });
      const inWords: readonly DetailTold[] = [
        { is: "street_address", words: HOME, document: null },
        { is: "phone", words: PHONE, document: null },
      ];
      const inNames: readonly DetailTold[] = [
        { is: "street_address", words: NAMED, document: complaint },
        { is: "street_address", words: PAGE, document: page },
      ];
      const all = [...inWords, ...inNames];
      const asked = async (who: Who = "ann") => (await approving(w, text, who)).details;
      assert.deepEqual([await asked(), await asked("bo")], [all, all]);

      const says = (details: readonly DetailTold[], stays: boolean) =>
        details.map(({ words, document }) => ({ words, document, stays }));
      const approved = async (details: ReturnType<typeof says>, who: Who = "ann") => {
        const { seen } = await readAs(w, text, who);
        const stays = await staying(w, text, who);
        const answer = await w.ask(who, approveText, {
          text,
          seen,
          credit: { level: "team" },
          stays,
          details,
          listsNobody: [],
        });
        if (answer.ok) return [answer.value.approval.unnamed];
        const facts = ("facts" in answer ? (answer.facts ?? []) : []).map((one) => ("value" in one ? one.value : null));
        return [answer.code, facts, "items" in answer ? answer.items : undefined];
      };
      const documents = [complaint, page];
      assert.deepEqual(await approved([]), ["detail_unsaid", all.map(({ words }) => words), documents]);
      // An approval changes no words, so one in them is taken out by the next version alone.
      const left = [...says(inWords.slice(0, 1), false), ...says([...inWords.slice(1), ...inNames], true)];
      assert.deepEqual(await approved(left), ["detail_unsaid", [HOME], undefined]);
      const other = { words: "7 Oak Road", document: null, stays: true };
      assert.deepEqual(await approved([...says(all, true), other]), ["detail_unknown", [other.words], undefined]);
      assert.deepEqual(await approved([...says(all, true), ...says(inWords.slice(1), true)]), [
        "detail_unknown",
        [PHONE],
        undefined,
      ]);

      const taken = [...says(inWords, true), ...says(inNames.slice(0, 1), false), ...says(inNames.slice(1), true)];
      assert.deepEqual(await approved(taken), [[complaint]]);
      assert.deepEqual(await asked(), all, "nothing is remembered from one approval to the next");
      assert.deepEqual(await approved(says(all, true), "bo"), [[]]);
      const unnamed = async () => (await readAs(w, text)).approvals.map((one) => [String(one.by), one.unnamed]);
      assert.deepEqual(await unnamed(), [
        ["ann", [complaint]],
        ["bo", []],
      ]);
      // An office gives the page too, by a name that nobody who approved was asked about.
      await w.pass(SECOND);
      const again = await bring(w, "Notice of work.", { name: "Notice 412 Elm Street.txt", arrival: office(null) });
      assert.equal(again.document, page);
      assert.deepEqual(await unnamed(), [
        ["ann", [complaint, page]],
        ["bo", [page]],
      ]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of a document that the call may not see nothing is told, nor that its name holds anything": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, "The pier leaks.", { name: NAMED, arrival: office(null), limitedTo: [DUES] });
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const told = async (who: Who) => {
      const eyes = Eyes.on(stateOf(w), await w.as(who), action) ?? assert.fail("an action not seen");
      return detailsOf(eyes, [WRITE], [document as Id<string>]).map(({ words }) => words);
    };
    assert.deepEqual(
      [await told("ann"), await told("bo")],
      [
        [HOME, PHONE, NAMED],
        [HOME, PHONE],
      ],
    );
  },
});

// What is told of a letter that something beneath it moved: to its writer, who may not see what, and to an owner who may; that
// a cite was kept at a newer edition than the member gave; and of which words in it nobody is asked why they stay.
import assert from "node:assert/strict";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value, type Who } from "@civicsmith/world";
import { stateInCase } from "@civicsmith/world/stated-cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { beforeApproving, FILINGS_PACKAGE, type SentenceMark } from "../../contract.ts";
import { carrying, findingOf, mark, statementsOpened } from "./cited.ts";
import { approve, prepare, readAs, revise } from "./saying.ts";
import { actionsOf, opened, words, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a letter whose statement fell by what its writer may not see is given to them by no file, and an owner who sees it is told":
    async (state, env) => {
      const w = world(state, env);
      const mine = await oneOfEach(w, { outcome: "compliant" });
      const theirs = await oneOfEach(w, { project: DUES });
      for (const each of [mine, theirs]) await statementsOpened(w, each, each.determination);
      stateInCase(w, theirs);
      const carries = carrying(mine, "followed");
      const action = await opened(w, mine.office, carries);
      const { text } = await prepare(w, action, "We write about the lease. {{statement}} Please answer us.", {
        who: "bo",
      });
      await approve(w, text, "bo");
      const read = async (who: Who) => {
        const { statements, approvals, basisMoved, movedBy } = await readAs(w, text, who);
        const [approval] = approvals;
        return [statements[0]?.stands, approval?.gone, approval?.file === null, basisMoved, movedBy];
      };
      const fed = async (who: Who) => (await w.items(who, FILINGS_PACKAGE)).map(({ summary }) => summary.code);
      assert.deepEqual(await read("bo"), ["stands", null, false, false, null]);
      assert.deepEqual([await fed("bo"), await fed("ann")], [["approved_unsent"], []]);

      const others = carrying(theirs, "not_followed");
      const says = { states: [...others.states, ...carries.states] as never };
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      value(await wrote(w, action, { write: "says", set: "states", says, seen, why: words("It changed.") }));
      assert.deepEqual(await read("bo"), [null, "withheld", true, false, null]);
      assert.deepEqual(await read("ann"), ["moved", "statement_moved", true, true, null]);
      assert.deepEqual([await fed("bo"), await fed("ann")], [["approved_unsent"], ["approved_rests_moved"]]);
    },

  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "a cite given at an older edition is kept at the newest that claims the same, and the version that did so says at which it was given":
    async (state, env) => {
      const w = world(state, env);
      const { publish } = await findingOf(w);
      const first = await publish();
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const claim = "The lease was approved without a vote.";
      const citing = (finding: typeof first): { readonly marks: readonly SentenceMark[] } => ({
        marks: [mark(claim, { cites: [{ finding }] })],
      });
      const { text } = await prepare(w, action, claim, citing(first));
      const read = async (version: number) =>
        (await readAs(w, text, "bo", version)).sentences[0]?.cites.map((one) =>
          "finding" in one && one.finding.from === "published" ? [one.finding.at.edition, one.movedFrom] : null,
        );
      assert.deepEqual(await read(1), [[1, undefined]]);
      const second = await publish(first.case as never);
      assert.equal(second.edition, 2);
      const { sentences } = await revise(w, text, `${claim} Please answer us.`, citing(first));
      assert.equal(sentences[0]?.cites.length, 1);
      assert.deepEqual(await read(2), [[2, 1]]);
      await revise(w, text, `${claim} Please answer us soon.`, citing(second));
      assert.deepEqual([await read(3), await read(2)], [[[2, undefined]], [[2, 1]]]);
    },

  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  "nobody is asked why the name under a letter stays, nor what the record filled in, until a member changes that":
    async (state, env) => {
      const w = world(state, env);
      const { office, determination } = await oneOfEach(w);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, office, { rests, tier: "file_freely" });
      const letter =
        "We write of {{act_day}}. We heard of it on 2026-05-01. It cost $90,000.\n\nYours truly,\nAnn Smith";
      const { text, ...shown } = await prepare(w, action, letter);
      assert.equal(shown.sentences[0]?.words, "We write of 2026-05-01.");
      // That it cites nothing is told, and no word of it as one that something would have to hold.
      assert.deepEqual(shown.sentences[0]?.faults, [{ code: "sentence_unsupported", said: null }]);
      const asked = async () => (await w.done("ann", beforeApproving, { text })).stays.map(({ sentence }) => sentence);
      const typed = ["We heard of it on 2026-05-01.", "It cost $90,000."];
      assert.deepEqual(await asked(), typed);
      const { approval } = await approve(w, text);
      assert.deepEqual(
        approval.stays.map(({ sentence }) => sentence),
        typed,
      );
      await revise(w, text, letter.replace("Ann Smith", "Ann Smith wrote it"), { fills: { act_day: "2026-05-02" } });
      assert.deepEqual(await asked(), ["We write of 2026-05-02.", ...typed, "Yours truly,\nAnn Smith wrote it"]);
    },
});

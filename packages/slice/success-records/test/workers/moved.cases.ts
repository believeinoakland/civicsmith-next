// Whether anything a case is given moved, though it was undone, and though nobody noted it yet.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { endCure } from "@civicsmith/slice-breach-effects";
import { expungeFromDeterminations, readDetermination } from "@civicsmith/slice-determinations";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { carryOutcome, expungeFromSuccessRecords, type OutcomeCarriedAsked, withdrawCarried } from "../../contract.ts";
import { caseOf } from "./given.ts";
import {
  answered,
  answers,
  breach,
  carrying,
  cured,
  day,
  event,
  foundPublished,
  governs,
  harm,
  piece,
  placedAt,
  putRight,
  recorded,
  rested,
  says,
  stating,
} from "./support.ts";
import { ownActsOf, preparedOf, world } from "./world.ts";

const carry = async (w: World, its: { readonly case: string }, what: OutcomeCarriedAsked) => {
  await rested();
  return (await w.done("ann", carryOutcome, carrying(what, its))).carried.carried;
};

const reopened = async (w: World, question: string) => {
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", reopenQuestion, { question, seen, reason: "Another letter came.", acknowledged: [] });
};

// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const Cases = casesObject({
  "a case is told of what is carried to it and taken back, and of how what it is given stands": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { moved, slot, of } = caseOf(w, its.found);
    assert.deepEqual([await moved(), await moved()], [true, false]);
    assert.equal(slot.movedAfter("PROJ-any" as Id<string>, of, "no position of its own"), null);

    const part = await harm(w, its);
    await putRight(w, its, part);
    const cure = await cured(w, its, await its.kept());
    // Another judgment on the finding is given to the case too; what is said of its harm is not, until it is carried.
    assert.deepEqual([await moved(), await moved()], [true, false]);
    await putRight(w, its, part, false);
    await putRight(w, its, part);
    assert.equal(await moved(), false);
    const carried = await carry(w, its, { addressed: part });
    await w.done("ann", withdrawCarried, { carried });
    assert.equal(await moved(), true, "carried and taken back, it is as it was, and a check made between is void");
    await carry(w, its, { addressed: part });
    await carry(w, its, { cure });
    assert.deepEqual([await moved(), await moved()], [true, false]);
    await putRight(w, its, part);
    assert.deepEqual(
      [await moved(), await moved()],
      [true, false],
      "the statement it was carried on is no more the latest",
    );
    await w.done("ann", endCure, { cure, why: says("The vote was void.") });
    assert.deepEqual([await moved(), await moved()], [true, false]);
    await its.determined("compliant", its.act, its.findings, { inPlaceOf: its.id });
    assert.deepEqual([await moved(), await moved()], [true, false]);
  },

  "a determination made between the two times a case asks is told as moved": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { moved, offices, read } = caseOf(w, its.found);
    // As a case is made: where everything stands, whose acts are judged, and what was determined.
    await moved();
    const named = (await offices())?.map(({ determination }) => determination);
    const by = await its.determined("compliant");
    const stated = (await read())?.determinations.map(({ determination }) => determination);
    assert.deepEqual([named, stated], [[its.id], [its.id, by]]);
    assert.deepEqual([await moved(), await moved()], [true, false]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a case is told that words it states were removed for good, however what they are of stands by then, and of no others":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { slot, of } = caseOf(w, its.found);
      let last: string | null = null;
      const words: Parameters<typeof slot.movedAfter>[1]["words"][number][] = [];
      const gone = () => {
        const now = slot.movedAfter(TIPS, { ...of, words }, last);
        last = now?.next ?? null;
        return now?.expunged;
      };
      const cause = { says: says("The clerk was away.") };
      const other = await event(w, day("2024-06-10"));
      const determination = await its.determined("noncompliant", other, its.findings, { cause });
      const act = (await w.done("ann", readDetermination, { determination })).determination.cause?.says.act;
      words.push({ determination });
      assert.equal(gone(), false);
      await its.determined("compliant", other, its.findings, { inPlaceOf: determination });
      assert.equal(gone(), false);
      const ground = { ground: "unlawful_to_hold" } as const;
      const reason = "It named a witness.";
      await w.done("ann", expungeFromDeterminations, { what: [{ act: act ?? "" }], ground, reason });
      assert.deepEqual([gone(), gone()], [true, false]);

      const part = await harm(w, its);
      const { why } = (await putRight(w, its, part)).consequence.addressed[0] ?? {};
      const carried = await carry(w, its, { addressed: part });
      words.push({ carried }, { determination: its.id as Id<string> });
      assert.equal(gone(), false);
      await w.done("ann", expungeFromDeterminations, { what: [{ act: why?.act ?? "" }], ground, reason });
      assert.equal(gone(), false, "no case says why a harm was put right");

      // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
      const preparation = "PREP-1" as Id<"PREP">;
      const one = {
        ...{ preparation, as: its.found.edition, finding: its.found.question as Id<"INQ">, version: "first" },
        ...({ role: "relied_on", checkedAt: "2026-01-01T00:00:00Z" as Instant } as const),
      };
      preparedOf(w).held = {
        findings: () => ({ held: [one], untold: false }),
        stands: () => ({ is: "held" }),
        movedAfter: (_project, after) => ({ moved: [], next: after }),
      };
      const held = [{ from: "held", preparation, finding: its.found.question }] as const;
      await its.determined("noncompliant", its.act, held, { inPlaceOf: its.id });
      assert.equal(gone(), false);
      await w.done("ann", expungeFromSuccessRecords, { acts: [carried], ground, reason });
      assert.deepEqual([gone(), gone()], [true, false], "its breach waits by now for a held case");
    },

  "a case is told where a determination that stands reads otherwise, one that only an outcome names too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { moved, read, chosen } = caseOf(w, its.found);
    const days = async (who?: "bo") => {
      const given = await read(who);
      return [given?.determinations.map(({ act }) => act.when?.value), given?.unseen];
    };
    assert.deepEqual([await moved(), await moved()], [true, false]);
    await placedAt(w, its.act, "2024-06-04");
    assert.deepEqual([await moved(), await moved()], [true, false]);
    // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
    // A member's word of another day than its papers give says no day in a case.
    assert.deepEqual(await days(), [[undefined], false]);

    // The later act is judged on a finding of another case, so that only the cure brings it into this one.
    const other = await foundPublished(w, "Was the vote recorded?");
    const later = await event(w, day("2024-09-10"));
    const on = [{ from: "published", ...other.edition, finding: other.question }] as const;
    const by = await its.determined("compliant", later, on);
    const cure = await cured(w, its, by);
    assert.equal(await moved(), false);
    chosen.also.add(by);
    await carry(w, its, { cure });
    assert.deepEqual([await moved(), await moved()], [true, false]);
    await placedAt(w, later, "2024-09-11");
    assert.deepEqual([await moved(), await moved()], [true, false]);
    assert.deepEqual(await days(), [[undefined, undefined], false]);

    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    // A paper that gives another day says it while it counts here, and nothing once another project alone holds it.
    const { document } = await bring(w, "The lease was signed on 5 June 2024.");
    const passage = { document, extent: paragraph(0) };
    const dated = { passage, kind: "meeting", value: day("2024-06-05"), method: "read" };
    const { id: datedFact } = await w.done("ann", askForDate, dated);
    const act = await event(w, day("2024-06-03"));
    await its.determined("compliant", act);
    await governs(w, act, { datedFact, passage });
    assert.deepEqual(await days(), [[undefined, "2024-06-05", undefined], false]);
    await limit(w, document, [DUES]);
    const without = [[undefined, "2024-06-03", undefined], false];
    assert.deepEqual([await days(), await days("bo")], [without, without]);
  },

  "a success is told of whenever anything under a question that shows it moved": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { moved, read, cites } = caseOf(w, its.found);
    cites.all = true;
    const letter = await piece(w, "The harbour master's letter.");
    const about = await answered(w, "Is the lease put to a vote now?", letter.document);
    const act = await event(w, day("2024-06-03"));
    const { success } = await recorded(w, stating({ event: act }, [{ question: about.question }]));
    const carried = await carry(w, its, { success });
    await moved();
    await reopened(w, about.question);
    await answers(w, about.question, "second");
    assert.deepEqual([await moved(), await moved()], [true, false], "answered anew, it shows the same as before");
    assert.deepEqual((await read())?.carried, [carried]);

    // canon:8ghvb1 — Undetermined is a first-class answer
    const acts = ownActsOf(w);
    const { own } = acts;
    acts.own = null;
    assert.deepEqual([await moved(), await read()], [null, null], "what can't be told is neither moved nor ended");
    acts.own = own;
    assert.deepEqual([await moved(), (await read())?.carried], [false, [carried]]);

    // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
    acts.own?.add(letter.document as Id<string>);
    assert.deepEqual([await moved(), await moved()], [true, false], "no feed tells of it, and it is seen as it stands");
    assert.deepEqual([(await read())?.carried, (await read())?.ended], [[], [carried]]);
    // A question that nothing carried rests on is none of the case's.
    const other = await answered(w, "Is the ferry on time?", letter.document);
    await reopened(w, other.question);
    assert.equal(await moved(), false);
  },
});

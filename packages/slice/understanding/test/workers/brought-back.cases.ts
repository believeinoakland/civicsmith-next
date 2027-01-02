// Bringing back what a side decided of something noticed: for that side alone, and as though it had decided nothing.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, at, START, TIPS, type Who, type World } from "@civicsmith/world";
import {
  adoptedInto,
  askOfNoticed,
  decideNoticed,
  decisionsBy,
  noticedDecisions,
  noticedFindings,
  readNoticed,
  UNDERSTANDING_PACKAGE,
} from "../../contract.ts";
import { idOf, instance, noticing, row, said, understandingOf, world } from "./world.ts";

const PAGE = { after: null, limit: 50 };
type Decide = ArgsOf<typeof decideNoticed>["decide"];
const decide = (w: World, who: Who, finding: string, project: string | null, as: Decide) => {
  const isAsked = as === "deferred" || as === "set_aside";
  return w.refused(who, decideNoticed, { finding, project, decide: as, reason: isAsked ? said("Not now.") : null });
};
/** Whether bo, of TIPS, cy, of DUES, and dee, of none, are told of it. */
const told = async (w: World) => {
  const all: boolean[] = [];
  for (const who of ["bo", "cy", "dee"] as const) all.push((await w.items(who, UNDERSTANDING_PACKAGE)).length > 0);
  return all;
};
/** Something noticed for no project, by its key. */
async function noticed(w: World): Promise<string> {
  const instances = [instance([row(w, "one")], at(START))];
  noticing(w).checks.push({ check: "bids", version: 1, project: null, rate: "0.10", instances });
  const { items } = await w.done("dee", noticedFindings, { project: null, states: null, ...PAGE });
  return String(items[0]?.finding);
}

export const Cases = casesObject({
  // canon:bwp4zd — Setting a finding aside is recorded with its reason
  "what one member set aside for the team another brings back for everybody, once, and both acts stay": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const finding = await noticed(w);
    assert.equal(await decide(w, "cy", finding, null, "open"), "noticed_undecided");
    assert.equal(await decide(w, "dee", finding, null, "set_aside"), "accepted");
    assert.deepEqual(await told(w), [false, false, false]);

    assert.equal(await decide(w, "cy", finding, null, "open"), "accepted");
    assert.deepEqual(await told(w), [true, true, true]);
    const of = async (states: ArgsOf<typeof noticedFindings>["states"]) =>
      (await w.done("bo", noticedFindings, { project: null, states, ...PAGE })).items.map(({ decision }) => decision);
    assert.deepEqual([await of(["open"]), await of(["set_aside"])], [[null], []]);
    assert.equal((await w.done("bo", readNoticed, { finding, project: null, ...PAGE })).finding.decision, null);
    const { items } = await w.done("bo", noticedDecisions, { project: null, finding, ...PAGE });
    assert.deepEqual(
      items.map(({ decision, last }) => [decision.did, last]),
      [
        ["reopened", true],
        ["set_aside", false],
      ],
    );
    assert.equal(await decide(w, "bo", finding, null, "open"), "noticed_undecided");

    // A question made of it stands, and isn't undone here.
    const words = said("Why do two bids share an address?");
    await w.done("dee", askOfNoticed, { finding, project: null, words, about: [], acknowledged: [] });
    assert.equal(await decide(w, "cy", finding, null, "open"), "noticed_undecided");
  },

  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  "a project that brings back its own decision has none, so that what the team decided holds for its members again":
    async (state, env) => {
      const w = world(state, env);
      const finding = await noticed(w);
      const adopted = async () => {
        const read = await adoptedInto(understandingOf(w), await w.as("bo"), TIPS, null, 50);
        return read.ok ? read.value.items.length : read.code;
      };
      assert.equal(await decide(w, "bo", finding, TIPS, "adopted"), "accepted");
      assert.equal(await adopted(), 1);
      assert.equal(await decide(w, "bo", finding, TIPS, "open"), "accepted");
      assert.equal(await adopted(), 0);
      assert.deepEqual(await told(w), [true, true, true]);

      assert.equal(await decide(w, "dee", finding, null, "set_aside"), "accepted");
      assert.equal(await decide(w, "bo", finding, TIPS, "deferred"), "accepted");
      assert.equal(await decide(w, "bo", finding, TIPS, "open"), "accepted");
      assert.deepEqual(await told(w), [false, false, false]);
      const { items } = await w.done("bo", noticedFindings, { project: TIPS, states: null, ...PAGE });
      assert.deepEqual(
        items.map(({ decision }) => decision),
        [null],
      );
      // canon:z0917b — Pursuit record
      const pursued = await decisionsBy(understandingOf(w), await w.as("bo"), [idOf(TIPS)], null, 50);
      assert.deepEqual(
        pursued.map(({ did }) => did),
        ["deferred", "adopted"],
      );
    },
});

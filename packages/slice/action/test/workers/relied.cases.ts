// A statement that stands on an action by another team's case, as a member is told of it before the action is started.
import assert from "node:assert/strict";
import { ruleList } from "@civicsmith/found-jurisdictions";
import { recordGiver } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { AcceptedCase } from "@civicsmith/slice-action-keeping";
import { actNamed } from "@civicsmith/slice-determinations";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, value, type World } from "@civicsmith/world";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { PART } from "@civicsmith/world/stated-cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { determinationsOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { judgeStated } from "../../contract.ts";
import { open, statementOn } from "./opening.ts";
import { acceptedOf, actionsOf, started, states, world } from "./world.ts";

/** A passage of a paper that nobody gave. */
async function nobodys(w: World, text: string) {
  const { document } = await bring(w, text);
  const said = { document, arrived: arrivedAt(w, document), giver: "no_one", reason: "It lay there." } as const;
  await w.done("ann", recordGiver, said);
  return { document, extent: paragraph(0) };
}
/** Gives a thing a number that such a paper has. */
async function numbered(w: World, its: string, space: string, given: string) {
  const basis = await nobodys(w, `It has the number ${given}.`);
  await w.done("ann", addIdentifier, { entity: its, space, value: given, valid: null, basis } as never);
}
/** An award of a contract that has a number, by which another team's case can tell of the same act for certain. */
async function awarded(w: World) {
  const contract = await entity(w, "contract", "Pier repair");
  await numbered(w, contract, "contract", "2041-17");
  const passage = await nobodys(w, "Pier repair was awarded on 2026-05-01.");
  const day = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
  const { id: event } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [contract] },
    ...{ within: null, date: { passage, kind: "issued", value: day, method: "read" } },
  } as never);
  return event;
}

export const Cases = casesObject({
  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  "whose case a statement stands by, which edition and what that team has at stake is told before the action is started":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const { office, rule, question, project } = one;
      await numbered(w, office, "office", "SEAT-007");
      const event = await awarded(w);
      const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
      const determination = await judged(w, { event, office, rule, findings }, "noncompliant");
      const of = statementOn({ ...one, determination });
      // No case of the team's own states it.
      (await open(w, one, of))();
      // Each look is a call of its own, since a call asks but once what the accepted cases state.
      const before = async () => value(judgeStated(actionsOf(w), await w.as("ann"), states(office, { states: [of] })));
      assert.deepEqual(
        (await before()).refusedFor.map(({ code }) => code),
        ["no_statement"],
      );

      const act = { project, event: id(event), office: id(office) };
      const { named } = actNamed(determinationsOf(w), act, null, null, () => true);
      const list = ruleList("port-ellery-contracts-over-50000") ?? assert.fail("the list isn't there");
      const theirs: AcceptedCase = {
        ...{ team: "harbor-watch", case: id("CASE-2026-bbbbbbbbbbbbbbbb") as Id<"CASE">, edition: 2, findings: [] },
        stake: { says: "Two of us keep a boat at the pier." },
      };
      acceptedOf(w).states = [{ act: named, list, part: PART, reads: "not_followed", in: theirs }];
      const told = await before();
      assert.deepEqual(told.refusedFor, []);
      assert.deepEqual(
        told.discloses.filter(({ discloses }) => discloses === "another_teams_case"),
        [{ discloses: "another_teams_case", ...theirs }],
      );
      // It is what the action discloses once it is started.
      assert.deepEqual((await started(w, office, { states: [of] })).discloses, told.discloses);
    },
});

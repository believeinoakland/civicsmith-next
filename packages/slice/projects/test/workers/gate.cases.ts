import assert from "node:assert/strict";
import type { Op } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, MINE, TIPS } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { bare, condition, drawn, evidence, FIRST, objective, stated } from "./support.ts";
import { world } from "./world.ts";

type Contract = typeof C;
type OpName = {
  [N in keyof Contract]: Contract[N] extends Op<infer _A, infer _T, infer _K, infer _N> ? N : never;
}[keyof Contract];
/** Every op of the contract with arguments of its shape, but for the project, so that one added later is held to it too. */
const ASKED: { readonly [N in OpName]: Omit<ArgsOf<Contract[N]>, "project"> } = {
  closeProject: { as: "resolved", why: null, supersededBy: null },
  reopenProject: { reason: "Again." },
  projectLife: FIRST,
  projectStage: {},
  caseReadiness: FIRST,
  stateObjective: objective("Whether."),
  setCondition: condition([]),
  objectiveHistory: FIRST,
  progressOf: {},
  instancesOf: { need: "need-x", state: null, ...FIRST },
  gapsOf: FIRST,
  draftReport: { question: null, ...FIRST },
  watchWork: { watched: true, reason: "To see." },
  readProject: {},
  flagsOn: FIRST,
  lookedAtFlag: { on: "work", note: bare("Read."), seen: "work" },
  startFrom: { from: TIPS, reason: "To begin." },
  wordsKept: FIRST,
  expungeFromProject: { what: { purged: "INQ-2026-x" }, ground: { ground: "confidential" }, reason: "It is." },
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "every op answers of a hidden project as of none, and lets only members who joined act": async (state, env) => {
    const w = world(state, env);
    for (const [name, args] of Object.entries(ASKED)) {
      const op = C[name as OpName] as unknown as Op<never, never, string, never>;
      const asked = (project: string) => ({ ...args, project }) as never;
      const isAct = op.description.nature === "authored";
      const [hidden, absent] = [
        await w.ask("dee", op, asked(MINE)),
        await w.ask("dee", op, asked("PROJ-2026-zzzzzzzzzzzzzzzz")),
      ];
      assert.deepEqual(hidden, absent, name);
      assert.equal(hidden.ok === false && hidden.code, "project_absent", name);
      assert.equal(await w.refused("dee", op, asked(TIPS)), "not_a_participant", name);
      // Whoever a published case lets in reads, and doesn't act.
      aboveOf(w).opened.set(TIPS, "team");
      const answer = await w.refused("dee", op, asked(TIPS));
      assert.ok(
        isAct ? answer === "not_a_participant" : !["not_a_participant", "project_absent"].includes(answer),
        name,
      );
      aboveOf(w).opened.delete(TIPS);
    }
  },

  // canon:m3nb22 — A count is a disclosure
  "one let in by a published case isn't told what would tell of a source, and is told that something is withheld":
    async (state, env) => {
      const w = world(state, env);
      const question = await drawn(w, "Who took the tips?");
      const { statement } = await stated(w, "Whether the tips were shared.");
      await w.done("ann", C.setCondition, condition([evidence(question), evidence(await opened(w, "Who kept them?"))]));
      const { opened: to, tells } = aboveOf(w);
      to.set(TIPS, "team");
      tells.add(statement.act).add(question);
      const shown = await w.done("dee", C.readProject, { project: TIPS });
      assert.deepEqual([shown.objective?.statement.words, shown.objective?.statement.gone], [null, "source"]);
      assert.deepEqual([shown.condition?.needs.length, shown.questions.open, shown.withheld], [1, 0, true]);
      const { gaps } = await w.done("dee", C.gapsOf, { project: TIPS, ...FIRST });
      assert.deepEqual([gaps.items.length, gaps.sourceWithheld], [1, true]);
      const words = await w.done("dee", C.wordsKept, { project: TIPS, ...FIRST });
      assert.equal(words.items.find(({ on }) => on === "objective")?.written.gone, "source");
      const mine = await w.done("bo", C.readProject, { project: TIPS });
      assert.deepEqual([mine.objective?.statement.gone, mine.withheld], [null, false]);
    },
});

// A calculation that the assistant proposed is of the project that it was asked in, where whoever takes it up takes part in
// that; else of none.
import assert from "node:assert/strict";
import { readCalculation } from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptAnalysisProposal, proposeToAnalysis } from "../../contract.ts";
import { act, column, counting, looked, PROJECT_A, refusedWith, table, value, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a recipe proposed in a project is made in it by who takes part, and in none by who only sees it, or where it was proposed in none":
    async (s) => {
      const w = await world(s);
      const { ann, bo, ada, inRun, assistant } = w.ctx;
      for (const member of ["ann", "ada"]) w.suggesting.add(member);
      const columns = [column("office"), column("closed")];
      const { key } = value(await table(w, "office,closed\r\nClerk,yes\r\nPorts,no\r\n", columns)).written;
      const made = async (proposer: typeof ann, taker: typeof ann) => {
        const sent = { request: null, proposal: counting({ table: key }) };
        const { proposal } = value(await act(w, proposeToAnalysis, sent, proposer));
        const taking = { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." };
        const calculation = (await wrote(w, acceptAnalysisProposal, taking, taker)).made;
        return calculation ?? assert.fail("a calculation was made");
      };
      const focus = async (calculation: string, ctx = ann) =>
        (await looked(w, readCalculation, { calculation }, ctx)).focus;

      // Ann joined the project that the run is over, and Bo can't see it: the calculation is fenced with it.
      const hers = await made(inRun, ann);
      assert.equal(await focus(hers), PROJECT_A);
      refusedWith(await act(w, readCalculation, { calculation: hers }, bo), "calculation_unknown");

      // Ada sees every project and was only invited to this one.
      w.fakes.positions.set(`ada ${PROJECT_A}`, "invited");
      const custodys = await made(inRun, ada);
      assert.deepEqual([await focus(custodys, ada), await focus(custodys, bo)], [null, null]);

      const ofNone = await made(assistant, ann);
      assert.deepEqual([await focus(ofNone), await focus(ofNone, bo)], [null, null]);
    },
});

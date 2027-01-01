// A member whose suggestions are off, or a team with no AI at all, asks for work in analysis, which a member then does.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForAnalysis, openAnalysisProposals, proposeToAnalysis } from "../../contract.ts";
import { act, column, looked, refusedWith, requestId, table, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  "a member asks though their suggestions are off, and where nothing can say that they are on; nothing is proposed to them for it":
    async (state) => {
      const w = await world(state, { suggestionsReader: false });
      const columns = [column("office"), column("closed")];
      const { key } = value(await table(w, "office,closed\r\nClerk,yes\r\n", columns)).written;
      const recipe = { question: "How many?", tables: [key], documents: [], facts: [], calculations: [] };
      for (const ask of [{ recipe }, { types: { table: key } }]) {
        const { request } = value(await act(w, askForAnalysis, { project: null, ask })).written;
        assert.equal(w.requests.at(-1)?.id, request);
      }
      assert.equal(w.requests.length, 2);
      const types = { types: { table: key, columns } };
      refusedWith(await act(w, proposeToAnalysis, { request: requestId(1), proposal: types }), "suggestions_off");
      const open = await looked(w, openAnalysisProposals, { request: null, after: null, limit: 9 });
      assert.deepEqual(open.items, []);
    },
});

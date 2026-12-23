// Documents' text, from the file a member brings to a passage found and cited.
import assert from "node:assert/strict";
import { cite } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { asked, hitsOf, idsOf, laneOf, searched } from "./asks.ts";
import { value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:88715r — The index is maintained in the same write that changes what it indexes
  // canon:rg6180 — Content comes into being on the first reference to it; searching creates none
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  "a file a member brought is read, a passage of it is found by its words, and that passage is cited": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The council met.\n\nIt approved the sewer contract with Harbor Paving.\n");
    const answer = await searched(w, "sewer contract");
    const [hit, ...more] = hitsOf(answer, "passages");
    assert.deepEqual(more, []);
    assert.ok(hit !== undefined);
    assert.equal(hit.document, document);
    assert.equal(hit.excerpt.text, "It approved the sewer contract with Harbor Paving.");
    assert.deepEqual(
      hit.excerpt.matches.map(({ from, to }) => hit.excerpt.text.slice(from, to)),
      ["sewer", "contract"],
    );
    assert.deepEqual([hit.part, hit.says, hit.hidden, hit.machineRead], ["body", "document", false, false]);
    assert.deepEqual(idsOf(answer, "content"), []);
    const lane = laneOf(answer, "passages");
    assert.deepEqual(lane.searched && [lane.looked, lane.order, lane.next], ["whole", { by: "relevance" }, null]);
    assert.deepEqual(
      answer.documents.map((one) => [one.document, one.text.text, one.name]),
      [[document, "read", "minutes.txt"]],
    );
    const cited = value(await cite(w.contents, await w.as("ann"), document as never, hit.place as never));
    assert.equal(cited.document, document);
  },
});

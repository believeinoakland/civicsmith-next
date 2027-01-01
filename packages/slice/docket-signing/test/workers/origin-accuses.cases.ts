// The line by which the team says where a document came from goes out with an entry, so it accuses nobody either.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { unprepared } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a line on where a document came from that accuses somebody is refused, and an address never is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.fetched("stake?sig=1", "The stake is ten shares.\n");
    const from = (origin: string) =>
      unprepared(w, {
        ...{ place: "disclosure", case: of, edition: 1, says: "We hold a stake in the port.", drafted: null },
        ...{ document: { document, origin, printed: { is: "none" } }, answers: null },
      });
    const refused = (word: string) => ({
      code: "words_accuse",
      tells: [
        ["field", "origin"],
        ["forbidden_word", word],
      ],
    });
    assert.deepEqual(await from("A copy from the clerk. The clerk lied to the board."), refused("lied"));
    assert.deepEqual(await from("The file of how the board violated the charter"), refused("violated"));
    const accepted = { code: "accepted", tells: [] };
    assert.deepEqual(await from("The clerk's counter"), accepted);
    assert.deepEqual(await from("https://port.example.gov/how-the-board-violated-the-charter"), accepted);
  },
});

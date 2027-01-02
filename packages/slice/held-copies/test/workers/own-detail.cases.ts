// A detail of a source whose own row went: the members named to read it stay known, and it is theirs alone to hand over.
import assert from "node:assert/strict";
import { expungeDetail, recordDisclosure } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { makeMyLawyersFile } from "../../contract.ts";
import { downloaded, given, heldByAnn, offeredTo, ownOf } from "./own.ts";
import { lockOf, ownPartFor, read, world } from "./world.ts";

export const Cases = casesObject({
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a detail that was removed goes to the member named to read it, and who only knows of the source isn't told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // The whole team sees the document, and so the source; cy alone is named to read who they are.
    const { source } = await given(w, "They keep two sets of books.\n");
    const { entry } = await w.done("ann", recordDisclosure, {
      source,
      revealed: { kind: "name", value: "Jo Marsh" },
      revealing: { how: "source" },
      knownTo: "member",
      publicAt: null,
      evidence: { words: "They told me at the pier.", cites: null },
      readers: ["cy"],
      supersedes: null,
      confirms: null,
    });
    const hold = await heldByAnn(w);
    await w.done("ann", expungeDetail, {
      source,
      entry,
      ground: { ground: "confidential" },
      reason: "It was told in confidence.",
    });
    await w.settle();

    const { part } = await downloaded(w, hold);
    const team = await read(part.entries);
    assert.ok(!team.all.includes("Jo Marsh"));
    for (const who of ["ann", "bo", "dee", "eve"] as const) assert.deepEqual(await ownOf(w, who), []);

    const { file } = await offeredTo(w, "cy");
    await w.done("cy", makeMyLawyersFile, { file, lock: await lockOf(w) });
    w.clock.advance(DAY);
    const { copies } = await read(value(await ownPartFor(w, "cy", file)).entries);
    assert.deepEqual(
      copies.map(({ table, row }) => [table, row.entry, row.value]),
      [["intake-sources/detail", entry, "Jo Marsh"]],
    );
    assert.match(String(copies[0]?.row.evidence), /at the pier/);
  },
});

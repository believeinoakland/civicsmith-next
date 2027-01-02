// Who comes to see a source only after a file was downloaded is told with the next download, and nobody twice.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, TIPS, value } from "@civicsmith/world";
import { makeMyLawyersFile } from "../../contract.ts";
import { downloaded, expunged, given, heldByAnn, offeredTo, ownOf, toldOwn } from "./own.ts";
import { lockOf, ownPartFor, partFor, read, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "who sees a source by a later download is told with that one, and can hand it over, and nobody is told twice": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const tip = await given(w, "They keep two sets of books.\n", [TIPS]);
    const hold = await heldByAnn(w);
    await expunged(w, [tip]);
    const { taking } = await downloaded(w, hold);
    const first = await offeredTo(w, "bo");
    assert.deepEqual(await ownOf(w, "dee"), []);

    // Nothing is looked at between two downloads.
    (w.here.projects.get(TIPS) ?? assert.fail()).joined.add("dee");
    w.clock.advance(HOUR);
    assert.deepEqual([await ownOf(w, "dee"), await toldOwn(w, "dee")], [[], []]);

    value(await partFor(w, "ann", taking));
    const { file, told, stands } = await offeredTo(w, "dee");
    assert.equal(stands, "offered");
    assert.ok(told > first.told);
    value(await partFor(w, "ann", taking));
    assert.deepEqual(await offeredTo(w, "bo"), first);
    for (const who of ["ann", "bo", "dee"] as const) assert.deepEqual(await toldOwn(w, who), ["own_file_offered"]);
    for (const who of ["cy", "eve"] as const) assert.deepEqual([await ownOf(w, who), await toldOwn(w, who)], [[], []]);

    await w.done("dee", makeMyLawyersFile, { file, lock: await lockOf(w) });
    w.clock.advance(DAY);
    const { files } = await read(value(await ownPartFor(w, "dee", file)).entries);
    assert.equal(files.get(sha256(tip.bytes)), tip.text);
  },
});

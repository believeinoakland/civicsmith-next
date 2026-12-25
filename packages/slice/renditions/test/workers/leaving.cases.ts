// What leaves with a document that is expunged, and what a copy put back does.
import assert from "node:assert/strict";
import { arm } from "@civicsmith/kernel-scheduler";
import { tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { carry, markPhoto, photoMarks, withdrawMark } from "../../contract.ts";
import { authored, photo } from "./images.ts";
import { DAY, everyRow, id, world } from "./support.ts";

const WORD = "quibblesome";

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged document takes its marks and its copies with it, leaving tombstones": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(authored(`It was ${WORD}`, "Ada"));
    const shot = await w.read(await photo(8, 8));
    const area = { box: [0, 0, 2, 2] as const, shows: "staff" as const, reason: WORD };
    const marked = await w.done("ann", markPhoto, { document: shot, areas: [area] });
    await w.done("ann", withdrawMark, { mark: marked.marks[0]?.mark ?? "", reason: WORD });
    await w.done("ann", markPhoto, { document: shot, areas: [] });
    assert.ok(everyRow(w).includes(WORD));
    const files = w.files.derived().length;
    for (const one of [document, shot]) await w.expunge(one);
    const rows = everyRow(w);
    for (const gone of [WORD, document, shot]) assert.ok(!rows.includes(gone), `${gone} is still held`);
    const left = tombstones(w.start.store, 0, 1000).tombstones.map(({ table }) => String(table));
    for (const table of ["mark", "mark_withdrawn", "copy"])
      assert.ok(left.includes(table), `${table} has a tombstone among ${left}`);
    assert.ok(files > 0);
    await w.pass(DAY);
    assert.deepEqual(w.files.derived(), []);
  },
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "in a copy put back the copies are made again": async (state, env) => {
    const w = await world(state, env);
    const shot = await w.read(await photo(8, 8));
    await w.done("ann", markPhoto, { document: shot, areas: [] });
    w.forget("copy", "copy_file", "covered", "archive", "reached");
    const ann = await w.as("ann");
    assert.deepEqual(await carry(w.renditions, ann, [id(shot)], () => []), [{ as: "waiting", is: "photo" }]);
    await arm(w.start.scheduler);
    await w.settle();
    assert.equal((await w.done("ann", photoMarks, { document: shot })).copy.is, "made");
  },
});

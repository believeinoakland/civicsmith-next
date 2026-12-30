// What the package that signs a prepared case is given of it, whom each thing is given to, and what the last looks say.
import assert from "node:assert/strict";
import type { OwedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, SECOND, TIPS, value } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { type Id, pause, prepare, readBack, ready } from "./support.ts";
import { preparationOf, slotsOf, world } from "./world.ts";

const project = TIPS as Id<string>;
const all = { offset: 0, length: 1_000_000 };

export const Cases = casesObject({
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  // canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  "a held case is given whole, with the files its text states, to whoever prepared it and to nobody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft, bytes, question } = await ready(w);
    const { preparation, as, sha256 } = await prepare(w, draft);
    const preparing = preparationOf(w);
    const ann = await w.as("ann");
    const prepared = value(C.preparedFor(preparing, ann, project, preparation));
    const { text } = await readBack(w, preparation);
    assert.deepEqual([prepared.text, prepared.as, prepared.sha256, prepared.project], [text, as, sha256, TIPS]);
    assert.equal(prepared.document.case, as.case);
    assert.ok((await C.recheck(preparing, ann, prepared)).ok);
    assert.deepEqual(C.lastLook(preparing, ann, prepared), { ok: true, value: true });

    await pause();
    const [material] = prepared.document.materials;
    const document = material?.sha256 as OwedFile["sha256"];
    const owed: OwedFile = { sha256: document, as: { is: "original", material: document } };
    const given = value(await C.readOwedFile(preparing, ann, prepared, owed, all));
    assert.deepEqual([given.bytes, given.size], [bytes, bytes.length]);
    const part = value(await C.readOwedFile(preparing, ann, prepared, owed, { offset: 3, length: 4 }));
    assert.deepEqual([part.bytes, part.size], [bytes.slice(3, 7), bytes.length]);
    const words = { sha256: material?.text, as: { is: "extracted_text", material: document } } as OwedFile;
    assert.equal(value(await C.readOwedFile(preparing, ann, prepared, words, all)).size > 0, true);
    const other = { sha256, as: { is: "case_document" } } as OwedFile;
    const refused = async (...asked: Parameters<typeof C.readOwedFile>) => {
      const read = await C.readOwedFile(...asked);
      return read.ok ? "given" : read.code;
    };
    assert.equal(await refused(preparing, ann, prepared, other, all), "file_not_owed");
    assert.equal(await refused(preparing, ann, prepared, owed, { offset: -1, length: 4 }), "range_malformed");

    await pause();
    w.here.projects.get(TIPS)?.owners.add("bo");
    const asked = async (who: Parameters<typeof w.as>[0]) => {
      await pause();
      const ctx = await w.as(who);
      const codes = [
        C.preparedFor(preparing, ctx, project, preparation),
        await C.recheck(preparing, ctx, prepared),
        C.lastLook(preparing, ctx, prepared),
        await C.readOwedFile(preparing, ctx, prepared, owed, all),
        C.preparedWithheld(preparing, ctx, project, preparation),
      ].map((one) => (one.ok ? "given" : one.code));
      return [...new Set(codes)];
    };
    assert.deepEqual(await asked("bo"), ["prepared_by_another", "given"]);
    for (const who of ["cy", { away: "ann" }, aiIn(project)] as const)
      assert.deepEqual(await asked(who), ["preparation_unknown"]);
    const withheld = { stands: { is: "held" }, findings: [question], unseen: false, withheld: [] };
    assert.deepEqual(value(C.preparedWithheld(preparing, await w.as("bo"), project, preparation)), withheld);

    // Once its check is void, nothing goes out for it, and why is told to whoever signs.
    slotsOf(w).moved.outward += 1;
    await w.pass(SECOND);
    const voided = { is: "void", why: ["actions_changed"], findings: [] };
    for (const told of [await C.recheck(preparing, ann, prepared), C.lastLook(preparing, ann, prepared)])
      assert.deepEqual(told, { ok: false, code: "not_held", state: voided });
    assert.equal(await refused(preparing, ann, prepared, owed, all), "not_held");
    assert.deepEqual(C.preparedFor(preparing, ann, project, preparation), { ok: false, code: "not_held" });
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:36t8tj — The checks before signing
  "what can't be read stops a signing and is told as that, and what is found to fail never is": async (state, env) => {
    const w = world(state, env);
    const { draft } = await ready(w);
    const { preparation } = await prepare(w, draft);
    const preparing = preparationOf(w);
    const ann = await w.as("ann");
    const prepared = value(C.preparedFor(preparing, ann, project, preparation));
    const looks = async () =>
      [await C.recheck(preparing, ann, prepared), C.lastLook(preparing, ann, prepared)].map((one) => {
        const { state: stands } = one as C.RecheckDetail;
        return [one.ok ? "goes on" : one.code, stands?.is ?? null];
      });
    slotsOf(w).moved.outward = Number.NaN;
    const untold = ["not_held", "undetermined"];
    assert.deepEqual(await looks(), [untold, untold]);
    assert.equal(value(C.preparedWithheld(preparing, ann, project, preparation)).stands.is, "undetermined");
    // The very same thing that couldn't be read is read again: nothing was voided by it.
    slotsOf(w).moved.outward = 0;
    assert.deepEqual(await looks(), [
      ["goes on", null],
      ["goes on", null],
    ]);
    // Judged whole, something is found that the case lacks, though something else still can't be read; and the case is
    // left as it was, for its preparer to settle.
    slotsOf(w).outward = { acts: [], risk: "file_with_caution" };
    slotsOf(w).moved.outward = Number.NaN;
    const found = (await C.recheck(preparing, ann, prepared)) as C.RecheckDetail & { readonly code: string };
    assert.deepEqual([found.code, found.state], ["case_not_ready", undefined]);
    assert.ok([...(found.faults ?? []), ...(found.wants ?? [])].length > 0);
    assert.deepEqual((await readBack(w, preparation)).state, { is: "undetermined" });
  },
});

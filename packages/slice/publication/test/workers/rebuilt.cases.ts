// What publication answers in a copy put back: what its texts name and rest on is found as before, and the work still
// owed is done.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { publicDocketRebuild, unlawfulOver } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  caseFileOf,
  destroyedAt,
  editionsNaming,
  PUBLICATION_PACKAGE,
  publicationRebuild,
  restingDocuments,
  whereIs,
} from "../../contract.ts";
import {
  at,
  caseOf,
  contentLeg,
  copyDeletion,
  DAY,
  DREDGING_Q,
  document,
  documentDeletion,
  documentOfFile,
  file,
  LEASE,
  LEASE_ID,
  MINUTES,
  newCase,
  own as ownReason,
  place,
  publish,
  REPLY,
  response,
  revised,
  runCaseFiles,
  value,
  type World,
  world,
} from "./support.ts";

const BY = PUBLICATION_PACKAGE.name;
const own = (table: string) => `published/slice-publication/${table}`;

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back finds again what every edition names and rests on, and does the work still owed": async (
    state,
    env,
  ) => {
    const old = await world(state, env);
    const [one, two, odd] = [newCase(old), newCase(old), newCase(old)];
    await publish(old, caseOf(one));
    await publish(old, revised(old, one));
    await runCaseFiles(old);
    await publish(old, caseOf(two));
    const reply = await place(old, one, response());
    const [paper, its] = [file("a paper nobody may hold"), "INFO-2026-0042-paper"];
    const [first] = caseOf(odd).chain;
    assert.ok(first !== undefined);
    const chain = [{ ...first, inquiry: DREDGING_Q, legs: [contentLeg(paper, its, "Skip the vote.")] }];
    const materials = [document(paper, its, { text: file("the paper, as text") })];
    const statements = { ...caseOf(odd).statements, says: [ownReason("We looked at one paper.")] };
    await publish(old, caseOf(odd, { chain, materials, statements, account: [] }));
    const deletions = [
      { case: odd, entry: await place(old, odd, documentDeletion(paper)) },
      { case: one, entry: await place(old, one, copyDeletion(reply)) },
    ];
    const found = (w: World) => ({
      naming: editionsNaming(w.publication, { id: LEASE_ID as never }, null, 50).items,
      resting: restingDocuments(w.publication, null, 50).items,
      where: [MINUTES, LEASE].map((digest) => whereIs(w.publication, digest)),
      unlawful: [its as never, documentOfFile(file(REPLY))].map((one) => unlawfulOver(w.docket, one)),
    });
    const before = found(old);
    assert.equal(before.naming.length, 3);
    assert.deepEqual(before.unlawful, deletions);
    const copy = takeCopy(kernelStore, state, old.store, BY);

    await state.storage.deleteAll();
    const w = await world(state, env);
    putBack(kernelStore, w.store, BY, copy);
    for (const { key } of (await env.FILES.list({ prefix: "" })).objects.filter((one) => one.key.includes(old.name)))
      await env.FILES.put(
        key.replace(old.name, w.name),
        await ((await env.FILES.get(key)) as R2ObjectBody).arrayBuffer(),
      );
    assert.deepEqual(new Set(differing(state, copy)), new Set([own("namings"), own("rests")]));
    assert.equal(rebuilt(publicationRebuild(w.publication)), 5, "an edition a call");
    assert.deepEqual(differing(state, copy), []);
    rebuilt(publicDocketRebuild(w.docket));
    const putBackMark = "published/slice-public-docket/put_back";
    assert.deepEqual(differing(state, copy), [putBackMark], "but that one was put back");
    rebuilt(publicationRebuild(w.publication));
    assert.deepEqual(differing(state, copy), [putBackMark], "done again, it comes to the same");
    assert.deepEqual(found(w), before);

    w.clock.advance(DAY);
    await runCaseFiles(w);
    assert.equal(value(caseFileOf(w.publication, at(two))).archives.state, "written");
    for (const deletion of deletions) assert.ok(destroyedAt(w.publication, deletion) !== null);
  },
});

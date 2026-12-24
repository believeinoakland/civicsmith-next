// What publication answers in a copy put back: what its texts name, rest on and say is found as before, by a later order
// too, and the work still owed is done.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  caseFileOf,
  docketEntryAt,
  type EntryBody,
  editionsNaming,
  orderOver,
  PUBLICATION_PACKAGE,
  publicationRebuild,
  publishedEdition,
  restingDocuments,
  unlawfulOver,
  whereIs,
} from "../../contract.ts";
import {
  at,
  CLAIM,
  caseOf,
  contentLeg,
  DAY,
  DREDGING_Q,
  deletion,
  document,
  documentOfFile,
  file,
  LEASE,
  LEASE_ID,
  MINUTES,
  newCase,
  order,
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
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a copy put back finds again what every standing edition names, rests on and says, and does the work still owed":
    async (state, env) => {
      const old = await world(state, env);
      const [one, two, gone, odd] = [newCase(old), newCase(old), newCase(old), newCase(old)];
      await publish(old, caseOf(one));
      await publish(old, revised(old, one));
      await publish(old, caseOf(gone));
      await runCaseFiles(old);
      await publish(old, caseOf(two));
      const reply = await place(old, one, response());
      const [paper, its] = [file("a paper a court has deleted"), "INFO-2026-0042-paper"];
      const [first] = caseOf(odd).chain;
      assert.ok(first !== undefined);
      const chain = [{ ...first, inquiry: DREDGING_Q, legs: [contentLeg(paper, its, "Skip the vote.")] }];
      const materials = [document(paper, its, { text: file("the paper, as text") })];
      const statements = { ...caseOf(odd).statements, says: [ownReason("We looked at one paper.")] };
      await publish(old, caseOf(odd, { chain, materials, statements, account: [] }));
      const ordered = {
        case: odd,
        entry: await place(old, odd, order("delete", [{ part: "material", material: paper }])),
      };
      const said: EntryBody = { kind: "disclosure", shelf: "listed", says: CLAIM, captured: null };
      const quoting = await place(old, two, said);
      await place(old, gone, deletion());
      await place(old, odd, deletion({ is: "court_order", order: ordered }, "A judge ordered it."));
      const ground = { is: "unlawful_to_hold" } as const;
      await place(old, one, { kind: "copy_deletion", shelf: "listed", entry: reply, ground, reason: "Nobody may." });
      const found = (w: World) => ({
        naming: editionsNaming(w.publication, { id: LEASE_ID as never }, null, 50).items,
        resting: restingDocuments(w.publication, null, 50).items,
        where: [MINUTES, LEASE].map((digest) => whereIs(w.publication, digest)),
        order: orderOver(w.publication, its as never),
        unlawful: unlawfulOver(w.publication, documentOfFile(file(REPLY))),
      });
      const before = found(old);
      assert.equal(before.naming.length, 3);
      assert.deepEqual([before.order, before.unlawful?.cause], [ordered, file(REPLY)]);
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = await world(state, env);
      putBack(kernelStore, w.store, BY, copy);
      for (const { key } of (await env.FILES.list({ prefix: "" })).objects.filter((one) => one.key.includes(old.name)))
        await env.FILES.put(
          key.replace(old.name, w.name),
          await ((await env.FILES.get(key)) as R2ObjectBody).arrayBuffer(),
        );
      assert.deepEqual(differing(state, copy), [own("namings"), own("rests"), own("words")]);
      assert.equal(rebuilt(publicationRebuild(w.publication)), 7, "an edition a call, then the entries");
      assert.deepEqual(differing(state, copy), []);
      rebuilt(publicationRebuild(w.publication));
      assert.deepEqual(differing(state, copy), [], "done again, it comes to the same");
      assert.deepEqual(found(w), before);

      const by = {
        case: one,
        entry: await place(w, one, order("redact", [{ part: "field", edition: 1, at: "chain[0].claim" }])),
      };
      assert.deepEqual(value(docketEntryAt(w.publication, two, quoting)).says, { withheld: by }, "its words are found");
      w.clock.advance(DAY);
      await runCaseFiles(w);
      assert.equal(value(caseFileOf(w.publication, at(two))).archives.state, "written");
      const { document: deleted } = value(publishedEdition(w.publication, at(gone)));
      assert.equal(deleted.shown, "deleted");
      const destroyed = state.storage.sql.exec("SELECT case_id FROM published__slice_publication__destroyed").toArray();
      assert.deepEqual(new Set(destroyed.map((row) => row["case_id"])), new Set([gone, odd]));
    },
});

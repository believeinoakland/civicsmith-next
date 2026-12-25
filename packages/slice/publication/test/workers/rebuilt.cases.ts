// What publication answers in a copy put back: what its texts name, rest on and say is found as before, by a later order
// too, and the work still owed is done.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import {
  docketEntryAt,
  type EntryBody,
  orderOver,
  publicDocketRebuild,
  settleNumbers,
  unlawfulOver,
} from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  caseFileOf,
  destroyedAt,
  editionsNaming,
  PUBLICATION_PACKAGE,
  publicationRebuild,
  publishedEdition,
  restingDocuments,
  whereIs,
} from "../../contract.ts";
import {
  ANA_M,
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
  PROJECT,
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
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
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
      const ground = { is: "unlawful_to_hold" } as const;
      const copyGone: EntryBody = {
        kind: "copy_deletion",
        shelf: "listed",
        entry: reply,
        ground,
        reason: "Nobody may.",
      };
      const deletions = [
        { case: gone, entry: await place(old, gone, deletion()) },
        {
          case: odd,
          entry: await place(old, odd, deletion({ is: "court_order", order: ordered }, "A judge ordered it.")),
        },
        { case: one, entry: await place(old, one, copyGone) },
      ];
      const found = (w: World) => ({
        naming: editionsNaming(w.publication, { id: LEASE_ID as never }, null, 50).items,
        resting: restingDocuments(w.publication, null, 50).items,
        where: [MINUTES, LEASE].map((digest) => whereIs(w.publication, digest)),
        order: orderOver(w.docket, its as never),
        unlawful: unlawfulOver(w.docket, documentOfFile(file(REPLY))),
      });
      const before = found(old);
      assert.equal(before.naming.length, 3);
      assert.deepEqual([before.order, before.unlawful?.case], [ordered, one]);
      const copy = takeCopy(kernelStore, state, old.store, BY);

      await state.storage.deleteAll();
      const w = await world(state, env);
      putBack(kernelStore, w.store, BY, copy);
      for (const { key } of (await env.FILES.list({ prefix: "" })).objects.filter((one) => one.key.includes(old.name)))
        await env.FILES.put(
          key.replace(old.name, w.name),
          await ((await env.FILES.get(key)) as R2ObjectBody).arrayBuffer(),
        );
      const words = "published/slice-public-docket/words";
      assert.deepEqual(new Set(differing(state, copy)), new Set([own("namings"), own("rests"), own("words"), words]));
      assert.equal(rebuilt(publicationRebuild(w.publication)), 6, "an edition a call");
      assert.deepEqual(differing(state, copy), [words]);
      rebuilt(publicDocketRebuild(w.docket));
      const putBackMark = "published/slice-public-docket/put_back";
      assert.deepEqual(differing(state, copy), [putBackMark], "but that one was put back");
      rebuilt(publicationRebuild(w.publication));
      assert.deepEqual(differing(state, copy), [putBackMark], "done again, it comes to the same");
      assert.deepEqual(found(w), before);

      const { sha256: last } = value(docketEntryAt(w.docket, one, 2));
      const newest = value(publishedEdition(w.publication, at(one, 2))).sha256;
      const held = { edition: { number: 2, sha256: newest }, entry: { number: 2, sha256: last } };
      value(settleNumbers(w.docket, { case: one, project: PROJECT }, held, ANA_M));
      const by = {
        case: one,
        entry: await place(w, one, order("redact", [{ part: "field", edition: 1, at: "chain[0].claim" }])),
      };
      assert.deepEqual(value(docketEntryAt(w.docket, two, quoting)).says, { withheld: by }, "its words are found");
      w.clock.advance(DAY);
      await runCaseFiles(w);
      assert.equal(value(caseFileOf(w.publication, at(two))).archives.state, "written");
      const { document: deleted } = value(publishedEdition(w.publication, at(gone)));
      assert.equal(deleted.shown, "deleted");
      for (const deletion of deletions) assert.ok(destroyedAt(w.publication, deletion) !== null);
    },
});

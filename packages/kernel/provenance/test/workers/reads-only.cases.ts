// What provenance tells a caller who only reads a project that a document was limited to, as an administrator does who
// hasn't joined it: nothing that rests on the limit, and all of it by another of its projects that they have joined.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { deleteBundle, type Promoted, registerProjectReader } from "@civicsmith/kernel-record";
import { askHold } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeDocument, homesOf, registerBytes, removedElsewhere } from "../../contract.ts";
import {
  ANNS,
  actor,
  CYS,
  capture,
  createDocument,
  damaged,
  digest,
  direct,
  inTx,
  value,
  type World,
  world,
} from "./support.ts";

/** Removes a document on the confidential ground as Ann, and expunges what provenance holds of it. */
async function expunged(w: World, { bundle, version }: Pick<Promoted, "bundle" | "version">) {
  const ctx = w.ctx.ann;
  value(
    await askHold(w.intakeStore, { form: "bundle", bundle }, (hold) =>
      inTx(w.intakeStore, (tx) => {
        value(deleteBundle(w.intake, tx, ctx, { bundle, base: version, reason: "It may not be held." }));
        return expungeDocument(w.provenance, tx, ctx, { document: bundle, ground: { ground: "confidential" }, hold });
      }),
    ),
  );
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a row of a document that is held no more is there for who joined a project of its limit, and not for who only reads it":
    async (s) => {
      const w = await world(s);
      const registered = (text: string, document: string, limit: readonly Id<string>[]) => {
        const restricted_to = JSON.stringify(limit);
        damaged(w, "register", {
          capture: digest(text),
          document,
          project: null,
          at: "2026-12-21T09:30:00.250Z",
          restricted_to,
        });
        return [w.ctx.ann, w.ctx.fay, w.ctx.bo].map((ctx) => homesOf(w.provenance, ctx, digest(text)).home);
      };
      assert.deepEqual(registered("a memo", "DOC-2026-0404", [ANNS]), ["undetermined", "unregistered", "unregistered"]);
      assert.deepEqual(registered("a letter", "DOC-2026-0405", [ANNS, CYS]), [
        "undetermined",
        "undetermined",
        "unregistered",
      ]);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a confidential removal is told to who joined a project of the document's limit, and not to who only reads it":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
      const told = async (text: string, limit: readonly Id<string>[]) => {
        const bytes = digest(text);
        const limited = value(
          inTx(w.intakeStore, (tx) => {
            const made = createDocument(w, tx, [], w.ctx.scheduler, limit);
            const registered = registerBytes(w.provenance, tx, w.ctx.ann, bytes, made.bundle, []);
            return registered.ok ? { ok: true as const, value: made } : registered;
          }),
        );
        const open = capture(w, bytes, direct());
        await expunged(w, limited);
        return [w.ctx.ann, w.ctx.fay, w.ctx.bo].map((ctx) => removedElsewhere(w.provenance, ctx, open.document).length);
      };
      assert.deepEqual(await told("a memo", [ANNS]), [1, 0, 0]);
      assert.deepEqual(await told("a letter", [ANNS, CYS]), [1, 1, 0]);
    },
});

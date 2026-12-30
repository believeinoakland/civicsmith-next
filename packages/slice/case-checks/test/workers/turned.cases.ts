// A prepared case whose standard is measured against an office, once another was read as that office for a while, or is
// read so no more.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { confirmOffices, correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { composed, drafted, finding, kept, normOf } from "./support.ts";
import { checksOf, world } from "./world.ts";

const officeOf = async (w: World, label: string) =>
  (await w.done("ann", createEntity, { kind: "office", label, aliases: [] })).entity;

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "a case is void once an office was read as the one measured though it was parted again, or one read so is parted from it":
    async (state, env) => {
      const w = world(state, env);
      const [port, pier, dock, lock] = [
        await officeOf(w, "Port of Port Ellery"),
        await officeOf(w, "Pier Office"),
        await officeOf(w, "Dock Office"),
        await officeOf(w, "Lock Office"),
      ];
      const { document, norm } = await normOf(w, {});
      const target = { kind: "standard", norm, portion: null } as const;
      const question = await finding(w, [{ target }], { about: [{ entity: port }] });
      const draft = await drafted(w, [question], [document]);
      const causesOf = (made: C.CaseComposed) => C.whatMoved(checksOf(w), kept(made), null).causes;

      const first = await composed(w, draft);
      await w.done("ann", correctOffice, { office: dock, to: lock });
      await w.done("ann", confirmOffices, { offices: [dock] });
      assert.deepEqual(causesOf(first), [], "of two offices that the case doesn't name");
      await w.done("ann", correctOffice, { office: pier, to: port });
      await w.done("ann", confirmOffices, { offices: [pier] });
      assert.deepEqual(causesOf(first), ["finding_moved"], "it was read as the port for a while");

      await w.done("ann", correctOffice, { office: pier, to: port });
      const second = await composed(w, draft);
      assert.deepEqual(causesOf(second), []);
      await w.done("ann", confirmOffices, { offices: [pier] });
      assert.deepEqual(causesOf(second), ["finding_moved"], "it stays parted");
    },
});

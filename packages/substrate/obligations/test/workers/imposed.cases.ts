// An order that a law puts on an office by one of its sections, repealed since by a paper of one project: what a duty
// that the order displaces stands on names that paper, so that no list told by it is shown to who may not see it.
import assert from "node:assert/strict";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { type Norm, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { occurrencesOf, standsOn } from "../../contract.ts";
import {
  at,
  declared,
  entity,
  event,
  fields,
  inForceNorm,
  looked,
  norm,
  portion,
  value,
  world,
  wrote,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";
type Path = Parameters<typeof writeOverride>[2]["target"]["path"];
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "a duty stands with a doubt once the section by which a law put another rule on the office was repealed, and stands on the paper that repeals it; whoever may not see that reads it as displaced":
    async (s) => {
      const w = await world(s);
      at(w, NOW);
      const [clerk, library] = [await entity(w), await entity(w, "office", "Library")];
      const target = await inForceNorm(w, { citation: "Harbour notice 31" });
      const order = await inForceNorm(w, { citation: "HSO 31/26", kind: "policy", issuer: { entity: clerk } });
      for (const one of [target, order]) await portion(w, one, "2");
      const vote = await event(w, "vote", "2030-01-01");
      value(
        await writeOverride(w.policies, w.ctx.ann, {
          ...{ by: { norm: order.id, path: "2" as Path }, target: { norm: target.id, path: "2" as Path } },
          ...{ until: { event: vote.id }, cites: textOf(order), reason: "It displaces the notice for a while." },
        }),
      );
      const act = await inForceNorm(w, { citation: "Orders Act s. 3", kind: "statute" });
      await portion(w, act, "7");
      await wrote(w, recordImposition, {
        takes: { whole: true },
        ...{ norm: order.id, body: library, by: { norm: act.id, path: null }, cites: textOf(act) },
        reason: "Its section 7 binds the library to the order.",
      });
      const hidden = await norm(w, { kind: "policy", citation: "HSO 32/26" }, true);
      value(
        await writeRelation(w.laws, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals ?? assert.fail("the laws have the role"),
          ...{ from: { norm: hidden.id, path: null }, to: { norm: act.id, path: "7" as Path }, cites: textOf(hidden) },
          ...{ effective: { date: "2026-01-01" }, detail: null, reason: "It says so.", proposal: null },
        }),
      );
      const duty = await declared(
        w,
        fields(library, target, {
          source: { kind: "norm", norm: target.id, path: "2" },
          trigger: { kind: "event", eventKind: "meeting", entity: library },
          due: { basis: "window", date: null },
        }),
      );
      await event(w, "meeting", "2026-03-05", [library]);

      const { ann, bo } = w.ctx;
      const read = async (ctx: typeof ann) => {
        const asked = { obligation: duty, asOf: NOW, from: "2025-06-01", to: "2027-06-01" };
        return (await looked(w, occurrencesOf, asked, ctx)).occurrences;
      };
      const [one, ...others] = await read(ann);
      const said = one?.derivation.sourceInForce;
      assert.deepEqual([said && "answer" in said && said.answer.answer, others], ["undetermined", []]);
      assert.deepEqual(await read(bo), [], "displaced for the library, as far as it is told");

      const days = { earliest: "2026-03-05", latest: "2026-03-05" };
      const { on } = standsOn(w.obligations, ann, { obligation: duty, days, occurrence: one ?? null });
      assert.ok(on.some((id) => id === textOf(hidden).document));
    },
});

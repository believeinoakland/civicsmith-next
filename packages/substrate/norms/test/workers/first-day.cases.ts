// A version whose source states the day it began and no end: on that day, on the next, and past the last day on which a
// member recorded it as still in force.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { inForce, type Norm, recordKnownThrough } from "../../contract.ts";
import { captured, norm, on, page, UNSTATED, value, type World, whole, world, wrote } from "./support.ts";

const at = (w: World, n: Norm, date: string) => value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date }));

export const Cases = casesObject({
  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a version is in force on the one day it is stated to begin, not told of the next, and past a day recorded names the last":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const started = (start: unknown) => norm(w, { citation: "PC 7", period: { start, end: UNSTATED } }, doc);
      const law = await started(on("2019-05-01", page(doc, 0)));
      assert.deepEqual(at(w, law, "2019-05-01"), {
        ...{ answer: "in_force", version: law.id },
        reason: { covered: { start: law.period.start, end: law.period.end } },
      });
      assert.equal(at(w, law, "2019-04-30").answer, "not_in_force");
      assert.deepEqual(at(w, law, "2019-05-02").reason, { boundNotStated: "end" });

      const checked = { norm: law.id, source: whole(captured(w)), reason: "The clerk certified it." };
      const known: { readonly id: string; readonly through: string }[] = [];
      for (const through of ["2026-01-10", "2026-01-14"])
        known.push(await wrote(w, recordKnownThrough, { ...checked, through }));
      const [, last] = known;
      assert.deepEqual(at(w, law, "2026-01-14").reason, { knownThrough: last?.id });
      const lastKnown = { on: "2026-01-14", by: last?.id };
      assert.deepEqual(at(w, law, "2026-01-15"), {
        ...{ answer: "undetermined", version: null },
        reason: { boundNotStated: "end", lastKnown },
      });

      const month = { stated: true, date: { value: "2019-05", precision: "edtf", zone: "America/Halifax" } };
      const band = await norm(w, {
        citation: "PC 8",
        period: { start: { ...month, cites: page(doc, 0) }, end: UNSTATED },
      });
      assert.equal(at(w, band, "2019-05-31").answer, "undetermined", "of a month, no one day is told");
    },
});

// A finding that a member names at an older edition under a statement challenged: the packet holds it at the newest that
// claims the same, and says at which it was given.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { readPacket } from "../../contract.ts";
import { assembled, holdsOf, wrote } from "./saying.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  // canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
  "a finding challenged at an older edition stands at the newest that claims the same, with the edition it was given at":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const paper = await bring(w, "The office publishes each lease.\n\nNo lease was published in May.");
      const { question } = await concluded(w, "Was the lease published?", "It was not.", paper.document);
      const about = { project: TIPS, question, papers: [paper] } as const;
      const first = await published(w, about);
      const second = await published(w, about, { of: first.case });
      const under = async (edition: typeof first) => {
        const findings = [{ from: "published", ...edition, finding: question }] as const;
        const challenged = [{ statement: wrote("The office hid the lease."), findings }];
        const { packet } = await assembled(w, { project: TIPS, for: "defense", challenged });
        const read = (await w.done("ann", readPacket, { packet, version: 1 })).packet;
        return holdsOf(read).challenged[0]?.findings.map((one) => [
          one.from === "published" ? one.at.edition : null,
          one.movedFrom,
        ]);
      };
      assert.deepEqual([await under(first), await under(second)], [[[2, 1]], [[2, undefined]]]);
    },
});

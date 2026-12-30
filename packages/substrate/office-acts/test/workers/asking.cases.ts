// A member's asking for what one document says of acts that they name: what the request holds, and what is refused.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForOfficeActs, officeActsWorkStands } from "../../contract.ts";
import { act, attested, captured, link, PROJECT_A, refusedWith, used, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a member asks what one document says of acts they name, and is refused alike what isn't there and what they can't see":
    async (s) => {
      const w = await world(s);
      const { act: one, document, power } = await used(w);
      const asked = { project: PROJECT_A, document, acts: [one] };
      const { request } = await wrote(w, askForOfficeActs, asked);
      const [sent] = w.requests;
      assert.deepEqual(
        [w.requests.length, sent?.id, sent?.ask, sent?.subject, sent?.receiver],
        [1, request, { document, acts: [one] }, PROJECT_A, "propose_to_office_acts"],
      );
      refusedWith(await act(w, askForOfficeActs, asked, w.ctx.assistant), "assistant_fenced");
      const [waits, kept, limited] = [captured(w), captured(w), captured(w, true)];
      w.fakes.waiting.add(waits);
      w.fakes.kept.add(kept);
      const unlinked = await attested(w, document);
      const table: readonly (readonly [code: string, more: object, ctx?: "bo"])[] = [
        ["arguments_malformed", { acts: [] }],
        ["too_many", { acts: Array.from({ length: 21 }, (_, nth) => ({ power, event: `EVT-${nth}` })) }],
        ["too_many", { acts: [one, one] }],
        ["act_unknown", { acts: [{ power, event: unlinked.id }] }],
        ["act_unknown", { acts: [{ power, event: "EVT-404" }] }],
        ["project_unknown", { project: "PRJ-2026-0404" }],
        ["project_unknown", {}, "bo"],
        ["document_unknown", { document: "DOC-2026-0404" }],
        ["document_unknown", { project: null, document: limited }, "bo"],
        ["document_not_in_use", { document: waits }],
        ["kept_from_assistant", { document: kept }],
      ];
      for (const [code, more, ctx = "ann"] of table)
        refusedWith(await act(w, askForOfficeActs, { ...asked, ...more }, w.ctx[ctx]), code, JSON.stringify(more));
      assert.equal(w.requests.length, 1);
    },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "what is limited to a project is asked for in that project alone, and must still stand as it is handed over": async (
    s,
  ) => {
    const w = await world(s);
    const { act: one, power, event } = await used(w);
    const document = captured(w, true);
    const asked = { document, acts: [one] };
    refusedWith(await act(w, askForOfficeActs, { ...asked, project: null }), "out_of_reach");
    await wrote(w, askForOfficeActs, { ...asked, project: PROJECT_A });
    const stands = () => officeActsWorkStands(w.acts, w.ctx.ann, PROJECT_A as Id<string>, w.requests[0]?.ask ?? null);
    assert.equal(await stands(), true);
    w.fakes.kept.add(document);
    assert.equal(await stands(), false);
    w.fakes.kept.delete(document);
    await link(w, power, event, false);
    assert.equal(await stands(), false);
  },
});

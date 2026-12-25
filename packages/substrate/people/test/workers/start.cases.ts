// Starting people, its slots, and what it registers with the kernel.
import assert from "node:assert/strict";
import { dimensions } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  claimKinds,
  personFactsOf,
  recordPersonFact,
  registerBindingReader,
  registerSourceReader,
  startPeople,
} from "../../contract.ts";
import { act, days, document, entity, onPage, pkg, refusedWith, world } from "./support.ts";

export const Cases = casesObject({
  "people registers one graded, evidenced kind per kind of claim": async (s) => {
    const w = await world(s);
    const entry = dimensions(w.reader).find((one) => one.owner === pkg("substrate-people"));
    const kinds = entry?.relationshipKinds ?? [];
    assert.equal(kinds.length, 3);
    assert.ok(kinds.every((kind) => kind.graded && kind.hubBound === 1000 && kind.class === "evidenced"));
    assert.deepEqual(claimKinds(w.people), {
      same_as: "identity_same_as",
      not_same_as: "identity_not_same_as",
      unsure: "identity_unsure",
    });
  },

  "a second start over the same holds is refused, naming the kernel and its code": async (s) => {
    let detail: unknown = null;
    await world(s, {
      before: (_people, start) => {
        const again = startPeople(start);
        if (!again.ok) detail = { code: again.code, kernel: again.kernel, kernelCode: again.kernelCode };
      },
    });
    assert.deepEqual(detail, { code: "registration_refused", kernel: "record", kernelCode: "row_kind_taken" });
  },

  "each slot takes one filler, and none once people has served": async (s) => {
    const w = await world(s);
    const filling = (people: typeof w.people) => [
      registerBindingReader(people, () => ({ ok: true, value: [] })),
      registerSourceReader(people, () => false),
    ];
    for (const filled of filling(w.people)) refusedWith(filled, "slot_closed");
    const fresh = await world(s, { bindingReader: false, sourceReader: false });
    await act(fresh, personFactsOf, { person: "ENT-2026-0001" });
    for (const filled of filling(fresh.people)) refusedWith(filled, "slot_closed");
  },

  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  "until time's hypothesis test is registered a claim and a person fact are refused hypotheses_unreadable": async (
    s,
  ) => {
    const w = await world(s, { hypothesisTest: false });
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const claim = { a: pat, b: kim, kind: "unsure", basis: { memberWord: "They look alike." }, grade: "D", note: "x" };
    refusedWith(await act(w, claimIdentity, claim), "hypotheses_unreadable");
    const cites = onPage(document(w));
    const fact = { person: pat, kind: "name", value: "Pat Lee", valid: days(null, null), cites };
    refusedWith(await act(w, recordPersonFact, fact), "hypotheses_unreadable");
  },
});

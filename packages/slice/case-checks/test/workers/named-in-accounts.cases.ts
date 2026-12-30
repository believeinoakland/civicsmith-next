// Whom a member names in words of their own that a case carries as they stand: a signed account of a document, and what
// they observed. No owner can write those otherwise, so whoever is named there needs a basis, and no more.
import assert from "node:assert/strict";
import { recordObservation } from "@civicsmith/slice-content";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { capture } from "@civicsmith/world/intake-capture";
import { namedWithoutBasis, smallNames } from "../../src/persons.ts";
import type { State } from "../../src/state.ts";
import { Telling } from "../../src/told-as.ts";
import { composed, drafted, finding, judged } from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
const BY_NAME = { is: "by_name" } as const;
const BY_TITLE = { is: "by_title", title: "the clerk" } as const;

export const Cases = casesObject({
  // canon:0pq0q9 — The check covers every place a case names someone
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "whom a member names in what they observed needs a basis, by name or by title, and of a title the owners are told":
    async (state, env) => {
      const w = world(state, env);
      await w.done("ann", createEntity, { kind: "person", label: "Dana Ruiz", aliases: [] });
      const { observation } = await w.done("ann", recordObservation, {
        words: "Dana Ruiz let me in.\n\nNobody voted.",
        ...{ observedAt: "2026-12-01", where: null, basis: "I stood there.", relays: null, project: null, draft: null },
      } as never);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [document, observation]);
      const draft = await drafted(w, [question], [document]);
      const cites = [{ to: "finding", question }];
      const told = async (people: readonly object[]) => {
        const made = await composed(w, draft, {}, "ann", { people });
        const its = made.evidence.facts.materials?.find(({ is }) => is === "observation")?.sha256;
        const { faults, notices } = await judged(w, made);
        return [
          faults.flatMap((one) => (one.check === "person_without_basis" ? [[one.name, one.material === its]] : [])),
          notices.flatMap((one) => (one.notice === "name_in_small_letters" ? [[one.name, one.material === its]] : [])),
        ];
      };
      const dana = { key: "a", name: "Dana Ruiz", basis: "act", beside: null, cites };
      assert.deepEqual(await told([]), [[["Dana Ruiz", true]], []]);
      assert.deepEqual(await told([{ ...dana, told: BY_NAME }]), [[], []]);
      assert.deepEqual(await told([{ ...dana, told: BY_TITLE }]), [[], [["Dana Ruiz", true]]]);
    },

  // canon:0pq0q9 — The check covers every place a case names someone
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "so does whom a member names in their signed account of a document": async (state, env) => {
    const w = world(state, env);
    await w.done("ann", createEntity, { kind: "person", label: "Dana Ruiz", aliases: [] });
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const draft = await drafted(w, [await finding(w, [document])], [document]);
    const { document: made } = await composed(w, draft);
    if (made === null) assert.fail("the case has no text");
    const [one] = made.materials;
    if (one?.is !== "document") assert.fail("it states no document");
    const account = {
      by: "member",
      at: made.preparedAt,
      credit: { level: "name", name: "Ann" },
      signed: { statement: "I photographed this at the counter; Dana Ruiz let me in.", signature: "a signature" },
    } as const;
    const signed = { ...made, materials: [{ ...one, attestations: [account] }] };
    const [here, ctx] = [checksOf(w) as unknown as State, await w.as("ann")];
    const its = { name: "Dana Ruiz", at: { material: one.sha256 } };

    const unlisted = new Telling(here, null);
    assert.deepEqual(namedWithoutBasis(here, ctx, signed, unlisted, []), [its]);
    const named = { ...signed, people: [{ name: "Dana Ruiz", basis: "act" as const, cites: [] }] };
    const byName = new Telling(here, [{ name: "Dana Ruiz", told: BY_NAME }]);
    assert.deepEqual(namedWithoutBasis(here, ctx, named, byName, []), []);
    assert.deepEqual(smallNames(here, ctx, named, byName, []), []);
    const byTitle = new Telling(here, [{ name: "Dana Ruiz", told: BY_TITLE }]);
    assert.deepEqual(namedWithoutBasis(here, ctx, signed, byTitle, []), []);
    assert.deepEqual(smallNames(here, ctx, signed, byTitle, []), [its]);
  },
});

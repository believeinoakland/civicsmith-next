// Limiting a document afterward: what of organisations' rests on it outside the projects it is to be limited to, and how
// a line would then stand.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { registerBindingResolver } from "@civicsmith/substrate-money";
import { type EventId, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareTie, linesOutside, linesResting, withdrawLine } from "../../contract.ts";
import {
  dated,
  document,
  entity,
  expungeDocument,
  line,
  onPage,
  PROJECT_A,
  PROJECT_B,
  payment,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const limited = (doc: string) => ({
  documents: [doc as Id<string>],
  within: [PROJECT_A],
  projects: [PROJECT_A, PROJECT_B],
});

/** What organisations says rests on the document from outside project A, in the order of the ids. */
function resting(w: World, doc: string): readonly string[] | null {
  const { documents, within, projects } = limited(doc);
  const told = linesResting(w.organisations, () => w.ctx.scheduler)(documents, within, projects);
  return told === null ? null : [...new Set<string>(told)].sort();
}

/** An appointment held from a date the document states. */
async function appointmentIn(w: World, doc: string): Promise<EventId> {
  const held = await wrote(w, holdEvent, {
    kind: "appointment",
    status: "scheduled",
    attestation: { datedFact: (await dated(w, doc, "2020-01-01")).id, passage: null },
    where: null,
    concerns: [],
    within: null,
  });
  return held.id;
}

const from = (doc: string) => ({ basis: { passage: onPage(doc) } });
const since = (event: string) => ({
  valid: { valid: { from: { event, edge: "start" }, to: null, precision: "day", zone: ZONE } },
});

/** A person and an office, the records the cases speak of. */
const records = async (w: World) => ({
  pat: await entity(w, "person", "Pat Lee"),
  office: await entity(w, "office", "Town Clerk"),
});

const reason = "Read wrongly.";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a line naming nothing else goes with the document, and rests on it only by what cites it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { pat, office } = await records(w);
    const holds = await line(w, pat, office, from(doc));
    assert.deepEqual(resting(w, doc), []);
    document(w, true, [holds]);
    assert.deepEqual(resting(w, doc), []);
    const citing = [document(w, false, [holds])];
    assert.deepEqual(resting(w, doc), citing);
    // Withdrawn, it is still what this cites.
    await wrote(w, withdrawLine, { line: holds, reason });
    assert.deepEqual(resting(w, doc), citing);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a standing line naming the document, or an event that goes with it, beside something else is left behind": async (
    s,
  ) => {
    const w = await world(s);
    const [doc, elsewhere] = [document(w), document(w)];
    const { pat, office } = await records(w);
    await line(w, pat, office, from(doc));
    const bounded = await line(w, pat, office, { ...from(elsewhere), ...since(await appointmentIn(w, doc)) });
    assert.deepEqual(resting(w, doc), [bounded]);
    await wrote(w, withdrawLine, { line: bounded, reason });
    assert.deepEqual(resting(w, doc), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a money fact from elsewhere concerning a line that goes is left behind, and one whose table names no document leaves it untold":
    async (s) => {
      const w = await world(s, {
        before: (_, { money }) =>
          registerBindingResolver(money, (_ctx, table, binding) => ({
            ok: true,
            value: { table, binding, adoptedBy: "ann" as never, at: "2026-12-01T00:00:00.000Z" as never },
          })),
      });
      const doc = document(w);
      const { pat, office } = await records(w);
      const goes = await line(w, pat, office, from(doc));
      const concerns = { concerns: [goes] };
      await payment(w, doc, office, pat, w.ctx.ann, concerns);
      assert.deepEqual(resting(w, doc), []);
      const paid = await payment(w, document(w), office, pat, w.ctx.ann, concerns);
      assert.deepEqual(resting(w, doc), [paid]);
      const row = { table: "a".repeat(64), row: "1", binding: "b".repeat(64) };
      await payment(w, "", office, pat, w.ctx.ann, { ...concerns, source: { tableRow: row }, method: "table_binding" });
      assert.equal(resting(w, doc), null);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "how a line stands is told by all it names, withdrawn or not, and a declared tie stands apart": async (s) => {
    const w = await world(s);
    const [doc, elsewhere, hidden] = [document(w), document(w), document(w, true)];
    const { pat, office } = await records(w);
    const goes = await line(w, pat, office, from(doc));
    const bounded = await line(w, pat, office, { ...from(elsewhere), ...since(await appointmentIn(w, doc)) });
    const testified = await line(w, pat, office);
    const unseen = await line(w, pat, office, from(hidden));
    const { line: tie } = await wrote(w, declareTie, {
      entity: office,
      kind: "holds",
      capacity: "employee",
      note: "I worked there.",
      attribution: "project",
    });
    await wrote(w, withdrawLine, { line: goes, reason });
    const stands = linesOutside(w.organisations)(limited(doc));
    const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
    assert.deepEqual(of(goes, bounded), ["goes", "goes"]);
    assert.deepEqual(of(testified, unseen, tie, "LIN-none"), ["apart", "hidden", "apart", "apart"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was read in a document expunged already is told still to rest on it, whatever else of it is gone or limited":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [document(w), document(w)];
      const { pat, office } = await records(w);
      const goes = await line(w, pat, office, from(doc));
      const bounded = await line(w, pat, office, { ...from(other), ...since(await appointmentIn(w, doc)) });
      const apart = await line(w, pat, office, from(other));
      for (const one of [doc, other]) await expungeDocument(w, one, { ground: "unlawful_to_hold" });
      const stands = linesOutside(w.organisations)({ ...limited(doc), within: [] });
      const told = [goes, bounded, apart].map((id) => stands(id as Id<string>));
      assert.deepEqual(told, ["goes", "goes", "apart"]);
    },
});

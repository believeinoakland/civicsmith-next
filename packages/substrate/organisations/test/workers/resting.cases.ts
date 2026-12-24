// Limiting a document afterward: what of organisations' rests on it outside the projects it is to be limited to, and how
// a line, an identity claim or a person fact would then stand.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { registerBindingResolver } from "@civicsmith/substrate-money";
import { type EventId, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  declareTie,
  linesOutside,
  linesResting,
  recordPersonFact,
  withdrawIdentityClaim,
  withdrawLine,
  withdrawPersonFact,
} from "../../contract.ts";
import {
  dated,
  days,
  document,
  entity,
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

/** Two people and an office, the records the cases speak of. */
const records = async (w: World) => ({
  pat: await entity(w, "person", "Pat Lee"),
  patricia: await entity(w, "person", "Patricia Lee"),
  office: await entity(w, "office", "Town Clerk"),
});

const claim = (w: World, a: string, b: string, basis: unknown) =>
  wrote(w, claimIdentity, { a, b, kind: "same_as", basis, grade: "D", note: "One clerk." });

const personFact = (w: World, person: string, doc: string) =>
  wrote(w, recordPersonFact, { person, kind: "birth", value: "1970", valid: days(null, null), cites: onPage(doc) });

const reason = "Read wrongly.";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a line, a claim or a person fact naming nothing else goes with the document, and rests on it only by what cites it":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const { pat, patricia, office } = await records(w);
      const holds = await line(w, pat, office, from(doc));
      const same = await claim(w, pat, patricia, { name: { a: onPage(doc), b: onPage(doc, 2), directory: false } });
      const { fact } = await personFact(w, pat, doc);
      assert.deepEqual(resting(w, doc), []);
      document(w, true, [holds, same.id, fact]);
      assert.deepEqual(resting(w, doc), []);
      const citing = [document(w, false, [holds]), document(w, false, [same.id]), document(w, false, [fact])].sort();
      assert.deepEqual(resting(w, doc), citing);
      // Withdrawn, each is still what these cite.
      await wrote(w, withdrawLine, { line: holds, reason });
      await wrote(w, withdrawIdentityClaim, { claim: same.id, reason });
      await wrote(w, withdrawPersonFact, { fact, reason });
      assert.deepEqual(resting(w, doc), citing);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a standing line or claim naming the document, or what goes with it, beside something else is left behind": async (
    s,
  ) => {
    const w = await world(s);
    const [doc, elsewhere] = [document(w), document(w)];
    const { pat, patricia, office } = await records(w);
    const goes = await line(w, pat, office, from(doc));
    const stays = await line(w, patricia, office, from(elsewhere));
    const bounded = await line(w, pat, office, { ...from(elsewhere), ...since(await appointmentIn(w, doc)) });
    const named = await claim(w, pat, patricia, { name: { a: onPage(doc), b: onPage(elsewhere), directory: false } });
    const corroborated = await claim(w, pat, patricia, {
      corroborated: { a: onPage(elsewhere), b: onPage(elsewhere, 2), fact: { a: goes, b: stays } },
    });
    assert.deepEqual(resting(w, doc), [bounded, named.id, corroborated.id].sort());
    await wrote(w, withdrawLine, { line: bounded, reason });
    await wrote(w, withdrawIdentityClaim, { claim: named.id, reason });
    assert.deepEqual(resting(w, doc), [corroborated.id]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "how a line, a claim or a person fact stands is told by all it names, withdrawn or not, and a declared tie stands apart":
    async (s) => {
      const w = await world(s);
      const [doc, elsewhere, hidden] = [document(w), document(w), document(w, true)];
      const { pat, patricia, office } = await records(w);
      const goes = await line(w, pat, office, from(doc));
      const bounded = await line(w, pat, office, { ...from(elsewhere), ...since(await appointmentIn(w, doc)) });
      const same = await claim(w, pat, patricia, { name: { a: onPage(doc), b: onPage(elsewhere), directory: false } });
      const { fact } = await personFact(w, pat, doc);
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
      assert.deepEqual(of(goes, bounded, same.id, fact), ["goes", "goes", "goes", "goes"]);
      assert.deepEqual(of(testified, unseen, tie, "LIN-none"), ["apart", "hidden", "apart", "apart"]);
    },
});

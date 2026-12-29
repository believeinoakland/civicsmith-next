// Limiting a document afterward: what of people's rests on it outside the projects it is to be limited to, and how an
// identity claim or a person fact would then stand.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { expunge } from "@civicsmith/substrate-organisations";
import { type EventId, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  peopleOutside,
  peopleResting,
  recordPersonFact,
  withdrawIdentityClaim,
  withdrawPersonFact,
} from "../../contract.ts";
import {
  dated,
  days,
  deleted,
  document,
  entity,
  expungeDocument,
  hiddenEvent,
  line,
  onPage,
  PROJECT_A,
  PROJECT_B,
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

/** What people says rests on the document from outside project A, in the order of the ids. */
function resting(w: World, doc: string): readonly string[] | null {
  const { documents, within, projects } = limited(doc);
  const told = peopleResting(w.people)(documents, within, projects);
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
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a claim or a person fact naming nothing else goes with the document, and rests on it only by what cites it": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const { pat, patricia } = await records(w);
    const same = await claim(w, pat, patricia, { name: { a: onPage(doc), b: onPage(doc, 2), directory: false } });
    const { fact } = await personFact(w, pat, doc);
    assert.deepEqual(resting(w, doc), []);
    document(w, true, [same.id, fact]);
    assert.deepEqual(resting(w, doc), []);
    const citing = [document(w, false, [same.id]), document(w, false, [fact])].sort();
    assert.deepEqual(resting(w, doc), citing);
    // Withdrawn, each is still what these cite.
    await wrote(w, withdrawIdentityClaim, { claim: same.id, reason });
    await wrote(w, withdrawPersonFact, { fact, reason });
    assert.deepEqual(resting(w, doc), citing);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a standing claim naming the document, or a line that goes with it, beside something else is left behind": async (
    s,
  ) => {
    const w = await world(s);
    const [doc, elsewhere] = [document(w), document(w)];
    const { pat, patricia, office } = await records(w);
    const goes = await line(w, pat, office, from(doc));
    const stays = await line(w, patricia, office, from(elsewhere));
    const named = await claim(w, pat, patricia, { name: { a: onPage(doc), b: onPage(elsewhere), directory: false } });
    const corroborated = await claim(w, pat, patricia, {
      corroborated: { a: onPage(elsewhere), b: onPage(elsewhere, 2), fact: { a: goes, b: stays } },
    });
    assert.deepEqual(resting(w, doc), [named.id, corroborated.id].sort());
    await wrote(w, withdrawIdentityClaim, { claim: named.id, reason });
    assert.deepEqual(resting(w, doc), [corroborated.id]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a line since expunged is not itself left behind, and hides the claim it corroborated from whom it was hidden":
    async (s) => {
      const w = await world(s);
      const [doc, elsewhere, hidden] = [document(w), document(w), document(w, true)];
      const { pat, patricia, office } = await records(w);
      const corroborated = async (document: string, a: string, b: string) =>
        (
          await claim(w, pat, patricia, {
            corroborated: { a: onPage(document), b: onPage(document, 2), fact: { a, b } },
          })
        ).id;
      const [open, unseen, goes] = [
        await line(w, patricia, office, from(elsewhere)),
        await line(w, patricia, office, from(hidden)),
        await line(w, pat, office, from(doc)),
      ];
      const beside = await corroborated(doc, goes, open);
      await corroborated(doc, goes, unseen);
      const already = await corroborated(elsewhere, open, unseen);
      const left = await corroborated(elsewhere, goes, open);
      const ground = { ground: "unlawful_to_hold" } as const;
      for (const id of [open, unseen, goes]) await wrote(w, expunge, { item: { line: id }, ground });
      assert.deepEqual(resting(w, doc), [left]);
      // Deleted since, the document still hides the claim, as it was limited when it went.
      deleted(w, hidden);
      const stands = peopleOutside(w.people)(limited(doc));
      assert.deepEqual(resting(w, doc), [left]);
      assert.deepEqual([beside, left, already].map(stands), ["goes", "goes", "hidden"]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a claim that a line's event hides already is not left behind as the line's own document goes, expunged or held":
    async (s) => {
      const w = await world(s);
      const [doc, elsewhere] = [document(w), document(w)];
      const { pat, patricia, office } = await records(w);
      const event = await hiddenEvent(w, "appointment", "2020-01-01");
      const a = await line(w, pat, office, { ...from(doc), ...since(event.id) });
      const b = await line(w, patricia, office, from(elsewhere));
      await claim(w, pat, patricia, {
        corroborated: { a: onPage(elsewhere), b: onPage(elsewhere, 2), fact: { a, b } },
      });
      assert.deepEqual(resting(w, doc), []);
      await wrote(w, expunge, { item: { line: a }, ground: { ground: "unlawful_to_hold" } });
      assert.deepEqual(resting(w, doc), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "how a claim or a person fact stands is told by all it names, withdrawn or not": async (s) => {
    const w = await world(s);
    const [doc, elsewhere, hidden] = [document(w), document(w), document(w, true)];
    const { pat, patricia, office } = await records(w);
    const bounded = await line(w, pat, office, { ...from(elsewhere), ...since(await appointmentIn(w, doc)) });
    const stays = await line(w, patricia, office, from(elsewhere));
    const same = await claim(w, pat, patricia, { name: { a: onPage(doc), b: onPage(elsewhere), directory: false } });
    const corroborated = await claim(w, pat, patricia, {
      corroborated: { a: onPage(elsewhere), b: onPage(elsewhere, 2), fact: { a: bounded, b: stays } },
    });
    const word = await claim(w, pat, patricia, { memberWord: "I know them both." });
    const { fact } = await personFact(w, pat, doc);
    const { fact: unseen } = await personFact(w, pat, hidden);
    await wrote(w, withdrawIdentityClaim, { claim: same.id, reason });
    const stands = peopleOutside(w.people)(limited(doc));
    const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
    assert.deepEqual(of(same.id, corroborated.id, fact), ["goes", "goes", "goes"]);
    assert.deepEqual(of(word.id, unseen, "IDC-none"), ["apart", "hidden", "apart"]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was read in a document expunged already is told still to rest on it, whatever else of it is gone or limited":
    async (s) => {
      const w = await world(s);
      const [doc, other, elsewhere] = [document(w), document(w), document(w)];
      const { pat, patricia, office } = await records(w);
      const [a, b] = [await line(w, pat, office, from(doc)), await line(w, patricia, office, from(other))];
      const named = (one: string, two: string) =>
        claim(w, pat, patricia, { name: { a: onPage(one), b: onPage(two), directory: false } });
      const [same, apart] = [await named(doc, other), await named(other, elsewhere)];
      const corroborated = await claim(w, pat, patricia, {
        corroborated: { a: onPage(elsewhere), b: onPage(elsewhere, 2), fact: { a, b } },
      });
      const [{ fact: born }, { fact: unmoved }] = [await personFact(w, pat, doc), await personFact(w, pat, other)];
      for (const one of [doc, other]) await expungeDocument(w, one, { ground: "unlawful_to_hold" });
      const stands = peopleOutside(w.people)({ ...limited(doc), within: [] });
      const of = (...ids: string[]) => ids.map((id) => stands(id as Id<string>));
      assert.deepEqual(of(same.id, corroborated.id, born), ["goes", "goes", "goes"]);
      assert.deepEqual(of(apart.id, unmoved), ["apart", "apart"]);
    },
});

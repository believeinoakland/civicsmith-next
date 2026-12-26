// The walk of how a placing stands, but for the file one carries (`placing-files`) and the filing one lists
// (`placing-filings`).
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { newDraftId } from "@civicsmith/kernel-work";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world-docket";
import { publish, published } from "@civicsmith/world-docket/cases";
import { type ListingAsked, placeEntry, placings, prepareEntry, withdrawEditions } from "../../contract.ts";
import {
  placed,
  placedAside,
  prepared,
  preparedAndSigned,
  signedFor,
  standing,
  stoppedAt,
  unplaced,
} from "./support.ts";
import { world } from "./world.ts";

const MINUTE = 60_000;
const reason = "They asked to answer for the port's tenants.";
const granting = (of: string, holder: string) =>
  ({ place: "standing_granted", case: of, edition: 1, holder, reason }) as const satisfies ListingAsked;
const withdrawing = (of: string, editions: number) =>
  ({ place: "withdrawal", case: of, editions, reason: "Its one paper was not what it said." }) as const;

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "a listing is public when its act answers, and members are told who signed it; sent again it stands as it did":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const signed = await preparedAndSigned(w, granting(of, "Tenants' Union"));
      assert.equal(await w.refused("ann", placeEntry, signed), "not_an_owner");
      const answer = await w.done("bo", placeEntry, signed);
      const entry = value(docketEntryAt(w.publicDocket, of, 1));
      assert.deepEqual([entry.says.text, entry.says.signature], [signed.text, signed.signature]);
      const { placing } = answer;
      assert.deepEqual(answer, { placing, case: of, entry: 1, state: "placed", at: entry.publishedAt });
      assert.deepEqual(await w.done("bo", placeEntry, signed), answer);
      assert.equal(await w.refused("ann", placeEntry, signed), "not_an_owner");

      const drafted = { draft: newDraftId(w.randomness), edited: true };
      const says = "We hold a stake in the port.";
      const disclosing = { place: "disclosure", case: of, edition: 1, says, document: null, answers: null } as const;
      await placed(w, { ...disclosing, drafted });
      const first = await w.done("dee", placings, { case: of, after: null, limit: 1 });
      assert.deepEqual([first.items[0]?.entry, first.items[0]?.drafted, first.items[0]?.printed], [2, drafted, null]);
      const second = await w.done("dee", placings, { case: of, after: first.next, limit: 1 });
      assert.deepEqual(second, {
        items: [
          {
            placing,
            case: of,
            entry: 1,
            place: "standing_granted",
            filing: null,
            drafted: null,
            printed: null,
            letIn: null,
            by: "bo",
            signedAt: second.items[0]?.signedAt,
            stands: { is: "placed", at: entry.publishedAt, destroyed: null },
          },
        ],
        next: null,
      });
      assert.equal(await w.refused("dee", placings, { case: of, after: "2", limit: 1 }), "position_malformed");
      assert.equal(await w.refused("dee", placings, { case: "CASE-none", after: null, limit: 1 }), "case_unknown");
    },

  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  "a text or a signature that is not the one asked for is refused, and leaves nothing": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const asked = granting(of, "Tenants' Union");
    const one = await prepared(w, asked);
    const signed = await signedFor(w, asked, one);
    const differs = { code: "entry_differs", tells: [["entry", 1]] };
    assert.deepEqual(await unplaced(w, placeEntry, { ...signed, asked: granting(of, "Port Workers") }), differs);
    assert.deepEqual(await unplaced(w, placeEntry, { ...signed, text: "no entry" }), differs);
    const tomorrow = new Date(w.clock.now() + DAY).toISOString().slice(0, 10);
    assert.deepEqual(
      await unplaced(w, placeEntry, { ...signed, text: signed.text.replace(w.today(), tomorrow) }),
      differs,
    );
    const other = await preparedAndSigned(w, granting(of, "Port Workers"));
    assert.deepEqual(await unplaced(w, placeEntry, { ...signed, signature: other.signature }), {
      code: "signature_refused",
      tells: [["why", "does_not_verify"]],
    });
    assert.deepEqual(await unplaced(w, placeEntry, await signedFor(w, asked, one, "cy")), {
      code: "key_not_accepted",
      tells: [["why", "key_absent"]],
    });
    assert.deepEqual(await standing(w, of), []);

    // What was signed yesterday is placed as it stands while nothing came between, and as nothing once something did.
    await w.pass(DAY);
    const newer = { place: "new_edition", case: of, newer: 2 } as const;
    await publish(w, { project: TIPS, findings: [finding] }, of);
    assert.equal((await w.done("bo", placeEntry, signed)).state, "placed");
    const quoted = await preparedAndSigned(w, newer);
    await placed(w, granting(of, "Port Workers"));
    assert.deepEqual(await unplaced(w, placeEntry, quoted), { code: "entry_differs", tells: [["entry", 3]] });
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "what a stopped call left is finished by itself, whichever of its two commits was made": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const signed = await preparedAndSigned(w, granting(of, "Tenants' Union"));
    await stoppedAt(w, 2, placeEntry, signed);
    assert.deepEqual(await standing(w, of), [[1, "standing_granted", "going_on"]]);
    assert.equal(await w.refused("bo", prepareEntry, granting(of, "Port Workers")), "placing_goes_on");
    await w.pass(2 * MINUTE);
    assert.equal(value(docketEntryAt(w.publicDocket, of, 1)).says.text, signed.text);
    assert.deepEqual(await standing(w, of), [[1, "standing_granted", "placed"]]);

    // Stopped between the two, the entry is public though nothing here says so, and the next act finds it.
    const between = await preparedAndSigned(w, granting(of, "Port Workers"));
    await stoppedAt(w, 2, placeEntry, between);
    await placedAside(w, between);
    assert.deepEqual((await standing(w, of))[0], [2, "standing_granted", "going_on"]);
    await placed(w, granting(of, "Pier Residents"));
    assert.deepEqual(await standing(w, of), [
      [3, "standing_granted", "placed"],
      [2, "standing_granted", "placed"],
      [1, "standing_granted", "placed"],
    ]);

    // Sent again, one left so is gone on with there and then.
    const again = await preparedAndSigned(w, granting(of, "Dock Watch"));
    await stoppedAt(w, 2, placeEntry, again);
    assert.equal((await w.done("bo", placeEntry, again)).state, "placed");
  },

  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  "a withdrawal waits for no other placing, and what was being placed is signed again": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    await publish(w, { project: TIPS, findings: [finding] }, of);
    const listing = await preparedAndSigned(w, granting(of, "Tenants' Union"));
    await stoppedAt(w, 2, placeEntry, listing);
    const { state: stands, entry } = await w.done(
      "bo",
      withdrawEditions,
      await preparedAndSigned(w, withdrawing(of, 1)),
    );
    assert.deepEqual([stands, entry], ["placed", 1]);
    assert.deepEqual(await standing(w, of), [
      [1, "withdrawal", "placed"],
      [1, "standing_granted", "stopped", "entry_stale"],
    ]);
    // One that stopped is judged anew as it is sent again: its text is of a docket that has moved on.
    assert.equal((await unplaced(w, placeEntry, listing)).code, "entry_differs");
    await placed(w, listing.asked);
    assert.equal(await w.refused("bo", prepareEntry, withdrawing(of, 1)), "already_withdrawn");

    // What a stopped call left of a withdrawal is finished first, by the next act that never waits.
    const every = { ...withdrawing(of, 1), editions: { through: 2 } } as const;
    const [second, whole] = [await preparedAndSigned(w, withdrawing(of, 2)), await preparedAndSigned(w, every)];
    await stoppedAt(w, 2, withdrawEditions, second);
    assert.equal((await unplaced(w, withdrawEditions, whole)).code, "already_withdrawn");
    assert.equal(value(docketEntryAt(w.publicDocket, of, 3)).says.text, second.text);
    assert.deepEqual((await standing(w, of))[0], [3, "withdrawal", "placed"]);
  },

  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "what another owner put in public in the very same words is never taken for a placing's own entry": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    w.here.owners.set(TIPS, ["bo", "cy"]);
    const [mine, theirs] = [
      await preparedAndSigned(w, withdrawing(of, 1)),
      await preparedAndSigned(w, withdrawing(of, 1), "cy"),
    ];
    assert.equal(mine.text, theirs.text);
    await stoppedAt(w, 2, withdrawEditions, mine);
    await placedAside(w, theirs, "cy");
    await w.pass(2 * MINUTE);
    assert.deepEqual(await standing(w, of), [[1, "withdrawal", "stopped", "already_withdrawn"]]);
  },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a placing left to go on stops where its signer may place nothing there any more": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { owners, revoked, counsel } = w.here;
    const changes = [
      ["not_an_owner", () => owners.set(TIPS, ["cy"]), () => owners.set(TIPS, ["bo"])],
      ["key_not_accepted", () => revoked.add("bo"), () => revoked.delete("bo")],
      ["counsel_matter", () => counsel.add(TIPS), () => counsel.delete(TIPS)],
    ] as const;
    const stopped = [];
    for (const [why, change, undo] of changes) {
      await stoppedAt(w, 2, placeEntry, await preparedAndSigned(w, granting(of, "Tenants' Union")));
      change();
      await w.pass(2 * MINUTE);
      undo();
      stopped.unshift([1, "standing_granted", "stopped", why]);
      assert.deepEqual(await standing(w, of), stopped);
    }
    assert.equal(docketEntryAt(w.publicDocket, of, 1).ok, false);
  },
});

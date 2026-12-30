// The feed of relations between events: each act tells once, and a call is told of a change only where it sees both
// events and what the relation rests on.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type EventRelationPosition,
  eventRelationChangesSeen,
  eventRelationsChangedAfter,
  holdEvent,
  mergeEvents,
  relateEvents,
  withdrawEventRelation,
} from "../../contract.ts";
import { datedFact, document, event, expungeDocument, testimony, type World, world, wrote } from "./support.ts";

const read = (w: World) => eventRelationsChangedAfter(w.time, null, 500).changes;

export const Cases = casesObject({
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  "a relation recorded, withdrawn or joined at both ends by a merge is told once each, in order": async (s) => {
    const w = await world(s);
    const [vote, reversal, twin] = [await event(w), await event(w), await event(w)].map(({ id }) => id);
    assert.ok(vote !== undefined && reversal !== undefined && twin !== undefined);
    assert.deepEqual(eventRelationsChangedAfter(w.time, null, 500), { changes: [], next: null });
    const taking = { from: reversal, to: vote, kind: "reverses", attestation: testimony("They took it back.") };
    const { id: first } = await wrote(w, relateEvents, taking);
    assert.equal((await wrote(w, relateEvents, taking)).id, first, "given again, it is answered as it stands");
    await wrote(w, withdrawEventRelation, { relation: first, reason: "I misread the letter." });
    const answering = { from: vote, to: twin, kind: "answers", attestation: testimony("One answers the other.") };
    const { id: second } = await wrote(w, relateEvents, answering);
    await wrote(w, mergeEvents, { keep: vote, absorb: twin, reason: "They are one vote." });

    const both = [vote, twin];
    assert.deepEqual(
      read(w).map(({ relation, kind, from, to, did }) => ({ relation, kind, from, to, did })),
      [
        { relation: first, kind: "reverses", from: [reversal], to: both, did: "recorded" },
        { relation: first, kind: "reverses", from: [reversal], to: both, did: "withdrawn" },
        { relation: second, kind: "answers", from: both, to: both, did: "recorded" },
        { relation: second, kind: "answers", from: both, to: both, did: "withdrawn" },
      ],
    );
    const positions = read(w).map(({ position }) => position);
    assert.deepEqual(
      positions,
      [...new Set(positions)].sort((one, other) => one - other),
    );
    const [start = null] = positions;
    const page = eventRelationsChangedAfter(w.time, start, 2);
    assert.deepEqual([page.changes.map(({ position }) => position), page.next], [positions.slice(1, 3), positions[2]]);
    const last = positions.at(-1) ?? null;
    assert.deepEqual(eventRelationsChangedAfter(w.time, last, 500), { changes: [], next: last });
  },

  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  "a merge tells anew each relation that still stands of either event, by every id that its ends then answer to":
    async (s) => {
      const w = await world(s);
      const [cited, vote, reversal, twin] = [await event(w), await event(w), await event(w), await event(w)].map(
        ({ id }) => id,
      );
      assert.ok(cited !== undefined && vote !== undefined && reversal !== undefined && twin !== undefined);
      const attestation = testimony("They took it back.");
      const { id } = await wrote(w, relateEvents, { from: reversal, to: vote, kind: "reverses", attestation });
      const { id: gone } = await wrote(w, relateEvents, { from: twin, to: vote, kind: "amends", attestation });
      await wrote(w, withdrawEventRelation, { relation: gone, reason: "I misread the letter." });
      /** What a merge tells: of the one that a relation is of, kept or absorbed, and of the one that made it. */
      const told = async (keep: string, absorb: string) => {
        const before = read(w).length;
        await wrote(w, mergeEvents, { keep, absorb, reason: "They are one vote." });
        return read(w)
          .slice(before)
          .map(({ relation, from, to, did }) => ({ relation, from, to, did }));
      };
      const as = { relation: id, did: "recorded" };
      assert.deepEqual(await told(vote, cited), [{ ...as, from: [reversal], to: [vote, cited] }]);
      assert.deepEqual(await told(twin, reversal), [{ ...as, from: [twin, reversal], to: [vote, cited] }]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a change is told to whoever sees both events and the letter, or could see the letter as it went": async (s) => {
    const w = await world(s);
    const vote = (await event(w)).id;
    const later = (await event(w)).id;
    const cited = async (from: string) => ({ datedFact: (await datedFact(w, from, "2026-12-03")).id, passage: null });
    const hidden = await wrote(w, holdEvent, {
      ...{ kind: "vote", status: "scheduled", attestation: await cited(document(w, true)) },
      ...{ where: null, concerns: [], within: null },
    });
    const [limited, open, purged] = [document(w, true), document(w), document(w)];
    const reverse = (from: string, attestation: unknown) =>
      wrote(w, relateEvents, { from, to: vote, kind: "reverses", attestation });
    await reverse(hidden.id, testimony("They took it back."));
    await reverse(later, await cited(limited));
    await reverse(later, await cited(open));
    await reverse(later, await cited(purged));
    await reverse(later, testimony("They took it back."));
    const positions = read(w).map(({ position }) => position);
    const told = () => [w.ctx.ann, w.ctx.bo].map((ctx) => eventRelationChangesSeen(w.time, ctx, positions));
    const [yes, no] = ["seen", "withheld"];
    const before = [
      [yes, yes, yes, yes, yes],
      [no, no, yes, yes, yes],
    ];
    assert.deepEqual(told(), before);

    w.clock.advance(1000);
    await expungeDocument(w, limited, { ground: "unlawful_to_hold" });
    await expungeDocument(w, open, { ground: "unlawful_to_hold" });
    assert.deepEqual(told(), before);
    await w.purgeBundle(purged);
    assert.deepEqual(told(), [
      [yes, yes, yes, no, yes],
      [no, no, yes, no, yes],
    ]);
    assert.deepEqual(eventRelationChangesSeen(w.time, w.ctx.ann, [1 as EventRelationPosition]), [no]);
  },
});

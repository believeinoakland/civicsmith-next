// Since when what was kept by each id of an event is the call's: once events were joined, by what the call sees of each.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  eventIdsSeen,
  holdEventFound,
  mergeEvents,
  partEvents,
  splitEvent,
} from "../../contract.ts";
import { document, givesWay, onPage, otherProject, testimony, world, wrote } from "./support.ts";

const minute = (n: number): string => `2026-12-21T18:0${n}:00.000Z`;
const asRead = (doc: string) => ({
  ...{ passage: onPage(doc, 1), kind: "meeting", value: "2026-12-01", method: "I read it." },
});

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a third event joined into a second and that into a first: each call has what was kept by the ids it sees something of, and by the others since they were one":
    async (s) => {
      const w = await world(s);
      const { admin, bo } = w.ctx;
      const at = (n: number) => w.clock.set(Date.parse(minute(n)));
      const limited = (n: number) => document(w, [otherProject(n)]);
      const held = async (n: number): Promise<string> => {
        const doc = limited(n);
        const given = {
          ...{ kind: "vote", status: "scheduled", passage: onPage(doc, 2), date: asRead(doc), directness: "direct" },
          ...{ where: null, concerns: [], within: null },
        };
        return (await wrote(w, holdEventFound, given, admin)).id;
      };
      const ids = { one: await held(1), two: await held(2), three: await held(3) };
      const nameOf = (id: string) => Object.entries(ids).find(([, one]) => one === id)?.[0] ?? id;
      const inProjects = (...numbers: readonly number[]) =>
        ({ ...bo, sight: { ...bo.sight, projects: numbers.map(otherProject) } }) as CallContext;
      const seen = (ctx: CallContext, id = ids.one) => eventIdsSeen(w.time, ctx, id as Id<string>);
      const since = (ctx: CallContext, id = ids.one) =>
        Object.fromEntries(seen(ctx, id).map((one) => [nameOf(one.id), one.since]));
      assert.deepEqual(seen(inProjects(1)), [{ id: ids.one, joined: {}, since: null, by: [] }]);

      at(1);
      await wrote(w, mergeEvents, { keep: ids.two, absorb: ids.three, reason: "One vote." }, admin);
      at(2);
      const more = await wrote(w, askForDate, asRead(limited(4)), admin);
      await wrote(w, attest, { event: ids.two, attestation: { datedFact: more.id, passage: null } }, admin);
      at(3);
      await wrote(w, mergeEvents, { keep: ids.one, absorb: ids.two, reason: "One vote." }, admin);
      at(4);
      const [first, last] = [minute(1), minute(3)];
      // What is added counts from the moment before its second, as an act is kept to the second.
      const [added, said] = ["2026-12-21T18:01:59.999Z", "2026-12-21T18:03:59.999Z"];
      assert.equal(seen(inProjects(3))[0]?.id, ids.one, "the one that stands comes first");
      assert.deepEqual(
        Object.fromEntries(
          seen(inProjects(1)).map(({ id, joined }) => [
            nameOf(id),
            Object.fromEntries(Object.entries(joined).map(([other, when]) => [nameOf(other), when])),
          ]),
        ),
        { one: { two: last, three: last }, two: { one: last, three: first }, three: { one: last, two: first } },
      );
      assert.deepEqual(since(inProjects(1)), { one: null, two: last, three: last });
      assert.deepEqual(since(inProjects(2)), { one: last, two: null, three: first });
      assert.deepEqual(since(inProjects(3)), { one: last, two: first, three: null });
      assert.deepEqual(since(inProjects(3), ids.three), { one: last, two: first, three: null }, "asked by its old id");
      assert.deepEqual(since(inProjects(1, 2)), { one: null, two: null, three: first });
      // What was added to the second after the third was joined into it is of both, and opens nothing of before itself.
      assert.deepEqual(since(inProjects(4)), { one: last, two: added, three: added });
      assert.deepEqual([since(bo), since(bo, ids.three)], [{}, {}]);

      // So is what somebody who sees only the third says of the vote themselves, whom all may read.
      await wrote(w, attest, { event: ids.one, attestation: testimony("I was there.") }, admin);
      assert.deepEqual(since(bo), { one: said, two: said, three: said });
      assert.deepEqual(since(inProjects(3)), { one: last, two: first, three: null });

      at(5);
      await wrote(w, partEvents, { event: ids.two, theirs: [], reason: "They are two." }, admin);
      assert.deepEqual(since(inProjects(1)), { one: null });
      assert.deepEqual(since(inProjects(2), ids.two), { two: null, three: first });
      assert.deepEqual(since(inProjects(4), ids.two), { two: added, three: added });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was split from an event and came back by another joining counts as that other's; and a paper read anew after a joining as it did before":
    async (s) => {
      const w = await world(s);
      const { admin, bo } = w.ctx;
      const at = (n: number) => w.clock.set(Date.parse(minute(n)));
      const docs = [document(w, [otherProject(1)]), document(w, [otherProject(2)])] as const;
      const held = (doc: string) => {
        const given = {
          ...{ kind: "vote", status: "scheduled", passage: onPage(doc, 2), date: asRead(doc), directness: "direct" },
          ...{ where: null, concerns: [], within: null },
        };
        return wrote(w, holdEventFound, given, admin);
      };
      const [one, two] = [await held(docs[0]), await held(docs[1])];
      const seen = (n: number) => {
        const ctx = { ...bo, sight: { ...bo.sight, projects: [otherProject(n)] } } as CallContext;
        return Object.fromEntries(eventIdsSeen(w.time, ctx, one.id).map(({ id, since, by }) => [id, { since, by }]));
      };
      at(1);
      await wrote(w, mergeEvents, { keep: one.id, absorb: two.id, reason: "One vote." }, admin);
      at(2);
      const attestations = [two.attestations[0]?.id ?? ""];
      const { split } = await wrote(w, splitEvent, { event: one.id, attestations, reason: "They are two." }, admin);
      at(3);
      await wrote(w, mergeEvents, { keep: one.id, absorb: split.id, reason: "One after all." }, admin);
      at(4);
      const [first, last] = [minute(1), minute(3)];
      const by = (doc: string, since: string | null) => ({ since, by: [{ since, documents: [doc] }] });
      assert.deepEqual(seen(2), {
        [one.id]: by(docs[1], last),
        [two.id]: by(docs[1], last),
        [split.id]: by(docs[1], null),
      });
      const own = {
        [one.id]: by(docs[0], null),
        [two.id]: by(docs[0], first),
        [split.id]: by(docs[0], last),
      };
      assert.deepEqual(seen(1), own);

      await givesWay(w, docs[0], { ground: "confidential" });
      assert.deepEqual(seen(1), own, "whoever saw it keeps what they had by it");
      const more = await wrote(w, askForDate, asRead(docs[0]), admin);
      await wrote(w, attest, { event: one.id, attestation: { datedFact: more.id, passage: null } }, admin);
      const sinces = (of: Readonly<Record<string, { readonly since: string | null }>>) =>
        [one.id, two.id, split.id].map((id) => of[id]?.since);
      assert.deepEqual(sinces(seen(1)), [null, first, last]);
    },
});

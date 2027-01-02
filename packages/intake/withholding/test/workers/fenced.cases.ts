// That the assistant flagged a place at all: told to whoever may see all that its run had read. To anybody else who covers
// the document and sees what the run was over, the place alone. To the rest it is as one that nobody flagged, until a
// member deals with it. What runs had read, and were over, is a stand-in's to say here.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  flagForRedaction,
  limitedDocuments,
  passOverCandidates,
  type Removal,
  redactDocument,
  redactionsOf,
} from "../../contract.ts";
import { NAME, nameIn, redactorOf } from "./redactor.ts";
import { actor, TIPS, type Who, world } from "./world.ts";

const on = (page: number, reason: string, kind: Removal["class"] = "other"): Removal => ({
  place: { at: "page", page },
  class: kind,
  reason,
});

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "a place the assistant flagged is as one never flagged to whoever its run's reads are kept from, and what it was over":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan.", { limitedTo: [TIPS] });
      // Something is kept from bo that the first run had read, and nothing that the other had.
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          caller !== actor("bo") || by !== actor("assistant");
      const flag = async (who: Who, ...removals: readonly Removal[]) =>
        (await w.done(who, flagForRedaction, { document, removals })).flagged;
      const told = async (who: Who) =>
        (await w.done(who, redactionsOf, { document })).candidates.map(({ candidate, reason }) => [candidate, reason]);
      const passOver = async (who: Who, ...candidates: readonly number[]) =>
        (await w.done(who, passOverCandidates, { document, candidates })).passed;
      const opens = async (who: Who) => {
        const { items } = await w.done(who, limitedDocuments, { document, mine: false, after: null, limit: 9 });
        return items.map(({ tells }) => tells.includes("reasons"));
      };

      assert.equal(await flag("assistant", on(0, "It may be private."), on(1, "It may name her.")), 2);
      const both = [
        [1, "It may be private."],
        [2, "It may name her."],
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [both, []]);
      // Nor is he told that a reason would be seen with the document, or that there was anything to pass over.
      assert.deepEqual([await opens("ann"), await opens("bo")], [[true], [false]]);
      assert.equal(await passOver("bo", 1), 0);

      // What he finds himself stands for him; whoever may see both is told of the place once.
      assert.equal(await flag("bo", on(0, "It names her.")), 1);
      const his = [[3, "It names her."]];
      assert.deepEqual([await told("ann"), await told("bo")], [both, his]);

      // The flag that he isn't told of stops neither another run nor a member who is, so that he learns what they found.
      assert.equal(await flag("another_run", on(1, "A name.")), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [both, [...his, [4, "A name."]]]);
      assert.equal(await flag("ann", on(1, "It names him.")), 1);
      assert.equal(await flag("bo", on(1, "A name.")), 0);
      assert.equal(await flag("assistant", on(1, "")), 0);

      // What a member passes over ends where they are told of it, and no machine brings it up again.
      assert.equal(await passOver("bo", 3), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [both, [[4, "A name."]]]);
      assert.equal(await flag("assistant", on(0, "")), 0);
    },

  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "whoever covers a document is told the place alone of a flag kept from them, until they pass it over, and it stands for the rest":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan.");
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          caller === actor("ann") || by !== actor("assistant");
      w.reads.overSeen = () => () => true;
      const flag = async (who: Who, ...removals: readonly Removal[]) =>
        (await w.done(who, flagForRedaction, { document, removals })).flagged;
      const told = async (who: Who) =>
        (await w.done(who, redactionsOf, { document })).candidates.map(
          ({ candidate, class: kind, reason, byAssistant }) => [candidate, kind, reason, byAssistant],
        );
      const passOver = async (...candidates: readonly number[]) =>
        (await w.done("bo", passOverCandidates, { document, candidates })).passed;

      assert.equal(await flag("assistant", on(0, "She told it.", "confidential_source"), on(1, "Hers.", "contact")), 2);
      const hers = [
        [1, "confidential_source", "She told it.", true],
        [2, "contact", "Hers.", true],
      ];
      const [first, second] = [1, 2].map((candidate) => [candidate, null, "", true]);
      // Dee, who may cover nothing, is told of neither.
      assert.deepEqual([await told("ann"), await told("bo"), await told("dee")], [hers, [first, second], []]);
      w.reads.overSeen = () => () => false;
      assert.deepEqual(await told("bo"), []);
      w.reads.overSeen = () => () => true;

      // Passed over, it is told him no more, and stops no run.
      assert.equal(await passOver(1), 1);
      assert.deepEqual([await told("ann"), await told("bo"), await passOver(1)], [hers, [second], 0]);
      assert.equal(await flag("another_run", on(0, "A name.", "identity"), on(1, "A name.", "identity")), 2);
      const others = [
        [3, "identity", "A name.", true],
        [4, "identity", "A name.", true],
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [hers, others]);
      // What he was shown there ends. What he wasn't stands for ann, and its place comes next where he hasn't looked for it.
      assert.equal(await passOver(3, 4), 2);
      assert.deepEqual([await told("ann"), await told("bo")], [hers, [second]]);
      assert.equal(await passOver(2), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [hers, []]);

      // By a further run that is kept from him a place comes again for a kind that he hasn't looked for, and for no other.
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller === actor("ann");
      assert.equal(await flag("another_run", on(0, "Hers.", "contact"), on(1, "Her number.", "contact")), 2);
      assert.deepEqual([await told("ann"), await told("bo")], [hers, [[5, null, "", true]]]);
      assert.equal(await passOver(5), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [hers, []]);
      // Six flags, and that he looked: twice at the first place and once at the other.
      assert.equal(w.keeps("candidate"), 9);
    },

  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "a place passed over for one kind is flagged by a later run for another, once for each, and by none once it is covered":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const words = `The plan is by ${NAME}.`;
      const document = await w.bring("ann", words);
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          caller === actor("ann") || by !== actor("assistant");
      w.reads.overSeen = () => () => true;
      const flag = async (who: Who, ...removals: readonly Removal[]) =>
        (await w.done(who, flagForRedaction, { document, removals })).flagged;
      const told = async (who: Who) =>
        (await w.done(who, redactionsOf, { document })).candidates.map(({ candidate, class: kind }) => [
          candidate,
          kind,
        ]);
      const passOver = async (who: Who, candidate: number) =>
        (await w.done(who, passOverCandidates, { document, candidates: [candidate] })).passed;
      const name = nameIn(words);
      const contact: Removal = { ...name, class: "contact" };
      const source: Removal = { ...name, class: "confidential_source" };

      assert.equal(await flag("another_run", contact), 1);
      assert.equal(await passOver("bo", 1), 1);
      // The kind that bo turned down stays away, and doesn't keep the other of the same flagging from being kept.
      assert.equal(await flag("assistant", contact, source), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [[[2, "confidential_source"]], [[2, null]]]);
      assert.equal(await passOver("ann", 2), 1);
      assert.equal(await flag("another_run", source, contact), 0);
      assert.deepEqual([await told("ann"), await told("bo")], [[], []]);

      const copy = { made: "here", stays: [] } as const;
      await w.done("ann", redactDocument, { document, removals: [contact], copy });
      assert.equal(await flag("another_run", name), 0);
    },

  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  // canon:m3nb22 — A count is a disclosure
  "after a kind they were shown whoever passes it over is told the place alone, and no number tells that they looked":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan.");
      w.reads.seen =
        ({ caller }) =>
        ({ by }) =>
          caller === actor("ann") || by !== actor("assistant");
      w.reads.overSeen = () => () => true;
      const flag = async (who: Who, removal: Removal) =>
        (await w.done(who, flagForRedaction, { document, removals: [removal] })).flagged;
      const told = async (who: Who) =>
        (await w.done(who, redactionsOf, { document })).candidates.map(({ candidate, class: kind }) => [
          candidate,
          kind,
        ]);
      const passOver = async (candidate: number) =>
        (await w.done("bo", passOverCandidates, { document, candidates: [candidate] })).passed;

      assert.equal(await flag("assistant", on(0, "She told it.", "confidential_source")), 1);
      assert.equal(await flag("another_run", on(0, "Hers.", "contact")), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [[[1, "confidential_source"]], [[2, "contact"]]]);
      assert.equal(await passOver(2), 1);
      assert.deepEqual(await told("bo"), [[1, null]]);
      // Flagging it himself as the very kind that is kept from him, and passing that over, doesn't tell him that it is.
      assert.equal(await flag("bo", on(0, "A guess.", "confidential_source")), 1);
      assert.deepEqual(await told("bo"), [[3, "confidential_source"]]);
      assert.equal(await passOver(3), 1);
      assert.deepEqual([await told("ann"), await told("bo")], [[[1, "confidential_source"]], [[1, null]]]);
      assert.equal(await passOver(1), 1);
      assert.deepEqual(await told("bo"), []);
      // His next is numbered after the last flag, though it is kept that he looked.
      assert.equal(await flag("bo", on(1, "A name.", "identity")), 1);
      assert.deepEqual(await told("bo"), [[4, "identity"]]);
      // His own at that place is told and passed over as any other, and leaves what he isn't told of.
      assert.equal(await flag("bo", on(0, "Her number.", "contact")), 1);
      assert.deepEqual(await told("bo"), [
        [4, "identity"],
        [5, "contact"],
      ]);
      assert.equal(await passOver(5), 1);
      assert.deepEqual(
        [await told("ann"), await told("bo")],
        [
          [
            [1, "confidential_source"],
            [4, "identity"],
          ],
          [[4, "identity"]],
        ],
      );
      assert.equal(w.keeps("candidate"), 6);
    },

  "that a member looked at a place alone is no reason that opening the document would tell": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "The plan.", { limitedTo: [TIPS] });
    w.reads.seen =
      ({ caller }) =>
      () =>
        caller === actor("ann");
    w.reads.overSeen = () => () => true;
    await w.done("assistant", flagForRedaction, { document, removals: [on(0, "She told it.")] });
    const opens = async (who: Who) => {
      const { items } = await w.done(who, limitedDocuments, { document, mine: false, after: null, limit: 9 });
      return items.map(({ tells }) => tells.includes("reasons"));
    };
    assert.deepEqual([await opens("ann"), await opens("bo")], [[true], [false]]);
    assert.equal((await w.done("bo", passOverCandidates, { document, candidates: [1] })).passed, 1);
    assert.deepEqual([await opens("ann"), await opens("bo")], [[true], [false]]);
  },
});

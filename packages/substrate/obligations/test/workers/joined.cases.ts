// What was matched to a duty that a vote set off, once that vote was joined into another: it counts for the one that
// stands, and nobody learns by it that there was another, or of a paper that they can't see.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { addParticipant, attest, datedFactOf, holdEvent, mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, occurrenceAt, overdueNow, standsOn, transitionsFor } from "../../contract.ts";
import {
  captured,
  declared,
  entity,
  event,
  fields,
  firePass,
  heldFact,
  norm,
  PROJECT_A,
  PROJECT_B,
  page,
  value,
  world,
  wrote,
} from "./support.ts";

const TAKEN_BACK = "It was not so.";
const OVERDUE = "overdue";

/** A duty due by 2 March, three days before a vote of 5 March; that vote as two papers each tell of it, each limited to the
 *  project given: the one kept, and the one joined into it. Ann is in project A, Eve in project B, Ada sees all and Bo
 *  neither. What answers each of them says by which vote's key the occurrence is known, its state, and the reason of the
 *  match that governs or of its taking back. */
async function town(s: DurableObjectState, keptIn: Id<string>, joinedIn: Id<string>) {
  const w = await world(s);
  const { ann, bo, ada } = w.ctx;
  const eve = { ...bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
  /** Sets the clock to a minute and a second after 16:00 on 10 March. */
  const at = (time: string) => w.clock.set(Date.parse(`2026-03-10T16:${time}Z`));
  at("00:00");
  const council = await entity(w, "body", "Selectboard");
  const vote = async (project: Id<string> | false) => {
    const attestation = { datedFact: await heldFact(w, "2026-03-05", project), passage: null };
    const given = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [council], within: null };
    papers.push(datedFactOf(w.time, ada, attestation.datedFact)?.passage.document ?? "");
    return (await wrote(w, holdEvent, given, ada)).id;
  };
  const papers: string[] = [];
  const [kept, joined] = [await vote(keptIn), await vote(joinedIn)];
  const duty = await declared(
    w,
    fields(council, await norm(w), {
      source: { kind: "dependency", why: "the notice must precede the vote" },
      trigger: { kind: "event", eventKind: "vote", entity: council },
      due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
      exceptions: [{ words: "An emergency.", cites: page(captured(w)) }],
    }),
  );
  const keyOf = (vote: string) => occurrenceKeyOf(duty, "event", vote);
  const now = () => new Date(w.clock.now()).toISOString().replace(/\.\d+Z$/, "Z");
  const nameOf = (key: string) => (key === keyOf(kept) ? "kept" : key === keyOf(joined) ? "joined" : key);
  const matched = (ctx: CallContext, vote: string, met: object, reason: string) => {
    const call = { obligation: duty, occurrence: keyOf(vote), event: null, exception: null, payment: null };
    return wrote(w, matchOccurrence, { ...call, ...met, reason }, ctx);
  };
  return {
    ...{ w, ann, bo, eve, ada, at, vote, council, duty, kept, joined, papers, now, nameOf },
    /** Excuses it by the exception, which everybody sees who hears of the match at all. */
    excused: (ctx: CallContext, vote: string, reason: string) => matched(ctx, vote, { exception: 0 }, reason),
    met: (ctx: CallContext, vote: string, by: string, reason: string) => matched(ctx, vote, { event: by }, reason),
    takenBack: (ctx: CallContext, vote: string) => matched(ctx, vote, {}, TAKEN_BACK),
    join: (keep = kept, absorb = joined) => wrote(w, mergeEvents, { keep, absorb, reason: "They are one vote." }, ada),
    part: () => wrote(w, partEvents, { event: joined, theirs: [], reason: "They are two." }, ada),
    read: async (ctx: CallContext, vote: string = kept) => {
      const one = await occurrenceAt(w.obligations, ctx, { obligation: duty, occurrence: keyOf(vote), asOf: now() });
      if (!one.ok) return one.code;
      const { key, state, match, matchTakenBack } = one.value.occurrence;
      for (const { occurrence } of [match, matchTakenBack?.match].flatMap((said) => said ?? []))
        assert.equal(occurrence, key, "no match names another key");
      return [nameOf(key), state, match?.reason ?? matchTakenBack?.reason ?? null];
    },
  };
}

export const Cases = casesObject({
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty met before its vote was joined into another is still met, by the old key too, for whoever sees that vote, and for nobody else":
    async (s) => {
      const { w, ann, bo, eve, ada, at, duty, kept, joined, nameOf, ...does } = await town(s, PROJECT_A, PROJECT_B);
      await does.excused(ada, joined, "Of the joined.");
      at("01:00");
      await does.join();
      at("02:00");
      const counts = ["kept", "discharged", "Of the joined."];
      assert.deepEqual([await does.read(ada), await does.read(ada, joined)], [counts, counts]);
      assert.deepEqual([await does.read(eve), await does.read(eve, joined)], [counts, counts]);
      assert.deepEqual(
        [await does.read(ann), await does.read(ann, joined)],
        [["kept", OVERDUE, null], "occurrence_unknown"],
      );
      assert.deepEqual(
        [await does.read(bo), await does.read(bo, joined)],
        ["occurrence_unknown", "occurrence_unknown"],
      );
      const overdue = async (ctx: CallContext) => {
        const asked = { obligation: duty, after: null, limit: 10 };
        return value(await overdueNow(w.obligations, ctx, asked)).items.map(({ occurrence }) => nameOf(occurrence.key));
      };
      assert.deepEqual([await overdue(ada), await overdue(eve), await overdue(ann)], [[], [], ["kept"]]);

      // Parted again, each has its own.
      at("03:00");
      await does.part();
      at("04:00");
      const own = ["joined", "discharged", "Of the joined."];
      assert.deepEqual([await does.read(ada), await does.read(ada, joined)], [["kept", OVERDUE, null], own]);
      assert.deepEqual([await does.read(eve), await does.read(eve, joined)], ["occurrence_unknown", own]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was matched in the very second of the joining, but before it, is told to nobody who saw nothing of that vote; what was matched since is told to all":
    async (s) => {
      const { ann, eve, ada, at, kept, joined, ...does } = await town(s, PROJECT_A, PROJECT_B);
      // Both are held as of 07, which as text comes after 07.950.
      at("00:07.900");
      await does.excused(ada, kept, "Of the kept.");
      await does.excused(ada, joined, "Of the joined.");
      at("00:07.950");
      await does.join();
      at("01:00");
      assert.deepEqual(
        [await does.read(ann), await does.read(eve), await does.read(ada)],
        [
          ["kept", "discharged", "Of the kept."],
          ["kept", "discharged", "Of the joined."],
          // Of the two, the later.
          ["kept", "discharged", "Of the joined."],
        ],
      );
      at("02:00");
      await does.excused(ann, kept, "Since.");
      const since = ["kept", "discharged", "Since."];
      assert.deepEqual([await does.read(ann), await does.read(eve), await does.read(ada)], [since, since, since]);
    },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "of two that contradict each other the kept vote's governs where it is the later; one taken back before the joining undoes nothing of the other's":
    async (s) => {
      const { ann, eve, ada, at, kept, joined, ...does } = await town(s, PROJECT_A, PROJECT_B);
      await does.excused(ada, joined, "Of the joined.");
      await does.excused(ada, kept, "Of the kept.");
      at("01:00");
      await does.join();
      at("02:00");
      const counts = ["kept", "discharged", "Of the kept."];
      assert.deepEqual([await does.read(ada), await does.read(ann)], [counts, counts]);
      assert.deepEqual(await does.read(eve), ["kept", "discharged", "Of the joined."]);
      at("03:00");
      await does.part();
      at("04:00");
      await does.excused(ada, joined, "Again of the joined.");
      await does.takenBack(ada, joined);
      at("05:00");
      await does.join();
      at("06:00");
      assert.deepEqual([await does.read(ada), await does.read(ann)], [counts, counts]);
      assert.deepEqual(await does.read(eve), ["kept", OVERDUE, TAKEN_BACK]);
    },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "a correction made since the joining and taken back revives nothing that it had corrected, of either vote; parted again, each has its own":
    async (s) => {
      const { w, ann, eve, ada, at, kept, joined, ...does } = await town(s, PROJECT_A, PROJECT_B);
      const letter = (await event(w, "communication", "2026-02-26")).id;
      await does.excused(ada, joined, "Of the joined.");
      at("01:00");
      await does.join();
      at("02:00");
      await does.met(ada, kept, letter, "By the letter.");
      assert.deepEqual(await does.read(eve), ["kept", "met", "By the letter."]);
      at("03:00");
      await does.takenBack(ada, kept);
      at("04:00");
      const none = ["kept", OVERDUE, TAKEN_BACK];
      assert.deepEqual([await does.read(ada), await does.read(eve), await does.read(ann)], [none, none, none]);
      at("05:00");
      await does.part();
      at("06:00");
      assert.deepEqual(
        [await does.read(ada), await does.read(ada, joined)],
        [none, ["joined", "discharged", "Of the joined."]],
      );
    },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "a correction made once two votes were one revives nothing when it is taken back after both were joined into a third":
    async (s) => {
      const { w, eve, ada, at, kept, joined, ...does } = await town(s, PROJECT_A, PROJECT_A);
      const third = await does.vote(PROJECT_B);
      const letter = (await event(w, "communication", "2026-02-26")).id;
      await does.excused(ada, third, "Of the third.");
      at("01:00");
      await does.join(joined, third);
      at("02:00");
      await does.met(ada, joined, letter, "By the letter.");
      at("03:00");
      await does.join(kept, joined);
      at("04:00");
      const met = ["kept", "met", "By the letter."];
      assert.deepEqual([await does.read(ada), await does.read(eve), await does.read(eve, third)], [met, met, met]);
      await does.takenBack(ada, kept);
      at("05:00");
      const none = ["kept", OVERDUE, TAKEN_BACK];
      assert.deepEqual([await does.read(ada), await does.read(eve)], [none, none]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever sees only the joined vote matches it for all, and has that still once the two are parted": async (s) => {
    const { ann, eve, ada, at, kept, joined, nameOf, ...does } = await town(s, PROJECT_B, PROJECT_A);
    at("01:00");
    await does.join();
    at("02:00");
    const made = await does.excused(ann, kept, "Ann's own.");
    assert.ok("occurrence" in made);
    assert.equal(nameOf(made.occurrence), "kept");
    const counts = ["kept", "discharged", "Ann's own."];
    assert.deepEqual([await does.read(ann), await does.read(eve), await does.read(ada)], [counts, counts, counts]);
    at("03:00");
    await does.part();
    at("04:00");
    assert.deepEqual(
      [await does.read(ann, joined), await does.read(eve)],
      [
        ["joined", "discharged", "Ann's own."],
        ["kept", OVERDUE, null],
      ],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "whoever sees only the joined vote opens nothing that was matched to the other, to themselves or anybody, by attesting the vote themselves":
    async (s) => {
      const { w, ann, bo, eve, ada, at, council, kept, joined, ...does } = await town(s, PROJECT_B, PROJECT_A);
      await does.excused(ada, kept, "Of the kept.");
      at("01:00");
      await does.join();
      at("02:00");
      const said = { testimony: { basis: "I was there.", date: "2026-03-05" } };
      const { attestations } = await wrote(w, attest, { event: kept, attestation: said }, ann);
      const attestation = attestations.find(({ by }) => "testimony" in by)?.id;
      await wrote(w, addParticipant, { event: kept, entity: council, role: "decider", attestation, vote: null }, ann);
      at("03:00");
      const nothing = ["kept", OVERDUE, null];
      assert.deepEqual([await does.read(ann), await does.read(bo)], [nothing, nothing]);
      assert.equal(await does.read(bo, joined), "occurrence_unknown");
      const counts = ["kept", "discharged", "Of the kept."];
      assert.deepEqual([await does.read(eve), await does.read(ada)], [counts, counts]);
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the record of what it came to says to each what they see, though all have one due date": async (s) => {
    const { w, ann, eve, ada, at, duty, joined, ...does } = await town(s, PROJECT_A, PROJECT_B);
    await does.excused(ada, joined, "Of the joined.");
    at("01:00");
    await does.join();
    // Two rows of one state can't be of one second, so the second waits for the next pass.
    for (const time of ["02:00", "03:00"]) {
      at(time);
      await firePass(w);
    }
    const told = async (ctx: CallContext) => {
      const asked = { obligation: duty, occurrence: null, knownOn: null, after: null, limit: 50 };
      return value(await transitionsFor(w.obligations, ctx, asked)).items.map(({ state }) => state);
    };
    assert.deepEqual([await told(ann), await told(eve), await told(ada)], [[OVERDUE], ["discharged"], ["discharged"]]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "what must be seen to be told that the duty was met names a paper of the joined vote where it was matched to that before, and none once it was matched since":
    async (s) => {
      const { w, ada, at, duty, kept, joined, papers, ...does } = await town(s, PROJECT_A, PROJECT_B);
      const on = async () => {
        const asked = { obligation: duty, occurrence: occurrenceKeyOf(duty, "event", kept), asOf: does.now() };
        const { occurrence } = value(await occurrenceAt(w.obligations, ada, asked));
        const days = { earliest: "2026-03-05", latest: "2026-03-05" };
        return standsOn(w.obligations, ada, { obligation: duty, days, occurrence }).on.filter((id) =>
          papers.includes(id),
        );
      };
      const [ofKept, ofJoined] = papers;
      await does.excused(ada, joined, "Of the joined.");
      assert.deepEqual(await on(), [ofKept]);
      at("01:00");
      await does.join();
      at("02:00");
      assert.deepEqual(await on(), [ofKept, ofJoined].sort());
      await does.excused(ada, kept, "Since.");
      at("03:00");
      assert.deepEqual(await on(), [ofKept]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "of the papers by which a match is read, the one that everybody sees is named, a vote's too that was joined before the match was made":
    async (s) => {
      const { w, ada, at, duty, kept, joined, papers, vote, now, ...does } = await town(s, PROJECT_A, PROJECT_B);
      const open = await vote(false);
      at("01:00");
      await does.join(joined, open);
      at("02:00");
      await does.excused(ada, joined, "Of the two.");
      at("03:00");
      await does.join();
      at("04:00");
      const asked = { obligation: duty, occurrence: occurrenceKeyOf(duty, "event", kept), asOf: now() };
      const { occurrence } = value(await occurrenceAt(w.obligations, ada, asked));
      assert.equal(occurrence.state, "discharged");
      const days = { earliest: "2026-03-05", latest: "2026-03-05" };
      const { on } = standsOn(w.obligations, ada, { obligation: duty, days, occurrence });
      const [ofKept, , ofOpen] = papers;
      assert.deepEqual(
        on.filter((id) => papers.includes(id)),
        [ofKept, ofOpen].sort(),
      );
    },
});

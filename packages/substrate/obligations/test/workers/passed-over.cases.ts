// That a duty's source was in force is told firmly only to whoever sees the day of what the answer passed over: another
// version of it, or something done to a part of it, that a paper of one project alone dates.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Norm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { attest, datedFactOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ObligationId, standsOn, transitionsFor } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  hiddenFact,
  inForceNorm,
  limitedSince,
  norm,
  page,
  portion,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";
const DAY = "2026-02-05";
const days = { earliest: DAY, latest: DAY };
const PART = "2" as Parameters<typeof writeRelation>[2]["to"]["path"];

/** A vote that all see, whose day a letter of project A alone tells: long after the duty's. Answers it and the letter. */
async function later(w: World) {
  const vote = await event(w, "vote", null);
  const datedFact = await hiddenFact(w, "2030-06-01");
  await wrote(w, attest, { event: vote.id, attestation: { datedFact, passage: null } });
  const letter = datedFactOf(w.time, w.ctx.ann, datedFact)?.passage.document ?? assert.fail("Ann sees the letter");
  return { vote: vote.id, letter };
}

/** A duty under a whole law that a meeting set off, once it was overdue and recorded. */
async function dutyUnder(w: World, law: Norm): Promise<ObligationId> {
  const clerk = await entity(w);
  const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
  const id = await declared(w, fields(clerk, law, { trigger, due: { basis: "window", date: null } }));
  await event(w, "meeting", DAY, [clerk]);
  at(w, NOW);
  await firePass(w);
  return id;
}

/** What each recorded change of a duty tells a call: the state, and what the source answered. */
async function told(w: World, obligation: ObligationId, ctx: CallContext) {
  const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
  return value(await transitionsFor(w.obligations, ctx, asked)).items.map(({ state, derivation }) => {
    const { sourceInForce } = derivation;
    return [state, "answer" in sourceInForce && sourceInForce.answer.answer];
  });
}

/** Asserts that the letter is among what must be seen to be told that the source was in force, and that whoever can't see it
 *  is told a doubt, by what they read and by what was recorded. */
async function onLetter(w: World, id: ObligationId, letter: string): Promise<void> {
  const asked = { obligation: id, days, occurrence: null };
  const answered = (ctx: CallContext) => {
    const { on, sourceInForce } = standsOn(w.obligations, ctx, asked);
    const answer = sourceInForce !== null && "answer" in sourceInForce && sourceInForce.answer.answer;
    return [answer, on.some((one) => one === letter)];
  };
  assert.deepEqual(answered(w.ctx.ann), ["in_force", true]);
  assert.deepEqual(answered(w.ctx.bo), ["undetermined", false]);
  assert.deepEqual(await told(w, id, w.ctx.ann), [["overdue", "in_force"]]);
  assert.deepEqual(await told(w, id, w.ctx.bo), [["overdue", "undetermined"]]);
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a source in force beside another version that a limited letter dates later is told so only to whoever sees the letter":
    async (s) => {
      const w = await world(s);
      const { vote, letter } = await later(w);
      const law = await inForceNorm(w, { citation: "P.E.B.L. § 231" });
      const end = { stated: true, date: day("2040-12-31"), cites: page(captured(w)) };
      const period = { start: { stated: true, event: vote }, end };
      await norm(w, { citation: "P.E.B.L. § 231", period });
      await onLetter(w, await dutyUnder(w, law), letter);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a source of which a part was amended on a day that a limited letter alone tells is told as in force before it only to whoever sees the letter":
    async (s) => {
      const w = await world(s);
      const { vote, letter } = await later(w);
      const law = await inForceNorm(w, { citation: "P.E.B.L. § 232" });
      await portion(w, law, "2");
      const act = await inForceNorm(w, { citation: "By-law 22" });
      const [cites] = act.held.state === "text" ? act.held.text : [];
      value(
        await writeRelation(w.laws, w.ctx.ann, {
          kind: roleKinds(w.norms).amends ?? assert.fail("the laws have the role"),
          ...{ from: { norm: act.id, path: null }, to: { norm: law.id, path: PART } },
          ...{ cites: cites ?? assert.fail("it holds text"), effective: { event: vote } },
          ...{ detail: null, reason: "As the by-law says.", proposal: null },
        }),
      );
      await onLetter(w, await dutyUnder(w, law), letter);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a later amendment of a part that gives its own day keeps nothing from whoever doesn't see it, since they read the same":
    async (s) => {
      const w = await world(s);
      const law = await inForceNorm(w, { citation: "P.E.B.L. § 233" });
      await portion(w, law, "2");
      const act = await inForceNorm(w, { citation: "By-law 23" });
      const [cites] = act.held.state === "text" ? act.held.text : [];
      assert.ok(cites);
      value(
        await writeRelation(w.laws, w.ctx.ann, {
          kind: roleKinds(w.norms).amends ?? assert.fail("the laws have the role"),
          ...{ from: { norm: act.id, path: null }, to: { norm: law.id, path: PART } },
          ...{ cites, effective: { date: "2030-06-01" }, detail: null, reason: "As the by-law says.", proposal: null },
        }),
      );
      const id = await dutyUnder(w, law);
      limitedSince(w, [cites.document]);
      for (const ctx of [w.ctx.ann, w.ctx.bo]) {
        const { on, sourceInForce } = standsOn(w.obligations, ctx, { obligation: id, days, occurrence: null });
        assert.equal(sourceInForce !== null && "answer" in sourceInForce && sourceInForce.answer.answer, "in_force");
        assert.ok(!on.some((one) => one === cites.document));
      }
    },
});

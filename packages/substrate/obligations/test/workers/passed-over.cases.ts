// That a duty's source was in force is told firmly only to whoever sees the day of what the answer passed over: another
// version of it, or something done to a part of it, that a paper of one project alone dates.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Norm, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { attest, datedFactOf, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ObligationId, occurrencesOf, standsOn, transitionsFor } from "../../contract.ts";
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
  looked,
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

/** A duty under a law that a meeting set off, due that day or on the one given, once that was over and recorded. */
async function dutyUnder(w: World, law: Norm, due: string | null = null, path: string | null = null) {
  const clerk = await entity(w);
  const over = {
    trigger: { kind: "event", eventKind: "meeting", entity: clerk },
    due: { basis: "window", date: due === null ? null : day(due) },
    source: { kind: "norm", norm: law.id, path },
  };
  const id = await declared(w, fields(clerk, law, over));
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

const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** Does something to a law, or its portion 2, by an act, as that says. */
const done = async (w: World, role: "amends" | "repeals", by: Norm, to: Norm, path: typeof PART, effective: object) =>
  value(
    await writeRelation(w.laws, w.ctx.ann, {
      kind: roleKinds(w.norms)[role] ?? assert.fail("the laws have the role"),
      ...{ from: { norm: by.id, path: null }, to: { norm: to.id, path }, cites: textOf(by) },
      ...{ effective: effective as Parameters<typeof writeRelation>[2]["effective"], detail: null },
      ...{ reason: "As the by-law says.", proposal: null },
    }),
  );

/** How the duty's one occurrence stands to a call, and what must be seen to be told so. */
async function stands(w: World, obligation: ObligationId, ctx: CallContext) {
  const ask = { obligation, asOf: NOW, from: "2026-01-01", to: "2026-12-31" };
  const [occurrence] = (await looked(w, occurrencesOf, ask, ctx)).occurrences;
  assert.ok(occurrence);
  const { on } = standsOn(w.obligations, ctx, { obligation, days, occurrence });
  const names = (id: string) => on.some((one) => one === id);
  return { state: occurrence.state, ended: occurrence.derivation.sourceEnded ?? null, names };
}

/** Asserts that the letter is among what whoever sees what it dates (`seeing`) must see to be told that the source was in
 *  force, and nobody else, and that whoever sees that and not the letter is told a doubt, by what they read and by what was
 *  recorded. */
async function onLetter(w: World, id: ObligationId, letter: string, seeing: readonly string[]): Promise<void> {
  const asked = { obligation: id, days, occurrence: null };
  const answered = (ctx: CallContext) => {
    const { on, beside, sourceInForce } = standsOn(w.obligations, ctx, asked);
    const answer = sourceInForce !== null && "answer" in sourceInForce && sourceInForce.answer.answer;
    const its = beside.filter(({ needs }) => needs.some((one) => one === letter)).map((one) => one.seeing);
    return [answer, on.some((one) => one === letter), its];
  };
  assert.deepEqual(answered(w.ctx.ann), ["in_force", false, [[...seeing].sort()]]);
  assert.deepEqual(answered(w.ctx.bo), ["undetermined", false, []]);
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
      const second = await norm(w, { citation: "P.E.B.L. § 231", period });
      await onLetter(w, await dutyUnder(w, law), letter, [second.id]);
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
      await done(w, "amends", act, law, PART, { event: vote });
      await onLetter(w, await dutyUnder(w, law), letter, [act.id, textOf(act).document]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a later amendment of a part that gives its own day keeps nothing from whoever doesn't see it, since they read the same":
    async (s) => {
      const w = await world(s);
      const start = { stated: true, date: day("2020-01-01"), cites: page(captured(w)) };
      const act = await inForceNorm(w, { citation: "By-law 23" });
      const repeal = await inForceNorm(w, { citation: "By-law 24" });
      const law = await inForceNorm(w, { citation: "P.E.B.L. § 233" });
      // Its end is told by its repeal alone, without which nobody would know that it stood till then.
      const open = await norm(w, { citation: "P.E.B.L. § 234", period: { start, end: { stated: false } } });
      await done(w, "repeals", repeal, open, null, { date: "2030-12-31" });
      const duties: ObligationId[] = [];
      for (const one of [law, open]) {
        await portion(w, one, "2");
        await done(w, "amends", act, one, PART, { date: "2030-06-01" });
        duties.push(await dutyUnder(w, one));
      }
      limitedSince(w, [textOf(act).document]);
      for (const [n, obligation] of duties.entries())
        for (const ctx of [w.ctx.ann, w.ctx.bo]) {
          const { on, sourceInForce } = standsOn(w.obligations, ctx, { obligation, days, occurrence: null });
          assert.equal(sourceInForce !== null && "answer" in sourceInForce && sourceInForce.answer.answer, "in_force");
          const named = [act, repeal].map((by) => on.some((one) => one === textOf(by).document));
          assert.deepEqual(named, [false, n === 1]);
        }
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "that a section was in force is told only to whoever sees the paper it was read in, and that what displaced it is over only to whoever sees when both that and its revision began":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Selectboard");
      const [paper, began] = [captured(w), captured(w)];
      const law = await inForceNorm(w, { citation: "P.E.B.L. § 235", held: { state: "text", text: [page(paper)] } });
      const plain = await inForceNorm(w, { citation: "P.E.B.L. § 236" });
      const stated = (date: string, document: string) => ({ stated: true, date: day(date), cites: page(document) });
      const order = await inForceNorm(w, {
        ...{ kind: "policy", citation: "Order 1", issuer: { entity: board } },
        period: { start: stated("2020-01-01", began), end: stated("2030-12-31", captured(w)) },
      });
      for (const one of [law, plain, order]) await portion(w, one, "2");
      value(
        await writeOverride(w.policies, w.ctx.ann, {
          ...{ by: { norm: order.id, path: PART as never }, target: { norm: plain.id, path: PART as never } },
          ...{
            until: { revision: true },
            cites: textOf(order),
            reason: "It displaces the section till it is revised.",
          },
        }),
      );
      await inForceNorm(w, {
        ...{ kind: "policy", citation: "Order 1 as revised", issuer: { entity: board }, supersedes: order.id },
        period: { start: stated("2025-01-01", captured(w)), end: stated("2030-12-31", captured(w)) },
      });
      const duties = [await dutyUnder(w, law, null, "2"), await dutyUnder(w, plain, null, "2")] as const;
      limitedSince(w, [paper, began]);
      for (const [obligation, letter] of [[duties[0], paper] as const, [duties[1], began] as const]) {
        const told = (ctx: CallContext) => {
          const { on, beside, sourceInForce } = standsOn(w.obligations, ctx, { obligation, days, occurrence: null });
          const answer = sourceInForce !== null && "answer" in sourceInForce && sourceInForce.answer.answer;
          return [answer, [on, ...beside.map(({ needs }) => needs)].some((ids) => ids.some((one) => one === letter))];
        };
        assert.deepEqual(
          [told(w.ctx.ann), told(w.ctx.bo)],
          [
            ["in_force", true],
            ["undetermined", false],
          ],
        );
      }
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "that a duty stands is told only to whoever sees the limited rule that took its source's place, and its last day only to whoever sees when a vote on it was taken back":
    async (s) => {
      const w = await world(s);
      const stated = (date: string) => ({ stated: true, date: day(date), cites: page(captured(w)) });
      const period = { start: stated("2020-01-01"), end: stated("2026-03-01") };
      const old = await norm(w, { kind: "policy", citation: "Policy 41", period });
      const next = await norm(
        w,
        {
          ...{ kind: "policy", citation: "Policy 41 as revised", supersedes: old.id },
          period: { start: { ...stated("2026-03-02"), cites: page(captured(w, true)) }, end: { stated: false } },
        },
        true,
      );
      const kept = await dutyUnder(w, old, "2026-04-20");
      const his = await stands(w, kept, w.ctx.bo);
      const hers = await stands(w, kept, w.ctx.ann);
      assert.deepEqual([his.state, hers.state, hers.names(next.id)], ["discharged", "overdue", true]);

      const { vote, letter } = await later(w);
      const made = await event(w, "vote", "2019-12-01");
      const basis = { enactment: { event: made.id } };
      const law = await norm(w, { citation: "P.E.B.L. § 237", basis, period });
      const attestation = { testimony: { basis: "The minutes say so.", date: null } };
      await wrote(w, relateEvents, { from: vote, to: made.id, kind: "reverses", attestation });
      const over = await dutyUnder(w, law, "2026-04-20");
      const [bos, anns] = [await stands(w, over, w.ctx.bo), await stands(w, over, w.ctx.ann)];
      assert.deepEqual([bos.ended, bos.names(letter)], [{ lastDay: "2026-03-01", exact: false }, false]);
      assert.deepEqual([anns.ended, anns.names(letter)], [{ lastDay: "2026-03-01", exact: true }, true]);
    },
});

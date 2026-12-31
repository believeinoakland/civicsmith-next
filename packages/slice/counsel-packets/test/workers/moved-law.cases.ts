// A law that a packet rests on and that was renumbered, moved to another place or ended since: the packet says that
// something moved, to whoever may see what tells of that, and to nobody else that anything is kept from them. Ann sees
// everything; Bo doesn't see what is limited to the project DUES.
import assert from "node:assert/strict";
import {
  declareNorm,
  holdPortion,
  roleKinds,
  type TemporalRole,
  withdrawFact,
  writeRelation,
} from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, holdEventFound, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { assemblePacket, type PacketShown, readPacket } from "../../contract.ts";
import { assembled, next, theory } from "./saying.ts";
import { world } from "./world.ts";

type Written = Parameters<typeof writeRelation>[2];
const UNSTATED = { stated: false };
const on = (written: string) => ({ value: written, precision: "day", zone: "America/Halifax" });

/** An ordinance whose start nothing states unless `more` does, its text in a document of its own. */
async function law(w: World, citation: string, end: object = UNSTATED, more: object = {}) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  const cites = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "ordinance", issuer: { name: "The Selectboard" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    ...{ period: { start: UNSTATED, end }, basis: null, supersedes: null, reason: "It is the law here." },
    ...{ inquiry: null, restrictedTo: null, detail: null, ...more },
  });
  return { norm: id, citation, cites };
}
type Law = Awaited<ReturnType<typeof law>>;
/** Has one law do something to another, or to a portion of it, and answers the relation's id. */
async function does(
  w: World,
  role: TemporalRole,
  by: Law,
  to: Law,
  effective: Written["effective"],
  path: string | null = null,
) {
  const relation = {
    ...{ kind: roleKinds(normsOf(w))[role], from: { norm: by.norm, path: null }, to: { norm: to.norm, path } },
    ...{ cites: by.cites, effective, detail: null, reason: "It says so.", proposal: null },
  };
  return value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Written)).id;
}
/** An event that a paper dates, which Bo may not see from `hide` on. */
async function dated(w: World, written: string) {
  const { document } = await bring(w, `It takes effect on ${written}.`);
  const passage = { document, extent: paragraph(0) };
  const { id, attestations } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [] },
    ...{ within: null, date: { passage, kind: "meeting", value: on(written), method: "read" } },
  });
  return { event: id, attestations, hide: () => limit(w, document, [DUES]) };
}
const withdrawn = (w: World, fact: string) => w.done("ann", withdrawFact, { fact, reason: "It was misread." });

/** A packet about a question, with a theory that names the law; its next version; and whether a version reads as moved,
 *  to Ann and to Bo. */
async function packetOn(w: World, { norm, citation }: Law) {
  const about = [{ question: await opened(w, `Was the lease signed under the ${citation}?`) }];
  const says = { about, theories: [theory("A writ.", { norms: [norm] })] };
  const first: PacketShown = await assembled(w, { project: TIPS, ...says });
  const read = async (who: Who, version: number) =>
    (await w.done(who, readPacket, { packet: first.packet, version })).packet.moved;
  return {
    again: () => w.done("ann", assemblePacket, next(first, says)),
    moved: async (version = 1) => [await read("ann", version), await read("bo", version)],
  };
}

export const Cases = casesObject({
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  "a packet says that something moved once a law it rests on, or a part of it, is renumbered, on its day, and no longer once that is withdrawn":
    async (state, env) => {
      const w = world(state, env);
      const [rules, code] = [await law(w, "Harbour rules"), await law(w, "Harbour code")];
      const { again, moved } = await packetOn(w, rules);
      assert.deepEqual(await moved(), [false, false]);
      const past = await does(w, "renumbers", code, rules, { date: "2026-01-05" });
      assert.deepEqual(await moved(), [true, true]);
      await again();
      assert.deepEqual(await moved(2), [false, false]);
      await withdrawn(w, past);
      assert.deepEqual(
        [await moved(), await moved(2)],
        [
          [false, false],
          [true, true],
        ],
      );
      await w.done("ann", holdPortion, { norm: rules.norm, path: "5", passage: rules.cites, requires: [] });
      await does(w, "recodifies", code, rules, { date: "2026-12-30" }, "5");
      assert.deepEqual(await moved(), [false, false]);
      w.clock.advance(10 * DAY);
      assert.deepEqual(await moved(), [true, true]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  "a move or an end that a hidden paper dates moves no packet for whoever may not see it, nor hides another from them":
    async (state, env) => {
      const w = world(state, env);
      const [rules, code] = [await law(w, "Harbour rules"), await law(w, "Harbour code")];
      const { again, moved } = await packetOn(w, rules);
      const [first, last] = [await dated(w, "2026-01-05"), await dated(w, "2026-03-01")];
      for (const { hide } of [first, last]) await hide();
      await does(w, "renumbers", code, rules, { event: first.event });
      assert.deepEqual(await moved(), [true, false]);
      // Bo reads of a move that the next version had too: the hidden repeal after it doesn't make it new to them.
      const repeal = await does(w, "repeals", code, rules, { event: last.event });
      const open = await does(w, "recodifies", code, rules, { date: "2026-02-01" });
      await again();
      assert.deepEqual(await moved(2), [false, false]);
      await withdrawn(w, repeal);
      assert.deepEqual(await moved(2), [true, false]);
      await withdrawn(w, open);
      assert.deepEqual(await moved(2), [true, true]);
    },

  // canon:m3nb22 — A count is a disclosure
  "a day that a hidden paper puts off is never told of by a packet made meanwhile, neither of a move nor of an end":
    async (state, env) => {
      const w = world(state, env);
      const { event, attestations: papers, hide } = await dated(w, "2027-06-05");
      const testimony = { basis: "I was there.", date: on("2026-06-03") };
      const { attestations } = await w.done("ann", attest, { event, attestation: { testimony } });
      const [late] = papers;
      const early = attestations.find(({ id }) => id !== late?.id);
      const govern = (one: typeof late) =>
        w.done("ann", chooseGoverning, { event, attestation: one?.id ?? "", reason: "The clerk knows." });
      await govern(late);
      await hide();

      const [rules, code] = [await law(w, "Harbour rules"), await law(w, "Harbour code")];
      await does(w, "renumbers", code, rules, { event });
      const made = [
        await packetOn(w, rules),
        await packetOn(w, await law(w, "Harbour notice", { stated: true, event })),
      ];
      for (const { moved } of made) assert.deepEqual(await moved(), [false, false]);
      await govern(early);
      for (const { moved } of made) assert.deepEqual(await moved(), [true, false]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a repeal by a vote that was taken back moves no packet for whoever may not see which vote it was, nor when the next version began":
    async (state, env) => {
      const w = world(state, env);
      const attestation = { testimony: { basis: "I was there.", date: null } };
      const enacted = ({ event }: { readonly event: string }) => ({ basis: { enactment: { event } } });
      /** A law that another repealed by a vote, which a later one took back, and a packet about it. */
      const repealed = async (name: string, day: string, later: string, hides: boolean) => {
        const [vote, reversal] = [await dated(w, day), await dated(w, later)];
        if (hides) await vote.hide();
        const rules = await law(w, name);
        await does(w, "repeals", await law(w, `${name} code`, UNSTATED, enacted(vote)), rules, { date: day });
        await w.done("ann", relateEvents, { from: reversal.event, to: vote.event, kind: "reverses", attestation });
        return { rules, reversal };
      };
      // To Bo, who sees no vote that the later one took back, the repeal stands; the packet was made knowing better.
      const { rules } = await repealed("Harbour rules", "2026-01-05", "2026-02-01", true);
      assert.deepEqual(await (await packetOn(w, rules)).moved(), [false, false]);
      // Of the next version, which the later vote enacted and by which the repeal still holds, Bo can't see the first day.
      const { rules: fees, reversal } = await repealed("Harbour fees", "2026-01-06", "2026-02-02", false);
      const began = await dated(w, "2026-02-03");
      await began.hide();
      const period = { start: { stated: true, event: began.event }, end: UNSTATED };
      await law(w, "Harbour fees anew", UNSTATED, { ...enacted(reversal), supersedes: fees.norm, period });
      assert.deepEqual(await (await packetOn(w, fees)).moved(), [false, false]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an end that was taken back by the vote for a later version moves no packet for whoever may not see the version between":
    async (state, env) => {
      const w = world(state, env);
      const [end, reversal] = [await dated(w, "2026-01-07"), await dated(w, "2026-02-04")];
      const attestation = { testimony: { basis: "I was there.", date: null } };
      await w.done("ann", relateEvents, { from: reversal.event, to: end.event, kind: "reverses", attestation });
      const policy = { kind: "policy" };
      const rules = await law(w, "Harbour policy", { stated: true, event: end.event }, policy);
      const between = { ...policy, supersedes: rules.norm, restrictedTo: [DUES] };
      const { norm: supersedes } = await law(w, "Harbour policy, second", UNSTATED, between);
      // By the last version the first is over still. Bo doesn't reach it, so to them the end may be undone.
      const period = { start: { stated: true, event: reversal.event }, end: UNSTATED };
      await law(w, "Harbour policy, third", UNSTATED, { ...policy, supersedes, period });
      assert.deepEqual(await (await packetOn(w, rules)).moved(), [false, false]);
    },
});

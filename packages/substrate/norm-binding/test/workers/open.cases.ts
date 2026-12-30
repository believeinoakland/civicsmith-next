// What the record leaves open of a law that a member recorded as in force: that a later version of it may have begun, or
// that its correction says that it had ended; of an edition whose follower was adopted at a meeting of no known day; of what
// was enacted by a vote that was taken back; and of an adoption or a line of which only the day counts for nothing.
import assert from "node:assert/strict";
import { type Norm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindingTurnsOn,
  bindsWithout,
  daysToAsk,
  recordAdoption,
  recordImposition,
  recordOutside,
} from "../../contract.ts";
import {
  attestedEvent,
  captured,
  entity,
  event,
  norm,
  on,
  page,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const reason = "It says so.";
const STANDS = ["2010-01-01", "2030-12-31"] as const;

/** A board, and what makes norms that stand over the days given. */
async function harbour(s: Parameters<typeof world>[0]) {
  const w = await world(s);
  const board = await entity(w);
  const made = async (kind: string, citation: string, [from, to]: readonly [string, string], over: object = {}) => {
    const doc = captured(w);
    const period = { start: on(from, page(doc, 0)), end: on(to, page(doc, 0)) };
    return { norm: await norm(w, { kind, citation, period, ...over }, doc), doc };
  };
  const code = async (citation: string, over: object = {}) =>
    (await made("standard", citation, STANDS, { detail: {}, ...over })).norm;
  return { w, board, made, code };
}

const told = (w: World, { id }: Norm, body: string, date: string, without: readonly string[] = []) => {
  const answer = value(
    bindsWithout(w.bindings, w.ctx.ann, { path: null, norm: id, body: body as never, date }, new Set(without)),
  );
  return answer.answer === "undetermined" ? answer.why : answer.answer;
};

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  "what a law imposes or takes in, in force by its own dates, isn't known to hold once a later version may have begun or its correction has it ended; another law's text is no sign":
    async (s) => {
      const { w, board, made, code } = await harbour(s);
      const days = { first: "2023-12-31", last: "2024-01-01" };
      const imposing = async (citation: string) => {
        const law = await made("statute", citation, STANDS);
        const its = await code(`Imposed by ${citation}`);
        const by = { norm: law.norm.id, path: null };
        await wrote(w, recordImposition, {
          takes: { whole: true },
          norm: its.id,
          body: board,
          by,
          cites: whole(law.doc),
          reason,
        });
        return { law: law.norm, its };
      };
      const answers = (its: Norm) => [days.first, days.last].map((date) => told(w, its, board, date));
      const isAsked = (its: Norm) => {
        const turns = value(bindingTurnsOn(w.bindings, w.ctx.ann, its.id, (one) => one === board, []));
        return daysToAsk({ first: "2023-06-01", last: "2024-06-01" }, turns).includes(days.last);
      };

      const followed = await imposing("Harbour Act s. 4");
      await made("statute", "Harbour Act s. 5", ["2024-01-01", "2030-12-31"]);
      assert.deepEqual(answers(followed.its), ["binds", "binds"], "another law's text");
      await made("statute", "Harbour Act s. 4", ["2024-01-01", "2030-12-31"], { supersedes: followed.law.id });
      assert.deepEqual([answers(followed.its), isAsked(followed.its)], [["binds", "in_force_undetermined"], true]);

      const wrong = await imposing("Harbour Act s. 6");
      // One that starts on the same day corrects it.
      await made("statute", "Harbour Act s. 6", ["2010-01-01", "2023-12-31"], { supersedes: wrong.law.id });
      assert.deepEqual([answers(wrong.its), isAsked(wrong.its)], [["binds", "in_force_undetermined"], true]);

      const taken = await code("MHS 7");
      const bylaw = await made("ordinance", "P.E.B.L. § 9", STANDS, { issuer: { entity: board } });
      value(
        await writeRelation(w.layers.standards, w.ctx.ann, {
          kind: roleKinds(w.norms).incorporates as never,
          ...{ from: { norm: bylaw.norm.id, path: null }, to: { norm: taken.id, path: null } },
          ...{ cites: whole(bylaw.doc), effective: null, detail: { edition: "2018" }, reason, proposal: null },
        }),
      );
      assert.deepEqual(answers(taken), ["binds", "binds"]);
      const next = { issuer: { entity: board }, supersedes: bylaw.norm.id };
      await made("ordinance", "P.E.B.L. § 9", ["2024-01-01", "2030-12-31"], next);
      assert.deepEqual(answers(taken), ["binds", "adoption_undetermined"]);
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an edition that the body's own letter says was followed by another isn't known to hold on any day once the meeting at which that one began counts for nothing":
    async (s) => {
      const { w, board, code } = await harbour(s);
      const first = await code("MHS 8");
      const second = await code("MHS 8 of 2024", { supersedes: first.id });
      const adopts = async (its: Norm, from: string) => {
        const doc = captured(w);
        const vote = await attestedEvent(w, doc, from, "vote", [board]);
        const at = { event: vote.id };
        const adopting = {
          takes: { whole: true },
          norm: its.id,
          body: board,
          act: at,
          cites: whole(doc),
          from: at,
          detail: null,
          reason,
        };
        return { vote, adoption: await wrote(w, recordAdoption, adopting) };
      };
      await adopts(first, "2020-01-01");
      const { vote, adoption } = await adopts(second, "2024-01-01");
      const [before, after] = ["2023-12-31", "2024-01-01"];
      const on = (without: readonly string[]) => [before, after].map((date) => told(w, first, board, date, without));
      assert.deepEqual(on([]), ["binds", "adoption_undetermined"]);
      assert.deepEqual(on([vote.id]), ["adoption_undetermined", "adoption_undetermined"]);
      assert.deepEqual(on([vote.id, adoption.id]), ["binds", "binds"]);
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "a policy, or a law that imposes a standard, isn't known to hold from the day on which a later vote reversed the one that enacted it; but where that vote enacted its next version, this tells":
    async (s) => {
      const { w, board, made, code } = await harbour(s);
      const days = { first: "2023-12-31", last: "2024-01-01" };
      const by = async (day: string) => ({ basis: { enactment: { event: (await event(w, day, "vote")).id } } });
      const enactedBy = ({ basis }: Awaited<ReturnType<typeof by>>) => basis.enactment.event;
      const undoes = (from: string, to: string) =>
        wrote(w, relateEvents, {
          ...{ from, to, kind: "reverses" },
          attestation: { testimony: { basis: "The minutes say so.", date: null } },
        });
      const its = { issuer: { entity: board } };
      const answers = ({ id }: Norm, without: readonly string[] = []) =>
        [days.first, days.last].map((date) => told(w, { id } as Norm, board, date, without));

      const vote = await by("2009-12-01");
      const policy = await made("policy", "HSO 4/21", STANDS, { ...its, ...vote });
      const statute = await by("2009-12-02");
      const law = await made("statute", "Harbour Act s. 4", STANDS, statute);
      const imposed = await code("MHS 9");
      const imposing = { norm: imposed.id, body: board, by: { norm: law.norm.id, path: null }, cites: whole(law.doc) };
      await wrote(w, recordImposition, { takes: { whole: true }, ...imposing, reason });
      const later = await event(w, days.last, "vote");
      for (const one of [vote, statute]) await undoes(later.id, enactedBy(one));
      for (const one of [policy.norm, imposed]) {
        assert.deepEqual(answers(one), ["binds", "in_force_undetermined"]);
        const turns = value(bindingTurnsOn(w.bindings, w.ctx.ann, one.id, (body) => body === board, []));
        const [own] = turns;
        assert.deepEqual([own?.events, own?.reversals.length], [[later.id], 1]);
        assert.ok(daysToAsk({ first: "2023-06-01", last: "2024-06-01" }, turns).includes(days.last));
        assert.deepEqual(answers(one, [own?.reversals[0]?.relation ?? ""]), ["binds", "binds"]);
      }

      const [first, second] = [await by("2009-12-03"), await by("2023-12-01")];
      const old = await made("policy", "HSO 5/21", STANDS, { ...its, ...first });
      const next = { ...its, ...second, supersedes: old.norm.id };
      const { norm: newer } = await made("policy", "HSO 5/24", ["2024-03-01", "2030-12-31"], next);
      await undoes(enactedBy(second), enactedBy(first));
      assert.deepEqual(answers(old.norm), ["binds", "binds"]);
      const [turning] = value(bindingTurnsOn(w.bindings, w.ctx.ann, old.norm.id, (body) => body === board, []));
      assert.deepEqual([turning?.events, turning?.reversals.map((one) => one.next)], [[], [newer.id]]);
      const open = "in_force_undetermined";
      assert.deepEqual(answers(old.norm, [newer.id]), [open, open], "that version counts for nothing");
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  "that a body is recorded as outside a norm doesn't free it where its adoption stands and only the event at which that starts counts for nothing":
    async (s) => {
      const { w, board, code } = await harbour(s);
      const its = await code("MHS 10");
      const doc = captured(w);
      const vote = await attestedEvent(w, doc, "2020-01-01", "vote", [board]);
      const at = { event: vote.id };
      const adopting = { norm: its.id, body: board, act: at, cites: whole(doc), from: at, detail: null, reason };
      const { id } = await wrote(w, recordAdoption, { takes: { whole: true }, ...adopting });
      const outside = { body: board, of: { norm: its.id }, cites: whole(doc), from: null, to: null, reason };
      await wrote(w, recordOutside, outside);
      const answers = [[], [vote.id], [id]].map((without) => told(w, its, board, "2024-01-01", without));
      assert.deepEqual(answers, ["binds", "date_undetermined", "benchmark"]);
    },

  // canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
  "a line that says that an office left the body at an event of which nothing that counts gives the day leaves it open whether the office was part of it, though others show it before and after":
    async (s) => {
      const { w, board, made } = await harbour(s);
      const port = await entity(w, "body", "Port office");
      const policy = await made("policy", "HSO 4/21", STANDS, { issuer: { entity: board } });
      const line = (name: string, to: object | null, shownOn: string | null) =>
        w.parts.push({
          from: port,
          line: { line: name as never, of: board, valid: { valid: { from: null, to } } as never, shownOn },
        });
      line("L1", null, "2020-01-01");
      line("L2", null, "2028-01-01");
      const at = { value: "2019-06-01", precision: "day", zone: "America/Halifax" };
      line("L3", { event: "EVT-2019-1-merger", at }, null);
      const answers = [[], ["EVT-2019-1-merger"], ["L3"]].map((without) =>
        told(w, policy.norm, port, "2024-01-01", without),
      );
      assert.deepEqual(answers, ["binds", "part_undetermined", "binds"]);
    },
});

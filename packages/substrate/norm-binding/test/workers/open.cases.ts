// What the record leaves open of a law that a member recorded as in force: that a later version of it may have begun, or
// that its correction says that it had ended; and of an edition whose follower was adopted at a meeting of no known day.
import assert from "node:assert/strict";
import { type Norm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindingTurnsOn, bindsWithout, daysToAsk, recordAdoption, recordImposition } from "../../contract.ts";
import { attestedEvent, captured, entity, norm, on, page, value, type World, whole, world, wrote } from "./support.ts";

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
      await made("statute", "Harbour Act s. 6", ["2010-01-01", "2023-12-31"], {
        ...{ supersedes: wrong.law.id, corrects: true },
      });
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
});

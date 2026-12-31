// The adoptions that a norm made, whatever they adopt, and which norm's day a paper gives: what whoever leaves a norm out has
// to leave out with it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { adoptionsBy, mayEndBy, recordAdoption, withdrawBinding } from "../../contract.ts";
import { attestedEvent, captured, entity, norm, on, PROJECT_A, page, whole, world, wrote } from "./support.ts";

const reason = "It says so.";

export const Cases = casesObject({
  // canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the standing adoptions that a norm made are told by that norm, whatever each adopts, and to nobody who may not see one":
    async (s) => {
      const w = await world(s);
      const body = await entity(w);
      const edition = (citation: string) => norm(w, { kind: "standard", citation, detail: {} });
      const [first, second] = [await edition("MHS 1:2018"), await edition("MHS 1:2021")];
      /** A policy of the body, with its paper, and what it adopts by that. */
      const policy = async (citation: string, over: object = {}) => {
        const letter = captured(w);
        const made = await norm(w, { kind: "policy", citation, issuer: { entity: body }, ...over }, letter);
        return { id: made.id, adopts: (its: string) => adopts(its, null, { norm: made.id }, letter) };
      };
      const adopts = async (its: string, by: string | null, act: object, letter: string) =>
        wrote(w, recordAdoption, {
          ...{ takes: { whole: true }, norm: its, body: by, act, cites: whole(letter) },
          ...{ from: { date: "2020-01-01" }, detail: null, reason },
        });
      const [resolution, kept] = [
        await policy("Resolution 7"),
        await policy("Resolution 8", { restrictedTo: [PROJECT_A] }),
      ];
      const [one, two] = [await resolution.adopts(first.id), await resolution.adopts(second.id)];
      const taken = await resolution.adopts(second.id);
      await wrote(w, withdrawBinding, { fact: taken.id, reason });
      const minutes = captured(w);
      const vote = await attestedEvent(w, minutes, "2020-01-01", "vote", [body]);
      await adopts(first.id, body, { event: vote.id }, minutes);
      const hidden = await kept.adopts(first.id);

      const { ann, bo } = w.ctx;
      assert.deepEqual(adoptionsBy(w.bindings, ann, [resolution.id]), [one.id, two.id]);
      assert.deepEqual(adoptionsBy(w.bindings, ann, [resolution.id, kept.id]), [one.id, two.id, hidden.id]);
      assert.deepEqual(adoptionsBy(w.bindings, bo, [kept.id]), []);
      assert.deepEqual([adoptionsBy(w.bindings, ann, [first.id]), adoptionsBy(w.bindings, ann, [])], [[], []]);
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  "a paper that only gives a day is told with each norm whose day that is, and one that a norm stands by is of none":
    async (s) => {
      const w = await world(s);
      const calendar = captured(w);
      const made = async (from: string, to: string) =>
        norm(w, {
          ...{ kind: "policy", citation: "HSO 6/21" },
          period: { start: on(from, page(calendar, 0)), end: on(to, page(calendar, 0)) },
        });
      const [older, newer] = [await made("2019-01-01", "2020-12-31"), await made("2021-01-01", "2024-12-31")];
      const text = newer.held.state === "text" ? newer.held.text[0]?.document : undefined;
      const all = new Map(mayEndBy(w.bindings, w.ctx.ann, [older.id]).map((one) => [String(one.id), one.of]));
      // Of the one asked about its end alone is among these, and of the other version both its days.
      assert.deepEqual(new Set(all.get(calendar)), new Set([older.id, newer.id]));
      assert.deepEqual(all.get(newer.id), []);
      assert.ok(
        text !== undefined && all.get(text) === undefined,
        "the paper of its text stands behind the norm itself",
      );
    },
});

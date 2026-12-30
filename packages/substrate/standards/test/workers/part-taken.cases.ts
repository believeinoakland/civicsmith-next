// How much of a standard a law takes in, as a member records it: that the part named binds and no other, and that nothing is
// read as the whole that doesn't say so; and that an adoption with local amendments leaves open which clauses hold.
import assert from "node:assert/strict";
import type { PortionPath } from "@civicsmith/found-passages";
import type { EntityId } from "@civicsmith/substrate-entities";
import { binds, recordAdoption } from "@civicsmith/substrate-norm-binding";
import { holdPortion, type Norm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { editionAt, incorporate } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  norm,
  on,
  page,
  portion,
  refusedWith,
  standard,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const DATE = "2025-01-01";
const told = (w: World, { id }: Norm, body: EntityId, paths: readonly (string | null)[]) =>
  paths.map((path) => {
    const read = value(binds(w.bindings, w.ctx.ann, { norm: id, path: path as PortionPath | null, body, date: DATE }));
    return read.answer === "undetermined" ? read.why : read.answer;
  });

/** A board, a law of its own that is in force, and a maker of standards in force that hold chapter 3. */
async function harbour(s: Parameters<typeof world>[0]) {
  const w = await world(s);
  const board = await entity(w);
  const stands = (doc: string) => ({ start: on("2010-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) });
  const lawDoc = captured(w);
  const law = await norm(w, { issuer: { entity: board }, period: stands(lawDoc) }, lawDoc);
  const code = async (designation: string) => {
    const doc = captured(w);
    const its = await standard(w, { designation }, { citation: designation, period: stands(doc) }, doc);
    await portion(w, its, "3");
    return its;
  };
  const taking = (its: Norm, takes: unknown) => ({
    ...{ law: { norm: law.id, path: null }, standard: its.id, edition: "2020", cites: whole(lawDoc), takes },
    reason: "Section 3 adopts the code by reference.",
  });
  return { w, board, law, lawDoc, code, taking };
}

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:7b2ck1 — Incorporation, of a standard
  "a law that takes in one chapter of a standard makes that chapter bind and no other, and where it isn't told how much, none is known to":
    async (s) => {
      const { w, board, code, taking } = await harbour(s);
      const [all, some, untold] = [await code("MHS 1"), await code("MHS 2"), await code("MHS 3")];
      const whole = await wrote(w, incorporate, taking(all, { whole: true }));
      const part = await wrote(w, incorporate, taking(some, { whole: false, path: "3" }));
      const open = await wrote(w, incorporate, taking(untold, { whole: false, path: null }));
      assert.deepEqual(
        [whole, part, open].map(({ to, detail }) => [to.path, detail]),
        [
          [null, { edition: "2020", whole: true }],
          ["3", { edition: "2020", whole: false }],
          [null, { edition: "2020", whole: false }],
        ],
      );
      const [BINDS, NOTHING, OPEN] = ["binds", "not_recorded", "portion_undetermined"];
      const asked = ["3", "3(a)", "5", null];
      assert.deepEqual(told(w, all, board, asked), [BINDS, BINDS, BINDS, BINDS]);
      assert.deepEqual(told(w, some, board, asked), [BINDS, BINDS, NOTHING, OPEN]);
      assert.deepEqual(told(w, untold, board, asked), [OPEN, OPEN, OPEN, OPEN]);
    },

  "an incorporation that doesn't say how much is taken in, or names a part that the standard doesn't hold, is refused":
    async (s) => {
      const { w, code, taking } = await harbour(s);
      const its = await code("MHS 1");
      refusedWith(await act(w, incorporate, taking(its, undefined)), "arguments_malformed");
      refusedWith(await act(w, incorporate, taking(its, { whole: false })), "arguments_malformed");
      refusedWith(await act(w, incorporate, taking(its, { whole: false, path: "4" })), "portion_unknown");
    },

  // canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
  "an edition adopted with local amendments is in force, and of no clause can it be told that it binds as it stands":
    async (s) => {
      const { w, board, law, lawDoc, code } = await harbour(s);
      await wrote(w, holdPortion, { norm: law.id, path: "§ 3(b)", passage: page(lawDoc, 0), requires: [] });
      const adopted = async (its: Norm, localAmendments: readonly string[]) =>
        wrote(w, recordAdoption, {
          ...{ norm: its.id, body: null, act: { norm: law.id }, cites: whole(lawDoc), from: { date: "2021-07-01" } },
          detail: { edition: "2020", localAmendments: [...localAmendments], mode: "by_reference" },
          ...{ takes: { whole: true }, reason: "The board adopted the code by ordinance." },
        });
      const [plain, amended] = [await code("MHS 1"), await code("MHS 2")];
      await adopted(plain, []);
      await adopted(amended, ["§ 3(b)"]);
      assert.deepEqual(told(w, plain, board, ["3", null]), ["binds", "binds"]);
      assert.deepEqual(told(w, amended, board, ["3", null]), ["portion_undetermined", "portion_undetermined"]);
      const read = value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 2", body: board, date: DATE }));
      assert.equal(read.answer, "edition");
    },
});

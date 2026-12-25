// The passages a layer's detail names: held to the caller's sight and to the norm's restriction when a declaration or
// a force is written, and withheld from every read whose caller may not see them; and what a norm's and a force's
// validator are shown of a norm held cited and of the provision.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptNormsProposal,
  declareNorm,
  holdPortion,
  normOf,
  normsIn,
  normsOfKinds,
  proposeToNorms,
  readNorm,
  recordAdoption,
  recordForce,
  roleKinds,
  versionsOf,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  entity,
  norm,
  PROJECT_A,
  page,
  refusedWith,
  released,
  requestId,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A force's arguments on the provision at `1`, citing the passage given, with the detail given. */
const forceArgs = (id: string, cites: unknown, detail: unknown) => ({
  norm: id,
  path: "1",
  force: "discretionary",
  cites,
  detail,
  reason: "The order leaves it to the harbour master.",
});

/** A team-wide policy Ann declares on a fresh document, with a portion at `1` over its whole text. */
async function policy(w: World) {
  const doc = captured(w);
  const n = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
  await wrote(w, holdPortion, { norm: n.id, path: "1", passage: whole(doc), requires: [] });
  return { n, doc };
}

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a proposed norm or force taken up with a detail naming an unseen or a hidden project's passage is refused": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const why = "The minutes cite it.";
    const taken = (proposal: string, detail: unknown, ctx = w.ctx.ann) =>
      act(
        w,
        acceptNormsProposal,
        {
          proposal,
          taken: { uptake: "as_proposed" },
          declaration: { detail },
          reason: "We hold them to it.",
        },
        ctx,
      );
    const adopted = value(
      await act(
        w,
        proposeToNorms,
        {
          request: requestId(1),
          proposal: {
            norm: {
              citation: "HSO 4/21",
              kind: "policy",
              issuer: { name: "Harbour Master" },
              text: [whole(doc)],
              why,
              project: null,
            },
          },
        },
        w.ctx.assistant,
      ),
    ).proposal;
    refusedWith(await taken(adopted, { lone: whole(hidden) }, w.ctx.bo), "passage_unknown");
    refusedWith(await taken(adopted, { lone: whole(hidden) }), "restriction_refused");
    const { n, doc: text } = await policy(w);
    const forced = value(
      await act(
        w,
        proposeToNorms,
        {
          request: requestId(2),
          proposal: { force: { norm: n.id, path: "1", force: "discretionary", cites: whole(text), why } },
        },
        w.ctx.assistant,
      ),
    ).proposal;
    refusedWith(await taken(forced, { list: [whole(hidden)] }, w.ctx.bo), "passage_unknown");
    refusedWith(await taken(forced, { list: [whole(hidden)] }), "restriction_refused");
    value(await taken(forced, { list: [whole(text)] }));
    assert.deepEqual(value(await act(w, readNorm, { norm: n.id })).forces[0]?.detail, { list: [whole(text)] });
  },

  "an adoption's validator is shown the adopted norm's detail as the caller may read it": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const doc = captured(w);
    const n = await released(w, whole(doc), { detail: { lone: whole(hidden), words: "kept" } });
    const board = await entity(w);
    const actDoc = captured(w);
    const resolution = await norm(w, { issuer: { entity: board }, citation: "Res. 7" }, actDoc);
    const adoption = (ctx = w.ctx.bo) =>
      wrote(
        w,
        recordAdoption,
        {
          norm: n.id,
          body: null,
          act: { norm: resolution.id },
          cites: whole(actDoc),
          from: { date: "2025-01-01" },
          detail: { echo: true },
          reason: "The board adopted it by resolution.",
        },
        ctx,
      );
    assert.deepEqual((await adoption()).detail, { adopted: { lone: null, words: "kept" } });
    assert.deepEqual((await adoption(w.ctx.ann)).detail, { adopted: { lone: whole(hidden), words: "kept" } });
  },
});

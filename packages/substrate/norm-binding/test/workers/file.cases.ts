// The norm bundle's own file, `norm.json`, read through the record: given only to a call that sees every passage, event,
// norm and inquiry it names, that may read the norm's text, and that sees the proposal it came from.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible, readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptNormsProposal, declareNorm, type Norm, proposeToNorms, readNorm } from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  hiddenEvent,
  inquiry,
  norm,
  on,
  PROJECT_A,
  refusedWith,
  released,
  requestId,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const file = (w: World, n: Norm, who: "ann" | "bo" | "ada" | "assistant") =>
  readFile(w.intake.hold, w.ctx[who], n.id as Id<string>, "norm.json");

/** Ann is given the file, and Bo, who sees the norm, is not. */
function fromBo(w: World, n: Norm, why: string): void {
  assert.equal(JSON.parse(value(file(w, n, "ann")).text).citation, n.citation, why);
  assert.equal(heldAndVisible(w.intake.hold, w.ctx.bo, n.id as Id<string>).ok, true, why);
  refusedWith(file(w, n, "bo"), "file_withheld", why);
}

export const Cases = casesObject({
  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  "a norm adopted from a proposal made for a project out of sight is withheld": async (s) => {
    const w = await world(s);
    const proposal = {
      norm: {
        citation: "P.E.B.L. § 12",
        kind: "ordinance",
        issuer: { name: "Port Ellery Selectboard" },
        text: [whole(captured(w))],
        why: "The minutes cite it.",
        project: PROJECT_A,
      },
    };
    const held = value(await act(w, proposeToNorms, { request: requestId(1), proposal }));
    const { made } = await wrote(w, acceptNormsProposal, {
      proposal: held.proposal,
      taken: { uptake: "as_proposed" },
      declaration: null,
      reason: "We hold them to it.",
    });
    fromBo(w, value(await act(w, readNorm, { norm: made })).norm, "the proposal it came from");
  },
});

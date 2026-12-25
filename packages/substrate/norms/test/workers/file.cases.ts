// The norm bundle's own file, `norm.json`, read through the record: given only to a call that sees every passage, event,
// norm and inquiry it names, and that may read the norm's text.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible, readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareNorm, type Norm } from "../../contract.ts";
import {
  captured,
  declaration,
  hiddenEvent,
  inquiry,
  norm,
  on,
  PROJECT_A,
  refusedWith,
  released,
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
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a norm resting on what every member sees is given, and one naming a passage out of sight is withheld": async (s) => {
    const w = await world(s);
    const open = await norm(w, { period: { start: on("2026-01-01", whole(captured(w))), end: UNSTATED } });
    for (const who of ["ann", "bo", "assistant"] as const) assert.ok(value(file(w, open, who)), who);
    const hidden = whole(captured(w, { restrictedTo: [PROJECT_A] }));
    const shown = whole(captured(w));
    const copy = { declared: "official", saysOfItself: [], currentThrough: null };
    const search = { places: ["the clerk's shelf", hidden], request: null, answer: null };
    for (const [why, text, over] of [
      ["its text", hidden, {}],
      ["the passage citing it", [], { held: { state: "cited", citedBy: hidden } }],
      ["a place searched", [], { held: { state: "not_found", search } }],
      ["what its copy says", shown, { copy: { ...copy, saysOfItself: [hidden] } }],
      ["its copy's date", shown, { copy: { ...copy, currentThrough: { date: "2026-01-01", cites: hidden } } }],
      ["its start", shown, { period: { start: on("2026-01-01", hidden), end: UNSTATED } }],
      ["its basis", shown, { basis: { captures: [shown, hidden] } }],
    ] as const) {
      fromBo(w, await released(w, text, over), why);
    }
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
  "a norm naming an event, an inquiry or a norm out of sight is withheld": async (s) => {
    const w = await world(s);
    const event = (await hiddenEvent(w)).id;
    fromBo(w, await norm(w, { period: { start: { stated: true, event }, end: UNSTATED } }), "its start's event");
    fromBo(w, await norm(w, { basis: { enactment: { event } } }), "its enactment");
    fromBo(w, await norm(w, { inquiry: inquiry(w) }), "the inquiry it was declared from");
    const policy = { kind: "policy", citation: "HSO 4/21" };
    const older = await wrote(
      w,
      declareNorm,
      declaration(whole(captured(w)), { ...policy, restrictedTo: [PROJECT_A] }),
    );
    fromBo(w, await norm(w, { ...policy, supersedes: older.id }), "the norm it supersedes");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a text kept inside the team is withheld from a caller that is not a member": async (s) => {
    const w = await world(s);
    const kept = await norm(w, { kind: "standard", citation: "NFPA 1 (2021)", detail: { access: "reading_room" } });
    assert.ok(value(file(w, kept, "bo")));
    refusedWith(file(w, kept, "assistant"), "file_withheld");
  },
});

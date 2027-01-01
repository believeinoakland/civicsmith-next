// A contradiction held irreconcilable, one side of which is a photo, that has no words: the case says why it gives none,
// and marks that it does.
import assert from "node:assert/strict";
import { concludeCandidate, takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { markPhoto } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted } from "@civicsmith/world/slice-inquiry";
import { composed, drafted, finding, PIXEL, wants } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  "a side that has no words is marked as one of which the case gives none, and the other isn't": async (state, env) => {
    const w = world(state, env);
    const { document: photo } = await bring(w, PIXEL, { name: "sign.png" });
    const { document: minutes } = await capture(w, "https://port.example.gov/minutes", "It was put to a vote.");
    const shows = await finding(w, [photo]);
    const denies = await finding(w, [{ document: minutes, place: paragraph(0) }], {}, "It was put to a vote");
    const draft = await drafted(w, [shows, denies], [minutes]);
    await w.done("ann", markPhoto, { document: photo, areas: [], lists: false, publicAt: null });
    await w.pass(SECOND);
    const claim = { claim: { question: denies, version: "first" } };
    const candidate = await conflict(w, { passage: await passage(w, photo) } as never, claim as never);
    const took = { candidate, around: "b", words: "Was it put to a vote?", drafted: null, project: null } as const;
    const { question } = await w.done("ann", takeUpCandidate, { ...took, about: [], acknowledged: [], limited: false });
    await accepted(w, question, "Both are well supported.");
    const { seen } = await w.done("ann", readQuestion, { question });
    await w.done("ann", concludeCandidate, {
      ...{ question, seen, version: "first", falsifier: { none: true }, drafted: null },
      ...{ againstOffice: { against: false }, turnedOut: { kind: "irreconcilable" } },
    } as never);
    await w.settle();
    await w.pass(SECOND);

    const made = await composed(w, draft);
    const stated = made.evidence.facts.contradictions ?? assert.fail(wants(made).join(", "));
    const sides = stated.flatMap((one) => [...one.sides]);
    const given = sides.flatMap((side) =>
      "says" in side ? [[side.says === "It was put to a vote", side.noWords]] : [],
    );
    assert.ok(given.length >= 2);
    assert.deepEqual(new Set(given.map((one) => JSON.stringify(one))), new Set(["[false,true]", "[true,null]"]));
  },
});

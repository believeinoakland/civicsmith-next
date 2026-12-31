// The place that a leg of a suggested account rests on: kept as it was read, under none of the words it was sent with.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { openSuggestedVersions, suggestVersion, type VersionProposal } from "../../contract.ts";
import { TABLES } from "../../src/tables.ts";
import { asked, paragraph, proposed } from "./support.ts";
import { world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "an account that an AI suggests names each place by the place's own form, and never by words that were sent": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const place = { kind: "doc-para", ref: WORDS, para: 1 };
    const legs: VersionProposal["legs"] = [
      { rests: { document, place }, role: "supports", note: "It says so.", limited: false },
    ];
    await w.done("ai", suggestVersion, proposed(question, legs));
    const [open] = await w.done("bo", openSuggestedVersions, { question, request: null, after: null, limit: 10 });
    assert.deepEqual(open?.proposal.legs[0]?.rests, { document, place: paragraph(1) });
    assert.equal(JSON.stringify(TABLES.map(w.rows)).includes(WORDS), false);
  },
});

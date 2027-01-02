// The day that each of many documents states of itself, by its kind's reader, with nobody having cited any of them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { datedFactsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contentOf, daysFound } from "../../contract.ts";
import { readingOf } from "./pieces.ts";
import { TIPS, type World, world } from "./world.ts";

const agenda = (day: string, file: string) =>
  ["CITY COUNCIL", "Meeting Agenda", day, "Subject: Street paving", "Recommendation: Receive", file].join("\n");
const MINUTES = [
  "CITY COUNCIL",
  "Meeting Minutes",
  "Tuesday, March 10, 2026",
  "The City Council convened at 1:30 PM.",
  "A motion was made by Jane Doe, seconded by Ann Lee, that this matter be Adopted. The motion carried.",
  "The meeting adjourned at 3:30 PM.",
].join("\n");
const REPORT = [
  "AGENDA REPORT",
  "TO: City Administrator",
  "FROM: Jane Doe",
  "SUBJECT: Paving contract",
  "DATE: January 6, 2026",
  "City Administrator Approval",
  "Date: Jan 6, 2026",
  "RECOMMENDATION",
  "Staff Recommends That The City Council Adopt A Resolution Awarding.",
  "BACKGROUND",
  "The street is old.",
  "FISCAL IMPACT",
  "None.",
].join("\n");
const POLICY = [
  "DEPARTMENTAL GENERAL ORDER",
  "K-03: USE OF FORCE",
  "Effective Date: January 5, 2025",
  "I. POLICY",
  "Members shall use the least force.",
].join("\n");
const MARCH = { kind: "meeting", day: "2026-03-03" };

async function read(w: World, words: string, limitedTo: readonly Id<string>[] | null = null, hides?: number) {
  const document = await w.bring(words, { limitedTo });
  const units = readingOf("text", words.split("\n")).piece.units.map((unit, n) => ({ ...unit, hidden: n === hides }));
  await w.read(document, "text", words, { units });
  return document;
}
const dateRead = async (w: World, document: Id<string>) =>
  (await w.done("ann", contentOf, { document, after: null, limit: 9 })).facts.date;

export const Cases = casesObject({
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  "the day of a meeting's papers and of a report is told with nobody having cited them, and none is drawn": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const documents: Id<string>[] = [];
    for (const words of [
      agenda("Tuesday, March 3, 2026", "25-0457"),
      MINUTES,
      REPORT,
      POLICY,
      "Tuesday, March 3, 2026",
    ])
      documents.push(await read(w, words));
    const [policy] = documents.slice(3);
    assert.equal((await w.done("ann", contentOf, { document: policy ?? "", after: null, limit: 9 })).type, "policy");
    assert.deepEqual(daysFound(w.interpreting, await w.as("ann"), documents), [
      MARCH,
      { kind: "meeting", day: "2026-03-10" },
      { kind: "issued", day: "2026-01-06" },
      null,
      null,
    ]);
    for (const document of documents) assert.deepEqual(await w.done("ann", datedFactsFor, { document }), []);
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a day that the text doesn't give, or gives only where the file hides it, isn't told": async (state, env) => {
    const w = await world(state, env, { text: true });
    const none = await read(w, agenda("Friday, February 31, 2051", "25-0457"));
    const hidden = await read(w, agenda("Tuesday, March 3, 2026", "25-0458"), null, 2);
    assert.deepEqual([await dateRead(w, none), await dateRead(w, hidden)], ["2051-03-03", "2026-03-03"]);
    assert.deepEqual(daysFound(w.interpreting, await w.as("ann"), [none, hidden]), [null, null]);
  },
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "nor is one of a document that isn't read, that the call may not see, or whose text is kept from it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const waiting = await w.bring("a paper");
    const limited = await read(w, agenda("Tuesday, March 3, 2026", "25-0457"), [TIPS]);
    const kept = await read(w, agenda("Tuesday, March 3, 2026", "25-0458"));
    w.keptIn.set(kept, () => true);
    const asked = [waiting, limited, kept];
    assert.deepEqual(daysFound(w.interpreting, await w.as("bo"), asked), [null, MARCH, MARCH]);
    assert.deepEqual(daysFound(w.interpreting, await w.as("cy"), asked), [null, null, MARCH]);
    assert.deepEqual(daysFound(w.interpreting, await w.as("assistant"), asked), [null, MARCH, null]);
    const many = Array<Id<string>>(201).fill(kept);
    assert.throws(() => daysFound(w.interpreting, w.whole, many), TypeError);
  },
});

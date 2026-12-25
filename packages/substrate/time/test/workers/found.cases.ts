// What a member finds in a document themselves: a date drawn only because they ask, an event held from the passage that
// states it with the date the same document gives, and the letter a later reading gives a date first held with none.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  datedFactsFor,
  type Event,
  holdEvent,
  holdEventFound,
  markDatedFactsStale,
  proposeToTime,
  readEvent,
  recordDatedFacts,
} from "../../contract.ts";
import { act, datedFact, document, finding, onPage, refusedWith, value, type World, world, wrote } from "./support.ts";

const UNDETERMINED = { scale: "capture", letter: null };

/** The date of a meeting as a member reads it on the first page. */
const asRead = (doc: string, value: unknown = "2026-12-01") => ({
  passage: onPage(doc, 1),
  kind: "meeting",
  value,
  method: "I read it.",
});

const found = (doc: string, date: unknown, extra: Record<string, unknown> = {}) => ({
  kind: "vote",
  status: "scheduled",
  passage: onPage(doc, 2),
  date,
  directness: "reported",
  where: null,
  concerns: [],
  within: null,
  ...extra,
});

const factsOf = async (w: World, doc: string, ctx = w.ctx.ann) =>
  value(await act(w, datedFactsFor, { document: doc }, ctx));

export const Cases = casesObject({
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  "a date a member only asks for is held for them, and nobody else is told that they asked": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const held = await wrote(w, askForDate, asRead(doc));
    assert.deepEqual([held.grade, held.method, held.drawnFor], [UNDETERMINED, "I read it.", [{ member: "ann" }]]);
    assert.deepEqual(await factsOf(w, doc, w.ctx.bo), [{ ...held, drawnFor: [] }]);
    const bos = await wrote(w, askForDate, asRead(doc), w.ctx.bo);
    assert.deepEqual([bos.id, bos.drawnFor], [held.id, [{ member: "bo" }]]);
    assert.deepEqual(await factsOf(w, doc), [held], "held once");
    await wrote(w, markDatedFactsStale, { document: doc, facts: [held.id] });
    assert.ok((await wrote(w, askForDate, asRead(doc))).stale !== undefined, "asking is no new reading");
  },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
  "asking for a date refuses a member's absence, an unseen document, a date not real and a letter": async (s) => {
    const w = await world(s);
    const doc = document(w);
    refusedWith(await act(w, askForDate, asRead(doc), w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, askForDate, asRead(document(w, true)), w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, askForDate, asRead(doc, "2026-02-31")), "date_malformed");
    refusedWith(await act(w, askForDate, { ...asRead(doc), kind: "gathering" }), "arguments_malformed");
    refusedWith(await act(w, askForDate, { ...asRead(doc), passage: null }), "arguments_malformed");
    refusedWith(await act(w, askForDate, { ...asRead(doc), grade: "A" }), "arguments_malformed");
    assert.deepEqual(await factsOf(w, doc), []);
  },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  "a date and an event are found, drawn, proposed and attested only in a captured document, never in a finding or an event":
    async (s) => {
      const w = await world(s);
      const cited = finding(w, [document(w)]);
      const doc = document(w);
      const event = await wrote(w, holdEventFound, found(doc, asRead(doc)));
      const [date] = await factsOf(w, doc);
      assert.ok(date !== undefined);
      const drawn = { document: cited, requestedBy: finding(w, [cited]), facts: [{ ...asRead(cited), grade: null }] };
      refusedWith(await act(w, recordDatedFacts, drawn), "passage_unknown");
      for (const id of [cited, event.id]) {
        const attestation = { datedFact: date.id, passage: onPage(id, 1) };
        refusedWith(await act(w, attest, { event: event.id, attestation }), "passage_unknown");
        const { method: _, ...proposed } = asRead(id);
        refusedWith(await act(w, askForDate, asRead(id)), "passage_unknown");
        refusedWith(await act(w, holdEventFound, found(id, asRead(id))), "passage_unknown");
        const proposal = { request: null, proposal: { datedFact: proposed } };
        refusedWith(await act(w, proposeToTime, proposal, w.ctx.assistant), "passage_unknown");
      }
    },

  // canon:ez06sk — Dated fact
  "a date of undetermined grade takes the first letter a reading gives, with how it was read, as does what rests on it":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const asked = await wrote(w, askForDate, asRead(doc));
      const attestation = { datedFact: asked.id, passage: null };
      const happening = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const event = await wrote(w, holdEvent, { ...happening, attestation });
      const request = finding(w, [doc]);
      const read = async (grade: string | null, method: string) => {
        const facts = [{ ...asRead(doc), method, grade }];
        const [fact] = await wrote(w, recordDatedFacts, { document: doc, requestedBy: request, facts });
        const [attested] = value(await act(w, readEvent, { event: event.id })).attestations;
        assert.deepEqual(await factsOf(w, doc), [fact]);
        return [fact?.grade.letter, fact?.method, attested?.grade.letter];
      };
      assert.deepEqual(await read(null, "a poor scan"), [null, "I read it.", null]);
      assert.deepEqual(await read("B", "read by the text layer"), ["B", "read by the text layer", "B"]);
      assert.deepEqual(await read("A", "read again"), ["B", "read by the text layer", "B"], "a letter held stands");
      const later = await wrote(w, holdEvent, { ...happening, attestation });
      assert.equal(later.attestations[0]?.grade.letter, "B");
    },

  // canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
  // canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  "an event found in a document is held with the date read there or one held of it, which is drawn for the event":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const shown = ({ status, when, attestations }: Event) => [
        status,
        when?.value,
        attestations.map(({ by, directness, grade }) => [by, directness, grade.letter]),
      ];
      const first = await wrote(w, holdEventFound, found(doc, asRead(doc)));
      const [date] = await factsOf(w, doc);
      assert.ok(date !== undefined);
      assert.deepEqual([date.grade, date.drawnFor], [UNDETERMINED, [{ asked: first.id }]]);
      const cited = { datedFact: date.id, passage: onPage(doc, 2) };
      assert.deepEqual(shown(first), ["scheduled", "2026-12-01", [[cited, "reported", null]]]);

      const held = await datedFact(w, doc, "2026-12-08");
      await wrote(w, markDatedFactsStale, { document: doc, facts: [held.id] });
      const there = { passage: onPage(doc, 1), directness: "direct" };
      const second = await wrote(w, holdEventFound, found(doc, held.id, there));
      const own = { datedFact: held.id, passage: null };
      assert.deepEqual(shown(second), ["scheduled", "2026-12-08", [[own, "direct", "B"]]], "the date's own passage");
      const facts = await factsOf(w, doc);
      assert.deepEqual(facts[1]?.drawnFor, [...held.drawnFor, { asked: second.id }]);
      assert.ok(facts[1]?.stale !== undefined, "only a reading takes the mark away");
    },

  // canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
  "holding an event found refuses a date of another document and what holding one refuses, and then draws no date":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [document(w), document(w)];
      const hidden = document(w, true);
      const secret = await datedFact(w, hidden, "2026-12-01");
      const refuses = async (args: unknown, code: string, ctx = w.ctx.ann) =>
        refusedWith(await act(w, holdEventFound, args, ctx), code);
      await refuses(found(doc, asRead(doc)), "not_a_member", w.ctx.sessionless);
      await refuses(found(doc, asRead(doc), { kind: "gathering" }), "vocabulary_unknown");
      await refuses(found(doc, asRead(doc), { directness: "hearsay" }), "arguments_malformed");
      await refuses(found(doc, null), "arguments_malformed");
      await refuses(found(doc, asRead(other)), "arguments_malformed");
      await refuses(found(doc, secret.id), "arguments_malformed");
      await refuses(found(doc, secret.id), "passage_unknown", w.ctx.bo);
      await refuses(found(doc, asRead(hidden)), "passage_unknown", w.ctx.bo);
      await refuses(found(hidden, secret.id), "passage_unknown", w.ctx.bo);
      await refuses(found(doc, "f0"), "part_unknown");
      await refuses(found(doc, asRead(doc, "2026-02-31")), "date_malformed");
      await refuses(found(doc, asRead(doc), { concerns: ["ENT-2026-9999"] }), "entity_unknown");
      await refuses(found(doc, asRead(doc), { within: "EVT-2026-zzzzzzzzzzzzzzzz" }), "event_unknown");
      assert.deepEqual(await factsOf(w, doc), []);
    },
});

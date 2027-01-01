// Who a source is said to be, where two people have one name; a reader of that who is no active member; and the day of an
// agreement that is in doubt.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen, Found } from "@civicsmith/ui-apart";
import type { Reading } from "@civicsmith/ui-shell";
import { source } from "../src/source.ts";
import { instantOf } from "../src/when.ts";
import { AT, drawn, page, yes } from "./drawing.ts";

const REGISTERED = "2026-12-30T10:00:00.000Z" as Entity["registered"];
const FENN = "ENT-2026-0001" as Entity["id"];
const OTHER = "ENT-2026-0002" as Entity["id"];
const UNREAD: Reading<never> = { is: "unreached" };
const person = (id: Entity["id"]): Entity => ({
  ...{ id, kind: "person", label: "Tobias Fenn", aliases: [], identifiers: [], registered: REGISTERED, removed: [] },
});
const SOURCE = {
  ...{ source: "SRC-1", pseudonym: null, pseudonymConsented: [], known: null, withdrawalWaiting: false, history: [] },
};
const at = (readings: Readonly<Record<string, Reading<never>>>, memory: object = {}) => {
  const { keys, text } = drawn(source, { subject: "SRC-1", memory, readings: { source: yes(SOURCE), ...readings } });
  return { text, count: (key: string): number => keys.filter((one) => one === key).length };
};
const ADDED = "screen.subject.added-on";

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
test("the person a source is said to be is told from another of the name, before it is said and after", () => {
  const found: Found = { items: [person(FENN), person(OTHER)], next: null, who: { [FENN]: UNREAD, [OTHER]: UNREAD } };
  assert.equal(at({ people: yes(found) }, { sought: "fenn" }).count(ADDED), 2);
  assert.deepEqual(
    [null, ""].map((sought) => at({}, { sought }).count("screen.find.look-words-needed")),
    [0, 1],
  );

  const link = { link: "PRK-1", sight: ["ana", "bne"], cannotRead: ["bne"], by: "bo", at: AT, reads: [] };
  const who = { source: "SRC-1", person: FENN, evidence: "They told me.", sight: ["ana", "bne"], by: "bo", at: AT };
  const labels = [{ id: FENN, label: "Tobias Fenn", kind: "person" }];
  const said = (told: Reading<never>) =>
    at(
      { links: yes([link]), called: yes(labels), apart: yes({ given: labels, each: [told] }) },
      { who: { "PRK-1": who } },
    );
  const chosen: Chosen = { entity: person(FENN), others: { is: "read", value: { shared: true, who: null } } };
  const [told, unread] = [said(yes(chosen)), said(UNREAD)];
  assert.equal(told.count(ADDED), 1);
  assert.deepEqual([unread.count(ADDED), unread.count("screen.apart.others-unread")], [0, 1]);
  assert.equal(told.count("screen.apart.readers-cannot"), 1);
});

// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
test("an agreement of a day alone is told as that day, in its own row, in doubt, and once that is settled", () => {
  const given = instantOf("2026-12-28", "00:00");
  const doubt = (settled: object | null) => ({ withdrawal: "w1", given, source: null, since: AT, settled });
  const consent = {
    ...{ consent: "c1", source: "SRC-1", of: { detail: "pseudonym", audience: "public" }, gives: "consent", given },
    ...{ recorded: AT, recordedBy: "ana", bySecret: false, mayRead: false },
    doubts: [doubt(null), doubt({ holds: "consent", by: "bo", at: AT, reason: "They told me so." })],
  };
  const { text } = at({ consents: page(consent) });
  assert.equal(text.split('"day":"2026-12-28"').length - 1, 3);
  assert.ok(!text.includes(given));
});

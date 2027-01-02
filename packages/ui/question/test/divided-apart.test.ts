// Two of one name whom a question is about, told apart as it is divided. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { question } from "../src/question.ts";
import { AT, asked, drawn, naming, read, WAITING, yes } from "./given.ts";

/** An ask as it stands: its request, and what is asked of its answer in turn. */
type Held = {
  readonly request: { readonly op: string };
  readonly each?: { readonly then: (answer: unknown) => readonly Held[] };
};
const inTurn = (ask: unknown, answer: unknown): readonly Held[] => (ask as Held).each?.then(answer) ?? [];
const GIVEN = { about: [{ entity: "ENT-1" }, { entity: "ENT-2" }] };
const labels = (second: string) => ({
  of: "labels",
  labels: [
    { id: "ENT-1", label: "Ann Lee", kind: "person" },
    { id: "ENT-2", label: second, kind: "person" },
  ],
});
const asks = question.asks({ subject: "INQ-1", within: null, secret: null }, question.memory, null, null, () =>
  Date.parse(AT),
);

// canon:b2hfhj — There is one entity per person across every role and every source
test("whom a question is about is told from another of the name where its parts are given, and of two names nothing is asked", () => {
  const more = (second: string) =>
    inTurn(asks.aboutApart, asked(GIVEN)).flatMap((one) => inTurn(one, labels(second))).length;
  assert.deepEqual([more("Ann Lee"), more("Bo Dray")], [2, 0]);

  // What the page asks of the question, each by its place, with the labels alone read.
  const each = inTurn(asks.question, asked(GIVEN)).map(
    ({ request }): Reading<never> => (request.op === "labels_of" ? yes(labels("Ann Lee")) : WAITING),
  );
  const told = (aboutApart: Reading<never>) => {
    const resting = naming({ items: [], next: null }, [WAITING]);
    const { says } = drawn({
      readings: { ...read(GIVEN), question: naming(asked(GIVEN), each), resting, aboutApart },
    });
    return ["added-on", "who-waiting"].map((key) => says(`screen.subject.${key}`));
  };
  const chosen = (id: string) =>
    yes({
      entity: { id, kind: "person", label: "Ann Lee", aliases: [], identifiers: [], registered: AT, removed: [] },
      others: yes({ shared: true, who: null }),
    });
  const both = naming(asked(GIVEN), [naming(labels("Ann Lee"), [chosen("ENT-1"), chosen("ENT-2")])]);
  assert.deepEqual(told(both), [true, false]);
  assert.deepEqual(told(WAITING), [false, true]);
});

// What a text is told to hold of what a member read in it of a person: a name however it is written there, a day in any
// form, a town; and what is told where that isn't sure.
import assert from "node:assert/strict";
import { test } from "node:test";
import { heldView } from "@civicsmith/found-recognisers";
import { hasStated } from "../src/in-text.ts";

const read = (...pieces: readonly string[]) => ({ pieces, isWhole: true });
const view = heldView();
const minutes = read(
  "Port Ellery Selectboard\nMinutes of March 9, 2026",
  "Present: Nell Achterberg, José Nuñez. Freely given.",
  "The minutes of the last meeting were read, and the Board voted to adopt them.",
);

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:8ghvb1 — Undetermined is a first-class answer
test("a fact is found in its passage however it is written there, and one that isn't there is told so", () => {
  const cases = [
    ["name", "Nell Achterberg", true],
    ["name", "Jose Nunez", true],
    ["name", "N. Achterberg", null],
    ["name", "Achterberg, Nell", null],
    ["name", "Tobias Fenn", false],
    ["name", "Ольга Орлова", null],
    ["locality", "PORT ELLERY", true],
    ["locality", "Đà Nẵng", false],
    ["locality", "14 Ropewalk", false],
    ["locality", "Free", null],
    ["contact", "nell@quay.example", false],
    ["birth", "2026-03-09", true],
    ["death", "2026-09-20", false],
    ["death", "20 September 2026", false],
    ["birth", "2026", true],
    ["birth", "1970", false],
    ["birth", "spring of 1970", null],
  ] as const;
  for (const [kind, value, found] of cases)
    assert.equal(hasStated(minutes, { kind, value }, view), found, `${kind} ${value}`);
  const others = read("Born in Da Nang. Seen by M. Mueller and by Ольга Орлова.");
  for (const [kind, value, found] of [
    ["locality", "Đà Nẵng", true],
    ["name", "M. Müller", true],
    ["name", "Müller", true],
    ["name", "Tobias Fenn", null],
    ["locality", "Port Ellery", null],
  ] as const)
    assert.equal(hasStated(others, { kind, value }, view), found, `${kind} ${value}`);
  assert.equal(hasStated({ ...minutes, isWhole: false }, { kind: "death", value: "2026-09-20" }, view), null);
});

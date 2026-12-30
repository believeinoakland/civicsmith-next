// The names that a draft keeps inside: where a text has one, and which write lets one out.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type DraftPerson, nameFinder, namesInside, surnameOf } from "../contract.ts";
import { letsOut } from "../src/inside.ts";

type Person = Pick<DraftPerson, "name" | "told">;
const byName = (name: string): Person => ({ name, told: { is: "by_name" } });
const byTitle = (name: string, title = "the clerk"): Person => ({ name, told: { is: "by_title", title } });

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("a name is found in the ways a person or a register writes it, and not within another's who is named", () => {
  const found = (names: readonly string[], text: string, given: readonly string[] = []) =>
    nameFinder(names, given)(text).map(({ from, to }) => text.slice(from, to));
  for (const [name, text, its] of [
    ["Ana Ruiz", "What ANA  RUIZ signed", "ANA  RUIZ"],
    ["Ana Ruiz", "Ruiz, Ana: absent", "Ruiz, Ana"],
    ["Ana Ruiz", "https://port.example/ana%20ruiz", "ana%20ruiz"],
    ["Ana Ruiz Jr.", "Ana Ruiz signed", "Ana Ruiz"],
    ["Ana Ruiz, Jr.", "Ana Ruiz, Jr. signed", "Ana Ruiz, Jr"],
    ["Ana Maria Ruiz", "Ana Ruiz signed", "Ana Ruiz"],
    ["RUIZ, ANA M", "Ana Ruiz signed", "Ana Ruiz"],
    ["RUIZ, ANA M", "Ana M. Ruiz signed", "Ana M. Ruiz"],
  ] as const)
    assert.deepEqual(found([name], text), [its], `${name} in ${text}`);
  for (const text of ["Ana Ruizano signed", "Ana Lee signed", "Ruiz signed"])
    assert.deepEqual(found(["Ana Ruiz"], text), [], text);
  assert.deepEqual(found(["Ana Ruiz"], "Ana Ruiz Soto and Ana Ruiz", ["Ana Ruiz Soto"]), ["Ana Ruiz"]);
  assert.deepEqual(found([], "Ana Ruiz"), []);
  assert.deepEqual(["Ana Ruiz", "Ana Ruiz Jr.", "RUIZ, ANA M", "de la Cruz, Ana", "Ana"].map(surnameOf), [
    "Ruiz",
    "Ruiz",
    "RUIZ",
    "Cruz",
    null,
  ]);
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("a name kept inside is let out by giving it, by another name and by taking the person off the list", () => {
  const before = [byTitle("Ana Ruiz"), byName("Bo Chen")];
  assert.deepEqual(namesInside(before), ["Ana Ruiz"]);
  assert.deepEqual(namesInside([...before, byName("ana  ruiz")]), []);
  for (const asked of [[], [byName("Ana Ruiz")], [byTitle("Anna Ruiz")], [...before, byName("Ana Ruiz")]])
    assert.equal(letsOut(asked, before), true, JSON.stringify(asked));
  for (const asked of [before, [byTitle("Ana Ruiz", "the head clerk")], [byTitle("Ana Ruiz"), byTitle("Bo Chen")]])
    assert.equal(letsOut(asked, before), false, JSON.stringify(asked));
});

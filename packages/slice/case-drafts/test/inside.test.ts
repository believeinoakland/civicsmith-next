// The names that a draft keeps inside: where a text has one, and which write lets one out.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type DraftPerson, isNameOf, nameFinder, namesInside, nameWords } from "../contract.ts";
import { letsOut } from "../src/inside.ts";

type Person = Pick<DraftPerson, "name" | "told">;
const byName = (name: string): Person => ({ name, told: { is: "by_name" } });
const byTitle = (name: string, title = "the clerk"): Person => ({ name, told: { is: "by_title", title } });

/** What is found of the names in a text, and whether each is a whole name. */
const found = (names: readonly string[], text: string, given: readonly string[] = []) =>
  nameFinder(names, given)(text).map(({ from, to, whole }) => [text.slice(from, to), whole]);

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("two words of a name beside each other are the name, however they are written", () => {
  for (const [name, text, its] of [
    ["Ana Ruiz", "What ANA  RUIZ signed", "ANA  RUIZ"],
    ["Ana Ruiz", "what ana ruiz signed", "ana ruiz"],
    ["Ana Ruiz", "Ruiz, Ana: absent", "Ruiz, Ana"],
    ["Ana Ruiz", "https://port.example/ana%20ruiz", "ana%20ruiz"],
    ["Ana Ruiz", "write to anaruiz@port.example", "anaruiz"],
    ["Ana Ruiz", "Ana M. Ruiz signed", "Ana M. Ruiz"],
    ["Ana Ruiz", "A. Ruiz signed", "A. Ruiz"],
    ["Ana Ruiz", "Ruiz, A. signed", "Ruiz, A"],
    ["Ana Ruiz", "Ana de la Ruiz signed", "Ana de la Ruiz"],
    ["Ana Ruiz", "Ana Ru\u00ADiz signed", "Ana Ru\u00ADiz"],
    ["Ana Ruiz", "Ana\u200BRuiz signed", "Ana\u200BRuiz"],
    ["Ana Ruiz", "Ana Ru-\niz signed", "Ana Ru-\niz"],
    ["Ana Ruiz Jr.", "Ana Ruiz signed", "Ana Ruiz"],
    ["RUIZ, ANA M", "Ana Ruiz signed", "Ana Ruiz"],
    ["Ana Ruiz Soto", "Ana Ruiz signed", "Ana Ruiz"],
    ["Ana Ruiz-Soto", "Ana RuizSoto signed", "Ana RuizSoto"],
    ["José Peña", "Jose Pena signed", "Jose Pena"],
    ["Jose Pena", "Jose\u0301 Pen\u0303a signed", "Jose\u0301 Pen\u0303a"],
    ["Søren O’Brien", "Soren OBrien signed", "Soren OBrien"],
    ["Mr. Lee", "What mr. lee signed", "mr. lee"],
    ["Thanh Le", "Le, Thanh signed", "Le, Thanh"],
    ["Thanh Le", "T. Le signed", "T. Le"],
    ["Al Davis", "Davis, Al signed", "Davis, Al"],
    ["Ana de la Cruz", "Ana Delacruz signed", "Ana Delacruz"],
    ["Ana Delacruz", "Ana de la Cruz signed", "Ana de la Cruz"],
    ["Tom McDonald", "Tom Mc Donald signed", "Tom Mc Donald"],
    ["Tom O'Brien", "Tom O Brien signed", "Tom O Brien"],
    ["Tom O'Brien", "Tom O´Brien signed", "Tom O´Brien"],
    ["Jürgen Müller", "Juergen Mueller signed", "Juergen Mueller"],
    ["Juergen Mueller", "Jürgen Müller signed", "Jürgen Müller"],
    ["Ana Ruiz", "write to aruiz@port.example", "aruiz"],
    ["Ana Ruiz", "write to a.ruiz@port.example", "a.ruiz"],
    ["Jo Lee", "write to jlee@port.example", "jlee"],
    ["Jo Lee", "write to leejo@port.example", "leejo"],
    ["Ana Ruiz", "write to ajruiz@port.example", "ajruiz"],
    ["Ana Ruiz", "write to ana.m.ruiz@port.example", "ana.m.ruiz"],
    ["Jürgen Müller", "write to juergenmueller@port.example", "juergenmueller"],
    ["Ann Marie Ruiz", "Annmarie Ruiz signed", "Annmarie Ruiz"],
    ["Ana Ruiz", "AnaRuiz signed", "AnaRuiz"],
    ["Ana Ruiz Jr.", "what ana ruiz signed", "ana ruiz"],
    ["Ana de la Cruz", "what ana delacruz signed", "ana delacruz"],
    ["Ana Delacruz", "what ana de la cruz signed", "ana de la cruz"],
    ["Ana Ruiz-Soto", "what ana ruizsoto signed", "ana ruizsoto"],
    ["Νίκος Παπάς", "(ΝΙΚΟΣ ΠΑΠΑΣ)", "ΝΙΚΟΣ ΠΑΠΑΣ"],
    ["王小明", "局長王 小明簽署", "王 小明"],
    ["王小明", "局長王小明簽署", "王小明"],
    ["王明", "王 明簽署", "王 明"],
    ["김 철수", "김철수는 서명했다", "김철수"],
    ["김철수", "김철수는 서명했다", "김철수"],
  ] as const)
    assert.deepEqual(found([name], text), [[its, true]], `${name} in ${text}`);
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("one word of a name by itself is told of as that, and other words aren't", () => {
  for (const [name, text, its] of [
    ["Ana Ruiz", "Ruiz signed for Ana", ["Ruiz", "Ana"]],
    ["Ana Ruiz", "Anita Ruiz’s file", ["Ruiz"]],
    ["Thanh Le", "Ms. Le signed", ["Le"]],
    ["Tom McDonald", "Mc Donald signed", ["Mc Donald"]],
    ["Ana Müller", "Mueller signed", ["Mueller"]],
    ["A. B.", "clause a (b)", []],
    ["Will Banks", "Will Town staff mow the Banks", ["Will", "Banks"]],
    ["Will Banks", "The banks will close", []],
    ["Will Banks", "What the banks will do", []],
    ["Will Banks", "What will/may be asked of banks/lenders", []],
    ["Ana Ruiz", "At 10 a.m. Ruiz signed", ["Ruiz"]],
    ["Al So", "This is also so", []],
    ["Will Young", "They will hire young people", []],
    ["Sukarno", "sukarno", []],
    ["A", "A lease", []],
    ["Ina Bo", "In a letter", []],
    ["Al Lin", "They are all in", []],
    ["Li Ne", "Line 4", ["Line"]],
    ["Ann Marie Ruiz", "Annmarie signed", ["Annmarie"]],
    ["Ana Ruiz", "Ana’s sister and Bo Ruizano", ["Ana"]],
    ["Ana de la Cruz", "The road de la Vega", []],
  ] as const)
    assert.deepEqual(
      found([name], text),
      its.map((one) => [one, false]),
      `${name} in ${text}`,
    );
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("what stands within a name that the case gives is that person's", () => {
  assert.deepEqual(found(["Ana Ruiz"], "Ana Ruiz Soto and Ana Ruiz", ["Ana Ruiz Soto"]), [["Ana Ruiz", true]]);
  assert.deepEqual(found(["Ana Ruiz Soto"], "Ana Ruiz Soto and Ana Ruiz", ["Ana Ruiz"]), [["Ana Ruiz Soto", true]]);
  assert.deepEqual(found(["Ana Ruiz"], "Bo Ruiz, Ana Lee", ["Bo Ruiz", "Ana Lee"]), []);
  // Somebody whom the case calls "Ana" alone takes that word from no other's name.
  assert.deepEqual(found(["Ana Ruiz"], "Ana M. Ruiz and Ana", ["Ana"]), [["Ana M. Ruiz", true]]);
  assert.deepEqual(found([], "Ana Ruiz"), []);
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("whoever is named in a paper is one of the names inside only where all that is written is that name", () => {
  for (const written of ["Ana Maria Ruiz", "RUIZ, ANA", "Ana Ruiz"])
    assert.equal(isNameOf(written, "Ana Maria Ruiz"), true, written);
  for (const written of ["Maria Ruiz", "A. Ruiz", "Ana Ruiz Jr.", "The office of Ana Ruiz", "Ruiz", ""])
    assert.equal(isNameOf(written, "Ana Maria Ruiz"), false, written);
  assert.deepEqual(nameWords("de la CRUZ, José Jr."), ["jose", "cruz"]);
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("a name kept inside is let out by giving it, by a name that shares a word with it and by taking the person off the list", () => {
  const before = [byTitle("Ana Ruiz"), byName("Bo Chen")];
  assert.deepEqual(namesInside(before), ["Ana Ruiz"]);
  assert.deepEqual(namesInside([...before, byName("ana  ruiz")]), []);
  for (const asked of [
    [],
    [byName("Ana Ruiz")],
    [byTitle("Anna Ruiz")],
    [...before, byName("Ana Ruiz")],
    [...before, byName("Ana M. Ruiz")],
    [...before, byName("Ruiz")],
    [...before, byName("ms. ruiz")],
    [...before, byName("Annie Ruiz")],
  ])
    assert.equal(letsOut(asked, before), true, JSON.stringify(asked));
  for (const asked of [
    before,
    [byTitle("Ana Ruiz", "the head clerk")],
    [byTitle("Ana Ruiz"), byTitle("Bo Chen")],
    [...before, byName("Cy Lee")],
  ])
    assert.equal(letsOut(asked, before), false, JSON.stringify(asked));
  const both = [byTitle("Ana Ruiz"), byName("Bo Ruiz")];
  assert.equal(letsOut(both, both), false);
});

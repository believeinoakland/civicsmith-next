// Papers for a claim that don't fit one message, asked about in parts: how a paper is cut, which papers go together, and what
// all the answers come to. The replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { anotherAccount, type Document, forAndAgainst, type ResultFault } from "../contract.ts";
import type { Read } from "../src/laid.ts";
import { fitTogether, type Piece, piecesOf } from "../src/parts.ts";
import { together } from "../src/together.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, text: string, title = ""): Document => ({ id, title, text });
const notes = (many: number): readonly Document[] =>
  Array.from({ length: many }, (_, n) => paper(`n${n + 1}`, "It rained."));
const idsOf = (some: readonly Document[]): readonly string[] => some.map(({ id }) => id);
const told = (code: ResultFault | "contradicts_itself", other: string | null = null) => ({
  ...{ code, ways: null, other, quotes: [] },
});
const quote = ({ id, text }: Document, words: string) => ({ document: id, from: text.indexOf(words), text: words });
const refused = (what: string, most: number, many: number) => ({
  ...{ ok: false, code: "job_too_large", what, most, many },
});

/** A day of the long paper: some 660 characters, so that a part has room for 96 of its 100 days. */
const day = (n: number): string => `Day ${n} ${"was wet ".repeat(80)}and so on.`;
const days = (from: number, to: number): string =>
  Array.from({ length: to - from + 1 }, (_, n) => day(from + n)).join(" ");
const PUPILS = "It had 96 pupils in the hall and 104 in the shed.";
const TWO_PIECES = `${days(1, 59)}\n\nPart 2\n${days(60, 100)} ${PUPILS}`;

// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
test("a paper is cut before a heading, after an empty line, or where it is full, and not behind a lead", () => {
  /** A paper of sentences, each with the white space before it. Those of one `whole` are pieces of one. */
  const read = (lines: readonly string[], whole: readonly number[] = []): Read => {
    const text = lines.join("");
    const places = lines.map((line, n) => {
      const to = lines.slice(0, n + 1).join("").length;
      return { from: to - line.trimStart().length, to };
    });
    const sentences = places.map(({ from, to }, n) => ({
      ...{ from, to, line: text.slice(from, to), isCut: whole.includes(n) },
      whole: whole.includes(n) ? { from: places[whole[0] ?? 0]?.from ?? 0, to } : { from, to },
    }));
    return { document: paper("a", text), sentences };
  };
  // Each sentence takes 10 characters: 5 of its own, and 5 of its number.
  const cut = (lines: readonly string[], room = 40, whole: readonly number[] = []) =>
    piecesOf(read(lines, whole), room, { toPiece: 0 }).map(({ sentences }) =>
      sentences.map(({ line }) => line[0]).join(""),
    );
  assert.deepEqual(cut([" a is.", " b is.", " c is.", " d is."]), ["abcd"]);
  assert.deepEqual(cut([" a is.", " b is.", "\nHours", " c is.", " d is.", " e is."]), ["ab", "Hcde"]);
  // One in the first half of what there is room for would leave a small piece.
  assert.deepEqual(cut([" a is.", "\nHours", " b is.", " c is.", " d is.", " e is."]), ["aHbc", "de"]);
  assert.deepEqual(cut([" a is.", " b is.", "\n\nc is.", " d is.", " e is.", " f is."]), ["ab", "cdef"]);
  assert.deepEqual(cut([" a is.", " b is.", " c is.", " it's:", " e is.", " f is."]), ["abc", "ief"]);
  assert.deepEqual(cut([" a is.", " b is.", " c is.", " d is ", "e is.", " f is."], 40, [3, 4]), ["abc", "def"]);
  // Without room for one, it stands alone, and whoever cuts refuses it.
  assert.deepEqual(cut([" a is.", " b is."], 5), ["a", "b"]);
});

/** One long paper in two pieces, and 40 short ones: three parts. */
const LONG = paper("long", TWO_PIECES, "Long paper");
const PAPERS = [LONG, ...notes(40)];
type Sides = { readonly for: readonly string[]; readonly against: readonly string[] };
const SHOWS_NONE: Sides = { for: [], against: [] };
type OfPiece = readonly [Sides, unknown?] | undefined;
/** What came of the papers, by what is said of each piece of the long one, at first and once more. `undefined`: its part has no
 *  answer. */
function evidence(...ofPieces: readonly OfPiece[]) {
  const made = forAndAgainst(HANDED, { claim: "It was wet.", meaning: null, papers: PAPERS });
  assert.ok(made.ok);
  const { jobs } = made;
  const { sent, result } = drive(made, (_, { place, turn }) => {
    const said = place < 2 ? ofPieces[place] : [SHOWS_NONE];
    if (said === undefined) return undefined;
    if (turn > 1) return said[1] ?? "";
    const none = Object.fromEntries((jobs[place]?.elements ?? []).map(({ id }) => [id, SHOWS_NONE]));
    return { ...none, P1: said[0] };
  });
  return { jobs, sent, result, long: result.papers[0] };
}

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a long paper has its label from all its pieces, and its sentences and sums at their places in the whole", () => {
  const { jobs, sent, result, long } = evidence([{ for: ["P1.1"], against: [] }], [{ for: [], against: ["P1.43"] }]);
  const ids = idsOf(PAPERS);
  assert.deepEqual(result.groups, [["long"], ids.slice(0, 28), ids.slice(28)]);
  const [first = "", second = ""] = jobs.map((job) => job.asks(null));
  assert.ok(second.includes("\n[P1] Long paper\nP1.1 Part 2\nP1.2 Day 60 was wet "));
  assert.ok(second.includes("\nAdded up by the program, from P1.43: 96 + 104 = 200 pupils. "));
  assert.ok(first.includes("\nP1.59 Day 59 was wet ") && !first.includes("Part 2") && !first.includes("Added up"));
  // Its two sides come from two pieces, so that nobody is asked about it again.
  assert.equal(sent.length, 3);
  assert.deepEqual(long, {
    ...{ document: "long", label: "both", for: [quote(LONG, day(1))], against: [quote(LONG, PUPILS)] },
    ...{ words: [], faults: [], open: null },
    sums: [{ from: quote(LONG, PUPILS), parts: ["96", "104"], sum: "200", unit: "pupils" }],
  });
});
test("a piece without an answer takes a paper's label, but not where the others show both sides", () => {
  const [SPEAKS_FOR, BOTH]: readonly [Sides, Sides] = [
    { for: ["P1.1"], against: [] },
    { for: ["P1.1"], against: ["P1.2"] },
  ];
  const labelOf = (...ofPieces: readonly OfPiece[]) => {
    const { label, faults } = evidence(...ofPieces).long ?? {};
    return [label, faults];
  };
  assert.deepEqual(labelOf([SHOWS_NONE], [SHOWS_NONE]), ["neither", []]);
  assert.deepEqual(labelOf([SPEAKS_FOR], [SPEAKS_FOR]), ["for", []]);
  assert.deepEqual(labelOf([SPEAKS_FOR], undefined), [null, [told("not_reached")]]);
  assert.deepEqual(labelOf([BOTH], undefined), ["both", [told("not_reached")]]);
  // Said of both pieces, it is told once.
  const { result } = evidence(undefined, undefined);
  assert.deepEqual([result.papers[0]?.label, result.papers[0]?.faults], [null, [told("not_reached")]]);
  // The papers of a part without an answer have no label, and those of another have theirs.
  assert.deepEqual(
    [27, 28].map((n) => [result.papers[n]?.label, result.papers[n]?.faults]),
    [
      [null, [told("not_reached")]],
      ["neither", []],
    ],
  );

  const wet = { word: "wet", plainest: "with rain", other: "not dry" };
  const again = { P1: { shows: "two_meanings", ...SPEAKS_FOR, ...wet } };
  const twice = evidence([BOTH, again], [BOTH, again]);
  assert.deepEqual(
    [twice.sent.length, twice.long?.label, twice.long?.words],
    [5, "for", [{ word: "wet", plainest: { byAi: "with rain" }, other: { byAi: "not dry" } }]],
  );
});

test("papers that share a rare number or name go together, in one order whatever they are", () => {
  const piece = (id: string, text: string): Piece => ({ document: paper(id, text), sentences: [], size: 1 });
  const parts = (most: number, texts: { readonly [id: string]: string }, shared: readonly string[] = []) =>
    together(
      Object.entries(texts).map(([id, text]) => [piece(id, text)]),
      shared,
      (some) => fitTogether(some, { documents: most, text: 100 }),
    ).map((some) => some.map(({ document }) => document.id).join(""));
  // What all share, by what the claim rests on, brings none together.
  const texts = {
    ...{ a: "AG-4431 and AG-7434.", b: "The Works Board met Ash Supply." },
    ...{ c: "AG-4431, AG-7434.", d: "Works Board with Ash Supply." },
  };
  assert.deepEqual(parts(2, texts, ["Elm Works Board approved AG-4431."]), ["ac", "bd"]);
  // The rarest first; the other would then make one too many, and is passed over whole.
  assert.deepEqual(parts(3, { a: "AG-111, AG-222", b: "AG-111", c: "AG-111", d: "AG-222" }), ["adb", "c"]);
  // Equally rare: numbers before names, then by the first paper, then by the letters.
  assert.deepEqual(parts(2, { a: "AG-111 for Ash Supply", b: "Ash Supply", c: "AG-111" }), ["ac", "b"]);
  assert.deepEqual(parts(2, { a: "AG-333", b: "AG-222", c: "AG-222, AG-333" }), ["ac", "b"]);
  assert.deepEqual(parts(2, { a: "AG-222, AG-111", b: "AG-222", c: "AG-111" }), ["ac", "b"]);
  // Two pieces of one paper are in two parts, and what comes after them still goes into the first with room.
  const [cut, other] = [piece("a", "AG-111"), piece("b", "AG-111")];
  const apart = together([[cut, { ...cut }], [other]], [], (some) => fitTogether(some, { documents: 2, text: 100 }));
  assert.deepEqual(
    apart.map((some) => idsOf(some.map(({ document }) => document))),
    [["a", "b"], ["a"]],
  );
});

const FLOOR = paper("floor", "The floor is wet.");
const NONE = { outcome: "not_in_record", text: "", at: [] };
/** What came of a search in parts, by what each part says of the first document that it is asked about, and in its answer. */
function account(others: readonly Document[], ...ofParts: readonly ((id: string) => unknown)[]) {
  const [first, ...rest] = others;
  assert.ok(first !== undefined);
  // What the claim rests on is the second that is handed in.
  const read = [first, FLOOR, ...rest];
  const made = anotherAccount(HANDED, { claim: "The roof leaks", rests: ["floor"], read });
  assert.ok(made.ok);
  const { jobs } = made;
  const { result } = drive(made, (_, { place }) => {
    const ids = (jobs[place]?.elements ?? []).map(({ id }) => id).filter((id) => id !== "answer");
    const said = ofParts[place]?.(ids[0] ?? "");
    return said === undefined
      ? undefined
      : { ...Object.fromEntries(ids.map((id) => [id, "nothing"])), answer: NONE, ...said };
  });
  return { jobs, result, made, ids: idsOf(read) };
}
const nothing = () => ({});
const finds = (id: string) => ({ [id]: "accounts", answer: { outcome: "answered", text: "", at: [`${id}.1`] } });
const clashes = (id: string) => ({ [id]: "accounts" });
const isNotItsOwn = () => ({ answer: { ...NONE, outcome: "for_a_member" } });
const failed = () => undefined;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("none, one and several parts find something, and nothing is said to be found only where all came back", () => {
  // 27 beside the floor in each part: the first of each are n1, n28 and n55.
  const some = notes(60);
  const whole = account(some, nothing, nothing, nothing);
  const { ids } = whole;
  const last = ids.slice(55);
  assert.deepEqual(last[0], "n55");
  const empty = { outcome: null, finds: [], accounts: [], looked: ids, unread: [], faults: [], open: null };
  const groups = [ids.slice(0, 28), ["floor", ...ids.slice(28, 55)], ["floor", ...last]];
  assert.deepEqual(whole.result, { ...empty, groups, outcome: "not_in_record" });
  assert.ok(whole.jobs[1]?.asks(null).startsWith('Here is a claim: "The roof leaks." It rests on passage P1.'));

  const find = (document: string) => ({
    ...{ account: null, quotes: [{ document, from: 0, text: "It rained." }], faults: [], open: null },
  });
  const outcomeOf = (...ofParts: readonly ((id: string) => unknown)[]) => account(some, ...ofParts).result;
  const answered = { ...empty, groups, outcome: "answered" };
  assert.deepEqual(outcomeOf(nothing, finds, nothing), { ...answered, finds: [find("n28")], accounts: ["n28"] });
  const [n1, n28, n55] = ["n1", "n28", "n55"];
  assert.deepEqual(outcomeOf(finds, finds, finds), {
    ...{ ...answered, finds: [find(n1), find(n28), find(n55)], accounts: [n1, n28, n55] },
  });
  // A part without an answer takes away "nothing found", and nothing that was found.
  const unread = {
    ...{ looked: ids.filter((id) => !last.includes(id)), unread: last },
    faults: last.map((id) => told("not_reached", id)),
  };
  assert.deepEqual(outcomeOf(nothing, nothing, failed), { ...empty, groups, ...unread });
  assert.deepEqual(outcomeOf(finds, nothing, failed), {
    ...{ ...answered, ...unread, finds: [find(n1)], accounts: [n1] },
  });
  // So does a document that is said to hold something without a sentence of it.
  assert.deepEqual(outcomeOf(nothing, clashes, nothing), {
    ...empty,
    groups,
    faults: [told("contradicts_itself", n28)],
  });
  assert.deepEqual(outcomeOf(isNotItsOwn, isNotItsOwn, nothing), {
    ...empty,
    groups,
    faults: [told("not_its_to_say")],
  });
  assert.deepEqual(whole.made.resultOf([], []), {
    ...{ ...empty, groups, looked: [], unread: ids },
    faults: ids.filter((id) => id !== "floor").map((id) => told("not_reached", id)),
  });
});
test("a piece of a paper has the numbers of the whole, and a paper with a piece unread may still show something", () => {
  const long = paper("long", `AG-7434 is void. ${TWO_PIECES}`, "Long paper");
  const { jobs, result, ids } = account([long, ...notes(39)], finds, failed);
  // 26 notes beside the first piece, and 13 beside the second.
  assert.deepEqual(result.groups, [ids.slice(0, 28), ["long", "floor", ...ids.slice(28)]]);
  assert.ok(jobs[1]?.asks(null).includes("[P1] Long paper\nNumbers of papers in it: AG-7434.\nP1.1 Part 2\n"));
  assert.deepEqual(result.finds, [
    { account: null, quotes: [quote(long, "AG-7434 is void.")], faults: [], open: null },
  ]);
  const unread = ["long", ...ids.slice(28)];
  assert.deepEqual(
    [result.outcome, result.accounts, result.looked, result.unread],
    ["answered", ["long"], ids.slice(1, 28), unread],
  );
  assert.deepEqual(
    result.faults,
    unread.map((id) => told("not_reached", id)),
  );
});

test("what no parts can take is refused, with how much there is of it", () => {
  const about = (papers: readonly Document[], claim = "It was wet") =>
    forAndAgainst(HANDED, { claim, meaning: null, papers });
  assert.deepEqual(about(notes(1121)), refused("parts", 40, 41));
  assert.deepEqual(about(notes(41), "x".repeat(32_001)), refused("claim", 32_000, 32_001));
  assert.deepEqual(about([paper("a", "x".repeat(2_560_000))]), refused("text", 2_560_000, 2_560_010));
  // A title that leaves no room for a sentence.
  const titled = paper("a", "It rained.", "x".repeat(64_000));
  assert.deepEqual(about([titled, ...notes(40)]), refused("text", 64_000, 64_025));
  // A paper without words is in no part, and refuses nothing.
  const made = about([paper("a", " "), ...notes(40)]);
  assert.ok(made.ok);
  const { groups, papers } = made.resultOf([], []);
  assert.deepEqual([groups.map(({ length }) => length), papers[0]?.label, papers[0]?.faults], [[28, 12], null, []]);

  const search = (read: readonly Document[], rests: readonly Document[], claim = "The roof leaks.") =>
    anotherAccount(HANDED, { claim, rests: idsOf(rests), read });
  assert.deepEqual(search([FLOOR, ...notes(1081)], [FLOOR]), refused("parts", 40, 41));
  // The claim, the floor's sentence with its number, and "Numbers of papers in it: none."
  const long = `${"x".repeat(31_999)}.`;
  assert.deepEqual(search([FLOOR, ...notes(40)], [FLOOR], long), refused("claim", 32_000, 32_052));
  const some = notes(45);
  assert.deepEqual(search(some, some.slice(0, 15)), refused("rests", 14, 15));
});

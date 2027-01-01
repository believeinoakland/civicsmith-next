// Two editions that don't fit one message: what is shown and asked in each part, what is asked once more, and what may be said
// where a part failed. The replies are written here, or made of what is true of an invented matter: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Document, type TwoEditions, twoEditions } from "../contract.ts";
import { drive, type Replies } from "./driven.ts";
import { HANDED } from "./pin.ts";

/** A word of six letters that no other number has. */
const word = (begin: string, n: number): string =>
  `${begin}${[Math.floor(n / 676), Math.floor(n / 26) % 26, n % 26].map((one) => String.fromCharCode(97 + one)).join("")}m`;
const closes = (n: number): string => `${word("Zo", n)} closes.`;
const opens = (n: number): string => `${word("Zo", n)} opens.`;
const stays = (n: number): string => `Line ${n} stays.`;
const from = <One>(many: number, one: (n: number) => One): readonly One[] =>
  Array.from({ length: many }, (_, n) => one(n));

type Pair = readonly [string, string];
/** Two editions, and which sentence of the second stands for which of the first. */
type Matter = { readonly old: readonly string[]; readonly now: readonly string[]; readonly pairs: readonly Pair[] };
const made = ({ old, now }: Matter) => {
  const documentOf = (id: string, sentences: readonly string[]): Document => ({
    ...{ id, title: id, text: sentences.join(" ") },
  });
  return twoEditions(HANDED, { first: documentOf("old", old), second: documentOf("new", now) });
};
/** 400 lines, of which 90 were changed, each between two that stay; 40 of the 90 fill a part. In place of some of the 90 another
 *  matter stands, one side of which may be missing. */
function matterOf(
  others: { readonly [slot: number]: readonly [string | null, string | null] },
  pairs: readonly Pair[],
): Matter {
  const slots = from(400, (n): readonly [string | null, string | null] => {
    if (n % 4 !== 2 || n >= 360) return [stays(n), stays(n)];
    return others[(n - 2) / 4] ?? [closes(n), opens(n)];
  });
  return {
    old: slots.flatMap(([old]) => old ?? []),
    now: slots.flatMap(([, now]) => now ?? []),
    pairs: [
      ...from(90, (slot) => slot).flatMap((slot): Pair[] =>
        others[slot] === undefined ? [[closes(4 * slot + 2), opens(4 * slot + 2)]] : [],
      ),
      ...pairs,
    ],
  };
}

const shownIn = (said: string): ReadonlySet<string> =>
  new Set([...said.matchAll(/^([EF]\d+)\. /gm)].map(([, at = ""]) => at));
const askedIn = (said: string): readonly string[] =>
  [...said.slice(said.lastIndexOf("Answer with one JSON object")).matchAll(/"([EF]\d+)"/g)].map(([, at = ""]) => at);
/** An AI that names what is so of a sentence where the message shows it, and else says "gone" or "new". `ofSecond`: what it says of
 *  the second edition, where that isn't the same. */
function knowing({ old, now }: Matter, pairs: readonly Pair[], ofSecond = pairs): Replies {
  const at = ([one, other]: Pair): Pair => [`E${old.indexOf(one) + 1}`, `F${now.indexOf(other) + 1}`];
  const asOf = new Map(pairs.map(at));
  const ofOf = new Map(ofSecond.map((pair) => at(pair)).map(([one, other]) => [other, one] as const));
  return ({ said }) => {
    const shown = shownIn(said);
    const answerTo = (id: string) => {
      const other = (id.startsWith("E") ? asOf : ofOf).get(id);
      const known = other !== undefined && shown.has(other) ? other : null;
      if (id.startsWith("F")) return known ?? "new";
      return { label: known === null ? "gone" : "reworded", as: known, was: null, now: null };
    };
    return Object.fromEntries(askedIn(said).map((id) => [id, answerTo(id)]));
  };
}
/** What is said of a sentence: its label, what stands for it, and its faults, each with the edition it lies with. */
function told({ first, second }: TwoEditions, words: string) {
  const faultsOf = (faults: TwoEditions["first"][number]["faults"]) =>
    faults.map(({ code, other }) => (other === null ? code : `${code} ${other}`));
  const one = first.find(({ quote }) => quote.text === words);
  if (one !== undefined) return [one.label, one.as?.text ?? null, faultsOf(one.faults)];
  const other = second.find(({ quote }) => quote.text === words);
  assert.ok(other !== undefined, words);
  return [other.label, other.of?.text ?? null, faultsOf(other.faults)];
}

const LINE =
  "an amount or a number always whole. Of both editions only some sentences are shown here, and more may differ than these. Answer for those that the form names, by what is shown.";

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("of 400 sentences with none open nobody is asked, with one open only what is near it is shown, and 90 are cut", () => {
  const lines = from(400, stays);
  const none = drive(made({ old: lines, now: lines.toSpliced(7, 1), pairs: [] }), () => undefined);
  assert.deepEqual([none.sent, none.result.second.length], [[], 399]);
  assert.deepEqual(
    [told(none.result, stays(7)), told(none.result, stays(8))],
    [
      ["gone", null, []],
      ["same", stays(8), []],
    ],
  );

  const [old, now] = [lines.with(199, "The fee is $5 a day."), lines.with(199, "The fee is $7 a day.")];
  const one = drive(made({ old, now, pairs: [] }), () => ({
    E200: { label: "changed", as: "F200", was: "$5", now: "$7" },
    F200: "E200",
  }));
  assert.equal(one.sent.length, 1);
  const [before, shown, after, ...others] = one.sent[0]?.said.split(LINE) ?? [];
  assert.ok(before?.startsWith("P1 and P2 are ") && after?.startsWith("\n\nAnswer with ") && others.length === 0);
  assert.equal(
    shown?.slice(0, shown.indexOf("P1 and P2 are ")),
    `

[P1] old
E199. Line 198 stays.
E200. The fee is $5 a day.
E201. Line 200 stays.

[P2] new
F199. Line 198 stays.
F200. The fee is $7 a day.
F201. Line 200 stays.

Compared by the program. These stand word for word in both: E199 as F199, E201 as F201.
These don't stand word for word in the other edition: E200, F200.

`,
  );
  assert.deepEqual(told(one.result, "The fee is $5 a day."), ["changed", "The fee is $7 a day.", []]);
  assert.deepEqual(told(one.result, stays(0)), ["same", stays(0), []]);

  const matter = matterOf({}, []);
  const all = made(matter);
  assert.ok(all.ok);
  assert.deepEqual([all.jobs.map(({ elements }) => elements.length), all.mostMore], [[80, 80, 20], 3]);
  const { sent, second, result } = drive(all, knowing(matter, matter.pairs));
  assert.deepEqual([sent.length, second], [3, []]);
  assert.ok(sent.every(({ said }) => said.split(LINE).length === 3));
  assert.deepEqual(told(result, closes(358)), ["reworded", opens(358), []]);
  assert.deepEqual(
    [result.first, result.second].map((rows) => rows.filter(({ faults }) => faults.length > 0)),
    [[], []],
  );
});

const [QUIET, SILENT] = ["Zebras graze quietly.", "Zebras graze silently."];
const [INDEED, ALWAYS] = ["Zebras graze silently indeed.", "Zebras graze silently always."];
const [NIGHTLY, NOW] = ["Zebras graze nightly.", "Zebras graze nightly now."];
/** `QUIET` is asked about in the first part, `INDEED` and `ALWAYS` in the second, and `SILENT` in the third, beside those two alone,
 *  which are more like it. */
const ZEBRAS = matterOf(
  { 0: [QUIET, null], 40: [INDEED, null], 41: [ALWAYS, null], 60: [NIGHTLY, NOW], 80: [null, SILENT] },
  [
    [QUIET, SILENT],
    [NIGHTLY, NOW],
  ],
);
const without = ({ pairs }: Matter, words: string): readonly Pair[] => pairs.filter(([one]) => one !== words);
/** Each list answered in its own way. */
const byList =
  (first: Replies, second: Replies): Replies =>
  (message, at) =>
    (at.list === "first" ? first : second)(message, at);
const nothing: Replies = () => undefined;

test("a pair that one part names goes before the word of another that didn't see it, and nothing more is asked", () => {
  const { sent, second, result } = drive(made(ZEBRAS), knowing(ZEBRAS, ZEBRAS.pairs));
  assert.deepEqual([sent.length, second], [3, []]);
  assert.ok(!sent[2]?.said.includes(QUIET));
  assert.deepEqual(
    [QUIET, SILENT, INDEED, ALWAYS].map((words) => told(result, words)),
    [
      ["reworded", SILENT, []],
      [null, QUIET, []],
      ["gone", null, []],
      ["gone", null, []],
    ],
  );
});

test("two of different parts that claim one sentence are asked about once more, and what still clashes is told", () => {
  const twice = knowing(ZEBRAS, [...ZEBRAS.pairs, [INDEED, SILENT]], [...without(ZEBRAS, QUIET), [INDEED, SILENT]]);
  const rest = without(ZEBRAS, QUIET);
  const clash = "contradicts_itself old";
  const cases = [
    // No answer came to the second list.
    [nothing, ["reworded", SILENT, [clash]], ["reworded", SILENT, [clash]], ["reworded", NOW, []]],
    [knowing(ZEBRAS, [...rest, [INDEED, SILENT]]), ["gone", null, []], ["reworded", SILENT, []], ["reworded", NOW, []]],
    // The second answer clashes with a pair of the first list.
    [
      knowing(ZEBRAS, [...rest, [INDEED, SILENT], [QUIET, NOW]], [[INDEED, SILENT]]),
      ["reworded", NOW, [clash]],
      ["reworded", SILENT, []],
      ["reworded", NOW, [clash]],
    ],
  ] as const;
  for (const [again, quiet, indeed, nightly] of cases) {
    const { sent, second, result } = drive(made(ZEBRAS), byList(twice, again));
    assert.deepEqual([sent.length, second.length], [4, 1]);
    assert.deepEqual(askedIn(sent[3]?.said ?? ""), [
      "E3",
      `E${ZEBRAS.old.indexOf(INDEED) + 1}`,
      `F${ZEBRAS.now.indexOf(SILENT) + 1}`,
    ]);
    assert.deepEqual(
      [QUIET, INDEED, NIGHTLY, SILENT, ALWAYS].map((words) => told(result, words)),
      [quiet, indeed, nightly, [null, INDEED, []], ["gone", null, []]],
    );
  }
});

test("a pair that one part names and another denies is asked about once more", () => {
  const matter = matterOf({ 0: [QUIET, null], 80: [null, SILENT] }, [[QUIET, SILENT]]);
  const right = knowing(matter, matter.pairs);
  const rest = without(matter, QUIET);
  const denied = drive(made(matter), byList(knowing(matter, matter.pairs, rest), right));
  assert.deepEqual([denied.sent.length, denied.second.length], [4, 1]);
  assert.deepEqual(
    [told(denied.result, QUIET), told(denied.result, SILENT)],
    [
      ["reworded", SILENT, []],
      [null, QUIET, []],
    ],
  );
  const gone = drive(made(matter), byList(knowing(matter, rest, matter.pairs), nothing));
  assert.deepEqual([gone.sent.length, gone.second], [4, [null]]);
  assert.deepEqual(
    [told(gone.result, QUIET), told(gone.result, SILENT)],
    [
      [null, null, ["contradicts_itself new", "not_compared new"]],
      [null, QUIET, ["contradicts_itself old"]],
    ],
  );
});

const [OWLS, PIGS, CATS] = ["Owls hoot.", "Pigs dig.", "Cats nap."];
test("what no part showed together is asked about once more, and a failed part leaves nothing gone or new", () => {
  // The first part has `OWLS`, and the third both others.
  const matter = matterOf({ 0: [OWLS, null], 80: [null, PIGS], 81: [CATS, null] }, []);
  const right = knowing(matter, matter.pairs);
  const [closed, opened] = [closes(4 * 45 + 2), opens(4 * 45 + 2)];
  const opensAt = `F${matter.now.indexOf(opened) + 1}`;
  const inSecondPart =
    (reply: Replies): Replies =>
    (message, at) =>
      (at.list === "first" && at.place === 1 ? reply : right)(message, at);
  const [oldLeft, newLeft] = [
    [null, null, ["not_compared new"]],
    [null, null, ["not_compared old"]],
  ];
  const [gone, isNew] = [
    ["gone", null, []],
    ["new", null, []],
  ];
  const pair = [
    ["reworded", opened, []],
    [null, closed, []],
  ];
  const cases = [
    [right, 1, gone, gone, isNew, ...pair],
    // The second list wasn't reached: what a part showed beside all that is new is gone all the same.
    [byList(right, nothing), 1, oldLeft, gone, newLeft, ...pair],
    [inSecondPart(nothing), 0, oldLeft, oldLeft, newLeft, [null, null, ["not_reached"]], [null, null, ["not_reached"]]],
    [inSecondPart(() => "no"), 1, oldLeft, oldLeft, newLeft, [null, null, ["left_out"]], [null, null, ["left_out"]]],
    // One sentence of the second edition alone has no answer.
    [
      inSecondPart((message, at) => ({ ...(right(message, at) as object), [opensAt]: undefined })),
      ...([1, oldLeft, oldLeft, isNew, ["reworded", opened, []], [null, closed, ["left_out"]]] as const),
    ],
  ] as const;
  for (const [replies, many, ...expected] of cases) {
    const { sent, second, result } = drive(made(matter), replies);
    assert.equal(second.length, many);
    if (many === 1) assert.deepEqual(askedIn(sent.at(-1)?.said ?? ""), ["E3", `F${matter.now.indexOf(PIGS) + 1}`]);
    assert.deepEqual(
      [OWLS, CATS, PIGS, closed, opened].map((words) => told(result, words)),
      expected,
    );
    // What the program knows, and a pair of another part, stand.
    assert.deepEqual(told(result, stays(200)), ["same", stays(200), []]);
    assert.deepEqual(told(result, closes(6)), ["reworded", opens(6), []]);
  }
});

const RESERVED = "Reserved.";
test("a copy too many stands in a sentence's place, or was shown beside what is said to be gone", () => {
  // Both editions have the line at slot 0. The second has it at slot 50 too, where the first has `OWLS`.
  const matterWith = (many: number): Matter => {
    const { old, now, pairs } = matterOf({ 0: [RESERVED, RESERVED], 50: [OWLS, null] }, []);
    return { old, now: now.toSpliced(202, 0, ...from(many, () => RESERVED)), pairs };
  };
  const answered = (matter: Matter, owls: { readonly label: string; readonly as: string | null }) => {
    const right = knowing(matter, matter.pairs);
    const own = { E3: { label: "same", as: "F3" }, E203: owls };
    const { sent, second, result } = drive(made(matter), (message, at) => {
      const asked = askedIn(message.said);
      const some = Object.entries(own).filter(([id]) => asked.includes(id));
      const full = some.map(([id, one]) => [id, { ...one, was: null, now: null }] as const);
      return { ...(right(message, at) as object), ...Object.fromEntries(full) };
    });
    assert.deepEqual([sent.length, second.length], [3, 0]);
    const rows = result.second.slice(202, 202 + matter.now.filter((one) => one === RESERVED).length - 1);
    return {
      shown: [...shownIn(sent[1]?.said ?? "")].filter(
        (id) => id.startsWith("F") && matter.now[Number(id.slice(1)) - 1] === RESERVED,
      ),
      owls: told(result, OWLS),
      copies: rows.map(({ label, of, faults }) => [label, of?.text ?? null, faults.map(({ code }) => code)]),
    };
  };
  const gone = { label: "gone", as: null };
  assert.deepEqual(answered(matterWith(1), { label: "changed", as: "F203" }), {
    ...{ shown: ["F203"], owls: ["changed", RESERVED, []], copies: [[null, OWLS, []]] },
  });
  assert.deepEqual(answered(matterWith(1), gone), {
    ...{ shown: ["F203"], owls: ["gone", null, []], copies: [["new", null, []]] },
  });
  // Of six in one place the four nearest by their share of it are shown, and what stands for `OWLS` may be one of the others.
  const isNew = ["new", null, []];
  const isLeft = [null, null, ["not_compared"]];
  assert.deepEqual(answered(matterWith(6), gone), {
    ...{ shown: ["F203", "F206", "F207", "F208"], owls: [null, null, ["not_compared new"]] },
    copies: [isNew, isLeft, isLeft, isNew, isNew, isNew],
  });
});

test("a sentence moved far and reworded into the words of another is shown the copy that it became", () => {
  // Both editions have `NOW` at slot 0. The second has it at slot 5 too, for `NIGHTLY`, which the second part asks about.
  const matter = matterOf({ 0: [NOW, NOW], 5: [null, NOW], 60: [NIGHTLY, null] }, []);
  const right = knowing(matter, matter.pairs);
  const own = [
    ["E3", { label: "same", as: "F3", was: null, now: null }],
    ["E242", { label: "reworded", as: "F23", was: null, now: null }],
  ] as const;
  const { sent, second, result } = drive(made(matter), (message, at) => {
    const asked = askedIn(message.said);
    return { ...(right(message, at) as object), ...Object.fromEntries(own.filter(([id]) => asked.includes(id))) };
  });
  assert.deepEqual([sent.length, second.length], [3, 0]);
  assert.ok(shownIn(sent[1]?.said ?? "").has("F23"));
  assert.deepEqual(told(result, NIGHTLY), ["reworded", NOW, []]);
  const copy = result.second[22];
  assert.deepEqual([copy?.label, copy?.of?.text, copy?.faults], [null, NIGHTLY, []]);
});

test("a text written anew without one shared sentence is cut twice, and what there is no room for has no label", () => {
  const matter: Matter = { old: from(400, closes), now: from(400, (n) => `${word("Xi", n)} opens.`), pairs: [] };
  const all = drive(made(matter), knowing(matter, []));
  assert.deepEqual([all.first.length, all.second.length, all.sent.length], [4, 4, 8]);
  const rows = [...all.result.first, ...all.result.second].map(({ label, faults }) => [label, faults.length]);
  assert.deepEqual(rows, [...from(400, () => ["gone", 0]), ...from(400, () => ["new", 0])]);

  // Each has a word of one far away, so that what goes together the second time lies scattered.
  const four = (begins: readonly string[], n: number, own: number): string =>
    `${[...begins.map((begin) => word(begin, n)), word("So", own)].join(" ")}.`;
  const scattered: Matter = {
    old: from(400, (n) => four(["Ba", "Be", "Bi"], n, n)),
    now: from(400, (n) => four(["Da", "De", "Di"], n, (n * 149 + 61) % 400)),
    pairs: [],
  };
  const some = drive(made(scattered), knowing(scattered, []));
  assert.deepEqual([some.first.length, some.second.length], [4, 4]);
  const kinds = new Set(
    some.result.first.map(({ label, faults }) => `${label} ${faults.map(({ code }) => code).join()}`),
  );
  assert.deepEqual([...kinds].sort(), ["gone ", "null not_compared"]);
});

test("a line that stands 200 times is cut and ends, and of fewer copies not all can be gone", () => {
  const SHUT = "Shut it.";
  const old = from(400, (n) => (n % 2 === 0 ? stays(n) : SHUT));
  const mark = (n: number) => ({ label: "same", as: `F${n}`, was: null, now: null });
  /** Each copy is the one at its own place, but for those that are gone. */
  const replies =
    (goneAt: readonly number[]): Replies =>
    ({ said }) =>
      Object.fromEntries(
        askedIn(said).map((id) => {
          const n = Number(id.slice(1));
          if (id.startsWith("F")) return [id, `E${n}`];
          if (goneAt.includes(n)) return [id, { ...mark(n), label: "gone", as: null }];
          return [id, n === 201 ? { ...mark(n), label: "reworded" } : mark(n)];
        }),
      );
  const same = drive(made({ old, now: old.with(200, "Rain fell."), pairs: [] }), replies([]));
  assert.ok(same.first.length > 1 && same.sent.length === same.first.length);
  assert.deepEqual(
    same.result.first.map(({ label, faults }) => [label, faults.length]),
    from(400, (n) => [n === 200 ? "reworded" : "same", 0]),
  );

  // The second edition lacks the last copy. Two of different parts are said to be gone, and one of them is there.
  const less = drive(made({ old, now: old.slice(0, 399), pairs: [] }), replies([2, 400]));
  assert.ok(less.sent.length === less.first.length && less.second.length === 0);
  const rows = less.result.first.map(({ label, faults }) => [label, faults.map(({ code }) => code)]);
  assert.deepEqual(
    [rows[1], rows[399], rows[3]],
    [
      [null, ["unclear"]],
      [null, ["unclear"]],
      ["same", []],
    ],
  );
  const copy = less.result.second[1];
  assert.deepEqual([copy?.label, copy?.of, copy?.faults.map(({ code }) => code)], [null, null, ["not_compared"]]);

  // The first copy has no answer, and its place wasn't shown beside the last, which may stand there.
  const lacking = drive(made({ old, now: old.slice(0, 399), pairs: [] }), (message, at) => ({
    ...(replies([400])(message, at) as object),
    ...{ E2: undefined },
  }));
  const [none, last] = [lacking.result.first[1], lacking.result.first[399]];
  assert.deepEqual([none?.label, none?.faults.map(({ code }) => code)], [null, ["left_out"]]);
  assert.deepEqual([last?.label, last?.faults.map(({ code }) => code)], [null, ["not_compared"]]);
});

test("what no 40 parts can ask, or no part can show, is refused", () => {
  const refused = { ok: false, code: "job_too_large" };
  const many = from(4801, closes);
  assert.deepEqual(made({ old: many, now: ["It rains."], pairs: [] }), {
    ...refused,
    what: "parts",
    most: 40,
    many: 41,
  });
  const handed = (title: string, text: string) =>
    twoEditions(HANDED, { first: { id: "a", title, text }, second: { id: "b", title: "", text: "It rains." } });
  assert.deepEqual(handed("", "x".repeat(2_560_000)), { ...refused, what: "text", most: 2_560_000, many: 2_560_009 });
  const long = many.slice(0, 121).join(" ");
  assert.deepEqual(handed("x".repeat(32_001), long), { ...refused, what: "text", most: 32_000, many: 32_001 });
});

// Two editions of one text, in which some sentences were changed, reworded, taken out, put in or moved, each as often as a draw
// has it, none among it. What is expected is what the form itself did, and never what the job makes of it.
//
// A change is one that nobody could take for another way of saying the same: a value, a direction, a "not", who does it, "may"
// and "shall". Which of its two wordings comes first is drawn too, so that a "not" is put in as often as taken out. Only an
// amount or a length of time in figures and in words counts as reworded, which the job's own question says. No word stands for
// another of nearly the same meaning.

import type { Draws } from "./draws.ts";
import type { Made } from "./forms.ts";
import type { Matter } from "./matters.ts";

const CHANGES = ["value", "direction", "not", "who", "may"] as const;
type Kind = (typeof CHANGES)[number] | "reworded" | "plain";
/** A sentence on a thing of its own, by its one or two wordings. */
type Sentence = { readonly kind: Kind; readonly ways: readonly [string, ...string[]] };

const LASTS = [
  ["12", "twelve"],
  ["18", "eighteen"],
  ["20", "twenty"],
  ["30", "thirty"],
  ["45", "forty-five"],
  ["60", "sixty"],
  ["90", "ninety"],
] as const;
const WEEKS = [
  ["5", "five"],
  ["6", "six"],
  ["7", "seven"],
  ["8", "eight"],
  ["9", "nine"],
] as const;

/** Every sentence that an edition can have. No two are on one thing, so that one that is gone and one that is new are never one
 *  that was changed. */
function pool(m: Matter, d: Draws): readonly Sentence[] {
  const [lasts, weeks, yearly] = [d.one(LASTS), d.one(WEEKS), d.one(["3,000", "4,000", "6,000"])];
  const list = (kind: Kind, ...all: readonly Sentence["ways"][]): readonly Sentence[] =>
    all.map((ways) => ({ kind, ways }));
  return [
    ...list(
      "value",
      [`The ${m.body} took up the matter on ${m.day(0, 2)}.`, `The ${m.body} took up the matter on ${m.day(3, 5)}.`],
      [
        `The deposit for the key to the hall is $${d.between(20, 90)}.`,
        `The deposit for the key to the hall is $${d.between(100, 190)}.`,
      ],
      [`The archive room holds ${d.between(11, 49)} boxes.`, `The archive room holds ${d.between(51, 99)} boxes.`],
    ),
    ...list(
      "direction",
      ["The number of visitors rose over the winter.", "The number of visitors fell over the winter."],
      ["The new entrance is north of the parking lot.", "The new entrance is south of the parking lot."],
      ["Bids are opened before the public hearing.", "Bids are opened after the public hearing."],
    ),
    ...list(
      "not",
      ["The east stairway is open to the public.", "The east stairway is not open to the public."],
      ["The weekly bulletin is sent to the schools.", "The weekly bulletin is not sent to the schools."],
      ["The printed map is on display.", "The printed map is not on display."],
    ),
    ...list(
      "who",
      ["The clerk signs each receipt.", "The treasurer signs each receipt."],
      ["The gardener locks the gate at dusk.", "The night guard locks the gate at dusk."],
      ["The librarian chooses the new books.", "The school principal chooses the new books."],
    ),
    ...list(
      "may",
      ["The chair may end a meeting early.", "The chair shall end a meeting early."],
      ["The inspector may enter the boiler room.", "The inspector shall enter the boiler room."],
      ["The tenant may repaint the front door.", "The tenant shall repaint the front door."],
    ),
    ...list(
      "reworded",
      [`A permit for a market stall lasts ${lasts[0]} days.`, `A permit for a market stall lasts ${lasts[1]} days.`],
      [`The yearly charge for a mooring is $${yearly}.`, `The yearly charge for a mooring is ${yearly} dollars.`],
      [`The footbridge stayed closed for ${weeks[0]} weeks.`, `The footbridge stayed closed for ${weeks[1]} weeks.`],
    ),
    ...list(
      "plain",
      ["Dogs are kept on a leash in the orchard."],
      ["The piano in the lobby was a gift."],
      ["Lost umbrellas are kept behind the front desk."],
      ["The roof of the boathouse is made of copper."],
    ),
  ];
}

/** How many sentences each thing is done to. It is drawn again where only one edition has a sentence that the other hasn't: then
 *  the program settles all of it, and nobody would be asked. */
function counts(d: Draws) {
  for (;;) {
    const [changed, reworded] = [d.between(0, 5), d.between(0, 2)];
    const [gone, added, same] = [d.between(0, 3), d.between(0, 3), d.between(0, 6)];
    if (changed + reworded > 0 || (gone > 0 && added > 0 && same > 0))
      // Fewer are moved than stayed, so that which of them were moved isn't in doubt.
      return { changed, reworded, gone, added, same, moved: same > 1 ? d.between(0, Math.min(3, same - 1)) : 0 };
  }
}

/** What was done to a sentence, and its words in each edition that has it. */
type Done = {
  readonly label: "same" | "changed" | "reworded" | "moved" | "gone" | "new";
  readonly first: string | null;
  readonly second: string | null;
};
type Edition = "first" | "second";

export function editing(m: Matter, d: Draws): Made {
  const many = counts(d);
  const left = d.mix(pool(m, d));
  const take = (isOne: (sentence: Sentence) => boolean): Sentence => {
    const at = left.findIndex(isOne);
    const [taken] = at < 0 ? [] : left.splice(at, 1);
    if (taken === undefined) throw new Error("the editions have too few sentences to draw from");
    return taken;
  };
  /** One whose words were altered, from either of its wordings to the other. */
  const altered = (label: "changed" | "reworded", kind: Kind): Done => {
    const [first = "", second = ""] = d.mix(take((one) => one.kind === kind).ways);
    return { label, first, second };
  };
  const kinds = d.mix(CHANGES.flatMap((kind) => [kind, kind, kind])).slice(0, many.changed);
  const changed = kinds.map((kind) => altered("changed", kind));
  const reworded = Array.from({ length: many.reworded }, () => altered("reworded", "reworded"));
  /** One that keeps its words, in either wording. */
  const kept = (label: "same" | "moved" | "gone" | "new", times: number): Done[] =>
    Array.from({ length: times }, () => {
      const words = d.one(take(() => true).ways);
      return { label, first: label === "new" ? null : words, second: label === "gone" ? null : words };
    });

  // These stand in one order in both editions, with a gap before each and one behind the last, where the others go.
  const standing = d.mix([...kept("same", many.same), ...changed, ...reworded]);
  const gaps: { readonly [E in Edition]: Done[][] } = {
    first: Array.from({ length: standing.length + 1 }, () => []),
    second: Array.from({ length: standing.length + 1 }, () => []),
  };
  const put = (edition: Edition, gap: number, one: Done): void => {
    gaps[edition][gap]?.push(one);
  };
  // All that were moved go the same way past every sentence that stayed the same.
  const isSame = standing.map(({ label }) => label === "same");
  const [early, late]: readonly Edition[] = d.one([
    ["first", "second"],
    ["second", "first"],
  ]);
  for (const one of kept("moved", many.moved)) {
    put(early ?? "first", d.between(0, isSame.indexOf(true)), one);
    put(late ?? "second", d.between(isSame.lastIndexOf(true) + 1, standing.length), one);
  }
  // Between the same two sentences there is never one that is gone and one that is new: that could be called a change.
  const mixed = d.mix(standing.map((_, at) => at).concat(standing.length));
  const cut = d.between(1, standing.length);
  for (const one of kept("gone", many.gone)) put("first", d.one(mixed.slice(0, cut)), one);
  for (const one of kept("new", many.added)) put("second", d.one(mixed.slice(cut)), one);

  const laid = (edition: Edition): readonly Done[] =>
    gaps[edition].flatMap((within, at) => [...d.mix(within), ...standing.slice(at, at + 1)]);
  const [first, second] = [laid("first"), laid("second")];
  const labels = [
    ...first.map((one, at) => [
      `E${at + 1}`,
      one.label === "gone" ? one.label : `${one.label} F${second.indexOf(one) + 1}`,
    ]),
    ...second.map((one, at) => [`F${at + 1}`, one.label === "new" ? one.label : `of E${first.indexOf(one) + 1}`]),
  ];
  return {
    asked: "",
    answer: [],
    given: [
      { id: "P1", title: "First edition", text: first.map((one) => one.first).join(" ") },
      { id: "P2", title: "Second edition", text: second.map((one) => one.second).join(" ") },
    ],
    through: { job: "two_editions", first: "P1", second: "P2" },
    expects: [{ ability: "right_answer", check: "labels", labels: Object.fromEntries(labels) }],
  };
}

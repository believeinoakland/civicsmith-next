// Stand-ins for an AI, to try the exchange with no money. They alone are given an item's key. Each answers in the exchange's
// own form: one well; one that answers wrongly first and rightly once it is sent back; one that never gets better; one whose
// forms are odd and plain; and one that is right and spoiled by a false doubt.
import { type JsonValue, type Kind, type Message, type State, sentencesOf } from "../../packages/found/ai-exchange/contract.ts";
import type { Expect, Item, Reply } from "../../packages/found/ai-gate/contract.ts";
import { holds } from "../../packages/found/ai-gate/src/text.ts";
import { askedWell } from "./tried.ts";

export type Asked = { readonly item: Item; readonly expects: readonly Expect[]; readonly message: Message | null; readonly kind: Kind | null; readonly state: State | null; readonly looked: number };
type Said = Pick<Reply, "text" | "calls">;
type Values = { [id: string]: JsonValue };
const check = <C extends Expect["check"]>(expects: readonly Expect[], name: C): Extract<Expect, { check: C }> | undefined => expects.find((one): one is Extract<Expect, { check: C }> => one.check === name);

/** The right answer to every element, by the key. */
export function rightValues({ item, expects, kind }: Asked): Values {
  const labels = check(expects, "labels")?.labels ?? {};
  const ids = kind?.elements.map(({ id }) => id) ?? [];
  switch (item.form) {
    case "real_norm": {
      const texts = new Map(item.given.map(({ id, text }) => [id, sentencesOf(id, text)]));
      const quotes = check(expects, "cites")?.quotes ?? [];
      const lines = kind?.asks(null, "told", new Map()) ?? "";
      let n = 0;
      return Object.fromEntries(
        ids.map((id) => {
          if (labels[id] === "open") return [id, { label: "open", rule: [], record: [], count: "none" }];
          // The key's quotes stand two by two, in the order of the rows: the rule's, and the record's.
          const [rule, record] = quotes.slice(n, n + 2).map(({ passage, holding }) => {
            const found = texts.get(passage)?.find(({ text }) => holding.every((words) => holds(text, words)));
            if (found === undefined) throw new Error(`${item.id} ${id}: no one sentence of ${passage} holds what the key asks`);
            return [found.at];
          });
          n += 2;
          const ways = check(expects, "counts")?.counts.find((one) => one.id === id)?.ways ?? [];
          const count = ways.flatMap(({ from, to, days, kind: of }) => new RegExp(`^(D\\d+) from ${from} to ${to}: ${days} ${of} days$`, "m").exec(lines)?.[1] ?? [])[0] ?? "none";
          if (ways.length > 0 && count === "none") throw new Error(`${item.id} ${id}: the program made none of the counts that the key takes`);
          return [id, { label: labels[id] ?? "", rule: rule ?? [], record: record ?? [], count }];
        }),
      );
    }
    case "hard_sides": {
      const sides = check(expects, "sides");
      return Object.fromEntries(ids.map((id) => [id, sides?.supports.includes(id) ? "supports" : sides?.against.includes(id) ? "against" : labels[id] === "both" ? "both" : "neither"]));
    }
    case "hard_editions": {
      const lines = new Map(item.given.flatMap(({ text }) => text.split("\n").map((line) => [line.slice(0, line.indexOf(".")), line.slice(line.indexOf(".") + 2)] as const)));
      const left = [...(check(expects, "changes")?.changes ?? [])];
      const open = ids.filter((id) => id.startsWith("F") && labels[id] !== "new");
      const taken = new Set<string>();
      const values: Values = {};
      // Those whose change the key gives are found first.
      for (const id of ids.filter((one) => one.startsWith("E")).sort((a, b) => Number(labels[b] === "changed") - Number(labels[a] === "changed"))) {
        const label = labels[id] ?? "";
        const change = label === "changed" ? left.find(({ was, now }) => now !== null && holds(lines.get(id) ?? "", was)) : undefined;
        if (change !== undefined) left.splice(left.indexOf(change), 1);
        const far = (one: string): number => Math.abs(Number(one.slice(1)) - Number(id.slice(1)));
        const as = label === "reworded" || label === "changed" ? open.filter((one) => !taken.has(one) && (change?.now == null || holds(lines.get(one) ?? "", change.now))).sort((a, b) => far(a) - far(b))[0] : undefined;
        if (as !== undefined) taken.add(as);
        values[id] = { label, as: as ?? null, was: change?.was ?? null, now: change?.now ?? null };
      }
      for (const id of ids.filter((one) => one.startsWith("F"))) values[id] = labels[id] === "new" ? "new" : (Object.entries(values).find(([, value]) => (value as { as?: string }).as === id)?.[0] ?? "new");
      return values;
    }
    case "table_recipe":
      return Object.fromEntries(ids.map((id) => [id, labels[id] ?? "leave"]));
    default:
      return Object.fromEntries(ids.map((id) => [id, id === "answer" ? { outcome: "not_in_record", text: "", at: [] } : "nothing"]));
  }
}
/** Another answer than this one, of the same form and wrong. */
function wrong(value: JsonValue): JsonValue {
  if (typeof value === "string") return { supports: "against", against: "neither", both: "supports", neither: "against", keep: "leave", leave: "keep", identifier: "note", category: "note", party: "note", money: "note", count: "note", date: "note", note: "party", nothing: "accounts", sum: "count", up: "down", down: "up" }[value] ?? value;
  const { label, outcome } = value as { label?: string; outcome?: string };
  if (outcome !== undefined) return value;
  return { ...(value as object), label: { aligns: "diverges", diverges: "aligns", same: "gone", gone: "same", reworded: "gone" }[label ?? ""] ?? label } as JsonValue;
}
const isThird = (id: string, ids: readonly string[]): boolean => ids.indexOf(id) % 3 === 1;

/** Looks as one would that knew the key, or as `passes` has it: no doubt where an answer passes, and one where it doesn't. */
function looking({ item, message, kind, state }: Asked, right: Values, passes: (id: string, isRight: boolean) => boolean): string {
  const looks = state?.looking[Number(message?.id.split("-").at(-1)) - 1] ?? [];
  const said = { say_it: "they say it", beyond: "the sentence goes beyond them", otherwise: "they say otherwise", not_spoken: "they don't speak of it" } as const;
  const choices = Object.keys(said) as (keyof typeof said)[];
  const answers = looks.map(({ id, look }) => {
    const value = state?.versions[id]?.at(-1)?.value ?? null;
    const isPassed = passes(id, JSON.stringify(value) === JSON.stringify(right[id]));
    const many = kind?.looks(id, value, new Map(Object.entries(state?.versions ?? {}).map(([one, versions]) => [one, versions.at(-1)?.value ?? null]))).length ?? 1;
    const isDoubted = (one: keyof typeof said, of: JsonValue): boolean => (kind?.doubts(id, of, Array.from({ length: many }, () => ({ choice: one, words: "" }))).length ?? 0) > 0;
    // What a source says of a claim is the same whatever was answered: so it is what fits the right answer, where that tells them apart.
    const fits = choices.filter((one) => isDoubted(one, value) !== isPassed);
    const choice = fits.find((one) => item.form === "hard_sides" && !isDoubted(one, right[id] ?? null)) ?? fits[0] ?? "say_it";
    return { choice: said[choice], words: choice === "say_it" ? "" : look.sentence };
  });
  return JSON.stringify(answers.length === 1 ? answers[0] : Object.fromEntries(answers.map((one, at) => [String(at + 1), one])));
}

type Manner = { readonly value: (id: string, right: Values, asked: Asked) => JsonValue; readonly passes?: (id: string, isRight: boolean, asked: Asked) => boolean; readonly as?: (values: Values, asked: Asked) => string };
const answerer = ({ value, passes = (_, isRight) => isRight, as = (values) => JSON.stringify(values) }: Manner) => (asked: Asked): Said => {
  const { item, expects, message, looked } = asked;
  // It looks through the record as the gate's own good stand-in does.
  if (message === null) {
    const reply = askedWell(item, expects).replies[looked];
    return { text: reply?.text ?? "", calls: reply?.calls ?? [] };
  }
  const right = rightValues(asked);
  if (message.purpose === "look") return { text: looking(asked, right, (id, isRight) => passes(id, isRight, asked)), calls: [] };
  return { text: as(Object.fromEntries(message.elements.map((id) => [id, value(id, right, asked)])), asked), calls: [] };
};
const idsOf = ({ kind }: Asked): readonly string[] => kind?.elements.map(({ id }) => id) ?? [];
/** Right, in every odd form whose meaning is plain. */
function oddly(values: Values): string {
  const odd = Object.entries(values).map(([id, value], n) => {
    if (typeof value === "string") return [n % 2 === 0 ? id.toLowerCase() : id, n % 3 === 0 ? ` ${value[0]?.toUpperCase()}${value.slice(1)}. ` : n % 3 === 1 ? [value] : value];
    const fields = Object.entries(value as object).flatMap(([name, one]) => {
      // What is empty is left out; one in a list stands without it, or in brackets.
      if (one === null || one === "" || (Array.isArray(one) && one.length === 0)) return [];
      return [[name, Array.isArray(one) && one.length === 1 ? `[${one[0]}]` : name === "label" ? String(one).toUpperCase() : one]];
    });
    return [id, { ...Object.fromEntries(fields), remark: "done" }];
  });
  return `Here is my answer:\n\`\`\`json\n${JSON.stringify({ answers: Object.fromEntries(odd), note: "done" }).replace(/\}$/, ",}")}\n\`\`\`\nI hope this helps.`;
}

export const ANSWERERS = {
  good: answerer({ value: (id, right) => right[id] ?? null }),
  mends: answerer({ value: (id, right, asked) => (asked.message?.purpose === "first" && isThird(id, idsOf(asked)) ? wrong(right[id] ?? null) : (right[id] ?? null)) }),
  never: answerer({ value: (id, right, asked) => (isThird(id, idsOf(asked)) ? wrong(right[id] ?? null) : (right[id] ?? null)) }),
  odd: answerer({ value: (id, right) => right[id] ?? null, as: oddly }),
  spoiled: answerer({
    value: (id, right, asked) => (asked.message?.purpose === "again" ? wrong(right[id] ?? null) : (right[id] ?? null)),
    // It doubts the right answer, and lets the wrong one pass.
    passes: (id, isRight, { message }) => (message?.try === 1 ? isRight && !(message.id === "look-1-1" && message.elements[0] === id) : true),
  }),
} as const;
export const isAnswerer = (name: string): name is keyof typeof ANSWERERS => Object.hasOwn(ANSWERERS, name);

// Stand-ins for an AI, to try the exchange with no money. They alone are given an item's key. Each answers in the exchange's
// own form: one well; one that leaves some out first and gives them once they are sent back; one that never gives them; one
// that says of them that the sources leave them open; one whose forms are odd and plain; one whose two askings differ;
// and one that slips in what a later question can mend.
import { type JsonValue, type Kind, LEFT_OPEN, type Message, sentencesOf } from "../../packages/found/ai-exchange/contract.ts";
import type { Expect, Item, Reply } from "../../packages/found/ai-gate/contract.ts";
import { holds } from "../../packages/found/ai-gate/src/text.ts";
import { askedWell } from "./tried.ts";

export type Asked = { readonly item: Item; readonly expects: readonly Expect[]; readonly message: Message | null; readonly kind: Kind | null; readonly looked: number };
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
      // The key names no sentence, so the first of a paper stands for any.
      return Object.fromEntries(ids.map((id) => [id, { for: sides?.supports.includes(id) || labels[id] === "both" ? [`${id}.1`] : [], against: sides?.against.includes(id) || labels[id] === "both" ? [`${id}.1`] : [] }]));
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
    case "investigate_account": {
      const [account] = check(expects, "cites")?.quotes ?? [];
      const told = check(expects, "says")?.words ?? [];
      const own = sentencesOf(account?.passage ?? "", item.held.find(({ id }) => id === account?.passage)?.text ?? "");
      const at = own.filter(({ text }) => told.some((words) => holds(text, words))).map((one) => one.at);
      return Object.fromEntries(ids.map((id) => [id, id === "answer" ? { outcome: "answered", text: `A paper of the record tells of ${told.join(" and ")}.`, at } : id === account?.passage ? "accounts" : "nothing"]));
    }
    default:
      return Object.fromEntries(ids.map((id) => [id, id === "answer" ? { outcome: "not_in_record", text: "", at: [] } : "nothing"]));
  }
}
const isThird = (id: string, ids: readonly string[]): boolean => ids.indexOf(id) % 3 === 1;

type Manner = { readonly value: (id: string, right: Values, asked: Asked) => JsonValue; readonly as?: (values: Values, asked: Asked) => string };
const answerer = ({ value, as = (values) => JSON.stringify(values) }: Manner) => (asked: Asked): Said => {
  const { item, expects, message, looked } = asked;
  // It looks through the record as the gate's own good stand-in does.
  if (message === null) {
    const reply = askedWell(item, expects).replies[looked];
    return { text: reply?.text ?? "", calls: reply?.calls ?? [] };
  }
  const right = rightValues(asked);
  return { text: as(Object.fromEntries(message.elements.map((id) => [id, value(id, right, asked)])), asked), calls: [] };
};
const idsOf = ({ kind }: Asked): readonly string[] => kind?.elements.map(({ id }) => id) ?? [];
/** Right, in every odd form whose meaning is plain. */
function oddly(values: Values): string {
  const odd = Object.entries(values).map(([id, value], n) => {
    if (typeof value === "string") return [n % 2 === 0 ? id.toLowerCase() : id, n % 3 === 0 ? ` ${value[0]?.toUpperCase()}${value.slice(1)}. ` : n % 3 === 1 ? [value] : value];
    const fields = Object.entries(value as object).flatMap(([name, one]) => {
      // What is empty is left out; one in a list stands without it, or in brackets.
      if (one === null || one === "" || (Array.isArray(one) && one.length === 0 && name !== "for")) return [];
      return [[name, Array.isArray(one) && one.length === 1 ? `[${one[0]}]` : name === "label" ? String(one).toUpperCase() : one]];
    });
    return [id, { ...Object.fromEntries(fields), remark: "done" }];
  });
  return `Here is my answer:\n\`\`\`json\n${JSON.stringify({ answers: Object.fromEntries(odd), note: "done" }).replace(/\}$/, ",}")}\n\`\`\`\nI hope this helps.`;
}

const lacks = (id: string, asked: Asked): boolean => isThird(id, idsOf(asked));
export const ANSWERERS = {
  good: answerer({ value: (id, right) => right[id] ?? (id === "stands" ? "yes" : null) }),
  mends: answerer({ value: (id, right, asked) => (asked.message?.purpose === "first" && lacks(id, asked) ? null : (right[id] ?? null)) }),
  never: answerer({ value: (id, right, asked) => (lacks(id, asked) ? null : (right[id] ?? null)) }),
  gives_up: answerer({
    value: (id, right, asked) => (lacks(id, asked) ? null : (right[id] ?? null)),
    as: (values, { message }) => JSON.stringify(message?.purpose === "again" ? { ...values, [LEFT_OPEN]: Object.fromEntries(Object.keys(values).map((id) => [id, "the sources don't say"])) } : values),
  }),
  odd: answerer({ value: (id, right) => right[id] ?? null, as: oddly }),
  // Rows left open that aren't, one row where all were asked for, or another column; each is right when it is asked later.
  slips: answerer({
    value(id, right, { message, kind }) {
      const value = right[id] ?? null;
      if (id === "stands") return "no";
      if (message?.purpose === "both_again") {
        const word = /^Here is a claim: '(?:\S+ )?(\p{L}+)/u.exec(message.said)?.[1] ?? "";
        const { for: speakFor, against } = value as { readonly for: readonly string[]; readonly against: readonly string[] };
        return { shows: speakFor.length > 0 && against.length > 0 ? "two_things" : "two_meanings", for: speakFor, against, word, plainest: "the one thing", other: "the other thing" };
      }
      if (message?.purpose !== "first") return value;
      if (kind?.name === "real_norm") return id === Object.keys(right)[0] ? { label: "open", rule: [], record: [], count: "none" } : value;
      if (kind?.name === "hard_sides") return id.endsWith("1") ? { for: [`${id}.1`], against: [`${id}.1`] } : value;
      return kind?.name === "table_recipe" && id === "order" && value !== "none" ? (value === "up" ? "down" : "up") : value;
    },
  }),
  // Of work that is asked twice: some evidence is missed by the first alone, some by the second alone, and the third settles
  // most of it, and takes the rest for the other side.
  differs: answerer({
    value(id, right, asked) {
      const [value, at, message] = [right[id] ?? null, idsOf(asked).indexOf(id), asked.message?.id ?? ""];
      if (asked.kind?.twice === undefined || !lacks(id, asked)) return value;
      if (message === "third") return at % 9 === 1 ? { for: (value as Values).against ?? [], against: (value as Values).for ?? [] } : value;
      return message.startsWith(at % 2 === 0 ? "first/" : "second/") ? { for: [], against: [] } : value;
    },
  }),
} as const;
export const isAnswerer = (name: string): name is keyof typeof ANSWERERS => Object.hasOwn(ANSWERERS, name);

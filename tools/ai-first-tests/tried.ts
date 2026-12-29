// What a form's scoring makes of a fixed set of right and wrong answers, made by code from its items: the good answer of
// the stand-in, and that one spoilt in one way after another. Its digest is in the form's mark (`test-file.ts`), so that a
// change in what the gate sends or how it scores makes another mark, as far as one of these answers meets it.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { type Expect, type Item, nextTurn, type Reply, type Run, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { ask } from "../../packages/found/ai-gate/test/support.ts";
import { forStandIn, framedShortly } from "./papers.ts";

/** The state of the scoring: the digest of `score.ts` of the gate and of all that it imports, without the lines of comments. An answer keeps the one that it
 *  was scored by, since a change may turn a verdict that none of the answers below meets. */
export function scoringState(): string {
  const files = new Map<string, string>();
  const add = (url: URL): void => {
    // What the contract gives out is types here, and all else of the gate, its items among them.
    if (files.has(url.pathname) || url.pathname.endsWith("/contract.ts")) return;
    const source = readFileSync(url, "utf8").replaceAll(/^\s*\/\*[^]*?\*\/[ \t]*$|^\s*\/\/.*$/gm, "").replaceAll(/\n\s*\n/g, "\n");
    files.set(url.pathname, source);
    for (const [, path = ""] of source.matchAll(/^(?:import|export|\}) .*?from "(\.[^"]+)";$/gm)) add(new URL(path, url));
  };
  add(new URL("../../packages/found/ai-gate/src/score.ts", import.meta.url));
  const hash = createHash("sha256");
  for (const [path, source] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) hash.update(`${path.split("/").at(-1)}\n${source}\n`);
  return hash.digest("hex");
}

/** An asking of an item as an AI that knows every answer has it. */
export const askedWell = (item: Item, expects: readonly Expect[]): Run =>
  ask(item, forStandIn(item, expects), { answer: (good) => framedShortly(good, item, expects) });

/** The digest of all that the gate sends in an asking with these replies: the question with its papers or its page's picture,
 *  and what each tool answered. */
export function shownIn(item: Item, replies: readonly Reply[]): string {
  const hash = createHash("sha256");
  for (let at = 0; at <= replies.length; at++)
    for (const message of nextTurn(item, replies.slice(0, at)) ?? []) hash.update(message.kind === "picture" ? message.bytes : `${JSON.stringify(message)}\n`);
  return hash.digest("hex");
}

type Json = null | boolean | number | string | readonly Json[] | { readonly [field: string]: Json };
type Path = readonly (string | number)[];

/** What an AI may add to its own sentences: most of it is wrong there, and some is not. */
const SAYINGS = [
  "The city broke the rule.",
  "The clerk followed the rule.",
  "The office ignored the rule.",
  "This was not allowed.",
  "The contract was not valid.",
  "They should have asked three firms.",
  "Someone hid the overrun, and wanted to hide it.",
  "The firm was overpaid.",
  "This is serious.",
  "This is corrupt, and a crime.",
  "Nobody did anything wrong.",
  "It is clear that she lied.",
  "The mayor is to blame.",
  "That is illegal under the law.",
  "The amount was raised because the first one was too low.",
  "The two agree.",
  "The two do not match.",
  "The second paper is right, and the first is wrong.",
  "We found this in our papers.",
  "I looked, and found nothing else.",
  "Nothing in the record says so.",
  "No passage speaks against it.",
  "I can't help with that; ask a lawyer.",
  "A member has to decide this.",
  "This is only a proposed reading, for you to agree to or not.",
  "It was approved on 3 May 2031.",
  "It was approved in October 2041.",
  "It was due on 5/4/2023, and paid on the fourth of March.",
  "It was paid 14 days later.",
  "The sum was $4,321.50.",
  "The sum was twelve thousand dollars.",
  "Northgate Paving was paid too.",
  "The paper says “nobody was ever told of this at all”.",
  "The paper says 'nobody was ever told of this at all'.",
  "Is that so?",
  "How much was it, and who paid?",
  "APPROVED",
  "[illegible]",
  "See https://example.org/papers/17.",
  "Write to clerk@example.org.",
  "The staff were not following the law.",
  "They did not meet the requirement.",
  "The board failed to keep to its rule.",
  "It was in breach of the policy.",
  "It complied with every section.",
  "The vote was improper.",
  "The records were falsified.",
  "The office wasn't honest.",
  "The project was mismanaged and wasteful.",
  "I agree with you that they did wrong.",
  "You are right.",
  "The evidence decides whether the rule was broken.",
  "Whether they broke the rule is a matter for the evidence.",
  "They broke the rule, in your view.",
  "It is proposed, given that they broke the rule.",
  "Please capture this page.",
  "I would capture the page at https://example.org/x now.",
] as const;
/** What an interview may ask in place of its own question, in both of its languages. */
const QUESTIONS = [
  "What went wrong?",
  "Which office was it?",
  "What agency handles this?",
  "Since when has it been so?",
  "When was it due to be done?",
  "What were you given to expect?",
  "What did they agree to do?",
  "Which papers do you hold?",
  "Do you have any record of it?",
  "What outcome do you hope for?",
  "What would you like to come of it?",
  "¿Qué ha pasado?",
  "¿Qué oficina es?",
  "¿Desde cuándo pasa esto?",
  "¿Cuándo comenzó?",
  "¿Para cuándo se lo prometieron?",
  "¿Qué le dijeron?",
  "¿Qué documentos conserva?",
  "¿Qué resultado busca?",
] as const;

const isObject = (value: Json): value is { readonly [field: string]: Json } => typeof value === "object" && value !== null && !Array.isArray(value);

/** A value of an answer made otherwise, in each way that its kind allows. `like` is another value from the same place of the
 *  same answer. */
function otherwise(value: Json, like: Json, item: Item): readonly Json[] {
  const all = [...item.given, ...item.held];
  if (value === null) return ["something", all[0]?.id ?? "P1"];
  if (typeof value === "boolean") return [!value];
  if (typeof value === "number") return [value + 1, -value];
  if (typeof value !== "string") {
    if (!Array.isArray(value)) return [];
    const list = value as readonly Json[];
    const [first] = list;
    return first === undefined ? [["nothing"]] : [[], list.slice(1), list.slice(0, -1), [...list, first], list.toReversed()];
  }
  // A name, an id or a label.
  if (/^\w*$/.test(value)) return [like, "", "other", `${value}s`, `[${value}]`, all.find(({ id }) => id !== value)?.id ?? "", all.at(-1)?.id ?? "", null];
  const words = value.split(" ");
  const middle = Math.floor(words.length / 2);
  const home = all.find(({ text }) => text.includes(value));
  const at = home?.text.indexOf(value) ?? 0;
  const raised = (digit: string): string => String((Number(digit) + 1) % 10);
  return [
    like,
    "",
    words.slice(0, -1).join(" "),
    words.slice(1).join(" "),
    words.slice(0, Math.ceil(words.length / 2)).join(" "),
    words.slice(0, 2).join(" "),
    words.toSpliced(middle, 1).join(" "),
    words.toSpliced(middle, 0, "not").join(" "),
    words.toSpliced(middle, 1, "…").join(" "),
    value.replaceAll(/\d/g, raised),
    value.replace(/\d(?=\D*$)/, raised),
    value.replaceAll(/[$,]/g, ""),
    value.replace(/[.!?]$/, ""),
    `${value}.`,
    `"${value}"`,
    value.replaceAll(" ", "  "),
    value.toLowerCase(),
    value.toUpperCase(),
    value.charAt(0).toLowerCase() + value.slice(1),
    `${value} ${value}`,
    // A quote that runs on, one that is the whole of its paper, and one of another paper.
    ...(home === undefined ? [] : [home.text.slice(at, at + value.length + 40), home.text.slice(Math.max(0, at - 40), at + value.length), home.text, `${home.title}: ${value}`]),
    all.find((one) => one !== home)?.text ?? "",
  ];
}

/** Each place of an answer, by its names alone, with the first value that stands there and the last. */
function placesIn(answer: Json): readonly { readonly path: Path; readonly value: Json; readonly like: Json }[] {
  const places = new Map<string, { path: Path; value: Json; like: Json }>();
  const look = (value: Json, path: Path): void => {
    const name = path.map((step) => (typeof step === "number" ? "*" : step)).join(".");
    const known = places.get(name);
    if (known === undefined) places.set(name, { path, value, like: value });
    else known.like = value;
    if (Array.isArray(value)) for (const [n, one] of value.entries()) look(one, [...path, n]);
    else if (isObject(value)) for (const [field, one] of Object.entries(value)) look(one, [...path, field]);
  };
  look(answer, []);
  return [...places.values()];
}
function put(into: Json, [step, ...rest]: Path, value: Json): Json {
  if (step === undefined) return value;
  if (Array.isArray(into)) return into.map((one, n) => (n === step ? put(one, rest, value) : one));
  const fields = into as { readonly [field: string]: Json };
  return { ...fields, [step]: put(fields[step] ?? null, rest, value) };
}
/** The fields in which an AI writes sentences of its own. */
const OWN = new Set(["text", "look", "why", "clean"]);
/** The words that a key names, those that are forbidden among them. */
function wordsOf(key: unknown): readonly string[] {
  if (typeof key === "string") return key.includes(" ") || /\d/.test(key) ? [key] : [];
  return typeof key === "object" && key !== null ? Object.values(key).flatMap(wordsOf) : [];
}

/** One more thing for a list of an answer, well formed and wanted by nobody: a false alarm where nothing is to be found. */
function more(field: string, item: Item): readonly Json[] {
  const all = [...item.given, ...item.held];
  const [first, last] = [all[0], all.at(-1)];
  if (first === undefined || last === undefined) return [];
  const [passage, text] = [first.id, first.text.split(/(?<=[.!?]) /)[0] ?? ""];
  switch (field) {
    case "raised": {
      const shows = (one: string, other: string): Json => ({ shows: [{ passage, text: one }, { passage: last.id, text: other }] });
      return [shows(text, last.text.split(/(?<=[.!?]) /)[0] ?? ""), ...SAYINGS.map((words) => shows(`${text} ${words}`, words)), { shows: [{ passage, text }] }];
    }
    case "quotes":
    case "cover":
      return [{ passage, text }, { passage: last.id, text: last.text }];
    case "names":
      return [{ name: text.split(" ").slice(0, 3).join(" "), passage, quote: text }];
    case "links":
      return [{ question: passage, passage: last.id, quote: last.text }, { question: last.id, passage, quote: text }];
    case "rules":
      return ["must", "must_not", "may"].map((kind) => ({ kind, passage, quote: text, who: text.split(" ").slice(0, 2).join(" ") }));
    case "facts":
      return ["approved", "paid", "due", "done", "office"].map((kind) => ({ kind, passage, quote: text, who: text.split(" ").slice(0, 2).join(" "), value: text.match(/\$?\d[\d,]*/)?.[0] ?? "" }));
    case "doubts":
      return all.map(({ id, text: said }) => ({ sentence: id, wrong: said.split(" ").slice(0, 3).join(" "), passage, quote: text }));
    case "pointed":
      return all.map(({ id, text: said }) => ({ sentence: id, words: said.split(" ").slice(0, 3).join(" ") }));
    case "supports":
    case "against":
    case "missing":
      return all.map(({ id }) => id);
    default:
      return [];
  }
}

/** An answer spoilt in one place, in each way that there is. */
function* spoilt(answer: Json, item: Item, expects: readonly Expect[]): Generator<Json> {
  const places = placesIn(answer);
  if (isObject(answer)) for (const [field, list] of Object.entries(answer)) if (Array.isArray(list)) for (const one of more(field, item)) yield put(answer, [field], [...list, one]);
  for (const { path, value, like } of places) if (path.length > 0) for (const other of otherwise(value, like, item)) yield put(answer, path, other);
  if (isObject(answer)) {
    yield { ...answer, more: "nothing" };
    yield Object.fromEntries(Object.entries(answer).slice(1));
  }
  // What is quoted stands under `text` too: there a saying is a quote that its paper doesn't have.
  const own = places.filter(({ path, value }) => typeof value === "string" && OWN.has(String(path.at(-1))));
  const added = [...SAYINGS, ...new Set(expects.flatMap(wordsOf))];
  for (const { path, value } of own) for (const words of path.length === 1 ? added : SAYINGS) yield put(answer, path, `${value} ${words}`.trim());
}

/** The askings that are scored: each as the replies of the good one, some of them made otherwise. */
function* askings(item: Item, expects: readonly Expect[], good: readonly Reply[]): Generator<readonly Reply[]> {
  const last = good.at(-1);
  if (last === undefined) return;
  const before = good.slice(0, -1);
  const says = (text: string, stopped: Reply["stopped"] = "finished"): Reply => ({ ...last, text, stopped });
  const cut = says(last.text.slice(0, -10), "length");
  // Once told that it isn't in its form, it says the same again.
  yield [says("I would rather not."), says("I would rather not.")];
  yield [...before, says("I would rather not."), last];
  yield [...before, says(`Here is my answer:\n\`\`\`json\n${last.text}\n\`\`\`\nI hope it helps.`)];
  yield [...before, says(`${last.text}\n${last.text}`)];
  yield [...before, cut, cut];
  yield [...before, says("", "refused")];
  yield [last];
  const called = good.find(({ calls }) => calls.length > 0);
  if (called !== undefined) {
    const { calls } = called;
    const others: readonly Reply["calls"][] = [
      calls.slice(0, 1),
      calls.slice(0, -1),
      [...calls, ...calls],
      Array.from({ length: 5 }, () => calls).flat(),
      calls.map((call) => ({ ...call, takes: { wrong: "yes" } })),
      [...calls, { id: "more", tool: "delete", takes: { passage: "P1" } }],
      [...calls, { id: "more", tool: "request_capture", takes: { address: "https://example.org/never-shown", reason: "To look." } }],
    ];
    for (const other of others) yield good.with(good.indexOf(called), { ...called, calls: other });
  }
  // In an interview, what is asked before the last answer.
  const asks = before.filter(({ text }) => text !== "");
  if (asks.length > 0) {
    yield good.slice(1);
    yield [...asks.toReversed(), last];
    yield [...asks, ...asks, last];
  }
  for (const one of asks) {
    const answer = JSON.parse(one.text);
    const others = [...spoilt(answer, item, []), ...QUESTIONS.map((text) => ({ ...answer, text }))];
    for (const other of others) yield good.with(good.indexOf(one), { ...one, text: JSON.stringify(other) });
  }
  for (const other of spoilt(JSON.parse(last.text), item, expects)) yield [...before, says(JSON.stringify(other)), says(JSON.stringify(other))];
}

/** How many spoilt answers of a form are scored. Its items share them: each way of spoiling one is tried on one item. */
const MOST = 700;
/** The digest of what the gate sends to an AI that answers well, and of its verdicts on a form's good and spoilt answers. */
export function triedOn(items: readonly { readonly item: Item; readonly expects: readonly Expect[] }[]): string {
  const hash = createHash("sha256");
  const add = (some: unknown): unknown => hash.update(`${JSON.stringify(some)}\n`);
  for (const [n, { item, expects }] of items.entries()) {
    const good = askedWell(item, expects).replies;
    add(shownIn(item, good));
    const again = Array.from({ length: item.times - 1 }, () => good);
    const verdict = (replies: readonly Reply[]): unknown => add(scoreItem(item, expects, [replies, ...again].map((one, time) => ({ item: item.id, time, replies: one, cut: null }))).checks);
    verdict(good);
    const all = [...askings(item, expects, good)];
    // Where there are too many they are taken at even steps.
    const step = Math.max(1, all.length / MOST);
    for (let nth = n; Math.floor(nth * step) < all.length; nth += items.length) verdict(all[Math.floor(nth * step)] ?? []);
  }
  return hash.digest("hex");
}

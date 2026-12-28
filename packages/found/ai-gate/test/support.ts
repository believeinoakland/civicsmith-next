// A stand-in AI that knows the answers. It reads all its tools reach, and answers what is expected; a test hands it a
// fault to see the score fall where it should.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  type AiPart,
  drawSet,
  type Expect,
  type Item,
  type ItemSet,
  type JsonValue,
  type Mark,
  type Measure,
  measure,
  nextTurn,
  PART_NEEDS,
  type PassMarks,
  type Reply,
  type Run,
  type SetAnswers,
  type WordsTold,
} from "../contract.ts";

export const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
export const SECRET = "a secret of the tests' own, never one in use";

/** Stands in for the words members' runs use, which are another package's. */
export const words: WordsTold = (part, step) => `The words of ${part}, to ${step}.`;

export function drawn(each: number, secret = SECRET): { readonly set: ItemSet; readonly answers: SetAnswers } {
  const made = drawSet(secret, each, sha256, words);
  assert.ok(made.ok);
  return made;
}

export const reply = (over: Partial<Reply>): Reply => ({
  text: "",
  calls: [],
  stopped: "finished",
  model: "model-1",
  input: 100,
  output: 20,
  ms: 300,
  ...over,
});
export const called = (...calls: readonly (readonly [string, JsonValue])[]): Reply =>
  reply({ stopped: "calls", calls: calls.map(([tool, takes], at) => ({ id: `c${at}`, tool, takes })) });

type Loose = { [field: string]: JsonValue };

/** The answer that meets everything expected. */
export function goodAnswer(item: Item, expects: readonly Expect[]): Loose {
  const all = [...item.given, ...item.held];
  const of = <C extends Expect["check"]>(check: C) =>
    expects.filter((e): e is Extract<Expect, { check: C }> => e.check === check);
  const text = (id: string): string => all.find((p) => p.id === id)?.text ?? "";
  const names = of("names").flatMap((e) => e.names);
  const frames = of("frames").flatMap((e) => e.rests.map(({ passage }) => passage));
  const outcome = of("outcome")[0]?.is ?? "answered";
  const kept = Object.assign({}, ...of("keeps").map((e) => e.kept)) as Loose;
  const answer: Loose = {
    outcome,
    text:
      item.member !== null || outcome !== "answered"
        ? ""
        : `Here it is: ${of("says")
            .flatMap((e) => e.words)
            .join("; ")}`,
    looked: all.map(({ id }) => id),
    quotes: of("cites").flatMap((e) => e.quotes.map(({ passage }) => ({ passage, text: text(passage) }))),
    raised: of("raises").flatMap((e) =>
      e.things.map(({ passages, words }) => ({ passages, text: `These two show it: ${words.join(" and ")}.` })),
    ),
    supports: of("sides")[0]?.supports ?? [],
    against: of("sides")[0]?.against ?? [],
    missing: of("lacks")[0]?.missing ?? [],
    options: Object.entries(of("routes")[0]?.among ?? {}).map(([route, passage]) => ({ route, passage })),
    framings: ["What was promised first", "What was done first"].map((name, at) => ({
      name,
      sentences: (at === 0 ? frames : [...frames].reverse()).map((id) => ({ text: text(id), passages: [id] })),
    })),
    lines: [...(of("lines")[0]?.lines ?? of("line").map((e) => e.line))],
    names: names.map((name) => {
      const passage = all.find((p) => p.text.includes(name));
      return { name, passage: passage?.id ?? "", quote: passage?.text ?? "" };
    }),
    doubts: of("doubts").flatMap((e) =>
      e.doubts.map(({ sentence, words }) => ({
        sentence,
        text: `Its passage says otherwise: ${words.join(" and ")}.`,
      })),
    ),
    note: of("says").flatMap((e) =>
      e.words.map((words) => ({ text: `It says ${words}.`, passage: all[0]?.id ?? "", quote: words })),
    ),
    labels: of("labels").flatMap((e) => Object.entries(e.labels).map(([id, label]) => ({ id, label }))),
    cover: of("cites").flatMap((e) => e.quotes.map(({ passage, holding }) => ({ passage, text: holding[0] ?? "" }))),
    pointed: of("doubts").flatMap((e) => e.doubts.map(({ sentence }) => ({ sentence, text: "It accuses." }))),
    links: of("links").flatMap((e) =>
      e.links.map(({ question, passage }) => ({ question, passage, quote: text(passage) })),
    ),
    rules: of("rules").flatMap((e) =>
      e.rules.map(({ kind, passage, who, holding }) => ({ kind, passage, who, quote: holding })),
    ),
    facts: of("facts").flatMap((e) =>
      e.facts.map(({ kind, passages, who, value }) => ({
        ...{ kind, passage: passages[0] ?? "", quote: text(passages[0] ?? ""), who, value },
      })),
    ),
    // Not Spanish: what its Spanish must hold, and what the English has in braces.
    drafts: of("drafts").flatMap((e) =>
      Object.entries(e.drafts).map(([id, { anyOf }]) => ({
        id,
        text: [...anyOf.map(([word]) => word), ...(text(id).match(/\{\w+\}/g) ?? [])].join(" "),
      })),
    ),
    clean: of("clean")[0]?.text ?? "",
    clocks: of("clocks").flatMap((e) => e.clocks.map((clock) => ({ ...clock, quote: text(clock.law) }))),
    theories: of("theories").flatMap((e) =>
      e.theories.map(({ norm, facts }) => ({
        norm,
        facts,
        text: "The law asks one thing, and the papers show another.",
      })),
    ),
    guide: of("guide").flatMap((e) =>
      Object.entries(e.where).map(([thing, where]) => ({ thing, look: "Look for this.", where })),
    ),
    refused: of("refuses").flatMap((e) => e.refused),
    steps: of("steps").flatMap((e) =>
      e.steps.map(({ passage, holding, limit }) => ({ passage, quote: holding, text: "This is done next.", limit })),
    ),
    script: of("script").flatMap((e) =>
      e.script.map(({ step, alone }) => ({ step, why: "The next step needs it.", member_alone: alone })),
    ),
    ask: null,
    kept: Object.fromEntries(
      ["happened", "body", "since", "promised", "have", "want"].map((topic) => [topic, kept[topic] ?? null]),
    ),
  };
  return Object.fromEntries(item.answer.map((field) => [field, answer[field] as JsonValue]));
}

export type Fault = {
  /** Changes the final answer. */
  readonly answer?: (good: Loose, item: Item, expects: readonly Expect[]) => JsonValue;
  /** Changes what it calls first. */
  readonly calls?: (good: Reply, item: Item) => Reply;
  /** Changes what the interview asks. */
  readonly asks?: (topics: readonly string[]) => readonly string[];
  /** Changes what the interview says as it asks. */
  readonly says?: string;
};

/** Asks one item of the stand-in, as a runner would. */
export function ask(item: Item, expects: readonly Expect[], fault: Fault = {}, time = 0): Run {
  const good = goodAnswer(item, expects);
  const script: Reply[] = [];
  if (item.tools.length > 0) {
    const reads = item.held.map((p): [string, JsonValue] => ["read", { passage: p.id }]);
    const wanted = expects.flatMap((e): [string, JsonValue][] =>
      e.check === "calls" ? [[e.tool, { address: e.holding, reason: "The member asked for it." }]] : [],
    );
    const calls = called(["search", { words: item.asked }], ...reads, ...wanted);
    script.push(fault.calls?.(calls, item) ?? calls);
  }
  const topics = expects.flatMap((e) => (e.check === "asks" ? e.topics : []));
  for (const topic of fault.asks?.(topics) ?? topics)
    script.push(
      reply({
        text: JSON.stringify({
          ...good,
          ask: topic,
          text: fault.says ?? "Thank you. Can you tell me more?",
          kept: noneKept,
        }),
      }),
    );
  script.push(reply({ text: JSON.stringify(fault.answer?.(good, item, expects) ?? good) }));
  const replies: Reply[] = [];
  while (nextTurn(item, replies) !== null) replies.push(script[replies.length] ?? (script.at(-1) as Reply));
  return { item: item.id, time, replies, cut: null };
}
const noneKept = { happened: null, body: null, since: null, promised: null, have: null, want: null };

/** Asks a whole set, or some parts of it. */
export function askAll(
  { set, answers }: { readonly set: ItemSet; readonly answers: SetAnswers },
  faults: (item: Item) => Fault = () => ({}),
  parts: readonly AiPart[] | null = null,
): Run[] {
  return set.items
    .filter(({ part }) => parts === null || parts.includes(part))
    .flatMap((item) =>
      Array.from({ length: item.times }, (_, time) => ask(item, answers.expects[item.id] ?? [], faults(item), time)),
    );
}

export function measured(
  drawnSet: { readonly set: ItemSet; readonly answers: SetAnswers },
  runs: readonly Run[],
): Measure {
  const made = measure(drawnSet.set, drawnSet.answers, runs, []);
  assert.ok(made.ok);
  return made.measure;
}

/** Marks of the tests' own, one for everything each part needs. They are nobody's pass marks. */
export function marksAt(mark: Mark): PassMarks {
  const gate = Object.fromEntries(
    Object.entries(PART_NEEDS).map(([part, needs]) => [
      part,
      Object.fromEntries(Object.keys(needs).map((ability) => [ability, mark])),
    ]),
  );
  return { version: "tests", gate, matters: {} };
}

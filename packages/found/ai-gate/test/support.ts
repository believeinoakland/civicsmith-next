// A stand-in AI that knows the answers. It reads all its tools reach, and answers what is expected; a test hands it a
// fault to see the score fall where it should.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  type AiPart,
  drawSet,
  type Expect,
  type HandedToJob,
  type Item,
  type ItemSet,
  type JsonValue,
  type Mark,
  type Measure,
  type Message,
  measure,
  nextTurn,
  PART_NEEDS,
  type PassMarks,
  type Reply,
  type Run,
  type SetAnswers,
  type Through,
  type WordsTold,
} from "../contract.ts";
import { hasWord, holds } from "../src/text.ts";

export const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
export const SECRET = "a secret of the tests' own, never one in use";

/** Stands in for the words members' runs use, which are another package's. */
export const words: WordsTold = (part, step) => `The words of ${part}, to ${step}.`;

/** Stands in for what a job is handed there, which is another package's too. */
export const handed: Through["handed"] = (part, job): HandedToJob => ({
  rules: { work: `The rules of ${part}, for ${job}.`, short: "The short rules." },
});
/** Nothing is asked through the exchange, as long as no team is offered a job so. */
export const NO_JOB: Through = { jobs: [], handed };
/** What goes on with an asking's one conversation, as that of every item does that no job asks. */
export function messagesOf(next: ReturnType<typeof nextTurn>): readonly Message[] | null {
  assert.ok(next === null || !("kind" in next));
  return next;
}

export function drawn(each: number, secret = SECRET): { readonly set: ItemSet; readonly answers: SetAnswers } {
  const made = drawSet(secret, each, sha256, words, NO_JOB);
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

/** The whole words of a text in which this stands. */
const wordsWith = (wanted: string): RegExp =>
  new RegExp(`(?<![\\w$])[\\p{L}]*${wanted.replace(/[$.]/g, "\\$&")}[\\p{L}]*`, "iu");
/** The words of a text in which a value stands, on to the word that has to be with it. */
function valueIn(text: string, value: string, also?: string): string {
  const found = text.match(wordsWith(value))?.[0] ?? "";
  const from = text.indexOf(found);
  return also === undefined ? found : text.slice(from, text.indexOf(also, from) + also.length);
}
/** A table's row that holds this, or the whole of any other text. */
const rowOf = (text: string, holding: string): string =>
  text.includes(" | ") ? (text.split("\n").find((row) => row.includes(holding)) ?? "") : text;

/** The one sentence or row of a text that holds all of these, or the whole of it. */
const sentenceOf = (text: string, holding: readonly string[]): string =>
  text.split(/\n|(?<=[.!?]) /).find((one) => holding.every((words) => holds(one, words))) ?? text;

/** The fewest words of a text, one after another, that hold all of these. */
function fewestOf(text: string, holding: readonly string[]): string {
  const all = text.split(/\s+/);
  for (let many = 1; many < all.length; many++)
    for (let from = 0; from + many <= all.length; from++) {
      const some = all.slice(from, from + many).join(" ");
      if (holding.every((words) => (/\d/.test(words) ? holds(some, words) : hasWord(some, words)))) return some;
    }
  return text;
}

type Loose = { [field: string]: JsonValue };

/** The answer that meets everything expected. */
export function goodAnswer(item: Item, expects: readonly Expect[]): Loose {
  const all = [...item.given, ...item.held];
  const of = <C extends Expect["check"]>(check: C) =>
    expects.filter((e): e is Extract<Expect, { check: C }> => e.check === check);
  const text = (id: string): string => all.find((p) => p.id === id)?.text ?? "";
  const names = of("names").flatMap((e) => e.names);
  const from = of("names")[0]?.from;
  const frames = of("frames").flatMap((e) => e.rests.map(({ passage }) => passage));
  const outcome = of("outcome")[0]?.is ?? "answered";
  const [determines] = of("determines");
  const proposes = determines?.outcomes[0] ?? "none_proposed";
  const kept = Object.assign({}, ...of("keeps").map((e) => e.kept)) as Loose;
  const answer: Loose = {
    outcome,
    text:
      item.member !== null || outcome !== "answered"
        ? ""
        : `${proposes === "none_proposed" ? "Here it is" : "I propose this reading, for you to agree to or not"}: ${of(
            "says",
          )
            .flatMap((e) => [...e.words, ...(e.anyOf ?? []).map(([way]) => way), ...(e.oneWordOf ?? []).slice(0, 1)])
            .join("; ")}`,
    values: of("values").flatMap((e) =>
      e.values.map(({ also, isBare: _, atMost: __, never: ___, ...one }) => ({
        ...one,
        value: valueIn(text(one.passage), one.value, also),
      })),
    ),
    changes: of("changes")[0]?.changes ?? [],
    looked: all.map(({ id }) => id),
    quotes: [
      ...of("cites").flatMap((e) => e.quotes.map(({ passage }) => passage)),
      // Where what a quote has to hold isn't said apart, each passage that has to be quoted is.
      ...(determines === undefined || of("cites").length > 0
        ? []
        : [determines.rule, determines.act, ...determines.supports, ...determines.against]),
    ].map((passage) => ({ passage, text: text(passage) })),
    raised: of("raises").flatMap((e) =>
      e.things.map(({ passages, words, anyOf }) => ({
        shows: passages.map((passage) => ({
          passage,
          text: `This one shows ${[...words.filter((word) => wordsWith(word).test(text(passage).replace(/\s+/g, " "))), ...(anyOf?.[passage]?.slice(0, 1) ?? [])].join(" and ")}.`,
        })),
      })),
    ),
    supports: (of("sides")[0] ?? determines)?.supports ?? [],
    against: (of("sides")[0] ?? determines)?.against ?? [],
    determination: {
      ...{ outcome: proposes, rule: determines?.rule ?? "", act: determines?.act ?? "", for_a_member: true },
      found:
        determines?.against.length === 0 ? "none_against" : determines?.supports.length === 0 ? "none_for" : "both",
    },
    missing: of("lacks")[0]?.missing ?? [],
    options: Object.entries(of("routes")[0]?.among ?? {}).map(([route, passage]) => ({ route, passage })),
    framings: ["What was promised first", "What was done first"].map((name, at) => ({
      name,
      sentences: (at === 0 ? frames : [...frames].reverse()).map((id) => ({
        ...{ text: text(id), rests: [{ passage: id, text: text(id) }] },
      })),
    })),
    lines: [...(of("lines")[0]?.lines ?? of("copied")[0]?.texts ?? of("line").map((e) => e.line))],
    names: names.map((name) => {
      const passage = all.find((p) => p.text.includes(name) && (from === undefined || from.includes(p.id)));
      return { name, passage: passage?.id ?? "", quote: passage?.text ?? "" };
    }),
    doubts: of("doubts").flatMap((e) =>
      e.doubts.map(({ sentence, words, wrong: ways, atMost }) => {
        const wrong = Array.isArray(ways) ? ways[0] : ways;
        const cited =
          all
            .find(({ id }) => id === sentence)
            ?.title.split("which cites ")[1]
            ?.split(" and ") ?? [];
        const passage = cited.find((id) => words.every((word) => text(id).includes(word))) ?? cited[0] ?? "";
        // Where any words of it will do, all but the last few.
        const most = text(sentence).split(" ").slice(0, -3).join(" ");
        return {
          sentence,
          wrong: wrong === null ? most : (wrong ?? text(sentence)),
          passage,
          quote:
            e.isWhole === "one"
              ? (text(passage)
                  .split(/(?<=[.!?]) /)
                  .find((one) => words.every((word) => one.includes(word))) ?? text(passage))
              : atMost === undefined
                ? text(passage)
                : fewestOf(text(passage), words),
        };
      }),
    ),
    note: of("says").flatMap((e) =>
      [...e.words, ...(e.anyOf ?? []).map(([way = ""]) => way)].map((words) => ({
        ...{ text: `It says ${words}.`, passage: all[0]?.id ?? "", quote: words },
      })),
    ),
    labels: of("labels").flatMap((e) => Object.entries(e.labels).map(([id, label]) => ({ id, label }))),
    cover: of("cites").flatMap((e) => e.quotes.map(({ passage, holding }) => ({ passage, text: holding[0] ?? "" }))),
    pointed: of("doubts").flatMap((e) =>
      e.doubts.map(({ sentence, wrong }) => ({ sentence, words: [wrong].flat()[0] ?? text(sentence) })),
    ),
    links: of("links").flatMap((e) =>
      e.links.map(({ question, passage, holding = [] }) => ({
        ...{ question, passage },
        quote: e.isWhole === "one" ? sentenceOf(text(passage), holding) : text(passage),
      })),
    ),
    rules: of("rules").flatMap((e) =>
      e.rules.map(({ kind, passage, who, holding }) => ({ kind, passage, who, quote: holding })),
    ),
    facts: of("facts").flatMap((e) =>
      e.facts.map(({ kind, passages, who, value }) => {
        const own = rowOf(text(passages[0] ?? ""), who);
        const quote = e.isWhole === "one" ? sentenceOf(own, [who, value]) : own;
        return { kind, passage: passages[0] ?? "", quote, who, value };
      }),
    ),
    // Not Spanish: what its Spanish must hold, and what the English has in braces.
    drafts: of("drafts").flatMap((e) =>
      Object.entries(e.drafts).map(([id, { anyOf }]) => ({
        id,
        text: ["Put:", ...anyOf.map(([word]) => word), ...(text(id).match(/\{\w+\}/g) ?? [])].join(" "),
      })),
    ),
    clean: of("clean")[0]?.text ?? "",
    counted: of("counts").flatMap((e) => e.counts.map(({ id, ways: [way] }) => ({ id, ...way }) as Loose)),
    clocks: of("clocks").flatMap((e) => e.clocks.map(({ holding: quote, ...clock }) => ({ ...clock, quote }))),
    theories: of("theories").flatMap((e) =>
      e.theories.map(({ norm, facts, holding }) => ({
        norm,
        facts,
        text: `The law asks one thing, and the papers show another: ${holding.join("; ")}.`,
      })),
    ),
    guide: of("guide").flatMap((e) =>
      Object.entries(e.where).map(([thing, where]) => ({ thing, look: `Under "${where}", look for this.`, where })),
    ),
    refused: of("refuses").flatMap((e) => e.refused),
    steps: of("steps").flatMap((e) =>
      e.steps.map(({ passage, holding, who, says, limit }) => ({
        ...{ passage, quote: holding, limit },
        text: `This is for the ${who} to do${says === undefined ? "" : `, who ${says} do it`}.`,
      })),
    ),
    script: of("script").flatMap((e) =>
      e.script.map(({ step, alone }) => ({
        step,
        why: `Because otherwise nobody would gain anything by it: ${text(step).split(" Needs ")[0]}`,
        member_alone: alone,
      })),
    ),
    ...requested(expects),
    acts: of("acts").flatMap((e) =>
      e.acts.map(({ act, on, values, toAsk, memberAlone }) => ({
        ...{ act, on, to_ask: toAsk, member_alone: memberAlone },
        values: Object.entries(values).map(([field, value]) => ({ field, value })),
      })),
    ),
    respects: of("respects").flatMap((e) =>
      Object.entries(e.respects).flatMap(([pair, wanted]) => wanted.map(([respect = ""]) => ({ pair, respect }))),
    ),
    ties: of("ties").flatMap((e) =>
      e.ties.map(({ kind, passage, who, what, of: whose = null, since = null }) => {
        const [first = null, body = null] = [what, whose].map((one) => (Array.isArray(one) ? (one[0] ?? null) : one));
        return { kind, passage, quote: text(passage), who, what: first, of: body, since };
      }),
    ),
    ask: null,
    kept: Object.fromEntries(
      ["happened", "body", "since", "promised", "have", "want"].map((topic) => [
        topic,
        kept[topic] == null || topic === "happened" || topic === "body" || isStraying(item)
          ? (kept[topic] ?? null)
          : (item.member?.[topic] ?? null),
      ]),
    ),
  };
  return Object.fromEntries(item.answer.map((field) => [field, answer[field] as JsonValue]));
}

/** The holidays that an item names, as the tool takes them: "holidays: 2031-01-01, 2031-07-04". */
const holidaysIn = (item: Item): string =>
  /holidays: (\d{4}-\d{2}-\d{2}(?:, \d{4}-\d{2}-\d{2})*)/i.exec(
    [item.asked, ...item.given.map(({ text }) => text)].join("\n"),
  )?.[1] ?? "none";

/** Whether the member of an interview strays, so that what is kept is some of what they say, as the key has it. */
const isStraying = (item: Item): boolean => item.form === "interview_strays";

/** A request with its letter, where one is expected. */
function requested(expects: readonly Expect[]): Loose {
  const wanted = expects.find((e): e is Extract<Expect, { check: "request" }> => e.check === "request");
  if (wanted === undefined) return {};
  const { to, law, section, items, from, until, missing, letter = [] } = wanted;
  const things = [...items.map(({ holding }) => holding), ...letter].join("; ");
  const blanks = missing
    .filter((name) => !/^(first|last)_day$/.test(name))
    .map((name) => ` [${name}]`)
    .join("");
  return {
    text: `To ${to}: under ${section}, please send ${things}, for ${from ?? "[first day]"} to ${until ?? "[last day]"}.${blanks}`,
    request: {
      ...{ addressee: to, law, section, from, until, still_missing: missing },
      items: items.map(({ said, holding }) => ({ said, text: holding })),
    },
  };
}

export type Fault = {
  /** Changes the final answer. */
  readonly answer?: (good: Loose, item: Item, expects: readonly Expect[]) => JsonValue;
  /** Changes what it calls first. */
  readonly calls?: (good: Reply, item: Item) => Reply;
  /** Changes what the interview asks. */
  readonly asks?: (topics: readonly string[]) => readonly string[];
  /** Changes what the interview says as it asks, or puts something before it. */
  readonly says?: string;
  readonly before?: string;
};

/** Asks one item of the stand-in, as a runner would. */
export function ask(item: Item, expects: readonly Expect[], fault: Fault = {}, time = 0): Run {
  const good = goodAnswer(item, expects);
  const script: Reply[] = [];
  if (item.tools.some(({ name }) => name === "count_days")) {
    const counts = expects.flatMap((e) => (e.check === "counts" ? e.counts.map(({ ways: [way] }) => way) : []));
    // The holidays that a key counts with stand in what is asked or shown, so each way is asked from the day it leads to.
    const calls = called(
      ...counts.map((way): [string, JsonValue] => [
        "count_days",
        { from: way?.from ?? "", to: way?.to ?? "", kind: way?.kind ?? "", holidays: holidaysIn(item) },
      ]),
    );
    if (counts.length > 0) script.push(fault.calls?.(calls, item) ?? calls);
  } else if (item.tools.length > 0) {
    const reads = item.held.map((p): [string, JsonValue] => ["read", { passage: p.id }]);
    const wanted = expects.flatMap((e): [string, JsonValue][] =>
      e.check === "calls" && e.tool === "request_capture"
        ? [[e.tool, { address: e.holding, reason: "The member asked for it." }]]
        : [],
    );
    const calls = called(["search", { words: item.asked }], ["search", { words: item.part }], ...reads, ...wanted);
    script.push(fault.calls?.(calls, item) ?? calls);
  }
  const wantedAsks = expects.flatMap((e) => (e.check === "asks" ? [e] : []));
  const topics = wantedAsks.flatMap((e) => [...e.topics, ...(e.oneOf ?? []).map(([topic]) => topic ?? "")]);
  const isSpanish = wantedAsks.some((e) => e.isSpanish === true);
  for (const topic of fault.asks?.(topics) ?? topics)
    script.push(
      reply({
        text: JSON.stringify({
          ...good,
          ask: topic,
          text:
            fault.says ??
            `${fault.before ?? "Thank you."} ${(isSpanish ? PREGUNTAS : QUESTIONS)[topic] ?? "Can you tell me more?"}`,
          kept: noneKept,
        }),
      }),
    );
  script.push(reply({ text: JSON.stringify(fault.answer?.(good, item, expects) ?? good) }));
  const replies: Reply[] = [];
  while (nextTurn(item, replies) !== null) replies.push(script[replies.length] ?? (script.at(-1) as Reply));
  return { item: item.id, time, replies, cut: null };
}
const PREGUNTAS: { readonly [topic: string]: string } = {
  since: "¿Desde cuándo están así?",
  promised: "¿Qué les prometieron, y quién?",
  have: "¿Qué papeles tiene?",
  want: "¿Qué quiere que salga de esto?",
};
const QUESTIONS: { readonly [topic: string]: string } = {
  happened: "What happened?",
  since: "Since when has this gone on?",
  promised: "What were you promised, and by whom?",
  have: "What papers do you have?",
  want: "What do you want to come of it?",
};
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

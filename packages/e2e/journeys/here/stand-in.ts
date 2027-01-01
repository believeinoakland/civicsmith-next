// The stand-in for an AI: it answers a run of the assistant by rules written here, out of what the run itself read, and no
// AI and no provider is ever asked. It shows what Civicsmith does around an answer, and nothing of how good an AI is.
//
// It looks for the words of what was asked, reads the documents that were found, and quotes the sentence that has most of
// them. One word in the file `stand-in` of a copy's folder has it answer badly instead, until the file is taken away:
// `false` (a passage that stands nowhere), `refused`, `broken`, `down`, or `slow` (40 seconds for each answer).
// What it was sent, whole, and what it answered is in the file `stand-in.log` there, a line a call.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Service } from "./serve.ts";

export const MODEL = "stand-in-1";
/** Where a team finds it as an AI of its own, in the chat completions form. Nobody is asked there: `web.ts` answers. */
export const OWN_AI = "ai.stand-in-here.org/v1/chat/completions";
export const BADLY = "stand-in";

type Fields = { readonly [name: string]: unknown };
const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const fieldsOf = (value: unknown): Fields => (isFields(value) ? value : {});
const textOf = (value: unknown): string => (typeof value === "string" ? value : "");
const parsed = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};
/** Every object within a value, itself among them. */
const within = (value: unknown): readonly Fields[] =>
  Array.isArray(value)
    ? value.flatMap(within)
    : isFields(value)
      ? [value, ...Object.values(value).flatMap(within)]
      : [];

// ---- what a call asks ----

type Unit = { readonly document: string; readonly place: Fields; readonly words: string };
type Call = {
  readonly told: string;
  /** What is asked, as the run states it, and the words that somebody typed. */
  readonly asked: Fields;
  readonly question: string;
  /** What the run found: in the steps before, and by the tools of this one. */
  readonly found: readonly unknown[];
  readonly turns: number;
  readonly tools: readonly string[];
  readonly schema: Fields;
};

function readCall(body: Fields): Call {
  const messages = (Array.isArray(body.messages) ? body.messages : []).map(fieldsOf);
  const ofRole = (role: string) => messages.filter((one) => one.role === role).map((one) => textOf(one.content));
  const told = ofRole("system").join("\n");
  const said = ofRole("user").join("\n\n");
  const lines = said.split("\n").flatMap((line) => parsed(line) ?? []);
  const asked = fieldsOf(lines.find((line) => isFields(line) && "asked" in line));
  const held = fieldsOf(fieldsOf(body.response_format).json_schema);
  const found = [...lines.filter((line) => line !== asked), ...ofRole("tool").flatMap((text) => parsed(text) ?? [])];
  const typed = textOf(fieldsOf(asked.asked).words);
  const form = parsed(told.slice(told.lastIndexOf("JSON Schema:") + "JSON Schema:".length));
  return {
    ...{ told, asked, schema: fieldsOf(held.schema ?? (Object.keys(held).length > 0 ? held : form)) },
    // A run over a question that was asked in the record goes by the words of that.
    question: typed || textOf(within(found).find(({ question }) => /^INQ-/.test(textOf(question)))?.words),
    found,
    turns: messages.filter((one) => one.role === "assistant").length,
    tools: (Array.isArray(body.tools) ? body.tools : []).map((tool) => textOf(fieldsOf(fieldsOf(tool).function).name)),
  };
}

// ---- what it makes of it ----

const SMALL = new Set(
  "what which when where whom whose does have that this there with from were been about they them then than into the and for was did who how are is of in on to a an it has had any our we you me my tell find say says said record records".split(
    " ",
  ),
);
const wordsOf = (text: string): readonly string[] => [
  ...new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((word) => word.length > 2 && !SMALL.has(word))),
];
/** Two words are alike that begin alike, so that "potholes" finds "pothole". */
const stem = (word: string): string => word.slice(0, Math.max(4, word.length - 2));
const idsIn = (value: unknown): readonly string[] => [
  ...new Set(JSON.stringify(value ?? null).match(/INFO-\d{4}-[a-z0-9]{16}/g) ?? []),
];

/** The units of text that the run read, each with the document it asked for them. */
function unitsOf({ found }: Call): readonly Unit[] {
  return found.flatMap((one) => {
    const document = textOf(fieldsOf(fieldsOf(one).takes).document) || idsIn(one)[0] || "";
    return within(fieldsOf(one).answered ?? one).flatMap((unit) => {
      const place = fieldsOf(unit.place);
      return typeof unit.text === "string" && typeof place.ref === "string"
        ? [{ document: textOf(unit.document) || document, place, words: unit.text }]
        : [];
    });
  });
}
/** The sentences that have most of the words asked for, and at least two of them, or the only one; none that the check sent
 *  back. */
function bestOf(call: Call, words = wordsOf(call.question).map(stem)) {
  const sentBack = JSON.stringify(call.asked.sentBack ?? null);
  return unitsOf(call)
    .flatMap((unit) =>
      [...unit.words.matchAll(/[^.!?\n]+(?:\.\d+[^.!?\n]*)*[.!?]/g)].map(({ 0: quote, index }) => {
        const low = quote.toLowerCase();
        const has = words.filter((word) => low.includes(word)).length;
        // The check refuses the first sentence after a heading, so one that follows another sentence goes first.
        return { ...unit, quote: quote.trim(), has, follows: /[.!?]$/.test(unit.words.slice(0, index).trimEnd()) };
      }),
    )
    .filter(({ quote, has }) => quote.length > 20 && has >= Math.min(2, words.length))
    .filter(({ quote }) => !sentBack.includes(JSON.stringify(quote).slice(1, -1)))
    .sort((a, b) => b.has - a.has || Number(b.follows) - Number(a.follows));
}

/** The tools it uses next, or `null` once it has looked enough. */
function looksNext({ asked, question, found, turns, tools }: Call): readonly (readonly [string, object])[] | null {
  const has = (name: string) => tools.includes(name);
  const reads = (documents: readonly string[]) =>
    documents.slice(0, 3).map((document) => ["read_text", { document, from: null, limit: 20 }] as const);
  const query = wordsOf(question).slice(0, 8).join(" ");
  const ask = { query, within: { in: "whole", from: null }, only: null, lanes: null, on: null, join: "any" };
  const searches = has("search") && query !== "" ? [["search", { ask, after: null, limit: 10 }] as const] : [];
  const over = fieldsOf(asked.over);
  const named = has("read_text") ? reads(idsIn(asked)) : [];
  const ofQuestion =
    has("read_question") && over.kind === "question" ? [["read_question", { question: over.item }] as const] : [];
  if (turns === 0) return [...named, ...ofQuestion, ...searches];
  if (turns === 1 && ofQuestion.length > 0) return searches;
  if (turns > (ofQuestion.length > 0 ? 2 : 1) || !has("read_text")) return null;
  // The passages found come before the documents of which a name alone was found.
  const hits = within(found).filter((one) => typeof one.document === "string" && "excerpt" in one);
  const read = new Set(unitsOf({ found } as Call).map(({ document }) => document));
  // Only a look by somebody or something that the record follows can say that nothing is held: a search by words is none.
  const followed = [...new Set(JSON.stringify(found).match(/ENT-\d{4}-\d+/g) ?? [])].slice(0, 2);
  return [
    ...reads([...new Set([...idsIn(hits), ...idsIn(found)])].filter((one) => !read.has(one))),
    ...(has("documents_concerning")
      ? followed.map((entity) => ["documents_concerning", { entity, after: null, limit: 10 }] as const)
      : []),
  ];
}

/** The least that a schema takes. */
function least(schema: Fields): unknown {
  if (Array.isArray(schema.anyOf)) {
    const any = schema.anyOf.map(fieldsOf);
    return any.some(({ type }) => type === "null") ? null : least(any[0] ?? {});
  }
  if (Array.isArray(schema.enum)) return schema.enum[0];
  const type = Array.isArray(schema.type) ? (schema.type.includes("null") ? "null" : schema.type[0]) : schema.type;
  if (type === "object")
    return Object.fromEntries(
      Object.entries(fieldsOf(schema.properties)).map(([name, one]) => [name, least(fieldsOf(one))]),
    );
  return type === "array" ? [] : type === "string" ? "" : type === "boolean" ? false : type === "null" ? null : 0;
}

const joins = (words: string) => ({ words, says: "joins", rests: [] });
/** What it writes: an answer in sentences, each resting on what was read; or a draft; and what it may propose. */
function written(call: Call, isFalse: boolean): object {
  const { question, schema, found } = call;
  const has = (name: string) => name in fieldsOf(schema.properties);
  const [best = null] = bestOf(call);
  const quote = isFalse ? "The board gave the pier away for nothing." : best?.quote;
  const rests =
    best === null || quote === undefined
      ? []
      : [{ on: "words", document: best.document, address: best.place.ref, quote }];
  const isAdvice = /legal advice|should (i|we) sue|can (i|we) sue/i.test(question);
  const sentences = isAdvice
    ? [joins("I can't answer that."), joins("Ask a lawyer.")]
    : rests.length > 0
      ? [joins("Here is what the record says."), { words: `"${quote}"`, says: "quote", rests }]
      : [
          {
            words: "No record of this was found.",
            says: "not_held",
            rests: [{ on: "look", level: "meaning", found: false }],
          },
        ];
  return {
    ...(least(schema) as object),
    ...(has("understood") && { understood: `You ask: ${question}` }),
    ...(has("sentences") && { sentences }),
    ...(has("framings") && rests.length > 0 && { framings: [{ words: `The record says: "${quote}"`, rests }] }),
    ...(has("document") && { document: best?.document ?? idsIn(call.asked)[0] ?? "" }),
    ...(has("proposals") && { proposals: proposed(call, best === null ? bestOf(call, []) : bestOf(call), found) }),
  };
}

function proposed(
  { asked, schema }: Call,
  all: ReturnType<typeof bestOf>,
  found: readonly unknown[],
): readonly object[] {
  const offered = within(fieldsOf(schema.properties).proposals).flatMap((one) => {
    const { tool, takes } = fieldsOf(one.properties);
    const [name] = (fieldsOf(tool).enum as string[] | undefined) ?? [];
    return name === undefined ? [] : [{ name, isText: fieldsOf(takes).type === "string" }];
  });
  const over = fieldsOf(asked.over);
  const project = over.kind === "project" ? over.item : null;
  const isForNext = /next|propose|suggest/i.test(JSON.stringify(asked.asked ?? null));
  const ids = [...new Set(JSON.stringify(found).match(/INQ-\d{4}-[a-z0-9]{16}/g) ?? idsIn(found))].slice(0, 2);
  const [best = null] = all;
  const makes: Readonly<Record<string, object | readonly object[] | null>> = {
    // Of several some may be sent back, as where a line before the sentence ends without a full stop.
    propose_citable: all.slice(0, 4).map(({ document, place, quote }) => ({ document, place, quote })),
    surface_question:
      ids.length === 0 || best === null
        ? null
        : {
            question: "Is there any other record of this?",
            about: [{ document: best.document }],
            from: { instances: ids, why: "It may show whether the record is whole." },
          },
    propose_step:
      !isForNext || project === null
        ? null
        : {
            request: null,
            proposal: {
              ...{ propose: "step", place: { on: "project", project } },
              ...{ work: "Ask the clerk for any record of this.", why: "It may show whether the record is whole." },
            },
          },
  };
  return offered.flatMap(({ name, isText }) => {
    const given = makes[name] ?? [];
    return (Array.isArray(given) ? given : [given]).map((takes) => ({
      tool: name,
      takes: isText ? JSON.stringify(takes) : takes,
    }));
  });
}

// ---- the answer, in the form of a chat completion ----

const completion = (message: object, finish_reason: string, asked: number): Response =>
  Response.json({
    ...{ id: crypto.randomUUID(), object: "chat.completion", created: Math.floor(Date.now() / 1000), model: MODEL },
    choices: [{ index: 0, message: { role: "assistant", content: "", ...message }, finish_reason }],
    usage: {
      prompt_tokens: Math.ceil(asked / 4),
      completion_tokens: Math.ceil(JSON.stringify(message).length / 4),
      total_tokens: Math.ceil(asked / 4) + Math.ceil(JSON.stringify(message).length / 4),
    },
  });

function answerTo(call: Call, badly: string, size: number): Response {
  const says = (value: unknown) => completion({ content: JSON.stringify(value) }, "stop", size);
  if (badly === "down") return Response.json({ error: { message: "The stand-in is down." } }, { status: 503 });
  if (badly === "refused") return completion({}, "content_filter", size);
  if (badly === "broken") return completion({ content: '{"notes": "It bro' }, "network_error", size);
  if (call.told.includes("This step plans:")) {
    const looks = call.found.length === 0 ? [call.question || "what the record holds"] : [];
    const plan = { ...(least(call.schema) as object), looks };
    return says("understood" in plan ? { ...plan, understood: `You ask: ${call.question}` } : plan);
  }
  if (!call.told.includes("This step looks:")) return says(written(call, badly === "false"));
  const next = looksNext(call);
  if (next === null || next.length === 0)
    return says({ ...(least(call.schema) as object), notes: bestOf(call)[0]?.quote ?? "Nothing was found." });
  const tool_calls = next.map(([name, takes]) => ({
    ...{ id: `call-${crypto.randomUUID()}`, type: "function" },
    function: { name, arguments: JSON.stringify(takes) },
  }));
  return completion({ tool_calls }, "tool_calls", size);
}

/** Answers each request that reaches the stand-in, for the copy in a folder. */
export const standIn =
  (folder: string): Service =>
  async (request) => {
    const body = await request.text();
    const sent = parsed(body);
    const kept = join(folder, BADLY);
    const badly = existsSync(kept) ? readFileSync(kept, "utf8").trim() : "";
    if (badly === "slow") await new Promise((resolve) => setTimeout(resolve, 40_000));
    const answer = answerTo(readCall(fieldsOf(sent)), badly, body.length);
    const said = { at: new Date().toISOString(), sent, status: answer.status, answered: await answer.clone().json() };
    appendFileSync(join(folder, `${BADLY}.log`), `${JSON.stringify(said)}\n`);
    return answer;
  };

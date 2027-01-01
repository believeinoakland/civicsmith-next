// The arguments of this package's ops, read from outside. Each is checked for its form here; what it
// holds is judged by the act.
import { BOUNDS } from "@civicsmith/fleet-agent";
import { AI_PARTS, type AiPart } from "@civicsmith/found-ai-gate";
import type { SourcePlace } from "@civicsmith/intake-fetch";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, type Check, fields, flag, isObject, listOf, number, orNull, parser, refuse, text } from "./values.ts";

const oneOf =
  (...of: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && of.includes(value);
const either =
  (...of: readonly Check[]): Check =>
  (value) =>
    of.some((check) => check(value));

const over = fields({ kind: oneOf("question", "project", "record"), item: orNull(text) });
const turn = { by: oneOf("member", "assistant"), words: text, run: text } as const;
// A page from before quotes went along sends none.
const before = listOf(
  either(fields(turn), fields({ ...turn, quotes: listOf(fields({ document: text, quote: text })) })),
);
const is = oneOf;
const asked: Check = either(
  fields({ is: is("ask"), words: text, before }),
  fields({ is: is("explain"), what: text, words: text, before }),
  fields({ is: is("read"), document: text }),
  fields({ is: is("check", "objective") }),
  fields({ is: is("pursue"), words: orNull(text) }),
  fields({ is: is("step"), step: text }),
  fields({ is: is("suggest"), about: text }),
  fields({ is: is("interview"), before }),
  fields({ is: is("draft"), field: fields({ op: text, field: text }), typed: text, wants: orNull(text) }),
  fields({ is: is("note"), document: text, question: text }),
  fields({ is: is("request"), request: text }),
);
const bounds: Check = (value) =>
  isObject(value) &&
  Object.entries(value).every(([bound, most]) => (BOUNDS as readonly string[]).includes(bound) && number(most));
export const owner: Check = either(
  fields({ kind: oneOf("team") }),
  fields({ kind: oneOf("project"), project: text }),
  fields({ kind: oneOf("member"), member: text }),
);
const ASKED = { over, asked, bounds: orNull(bounds), remakes: orNull(text), agreed: listOf(owner) } as const;

export const parseAsked = parser<C.AssistantAsked>(ASKED);
export const parseStart = parser<C.AssistantAsked & { readonly shown: string }>({ ...ASKED, shown: text });
export const parseRun = parser<{ readonly run: string }>({ run: text });
const place = fields({ site: text, whose: oneOf("own", "team") });
export const parseLogin = parser<{ readonly run: string; readonly place: SourcePlace; readonly use: boolean }>({
  run: text,
  place,
  use: flag,
});
export const parseOpening = parser<{ readonly run: string; readonly place: SourcePlace; readonly secret: unknown }>({
  run: text,
  place,
  secret: text,
});
export const parseRequest = parser<{ readonly request: string }>({ request: text });
export const parseAnswer = parser<{ readonly run: string; readonly answer: C.WaitAnswered }>({
  run: text,
  answer: either(
    fields({ accept: text }),
    fields({ agree: owner }),
    fields({ told: (value) => value === true }),
    fields({ pick: text }),
    fields({ moveAt: text, to: text }),
  ),
});

// ---- what is read of a run, and what is done with an answer ----

export const parseLog = parser<{ readonly run: string; readonly after: string | null; readonly limit: number }>({
  run: text,
  after: orNull(text),
  limit: number,
});
export const parseRuns = parser<{
  readonly over: { readonly kind: "question" | "project" | "record"; readonly item: string | null } | null;
  readonly open: boolean;
  readonly after: string | null;
  readonly limit: number;
}>({ over: orNull(over), open: flag, after: orNull(text), limit: number });
export const parseMarked = parser<{ readonly run: string; readonly mark: string }>({ run: text, mark: text });
export const WRONG_BECAUSE: readonly C.WrongBecause[] = Object.freeze([
  "misread",
  "wrong_rule",
  "not_in_force",
  "exception_missed",
  "held_after_all",
  "record_lacked",
  "other",
]);
const isNull: Check = (value) => value === null;
const judged: Check = either(
  fields({ run: text, mark: text, right: (value) => value === true, because: isNull }),
  fields({ run: text, mark: text, right: (value) => value === false, because: oneOf(...WRONG_BECAUSE) }),
);
/** Arguments that take one of several forms. */
const formed =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
export const parseJudged = formed<{ readonly run: string; readonly mark: string } & C.AnswerVerdict>(judged);
export const parseFinds = parser<{
  readonly questions: readonly string[];
  readonly aside: boolean;
  readonly after: string | null;
  readonly limit: number;
}>({
  questions: (value) => Array.isArray(value) && value.length >= 1 && value.length <= 200 && listOf(text)(value),
  aside: flag,
  after: orNull(text),
  limit: number,
});
export const parseSetAside = parser<{ readonly find: string; readonly why: string | null }>({
  find: text,
  why: orNull(text),
});
export const parseAccount = parser<{ readonly account: string }>({ account: text });
export const parsePart = parser<{ readonly part: AiPart }>({ part: oneOf(...AI_PARTS) });
export const parseCited = formed<{ readonly run: string } | { readonly project: string }>(
  either(fields({ run: text }), fields({ project: text })),
);
const ground: Check = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
export type ExpungeAsked = {
  readonly what: { readonly run: string } | { readonly find: string };
  readonly ground: AsData<ExpungeGround>;
  readonly reason: string;
};
export const parseExpunge = parser<ExpungeAsked>({
  what: either(fields({ run: text }), fields({ find: text })),
  ground,
  reason: text,
});

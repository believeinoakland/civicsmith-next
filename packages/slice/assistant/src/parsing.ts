// The arguments of the acts by which a run is asked for, read from outside. Each is checked for its form here; what it
// holds is judged by the act.
import { BOUNDS } from "@civicsmith/fleet-agent";
import type { SourcePlace } from "@civicsmith/intake-fetch";
import type * as C from "../contract.ts";
import { type Check, fields, flag, isObject, listOf, number, orNull, parser, text } from "./values.ts";

const oneOf =
  (...of: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && of.includes(value);
const either =
  (...of: readonly Check[]): Check =>
  (value) =>
    of.some((check) => check(value));

const over = fields({ kind: oneOf("question", "project", "record"), item: orNull(text) });
const before = listOf(fields({ by: oneOf("member", "assistant"), words: text, run: text }));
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

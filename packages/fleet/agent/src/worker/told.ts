// Telling of a call: what came of it, as the main program counts it.

import type { Answered, CallTold, CallToldNow, Leave } from "../../contract.ts";
import { SAID } from "../instructions.ts";
import { fits, jsonIn } from "../json-in.ts";
import { isFields } from "../values.ts";
import type { Sent } from "./send.ts";

const each = (figure: number | null): CallTold["metered"] => ({
  input: figure,
  output: figure,
  cache_read: figure,
  cache_write: figure,
  cache_write_long: figure,
  search: figure,
});

export const isAnswered = (got: Sent["got"]): got is Answered => got !== null && !("what" in got);

type Made = { readonly call: string; readonly connecting: number; readonly at: string };

/** A call that brought no answer: with nothing known of what it took where it may have been answered, and with nothing
 *  taken where it was never sent. */
export const toldLost = ({ call, connecting, at }: Made, reached: boolean): CallTold => ({
  call,
  connecting,
  at,
  metered: each(reached ? null : 0),
  cost: null,
  answeredBy: null,
  ended: "failed",
  charged: "not_said",
  opening: null,
  searched: [],
  trouble: null,
});

const ENDED: { readonly [S in Answered["stopped"]]: CallTold["ended"] } = {
  finished: "answered",
  calls: "answered",
  length: "cut_short",
  length_unknown: "answered",
  refused: "refused",
};

export function toldOf(
  made: Made,
  { got, reached, charged, used }: Sent,
  opening: CallTold["opening"] = null,
): CallToldNow {
  const lost = { ...toldLost(made, reached), searched: [], charged, opening };
  if (!isAnswered(got)) return { ...lost, metered: { ...lost.metered, ...used }, trouble: got };
  const { metered, cost, model, stopped, searched } = got;
  return { ...lost, metered, cost, answeredBy: model, ended: ENDED[stopped], searched };
}

/** A call as it is told of once its stretch is over: that its AI searched, and nothing of what that brought. */
export const withoutResults = ({ searched, ...told }: CallTold | CallToldNow): CallTold => ({
  ...told,
  searched: searched.map(({ words, engine, came }) => ({ words, engine, came })),
});

/** What the AI said to the statement. Words in no form it was asked for are taken for an objection, so that the
 *  account's owner sees them and judges; so is an answer that never came to its words, as one of remarks alone. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export function replyTo(to: NonNullable<Leave["opening"]>, { got }: Sent): CallTold["opening"] {
  if (!isAnswered(got)) return null;
  const value = jsonIn(got.text);
  const form = {
    type: "object",
    required: ["objects"],
    properties: { objects: { type: "boolean" }, words: { type: ["string", "null"] } },
  };
  if (value !== undefined && isFields(value) && fits(form, value)) {
    const words = typeof value.words === "string" ? value.words.trim() : "";
    return { for: to.for, reply: words || null, objected: value.objects === true };
  }
  const words = got.text.trim();
  const isUnsaid = got.stopped !== "finished" && got.kept.length > 0;
  return { for: to.for, reply: words || null, objected: words !== "" || isUnsaid || got.stopped === "refused" };
}

/** What the statement's own call asks. */
export const statementAsked = (opening: NonNullable<Leave["opening"]>) => ({
  told: SAID.statement,
  tools: [],
  answer: null,
  turns: [{ from: "us" as const, messages: [{ kind: "words" as const, text: opening.statement }] }],
});

export const openingId = (call: string): string => `${call}:opening`;

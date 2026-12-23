// The main program's door, from both sides: what answers a request of the worker's by the desk given, and the desk as
// the worker has it, over its binding.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import type { Desk } from "../contract.ts";
import { isHalt, isLeave, isOrder, isTold, isToldNow } from "./checks.ts";
import { type Fields, isFields, isText, parsed } from "./values.ts";
import { DESK_ASKS, DESK_SAYS, type DeskAsk, isHeld } from "./wire.ts";

/** Asks the desk one thing, or nothing where the request is in no form it takes. */
function askOf(desk: Desk, ask: DeskAsk, given: Fields): Promise<unknown> | null {
  const { held, step, call, did } = given;
  if (ask === "toldLater") return isTold(call) ? desk.toldLater(call) : null;
  if (!isHeld(held)) return null;
  switch (ask) {
    case "next": {
      if (did === null) return desk.next(held, null);
      if (!isFields(did) || !isText(did.step) || did.answer === undefined || typeof did.cut !== "boolean") return null;
      return desk.next(held, { step: did.step, answer: did.answer as JsonValue, cut: did.cut });
    }
    case "leave":
      return isFields(call) && isText(call.id) && isText(call.step) && typeof call.sends === "number"
        ? desk.leave(held, { id: call.id, step: call.step, sends: call.sends })
        : null;
    case "told":
      return isText(step) && isToldNow(call) ? desk.told(held, step, call) : null;
    case "use":
      return isText(step) && isFields(call) && isText(call.id) && isText(call.tool) && call.takes !== undefined
        ? desk.use(held, step, { id: call.id, tool: call.tool, takes: call.takes as JsonValue })
        : null;
  }
}

const isAsk = (value: string): value is DeskAsk => (DESK_ASKS as readonly string[]).includes(value);

// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export async function answerDesk(desk: Desk, request: Request): Promise<Response> {
  const empty = (status: number) => new Response(null, { status });
  const ask = new URL(request.url).pathname.slice(1);
  if (request.method !== "POST" || !isAsk(ask)) return empty(404);
  try {
    const given = parsed(await request.text());
    const answering = isFields(given) ? askOf(desk, ask, given) : null;
    return answering === null ? empty(400) : Response.json({ [DESK_SAYS]: await answering });
  } catch {
    // The worker asks again, with the same ids. What went wrong is the main program's own to tell of.
    return empty(500);
  }
}

/** The door did not answer, or not in a form known here. The same may be asked again. */
export class DeskSilent extends Error {
  constructor() {
    super("the desk did not answer");
  }
}

export type DeskBinding = { fetch(url: string, init: { method: string; body: string }): Promise<Response> };

export function deskOver(binding: DeskBinding | undefined): Desk {
  async function ask<T>(name: DeskAsk, given: Fields, is: (value: unknown) => value is T): Promise<T> {
    let said: unknown;
    try {
      const answer = await binding?.fetch(`https://desk/${name}`, { method: "POST", body: JSON.stringify(given) });
      const text = await answer?.text();
      said = answer?.status === 200 && text !== undefined ? parsed(text) : undefined;
    } catch {
      throw new DeskSilent();
    }
    const value = isFields(said) ? said[DESK_SAYS] : undefined;
    if (!is(value)) throw new DeskSilent();
    return value;
  }
  const orHalt =
    <T>(is: (value: unknown) => value is T) =>
    (value: unknown): value is T | { readonly halt: true } =>
      isHalt(value) || is(value);
  const isGo = (value: unknown): value is { readonly go: true } => isFields(value) && value.go === true;
  const isSaid = (value: unknown): value is { readonly said: string } => isFields(value) && isText(value.said);
  const isKnown = (value: unknown): value is { readonly known: boolean } =>
    isFields(value) && typeof value.known === "boolean";
  return {
    next: (held, did) => ask("next", { held, did }, orHalt(isOrder)),
    leave: (held, call) => ask("leave", { held, call }, orHalt(isLeave)),
    told: (held, step, call) => ask("told", { held, step, call }, orHalt(isGo)),
    use: (held, step, call) => ask("use", { held, step, call }, orHalt(isSaid)),
    toldLater: (call) => ask("toldLater", { call }, isKnown),
  };
}

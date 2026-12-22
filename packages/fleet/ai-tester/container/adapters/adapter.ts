// What an adapter is: one provider's form of a request and of an answer, and nothing of how it is sent, paid for or
// tried again.

import type { JsonValue, Message, Reply, Tool } from "@civicsmith/found-ai-gate";
import type { Fields } from "../../src/wire.ts";

export type Json = { readonly [field: string]: JsonValue };

/** The tokens of one call. `input` is what was sent and not read from a cache; `null` is what was not stated. */
export type Usage = {
  readonly input: number | null;
  readonly cacheRead: number;
  readonly cacheWrite: number;
  readonly output: number | null;
};

/** An answer read: the reply as the gate takes it, but for its counts and its time; what it used; and what of it is sent
 *  back with the next request, in the provider's own form, since a model may need its own words whole. */
export type Answered = Pick<Reply, "text" | "calls" | "stopped" | "model"> & {
  readonly usage: Usage;
  readonly kept: readonly JsonValue[];
};

export type Asking = {
  readonly model: string;
  readonly told: string;
  readonly tools: readonly Tool[];
  readonly history: readonly JsonValue[];
};

export type Adapter = {
  /** The form's own path, after the address. */
  readonly path: string;
  readonly headers: (key: string | null) => { readonly [name: string]: string };
  /** What is sent, as it stands in a conversation. */
  readonly said: (messages: readonly Message[]) => readonly JsonValue[];
  readonly body: (asking: Asking) => Json;
  /** The names the field goes by that says the most tokens it may write, in the order they are tried. */
  readonly limits: readonly [string, ...string[]];
  /** Fields that serve the model where they are taken; they are left out once a request was refused with them. */
  readonly extras: Json;
  /** An answer, an error that came in the place of one, or `null` for what is neither. */
  readonly read: (given: Fields) => Answered | { readonly error: Fields } | null;
};

export const bearer = (key: string | null) => (key === null ? {} : { authorization: `Bearer ${key}` });

/** Every argument of the gate's tools is a text that must be given. */
export const shapeOf = ({ takes }: Tool): Json => ({
  type: "object",
  properties: Object.fromEntries(takes.map((name) => [name, { type: "string" }])),
  required: [...takes],
  additionalProperties: false,
});

export const base64 = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64");

/** A call's arguments, written as JSON in a text; `null` where they are not. */
export function parsed(text: unknown): JsonValue {
  if (typeof text !== "string") return null;
  try {
    return JSON.parse(text) as JsonValue;
  } catch {
    return null;
  }
}

export const count = (v: unknown): number | null =>
  Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : null;
export const text = (v: unknown): string => (typeof v === "string" ? v : "");
export const list = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

/** What was sent and not cached, where a provider counts the cached among what was sent. */
export function uncached(sent: unknown, cached: unknown): Pick<Usage, "input" | "cacheRead"> {
  const all = count(sent);
  const cacheRead = Math.min(count(cached) ?? 0, all ?? 0);
  return { input: all === null ? null : all - cacheRead, cacheRead };
}

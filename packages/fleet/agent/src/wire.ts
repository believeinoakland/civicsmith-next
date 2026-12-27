// What the client and the worker agree on, and what the worker and the main program's door do, whichever build each is.
// All of it is JSON, a picture's bytes as base64.

import type { JsonValue, Message } from "@civicsmith/found-ai-gate";
import type { Held } from "../contract.ts";
import { base64, bytesOf, type Fields, fieldsIn, isFields, isText } from "./values.ts";

/** The worker's paths. The host names no address: a service binding sends every request to what it is bound to. */
export const PATHS = {
  version: "/version",
  takeUp: "/take-up",
  drop: "/drop",
  askOnce: "/ask-once",
} as const;
export type Path = (typeof PATHS)[keyof typeof PATHS];

/** The one field by which the worker says that an answer is its own, and not the platform's in its place. */
export const WORKER = "agent";
export type Answer = { readonly worker: typeof WORKER } & Fields;

/** The door's paths, one for each thing asked there, and the field its answer stands under. */
export const DESK_ASKS = ["next", "leave", "told", "use", "toldLater"] as const;
export type DeskAsk = (typeof DESK_ASKS)[number];
export const DESK_SAYS = "desk";

const isName = (value: unknown): value is string => isText(value) && value !== "" && value.length <= 4096;

export const isHeld = (value: unknown): value is Held =>
  isFields(value) && isName(value.run) && isName(value.segment) && isName(value.bearer);

export const messagesOut = (messages: readonly Message[]): readonly JsonValue[] =>
  messages.map((message) =>
    message.kind === "picture" ? { ...message, bytes: base64(message.bytes) } : { ...message },
  );

/** The messages as they were before they were written, or `null` where one is in no form known here. */
export function messagesIn(given: unknown): readonly Message[] | null {
  if (!Array.isArray(given)) return null;
  const messages = fieldsIn(given).flatMap((one): Message[] => {
    if (one.kind === "words" && isText(one.text)) return [{ kind: "words", text: one.text }];
    if (one.kind === "result" && isText(one.call) && isText(one.text))
      return [{ kind: "result", call: one.call, text: one.text }];
    const { mediaType } = one;
    if (mediaType !== "image/png" && mediaType !== "image/jpeg") return [];
    const bytes = one.kind === "picture" && isText(one.bytes) ? bytesOf(one.bytes) : null;
    return bytes === null ? [] : [{ kind: "picture", bytes, mediaType }];
  });
  return messages.length === given.length ? messages : null;
}

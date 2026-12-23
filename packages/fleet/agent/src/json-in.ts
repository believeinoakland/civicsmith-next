// Finding the JSON that an answer is, where its form is asked for in words, and holding it to its schema.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import { isFields, isShallow, isText, json, list, parsed } from "./values.ts";

/** Starts tried of an object within other words, before the words are taken to hold none. */
const TRIES = 40;

/** Takes the words of an answer and returns the JSON it is: all of it, or the last whole object in it, which some AIs
 *  put a fence or a sentence round. `undefined` where there is none. */
export function jsonIn(words: string): JsonValue | undefined {
  const bare = words.trim();
  const whole = parsed(bare);
  if (whole !== undefined) return isShallow(whole) ? json(whole) : undefined;
  const end = bare.lastIndexOf("}") + 1;
  let from = bare.indexOf("{");
  for (let tries = 0; from !== -1 && from < end && tries < TRIES; tries++) {
    const value = parsed(bare.slice(from, end));
    if (value !== undefined) return isShallow(value) ? json(value) : undefined;
    from = bare.indexOf("{", from + 1);
  }
  return undefined;
}

/** The JSON that words are, with nothing else but one fence round it; `undefined` where they are anything more. */
export function onlyJsonIn(words: string): JsonValue | undefined {
  const bare = words.trim();
  const fenced = /^```[a-z]*\s([\s\S]*)```$/i.exec(bare)?.[1];
  const value = parsed(fenced ?? bare);
  return value !== undefined && isShallow(value) ? json(value) : undefined;
}

const isType = (value: unknown, type: unknown): boolean => {
  switch (type) {
    case "null":
      return value === null;
    case "array":
      return Array.isArray(value);
    case "object":
      return isFields(value);
    case "integer":
      return Number.isInteger(value);
    case "string":
    case "number":
    case "boolean":
      return typeof value === type;
    default:
      return true;
  }
};

/** Whether a value fits a JSON Schema, by the words of one that a form asked of an AI is written with. A word not known
 *  here is held to nothing: whoever asked checks what it is given. */
export function fits(schema: unknown, value: JsonValue): boolean {
  if (!isFields(schema)) return true;
  const { type, anyOf, required, properties, items } = schema;
  if (Array.isArray(anyOf) && !anyOf.some((one) => fits(one, value))) return false;
  if (type !== undefined && !(Array.isArray(type) ? type : [type]).some((one) => isType(value, one))) return false;
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) return false;
  if (schema.const !== undefined && schema.const !== value) return false;
  if (typeof value === "number") {
    if (typeof schema.minimum === "number" && value < schema.minimum) return false;
    if (typeof schema.maximum === "number" && value > schema.maximum) return false;
  }
  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number" && value.length < schema.minItems) return false;
    if (typeof schema.maxItems === "number" && value.length > schema.maxItems) return false;
    return value.every((one) => fits(items, one as JsonValue));
  }
  if (!isFields(value)) return true;
  if (!list(required).every((name) => isText(name) && Object.hasOwn(value, name))) return false;
  const known = isFields(properties) ? properties : {};
  return Object.entries(value).every(([name, one]) =>
    Object.hasOwn(known, name) ? fits(known[name], one as JsonValue) : schema.additionalProperties !== false,
  );
}

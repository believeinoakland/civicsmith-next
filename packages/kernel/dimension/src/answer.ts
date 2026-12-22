// An owner's answer as the registry takes it: given at once, a refusal passed on as its code, and a value judged whole
// against its read's promise.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { AnswerNonconforming } from "../contract.ts";
import { refuse } from "./outcome.ts";

const CODE = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const REGISTRY_CODES: readonly unknown[] = [
  "owner_unknown",
  "find_undeclared",
  "ask_malformed",
  "answer_nonconforming",
];

/** The owner's refusal, passed on as its code alone when that is a code and not one of the registry's own, which a
 *  caller would take for the registry's refusal. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
function ownRefusal(code: unknown): Outcome<never, AnswerNonconforming | ForeignCode> {
  if (typeof code !== "string" || !CODE.test(code) || REGISTRY_CODES.includes(code))
    return refuse("answer_nonconforming");
  return refuse(code as ForeignCode);
}

export type Loose = { readonly [key: string]: unknown };

export const isObject = (value: unknown): value is Loose => typeof value === "object" && value !== null;

/** Whether a value can be an id: a text that is not blank. */
export const isId = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** Judges an owner's answer: refused as nonconforming when it comes later, is neither a value nor a refusal, or has a
 *  value that does not conform; otherwise the owner's answer itself, neither copied nor trimmed, or its refusal. */
export function judged<T>(
  answer: unknown,
  conforms: (value: unknown) => boolean,
): Outcome<T, AnswerNonconforming | ForeignCode> {
  // A read that answers later breaks its promise; its answer is refused, and a rejection of it is caught, never lost.
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  if (isObject(answer) && typeof answer.then === "function") {
    void Promise.resolve(answer).catch(() => undefined);
    return refuse("answer_nonconforming");
  }
  if (isObject(answer) && answer.ok === false) return ownRefusal(answer.code);
  if (!isObject(answer) || answer.ok !== true || !conforms(answer.value)) return refuse("answer_nonconforming");
  return answer as Outcome<T, never>;
}

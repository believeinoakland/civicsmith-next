// What a provider's refusal means for a test. Providers write theirs each in its own way, so a refusal is known by its
// status, then by a code where one is given, and by its words only where nothing else says it.

import { type Fields, isFields, isText } from "../src/wire.ts";

export type Refusal =
  | "key_refused"
  | "credit_spent"
  | "model_unknown"
  /** The conversation is longer than the model takes, or than it takes with room left to write. */
  | "too_long"
  /** The model writes less at most than it was let. */
  | "writes_less"
  /** The provider's own filter stopped it: a refusal of the AI's, not of the request. */
  | "filtered"
  | "busy"
  | "form_refused";

const CREDIT_CODE = /insufficient_quota|billing/i;
const CREDIT = /credit balance|insufficient (balance|credit|funds)/i;
const TOO_LONG =
  /context_length|context (length|window)|prompt is too long|(input|request|prompt) (is )?too (long|large)|too many (input )?tokens|string_above_max_length/i;
const WRITES_LESS = /max_(completion_|output_|new_)?tokens|max(imum)? (output|completion) tokens/i;
const FILTERED = /content_filter|content_policy|content management policy/i;
const MODEL = /model_not_found|(model|deployment)\b.{0,200}\b(not (exist|found)|does not exist|unknown)/i;

/** The error in a provider's answer, wherever it stands. */
export const errorIn = (given: unknown): Fields => {
  if (!isFields(given)) return {};
  return isFields(given.error) ? given.error : given;
};

export function meaningOf(status: number, error: Fields): Refusal {
  const { code, type, message, error: said } = error;
  const codes = [code, type].filter(isText).join("\n");
  const words = [codes, message, said].filter(isText).join("\n");
  // Some providers speak of billing in the words of a limit that passes in a minute, so there only a code is believed.
  if (status === 402 || CREDIT_CODE.test(codes) || (status !== 429 && CREDIT.test(words))) return "credit_spent";
  if (status === 401 || status === 403) return "key_refused";
  if (status === 404) return "model_unknown";
  if (FILTERED.test(words)) return "filtered";
  if (status === 413) return "too_long";
  if ([408, 409, 425, 429].includes(status) || status >= 500) return "busy";
  if (TOO_LONG.test(words)) return "too_long";
  if (WRITES_LESS.test(words)) return "writes_less";
  if (MODEL.test(words)) return "model_unknown";
  // An error that came as an answer has no status of its own to go by.
  if (status === 200) return "busy";
  return "form_refused";
}

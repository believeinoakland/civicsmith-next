// What a provider's refusal means for a test. Providers write theirs each in its own way, so a refusal is known by its
// status, then by a code where one is given, and by its words only where nothing else says it.

import { type Fields, isFields, isText } from "../src/wire.ts";

export type Refusal =
  | "key_refused"
  | "credit_spent"
  | "model_unknown"
  /** The conversation is longer than the model takes, or than it takes with room left to write. */
  | "too_long"
  /** The field that says the most it may write goes by another name for this model. */
  | "limit_renamed"
  /** The address knows no field `store`, by which it is asked to keep nothing. */
  | "store_unknown"
  /** The model writes less at most than it was let. */
  | "writes_less"
  /** The provider's own filter stopped it: a refusal of the AI's, not of the request. */
  | "filtered"
  | "busy"
  | "form_refused";

const CREDIT_CODE = /insufficient_quota|billing/i;
const CREDIT = /credit balance|insufficient (balance|credit|funds)/i;
const TOO_LONG =
  /context_length|context (length|window|limit)|prompt is too long|(input|request|prompt) (is )?too (long|large)|too many (input )?tokens|string_above_max_length/i;
const WRITES_LESS = /max_(completion_|output_|new_)?tokens|max(imum)? (output|completion) tokens/i;
const LIMIT_RENAMED = /\buse\W{1,3}max_completion_tokens/i;
/** That the field is unknown, and no more: one that refuses its value may keep a call that leaves it out. In words, or as
 *  a server says it that checks a request against a closed form. */
const STORE_UNKNOWN = [
  /\b(unknown|unrecogni[sz]ed|unsupported|unexpected|extra) ((request|keyword) )?(name|parameter|argument|field|property|key)s?\b[^.\w]{0,4}(supplied: )?\W{0,2}store\b/i,
  /\bstore\b\W{1,3}(is |are )?(unsupported|unknown|not (supported|permitted|allowed)\b(?! (with )?(the |this )?value)|extra inputs are not permitted)/i,
  /\{(?=[^{}]*"type":"extra_forbidden")[^{}]*"loc":\["body","store"\]/,
];
const FILTERED =
  /content[_ ](filter|policy|management policy)|invalid_prompt|safety system|\b(input|prompt|request|content|output)\b.{0,40}\bflagged/i;
/** That the model takes no pictures or no tools, which some routers say as they say that there is no such model. */
const TAKES_NONE =
  /\bsupport(s|ing)?\b.{0,30}\b(image|vision|picture|multimodal|tool|function)|\b(image|vision|tool|function).{0,30}\bnot supported/i;
const MODEL = /model_not_found|(model|deployment)\b.{0,200}\b(not (exist|found)|does not exist|unknown)/i;

/** The error in a provider's answer, wherever it stands. */
export const errorIn = (came: unknown): Fields => {
  // Google gives its error in a list.
  const given: unknown = Array.isArray(came) ? came[0] : came;
  if (!isFields(given)) return {};
  return isFields(given.error) ? given.error : given;
};

/** Takes a refusal, and whether the model answered before while this request held more than words. */
export function meaningOf(status: number, error: Fields, isMore: boolean): Refusal {
  const { code, type, message, error: said } = error;
  const codes = [code, type].filter(isText).join("\n");
  const words = [codes, message, said].filter(isText).join("\n");
  // Some providers speak of billing in the words of a limit that passes in a minute, so there only a code is believed.
  if (status === 402 || CREDIT_CODE.test(codes) || (status !== 429 && CREDIT.test(words))) return "credit_spent";
  if (status === 401) return "key_refused";
  if (status !== 404 && FILTERED.test(words)) return "filtered";
  if (status === 403) return "key_refused";
  if (status === 404)
    return TAKES_NONE.test(words) || (isMore && !MODEL.test(words)) ? "form_refused" : "model_unknown";
  if (status === 413) return "too_long";
  if ([408, 409, 425, 429].includes(status) || status >= 500) return "busy";
  if (STORE_UNKNOWN.some((one) => one.test(`${words}\n${JSON.stringify(error)}`))) return "store_unknown";
  if (TOO_LONG.test(words)) return "too_long";
  if (LIMIT_RENAMED.test(words)) return "limit_renamed";
  if (WRITES_LESS.test(words)) return "writes_less";
  if (status !== 200 && TAKES_NONE.test(words)) return "form_refused";
  if (MODEL.test(words)) return "model_unknown";
  // An error that came as an answer has no status of its own to go by.
  if (status === 200) return "busy";
  return "form_refused";
}

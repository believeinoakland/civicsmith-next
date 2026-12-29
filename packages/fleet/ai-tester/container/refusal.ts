// What a provider's refusal means for a test. Providers write theirs each in its own way, so a refusal is known by its
// status, then by a code where one is given, and by its words only where nothing else says it.

import { type Fields, isFields, isText } from "../src/wire.ts";

export type Refusal =
  | "key_refused"
  | "credit_spent"
  | "model_unknown"
  /** The conversation is longer than the model takes, or than it takes with room left to write. */
  | "too_long"
  /** The request is larger than the account may send in a minute, which says nothing of what the model takes. */
  | "over_rate"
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

const CREDIT_CODE = /insufficient_quota|billing|exceeded_current_quota/i;
/** The last two are xAI's, of a team that has none. */
const CREDIT =
  /credit balance|insufficient (balance|credit|funds)|enable billing|used all available credits|doesn't have any credits/i;
const TOO_LONG =
  /context_length|context (length|window|limit|size)|prompt is too long|(input|request|prompt) (is )?too (long|large)|too many (input )?tokens|string_above_max_length|exceeds the maximum number of tokens|reduce the length of|maximum (input|prompt) length|input length should|`inputs` tokens \+ `max_new_tokens`/i;
/** A limit of the account by the minute or the day: by its code, or in words. Groq says it by status 413 and OpenAI by 429, both with
 *  "Request too large for model" and "tokens per minute (TPM)" or "tokens per min (TPM)":
 *  https://community.groq.com/t/gpt-oss-20b-free-tier-getting-413-errors/1411. */
const RATE_CODE = /rate_limit/i;
const RATE = /\btokens per (min(ute)?|day)\b|\(TP[MD]\)/i;
const TOO_LARGE = /\brequest too large\b/i;
const CONTEXT = /context_length|context (length|window|limit|size)/i;
const WRITES_LESS = /max_(completion_|output_|new_)?tokens|maxOutputTokens|max(imum)? (output|completion) tokens/i;
const LIMIT_RENAMED = /\buse\W{1,3}max_completion_tokens/i;
/** That the field is unknown, and no more: one that refuses its value may keep a call that leaves it out. In words, or as
 *  a server says it that checks a request against a closed form. */
const STORE_UNKNOWN = [
  /\b(unknown|unrecogni[sz]ed|unsupported|unexpected|extra) ((request|keyword) )?(name|parameter|argument|field|property|key)s?\b[^.\w]{0,4}(supplied: )?\W{0,2}store\b/i,
  /\bstore\b\W{1,3}(is |are )?(unsupported|unknown|not (supported|permitted|allowed)\b(?! (with )?(the |this )?value)|extra inputs are not permitted)/i,
  /\bextra inputs are not permitted\W{1,3}field\W{1,3}store\b/i,
  /\{(?=[^{}]*"type":"extra_forbidden")[^{}]*"loc":\["body","store"\]/,
];
/** `invalid_prompt` is not among them: some give it to a request of a wrong form too, which the adapter tells apart. The
 *  last two are xAI's and DeepSeek's. */
const FILTERED =
  /content[_ ](filter|policy|management policy)|safety system|\b(input|prompt|request|content|output)\b.{0,40}\bflagged|content violates usage guidelines|content exists risk/i;
/** That a filter stopped something, and not that the filter itself is down, which a server's fault may be. */
const BLOCKED = /\b(blocked|filtered|flagged|violat\w*)\b/i;
const FAULT = /\b(unavailable|overload\w*|timed? ?out|timeout|temporar\w*)\b/i;
/** That the model takes no pictures or no tools, which some routers say as they say that there is no such model. */
const TAKES_NONE =
  /\bsupport(s|ing)?\b.{0,30}\b(image|vision|picture|multimodal|tool|function)|\b(image|vision|tool|function).{0,30}\bnot supported/i;
const MODEL =
  /model_not_found|(model|deployment)\b.{0,200}\b(not (exist|found)|does not exist|unknown)|\bmodel \S+ is not available$|\bis not a valid model\b/im;

/** The names of a model, a key or the account in a refusal. */
const NAMES_ONE = /model|deployment|key|token|credential|permission|auth|account|organi[sz]ation|project|billing/i;

/** The error in a provider's answer, wherever it stands. */
export const errorIn = (came: unknown): Fields => {
  // Google gives its error in a list.
  const given: unknown = Array.isArray(came) ? came[0] : came;
  if (!isFields(given)) return {};
  // Cloudflare gives its own in a list of another name.
  const [first]: readonly unknown[] = Array.isArray(given.errors) ? given.errors : [];
  const error = isFields(given.error) ? given.error : given.success === false && isFields(first) ? first : given;
  // OpenRouter hands on what the provider behind it said, as a text, beside words that say nothing.
  const { raw } = isFields(error.metadata) ? error.metadata : {};
  return isText(raw) ? { ...error, message: `${error.message}\n${wordsOf(raw)}` } : error;
};

/** The message of an error that came as a text, or the whole of a text that holds none. */
function wordsOf(raw: string): string {
  try {
    const { message } = errorIn(JSON.parse(raw));
    return isText(message) ? message : "";
  } catch {
    return raw;
  }
}

/** The status an error is of. One that comes when an answer is already begun has the status 200, and some, as
 *  OpenRouter, then state the error's own as its code. */
export const statusOf = (status: number, { code }: Fields): number =>
  status === 200 && /^[45]\d\d$/.test(String(code)) ? Number(code) : status;

/** Whether an error says that the AI wrote a call its provider could not take, and nothing of the request: some then refuse
 *  the call to the provider by status 400, or by an error within the stream, with what the AI wrote in `failed_generation`.
 *  Read on 29 December 2026: the field in `ErrorObject` of Groq's own `groq-sdk` 1.6.0; the status and the code only in
 *  what people report at https://community.groq.com/t/tool-calling-errors-on-both-gpt-oss-models/406, since its page
 *  https://console.groq.com/docs/errors could not be reached. */
export const isMiswritten = (status: number, { code, failed_generation: written }: Fields): boolean =>
  [200, 400, 422].includes(status) && isText(written) && (written.trim() !== "" || code === "tool_use_failed");

/** Whether a refusal that would end a test, or lose a part, names nothing that is refused, as a gateway's own page does. */
export function isUnexplained(status: number, error: Fields): boolean {
  if (status !== 403 && status !== 404 && (status < 300 || status >= 400)) return false;
  const words = [error.code, error.type, error.message, error.error].filter(isText).join("\n");
  return !NAMES_ONE.test(words) && !TAKES_NONE.test(words);
}

/** Takes a refusal, and whether the model answered before while this request held more than words. */
export function meaningOf(came: number, error: Fields, isMore: boolean): Refusal {
  const status = statusOf(came, error);
  const { code, type, message, error: said } = error;
  const codes = [code, type].filter(isText).join("\n");
  const words = [codes, message, said].filter(isText).join("\n");
  // Some providers speak of billing in the words of a limit that passes in a minute, so there only a code is believed.
  if (status === 402 || CREDIT_CODE.test(codes) || (status !== 429 && CREDIT.test(words))) return "credit_spent";
  if (status === 401) return "key_refused";
  const isFaults = status === 200 || status >= 500;
  if (status !== 404 && FILTERED.test(words) && (!isFaults || (BLOCKED.test(words) && !FAULT.test(words))))
    return "filtered";
  if (status === 403) return "key_refused";
  if (status === 404)
    return TAKES_NONE.test(words) || (isMore && !MODEL.test(words)) ? "form_refused" : "model_unknown";
  const isRate = (RATE_CODE.test(codes) || RATE.test(words)) && !CONTEXT.test(words);
  if (isRate && (status === 413 || TOO_LARGE.test(words))) return "over_rate";
  if (status === 413) return "too_long";
  // 498 is Groq's, whose tier is then out of capacity.
  if ([408, 409, 424, 425, 429, 498, 499].includes(status) || status >= 500) return "busy";
  if (STORE_UNKNOWN.some((one) => one.test(`${words}\n${JSON.stringify(error)}`))) return "store_unknown";
  if (TOO_LONG.test(words)) return "too_long";
  if (LIMIT_RENAMED.test(words)) return "limit_renamed";
  if (WRITES_LESS.test(words)) return "writes_less";
  if (status !== 200 && TAKES_NONE.test(words)) return "form_refused";
  if (MODEL.test(words)) return "model_unknown";
  // An error that came as an answer says nothing sure of the request.
  if (came === 200) return "busy";
  return "form_refused";
}

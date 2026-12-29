// What a provider's refusal means. Each writes its own in its own way, so one is known by its code where it has one,
// then by its status, and by its words only where nothing else says it. Read on 23 December 2026:
// https://developers.openai.com/api/docs/guides/error-codes, https://platform.claude.com/docs/en/api/errors,
// https://docs.z.ai/api-reference/api-code, https://platform.minimax.io/docs/api-reference/errorcode,
// https://developers.cloudflare.com/ai-gateway/reference/troubleshooting/ and
// https://developers.cloudflare.com/workers-ai/platform/errors/. The codes that end a response already begun were read on
// 29 December 2026 in `ResponseError` of
// https://github.com/openai/openai-node/blob/master/src/resources/responses/responses.ts.

import type { Answered, Unread } from "../../contract.ts";
import { count, type Fields, fieldsIn, isFields, isText, parsed, under } from "../values.ts";
import { type FromProvider, silent } from "./shared.ts";

type Meaning = Unread["what"] | "filtered" | "cut";

/** Codes in words, which no two providers use for different things. */
const CODES: { readonly [code: string]: Meaning } = {
  credit_balance_exhausted: "no_credit",
  insufficient_quota: "no_credit",
  billing_error: "no_credit",
  billing_hard_limit_reached: "no_credit",
  billing_not_active: "no_credit",
  exceeded_current_quota_error: "no_credit",
  organization_spend_limit_exceeded: "limit",
  project_spend_limit_exceeded: "limit",
  api_key_spend_limit_exceeded: "limit",
  organization_usage_limit_exceeded: "limit",
  enforced_spend_limit_reached: "limit",
  rate_limit_exceeded: "limit",
  usage_limit_reached: "limit",
  slow_down: "limit",
  server_is_overloaded: "down",
  overloaded_error: "down",
  api_error: "down",
  server_error: "down",
  timeout_error: "down",
  model_not_found: "model_gone",
  invalid_model: "model_gone",
  context_length_exceeded: "too_long",
  string_above_max_length: "too_long",
  request_too_large: "too_long",
  invalid_request_prompt_too_long: "too_long",
  content_policy_violation: "filtered",
  content_filter: "filtered",
  bio_policy: "filtered",
  cyber_policy: "filtered",
  misalignment_policy_violation: "filtered",
  image_content_policy_violation: "filtered",
  data_inspection_failed: "filtered",
  invalid_api_key: "credential_refused",
  authentication_error: "credential_refused",
  permission_error: "credential_refused",
  invalid_json_schema: "form_refused",
  unsupported_parameter: "form_refused",
};
/** Codes in digits, which mean something only in the shape they come in: beside a text of theirs (Z.ai's), in an answer
 *  that has no other (MiniMax's `base_resp`), in Cloudflare's gateway's own, and in its built-in AI's. */
const Z_AI: { readonly [code: string]: Meaning } = {
  "1113": "no_credit",
  "1211": "model_gone",
  "1220": "credential_refused",
  "1221": "model_gone",
  "1261": "too_long",
  "1301": "filtered",
  "1305": "down",
  "1309": "credential_refused",
  "1311": "model_gone",
  "1313": "credential_refused",
  "1314": "credential_refused",
  "1315": "credential_refused",
};
const MINIMAX: { readonly [code: string]: Meaning } = {
  "1000": "down",
  "1001": "down",
  "1002": "limit",
  "1004": "credential_refused",
  "1008": "no_credit",
  "1024": "down",
  "1026": "filtered",
  "1027": "filtered",
  "1033": "down",
  "1039": "limit",
  "1041": "limit",
  "1045": "limit",
  "2022": "model_gone",
  "2045": "limit",
  "2046": "limit",
  "2047": "limit",
  "2049": "credential_refused",
  "2053": "no_credit",
  "2056": "limit",
  "2057": "credential_refused",
  "2061": "model_gone",
  "2062": "limit",
  "2064": "down",
  "2066": "down",
  "2067": "limit",
  "2068": "model_gone",
  "2069": "model_gone",
};
const GATEWAY: { readonly [code: string]: Meaning } = {
  "2002": "down",
  "2005": "down",
  "2009": "credential_refused",
  "2018": "limit",
  "2021": "no_credit",
  "2036": "credential_refused",
  "2042": "credential_refused",
  "2044": "credential_refused",
  "2049": "credential_refused",
  "2052": "no_credit",
  "7005": "down",
};
const BUILT_IN: { readonly [code: string]: Meaning } = {
  "3006": "too_long",
  "3007": "down",
  "3008": "down",
  "3023": "credential_refused",
  "3036": "limit",
  "3040": "down",
  "3041": "credential_refused",
  "3042": "model_gone",
  "5007": "model_gone",
  "5016": "credential_refused",
  "5018": "credential_refused",
  "5028": "model_gone",
  "5035": "credential_refused",
};

/** The last two are xAI's, of a team that has none. */
const CREDIT =
  /credit balance|insufficient (balance|credit|funds)|enable billing|used all available credits|doesn't have any credits/i;
const TOO_LONG =
  /context_length|context (length|window|limit|size)|prompt is too long|(input|request|prompt) (is )?too (long|large)|too many (input )?tokens|exceeds the maximum number of tokens|reduce the length of|maximum (input|prompt) length|input length should|`inputs` tokens \+ `max_new_tokens`/i;
/** The last two are xAI's and DeepSeek's. */
const FILTERED =
  /content[_ ](filter|policy|management policy)|safety system|\b(input|prompt|request|content|output)\b.{0,40}\bflagged|content violates usage guidelines|content exists risk/i;
/** That a filter stopped an answer, and no fault of the filter's own, in the words of an error that came within it or
 *  as a server's fault. */
const BLOCKED = /\b(blocked|filtered|flagged|violat\w*)\b/i;
const FAULT = /\b(unavailable|overload\w*|timed? ?out|timeout|temporar\w*)\b/i;
/** What a provider says as its reason beside `invalid_prompt`, which some give to a request of a wrong form too. */
const SAFETY = /\b(safety|policy|flagged)\b/i;
/** The codes that a server gives to whatever went wrong within an answer. */
const ANY_FAILURE: ReadonlySet<unknown> = new Set(["api_error", "server_error"]);
/** That the model takes no pictures or no tools, which some routers say as they say that there is no such model. */
const TAKES_NONE =
  /\bsupport(s|ing)?\b.{0,30}\b(image|vision|picture|multimodal|tool|function)|\b(image|vision|tool|function).{0,30}\bnot supported/i;
const MODEL =
  /(model|deployment)\b.{0,200}\b(not (exist|found)|does not exist|unknown|deprecated|no longer)|\bmodel \S+ is not available$|\bis not a valid model\b/im;

/** A key refused by status 400: Google's words, xAI's, and Anthropic's of an organization it has shut out. */
const KEY =
  /\bapi key (is )?(not valid|invalid|expired)|\b(incorrect|invalid) api key|\borgani[sz]ation has been disabled\b/i;
/** A limit that an account set itself, which Anthropic says by status 400 and in words alone:
 *  https://platform.claude.com/docs/en/api/rate-limits. */
const OWN_LIMIT = /reached your specified (workspace )?api usage limits/i;

/** That the AI used up all it may write before it had written a word, which OpenAI and Azure say by status 400 in the chat
 *  form. Read on 29 December 2026 in `openai/common_utils.py` of `litellm` 1.115.1, which holds to the whole sentence. */
const CUT = /could not finish the message because .*(max_(completion_)?tokens|output limit).*\breached\b/i;
/** A limit of the account, though a status or the words say too that the request is too large, as Groq does by 413:
 *  https://community.groq.com/t/gpt-oss-20b-free-tier-getting-413-errors/1411. */
const RATE = /\btokens per (min(ute)?|day)\b|\(TP[MD]\)/i;
const CONTEXT = /context_length|context (length|window|limit|size)/i;

/** The errors in a provider's answer, wherever they stand, and the table their digits are read by. */
function errorsIn(came: unknown): {
  readonly errors: readonly Fields[];
  readonly digits: { readonly [code: string]: Meaning };
} {
  // Google gives its error in a list.
  const given = Array.isArray(came) ? came[0] : came;
  if (!isFields(given)) return { errors: [], digits: {} };
  const { error, errors } = given;
  if (given.success === false)
    return { errors: [...fieldsIn(errors), ...fieldsIn(error)], digits: { ...BUILT_IN, ...GATEWAY } };
  const base = under(given, "base_resp");
  if (base.status_code !== undefined && base.status_code !== 0)
    return { errors: [{ code: base.status_code, message: base.status_msg }], digits: MINIMAX };
  if (given.internalCode !== undefined)
    return { errors: [{ code: given.internalCode, message: given.description }], digits: BUILT_IN };
  if (isFields(error)) return { errors: [error, ...upstreamOf(error)], digits: isText(error.code) ? Z_AI : {} };
  if (isText(error)) return { errors: [{ message: error }], digits: {} };
  return { errors: [given, ...fieldsIn(errors)], digits: {} };
}

/** What the provider behind OpenRouter said, which hands it on as a text beside words that say nothing. Its words alone
 *  are read. */
function upstreamOf(error: Fields): readonly Fields[] {
  const { raw } = under(error, "metadata");
  if (!isText(raw)) return [];
  const given = parsed(raw);
  if (!isFields(given)) return [{ message: raw }];
  return [{ message: isFields(given.error) ? given.error.message : given.message }];
}

/** Whether an answer says that it is an error, whatever its status. */
export const isError = (given: unknown): boolean => {
  if (!isFields(given)) return false;
  const { status_code: code } = under(given, "base_resp");
  return (
    (given.error !== undefined && given.error !== null) ||
    given.success === false ||
    given.type === "error" ||
    (code !== undefined && code !== 0)
  );
};

function meaningOf(came: number, given: unknown): Meaning {
  const { errors, digits } = errorsIn(given);
  const codes = errors.flatMap(({ code, type, details }) => [
    code,
    isFields(details) ? details.error_code : null,
    type,
  ]);
  const words = errors.flatMap(({ message, error }) => [message, error].filter(isText)).join("\n");
  // An error that comes within an answer has no status to tell a filter's from the server's.
  const isWithin = came < 300;
  // Some, as OpenRouter, then state the error's own as its code. A limit met so late says nothing of how long it lasts,
  // and is asked again as a brief failure.
  const stated = isWithin ? codes.find((code) => /^4(?!29)\d\d$/.test(String(code))) : undefined;
  const status = stated === undefined ? came : Number(stated);
  if (codes.includes("invalid_prompt") && (isWithin || SAFETY.test(words))) return "filtered";
  const isBlocked = FILTERED.test(words) && BLOCKED.test(words) && !FAULT.test(words);
  if (isWithin && isBlocked && codes.some((code) => ANY_FAILURE.has(code))) return "filtered";
  if ([200, 400, 422].includes(status) && CUT.test(words)) return "cut";
  for (const code of codes) {
    const word = String(code);
    const known = Object.hasOwn(CODES, word) ? CODES[word] : Object.hasOwn(digits, word) ? digits[word] : undefined;
    // A router that has no way to a model just now says so by the code for one that is not there.
    if (known === "model_gone" && status >= 500) return "down";
    if (known !== undefined) return known;
  }
  // Some speak of billing in the words of a limit that passes in a minute, so there only a code is believed.
  if (status === 402 || (status !== 429 && CREDIT.test(words))) return "no_credit";
  if (status === 401) return "credential_refused";
  if (status !== 404 && FILTERED.test(words) && (isBlocked || (status >= 400 && status < 500))) return "filtered";
  if (status === 403) return "credential_refused";
  if (status === 404) return TAKES_NONE.test(words) ? "form_refused" : "model_gone";
  if (status === 410) return "model_gone";
  if (RATE.test(words) && !CONTEXT.test(words)) return "limit";
  if (status === 413) return "too_long";
  if (status === 429) return "limit";
  // 498 is Groq's, whose tier is then out of capacity.
  if ([408, 409, 424, 425, 498, 499].includes(status) || status >= 500) return "down";
  if (KEY.test(words)) return "credential_refused";
  if (OWN_LIMIT.test(words)) return "limit";
  if (TOO_LONG.test(words)) return "too_long";
  if (TAKES_NONE.test(words)) return "form_refused";
  if (MODEL.test(words)) return "model_gone";
  // An error that came as an answer says nothing sure of the request.
  return isWithin ? "down" : "form_refused";
}

/** Statuses of 400 to 499 that don't say whether the work was begun: a time that ran out, a conflict, a part that
 *  failed, one sent too early, and a caller that left. */
const UNSURE: ReadonlySet<number> = new Set([408, 409, 424, 425, 499]);
/** What a call took that brought no answer, by what came of it. A provider that refuses one by its status did no work, so
 *  it took what the provider states, and else nothing. Of any other nothing is known: nor of one that a gateway says
 *  nobody answered, nor of one whose answer was written before it was refused for its form (`failed_generation`). */
export function usedByRefusal({ what }: Unread, status: number, given: unknown): Partial<Answered["metered"]> {
  if (what === "down" || status < 400 || status >= 500 || UNSURE.has(status)) return {};
  const whole = isFields(given) ? given : {};
  const error = under(whole, "error");
  if (error.failed_generation !== undefined) return {};
  const stated = [whole.usage, error.usage].find(isFields);
  if (stated === undefined)
    return { input: 0, output: 0, cache_read: 0, cache_write: 0, cache_write_long: 0, search: 0 };
  return {
    input: count(stated.input_tokens ?? stated.prompt_tokens),
    output: count(stated.output_tokens ?? stated.completion_tokens),
  };
}

/** Until when a provider asks to be left alone, or `null` where it does not say. The time it is reckoned from is the
 *  answer's own `date`. */
function untilOf(headers: FromProvider["headers"]): string | null {
  const came = Date.parse(headers.date ?? "");
  const [ms, after] = [headers["retry-after-ms"], headers["retry-after"]];
  const isNumber = (given: string | undefined): given is string => given !== undefined && /^\d+(\.\d+)?$/.test(given);
  const until = isNumber(ms)
    ? came + Number(ms)
    : isNumber(after)
      ? came + Number(after) * 1000
      : Date.parse(after ?? "");
  // Past the last instant there is a date for, none can be written.
  return Number.isFinite(until) && Math.abs(until) < 8.64e15 ? new Date(until).toISOString() : null;
}

/** What an answer that is none comes to: why there is none; or, where a provider's own filter stopped it, an answer that
 *  is a refusal; or, where all it may write was used up with nothing said, an answer cut at its length. */
export function refusalOf(came: FromProvider, given: unknown = parsed(came.body)): Answered | Unread {
  const what = meaningOf(came.status, given);
  if (what === "filtered") return silent("refused");
  if (what === "cut") return silent("length");
  return what === "limit" ? { what, until: untilOf(came.headers) } : { what };
}

/** That an answer broke off, or is in no form known here. */
export const BROKEN: Unread = Object.freeze({ what: "down" });

/** Reads an answer by `read`, whatever came: one that says it is an error, or that `read` finds nothing in, is told by
 *  what it means. */
export function guarded(
  came: FromProvider,
  given: unknown,
  read: (given: Fields) => Answered | Unread | null,
): Answered | Unread {
  if (came.status >= 300 && came.status < 400) return { what: "form_refused" };
  if (came.status >= 400 || isError(given)) return refusalOf(came, given);
  return (isFields(given) ? read(given) : null) ?? BROKEN;
}

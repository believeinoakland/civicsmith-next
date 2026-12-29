// Providers that behave badly, each by its name. None is an AI: each answers as OpenAI's Responses form has it.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { Call } from "./send.ts";

type Asked = { readonly input: unknown; readonly text?: unknown; readonly max_output_tokens: number };

/** Each answer has the number of its log at the gateway, as a real one does. */
const answers = (output: readonly object[], usage: object | null): Response =>
  Response.json({ status: "completed", model: "stand-in", output, ...(usage === null ? {} : { usage }) }, { headers: { "cf-aig-log-id": "log" } });
const says = (text: string) => [{ type: "message", content: [{ type: "output_text", text }] }];
const asksMore = [{ type: "function_call", call_id: "one", name: "find", arguments: '{"words":"more"}' }];
/** Fewer tokens than any counting of the bytes sent comes to. */
const read = (asked: Asked): number => Math.ceil(JSON.stringify(asked.input).length / 4);
const refuses = (status: number, code: string) => Response.json({ error: { code, message: code } }, { status });
/** The words said before the first call of a connection are a call of their own, which asks for no form. */
const isStatement = (asked: Asked): boolean => asked.text === undefined && !JSON.stringify(asked.input).includes("one word");

type Form = {
  readonly type?: string | readonly string[];
  readonly properties?: { readonly [name: string]: Form };
  readonly enum?: readonly unknown[];
  readonly const?: unknown;
  readonly anyOf?: readonly Form[];
};
/** The least that fits a form. */
function leastOf(form: Form | undefined): unknown {
  if (form === undefined) return "Nothing was found.";
  if (form.const !== undefined) return form.const;
  if (form.enum !== undefined) return form.enum[0];
  if (form.anyOf !== undefined) return leastOf(form.anyOf[0]);
  const [type] = [form.type].flat();
  if (type === "object")
    return Object.fromEntries(Object.entries(form.properties ?? {}).map(([name, one]) => [name, leastOf(one)]));
  if (type === "array") return [];
  if (type === "boolean") return false;
  return type === "integer" || type === "number" ? 0 : type === "null" ? null : "Nothing was found.";
}

/** What a provider says that doesn't answer, by its status. */
const REFUSALS: { readonly [kind: string]: readonly [number, string, string] } = {
  filter: [400, "invalid_request_error", "content_policy_violation"],
  key: [401, "invalid_request_error", "invalid_api_key"],
  credit: [429, "insufficient_quota", "insufficient_quota"],
  too_fast: [429, "requests", "rate_limit_exceeded"],
};
/** As Google's of a quota has, it has several lines. */
const MESSAGE = "as asked:\n* and as told";
/** As OpenAI says it of a request that no waiting brings through. */
const TOO_LARGE = { error: { type: "tokens", code: "rate_limit_exceeded", message: "Request too large for the model in organization org-x on tokens per min (TPM): Limit 30000, Requested 45123." } };
const OVERLOADED = { error: { type: "server_error", code: "overloaded", message: "overloaded" } };
/** The provider of a trial where it does otherwise than well, as `STAND_IN` says: `slow:<ms>`; `silent:<n>` from the nth call
 *  on until it runs out of time, `silent_once:<n>`, `lost` on the first call of each item, `gone:<pattern>` on every call of
 *  these items; `uncounted` with no use stated; `other:<name>` as another model; one of `REFUSALS` on every call, or `filter_once:<n>`;
 *  with status 200 on every call of these items `unreadable:<pattern>`, or the provider's error by `error200:<pattern>`;
 *  `too_large:<pattern>` finds these larger than the account may send in a minute, and `held_back:<pattern>` does until less may be written, and then cuts the answer, while `held_back:<pattern>|fast:<file>` turns the others away as too fast for as long as the file is there;
 *  `cut_then_form:<pattern>` cuts the answer of these above the least bound, and then refuses their form; `form:<pattern>` refuses the form of these, and `form:<pattern>|gone:<pattern>` brings none to the others; `busy:<file>` is overloaded for as long as the file is there, `fast:<file>` then turns calls away as too fast, and `each_fast:<file>` in every other run, which the file counts; or `writes:<file>`, which answers well and writes down what it was sent. `item` tells which item is asked. */
export function misbehaving(how: string | undefined, item: () => string, out: (call: Call, body: string) => Promise<Response>): (call: Call, body: string) => Promise<Response> {
  const [, kind = "", given = ""] = /^(\w+):?(.*)$/.exec(how ?? "") ?? [];
  const [these = "", ofGone] = kind === "form" ? given.split("|gone:") : given.split("|fast:", 1);
  const whileFast = kind === "fast" ? given : given.split("|fast:")[1];
  const calls = new Map<string, number>();
  const isCut = new Set<string>();
  let nth = 0;
  if (kind === "each_fast") appendFileSync(given, "x");
  const isTurnedAway = kind === "each_fast" && readFileSync(given, "utf8").length % 2 === 1;
  return async (call, body) => {
    const mine = (calls.get(item()) ?? 0) + 1;
    calls.set(item(), mine);
    nth += 1;
    if (kind === "slow") await new Promise((resolve) => setTimeout(resolve, Number(given)));
    if (kind === "writes") appendFileSync(given, `${body}\n`);
    const isLost = (kind === "silent" && nth >= Number(given)) || (kind === "silent_once" && nth === Number(given)) || (kind === "lost" && mine === 1) || (kind === "gone" && new RegExp(given).test(item())) || (ofGone !== undefined && new RegExp(ofGone).test(item()));
    const isOfThese = (named: string): boolean => kind === named && new RegExp(these).test(item());
    if (isOfThese("unreadable")) return new Response("<html>upstream</html>", { status: 200 });
    if (isOfThese("error200")) return Response.json(OVERLOADED);
    const isHeldBack = isOfThese("held_back");
    if (isOfThese("too_large") || (isHeldBack && JSON.parse(body).max_output_tokens > 2_048)) return Response.json(TOO_LARGE, { status: 429 });
    // Cut above the least bound, and refused for its form when it is asked again.
    if (isOfThese("cut_then_form") && JSON.parse(body).max_output_tokens > 8_192) return isCut.has(item()) ? Response.json({ error: { type: "invalid_request_error", code: "unsupported_value", message: "as asked" } }, { status: 400 }) : Response.json(TOO_LARGE, { status: 429 });
    if (isOfThese("form")) return Response.json({ error: { type: "invalid_request_error", code: "unsupported_value", message: "as asked" } }, { status: 400 });
    if (kind === "busy" && existsSync(given)) return Response.json(OVERLOADED, { status: 503 });
    if (isTurnedAway || (whileFast !== undefined && existsSync(whileFast) && !isHeldBack)) return Response.json({ error: { type: "requests", code: "rate_limit_exceeded", message: MESSAGE } }, { status: 429 });
    if (isLost) throw new DOMException("it took too long", "TimeoutError");
    const refusal = REFUSALS[kind === "filter_once" && nth === Number(given) ? "filter" : kind];
    if (refusal !== undefined) return Response.json({ error: { type: refusal[1], code: refusal[2], message: MESSAGE } }, { status: refusal[0] });
    const answer = await out(call, body);
    if (isOfThese("cut_then_form")) isCut.add(item());
    if (isHeldBack || isOfThese("cut_then_form")) return Response.json({ ...((await answer.json()) as object), status: "incomplete", incomplete_details: { reason: "max_output_tokens" } });
    if (kind !== "uncounted" && kind !== "other") return answer;
    const { usage, ...said } = (await answer.json()) as { readonly usage: unknown };
    return Response.json(kind === "other" ? { ...said, usage, model: given } : said);
  };
}

export type StandIn =(asked: Asked, press: () => void) => Response | Promise<Response>;
const afterStatement =
  (then: StandIn): StandIn =>
  (asked, press) =>
    isStatement(asked)
      ? answers(says('{"objects":false,"words":null}'), { input_tokens: read(asked), output_tokens: 10 })
      : then(asked, press);

export const STAND_INS: { readonly [name: string]: StandIn } = {
  /** Answers at once, and shortly. */
  plain: afterStatement((asked) => answers(says('{"text":"seven"}'), { input_tokens: read(asked), output_tokens: 20 })),
  /** Asks for a tool each time, and writes all it may. */
  asks_more: afterStatement((asked) =>
    answers(asksMore, { input_tokens: read(asked), output_tokens: asked.max_output_tokens }),
  ),
  /** Writes ten times what it was let. */
  overspends: afterStatement((asked) =>
    answers(asksMore, { input_tokens: read(asked), output_tokens: asked.max_output_tokens * 10 }),
  ),
  /** Looks three times, as a run that works does, and fills in each form it is asked for with the least that fits. */
  works: afterStatement((asked) => {
    const looked = JSON.stringify(asked.input).split("function_call_output").length - 1;
    const form = (asked.text as { readonly format?: { readonly schema?: Form } } | undefined)?.format?.schema;
    const isPlan = form?.properties !== undefined && "looks" in form.properties;
    const filled = isPlan ? { understood: "A contract about library chairs", looks: ["library chairs"] } : leastOf(form);
    const said = !isPlan && looked < 3 ? asksMore : says(JSON.stringify(filled));
    return answers(said, { input_tokens: read(asked), output_tokens: 60 });
  }),
  states_no_use: afterStatement(() => answers(asksMore, null)),
  hangs: afterStatement(() => new Promise(() => undefined)),
  /** Answers long after its run was stopped. */
  slow: afterStatement(async (asked) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return answers(says('{"text":"seven"}'), { input_tokens: read(asked), output_tokens: 20 });
  }),
  no_credit: afterStatement(() => refuses(429, "credit_balance_exhausted")),
  limit_reached: afterStatement(() => refuses(429, "project_spend_limit_exceeded")),
  /** Asks for more, and has the stop pressed as it first does. */
  stop_pressed: afterStatement((asked, press) => {
    press();
    return answers(asksMore, { input_tokens: read(asked), output_tokens: 5 });
  }),
};

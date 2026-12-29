// Providers that behave badly, each by its name. None is an AI: each answers as OpenAI's Responses form has it.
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

/** The same providers of a trial, once they answer otherwise than well: `slow:<ms>`, `silent:<n>` from the nth call on until it
 *  runs out of time, `silent_once:<n>`, `uncounted` with no use stated, and `other:<name>` as another model. */
export function misbehaving(how: string | undefined, out: (call: Call, body: string) => Promise<Response>): (call: Call, body: string) => Promise<Response> {
  const [kind, given = ""] = how?.split(":") ?? [];
  let nth = 0;
  return async (call, body) => {
    nth += 1;
    if (kind === "slow") await new Promise((resolve) => setTimeout(resolve, Number(given)));
    if ((kind === "silent" && nth >= Number(given)) || (kind === "silent_once" && nth === Number(given))) throw new DOMException("it took too long", "TimeoutError");
    const answer = await out(call, body);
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

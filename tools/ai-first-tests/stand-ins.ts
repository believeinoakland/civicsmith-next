// Providers that behave badly, each by its name. None is an AI: each answers as OpenAI's Responses form has it.
type Asked = { readonly input: unknown; readonly text?: unknown; readonly max_output_tokens: number };

const answers = (output: readonly object[], usage: object | null): Response =>
  Response.json({ status: "completed", model: "stand-in", output, ...(usage === null ? {} : { usage }) });
const says = (text: string) => [{ type: "message", content: [{ type: "output_text", text }] }];
const asksMore = [{ type: "function_call", call_id: "one", name: "find", arguments: '{"words":"more"}' }];
/** Fewer tokens than any counting of the bytes sent comes to. */
const read = (asked: Asked): number => Math.ceil(JSON.stringify(asked.input).length / 4);
const refuses = (status: number, code: string) => Response.json({ error: { code, message: code } }, { status });
/** The words said before the first call of a connection are a call of their own, which asks for no form. */
const isStatement = (asked: Asked): boolean => asked.text === undefined && !JSON.stringify(asked.input).includes("one word");

export type StandIn = (asked: Asked, press: () => void) => Response | Promise<Response>;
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
  /** Looks three times, as a run that works does, and then answers. */
  works: afterStatement((asked) => {
    const looked = JSON.stringify(asked.input).split("function_call_output").length - 1;
    return answers(looked < 3 ? asksMore : says("nothing found"), { input_tokens: read(asked), output_tokens: 60 });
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

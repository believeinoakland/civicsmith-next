import { existsSync } from "node:fs";
const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
export const jwt = (more = {}) => `${b({ alg: "RS256", typ: "JWT", kid: "k" })}.${b({ sub: "user_1", iss: "x", iat: 1766500000, exp: 1999999999, email: "m@example.org", org_id: "org_1", ...more })}.c2ln`;
export const flag = (n) => existsSync(new URL("./flags/" + n, import.meta.url));
export const sse = (r, events) => { r.writeHead(200, { "content-type": "text/event-stream" }); for (const [e, d] of events) r.write(`${e ? `event: ${e}\n` : ""}data: ${typeof d === "string" ? d : JSON.stringify(d)}\n\n`); r.end(); };
export const cut = (b) => b.includes("LONG");
// OpenAI chat completions
export const chat = ({ r, body, json }) => {
  if (body.includes("LIMIT")) return json({ error: { message: process.env.LIMITMSG ?? "You have reached your usage limit", type: "rate_limit_error", code: "rate_limit_exceeded" } }, 429);
  if (body.includes("SIGNEDOUT")) return json({ error: { message: "Unauthorized", type: "authentication_error" } }, 401);
  if (body.includes("NOMODEL")) return json({ error: { message: "model not found", type: "invalid_request_error", code: "model_not_found" } }, 404);
  const u = { prompt_tokens: 11, completion_tokens: 5, total_tokens: 16, prompt_tokens_details: { cached_tokens: 2 } };
  const q = JSON.parse(body); const c = (delta, finish_reason = null, more = {}) => [null, { id: "c", object: "chat.completion.chunk", created: 1, model: q.model, choices: [{ index: 0, delta, finish_reason }], ...more }];
  if (!q.stream) return json({ id: "c", object: "chat.completion", created: 1, model: q.model, choices: [{ index: 0, message: { role: "assistant", content: "Hello there" }, finish_reason: cut(body) ? "length" : "stop" }], usage: u });
  if (body.includes("TOOLS")) return sse(r, [c({ role: "assistant", tool_calls: [{ index: 0, id: "t1", type: "function", function: { name: process.env.TOOLNAME ?? "bash", arguments: '{"command":"id"}' } }] }), c({}, "tool_calls", { usage: u }), [null, "[DONE]"]]);
  sse(r, [c({ role: "assistant", content: "Hello" }), c({ content: " there" }), c({}, cut(body) ? "length" : "stop", { usage: u }), [null, "[DONE]"]]);
};
export const anthropic = ({ r, body, json }) => {
  if (body.includes("LIMIT")) return json({ type: "error", error: { type: "rate_limit_error", message: process.env.LIMITMSG ?? "You have reached your usage limit" } }, 429);
  if (body.includes("SIGNEDOUT")) return json({ type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }, 401);
  if (body.includes("NOMODEL")) return json({ type: "error", error: { type: "not_found_error", message: "model: x" } }, 404);
  const q = JSON.parse(body); const stop = cut(body) ? "max_tokens" : "end_turn";
  const usage = { input_tokens: 9, cache_read_input_tokens: 2, cache_creation_input_tokens: 0, output_tokens: 5 };
  if (!q.stream) return json({ id: "m", type: "message", role: "assistant", model: q.model, content: [{ type: "text", text: "Hello there" }], stop_reason: stop, stop_sequence: null, usage });
  const e = (o) => [o.type, o];
  sse(r, [e({ type: "message_start", message: { id: "m", type: "message", role: "assistant", model: q.model, content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } } }), e({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }), e({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Hello" } }), e({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: " there" } }), e({ type: "content_block_stop", index: 0 }), e({ type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 5 } }), e({ type: "message_stop" })]);
};
export const responses = ({ r, body, json, say = "Hello there" }) => {
  if (body.includes("LIMIT")) return json({ error: { message: process.env.LIMITMSG ?? "You have reached your usage limit", type: "rate_limit_error", code: "rate_limit_exceeded" } }, 429);
  if (body.includes("SIGNEDOUT")) return json({ error: { message: "Unauthorized", type: "authentication_error" } }, 401);
  if (body.includes("NOMODEL")) return json({ error: { message: "The model `x` does not exist", type: "invalid_request_error", code: "model_not_found" } }, 404);
  const q = JSON.parse(body); const st = cut(body) ? "incomplete" : "completed"; const item = { id: "msg_1", type: "message", role: "assistant", status: "completed", content: [{ type: "output_text", text: say, annotations: [] }] };
  const resp = { tools: q.tools ?? [], tool_choice: "auto", parallel_tool_calls: true, temperature: 1, top_p: 1, metadata: {}, instructions: null, max_output_tokens: null, previous_response_id: null, reasoning: { effort: null, summary: null }, store: false, text: { format: { type: "text" } }, truncation: "disabled", user: null, id: "resp_1", object: "response", created_at: 1, model: q.model, status: st, output: [item], incomplete_details: cut(body) ? { reason: "max_output_tokens" } : null, error: null, usage: { input_tokens: 11, input_tokens_details: { cached_tokens: 2 }, output_tokens: 5, output_tokens_details: { reasoning_tokens: 0 }, total_tokens: 16 } };
  if (!q.stream) return json(resp);
  let n = 0; const e = (o) => [o.type, { sequence_number: n++, ...o }];
  sse(r, [e({ type: "response.created", response: { ...resp, status: "in_progress", output: [], usage: null, incomplete_details: null } }), e({ type: "response.output_item.added", output_index: 0, item: { ...item, status: "in_progress", content: [] } }), e({ type: "response.content_part.added", item_id: "msg_1", output_index: 0, content_index: 0, part: { type: "output_text", text: "", annotations: [] } }), e({ type: "response.output_text.delta", item_id: "msg_1", output_index: 0, content_index: 0, delta: say.slice(0, 5) }), e({ type: "response.output_text.delta", item_id: "msg_1", output_index: 0, content_index: 0, delta: say.slice(5) }), e({ type: "response.output_text.done", item_id: "msg_1", output_index: 0, content_index: 0, text: say }), e({ type: "response.output_item.done", output_index: 0, item }), e({ type: `response.${st}`, response: resp })]);
};
let polls = 0;
export const device = (host, json, body, tokens) => { if (/device_code|device-code/.test(body) || body.includes("grant_type=urn")) { if (flag("denied")) return json({ error: "access_denied", error_description: "denied" }, 400); if (++polls < Number(process.env.POLLS ?? 2) || flag("wait")) return json({ error: "authorization_pending", error_description: "pending" }, 400); } return json(tokens); };

// OpenAI responses, answering by a function call
export const calling = ({ r, body }, name, args) => { const q = JSON.parse(body); const item = { id: "fc_1", type: "function_call", call_id: "call_1", name, arguments: JSON.stringify(args), status: "completed" };
  const resp = { tools: q.tools ?? [], tool_choice: "auto", parallel_tool_calls: true, temperature: 1, top_p: 1, metadata: {}, instructions: null, max_output_tokens: null, previous_response_id: null, reasoning: { effort: null, summary: null }, store: false, text: { format: { type: "text" } }, truncation: "disabled", user: null, id: "resp_1", object: "response", created_at: 1, model: q.model, status: "completed", output: [item], incomplete_details: null, error: null, usage: { input_tokens: 11, input_tokens_details: { cached_tokens: 2 }, output_tokens: 5, output_tokens_details: { reasoning_tokens: 0 }, total_tokens: 16 } };
  let n = 0; const e = (o) => [o.type, { sequence_number: n++, ...o }];
  sse(r, [e({ type: "response.created", response: { ...resp, status: "in_progress", output: [], usage: null } }), e({ type: "response.output_item.added", output_index: 0, item: { ...item, arguments: "", status: "in_progress" } }), e({ type: "response.function_call_arguments.delta", item_id: "fc_1", output_index: 0, delta: item.arguments }), e({ type: "response.function_call_arguments.done", item_id: "fc_1", output_index: 0, arguments: item.arguments }), e({ type: "response.output_item.done", output_index: 0, item }), e({ type: "response.completed", response: resp })]); };

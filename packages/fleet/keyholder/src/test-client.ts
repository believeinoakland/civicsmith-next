// The AI tester's client: its Worker's side of the door to the keyholder.

import type { TestCallCode, TestCalls, TestCallsBinding, TestMalformed, TestName, Unanswered } from "../contract.ts";
import { ABSENT, dropped, own, type Table, unreachable } from "./client.ts";
import { ANSWERED_BY, ASKS, PROVIDER, TEST, type TesterAsks } from "./wire.ts";

const TEST_CODES: Table<TestMalformed> = { "test-malformed": true };
const CALL: Table<TestMalformed | TestCallCode> = {
  ...TEST_CODES,
  "key-awaited": true,
  "key-absent": true,
  "address-refused": true,
  "body-too-large": true,
  "provider-unavailable": true,
};

export function testCalls(binding: TestCallsBinding | null | undefined): TestCalls {
  async function ask(asks: TesterAsks, test: TestName, request: Request): Promise<Response | Unanswered> {
    if (binding === null || binding === undefined) return ABSENT;
    let response: Response;
    try {
      const headers = new Headers(request.headers);
      headers.set(TEST, test);
      headers.set(ASKS, asks);
      // The AI's redirect is its answer, and would else be followed by this call.
      response = await binding.fetch(new Request(new Request(request, { redirect: "manual" }), { headers }));
    } catch {
      return unreachable(null);
    }
    if (response.headers.has(ANSWERED_BY)) return response;
    await dropped(response);
    return unreachable(response.status);
  }
  const tell = (asks: TesterAsks, test: TestName) =>
    ask(asks, test, new Request(`https://keyholder/${asks}`, { method: "POST" }));

  return {
    async call(test, request) {
      const response = await ask("call", test, request);
      if (!(response instanceof Response) || response.headers.get(ANSWERED_BY) !== PROVIDER)
        return own<never, TestMalformed | TestCallCode>(response, CALL, () => null);
      const headers = new Headers(response.headers);
      headers.delete(ANSWERED_BY);
      const { status, statusText, body } = response;
      return { ok: true, response: new Response(body, { status, statusText, headers }) };
    },
    goesOn: async (test) =>
      own(await tell("goes-on", test), { ...TEST_CODES, "key-absent": true }, ({ key }) =>
        key === "held" || key === "awaited" ? { ok: true as const, key } : null,
      ),
    end: async (test) => own(await tell("end", test), TEST_CODES, () => ({ ok: true }) as const),
  };
}

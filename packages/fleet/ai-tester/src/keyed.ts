// The way out of a test whose AI asks for a key: each of the container's calls goes to the keyholder, which adds the key,
// and the AI's answer comes back by it.

import type { TestCalls, TestName } from "@civicsmith/fleet-keyholder";
import { KEY_SAYS, type KeySays } from "./wire.ts";

/** Sends one request of the container's by the keyholder. */
// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
export async function sentWithKey(calls: Pick<TestCalls, "call">, test: string, request: Request): Promise<Response> {
  const called = await calls.call(test as TestName, request);
  if (called.ok) {
    const { status, statusText, body } = called.response;
    const headers = new Headers(called.response.headers);
    headers.delete(KEY_SAYS);
    return new Response(body, { status, statusText, headers });
  }
  return new Response(null, { status: 503, headers: { [KEY_SAYS]: saysOf(called.code) } });
}

function saysOf(code: Extract<Awaited<ReturnType<TestCalls["call"]>>, { readonly ok: false }>["code"]): KeySays {
  switch (code) {
    case "key-awaited":
      return "awaited";
    case "key-absent":
    // No key is held under such a name, nor for any address but the one bound.
    case "test-malformed":
    case "address-refused":
      return "absent";
    case "body-too-large":
      return "too_long";
    case "provider-unavailable":
      return "unanswered";
    default:
      return "unreachable";
  }
}

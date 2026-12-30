// What each error of `provider-errors.ts` comes to: at the tester, by what its caller then does with an AI that answers
// nothing else; and at the adapters that members' runs use.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Called, Caller } from "../container/caller.ts";
import { Purse } from "../container/money.ts";
import { adapterOf } from "../src/adapters.ts";
import { FROM, ROWS, type Row, type ToAdapter, type ToTester } from "./provider-errors.ts";
import { asked, PRICES } from "./world.ts";

const never = new AbortController().signal;

async function atTester([, , form, status, body]: Row): Promise<{ means: ToTester | "answered"; isCharged: boolean }> {
  const sent: Record<string, unknown>[] = [];
  let pauses = 0;
  const purse = new Purse({ amount: "1000", currency: "USD" }, PRICES);
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const type = text.startsWith("data:") ? "text/event-stream" : "application/json";
  const adapter = adapterOf(form);
  assert.ok(adapter !== undefined);
  const caller = new Caller(asked(form).ai, adapter, false, null, purse, {
    send: async (_, init) => {
      sent.push(JSON.parse(init.body));
      return new Response(text, { status, headers: { "content-type": type } });
    },
    now: () => 0,
    pause: async () => {
      pauses += 1;
    },
    limit: () => never,
    closing: never,
    ending: never,
  });
  const called = await caller.say({ told: "", tools: [], history: [] }, [{ kind: "words", text: "ASKED" }]);
  return { means: meant(called, sent, pauses), isCharged: purse.totals().callsWithoutMoney > 0 };
}

function meant(called: Called, sent: readonly Record<string, unknown>[], pauses: number): ToTester | "answered" {
  if (called.ok) {
    if (called.isFiltered) return "filtered";
    if (called.reply.calls.length > 0) return "miswritten";
    return called.reply.stopped === "length" ? "cut" : "answered";
  }
  if (called.why === "unreached" && pauses > 0) return "busy";
  if (called.why !== "form_refused") return called.why as ToTester;
  if (sent.some((one) => "max_completion_tokens" in one)) return "limit_renamed";
  if (sent.length > 1)
    return sent.some((one) => !("store" in one)) && "store" in (sent[0] ?? {}) ? "store_unknown" : "writes_less";
  return "form_refused";
}

function atAdapter([, , form, status, body]: Row): ToAdapter | "answered" {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const got = adapterOf(form)?.read({ by: "request", status, headers: {}, body: text });
  assert.ok(got !== undefined);
  if ("what" in got) return got.what;
  return got.stopped === "refused" ? "filtered" : got.stopped === "length" ? "cut" : "answered";
}

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
for (const row of ROWS) {
  const [what, from, , status, , tester, adapter, charged] = row;
  test(`${what} (${status}; ${from === "memory" ? FROM.memory : from})`, async () => {
    const got = await atTester(row);
    assert.deepEqual(
      { tester: got.means, adapter: atAdapter(row), isCharged: got.isCharged },
      { tester, adapter, isCharged: charged !== undefined },
    );
  });
}

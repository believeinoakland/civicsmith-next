// A stand-in for the keyholder, by its contract: it holds the key of one test once the test's owner has sent the form, and
// adds it to that test's calls.

import type {
  GiveForm,
  Keyholder,
  TestCallCode,
  TestCalls,
  TestMalformed,
  TestName,
  Unanswered,
} from "@civicsmith/fleet-keyholder";
import { KEY } from "./provider.ts";

type Test = {
  readonly address: string;
  readonly credential: "bearer" | "x-api-key";
  key: string | null;
};

const UNREACHABLE: Unanswered = { ok: false, code: "keyholder-unreachable", status: null };
const GIVE: GiveForm = {
  action: "https://keyholder.example/give-test",
  ticket: "a-ticket",
  ticketField: "ticket",
  givenField: "given",
};
export const FORM = { form: GIVE, lapses: "2026-12-22T10:15:00.000Z" };

/** `gives` is whether the form is sent as soon as it is there. */
export function keyholderOf(outside: (request: Request) => Promise<Response>, gives = true) {
  const tests = new Map<TestName, Test>();
  const made = {
    tests,
    /** What was asked of it, in order. */
    asked: [] as string[],
    isUp: true,
    /** What it answers every call with, in place of making it. */
    refuses: null as TestCallCode | TestMalformed | null,
    give: (key = KEY) => {
      for (const test of tests.values()) test.key ??= key;
    },
  };
  const main: Pick<Keyholder, "beginTest" | "endTest"> = {
    async beginTest({ test, address, credential }) {
      made.asked.push(`begin ${address} ${credential}`);
      if (!made.isUp) return UNREACHABLE;
      if (tests.get(test)?.key) return { ok: false, code: "test-taken" };
      tests.set(test, { address, credential, key: gives ? KEY : null });
      return { ok: true, lapsesAt: FORM.lapses, give: GIVE };
    },
    async endTest(test) {
      if (!made.isUp) return UNREACHABLE;
      tests.delete(test);
      return { ok: true };
    },
  };
  const tester: TestCalls = {
    async call(test, request) {
      if (!made.isUp) return UNREACHABLE;
      if (made.refuses !== null) return { ok: false, code: made.refuses };
      const held = tests.get(test);
      if (held === undefined) return { ok: false, code: "key-absent" };
      if (request.method !== "POST" || request.url !== held.address) return { ok: false, code: "address-refused" };
      if (held.key === null) return { ok: false, code: "key-awaited" };
      const headers = new Headers(request.headers);
      if (held.credential === "bearer") headers.set("authorization", `Bearer ${held.key}`);
      else headers.set("x-api-key", held.key);
      try {
        return { ok: true, response: await outside(new Request(request, { headers })) };
      } catch {
        return { ok: false, code: "provider-unavailable" };
      }
    },
    async goesOn(test) {
      made.asked.push("goes on");
      const held = tests.get(test);
      if (held === undefined) return { ok: false, code: "key-absent" };
      return { ok: true, key: held.key === null ? "awaited" : "held" };
    },
    async end(test) {
      made.asked.push("end");
      return main.endTest(test);
    },
  };
  return { made, main, tester };
}

// The client: each call is one request over the binding, and an answer is taken only in a shape the contract states,
// since the tester that answers may be another build.

import type { Keyholder, TestName } from "@civicsmith/fleet-keyholder";
import { AI_PARTS } from "@civicsmith/found-ai-gate";
import type {
  AiTester,
  KeyForm,
  Started,
  TestAsked,
  TesterBinding,
  TesterVersion,
  TestFound,
  TestState,
  UseTotals,
} from "../contract.ts";
import { type AdapterName, CALLS } from "./adapters.ts";
import { callsTo, readAsked } from "./asked.ts";
import {
  ANSWERED_BY,
  ENDED_EARLY,
  FAILED,
  type Fields,
  isCount,
  isDisclosure,
  isFields,
  isTestId,
  isText,
  PATHS,
  TESTER,
} from "./wire.ts";

type Refused = Extract<Started, { readonly ok: false }>["code"];
const REFUSED: { readonly [C in Refused]: true } = {
  tester_unavailable: true,
  key_route_unavailable: true,
  start_unknown: true,
  adapter_unknown: true,
  address_refused: true,
  prices_unstated: true,
  test_malformed: true,
};
const UNSEALED: { readonly [C in NonNullable<TestFound["unsealed"]>]: true } = {
  no_results_key: true,
  no_challenge: true,
  own_set: true,
  too_long: true,
};
const VERDICTS: { readonly [V in TestFound["parts"]["ask"]["verdict"]]: true } = {
  passes: true,
  passes_with_limits: true,
  not_suitable: true,
  not_rated: true,
  not_tested: true,
};
const SEALS: { readonly [S in TesterVersion["seals"]]: true } = {
  ready: true,
  no_results_key: true,
  results_key_malformed: true,
};
const isIn = (table: { readonly [code: string]: true }, v: unknown): boolean => isText(v) && Object.hasOwn(table, v);

const isSpent = (v: unknown): v is UseTotals =>
  isFields(v) &&
  [v.calls, v.tokens, v.callsWithoutTokens, v.callsWithoutMoney].every(isCount) &&
  Array.isArray(v.money) &&
  v.money.every((m) => isFields(m) && isText(m.amount) && isText(m.currency));

const isFound = (v: unknown): v is TestFound =>
  isFields(v) &&
  isFields(v.parts) &&
  AI_PARTS.every((part) => {
    const result = (v.parts as Fields)[part];
    return isFields(result) && isIn(VERDICTS, result.verdict);
  }) &&
  isFields(v.measure) &&
  isText(v.day) &&
  (v.endedEarly === null || isIn(ENDED_EARLY, v.endedEarly)) &&
  isSpent(v.spent) &&
  isDisclosure(v.disclosure) &&
  (v.sealed === null ? isIn(UNSEALED, v.unsealed) : isText(v.sealed) && v.unsealed === null) &&
  (v.holds === null || isFields(v.holds));

function isState(v: unknown): v is TestState {
  if (!isFields(v)) return false;
  if (v.state === "running")
    return (
      Array.isArray(v.partsDone) &&
      v.partsDone.every((part) => (AI_PARTS as readonly unknown[]).includes(part)) &&
      isSpent(v.spent) &&
      isDisclosure(v.disclosure)
    );
  if (v.state === "failed") return isIn(FAILED, v.because) && isSpent(v.spent) && isDisclosure(v.disclosure);
  return v.state === "found" && isFound(v.found);
}

type KeyRoute = Pick<Keyholder, "beginTest" | "endTest">;

export function aiTester(binding: TesterBinding | null, keyholder: KeyRoute | null): AiTester {
  async function ask(path: string, method: string, given?: unknown): Promise<unknown> {
    try {
      const init = given === undefined ? { method } : { method, body: JSON.stringify(given) };
      const answer = await binding?.fetch(`https://${TESTER}${path}`, init);
      return answer?.headers.get(ANSWERED_BY) === TESTER ? await answer.json() : null;
    } catch {
      return null;
    }
  }
  async function read(test: string): Promise<TestState | null> {
    // An id in another form was never a test's.
    if (!isTestId(test)) return null;
    const answer = await ask(PATHS.read, "POST", { test });
    if (isFields(answer) && answer.state === "none") return null;
    return isState(answer) ? answer : { state: "unreachable" };
  }
  /** Has the keyholder await the test's key, bound to the one address the test's calls go to. */
  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  async function formFor(given: TestAsked): Promise<Started> {
    // Judged here as the tester will, so that no form is made for a test it refuses.
    const read = readAsked(given);
    if (!read.ok) return read;
    const { asked, address } = read;
    const adapter = asked.ai.adapter as AdapterName;
    const begun = await keyholder?.beginTest({
      test: asked.test as TestName,
      address: callsTo(address, adapter),
      credential: CALLS[adapter].credential,
    });
    if (begun?.ok) return { ok: true, value: { form: begun.give, lapses: begun.lapsesAt } satisfies KeyForm };
    switch (begun?.code) {
      case "test-taken":
        return { ok: true, value: null };
      case "address-not-public":
        return { ok: false, code: "address_refused" };
      default:
        return { ok: false, code: "key_route_unavailable" };
    }
  }

  /** Starts the test, and answers whether it was, or is over already. */
  async function started(test: TestAsked): Promise<Refused | "started" | "over"> {
    const answer = await ask(PATHS.start, "POST", test);
    if (isFields(answer) && answer.ok === true) return answer.over === true ? "over" : "started";
    if (isFields(answer) && isIn(REFUSED, answer.code)) return answer.code as Refused;
    // The request may have come through, and only its answer been lost.
    const state = await read(test?.test);
    if (state === null) return "tester_unavailable";
    if (state.state === "unreachable") return "start_unknown";
    return state.state === "running" ? "started" : "over";
  }

  return Object.freeze({
    start: async (test) => {
      if (binding === null) return { ok: false, code: "tester_unavailable" };
      const form: Started = test?.withKey === true ? await formFor(test) : { ok: true, value: null };
      if (!form.ok) return form;
      const came = await started(test);
      if (came === "started") return form;
      // One that may have begun goes on waiting for its key, until the form lapses. No other has a use for one: the
      // keyholder remembers no test that ended, and only the tester can say that this one did.
      if (test?.withKey === true && came !== "start_unknown") await keyholder?.endTest(test.test as TestName);
      return came === "over" ? { ok: true, value: null } : { ok: false, code: came };
    },
    read,
    stop: async (test) => {
      if (!isTestId(test)) return true;
      const answer = await ask(PATHS.stop, "POST", { test });
      await keyholder?.endTest(test as TestName);
      return isFields(answer) && answer.ok === true;
    },
    version: async () => {
      const answer = await ask(PATHS.version, "GET");
      if (!isFields(answer) || !isIn(SEALS, answer.seals)) return null;
      const { build, container, keyholder: isBound, service, seals } = answer;
      if (!(build === null || isText(build)) || typeof container !== "boolean" || typeof service !== "boolean")
        return null;
      // A build that says nothing of a keyholder knows no way to one.
      return { build, container, keyholder: isBound === true, service, seals: seals as TesterVersion["seals"] };
    },
  } satisfies AiTester);
}

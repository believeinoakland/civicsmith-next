// The client: each call is one request over the binding, and an answer is taken only in a shape the contract states,
// since the tester that answers may be another build.

import { AI_PARTS } from "@civicsmith/found-ai-gate";
import type { AiTester, Started, TesterBinding, TesterVersion, TestFound, TestState, UseTotals } from "../contract.ts";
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

export function aiTester(binding: TesterBinding | null): AiTester {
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
  return Object.freeze({
    start: async (test) => {
      if (binding === null) return { ok: false, code: "tester_unavailable" };
      const answer = await ask(PATHS.start, "POST", test);
      if (isFields(answer) && answer.ok === true) return { ok: true, value: true };
      if (isFields(answer) && isIn(REFUSED, answer.code)) return { ok: false, code: answer.code as Refused };
      // The request may have come through, and only its answer been lost.
      const state = await read(test?.test);
      if (state === null) return { ok: false, code: "tester_unavailable" };
      return state.state === "unreachable" ? { ok: false, code: "start_unknown" } : { ok: true, value: true };
    },
    read,
    stop: async (test) => {
      if (!isTestId(test)) return true;
      const answer = await ask(PATHS.stop, "POST", { test });
      return isFields(answer) && answer.ok === true;
    },
    version: async () => {
      const answer = await ask(PATHS.version, "GET");
      if (!isFields(answer) || !isIn(SEALS, answer.seals)) return null;
      const { build, container, service, seals } = answer;
      if (!(build === null || isText(build)) || typeof container !== "boolean" || typeof service !== "boolean")
        return null;
      return { build, container, service, seals: seals as TesterVersion["seals"] };
    },
  } satisfies AiTester);
}

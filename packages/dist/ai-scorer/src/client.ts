// The callers' side of the wire. Whatever does not come back whole and in form is no answer.
import type { ServiceReach } from "@civicsmith/dist-ai-list";
import type { ScorerActs } from "../contract.ts";
import { ACTS_PATH } from "./routes.ts";

type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };

const isAnswer = (answer: unknown): answer is Answer =>
  typeof answer === "object" &&
  answer !== null &&
  "ok" in answer &&
  (answer.ok === true ? "value" in answer : answer.ok === false && "code" in answer && typeof answer.code === "string");

export function scorerActs(reach: ServiceReach, credential: string): ScorerActs {
  const act =
    (name: keyof ScorerActs) =>
    async (given: unknown = null): Promise<Answer> => {
      try {
        const response = await reach.fetch(`${reach.address}${ACTS_PATH}${name}`, {
          method: "POST",
          headers: { authorization: `Bearer ${credential}` },
          body: JSON.stringify(given),
        });
        const answer: unknown = await response.json();
        if (isAnswer(answer)) return answer;
      } catch {
        // Answered below.
      }
      return { ok: false, code: "scorer_unreachable" };
    };
  const acts: { readonly [N in keyof ScorerActs]: (given?: unknown) => Promise<Answer> } = {
    state: act("state"),
    scoreWaiting: act("scoreWaiting"),
    scoreAgain: act("scoreAgain"),
    startRun: act("startRun"),
    runs: act("runs"),
    readRun: act("readRun"),
    stopRun: act("stopRun"),
  };
  return Object.freeze(acts) as unknown as ScorerActs;
}

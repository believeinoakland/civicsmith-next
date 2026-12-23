// The client the main program uses: each method is one request over its binding, and an answer is taken only in a form
// the contract states, since the worker that answers may be of another build.

import type { Agent, AgentBinding, AgentVersion, Unanswered } from "../contract.ts";
import { isOneAnswered } from "./checks.ts";
import { type Fields, fieldsIn, isFields, isText } from "./values.ts";
import { messagesOut, PATHS, type Path, WORKER } from "./wire.ts";

const isTexts = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every(isText);
const isTaken = (value: unknown): value is { readonly ok: true } => isFields(value) && value.ok === true;

function isVersion(value: unknown): value is AgentVersion {
  if (!isFields(value) || value.ok !== true || !isFields(value.bound) || !Array.isArray(value.adapters)) return false;
  const { desk, gateway, keyholder, federated, references } = value.bound;
  return (
    (value.build === null || isText(value.build)) &&
    fieldsIn(value.adapters).filter(({ name, version }) => isText(name) && typeof version === "number").length ===
      value.adapters.length &&
    [desk, gateway, keyholder].every((one) => typeof one === "boolean") &&
    isTexts(federated) &&
    isTexts(references)
  );
}

export function agent(binding: AgentBinding | null | undefined): Agent {
  async function ask<T>(path: Path, given: Fields | null, is: (value: unknown) => value is T): Promise<T | Unanswered> {
    // canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
    if (binding === null || binding === undefined) return { ok: false, code: "worker_absent" };
    let status: number | null = null;
    let answer: unknown;
    try {
      const response = await binding.fetch(
        `https://${WORKER}${path}`,
        given === null ? { method: "GET" } : { method: "POST", body: JSON.stringify(given) },
      );
      status = response.status;
      answer = await response.json();
    } catch (failure) {
      // A body that arrived whole and is not JSON is a parse error; anything else means that no answer arrived.
      if (!(failure instanceof SyntaxError)) return { ok: false, code: "worker_unreachable", status: null };
    }
    const isWorkers = isFields(answer) && answer.worker === WORKER;
    if (!isWorkers && status !== 200) return { ok: false, code: "worker_unreachable", status };
    if (!isWorkers) return { ok: false, code: "other_build" };
    const { worker: _, ...said } = answer as Fields;
    return is(said) ? said : { ok: false, code: "other_build" };
  }
  return Object.freeze<Agent>({
    version: () => ask(PATHS.version, null, isVersion),
    takeUp: async ({ run, segment, bearer }) => {
      const taken = await ask(PATHS.takeUp, { run, segment, bearer }, isTaken);
      return taken.ok ? { ok: true } : taken;
    },
    drop: async (run) => {
      const dropped = await ask(PATHS.drop, { run }, isTaken);
      return dropped.ok ? { ok: true } : dropped;
    },
    askOnce: ({ call, ai, leave, told, messages, answer }) =>
      ask(PATHS.askOnce, { call, ai, leave, told, messages: messagesOut(messages), answer }, isOneAnswered),
  });
}

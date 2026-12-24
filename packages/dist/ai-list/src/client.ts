// The callers' side of the wire. Whatever does not come back whole and in form is no answer.
import { type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { ListSource, SendToService } from "@civicsmith/slice-ai-accounts";
import type { Challenge, ListActs, ServiceReach } from "../contract.ts";
import { AI_LIST_ROUTES } from "./routes.ts";
import { isObject } from "./shapes.ts";

type Answer = Outcome<unknown, string, object>;

async function ask(reach: ServiceReach, path: string, init: RequestInit): Promise<unknown> {
  try {
    const response = await reach.fetch(`${reach.address}${path}`, init);
    return await response.json();
  } catch {
    return null;
  }
}

async function post(reach: ServiceReach, path: string, body: string, credential?: string): Promise<Answer> {
  const headers = credential === undefined ? {} : { headers: { authorization: `Bearer ${credential}` } };
  // The body goes as bytes, for which the platform adds no header of its own.
  const answer = await ask(reach, path, { method: "POST", body: new TextEncoder().encode(body), ...headers });
  if (isObject(answer) && answer.ok === true && "value" in answer) return { ok: true, value: answer.value };
  if (isObject(answer) && answer.ok === false && typeof answer.code === "string") return answer as unknown as Answer;
  return { ok: false, code: "service_unreachable" };
}

export function listSource(reach: ServiceReach): ListSource {
  return async () => {
    const answer = await ask(reach, AI_LIST_ROUTES.list, { method: "GET" });
    if (!isObject(answer)) return null;
    const { text, signature } = answer;
    return typeof text === "string" && typeof signature === "string" ? { text, signature } : null;
  };
}

export function sendToService(reach: ServiceReach): SendToService {
  return async (sent) => {
    const answer =
      sent.what === "test_results"
        ? await post(reach, AI_LIST_ROUTES.results, sent.sealed)
        : await post(reach, AI_LIST_ROUTES.counts, JSON.stringify(sent.counts));
    return answer.ok;
  };
}

export async function askChallenge(reach: ServiceReach): Promise<Challenge | null> {
  const answer = await post(reach, AI_LIST_ROUTES.challenge, "");
  if (!answer.ok || !isObject(answer.value)) return null;
  const { challenge, expires } = answer.value;
  const read = parseInstant(expires);
  return typeof challenge === "string" && read.ok ? { challenge, expires: read.value } : null;
}

export function listActs(reach: ServiceReach, credential: string): ListActs {
  const act =
    (name: keyof ListActs) =>
    async (given: unknown = null): Promise<Answer> =>
      post(reach, `${AI_LIST_ROUTES.acts}${name}`, JSON.stringify(given), credential);
  const acts: { readonly [N in keyof ListActs]: (given?: unknown) => Promise<Answer> } = {
    setFacts: act("setFacts"),
    statedFacts: act("statedFacts"),
    admitAi: act("admitAi"),
    restorePlan: act("restorePlan"),
    mark: act("mark"),
    marksSeen: act("marksSeen"),
    waitingResults: act("waitingResults"),
    takeSealed: act("takeSealed"),
    recordResult: act("recordResult"),
    discardSealed: act("discardSealed"),
    claimedNames: act("claimedNames"),
    checkName: act("checkName"),
    withdrawName: act("withdrawName"),
    sharedCounts: act("sharedCounts"),
    state: act("state"),
  };
  return Object.freeze(acts) as unknown as ListActs;
}

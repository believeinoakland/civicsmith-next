// Asks Civicsmith's service for a challenge, by its paths and answers as `dist/ai-list` states them.

import { isFields, isText } from "../src/wire.ts";
import type { CallerDeps } from "./caller.ts";

/** The most characters of sealed results the service takes. */
export const SEALED_MAX = 16 * 1024 * 1024;
const TRIES = 3;
const ASK_MS = 30_000;

/** A new challenge, or `null` where the service gave none. The request says nothing of who asks. */
export async function askChallenge(
  service: string,
  { send, pause, limit, ending }: Pick<CallerDeps, "send" | "pause" | "limit" | "ending">,
): Promise<string | null> {
  for (let tries = 1; tries <= TRIES && !ending.aborted; tries++) {
    try {
      const signal = AbortSignal.any([ending, limit(ASK_MS)]);
      const response = await send(`${service}/ai/challenge`, {
        method: "POST",
        headers: {},
        body: "",
        redirect: "manual",
        signal,
      });
      const answer: unknown = await response.json();
      const challenge =
        isFields(answer) && answer.ok === true && isFields(answer.value) ? answer.value.challenge : null;
      if (isText(challenge) && /^[\x21-\x7e]{1,1000}$/.test(challenge)) return challenge;
    } catch {
      // Asked again, below.
    }
    if (tries < TRIES) await pause(2_000 * tries, ending);
  }
  return null;
}

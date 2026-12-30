// Asking what is neither Cloudflare's management nor its sign-in: a copy's own address, and the public registry of
// images. No permission is within reach here, so none is ever sent.
import type { InstallerReach } from "../contract.ts";

/** How long an address has to answer, in milliseconds, and the most characters of an answer that are read. */
const ANSWER_WAITED = 8_000;
const ANSWER_MOST = 1_000_000;

export type Answer = { readonly status: number; readonly text: string };

/** Asks an address and answers what it said, its text empty where that is too long; or `null` where no answer came in
 *  time. It follows no other address. */
export async function askOutside(
  reach: InstallerReach,
  address: string,
  how: { readonly method?: "GET" | "HEAD"; readonly headers?: Readonly<Record<string, string>> } = {},
): Promise<Answer | null> {
  const giving = new AbortController();
  const asked = async (): Promise<Answer | null> => {
    try {
      const response = await reach.fetch(new Request(address, { ...how, redirect: "manual", signal: giving.signal }));
      return { status: response.status, text: await textWithin(response, ANSWER_MOST) };
    } catch {
      return null;
    }
  };
  const answer = await Promise.race([asked(), reach.wait(ANSWER_WAITED).then(() => null)]);
  giving.abort();
  return answer;
}

/** An answer's text, or none of it where it is longer than `most`. */
async function textWithin(response: Response, most: number): Promise<string> {
  let text = "";
  const decoder = new TextDecoder();
  for await (const piece of response.body ?? []) {
    text += decoder.decode(piece, { stream: true });
    if (text.length > most) return "";
  }
  return text + decoder.decode();
}

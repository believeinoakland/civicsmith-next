// Exa, reached by the search that the hosting platform offers in the team's own account (`env.AI.websearch()`). By
// https://developers.cloudflare.com/web-search/how-to-use/ (its request and answer), /web-search/providers/ (Exa's row)
// and https://developers.cloudflare.com/ai-gateway/reference/troubleshooting/ (its codes); with what the platform
// answered when it was tried, which those pages leave out: 402 `web_search_payment_required` with no credit, and 400
// "Please configure AI Gateway" to an account's first request, the next being answered.
import type { EngineId, HttpAnswer } from "../../contract.ts";
import { deepFreeze } from "../freeze.ts";
import {
  ABSENT,
  type Came,
  type EngineAdapter,
  jsonOf,
  NO_CREDIT,
  RESULTS_MOST,
  resultsOf,
  retryAfter,
  SET_UP_REFUSED,
  UNREACHED,
  under,
} from "./adapter.ts";

// https://developers.cloudflare.com/api/resources/ai_gateway/methods/create/ names the settings;
// https://developers.cloudflare.com/ai-gateway/observability/logging/ says what each keeps out: a header would do it for
// one request, and the binding's search takes none.
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export const SEARCH_GATEWAY = Object.freeze({
  collect_logs: false,
  logpush: false,
  cache_ttl: 0,
  authentication: true,
} as const);

/** The provider is always said: the platform's own default is another engine. */
const PROVIDER = "exa";
/** The gateway's code for an engine that gave it no answer, which it answers with 400. */
const NOT_ANSWERED = "2005";
/** Its code for a gateway set to take only the team's own key with the engine, which it answers with 400. */
const OWN_KEY_REQUIRED = "2044";
/** What it says to an account's first request, while it readies itself. */
const UNREADIED = /configure AI Gateway/iu;
/** What it says where the credit is used up, answered with 402 or, by a code it has for other things too, 403. */
const UNPAID = /Insufficient balance/iu;

const row = deepFreeze({
  engine: "exa" as EngineId,
  name: "Exa",
  reached: "hosting_account",
  terms: {
    trainsOnSearches: true,
    licenseForGood: true,
    keepsDays: null,
    asksNothingPersonal: true,
    said: [
      {
        words:
          "Query Data is used to improve our products and technology, including by training and fine-tuning models that power our Services",
        page: "https://exa.ai/privacy-policy",
        read: "2026-12-23",
      },
      {
        words:
          "You grant us a nonexclusive, royalty-free, transferable, sub-licensable, worldwide, perpetual and irrevocable license to access, use, host, cache, store, reproduce, transmit, display, publish, distribute, and modify any User Input and Output",
        page: "https://exa.ai/assets/Exa_Labs_Terms_of_Service.pdf",
        read: "2026-12-23",
      },
      {
        words: "you should not input personal information in these fields",
        page: "https://exa.ai/privacy-policy",
        read: "2026-12-23",
      },
    ],
  },
} as const);

/** What an answer that is no list of results means, `said` being its words. */
function notAnswered({ status, headers }: HttpAnswer, said: string, now: number): Came {
  if (status >= 500 || status === 408) return UNREACHED;
  if (status === 429) return { came: "refused", askAgain: retryAfter(headers.get("retry-after"), now) };
  if (status === 402 || said.includes("web_search_payment_required") || (status === 403 && UNPAID.test(said)))
    return NO_CREDIT;
  const isCode = (code: string) => new RegExp(`"code":"?${code}\\b`, "u").test(said);
  if (isCode(NOT_ANSWERED)) return UNREACHED;
  // The gateway named is not there or not set as it must be, the account may not use one, or it was never readied.
  if ([401, 403, 404].includes(status) || isCode(OWN_KEY_REQUIRED) || UNREADIED.test(said)) return SET_UP_REFUSED;
  return status >= 400 ? { came: "refused", askAgain: null } : UNREACHED;
}

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const exa: EngineAdapter = Object.freeze<EngineAdapter>({
  row,
  keyProvider: null,
  search: async ({ hosting }, words, _connection, now, isOver) => {
    if (hosting === null) return ABSENT;
    const ask = () =>
      hosting.search.websearch({
        gatewayId: hosting.gateway,
        query: words,
        provider: PROVIDER,
        limit: RESULTS_MOST,
      });
    let response = await ask();
    let body = jsonOf(await response.text());
    const said = () => JSON.stringify(body ?? "");
    if (response.status === 400 && UNREADIED.test(said())) {
      // Whoever asked was told that no answer came, so the words are not sent again.
      if (isOver()) return UNREACHED;
      response = await ask();
      body = jsonOf(await response.text());
    }
    return response.status === 200 ? resultsOf(under(body, "items")) : notAnswered(response, said(), now);
  },
});

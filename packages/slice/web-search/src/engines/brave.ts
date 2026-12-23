// Brave, a service asked with the team's key, which the keyholder holds and adds: this names a connection, a route and
// what is asked, and is given the service's answer. By
// https://api-dashboard.search.brave.com/api-reference/web/search/post (its request and answer, its codes) and
// https://api-dashboard.search.brave.com/documentation/guides/rate-limiting (its limits, and that it sends no
// `Retry-After`).
import type { RouteName } from "@civicsmith/fleet-keyholder";
import type { EngineId } from "../../contract.ts";
import { deepFreeze } from "../freeze.ts";
import { textOf } from "../platform.ts";
import {
  ABSENT,
  type Came,
  type EngineAdapter,
  jsonOf,
  KEY_REFUSED,
  NO_CREDIT,
  RESULTS_MOST,
  resultsOf,
  SET_UP_REFUSED,
  UNREACHED,
  under,
} from "./adapter.ts";

/** The keyholder's row for the service, and the one route of it that searches. */
const KEY_PROVIDER = "brave-search";
const ROUTE = "web-search" as RouteName;

const row = deepFreeze({
  engine: "brave" as EngineId,
  name: "Brave",
  reached: "service_key",
  terms: {
    trainsOnSearches: false,
    licenseForGood: false,
    keepsDays: 90,
    asksNothingPersonal: false,
    said: [
      {
        words:
          "A record of search queries submitted to the Brave Search API via a customer’s Search API account is retained for a maximum of 90 days for the purpose of billing Search API account holders and for troubleshooting subject to Brave’s legal obligations.",
        page: "https://api-dashboard.search.brave.com/documentation/resources/privacy-notice",
        read: "2026-12-23",
      },
      {
        words: "Queries never shared or trained on",
        page: "https://brave.com/search/api/",
        read: "2026-12-22",
      },
    ],
  },
} as const);

/** The codes by which the service says that the key is not one it honors for this. */
const KEY_CODES = [
  "SUBSCRIPTION_TOKEN_INVALID",
  "SUBSCRIPTION_NOT_FOUND",
  "OPTION_NOT_IN_PLAN",
  "RESOURCE_NOT_ALLOWED",
];

/** When the limit reached ends: the headers list each limit's seconds, that of a second first and that of the month
 *  next. */
function resets(header: string | undefined, isMonth: boolean, now: number): number | null {
  const seconds = header?.split(",")[isMonth ? 1 : 0]?.trim() ?? "";
  return /^\d{1,9}$/u.test(seconds) ? now + Number(seconds) * 1000 : null;
}

function notAnswered(status: number, headers: Readonly<Record<string, string>>, said: unknown, now: number): Came {
  if (status >= 500 || status === 408) return UNREACHED;
  if (status === 402) return NO_CREDIT;
  const code = String(under(said, "error", "code") ?? "");
  if (status === 429)
    return { came: "refused", askAgain: resets(headers["x-ratelimit-reset"], code === "QUOTA_LIMITED", now) };
  if (status === 401 || status === 403 || KEY_CODES.includes(code)) return KEY_REFUSED;
  return status >= 400 ? { came: "refused", askAgain: null } : UNREACHED;
}

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const brave: EngineAdapter = Object.freeze<EngineAdapter>({
  row,
  keyProvider: KEY_PROVIDER,
  search: async ({ keyholder }, words, connection, now) => {
    if (keyholder === null || connection === null) return ABSENT;
    const answer = await keyholder.call({
      connection,
      route: ROUTE,
      // The words are searched as they were given: the service would else put its own spelling in their place. Its marks
      // around matched words would stand in a result's words as though the page had them.
      body: JSON.stringify({
        q: words,
        count: RESULTS_MOST,
        result_filter: ["web"],
        spellcheck: false,
        text_decorations: false,
      }),
    });
    if (!answer.ok)
      switch (answer.code) {
        case "not-connected":
        case "sign-in-ended":
        case "token-lapsed":
        case "token-unreadable":
          return KEY_REFUSED;
        case "keyholder-unreachable":
        case "provider-unavailable":
        case "provider-redirected":
          return UNREACHED;
        default:
          return SET_UP_REFUSED;
      }
    const said = jsonOf(await textOf(answer.body));
    if (answer.status !== 200) return notAnswered(answer.status, answer.headers, said, now);
    // An answer with no web result leaves the part out.
    const web = under(said, "web");
    return under(said, "type") === "search" && (web === undefined || web === null)
      ? { came: "results", results: [] }
      : resultsOf(under(web, "results"));
  },
});

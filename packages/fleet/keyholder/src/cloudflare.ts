// Requests to Cloudflare's own service with the team's own key to its account. What Cloudflare says of a failure is dropped,
// and only its status is judged: its words may quote what it was sent.

import type { KeyStoreAt, Refused } from "../contract.ts";
import type { Outside } from "./deps.ts";
import { STORE_WAIT_MS } from "./limits.ts";
import { type Fields, fieldsOf, isFields } from "./wire.ts";

/** Where the installation is at Cloudflare, with the team's key to it, opened. */
export type At = KeyStoreAt & { readonly token: string };
type Asked<T, Code extends string> = { readonly ok: true; readonly value: T } | Refused<Code>;

const SERVICE = "https://api.cloudflare.com/client/v4/accounts";
export const accountOf = ({ account }: KeyStoreAt): string => `${SERVICE}/${account}`;

/** The most entries a page of a list has, and the most pages read: more than the store has room for. */
const PAGE = 100;
const PAGES = 10;

/** Statuses that say nothing of the request itself, so that asking again may do. */
const PASSING = new Set([408, 429]);
/** Whether a status says that Cloudflare refused what was asked. */
export const isRefusal = (status: number | null): boolean =>
  status !== null && status >= 400 && status < 500 && !PASSING.has(status);

/** The requests made for one purpose. `codeOf` takes the status of an answer that is no success, or `null` where none
 *  came or it could not be read, and returns the purpose's code for it. */
export function cloudflare<Code extends string>(codeOf: (status: number | null) => Code) {
  const refused = (status: number | null): Refused<Code> => ({ ok: false, code: codeOf(status) });

  /** Asks Cloudflare, and returns its `result`. The status `nullAt` is an answer too: `null`. */
  async function ask(
    { fetch, limit }: Outside,
    { token }: At,
    method: "GET" | "POST" | "PUT" | "DELETE",
    url: string,
    { body, nullAt }: { readonly body?: Fields | readonly Fields[]; readonly nullAt?: number } = {},
  ): Promise<Asked<unknown, Code>> {
    const headers = new Headers({ authorization: `Bearer ${token}` });
    if (body !== undefined) headers.set("content-type", "application/json");
    let status: number;
    let answer: Fields | null;
    try {
      const given = body === undefined ? null : JSON.stringify(body);
      const response = await fetch(
        new Request(url, { method, headers, body: given, redirect: "manual", signal: limit(STORE_WAIT_MS) }),
      );
      status = response.status;
      answer = fieldsOf(await response.text());
    } catch {
      return refused(null);
    }
    if (status >= 200 && status < 300 && answer?.success === true) return { ok: true, value: answer.result };
    return status === nullAt ? { ok: true, value: null } : refused(status);
  }

  /** Every entry of a list that `keep` takes. A list longer than is read is not one this keyholder can answer for. */
  async function listed(
    outside: Outside,
    at: At,
    url: string,
    keep: (entry: Fields) => boolean,
  ): Promise<Asked<readonly Fields[], Code>> {
    const kept: Fields[] = [];
    for (let page = 1; page <= PAGES; page++) {
      const asked = await ask(
        outside,
        at,
        "GET",
        `${url}${url.includes("?") ? "&" : "?"}per_page=${PAGE}&page=${page}`,
      );
      if (!asked.ok) return asked;
      if (!Array.isArray(asked.value)) return refused(null);
      kept.push(...(asked.value as unknown[]).filter(isFields).filter(keep));
      if (asked.value.length < PAGE) return { ok: true, value: kept };
    }
    return refused(null);
  }

  /** Deletes an entry of the list at `url`. One that is not there answers `null`. */
  const removed = (outside: Outside, at: At, url: string, id: unknown): Promise<Asked<unknown, Code>> =>
    typeof id === "string" && id !== ""
      ? ask(outside, at, "DELETE", `${url}/${encodeURIComponent(id)}`, { nullAt: 404 })
      : Promise.resolve(refused(null));

  return { ask, listed, removed, unreadable: codeOf(null) };
}

/** The requests made for one purpose, and its code for an answer that could not be read. */
export type Service<Code extends string> = ReturnType<typeof cloudflare<Code>>;

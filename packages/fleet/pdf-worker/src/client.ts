// The typed client over the main program's binding, and the check of what comes back through it.

import type {
  NotReadCode,
  OverWorkerBound,
  PagesRead,
  PageText,
  PageUnread,
  PdfWorker,
  PdfWorkerBinding,
  ReadAnswer,
  ReadRequest,
  RequestMalformed,
  RouteUnknown,
  Unanswered,
  VersionAnswer,
} from "../contract.ts";
import { routes } from "./routes.ts";

type Fields = Readonly<Record<string, unknown>>;

const pageUnread: Readonly<Record<PageUnread, true>> = {
  "no-text-recovered": true,
  "page-unreadable": true,
  "page-over-bound": true,
};

const notRead: Readonly<Record<NotReadCode, true>> = {
  "file-not-found": true,
  "password-required": true,
  "document-unreadable": true,
  "digest-mismatch": true,
  "store-not-bound": true,
  "file-unreadable": true,
};

const requestFields: Readonly<Record<RequestMalformed["field"], true>> = {
  body: true,
  key: true,
  parts: true,
  digest: true,
  from: true,
  count: true,
};

const overBound: Readonly<Record<OverWorkerBound["key"], true>> = {
  "limit.pdf.bytes": true,
  "limit.pdf.worker_bytes": true,
};

const isOneOf = <K extends string>(keys: Readonly<Record<K, true>>, value: unknown): value is K =>
  typeof value === "string" && Object.hasOwn(keys, value);

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null;

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

const isBuild = (value: unknown): value is string | null => value === null || typeof value === "string";

/** Whether these may be where the lines of a text stand: one for each, and none for a blank one alone. */
const isPlaces = (value: unknown, text: string): value is NonNullable<PageText["lines"]> => {
  const lines = text.split("\n");
  return (
    Array.isArray(value) &&
    value.length === lines.length &&
    lines.every((line, at) => {
      const place: unknown = value[at];
      if (!/\S/u.test(line)) return place === null;
      return Array.isArray(place) && place.length === 4 && place.every((one) => Number.isFinite(one));
    })
  );
};

function pageOf(value: unknown): PageText | null {
  if (!isFields(value)) return null;
  const { page, text, lines, unread, undetermined } = value;
  if (!isCount(page) || typeof text !== "string") return null;
  if (unread !== null && !isOneOf(pageUnread, unread)) return null;
  if (undetermined !== null && !isCount(undetermined)) return null;
  // A page holds text or says why it holds none, never both and never neither.
  if (unread === null ? text.trim() === "" : text !== "") return null;
  if ((unread === "page-unreadable" || unread === "page-over-bound") && undetermined !== null) return null;
  if (lines !== undefined && !isPlaces(lines, text)) return null;
  return { page, text, ...(lines !== undefined && { lines }), unread, undetermined };
}

function pagesReadOf(answer: Fields, request: ReadRequest): PagesRead | null {
  const { build, pageCount, from, pages, cutShort } = answer;
  if (!isBuild(build) || !isCount(pageCount) || !isCount(from)) return null;
  if (!Array.isArray(pages) || typeof cutShort !== "boolean") return null;
  // A page missing from its range would read as a page the document does not have.
  const left = Math.max(0, pageCount - from);
  if (from !== (request.from ?? 0) || pages.length !== Math.min(left, request.count ?? left)) return null;
  const read: PageText[] = [];
  for (const each of pages) {
    const page = pageOf(each);
    // A page out of its place would be merged into another page's text.
    if (page === null || page.page !== from + read.length) return null;
    read.push(page);
  }
  return { ok: true, build, pageCount, from, pages: read, cutShort };
}

function routeUnknownOf({ ok, build, code }: Fields): RouteUnknown | null {
  return ok === false && isBuild(build) && code === "route-unknown" ? { ok, build, code } : null;
}

function readAnswerOf(answer: unknown, request: ReadRequest): ReadAnswer | null {
  if (!isFields(answer)) return null;
  if (answer.ok === true) return pagesReadOf(answer, request);
  const { ok, build, code, field, part, size, bound, key } = answer;
  if (ok !== false || !isBuild(build)) return null;
  if (isOneOf(notRead, code)) return { ok, build, code };
  if (code === "request-malformed" && isOneOf(requestFields, field)) return { ok, build, code, field };
  if (code === "part-not-found" && isCount(part) && request.parts?.[part] !== undefined) {
    return { ok, build, code, part };
  }
  if (code === "over-worker-bound" && isCount(size) && isCount(bound) && isOneOf(overBound, key)) {
    return { ok, build, code, size, bound, key };
  }
  return routeUnknownOf(answer);
}

function versionAnswerOf(answer: unknown): VersionAnswer | RouteUnknown | null {
  if (!isFields(answer)) return null;
  const { ok, worker, build } = answer;
  if (ok === true && worker === "pdf-worker" && isBuild(build)) return { ok, worker, build };
  return routeUnknownOf(answer);
}

export function pdfWorker(binding: PdfWorkerBinding): PdfWorker {
  // Sends one request and gives its answer once `check` recognizes it.
  async function ask<Answer>(
    route: { readonly method: string; readonly path: string },
    body: unknown,
    check: (answer: unknown) => Answer | null,
  ): Promise<Answer | Unanswered> {
    let status: number | null = null;
    try {
      // The host names no address: a service binding sends every request to the worker it is bound to.
      const response = await binding.fetch(`https://pdf-worker${route.path}`, {
        method: route.method,
        ...(body === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
      });
      status = response.status;
      const answer: unknown = await response.json();
      const known = check(answer);
      if (known !== null) return known;
      // Only a worker names its build; the platform, answering in its place, does not.
      if (status === 200 || (isFields(answer) && isBuild(answer.build)))
        return { ok: false, code: "answer-unreadable" };
    } catch (error) {
      // A body that arrived whole and is not JSON is a parse error; anything else means that no answer arrived.
      if (!(error instanceof SyntaxError)) return { ok: false, code: "worker-unreachable", status: null };
      if (status === 200) return { ok: false, code: "answer-unreadable" };
    }
    return { ok: false, code: "worker-unreachable", status };
  }

  return {
    readText: (request) => ask(routes.read, request, (answer) => readAnswerOf(answer, request)),
    version: () => ask(routes.version, undefined, versionAnswerOf),
  };
}

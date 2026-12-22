// The typed client over the main program's binding, and the check of what comes back through it.

import type {
  NotReadCode,
  PagesRead,
  PageText,
  PageUnread,
  PdfWorker,
  PdfWorkerBinding,
  ReadAnswer,
  ReadRequest,
  RequestMalformed,
  RequestUnrecognized,
  Unanswered,
  UnansweredCode,
  VersionAnswer,
} from "../contract.ts";
import { routes } from "./routes.ts";

type Fields = Readonly<Record<string, unknown>>;

const pageUnread: Readonly<Record<PageUnread, true>> = { "no-text-recovered": true, "page-unreadable": true };

const notRead: Readonly<Record<NotReadCode, true>> = {
  "no-file-at-digest": true,
  "password-required": true,
  "document-unreadable": true,
  "digest-mismatched": true,
  "file-store-unbound": true,
  "file-store-failed": true,
};

const requestFields: Readonly<Record<RequestMalformed["field"], true>> = {
  body: true,
  capture: true,
  namespace: true,
  from: true,
  count: true,
};

const isOneOf = <K extends string>(keys: Readonly<Record<K, true>>, value: unknown): value is K =>
  typeof value === "string" && Object.hasOwn(keys, value);

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null;

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

const isBuild = (value: unknown): value is string | null => value === null || typeof value === "string";

function pageOf(value: unknown): PageText | null {
  if (!isFields(value)) return null;
  const { page, text, unread, undetermined } = value;
  if (!isCount(page) || typeof text !== "string") return null;
  if (unread !== null && !isOneOf(pageUnread, unread)) return null;
  if (undetermined !== null && !isCount(undetermined)) return null;
  // A page holds text or says why it holds none, never both and never neither.
  if (unread === null ? text.trim() === "" : text !== "") return null;
  if (unread === "page-unreadable" && undetermined !== null) return null;
  return { page, text, unread, undetermined };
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

function unrecognizedOf({ ok, build, code }: Fields): RequestUnrecognized | null {
  return ok === false && isBuild(build) && code === "request-unrecognized" ? { ok, build, code } : null;
}

function readAnswerOf(answer: unknown, request: ReadRequest): ReadAnswer | null {
  if (!isFields(answer)) return null;
  if (answer.ok === true) return pagesReadOf(answer, request);
  const { ok, build, code, field, size, bound, key } = answer;
  if (ok !== false || !isBuild(build)) return null;
  if (isOneOf(notRead, code)) return { ok, build, code };
  if (code === "request-malformed" && isOneOf(requestFields, field)) return { ok, build, code, field };
  if (code === "over-worker-bound" && isCount(size) && isCount(bound) && key === "limit.pdf.worker_bytes") {
    return { ok, build, code, size, bound, key };
  }
  return unrecognizedOf(answer);
}

function versionAnswerOf(answer: unknown): VersionAnswer | RequestUnrecognized | null {
  if (!isFields(answer)) return null;
  const { ok, worker, build } = answer;
  if (ok === true && worker === "pdf-worker" && isBuild(build)) return { ok, worker, build };
  return unrecognizedOf(answer);
}

const unanswered = (code: UnansweredCode): Unanswered => ({ ok: false, code });

export function pdfWorker(binding: PdfWorkerBinding): PdfWorker {
  // Sends one request and gives its answer once `check` recognizes it.
  async function ask<Answer>(
    route: { readonly method: string; readonly path: string },
    body: unknown,
    check: (answer: unknown) => Answer | null,
  ): Promise<Answer | Unanswered> {
    let answer: unknown;
    try {
      // The host names no address: a service binding sends every request to the worker it is bound to.
      const response = await binding.fetch(`https://pdf-worker${route.path}`, {
        method: route.method,
        ...(body === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
      });
      answer = await response.json();
    } catch (error) {
      // A body that arrived and is not JSON is a parse error; anything else is the binding's own failure.
      return unanswered(error instanceof SyntaxError ? "answer-unrecognized" : "worker-unreachable");
    }
    return check(answer) ?? unanswered("answer-unrecognized");
  }

  return {
    readText: (request) => ask(routes.read, request, (answer) => readAnswerOf(answer, request)),
    version: () => ask(routes.version, undefined, versionAnswerOf),
  };
}

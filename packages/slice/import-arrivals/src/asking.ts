// Asking a publisher's copy for a page or a file, always under the act that directs it, and what each answer means for
// the work that asked: it came; it is to be asked for again; or it does not come.
import { type FetchRefusal, fetchAddress, type PublicAddress, type Served } from "@civicsmith/intake-fetch";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  PUBLIC_CASE_LIMITS,
  PUBLIC_PAGE_BYTES,
  type PublicFormatUnknown,
  type PublicPageMalformed,
  type PublicPageOther,
  type PublicPageTooLarge,
  type PulledPage,
  type PulledTarget,
  readPulledPage,
} from "@civicsmith/slice-public-read";
import type { BringingWaits, NotAPublicPage, NotPublishedThere } from "../contract.ts";
import { pageAddress } from "./addresses.ts";
import { joined } from "./bytes.ts";
import { ANSWER_MS } from "./limits.ts";
import { textOf } from "./platform.ts";
import type { ArrivalsState } from "./state.ts";
import { isObject, msOf } from "./values.ts";

/** Nothing came: for good, with the refusal's code; or for now, with what it waits for and until when, a wait on a
 *  member having no time. `counts` says that being asked again so often is itself an answer. */
export type Nothing = {
  readonly why: FetchRefusal["code"];
  readonly waits: {
    readonly for: BringingWaits["why"];
    readonly until: Instant | null;
    readonly counts: boolean;
  } | null;
  readonly notThere: boolean;
};
/** A body that broke off before its end. */
export class BrokenOff extends Error {
  readonly nothing: Nothing;
  constructor(nothing: Nothing) {
    super("broken off");
    this.nothing = nothing;
  }
}

/** What a refusal means for the work that asked. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function meaningOf(state: ArrivalsState, refusal: FetchRefusal): Nothing {
  const { code: why } = refusal;
  const never = { why, waits: null, notThere: false };
  const again = (what: BringingWaits["why"], until: Instant | null, counts = false): Nothing => ({
    ...never,
    waits: { for: what, until, counts },
  });
  switch (refusal.code) {
    case "host_held":
      return again("host_pace", refusal.until);
    case "browser_full":
      return again("requests_spent", refusal.until);
    case "browser_down":
      return again("requests_spent", null, true);
    case "member_gone":
    case "browser_unread":
      return again(refusal.code, null);
    case "source_failed":
      return again("source_failed", null, true);
    case "source_refused":
      if (refusal.reason === "too_many" || refusal.reason === "unavailable")
        return again("source_failed", refusal.until, true);
      return { ...never, notThere: refusal.reason === "not_found" };
    default:
      return never;
  }
}

/** The bytes of an answer as they arrive. */
export async function* arriving(state: ArrivalsState, { body }: Served): AsyncGenerator<Uint8Array> {
  let isDone = false;
  try {
    for (;;) {
      const piece = await body.next();
      if (!piece.ok) {
        isDone = true;
        if (piece.code === "body_interrupted")
          throw new BrokenOff({
            why: "source_failed",
            waits: { for: "source_failed", until: null, counts: true },
            notThere: false,
          });
        throw new BrokenOff(meaningOf(state, piece));
      }
      if (piece.value === null) {
        isDone = true;
        return;
      }
      yield piece.value;
    }
  } finally {
    if (!isDone) await body.stop();
  }
}

export type Asking = {
  readonly state: ArrivalsState;
  readonly ctx: CallContext;
  /** The bringing in or the watch that directs it. */
  readonly act: Id<string>;
};
/** Asks an address of a publisher's copy, from an offset where a file is taken up again. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export async function ask(
  { state, ctx, act }: Asking,
  address: PublicAddress,
  mostBytes: number,
  from: { readonly offset: number; readonly etag: string } | null = null,
): Promise<{ readonly came: Served } | { readonly nothing: Nothing }> {
  const answer = await fetchAddress(
    state.given.fetching,
    ctx,
    { address, directedBy: { directed: "act", kind: "import", act }, signIn: null },
    { routes: "publisher", mostBytes, answerWithinMs: ANSWER_MS, unlessChanged: null, from },
  );
  if (!answer.ok) return { nothing: meaningOf(state, answer) };
  if (answer.value.answer === "unchanged")
    throw new TypeError("import-arrivals: a source said unchanged of what was not held");
  return { came: answer.value };
}

export type PageUnread =
  NotAPublicPage | NotPublishedThere | PublicFormatUnknown | PublicPageTooLarge | PublicPageMalformed | PublicPageOther;
export type PageCame<P> =
  { readonly page: P; readonly at: Instant } | { readonly nothing: Nothing } | { readonly unread: PageUnread };

/** Asks a copy for one of its pages as data, and reads it. */
export async function askPage<Asked extends PulledTarget>(
  asking: Asking,
  copy: string,
  target: Asked,
): Promise<PageCame<Extract<PulledPage, { readonly at: Asked["at"] }>>> {
  const most = target.at === "case" ? PUBLIC_CASE_LIMITS.bytes : PUBLIC_PAGE_BYTES;
  // One byte more than is read, so that a page past its bound is told from one of another kind.
  const asked = await ask(asking, pageAddress(copy, target), most + 1);
  if ("nothing" in asked) {
    if (asked.nothing.why === "body_too_large") return { unread: "public_page_too_large" };
    return asked.nothing.notThere ? { unread: "not_published_there" } : asked;
  }
  const parts: Uint8Array[] = [];
  try {
    for await (const part of arriving(asking.state, asked.came)) parts.push(part);
  } catch (error) {
    if (!(error instanceof BrokenOff)) throw error;
    return error.nothing.why === "body_too_large" ? { unread: "public_page_too_large" } : { nothing: error.nothing };
  }
  const text = textOf(joined(...parts));
  if (text === null || !isPageText(text)) return { unread: "not_a_public_page" };
  const read = readPulledPage(target, text);
  return read.ok ? { page: read.value, at: asked.came.observed.at } : { unread: read.code };
}

/** Whether a text is a page a Civicsmith copy serves, of whatever format. */
function isPageText(text: string): boolean {
  // The format is looked for only near the start or the end of a page past what is parsed, and its own reader judges it.
  if (text.length > PUBLIC_PAGE_BYTES) return text.startsWith("{") && text.includes('"format":"civicsmith-');
  try {
    const value: unknown = JSON.parse(text);
    return isObject(value) && typeof value.format === "string";
  } catch {
    return false;
  }
}

/** When something that waits is next tried: when it says, or after a wait that doubles with each try. */
export const nextTry = (state: ArrivalsState, until: Instant | null, tries: number, first: number): Instant => {
  const later = state.now() + first * 2 ** Math.min(tries, 6);
  return until !== null && msOf(until) > state.now() ? until : instantAt(later, "millisecond");
};

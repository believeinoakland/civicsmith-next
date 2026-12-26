// Reading a public page for a run: whether it may, the fetch, and what the page says. The page is held in memory for as
// long as it is read, and nothing of it is kept but the addresses it showed.
import { detectFormat, openDocument } from "@civicsmith/found-formats";
import { decodeText } from "@civicsmith/found-formats-container";
import { readListing } from "@civicsmith/found-html-capture";
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-addresses";
import {
  type Body,
  type Explained,
  FETCH_PACKAGE,
  type FetchRefusal,
  fetchAddress,
  type Served,
} from "@civicsmith/intake-fetch";
import { type Id, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { addressesIn } from "@civicsmith/slice-answer-check";
import type * as C from "../contract.ts";
import { RUN_WEB_LIMITS } from "./declare.ts";
import { show, tryAddress } from "./shown.ts";
import { openAnswer, type State, stillOpen } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The most of a page that is taken up, in bytes, and how long an answer may take to begin, in milliseconds. */
export const PAGE_BYTES = 5_000_000;
const ANSWER_MS = 30_000;
/** The formats a page may be in: those whose words are its text. Any other file is read once it is captured. */
const PAGES = ["html", "text", "json", "xml"] as const;
const FORMATS = "@civicsmith/found-formats" as NonNullable<RefusalFact["owner"]>;

const value = (name: string, told: string | number | null): RefusalFact => ({ name, value: told });
const byCode = (name: string, code: string, owner: NonNullable<RefusalFact["owner"]>): RefusalFact => ({
  name,
  code,
  owner,
});
type Told = OffendingItems & { readonly facts: readonly RefusalFact[] };

/** Why a body gave no more. */
type BodyRefusal = Extract<Awaited<ReturnType<Body["next"]>>, { readonly ok: false }>;

/** What fetch tells of its refusal, each thing in the field that `kernel/ops` has for it, else by its name. The one route
 *  asked for a page is its publisher's, so what fetch says of each route tried is the refusal itself. */
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
function toldBy(refusal: FetchRefusal | BodyRefusal, next: Explained["next"]): Told {
  const owner = FETCH_PACKAGE.name;
  const steps = next.map(({ step }) => byCode("next_step", step, owner));
  const wait = next.find((one) => one.step === "wait");
  const status = (of: number | null) => (of === null ? [] : [value("status", of)]);
  switch (refusal.code) {
    case "browser_down":
      return { browser: refusal.fault, facts: steps };
    case "browser_full":
      return { askAgain: refusal.until, facts: steps };
    case "body_too_large": {
      const size = refusal.statedBytes === null ? [] : [value("size", refusal.statedBytes)];
      return { facts: [...size, value("bound", refusal.limitBytes), ...steps] };
    }
    case "host_held":
      return {
        askAgain: refusal.until,
        facts: [value("host", refusal.host), byCode("reason", refusal.why, owner), ...steps],
      };
    case "source_refused":
      return {
        ...(refusal.until === null ? {} : { askAgain: refusal.until }),
        facts: [
          byCode("reason", refusal.reason, owner),
          ...status(refusal.status),
          ...(refusal.unprotected ? [{ name: "connection", code: "unprotected" }] : []),
          ...steps,
        ],
      };
    case "source_failed":
      return {
        ...(wait === undefined ? {} : { askAgain: wait.until }),
        facts: [byCode("reason", refusal.reason, owner), ...status(refusal.status), ...steps],
      };
    case "redirect_refused":
      return { facts: [value("led_to", refusal.target), byCode("reason", refusal.why, owner), ...steps] };
    default:
      return { facts: steps };
  }
}

/** A body's bytes, held whole; fetch bounds them. */
async function bytesOf(body: Body): Promise<Outcome<Uint8Array, BodyRefusal["code"], Told>> {
  const pieces: Uint8Array[] = [];
  for (;;) {
    const piece = await body.next();
    if (!piece.ok) return refuse(piece.code, toldBy(piece, []));
    if (piece.value === null) break;
    pieces.push(piece.value);
  }
  const whole = new Uint8Array(pieces.reduce((size, piece) => size + piece.byteLength, 0));
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.byteLength;
  }
  return accept(whole);
}

type Page = { readonly title: string | null; readonly words: string; readonly addresses: readonly PublicAddress[] };
const unreadable = (...facts: readonly RefusalFact[]): Refused<C.WebUnreadable, Told> =>
  refuse("web_unreadable", { facts });

/** What a page says: its words, but for its furniture's; and once each the public addresses it links to, its furniture's
 *  links among them, and those written in its words. */
async function pageOf(served: Served, bytes: Uint8Array): Promise<Outcome<Page, C.WebUnreadable, Told>> {
  const { mediaType, headers, servedFrom } = served.observed;
  const is = await detectFormat(bytes, mediaType);
  if (!is.ok) return unreadable(byCode("reason", is.code, FORMATS));
  const format = PAGES.find((one) => one === is.format);
  if (format === undefined) return unreadable(byCode("kind", is.format ?? is.unread, FORMATS));
  const stated = headers.find(({ name }) => name === "content-type")?.value ?? "";
  const charset = /;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(stated)?.[1] ?? null;
  const opened = await openDocument(bytes, format, { charset });
  if (!opened.ok) return unreadable(byCode("reason", opened.code, FORMATS));
  const units: string[] = [];
  for (let at: Parameters<typeof opened.units>[0] = null; ; ) {
    const piece = await opened.units(at);
    if (!piece.ok) return unreadable(byCode("reason", piece.code, FORMATS));
    units.push(...piece.units.map(({ text }) => text));
    if (piece.next === null) break;
    at = piece.next;
  }
  const words = units.join("\n");
  const links: PublicAddress[] = [];
  if (format === "html" || format === "xml") {
    const text = decodeText(bytes, { declared: charset, kind: format });
    if (!text.ok) return unreadable(byCode("reason", text.code, FORMATS));
    const listed = readListing({ text: text.text, base: servedFrom });
    // Text of no element, or XML that lists nothing, has no links; one of more links than are read has some untold.
    if (!listed.ok && listed.code !== "not_a_listing" && listed.code !== "base_invalid")
      return unreadable(value("size", listed.size), value("bound", listed.bound));
    for (const { url } of listed.ok ? listed.entries : []) {
      const address = readPublicAddress(url);
      if (address.ok) links.push(address.value);
    }
  }
  return accept({ title: opened.head.title, words, addresses: [...new Set([...links, ...addressesIn(words)])] });
}

export async function readRun(state: State, ctx: CallContext, args: { readonly address: string }) {
  const address = readPublicAddress(args.address);
  if (!address.ok) return refuse(address.code as string as ForeignCode);
  const to = ctx.run === null ? null : openAnswer(state, ctx.run.id);
  if (to === null) return refuse("run_closed");
  const { run } = to;
  const tried = tryAddress(state as object as C.RunWeb, ctx, run, address.value, "read");
  if (!tried.ok)
    return tried.code === "varied_spent"
      ? refuse(tried.code, { facts: [value("bound", RUN_WEB_LIMITS.varied)] })
      : refuse(tried.code);
  const fetched = await fetchAddress(
    state.given.fetching,
    ctx,
    {
      address: address.value,
      directedBy: { directed: "act", kind: "run", act: run as string as Id<string> },
      signIn: null,
      purpose: "read",
    },
    { routes: "publisher", mostBytes: PAGE_BYTES, answerWithinMs: ANSWER_MS, unlessChanged: null, from: null },
  );
  if (!fetched.ok) return refuse(fetched.code as string as ForeignCode, toldBy(fetched, fetched.next));
  // No earlier copy was named, so a source that says its page is unchanged gave none.
  if (fetched.value.answer === "unchanged") return refuse("web_unreached");
  const bytes = await bytesOf(fetched.value.body);
  if (!bytes.ok) return { ...bytes, code: bytes.code as string as ForeignCode };
  const page = await pageOf(fetched.value, bytes.value);
  if (!page.ok) return page;
  // What comes once the run, or its reading, has ended is dropped unread.
  const shown = state.transact(ctx, (tx) => {
    const now = stillOpen(state, to);
    if (now === null) return refuse("web_unreached");
    show(tx, now, page.value.addresses, { by: "found" });
    return accept(true);
  });
  return shown.ok ? accept(page.value) : shown;
}

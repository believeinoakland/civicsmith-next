// The one reading of what the tool and the team's page say to each other. What is read is written anew from what is
// known here, so nothing more that a message held goes any further; and a later release may add to `hello` and `here`,
// by which the two find the version they share.
// canon:z4kz1j — Product packages are written in strict TypeScript
import { type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type {
  LeftOut,
  LeftOutKind,
  NotOurs,
  Offered,
  PageSays,
  ToolBrowser,
  ToolSays,
  ToolVersion,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isClean, isFileName, isMediaType, parseToolVersion, STATED_LIMITS } from "./stated.ts";

export const TOOL_PROTOCOLS: readonly number[] = Object.freeze([1]);
export const TOOL_OLDEST = "0.1" as ToolVersion;

export const PIECE_BYTES = 4_194_304;
/** How long the piece of a copy at a place is; nought where there is none. */
export const pieceLength = (bytes: number, index: number): number =>
  Math.max(0, Math.min(PIECE_BYTES, bytes - index * PIECE_BYTES));

type Fields = { readonly [key: string]: unknown };
const fieldsOf = (value: unknown): Fields | null =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Fields) : null;
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isProtocol = (value: unknown): value is number => isCount(value) && value > 0;
const isText = (value: unknown): value is string => typeof value === "string";

const BROWSERS: Readonly<Record<ToolBrowser, true>> = { chrome: true, edge: true, firefox: true, safari: true };
const isBrowser = (value: unknown): value is ToolBrowser => isText(value) && Object.hasOwn(BROWSERS, value);
const LEFT: Readonly<Record<LeftOutKind, true>> = {
  scripts: true,
  field_entries: true,
  hidden: true,
  other_origins_frames: true,
  media: true,
  parts_unread: true,
};
const isLeftKind = (value: unknown): value is LeftOutKind => isText(value) && Object.hasOwn(LEFT, value);

const isWebPage = (mediaType: string): boolean => /^(text\/html|application\/xhtml\+xml)$/.test(mediaType);

/** What was left out, each kind once with a count above nought; `null` for anything else. */
export function readLeft(value: unknown): LeftOut | null {
  if (!Array.isArray(value) || value.length > Object.keys(LEFT).length) return null;
  const left: { what: LeftOutKind; count: number }[] = [];
  for (const one of value) {
    const { what, count } = fieldsOf(one) ?? {};
    if (!isLeftKind(what) || !isProtocol(count) || left.some((other) => other.what === what)) return null;
    left.push({ what, count });
  }
  return left;
}

function readOffered(value: unknown): Offered | null {
  const { address, title, name, mediaType, copy, bytes, takenAt, left, browser, tool } = fieldsOf(value) ?? {};
  if (!isText(address) || address === "" || address.length > STATED_LIMITS.address) return null;
  if (title !== null && !(isText(title) && isClean(title, STATED_LIMITS.title))) return null;
  if (!isText(mediaType) || !isMediaType(mediaType) || !isText(name) || !isFileName(name, mediaType)) return null;
  if ((copy !== "as_sent" && copy !== "as_shown") || !isCount(bytes) || !isBrowser(browser)) return null;
  // The tool makes a page of its own of a web page alone, and reads anything else as a file.
  if (copy === "as_shown" ? mediaType !== "text/html" : isWebPage(mediaType)) return null;
  const [taken, version, without] = [parseInstant(takenAt), parseToolVersion(tool), readLeft(left)];
  if (!taken.ok || !version.ok || without === null || (copy === "as_sent" && without.length > 0)) return null;
  return {
    address,
    title,
    name,
    mediaType,
    copy,
    bytes,
    takenAt: taken.value,
    left: without,
    browser,
    tool: version.value,
  };
}

const NOT_OURS = refuse("not_ours");

export function readToolSays(value: unknown): Outcome<ToolSays, NotOurs> {
  const said = fieldsOf(value);
  switch (said?.civicsmith) {
    case "hello": {
      const { protocols, tool } = said;
      const version = parseToolVersion(tool);
      if (!version.ok || !Array.isArray(protocols) || !protocols.every(isProtocol)) return NOT_OURS;
      if (protocols.length === 0 || protocols.length > STATED_LIMITS.protocols) return NOT_OURS;
      return accept({ civicsmith: "hello", protocols: [...protocols], tool: version.value });
    }
    case "offer": {
      const offered = readOffered(said.offered);
      return offered !== null && isProtocol(said.protocol)
        ? accept({ civicsmith: "offer", protocol: said.protocol, offered })
        : NOT_OURS;
    }
    case "piece":
      return isCount(said.index) && said.bytes instanceof Uint8Array
        ? accept({ civicsmith: "piece", index: said.index, bytes: said.bytes })
        : NOT_OURS;
    case "stopped":
      return accept({ civicsmith: "stopped" });
    default:
      return NOT_OURS;
  }
}

export function readPageSays(value: unknown): Outcome<PageSays, NotOurs> {
  const said = fieldsOf(value);
  switch (said?.civicsmith) {
    case "here":
    case "sign_in":
    case "have_it":
    case "stopped":
      return accept({ civicsmith: said.civicsmith });
    case "ready":
      return isProtocol(said.protocol) ? accept({ civicsmith: "ready", protocol: said.protocol }) : NOT_OURS;
    case "refused":
      return said.why === "tool_too_old" || said.why === "no_shared_protocol" || said.why === "address_not_taken"
        ? accept({ civicsmith: "refused", why: said.why })
        : NOT_OURS;
    case "next":
      return isCount(said.index) ? accept({ civicsmith: "next", index: said.index }) : NOT_OURS;
    default:
      return NOT_OURS;
  }
}

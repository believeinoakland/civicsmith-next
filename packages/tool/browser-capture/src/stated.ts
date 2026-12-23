// What others state, read and bounded: text to be shown, an address's origin, a version, a file's name.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { TeamOrigin, TeamOriginMalformed, ToolVersion, ToolVersionMalformed } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

export const STATED_LIMITS = Object.freeze({
  address: 8_192,
  title: 1_000,
  teamName: 200,
  fileName: 200,
  mediaType: 255,
  protocols: 32,
} as const);

export const GIVE_PATH = "/give";

export const WAIT_LIMITS = Object.freeze({
  answer: 60_000,
  copy: 600_000,
  sign_in: 1_800_000,
  unused: 3_600_000,
} as const);

/** The controls that are no white space, those that turn the direction of text, and half of a pair standing alone. */
const UNSHOWN = /(?!\s)\p{Cc}|[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]|\p{Cs}/gu;

/** Text cut to so many characters, never between the two halves of one. */
const cutTo = (text: string, most: number): string => text.slice(0, most).replace(/[\uD800-\uDBFF]$/, "");

export const cleanStated = (stated: string, most: number): string =>
  cutTo(stated.replace(UNSHOWN, "").replace(/\s+/g, " ").trim(), most).trimEnd();

/** Whether text is as `cleanStated` leaves it, and says something. */
export const isClean = (text: string, most: number): boolean => text !== "" && cleanStated(text, most) === text;

/** A name as two are compared: its case, width, white space and what shows nothing set aside. */
export const likeness = (name: string): string =>
  name
    .normalize("NFKC")
    .toUpperCase()
    .toLowerCase()
    .replace(/[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, "");

// ---- versions ----

const MOST_IN_VERSION = 65_535;

// Chrome takes no number over 65,535, none written with a nought before it, and no version that is nought throughout;
// what it takes, every other browser does.
export function parseToolVersion(value: unknown): Outcome<ToolVersion, ToolVersionMalformed> {
  if (typeof value !== "string" || !/^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){0,3}$/.test(value))
    return refuse("tool_version_malformed");
  const numbers = value.split(".").map(Number);
  if (numbers.some((one) => one > MOST_IN_VERSION) || numbers.every((one) => one === 0))
    return refuse("tool_version_malformed");
  return accept(value as ToolVersion);
}

/** Whether the first version came before the second. */
export function isOlder(one: ToolVersion, other: ToolVersion): boolean {
  const [a, b] = [one.split(".").map(Number), other.split(".").map(Number)];
  for (let at = 0; at < 4; at++) if ((a[at] ?? 0) !== (b[at] ?? 0)) return (a[at] ?? 0) < (b[at] ?? 0);
  return false;
}

// ---- origins ----

const parsed = (text: string): URL | null => {
  try {
    return new URL(text);
  } catch {
    return null;
  }
};

export function parseTeamOrigin(value: unknown): Outcome<TeamOrigin, TeamOriginMalformed> {
  const url = typeof value === "string" && value.length <= STATED_LIMITS.address ? parsed(value) : null;
  return url?.protocol === "https:" ? accept(url.origin as TeamOrigin) : refuse("team_origin_malformed");
}

/** Whether an address is one of the web's. */
export const isOfWeb = (address: string): boolean => /^https?:$/.test(parsed(address)?.protocol ?? "");
/** Whether anyone between the source and the browser could have changed what came from an address. */
export const isUnprotected = (address: string): boolean => parsed(address)?.protocol === "http:";

export const isToolOrigin = (origin: string): boolean =>
  /^(chrome|moz|safari-web)-extension:\/\/[a-z0-9-]+$/i.test(origin);

// ---- media types, and the names of files ----

const essenceOf = (mediaType: string): string => mediaType.split(";")[0]?.trim().toLowerCase() ?? "";
export const isMediaType = (text: string): boolean =>
  text.length <= STATED_LIMITS.mediaType && /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/.test(text);
/** The type a browser gives a document, in the one form it is passed on in. */
export const mediaTypeOf = (stated: string): string => {
  const type = essenceOf(stated);
  return isMediaType(type) ? type : "application/octet-stream";
};

/** The endings a file of each type has, the first being the one it is given here. */
const ENDINGS: Readonly<Record<string, readonly string[]>> = {
  "application/json": ["json", "geojson"],
  "application/msword": ["doc"],
  "application/pdf": ["pdf"],
  "application/rtf": ["rtf"],
  "application/vnd.ms-excel": ["xls"],
  "application/vnd.ms-excel.sheet.binary.macroenabled.12": ["xlsb"],
  "application/vnd.ms-excel.sheet.macroenabled.12": ["xlsm"],
  "application/vnd.ms-powerpoint": ["ppt"],
  "application/vnd.oasis.opendocument.presentation": ["odp"],
  "application/vnd.oasis.opendocument.spreadsheet": ["ods"],
  "application/vnd.oasis.opendocument.text": ["odt"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ["pptx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "application/xml": ["xml", "rss", "atom", "xsd", "kml", "gml"],
  "image/avif": ["avif"],
  "image/bmp": ["bmp"],
  "image/gif": ["gif"],
  "image/heic": ["heic"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/svg+xml": ["svg"],
  "image/tiff": ["tif", "tiff"],
  "image/webp": ["webp"],
  "image/x-icon": ["ico"],
  "text/csv": ["csv"],
  "text/html": ["html", "htm"],
  "text/plain": ["txt", "text", "log", "md", "csv", "tsv"],
  "text/tab-separated-values": ["tsv", "tab"],
  "text/xml": ["xml", "rss", "atom", "xsd", "kml", "gml"],
};
const SHEETS = new Set(["csv", "tsv", "xls", "xlsb", "xlsm", "xlsx", "ods"]);

const MEBIBYTE = 1_048_576;
// A drawing is text, and is held to the limit of texts.
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export function largestOf(mediaType: string): 52_428_800 | 104_857_600 {
  const type = essenceOf(mediaType);
  const picture = type.startsWith("image/") && type !== "image/svg+xml";
  return picture || SHEETS.has(ENDINGS[type]?.[0] ?? "")
    ? ((50 * MEBIBYTE) as 52_428_800)
    : ((100 * MEBIBYTE) as 104_857_600);
}

const endsAs = (name: string, mediaType: string): boolean => {
  const endings = ENDINGS[mediaType];
  return endings === undefined || endings.some((one) => name.toLowerCase().endsWith(`.${one}`));
};
/** Whether a name is as `Offered` promises one of that type. */
export const isFileName = (name: string, mediaType: string): boolean =>
  isClean(name, STATED_LIMITS.fileName) && !/^\.|[/\\]/.test(name) && endsAs(name, mediaType);

const decoded = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/** A name for a copy: a file's own, as its address ends, or a page's title; else what the address does say. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export function fileNameOf(address: string, title: string, mediaType: string, file: boolean): string {
  const url = parsed(address);
  const last = decoded(url?.pathname.split("/").findLast((part) => part !== "") ?? "");
  const most = STATED_LIMITS.fileName;
  // Besides what divides a path, what some systems keep out of a name.
  const fit = (text: string): string =>
    cleanStated(text.replace(/[/\\:*?"<>|]+/g, "-"), most)
      .replace(/^[.\s-]+/, "")
      .replace(/[.\s]+$/, "");
  const name =
    [...(file ? [last, title] : [title, last]), url?.hostname ?? ""].map(fit).find((one) => one !== "") ?? "copy";
  if (isFileName(name, mediaType)) return name;
  const ending = `.${ENDINGS[mediaType]?.[0]}`;
  return `${cleanStated(name, most - ending.length).replace(/[.\s]+$/, "")}${ending}`;
}

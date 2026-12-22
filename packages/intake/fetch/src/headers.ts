// Headers: one of an answer by its name, those a member's browser presents itself by, and those a caller may send.
import type { Presenting } from "@civicsmith/fleet-browser";
import type { Header } from "../contract.ts";

export const headerOf = (headers: readonly Header[], name: string): string | null =>
  headers.find((header) => header.name.toLowerCase() === name)?.value ?? null;

/** The headers a request presents the member's own browser by, none where it presents none. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const presentingHeaders = ({ identification, hints }: Presenting): readonly Header[] => [
  ...(identification === null ? [] : [{ name: "user-agent", value: identification }]),
  ...hints,
];

const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9a-z-]{1,200}$/;
const HEADER_VALUE = /^[\x20-\x7e\x80-\xff]*$/;
const TELLING =
  /^(?:user-agent|cookie2?|set-cookie2?|host|referer|origin|from|via|dnt|forwarded|x-forwarded-.*|sec-.*|x-requested-with)$/;

/** Whether a header may be sent by whoever asks for it: well formed, and none that tells of a browser, a cookie or a
 *  host. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const headerAllowed = ({ name, value }: Header): boolean =>
  HEADER_NAME.test(name.toLowerCase()) && HEADER_VALUE.test(value) && !TELLING.test(name.toLowerCase());

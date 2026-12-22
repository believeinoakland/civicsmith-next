// What is asked of the browser, checked where it enters. Each check answers the name of the first part found wrong, or
// `null` where all is in the contract's form.

import type { Header } from "../contract.ts";
import { isFields } from "./codec.ts";
import { HINTS } from "./presenting.ts";
import { isMemberSecret } from "./secret.ts";
import { mayNotCarry } from "./wire.ts";

type Check = (value: unknown) => boolean;

/** The name of the first part that its check does not take. */
function firstWrong(asked: unknown, checks: Readonly<Record<string, Check>>): string | null {
  const fields = isFields(asked) ? asked : {};
  return Object.entries(checks).find(([name, takes]) => !takes(fields[name]))?.[0] ?? null;
}

const isText: Check = (value) => typeof value === "string";
const orNull =
  (takes: Check): Check =>
  (value) =>
    value === null || takes(value);
const among =
  (...words: readonly unknown[]): Check =>
  (value) =>
    words.includes(value);
const isCount: Check = (value) => Number.isSafeInteger(value) && Number(value) >= 0;
/** A time to wait, as long as a timer of any runtime can. */
const isWait: Check = (value) => isCount(value) && Number(value) > 0 && Number(value) < 2 ** 31;

export const isOwner: Check = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
const isSite: Check = (value) =>
  typeof value === "string" &&
  value.length <= 253 &&
  URL.canParse(`https://${value}/`) &&
  // A port would be left out of it, and is no part of a site's name.
  new URL(`https://${value}/`).hostname === value &&
  !value.endsWith(".");
const isWhose = among("own", "team");

const isAddress =
  (...schemes: readonly string[]): Check =>
  (value) => {
    if (typeof value !== "string" || !URL.canParse(value)) return false;
    const { protocol, username, password, hostname } = new URL(value);
    return schemes.includes(protocol) && hostname !== "" && username === "" && password === "";
  };

/** What a header may be made of, so that none can carry a second one within it. */
const isHeader = (value: unknown): value is Header =>
  isFields(value) &&
  typeof value.name === "string" &&
  typeof value.value === "string" &&
  /^[!#$%&'*+.^_`|~0-9a-z-]+$/.test(value.name) &&
  /^[\t\x20-\x7e\x80-\xff]*$/.test(value.value);
const areHeaders: Check = (value) => Array.isArray(value) && value.every(isHeader);

const isPresenting: Check = (value) =>
  isFields(value) &&
  orNull((name) => isHeader({ name: "user-agent", value: name }) && name !== "")(value.identification) &&
  areHeaders(value.hints) &&
  (value.hints as readonly Header[]).every(({ name }) => HINTS.includes(name)) &&
  new Set((value.hints as readonly Header[]).map(({ name }) => name)).size ===
    (value.hints as readonly Header[]).length;

const isWindow: Check = (value) =>
  isFields(value) &&
  [value.width, value.height].every((side) => isCount(side) && Number(side) >= 1 && Number(side) <= 10_000);

const PLACE = { owner: isOwner, site: isSite, whose: isWhose };
/** Any scheme will do here: that it is not https is a refusal of its own. */
const isAnyAddress: Check = (value) => typeof value === "string" && URL.canParse(value);

export const wrongIn = {
  send: (asked: unknown) =>
    firstWrong(asked, {
      address: isAddress("https:", "http:"),
      method: among("GET", "POST"),
      headers: areHeaders,
      answerWithinMs: isWait,
    }),
  visit: (asked: unknown) => {
    const what = isFields(asked) ? asked.what : undefined;
    return firstWrong(asked, {
      what: among("document", "part", "rendered"),
      address: isAnyAddress,
      presenting: isPresenting,
      headers: (value) => areHeaders(value) && !(value as readonly Header[]).some(mayNotCarry),
      mostBytes: isCount,
      answerWithinMs: isWait,
      ...(what === "part" ? { page: isAddress("https:", "http:") } : {}),
      ...(what === "rendered"
        ? {
            locale: orNull((value) => typeof value === "string" && /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8})*$/.test(value)),
            window: orNull(isWindow),
            loads: (value) => isFields(value) && [value.count, value.eachBytes, value.allBytes].every(isCount),
          }
        : {}),
    });
  },
  open: (asked: unknown) => firstWrong(asked, { ...PLACE, secret: isMemberSecret }),
  close: (asked: unknown) => firstWrong(asked, { owner: isOwner, opening: orNull(isText) }),
  begin: (asked: unknown) =>
    firstWrong(asked, {
      ...PLACE,
      secret: isMemberSecret,
      page: orNull(isAnyAddress),
      presenting: isPresenting,
      window: isWindow,
      told: (value) => Array.isArray(value) && value.every(isText),
    }),
  remembered: (asked: unknown) => firstWrong(asked, { owner: isOwner }),
  changeSecret: (asked: unknown) => firstWrong(asked, { owner: isOwner, from: isMemberSecret, to: isMemberSecret }),
  forgetSaved: (asked: unknown) => firstWrong(asked, PLACE),
  forgetPlace: (asked: unknown) => firstWrong(asked, PLACE),
  forgetMember: (asked: unknown) => firstWrong(asked, { owner: isOwner }),
} as const;

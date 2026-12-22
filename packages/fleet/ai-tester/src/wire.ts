// What the client, the Worker and the container's program agree on. The three may be of different builds.

import type { Disclosure, EndedEarly, TestAsked, TestFailed, TestState, UseTotals } from "../contract.ts";

export const TESTER = "ai-tester";
/** On every answer of ours, so that one the platform gives in our place is told apart. */
export const ANSWERED_BY = "x-answered-by";

export const PATHS = { start: "/start", read: "/read", stop: "/stop", version: "/version" } as const;

/** What the Worker hands the container beside the test: where Civicsmith's service is and the key to seal to, each
 *  `null` where the tester was installed without. */
export type Given = { readonly asked: TestAsked; readonly service: string | null; readonly sealTo: string | null };

/** What the container says of its test; `none` where it was handed none. */
export type Said = Exclude<TestState, { readonly state: "unreachable" }> | { readonly state: "none" };
/** The state said, in a header, so that the Worker need not read what was found. */
export const STATE = "x-state";

export const NOTHING_SPENT: UseTotals = Object.freeze({
  calls: 0,
  tokens: 0,
  callsWithoutTokens: 0,
  money: [],
  callsWithoutMoney: 0,
});

export type Fields = { readonly [name: string]: unknown };
export const isFields = (v: unknown): v is Fields => typeof v === "object" && v !== null && !Array.isArray(v);
export const isText = (v: unknown): v is string => typeof v === "string";
export const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
export const isDisclosure = (v: unknown): v is Disclosure | null =>
  v === null || (isFields(v) && isText(v.said) && (v.replied === null || isText(v.replied)));
export const isTestId = (v: unknown): v is string => isText(v) && /^[\w-]{1,128}$/.test(v);

export const ENDED_EARLY: { readonly [C in EndedEarly]: true } = {
  ceiling: true,
  key_refused: true,
  credit_spent: true,
  model_unknown: true,
  provider_unreachable: true,
  out_of_time: true,
  interrupted: true,
};
export const FAILED: { readonly [C in TestFailed]: true } = {
  ...ENDED_EARLY,
  form_refused: true,
  stopped: true,
  tester_lost: true,
};

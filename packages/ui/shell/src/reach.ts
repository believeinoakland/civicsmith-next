// How the interface asks the program anything: over HTTP at a few addresses, each answer checked for its form before
// anything reads it. No secret passes through here: the session is a cookie that no script can read.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ActNeeds, OpDescription, OutsideBound, RefusalFact } from "@civicsmith/kernel-ops";
import type { Ask, ProgramCode, Reading, RefOf, RefusalCame } from "../contract.ts";
import { isOfTheProgram } from "./kit/states.ts";
import type { Tells } from "./telling.ts";

// ---- what is asked ----

type Request =
  | { readonly to: "op"; readonly op: string; readonly args: unknown }
  | { readonly to: "needs"; readonly target: { readonly kind: string; readonly id: string } }
  | { readonly to: "data"; readonly address: string };

type Through = readonly ((answer: never) => unknown)[];
/** An ask as it is held: the request; what is made of its answer; whether it is asked again as time passes; and what is
 *  asked of its answer in turn, with what is made of the two together. */
export type HeldAsk = {
  readonly request: Request;
  readonly through: Through;
  readonly live: boolean;
  readonly each?: { readonly then: (answer: never) => readonly Ask<unknown>[]; readonly through: Through };
};

const asking = (request: Request): never => ({ request, through: [], live: false }) as unknown as never;
export const held = (ask: Ask<unknown>): HeldAsk => ask as unknown as HeldAsk;

export const opRef = <O>(name: string): RefOf<O> => ({ name }) as unknown as RefOf<O>;
export const look = (op: { readonly name: string }, args: unknown): never => asking({ to: "op", op: op.name, args });
export const needs = (target: { readonly kind: string; readonly id: string }): Ask<readonly ActNeeds[]> =>
  asking({ to: "needs", target });
export const dataAt = <T extends JsonValue>(address: string): Ask<T> => asking({ to: "data", address });
export const taken = <T, U>(ask: Ask<T>, through: (answer: T) => U): Ask<U> => {
  const { each: made, ...given } = held(ask);
  const taking: HeldAsk =
    made === undefined
      ? { ...given, through: [...given.through, through] }
      : { ...given, each: { ...made, through: [...made.through, through] } };
  return taking as unknown as Ask<U>;
};
export const each = <T, U>(
  ask: Ask<T>,
  then: (answer: T) => readonly Ask<U>[],
): Ask<{ readonly given: T; readonly each: readonly Reading<U>[] }> => {
  if (held(ask).each !== undefined) throw new Error("what is asked of an answer is asked of it once");
  return { ...held(ask), each: { then, through: [] } } as unknown as ReturnType<typeof each<T, U>>;
};
export const refreshed = <T>(ask: Ask<T>): Ask<T> => ({ ...held(ask), live: true }) as unknown as Ask<T>;

export const misnamed = (
  refs: Readonly<Record<string, { readonly name: string }>>,
  ops: Readonly<Record<string, { readonly description: Pick<OpDescription, "name"> }>>,
): readonly string[] =>
  Object.entries(refs).flatMap(([name, ref]) => (ops[name]?.description.name === ref.name ? [] : [name]));

/** Two asks that are the same request have one answer. */
export const sameAs = (ask: HeldAsk): string => JSON.stringify(ask.request);

/** Takes an ask and the ops as offered, and throws where the op writes: only a member's press sends such a one. */
// canon:skfwwy — A wizard never says or submits anything for a member; the member alone presses an act's button
export function onlyReads({ request }: HeldAsk, offered: ReadonlyMap<string, OpDescription> | null): void {
  if (request.to === "op" && offered?.get(request.op)?.nature === "authored")
    throw new Error(`${request.op} writes to the record, so it is an act and never something a screen asks`);
}

// ---- the program's addresses ----

const PATHS = {
  ask: "/api/ask",
  offered: "/api/offered",
  files: "/api/files",
} as const;

export const fileAddress = (kind: string, asked: JsonValue): string =>
  `${PATHS.files}/${encodeURIComponent(kind)}?asked=${encodeURIComponent(JSON.stringify(asked))}`;

const dataForm = (address: string): string => `${address}${address.includes("?") ? "&" : "?"}as=data`;

// ---- answers ----

/** What came of a request: a value; a refusal; or nothing, where the program was not reached or what came was not of the
 *  form its answers have. */
export type Came =
  | { readonly is: "read"; readonly value: unknown }
  | { readonly is: "refused"; readonly refusal: RefusalCame }
  | { readonly is: "unreached" };

const UNREACHED: Came = { is: "unreached" };
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isText = (value: unknown): value is string => typeof value === "string";
const isValue = (value: unknown): value is string | number => isText(value) || typeof value === "number";
const orAbsent = (value: unknown, is: (value: unknown) => boolean): boolean => value === undefined || is(value);

const isFact = (one: unknown): one is RefusalFact =>
  isObject(one) &&
  isText(one.name) &&
  (one.code === undefined
    ? one.owner === undefined && (one.value === null || isValue(one.value))
    : isText(one.code) && one.value === undefined && orAbsent(one.owner, isText));

const isBound = (one: unknown): one is OutsideBound =>
  isObject(one) &&
  isText(one.code) &&
  orAbsent(one.field, isText) &&
  orAbsent(one.value, isValue) &&
  (one.figure === null || orAbsent(one.figure, (figure) => typeof figure === "number"));

/** Takes a refusal from outside, a whole answer's or one that stands in an answer, and returns it with what of it has the
 *  form a refusal's parts have; or `null` where it is none. */
export function refusalFrom(told: unknown): RefusalCame | null {
  if (!isObject(told) || !isText(told.code)) return null;
  const { code, items: named, heldFor, outside, browser, askAgain, facts } = told;
  return {
    code,
    ...(Array.isArray(named) && { items: named.filter(isText) }),
    ...(isText(heldFor) && { heldFor }),
    ...(isBound(outside) && { outside }),
    ...(isText(browser) && { browser }),
    ...(isText(askAgain) && { askAgain }),
    ...(Array.isArray(facts) && { facts: facts.filter(isFact) }),
  };
}
/** The refusals of a list from outside. */
export const refusalsFrom = (told: readonly unknown[]): readonly RefusalCame[] =>
  told.map(refusalFrom).filter((one) => one !== null);

/** Takes an answer from outside, and returns what came of the request. */
export function readTold(told: unknown): Came {
  if (!isObject(told)) return UNREACHED;
  if (told.ok === true && "value" in told) return { is: "read", value: told.value };
  const refusal = told.ok === false ? refusalFrom(told) : null;
  return refusal === null ? UNREACHED : { is: "refused", refusal };
}

/** Codes that say the session stands for nobody any more. */
const SESSION_OVER: ReadonlySet<string> = new Set([
  "credential_malformed",
  "credential_unknown",
  "credential_expired",
  "credential_revoked",
]);
export const saysSessionOver = (code: string): boolean => SESSION_OVER.has(code);

/** Codes of the program's door that may pass by themselves, so that what was asked is asked again. */
const PASSING: ReadonlySet<string> = new Set<ProgramCode>(["being_put_back", "not_started", "failed"]);
export const mayPass = (came: Came): boolean =>
  came.is === "unreached" || (came.is === "refused" && PASSING.has(came.refusal.code));
/** How long until what was not answered is asked again, in milliseconds. */
export const RETRIED = 30_000;

/** Whether what was asked got to whoever answers it, who gave a value or a refusal of their own. */
export const wasHeard = (came: Came): boolean =>
  came.is === "read" || (came.is === "refused" && !isOfTheProgram(came.refusal.code));

// ---- asking ----

export type Program = {
  readonly ask: (request: Request) => Promise<Came>;
  /** Sends an act, once, with the member's password beside its arguments where one was asked for the act, and of a removal
   *  for good whether they said that it tells who a source is. */
  readonly send: (
    op: string,
    args: unknown,
    file: { readonly at: readonly string[]; readonly file: Blob } | null,
    password?: string,
    tellsSource?: Tells,
  ) => Promise<Came>;
  /** What an act would refuse, with nothing written. */
  readonly foresee: (op: string, args: unknown) => Promise<Came>;
  readonly offered: () => Promise<Came>;
};

/** A body whose first line is the request and whose rest is a file's bytes. */
const WITH_BYTES = "application/x-civicsmith-ask";

export function program(fetching: typeof fetch): Program {
  const sent = async (address: string, init?: RequestInit): Promise<Came> => {
    try {
      const answer = await fetching(address, { credentials: "same-origin", cache: "no-store", ...init });
      return readTold(await answer.json());
    } catch {
      return UNREACHED;
    }
  };
  const posted = (address: string, body: unknown): Promise<Came> =>
    sent(address, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  return {
    async ask(request) {
      switch (request.to) {
        case "op":
          return posted(PATHS.ask, { op: request.op, args: request.args });
        case "needs":
          return posted(PATHS.ask, { target: request.target });
        case "data":
          return sent(dataForm(request.address));
      }
    },
    send(op, args, file, password, tellsSource) {
      if (file === null) return posted(PATHS.ask, { op, args, password, tellsSource });
      const line = `${JSON.stringify({ op, args, password, tellsSource, bytesAt: file.at })}\n`;
      return sent(PATHS.ask, {
        method: "POST",
        headers: { "content-type": WITH_BYTES },
        body: new Blob([line, file.file]),
      });
    },
    foresee: (op, args) => posted(PATHS.ask, { op, args, dryRun: true }),
    offered: () => posted(PATHS.offered, {}),
  };
}

const made = (through: Through, answer: unknown): unknown =>
  through.reduce<unknown>((value, one) => one(value as never), answer);

const nothingMore = (): never => {
  throw new Error("only what a screen asks may ask something of its answer");
};

/** Takes what came of an ask and returns it as a screen has it; `asking` reads each ask made of an answer. What came of it
 *  before an act of the member's is marked (`isAgain`), and so is a whole of which any part is. */
export function readingOf(
  ask: HeldAsk,
  came: Came,
  offered: ReadonlyMap<string, OpDescription>,
  asking: (ask: Ask<unknown>) => Reading<unknown> = nothingMore,
  isAgain = false,
): Reading<unknown> {
  if (came.is === "unreached") return came;
  if (came.is === "refused") {
    const op = ask.request.to === "op" ? (offered.get(ask.request.op) ?? null) : null;
    return { is: "refused", refusal: came.refusal, op };
  }
  const given = made(ask.through, came.value);
  if (ask.each === undefined) return { is: "read", value: given, ...(isAgain && { again: true }) };
  const { then, through } = ask.each;
  const each = then(given as never).map(asking);
  const again = isAgain || each.some((one) => one.is === "read" && one.again === true);
  return { is: "read", value: made(through, { given, each }), ...(again && { again }) };
}

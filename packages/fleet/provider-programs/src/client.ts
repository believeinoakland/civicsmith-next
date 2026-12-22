// The client: each method is one request over the binding, and an answer is taken only in a shape the contract states.
// The worker that answers may be another build, so a code this build does not know is refused as unreadable.

import type {
  AnswerEvent,
  AnswerFailure,
  Answering,
  AnswerUse,
  AskCode,
  FinishCode,
  OpenCode,
  ProgramsBinding,
  ProgramsVersion,
  ProviderPrograms,
  RefCode,
  Refused,
  RunCode,
  SignedOut,
  SignInOpened,
  Standing,
  Unanswered,
  Updated,
} from "../contract.ts";
import { isFields, jsonLines, PATHS, type Path } from "./wire.ts";

type Fields = Readonly<Record<string, unknown>>;

/** Codes a method answers. Each table names every member of its type, so a code added to the contract fails to compile
 *  here until the client knows it. */
type Table<Code extends string> = Readonly<Record<Code, true>>;

const REF: Table<RefCode> = { "sign-in-unknown": true, "request-malformed": true, "seal-key-missing": true };
const RUN: Table<RunCode> = {
  "program-unknown": true,
  "program-not-installed": true,
  "version-differs": true,
  "container-unavailable": true,
  busy: true,
};
const { "sign-in-unknown": _unknown, ...REF_OPEN } = REF;
const { busy: _busy, ...RUN_OPEN } = RUN;
const OPEN: Table<OpenCode> = { ...REF_OPEN, ...RUN_OPEN, "no-sign-in-page": true };
const FINISH: Table<FinishCode> = {
  ...REF,
  ...RUN,
  "sign-in-waiting": true,
  "code-needed": true,
  "sign-in-refused": true,
  "sign-in-lapsed": true,
  "sign-in-finished": true,
};
const ASK: Table<AskCode> = {
  ...REF,
  ...RUN,
  "sign-in-open": true,
  "prompt-too-long": true,
  "model-needed": true,
};
const UPDATE: Table<RefCode | RunCode | "sign-in-open"> = { ...REF, ...RUN, "sign-in-open": true };
const FAILURES: Table<AnswerFailure> = {
  "signed-out": true,
  "plan-limit": true,
  "model-refused": true,
  "tool-tried": true,
  "time-limit": true,
  "program-failed": true,
  "cut-off": true,
};

const has = <Code extends string>(table: Table<Code>, code: unknown): code is Code =>
  typeof code === "string" && Object.hasOwn(table, code);

const UNREADABLE = { ok: false, code: "answer-unreadable" } as const;
const unreachable = (status: number | null): Unanswered => ({ ok: false, code: "worker-unreachable", status });

const isText = (v: unknown): v is string => typeof v === "string";
const textOrNull = (v: unknown): boolean => v === null || isText(v);
const isCount = (v: unknown): boolean => Number.isSafeInteger(v) && (v as number) >= 0;

const isUse = (v: unknown): v is AnswerUse =>
  isFields(v) && isCount(v.input) && isCount(v.output) && (v.cached === null || isCount(v.cached));

function eventOf(v: unknown): AnswerEvent | null {
  if (!isFields(v)) return null;
  const use = v.use === null || isUse(v.use) ? v.use : undefined;
  if (v.kind === "text" && isText(v.text)) return { kind: "text", text: v.text };
  if (v.kind === "done" && typeof v.whole === "boolean" && use !== undefined)
    return { kind: "done", whole: v.whole, use };
  if (v.kind === "failed" && has(FAILURES, v.code) && use !== undefined) return { kind: "failed", code: v.code, use };
  return null;
}

/** The refusal a body states, when it is one the method knows or any method may give; null otherwise. */
function refusalOf<Code extends string>(v: Fields, codes: Table<Code>): Refused<Code> | Unanswered | null {
  if (v.ok !== false) return null;
  if (has(codes, v.code)) {
    // The one refusal that carries a field besides its code.
    return v.code === "version-not-installed"
      ? ({ ok: false, code: v.code, installed: isText(v.installed) ? v.installed : null } as Refused<Code>)
      : { ok: false, code: v.code };
  }
  if (v.code === "route-unknown" && textOrNull(v.build)) {
    return { ok: false, code: "route-unknown", build: v.build as string | null };
  }
  return null;
}

type Answer = Awaited<ReturnType<ProgramsBinding["fetch"]>>;

const STREAM = "ndjson";

/** One request. A status other than 200 and 404 is the platform's, not the worker's. */
async function send(
  binding: ProgramsBinding | null | undefined,
  path: Path,
  asked: object | null,
): Promise<Answer | Unanswered> {
  if (binding === null || binding === undefined) return { ok: false, code: "worker-absent" };
  let answer: Answer;
  try {
    answer = await binding.fetch(
      `https://provider-programs${path}`,
      asked === null ? { method: "GET" } : { method: "POST", body: JSON.stringify(asked) },
    );
  } catch {
    return unreachable(null);
  }
  return answer.status === 200 || answer.status === 404 ? answer : unreachable(answer.status);
}

const isAnswer = (v: Answer | Unanswered): v is Answer => !("code" in v);

async function ask<Said extends { readonly ok: true }, Code extends string>(
  binding: ProgramsBinding | null | undefined,
  path: Path,
  asked: object | null,
  codes: Table<Code>,
  reads: (v: Fields) => boolean,
): Promise<Said | Refused<Code> | Unanswered> {
  const answer = await send(binding, path, asked);
  if (!isAnswer(answer)) return answer;
  let said: unknown;
  try {
    said = await answer.json();
  } catch {
    // A 404 with no answer of the worker's in it is the platform's, for a worker that is not there.
    return answer.status === 404 ? unreachable(404) : UNREADABLE;
  }
  if (!isFields(said)) return UNREADABLE;
  const refusal = refusalOf(said, codes);
  if (refusal !== null) return refusal;
  return said.ok === true && reads(said) ? (said as unknown as Said) : UNREADABLE;
}

export function providerPrograms(binding: ProgramsBinding | null | undefined): ProviderPrograms {
  return {
    version: () =>
      ask<ProgramsVersion, never>(
        binding,
        PATHS.version,
        null,
        {},
        (v) =>
          v.worker === "provider-programs" &&
          textOrNull(v.build) &&
          typeof v.sealKey === "boolean" &&
          Array.isArray(v.installed) &&
          v.installed.every((i: unknown) => isFields(i) && isText(i.program) && isText(i.version)),
      ),

    openSignIn: (request) =>
      ask<SignInOpened, OpenCode>(
        binding,
        PATHS.open,
        request,
        OPEN,
        (v) =>
          isText(v.signIn) &&
          isText(v.holder) &&
          isText(v.page) &&
          v.page.startsWith("https://") &&
          textOrNull(v.codeToType) &&
          isText(v.lapses) &&
          Number.isFinite(Date.parse(v.lapses)),
      ),

    finishSignIn: (request) => ask(binding, PATHS.finish, request, FINISH, () => true),

    async ask(request) {
      const answer = await send(binding, PATHS.ask, request);
      if (!isAnswer(answer)) return answer;
      if (answer.body === null) return answer.status === 404 ? unreachable(404) : UNREADABLE;
      const lines = jsonLines(answer.body);
      const first = await lines.next().catch(() => null);
      if (first === null || first.done || !isFields(first.value)) {
        return answer.status === 404 ? unreachable(404) : UNREADABLE;
      }
      const head = first.value;
      if (head.ok !== true || head.stream !== STREAM || !isText(head.version)) {
        await lines.return();
        return refusalOf(head, ASK) ?? UNREADABLE;
      }
      const answering: Answering = { ok: true, version: head.version, events: eventsOf(lines) };
      return answering;
    },

    standing: (ref) =>
      ask<Standing, RefCode>(
        binding,
        PATHS.standing,
        ref,
        REF,
        (v) =>
          isText(v.program) &&
          (v.state === "open" || v.state === "signed-in") &&
          textOrNull(v.running) &&
          typeof v.answering === "boolean",
      ),

    update: (request) =>
      ask<Updated, RefCode | RunCode | "sign-in-open" | "version-not-installed">(
        binding,
        PATHS.update,
        request,
        { ...UPDATE, "version-not-installed": true },
        (v) => isText(v.version),
      ) as ReturnType<ProviderPrograms["update"]>,

    signOut: (ref) =>
      ask<SignedOut, RefCode>(binding, PATHS.signOut, ref, REF, (v) => typeof v.programSignedOut === "boolean"),
  };
}

/** The events after an answer's first line, ending with the first end: what breaks off, or cannot be read, ends as
 *  `cut-off`. */
async function* eventsOf(lines: AsyncGenerator<unknown, void>): AsyncGenerator<AnswerEvent, void> {
  try {
    for await (const line of lines) {
      const event = eventOf(line);
      if (event === null) break;
      yield event;
      if (event.kind !== "text") return;
    }
  } catch {
    // The call broke off.
  } finally {
    await lines.return();
  }
  yield { kind: "failed", code: "cut-off", use: null };
}

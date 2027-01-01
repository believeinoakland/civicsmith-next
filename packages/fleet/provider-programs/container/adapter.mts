// What an adapter says of its program: where it keeps a sign-in, how a person signs in through it, and how it is made to
// answer with its tools off. The host does everything else, the same for every program.

import type { AnswerFailure, AnswerUse, Ask } from "../contract.ts";
import { parsed } from "../src/wire.ts";
import type { Keep } from "./keeping.mts";
import type { Command, Program } from "./process.mts";

/** The program's run for one request: its home folder, and a way to start it. Whatever is started through it is ended
 *  with the request. */
export interface Run {
  readonly home: string;
  start(command: Omit<Command, "home">): Program;
  /** Writes a file under the home folder, which the program may read. */
  write(path: string, text: string): Promise<string>;
  /** A file the program wrote under `work/`, or null. No other is read, nor one a link leads to: the program's sign-in is
   *  its own. */
  read(path: string): Promise<string | null>;
  /** Whether a file of the program's sign-in is there and written to its end, as far as is told without opening it. */
  settled(path: string): Promise<boolean>;
  /** Whether a file of the program's sign-in holds a text, as another program finds it. */
  holds(path: string, text: string): Promise<boolean>;
}

/** A sign-in under way in a program. */
export interface SigningIn {
  readonly page: string;
  readonly codeToType: string | null;
  /** How it stands. `typeCode` has what the member brought from the provider's page typed into the program, once, without
   *  its coming here; it is false when there is none to be had. */
  finish(typeCode: (into: Program) => Promise<boolean>): Promise<"done" | "waiting" | "refused">;
}

/** What is heard of an answer. An answer is whole only when `done` was heard. */
export type Heard =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "use"; readonly use: AnswerUse }
  /** The model used, or was offered, a tool. */
  | { readonly kind: "tool" }
  /** `whole` as in the contract: null where the program does not say why the provider ended the answer. */
  | { readonly kind: "done"; readonly whole: boolean | null }
  | { readonly kind: "failed"; readonly code: AnswerFailure };

export interface Adapter {
  /** The command that states the program's version, and nothing else of note. */
  readonly version: readonly string[];
  /** The files a sign-in is kept in, and nothing else: nothing but them outlives a request. A folder a program also writes
   *  what it is asked to is not named whole. */
  readonly keeps: readonly Keep[];
  /** The settings the program is started with at every request, by their place under the home folder. None is kept. */
  readonly files?: Readonly<Record<string, string>>;
  readonly env?: Readonly<Record<string, string>> | ((home: string) => Readonly<Record<string, string>>);
  /** The name by which the program takes a key from its environment, where it takes one so. */
  readonly keyName?: string;
  /** Null when the program gave no page to sign in on; left out by a program that has no sign-in. */
  readonly signIn?: (run: Run) => Promise<SigningIn | null>;
  answer(run: Run, ask: Ask): AsyncGenerator<Heard, void>;
  /** For a program that has its sign-in and what it was asked in one file, which is not kept: has the program write the
   *  sign-in alone, as it stands, where `keeps` says, once it has renewed it. It is called every few seconds of an answer,
   *  and when it is over, however it ended. */
  readonly renews?: (run: Run) => Promise<unknown>;
  /** The program's own sign-out: whether it ended well; null where the program has none that runs by itself. */
  readonly signOut: readonly string[] | ((run: Run) => Promise<boolean>) | null;
}

export const PAGE_MS = 60_000;
const CODE_MS = 60_000;
const MOMENT_MS = 2000;

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for a sign-in's end, or for a moment, whichever comes first. */
export const orMoment = (ended: Promise<unknown>): Promise<unknown> =>
  Promise.race([ended, new Promise((resolve) => setTimeout(resolve, MOMENT_MS).unref())]);

/** What a failed program printed, read for the reasons the contract tells apart. Only a failure is read so: an answer may
 *  say any of these words. */
export function reasonOf(said: string): AnswerFailure {
  // Providers answer 429 also when they themselves are short of room, which is no limit of the member's plan.
  const isCrowded = /\boverloaded\b|\bat capacity\b/i.test(said);
  if (
    !isCrowded &&
    /usage limit|rate.?limit|quota|limit (?:was |has been )?(?:reached|exceeded)|too many requests|\b429\b|out of (?:credits|tokens)|insufficient (?:account )?(?:credits|balance)|credit balance (?:is )?too low/i.test(
      said,
    )
  ) {
    return "plan-limit";
  }
  if (
    /not (?:signed|logged) in|\bsign in to\b|sign-?in has expired|session (?:has )?expired|(?:please|must|need to) (?:run \S*login|sign in|log ?in)|run [^\n]{0,40}\blogin\b|no credentials|no authentication|unauthori[sz]ed|authentication (?:required|failed|error)|re-?authenticate|\b401\b|invalid (?:api key|token|credentials)/i.test(
      said,
    )
  ) {
    return "signed-out";
  }
  if (
    /model[^\n]{0,80}(?:not found|not available|not configured|no longer available|does not exist|not supported|unavailable|unknown|invalid)|(?:unknown|invalid|unsupported) model/i.test(
      said,
    )
  ) {
    return "model-refused";
  }
  return "program-failed";
}

/** The end of an answer whose program counts one cut at a length as failed, by what it says of why. */
export const endOf = (said: string): Heard =>
  /(?:response|truncated)[^\n]{0,60}(?:output|maximum) token limit/i.test(said)
    ? { kind: "done", whole: false }
    : { kind: "failed", code: reasonOf(said) };

/** The address of a page in what a program printed. */
export const pageIn = (text: string, host?: string): string | null =>
  (text.match(/https:\/\/[^\s"'<>`)\]]+/g) ?? []).find(
    (page) => host === undefined || new URL(page).hostname === host,
  ) ?? null;

/** The words before a prompt, for a program that takes no instructions apart from it. */
export const together = (ask: Ask): string =>
  ask.instructions === "" ? ask.prompt : `${ask.instructions}\n\n${ask.prompt}`;

export const count = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const orNull = (v: unknown): number | null => (typeof v === "number" ? count(v) : null);

/** The use of an answer whose program counts what was cached within what went in. */
export const useWithin = (input: unknown, cached: unknown, output: unknown): Heard => ({
  kind: "use",
  use: { input: count(input), cached: orNull(cached), output: count(output) },
});

/** The use of an answer whose program counts what was cached apart from what went in. */
export const useApart = (input: unknown, read: unknown, written: unknown, output: unknown): Heard => ({
  kind: "use",
  use: { input: count(input) + count(read) + count(written), cached: orNull(read), output: count(output) },
});

export type Fields = Readonly<Record<string, unknown>>;
export const fields = (v: unknown): Fields =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Fields) : {};
export const list = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

/**
 * An answer by a command that prints JSON, one value to a line, and ends. `hears` turns a value into what is heard; what
 * the command prints besides is read only when it fails.
 */
export async function* byLines(
  run: Run,
  command: Omit<Command, "home">,
  input: string,
  hears: (said: Fields) => readonly Heard[],
): AsyncGenerator<Heard, void> {
  const program = run.start(command);
  program.feed(input);
  let besides = "";
  let ended = false;
  for await (const line of program.lines()) {
    const said = parsed(line);
    if (typeof said !== "object" || said === null) {
      besides = `${besides}${line}\n`.slice(-16_384);
      continue;
    }
    for (const heard of hears(fields(said))) {
      if (heard.kind === "done" || heard.kind === "failed") ended = true;
      yield heard;
    }
  }
  await program.exited;
  if (!ended) yield { kind: "failed", code: reasonOf(besides + program.text) };
}

/** Looks at how a sign-in stands until it has ended, for a moment: long enough for one who asks as they approve it. */
export async function soon(
  stands: () => Promise<"done" | "waiting" | "refused">,
): Promise<"done" | "waiting" | "refused"> {
  for (const over = Date.now() + MOMENT_MS; ; ) {
    const now = await stands();
    if (now !== "waiting" || Date.now() >= over) return now;
    await pause(250);
  }
}

/** A sign-in by a command that prints the page, and the code to type there where there is one, and ends well once the
 *  member has approved. */
export async function byCommand(
  run: Run,
  command: Omit<Command, "home">,
  reads: (text: string) => { readonly page: string; readonly codeToType: string | null } | null,
): Promise<SigningIn | null> {
  const program = run.start(command).listen();
  const found = await program.until(reads, PAGE_MS);
  if (found === null) return null;
  let code: number | null | undefined;
  void program.exited.then((exit) => {
    code = exit;
  });
  return {
    ...found,
    async finish() {
      await orMoment(program.exited);
      return code === undefined ? "waiting" : code === 0 ? "done" : "refused";
    },
  };
}

/** A sign-in by a command at a terminal, which prints the page and takes the code the member brings back. It has ended
 *  when the command does, or, for a program that goes on, when `kept` says that its sign-in is there. */
export async function byPasting(
  run: Run,
  command: Omit<Command, "home" | "terminal">,
  kept: (() => Promise<boolean>) | null,
  before: ((program: Program) => Promise<void>) | null = null,
): Promise<SigningIn | null> {
  const program = run.start({ ...command, terminal: true }).listen();
  await before?.(program);
  const page = await program.until((text) => pageIn(text), PAGE_MS);
  if (page === null) return null;
  return {
    page,
    codeToType: null,
    async finish(typeCode) {
      if (!(await typeCode(program))) return "waiting";
      const over = Date.now() + CODE_MS;
      let exit: number | null | undefined;
      void program.exited.then((e) => {
        exit = e;
      });
      while (Date.now() < over) {
        // Read before the files are: what it wrote as it ended is there then.
        const ended = exit;
        if (kept !== null && (await kept())) return "done";
        if (ended !== undefined) return ended === 0 && kept === null ? "done" : "refused";
        await pause(250);
      }
      return "refused";
    },
  };
}

/** Has a script of the machine's own shell run to its end, with the program's commands at hand, as its user; whether it
 *  ended well. What it prints is read by nobody. */
export async function byShell(run: Run, script: string, ...args: readonly string[]): Promise<boolean> {
  const shell = run.start({ argv: ["/bin/sh", "-c", script, "sh", ...args] });
  shell.feed("");
  shell.child.stdout?.resume();
  return (await shell.exited) === 0;
}

/** An answer by a command that prints one JSON object at its end. `hears` turns it into what is heard, or gives null when
 *  it is no answer. */
export async function* byWhole(
  run: Run,
  argv: readonly string[],
  input: string,
  hears: (said: Fields) => readonly Heard[] | null,
): AsyncGenerator<Heard, void> {
  const program = run.start({ argv });
  program.feed(input);
  let printed = "";
  for await (const piece of program.pieces()) printed += piece;
  const exit = await program.exited;
  const start = printed.indexOf("{");
  const said = fields(start < 0 ? undefined : parsed(printed.slice(start)));
  const heard = exit === 0 && said.error === undefined ? hears(said) : null;
  if (heard !== null) {
    yield* heard;
    return;
  }
  // What stands before the object, and its error: never its text, which may say anything.
  const besides = start < 0 ? printed : printed.slice(0, start);
  yield {
    kind: "failed",
    code: reasonOf(`${JSON.stringify(said.error ?? "")} ${besides.slice(-4096)} ${program.text}`),
  };
}

/** The object of a program of the Gemini CLI's form. It says neither that an answer was cut nor that it was not. */
export function geminiObject({ response, status, usage, stats, tool_calls }: Fields): readonly Heard[] | null {
  if (typeof response !== "string" || (status ?? "SUCCESS") !== "SUCCESS") return null;
  const { models, tools } = fields(stats);
  if (count(fields(tools).totalCalls) > 0 || count(fields(stats).tool_calls) > 0 || list(tool_calls).length > 0) {
    return [{ kind: "tool" }];
  }
  const flat = fields(usage);
  return [
    { kind: "text", text: response },
    ...(flat.input_tokens === undefined
      ? []
      : [useWithin(flat.input_tokens, flat.cache_read_tokens, flat.output_tokens)]),
    ...Object.values(fields(models)).map((model) => {
      const { prompt, cached, candidates } = fields(fields(model).tokens);
      return useWithin(prompt, cached, candidates);
    }),
    { kind: "done", whole: null },
  ];
}

// One asking of an AI through Claude Code, by the subscription of whoever runs it, as near to the product's own as Claude Code lets it.
//
// What the product sends such an AI (`anthropicMessages` of `fleet/agent`): the rules as the system's words, one message, no tool, at
// most so many tokens to write as the leave for the call says, and no effort, thinking or sampling but what the list of AIs says. No
// list names any yet, so the provider's own defaults hold: adaptive thinking, and the effort `medium` for Haiku 5.5 as for Opus 5.6. It
// is said here outright, since Claude Code's default is its own to change. After a cut reply the product asks with a lower effort, where
// it states one, and else with more room: both are passed on as it has them (`waysOf`).
//
// What Claude Code adds and nobody can turn off, as it was seen sent to a stand-in on 1 January 2027: a line that it is an agent of
// its SDK before the rules; the account's email address before the message; and behind it some lines on the folder, the machine, the
// model's name and the day. What can be turned off is: tools, settings, memory, the words on commits, and, for Haiku alone, a count of
// the tokens left.
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Said } from "./product.cases.ts";

/** Where the product states none. */
export const EFFORT = "medium";
const TAKES: readonly string[] = ["low", "medium", "high", "xhigh", "max"];
/** How a message is to be asked: the effort that the product states, if any, and the most tokens that may be written. */
export type Ways = { readonly effort: string | null; readonly room: number };
/** The effort that Claude Code is told, which is the nearest that it takes, and what is otherwise than the product has it. */
export function waysOf({ effort }: Ways): { readonly effort: string; readonly otherwise?: string } {
  if (effort === null || TAKES.includes(effort)) return { effort: effort ?? EFFORT };
  const nearest = ["none", "minimal"].includes(effort) ? "low" : EFFORT;
  return { effort: nearest, otherwise: `the effort "${effort}" isn't one that Claude Code takes: "${nearest}" was asked for` };
}
/** As long as the product gives one call. */
const CALL_MS = 10 * 60_000;
const ENV: Readonly<Record<string, string>> = {
  CLAUDE_CODE_NO_MODEL_FALLBACK: "1",
  CLAUDE_CODE_TOTAL_TOKENS_REMINDER_AFTER_USER_TURN: "0",
};
/** What a session of Claude Code around this one says of its own way to ask. */
const NOT_ITS = ["CLAUDE_EFFORT", "CLAUDE_CODE_EFFORT_LEVEL", "MAX_THINKING_TOKENS", "CLAUDE_CODE_INCLUDE_PARTIAL_MESSAGES"];
const SETTINGS = JSON.stringify({ attribution: { commit: "", pr: "", sessionUrl: false } });

export type Came = {
  readonly said: Said | null;
  /** The lines in which the reply, the limits and the end were told, as they came. */
  readonly raw: string | null;
  readonly failed: string | null;
  /** The models that answered, as Claude Code says. */
  readonly served?: readonly string[];
  /** Nobody answered, so that nothing was used: it may be asked again as if it had never been. */
  readonly isUnused?: true;
  /** What of the effort or the room was otherwise than the product has it. */
  readonly otherwise?: readonly string[];
  /** Why nothing more may be asked now: a limit of the subscription is reached, or what goes beyond it would be paid for. */
  readonly stops?: string;
};
type Fields = { readonly [name: string]: unknown };
const fields = (value: unknown): Fields => (typeof value === "object" && value !== null ? (value as Fields) : {});
const textOf = (content: unknown): string =>
  (Array.isArray(content) ? content : [])
    .map(fields)
    .flatMap(({ type, text }) => (type === "text" ? [String(text)] : []))
    .join("");

/** The reasons to stop that the product takes for a reply cut before its end (`messages.ts` of `fleet/agent`), and how Claude Code tells
 *  of one in words, where it may hand over nothing else, as of a reply cut in its thinking. */
const CUT: readonly unknown[] = ["max_tokens", "model_context_window_exceeded", "server_timeout"];
const SAYS_CUT = /exceeded the [\d,]+ output token maximum|has reached its context window limit/;
/** What came of an asking, by the lines that Claude Code wrote. */
export function readCame(model: string, all: string): Came {
  const events = all.split("\n").flatMap((line) => {
    try {
      const event = fields(JSON.parse(line));
      return ["assistant", "rate_limit_event", "result"].includes(String(event.type)) ? [{ line, event }] : [];
    } catch {
      return [];
    }
  });
  const raw = events.length === 0 ? all.slice(-2000) : events.map(({ line }) => line).join("\n");
  const of = (type: string): readonly Fields[] => events.flatMap(({ event }) => (event.type === type ? [event] : []));
  const end = of("result").at(-1) ?? {};
  const limits = of("rate_limit_event").map((one) => fields(one.rate_limit_info));
  const told = String(end.result ?? "").slice(0, 200);
  const isLimit = limits.some(({ status }) => status === "rejected") || end.api_error === "usage_limit_reached" || end.api_error_status === 429;
  const stops = isLimit
    ? `a limit of the subscription: ${told}`
    : limits.some(({ isUsingOverage }) => isUsingOverage === true)
      ? "the subscription's limit is passed, and what is asked now is paid for"
      : null;
  const every = of("assistant").map(({ message }) => fields(message));
  const messages = every.filter((one) => one.model !== "<synthetic>");
  const served = [...new Set([...messages.map((one) => String(one.model)), ...Object.keys(fields(end.modelUsage))])];
  const beside = { raw, served, ...(stops === null ? {} : { stops }) };
  const failed = (why: string): Came => ({ said: null, failed: why, ...beside });
  const other = served.filter((one) => one !== model);
  if (other.length > 0) return failed(`thrown out, since another model answered: ${other.join(", ")}`);
  // Where a reply is cut at its most tokens, Claude Code has the model go on by itself. The product doesn't: it gets the first, cut.
  const ids = [...new Set(messages.map(({ id }) => id))];
  const turns = Math.max(1, Number(end.num_turns ?? 1));
  const isSaid = [end.is_error === true ? told : "", ...every.filter((one) => one.model === "<synthetic>").map(({ content }) => textOf(content))];
  const isCut =
    (messages.length > 0 && (turns > 1 || ids.length > 1)) ||
    [end, ...messages].some((one) => CUT.includes(one.stop_reason)) ||
    isSaid.some((words) => SAYS_CUT.test(words));
  const isUnused = end.is_error === true && Object.keys(fields(end.modelUsage)).length === 0;
  if (messages.length === 0 && !isCut)
    return { ...failed(told || "nothing came that can be read"), ...(isUnused ? { isUnused: true } : {}) };
  if (!isCut && (end.is_error !== false || typeof end.result !== "string")) return failed(told || "it broke off");
  const first = messages.filter(({ id }) => id === ids[0]).map(({ content }) => textOf(content));
  const usage = fields(end.usage);
  const count = (...names: readonly string[]): number => names.reduce((sum, name) => sum + Number(usage[name] ?? 0), 0);
  const input = count("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens");
  // With fewer messages than turns the first was cut in its thinking and had no word, and those that came are of its going on.
  const text = !isCut ? String(end.result) : ids.length < turns ? "" : first.join("");
  return {
    said: { text, cut: isCut, input: Math.round(input / turns), output: Math.round(count("output_tokens") / turns) },
    ...{ failed: null, ...beside },
  };
}

const EMPTY = mkdtempSync(join(tmpdir(), "claude-code-"));
const under = new Set<() => void>();
/** Ends what is being asked now: its replies are lost. */
export const endAll = (): void => under.forEach((end) => end());

export async function byClaudeCode(
  model: string,
  { told, asked, ...ways }: Ways & { readonly told: string; readonly asked: string },
): Promise<Came> {
  const { effort, otherwise } = waysOf(ways);
  const all = await new Promise<string>((done) => {
    const args = ["-p", "--model", model, "--effort", effort, "--system-prompt", told, "--tools", "", "--setting-sources", ""];
    args.push("--settings", SETTINGS, "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence");
    args.push("--output-format", "stream-json", "--verbose");
    const env: NodeJS.ProcessEnv = { ...process.env, ...ENV, CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(ways.room) };
    for (const name of NOT_ITS) delete env[name];
    // In a group of its own, so that a stop from the keyboard lets a reply that is on its way still come.
    const child = spawn("claude", args, { cwd: EMPTY, env, stdio: ["pipe", "pipe", "ignore"], timeout: CALL_MS, detached: true });
    const end = (): void => void child.kill();
    under.add(end);
    let words = "";
    child.stdout.setEncoding("utf8").on("data", (part) => (words += part));
    child.on("error", (error) => done(String(error)));
    child.on("close", () => {
      under.delete(end);
      done(words);
    });
    child.stdin.on("error", () => {});
    child.stdin.end(asked);
  });
  const came = readCame(model, all);
  // Claude Code takes more room than its model has for as much as that.
  const has = Math.min(...[...(came.raw ?? "").matchAll(/"maxOutputTokens":(\d+)/g)].map(([, most]) => Number(most)));
  const isLess = has < ways.room;
  const others = [otherwise ?? [], isLess ? `room for ${ways.room} tokens isn't to be had: it was ${has}` : []].flat();
  return others.length === 0 ? came : { ...came, otherwise: others };
}

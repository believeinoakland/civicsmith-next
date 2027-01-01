// One asking of an AI through Claude Code, by the subscription of whoever runs it, as near to the product's own as Claude Code lets it.
//
// What the product sends such an AI (`anthropicMessages` of `fleet/agent`): the rules as the system's words, one message, no tool, at
// most `MOST_WRITTEN` tokens to write, and no effort, thinking or sampling but what the list of AIs says. No list names any yet, so
// the provider's own defaults hold: adaptive thinking, and the effort `medium` for Haiku 5.5 as for Opus 5.6. It is said here
// outright, since Claude Code's default is its own to change.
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

export const EFFORT = "medium";
/** As `slice/assistant` bounds one call. */
const MOST_WRITTEN = 16_000;
/** As long as the product gives one call. */
const CALL_MS = 10 * 60_000;
const ENV: Readonly<Record<string, string>> = {
  ...{ CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(MOST_WRITTEN), CLAUDE_CODE_NO_MODEL_FALLBACK: "1" },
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
  const messages = of("assistant")
    .map(({ message }) => fields(message))
    .filter((one) => one.model !== "<synthetic>");
  const served = [...new Set([...messages.map((one) => String(one.model)), ...Object.keys(fields(end.modelUsage))])];
  const beside = { raw, served, ...(stops === null ? {} : { stops }) };
  const failed = (why: string): Came => ({ said: null, failed: why, ...beside });
  const other = served.filter((one) => one !== model);
  if (other.length > 0) return failed(`thrown out, since another model answered: ${other.join(", ")}`);
  const isUnused = end.is_error === true && Object.keys(fields(end.modelUsage)).length === 0;
  if (messages.length === 0)
    return { ...failed(told || "nothing came that can be read"), ...(isUnused ? { isUnused: true } : {}) };
  // Where a reply is cut at its most tokens, Claude Code has the model go on by itself. The product doesn't: it gets the first, cut.
  const ids = [...new Set(messages.map(({ id }) => id))];
  const turns = Number(end.num_turns ?? 1);
  const isCut = turns > 1 || ids.length > 1 || end.stop_reason === "max_tokens";
  if (!isCut && (end.is_error !== false || typeof end.result !== "string")) return failed(told || "it broke off");
  const first = messages.filter(({ id }) => id === ids[0]).map(({ content }) => textOf(content));
  const usage = fields(end.usage);
  const count = (...names: readonly string[]): number => names.reduce((sum, name) => sum + Number(usage[name] ?? 0), 0);
  const input = count("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens");
  const text = isCut ? first.join("") : String(end.result);
  return {
    said: { text, cut: isCut, input: Math.round(input / turns), output: Math.round(count("output_tokens") / turns) },
    ...{ failed: null, ...beside },
  };
}

const EMPTY = mkdtempSync(join(tmpdir(), "claude-code-"));
const under = new Set<() => void>();
/** Ends what is being asked now: its replies are lost. */
export const endAll = (): void => under.forEach((end) => end());

export async function byClaudeCode(model: string, { told, asked }: { readonly told: string; readonly asked: string }): Promise<Came> {
  const all = await new Promise<string>((done) => {
    const args = ["-p", "--model", model, "--effort", EFFORT, "--system-prompt", told, "--tools", "", "--setting-sources", ""];
    args.push("--settings", SETTINGS, "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence");
    args.push("--output-format", "stream-json", "--verbose");
    const env = { ...process.env, ...ENV };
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
  return readCame(model, all);
}

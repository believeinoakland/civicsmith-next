import { parsed } from "../../src/wire.ts";
import {
  type Adapter,
  byCommand,
  byLines,
  fields,
  type Heard,
  list,
  pageIn,
  reasonOf,
  together,
  useWithin,
} from "../adapter.mts";

/** Without a place for secrets on the machine it asks before it keeps the sign-in in a file, and keeps none when nobody
 *  answers; this setting answers. */
const SETTINGS = JSON.stringify({ storeTokenPlaintext: true });

export const adapter: Adapter = {
  version: ["copilot", "--version"],
  keeps: [".copilot/config.json"],
  files: { ".copilot/settings.json": SETTINGS },
  env: { COPILOT_AUTO_UPDATE: "false", COPILOT_TELEMETRY_DISABLED: "true" },

  signIn: (run) =>
    byCommand(run, { argv: ["copilot", "login", "--device-code"] }, (text) => {
      const code = text.match(/enter (?:the )?code ([A-Z0-9-]+)/)?.[1];
      const page = pageIn(text, "github.com");
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  async *answer(run, ask) {
    let failed: Heard | null = null;
    const argv = [
      "copilot",
      "--output-format=json",
      "--stream=on",
      // An empty list offers the model no tool; the option left out offers it all of them.
      "--available-tools=",
      "--disable-builtin-mcps",
      "--no-custom-instructions",
      "--no-ask-user",
      "--no-auto-update",
      "--disable-client-telemetry",
      "--log-level=none",
      "--usage-output-file=use.json",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    for await (const heard of byLines(run, { argv }, together(ask), ({ type, data, exitCode }) => {
      const { deltaContent, toolRequests, message } = fields(data);
      if (type === "assistant.message_delta" && typeof deltaContent === "string") {
        return [{ kind: "text", text: deltaContent }];
      }
      if (type === "assistant.tool_call_delta" || type === "tool.execution_start" || list(toolRequests).length > 0) {
        return [{ kind: "tool" }];
      }
      if (type === "session.error") failed = { kind: "failed", code: reasonOf(String(message)) };
      // It takes an answer cut at a length up again, a few times, and says neither that it did nor how the last one ended.
      return type === "result" && exitCode === 0 ? [{ kind: "done", whole: null }] : [];
    })) {
      if (heard.kind === "done" || heard.kind === "failed") {
        for (const m of Object.values(fields(fields(parsed((await run.read("work/use.json")) ?? "")).modelMetrics))) {
          const { inputTokens, cacheReadTokens, outputTokens } = fields(fields(m).usage);
          yield useWithin(inputTokens, cacheReadTokens, outputTokens);
        }
      }
      yield heard.kind === "failed" && heard.code === "program-failed" && failed !== null ? failed : heard;
    }
  },

  // It signs out only from its own screen.
  signOut: null,
};

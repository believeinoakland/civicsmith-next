import { type Adapter, byLines, byPasting, fields, reasonOf, useWithin, written } from "../adapter.mts";

const SETTINGS = JSON.stringify({
  security: { auth: { selectedType: "oauth-personal" } },
  general: { enableAutoUpdate: false, enableAutoUpdateNotification: false },
  privacy: { usageStatisticsEnabled: false },
  // An empty list offers the model no tool.
  tools: { core: [] },
  mcp: { allowed: [] },
  skills: { enabled: false },
});

const CREDENTIALS = ".gemini/oauth_creds.json";

export const adapter: Adapter = {
  version: ["gemini", "--version"],
  keeps: [CREDENTIALS, ".gemini/google_accounts.json"],
  files: { ".gemini/settings.json": SETTINGS },
  env: { NO_BROWSER: "true", GEMINI_TELEMETRY_ENABLED: "false" },

  // It asks for the code only before its own screen, which then stays up.
  signIn: (run) =>
    byPasting(run, { argv: ["gemini", "--skip-trust", "--screen-reader"] }, () => written(run, CREDENTIALS)),

  async *answer(run, ask) {
    const argv = [
      "gemini",
      "--output-format=stream-json",
      "--skip-trust",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    const command =
      ask.instructions === ""
        ? { argv }
        : { argv, env: { GEMINI_SYSTEM_MD: await run.write("work/instructions.md", ask.instructions) } };
    // It says that an answer succeeded also when the provider cut it at a length.
    yield* byLines(run, command, ask.prompt, (said) => {
      const { type, role, content, status, stats } = said;
      if (type === "message") {
        return role === "assistant" && typeof content === "string" ? [{ kind: "text", text: content }] : [];
      }
      if (type === "tool_use" || type === "tool_result") return [{ kind: "tool" }];
      if (type !== "result") return [];
      const { input_tokens, cached, output_tokens } = fields(stats);
      return [
        useWithin(input_tokens, cached, output_tokens),
        status === "success"
          ? { kind: "done", whole: null }
          : { kind: "failed", code: reasonOf(JSON.stringify(said.error ?? "")) },
      ];
    });
  },

  signOut: null,
};

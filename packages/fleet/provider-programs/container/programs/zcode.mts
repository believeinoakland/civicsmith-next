import { type Adapter, byCommand, byLines, fields, pageIn, reasonOf, together, useWithin } from "../adapter.mts";

/** Every tool its source names. What it takes away it takes away whole. */
const TOOLS =
  "Agent ApplyPatch AskUserQuestion Bash CreateSession CronCreate CronDelete CronList CronPauseSelf CronUpdate Edit EnterPlanMode ExitPlanMode ForkSession Glob GoalRead Grep InterruptSession ListProjects ListSessions OffPeakCreate OffPeakList OpenSession Read ReadSession RenameSession ReplyToChannel SendToSession SetSessionArchived SetSessionPinned Skill Task TodoRead TodoWrite WaitSessions WebFetch WebSearch Workflow Write";

export const adapter: Adapter = {
  version: ["zcode", "--version"],
  keeps: [".zcode/v2/credentials.json", ".zcode/v2/provider_config.json"],
  env: {
    // It writes its sign-in under a key of the machine's own secret store, and where there is none it asks for one so. It
    // is no secret here: what it writes goes to the keyholder, which seals it.
    ZCODE_CREDENTIAL_SECRET: "sealed-by-the-keyholder-not-by-this-text",
  },

  signIn: (run) =>
    byCommand(run, { argv: ["zcode", "login", "zai", "--no-browser"] }, (text) => {
      const page = pageIn(text);
      return page === null ? null : { page, codeToType: null };
    }),

  async *answer(run, ask) {
    const text = together(ask);
    const argv = [
      "zcode",
      // Begun on a line of its own, a text that begins as a command of its own does is not taken for one.
      `--prompt=${text.startsWith("/") ? `\n${text}` : text}`,
      "--mode=plan",
      "--output-format=stream-json",
      "--workflow-mode=disabled",
      "--no-browser-state",
      "--no-color",
      `--disallowed-tools=${TOOLS}`,
    ];
    let whole: boolean | null = null;
    yield* byLines(run, { argv }, "", ({ type, payload, usage }) => {
      const { kind, delta, finishReason } = fields(payload);
      if (type === "result") {
        const { inputTokens, cacheReadTokens, outputTokens } = fields(usage);
        return [
          ...(usage === undefined ? [] : [useWithin(inputTokens, cacheReadTokens, outputTokens)]),
          { kind: "done", whole },
        ];
      }
      if (String(type).startsWith("tool_") || String(kind).startsWith("tool_")) return [{ kind: "tool" }];
      if (kind === "text_delta" && typeof delta === "string") return [{ kind: "text", text: delta }];
      if (type === "model_complete" && typeof finishReason === "string") whole = !/length|max/.test(finishReason);
      if (type === "model_error") return [{ kind: "failed", code: reasonOf(JSON.stringify(payload)) }];
      return [];
    });
  },

  signOut: ["zcode", "logout"],
};

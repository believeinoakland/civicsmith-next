import { type Adapter, byCommand, byLines, list, pageIn } from "../adapter.mts";

/** An agent with no tool, whose words are the whole of what the model is told. */
const agentOf = (instructions: string): string =>
  `---\nname: answers\ndescription: Answers in words\ntools: []\nsubagents: []\n---\n\n${instructions}\n`;

export const adapter: Adapter = {
  version: ["kimi", "--version"],
  // Its sign-in writes the plan's models into its settings, without which it knows none.
  keeps: [{ folder: ".kimi-code/credentials", names: /\.json$/ }, ".kimi-code/config.toml"],
  env: { KIMI_DISABLE_TELEMETRY: "1", KIMI_CODE_NO_AUTO_UPDATE: "1", KIMI_DISABLE_CRON: "1" },

  signIn: (run) =>
    byCommand(run, { argv: ["kimi", "login", "--region=global"] }, (text) => {
      const page = pageIn(text);
      const code = text.match(/enter code:\s*(\S+)/)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  async *answer(run, ask) {
    const agent = await run.write("work/agent.md", agentOf(ask.instructions || "Answer what you are asked."));
    const argv = [
      "kimi",
      `--agent-file=${agent}`,
      "--output-format=stream-json",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      `--prompt=${ask.prompt}`,
    ];
    let hasSaid = false;
    yield* byLines(
      run,
      { argv },
      "",
      ({ role, content, tool_calls }) => {
        if (role === "tool" || list(tool_calls).length > 0) return [{ kind: "tool" }];
        if (role !== "assistant" || typeof content !== "string") return [];
        hasSaid = true;
        return [{ kind: "text", text: content }];
      },
      () => hasSaid,
    );
  },

  signOut: null,
};

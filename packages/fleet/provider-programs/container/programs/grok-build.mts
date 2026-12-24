import { type Adapter, byCommand, byLines, fields, list, pageIn, reasonOf, useApart } from "../adapter.mts";

/** Every tool of its own by the name the command takes. A list of tools to allow that names none it knows, or is empty,
 *  allows them all, so one is allowed by name and it is taken away again with the rest. */
const TOOLS = [
  "run_terminal_cmd",
  "read_file",
  "search_replace",
  "list_dir",
  "grep",
  "kill_task",
  "todo_write",
  "get_task_output",
  "wait_tasks",
  "task",
  "scheduler_create",
  "scheduler_delete",
  "scheduler_list",
  "monitor",
  "search_tool",
  "use_tool",
  "workflow",
  "enter_plan_mode",
  "exit_plan_mode",
  "ask_user_question",
  "send_feedback",
  "web_search",
  "web_fetch",
  "image_gen",
  "image_edit",
  "image_to_video",
  "reference_to_video",
  "write",
  "lsp",
  "Agent",
];

/** Beside the answer it has a model name the conversation and another sum the answer up, each a call that sends the
 *  provider the prompt once more. The second can be switched off. The first cannot, so it is given a model of its own at
 *  an address on this machine where nothing answers, and goes to no provider. */
const CONFIG = `[features]
session_recap = false
turn_summary = false
[models]
session_summary = "nobody"
[model.nobody]
model = "nobody"
base_url = "http://127.0.0.1:9/v1"
api_key = "none"
`;

export const adapter: Adapter = {
  version: ["grok", "--version"],
  keeps: [".grok/auth.json"],
  files: { ".grok/config.toml": CONFIG },
  env: { GROK_SESSION_RECAP: "0" },

  signIn: (run) =>
    byCommand(run, { argv: ["grok", "login", "--device-auth"] }, (text) => {
      const page = pageIn(text);
      const code = text.match(/^\s*([A-Z0-9]{4,}(?:-[A-Z0-9]{4,})+)\s*$/m)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  async *answer(run, ask) {
    const prompt = await run.write("work/prompt.txt", ask.prompt);
    const argv = [
      "grok",
      `--prompt-file=${prompt}`,
      ...(ask.instructions === ""
        ? []
        : [`--system-prompt-file=${await run.write("work/instructions.txt", ask.instructions)}`]),
      "--output-format=streaming-json",
      "--verbatim",
      "--max-turns=1",
      "--no-memory",
      "--no-subagents",
      "--no-plan",
      "--tools=todo_write",
      `--disallowed-tools=${TOOLS.join(",")}`,
      "--deny=MCPTool",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    yield* byLines(run, { argv }, "", (said) => {
      const { type, data, stopReason, usage } = said;
      if (type === "text" && typeof data === "string") return [{ kind: "text", text: data }];
      if (type === "available_commands") return list(said.tools).length > 0 ? [{ kind: "tool" }] : [];
      if (type === "end") {
        const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens } = fields(usage);
        return [
          useApart(input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens),
          stopReason === "end_turn" || stopReason === "max_tokens"
            ? { kind: "done", whole: stopReason === "end_turn" }
            : { kind: "failed", code: "program-failed" },
        ];
      }
      if (type === "error") return [{ kind: "failed", code: reasonOf(JSON.stringify(said)) }];
      return typeof type === "string" && type.includes("tool") ? [{ kind: "tool" }] : [];
    });
  },

  signOut: ["grok", "logout"],
};

import { type Adapter, byCommand, byLines, fields, pageIn, reasonOf, useWithin } from "../adapter.mts";

/** What can be switched off is off. The model is still offered a way to run code, which has nothing to run in here, and
 *  a few tools beside it; the use of any shows in what the command prints. */
const CONFIG = `cli_auth_credentials_store = "file"
check_for_update_on_startup = false
approval_policy = "never"
sandbox_mode = "read-only"
web_search = "disabled"
project_doc_max_bytes = 0
[agents]
enabled = false
[analytics]
enabled = false
[history]
persistence = "none"
[skills]
include_instructions = false
[skills.bundled]
enabled = false
[features]
${[
  "code_mode_host",
  "shell_tool",
  "unified_exec",
  "view_image",
  "apps",
  "plugins",
  "hooks",
  "memories",
  "goals",
  "browser_use",
  "browser_use_external",
  "computer_use",
  "image_generation",
  "sleep_tool",
  "send_async_message",
  "send_message_to_user_async",
  "tool_suggest",
  "skill_search",
]
  .map((feature) => `${feature} = false\n`)
  .join("")}`;

/** What it reports of an answer that is no use of a tool. */
const SAID = ["agent_message", "reasoning", "error"];

/** The scripted mode of the provider's program and its own sign-in by a code. Its app server, whose sign-in the provider
 *  permits to no hosted service, is not used. */
export const adapter: Adapter = {
  version: ["codex", "--version"],
  keeps: [".codex/auth.json"],
  files: { ".codex/config.toml": CONFIG },

  signIn: (run) =>
    byCommand(run, { argv: ["codex", "login", "--device-auth"] }, (text) => {
      const page = pageIn(text, "auth.openai.com");
      const code = text.match(/^\s*([A-Z0-9]{4}-[A-Z0-9]{4,6})\s*$/m)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  async *answer(run, ask) {
    const argv = [
      "codex",
      "exec",
      "--json",
      "--ephemeral",
      "--skip-git-repo-check",
      ...(ask.instructions === ""
        ? []
        : [
            `--config=model_instructions_file=${JSON.stringify(await run.write("work/instructions.txt", ask.instructions))}`,
          ]),
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      // The prompt is its input.
      "-",
    ];
    yield* byLines(run, { argv }, ask.prompt, ({ type, item, usage, error }) => {
      const { type: kind, text } = fields(item);
      if (typeof type !== "string") return [];
      if (type.startsWith("item.") && !SAID.includes(String(kind))) return [{ kind: "tool" }];
      if (type === "item.completed" && kind === "agent_message" && typeof text === "string") {
        return [{ kind: "text", text }];
      }
      if (type === "turn.completed") {
        const { input_tokens, cached_input_tokens, output_tokens } = fields(usage);
        return [useWithin(input_tokens, cached_input_tokens, output_tokens), { kind: "done", whole: true }];
      }
      if (type !== "turn.failed") return [];
      const why = String(fields(error).message);
      // It counts an answer the provider cut at a length as failed, after what there was of it.
      return [
        /incomplete response returned, reason: max_output_tokens/i.test(why)
          ? { kind: "done", whole: false }
          : { kind: "failed", code: reasonOf(why) },
      ];
    });
  },

  signOut: ["codex", "logout"],
};

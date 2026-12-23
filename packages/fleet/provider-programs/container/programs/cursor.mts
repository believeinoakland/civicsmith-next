import { type Adapter, byCommand, byLines, fields, type Heard, list, pageIn, reasonOf, together } from "../adapter.mts";

/** Every kind of tool it asks for leave to use, refused. That it then offers the model none was not seen. */
const SETTINGS = JSON.stringify({
  version: 1,
  editor: { vimMode: false },
  permissions: { allow: [], deny: ["Shell(*)", "Read(**)", "Write(**)", "WebFetch(*)", "Mcp(*:*)"] },
});

/** The provider's own command, and not its library: whatever calls that is given the member's key. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const adapter: Adapter = {
  version: ["cursor-agent", "--version"],
  keeps: [".config/cursor/auth.json"],
  files: { ".cursor/cli-config.json": SETTINGS },
  env: { NO_OPEN_BROWSER: "1" },

  keyName: "CURSOR_API_KEY",

  signIn: (run) =>
    byCommand(run, { argv: ["cursor-agent", "login"] }, (text) => {
      const page = pageIn(text);
      return page === null ? null : { page, codeToType: null };
    }),

  async *answer(run, ask) {
    const text = together(ask);
    const argv = [
      "cursor-agent",
      "--print",
      "--output-format=stream-json",
      "--mode=ask",
      "--trust",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      // Begun on a line of its own, a text that begins as an option does is not taken for one.
      text.startsWith("-") ? `\n${text}` : text,
    ];
    yield* byLines(run, { argv }, "", ({ type, subtype, message, is_error, result }): readonly Heard[] => {
      if (type === "tool_call") return [{ kind: "tool" }];
      if (type === "assistant") {
        return list(fields(message).content)
          .map(fields)
          .flatMap((block): readonly Heard[] =>
            block.type === "text" && typeof block.text === "string" ? [{ kind: "text", text: block.text }] : [],
          );
      }
      if (type !== "result") return [];
      return subtype === "success" && is_error !== true
        ? [{ kind: "done", whole: null }]
        : [{ kind: "failed", code: reasonOf(String(result)) }];
    });
  },

  signOut: ["cursor-agent", "logout"],
};

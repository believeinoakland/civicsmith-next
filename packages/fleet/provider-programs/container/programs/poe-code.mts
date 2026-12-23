import {
  type Adapter,
  byLines,
  byPasting,
  KEY_FILE,
  reasonOf,
  shell,
  together,
  useWithin,
  WRITE_KEY,
} from "../adapter.mts";

/** The two ways it asks a model, and none of what would offer that a tool. */
const CONFIG = JSON.stringify({
  agent: { plugins: [{ name: "openai-responses" }, { name: "openai-chat-completions" }] },
});

/** Its sign-in ends in a key of the member's, which it seals to the machine it is on. The next container is another, so
 *  its own command hands the key to a file, and it is started with that. */
const LOGIN = `poe-code login && poe-code auth api-key --reveal | (${WRITE_KEY}) && test -s "$HOME/${KEY_FILE}"`;

export const adapter: Adapter = {
  version: ["poe-code", "--version"],
  keeps: [],
  files: { ".poe-code/config.json": CONFIG },
  env: { OUTPUT_FORMAT: "json" },
  keyName: "POE_API_KEY",

  signIn: (run) => byPasting(run, { argv: shell(LOGIN), env: { OUTPUT_FORMAT: "terminal" } }, null),

  async *answer(run, ask) {
    const argv = ["poe-agent", "--yes", "--stdin", ...(ask.model === null ? [] : [`--model=${ask.model}`])];
    let hasSaid = false;
    yield* byLines(
      run,
      { argv },
      together(ask),
      ({ event, text, message, inputTokens, cachedTokens, outputTokens }) => {
        switch (event) {
          case "agent_message":
            hasSaid = true;
            return typeof text === "string" ? [{ kind: "text", text }] : [];
          case "tool_start":
          case "permission_rejected":
            return [{ kind: "tool" }];
          case "usage":
            return [useWithin(inputTokens, cachedTokens, outputTokens)];
          case "error":
            return [{ kind: "failed", code: reasonOf(String(message)) }];
          default:
            return [];
        }
      },
      () => hasSaid,
    );
  },

  signOut: null,
};

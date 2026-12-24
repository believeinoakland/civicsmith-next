import { type Adapter, byLines, byPasting, byShell, endOf, together, useWithin } from "../adapter.mts";
import { KEY_PLACE } from "../keeping.mts";

/** Its parts that speak to a model, and none of its tools. */
const CONFIG = JSON.stringify({
  agent: { plugins: [{ name: "openai-responses" }, { name: "openai-chat-completions" }] },
});

/** Its sign-in ends in a key, which it seals under the machine's own name. No other container would open that, so the
 *  program is had to write the key where one that a member gives lies, and is handed it so from then on. */
const WRITES = 'umask 077; poe-code auth api-key --reveal > "$1"';

export const adapter: Adapter = {
  version: ["poe-code", "--version"],
  keeps: [],
  keyName: "POE_API_KEY",
  files: { ".poe-code/config.json": CONFIG },

  async signIn(run) {
    const under = await byPasting(run, { argv: ["poe-code", "login"] }, null);
    if (under === null) return null;
    return {
      ...under,
      async finish(typeCode) {
        const now = await under.finish(typeCode);
        return now === "done" && !(await byShell(run, WRITES, `${run.home}/${KEY_PLACE}`)) ? "refused" : now;
      },
    };
  },

  async *answer(run, ask) {
    const argv = ["poe-agent", "--stdin", ...(ask.model === null ? [] : [`--model=${ask.model}`])];
    const env = { OUTPUT_FORMAT: "json" };
    yield* byLines(run, { argv, env }, together(ask), ({ event, level, message, text, ...use }) => {
      if (event === "agent_message" && typeof text === "string") return [{ kind: "text", text }];
      if (event === "tool_start") return [{ kind: "tool" }];
      if (event === "usage") return [useWithin(use.inputTokens, use.cachedTokens, use.outputTokens)];
      if (event === "error") return [endOf(String(message).split("\n")[0] ?? "")];
      // The answer once more, after it has ended.
      return level === "info" ? [{ kind: "done", whole: true }] : [];
    });
  },

  // Its own forgets the key and leaves it good.
  signOut: null,
};

// Stands for Cursor's library, which its license keeps out of this repository, as its published types say it is called.
// `container/cursor-agent.mts` calls it here as it calls the real one in the image.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const signals = fileURLToPath(new URL("../../../../../signals", import.meta.url));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
appendFileSync(`${signals}/pids`, `${process.pid}\n`);

/** Where the library keeps a key when it is told of no other place, and looks for one when it is given none. */
const KEPT = join(homedir(), ".cursor/sdk/auth.json");

export const Cursor = {
  auth: {
    async login({ openBrowser, onLoginUrl }) {
      if (openBrowser !== false) throw new Error("there is no browser here");
      onLoginUrl("https://provider.test/device?user_code=ABCD-1234");
      while (!existsSync(`${signals}/approved`)) await sleep(20);
      mkdirSync(dirname(KEPT), { recursive: true });
      writeFileSync(KEPT, JSON.stringify({ apiKey: "token-0" }));
    },
  },
};

export const emptyFs = () => ({ empty: true });

export const Agent = {
  async create({ model, tools, disallowedTools, systemPrompt = "", local }) {
    if (!existsSync(KEPT)) throw new Error("not signed in");
    const { apiKey } = JSON.parse(readFileSync(KEPT, "utf8"));
    const off = tools?.length === 0 && disallowedTools.includes("shell") && disallowedTools.includes("mcp");
    const alone = local.settingSources.length === 0 && local.fs.empty === true;
    return {
      async send(prompt) {
        const text = `${systemPrompt}\n${prompt}`;
        const called = { name: "cursor-agent", args: [model.id], env: Object.keys(process.env), text, token: apiKey };
        appendFileSync(`${signals}/calls.ndjson`, `${JSON.stringify(called)}\n`);
        const error = text.includes("LIMIT")
          ? "You've reached your usage limit."
          : text.includes("SIGNED-OUT")
            ? "Not signed in."
            : null;
        return {
          async *stream() {
            if (error !== null) return;
            if (!off || !alone || text.includes("TOOL")) yield { type: "tool_call", name: "shell" };
            yield { type: "assistant", message: { content: [{ type: "text", text: "Hello there" }] } };
          },
          wait: async () =>
            error === null
              ? {
                  status: "finished",
                  usage: { inputTokens: 9, cacheReadTokens: 2, cacheWriteTokens: 0, outputTokens: 5 },
                }
              : { status: "error", error: { message: error } },
        };
      },
    };
  },
};

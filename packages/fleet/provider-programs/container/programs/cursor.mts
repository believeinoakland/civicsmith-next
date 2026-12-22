import { parsed } from "../../src/wire.ts";
import { type Adapter, byCommand, byLines, fields, reasonOf, useApart } from "../adapter.mts";

/** The provider gives this program as a library, unmodified; `cursor-agent.mjs` is the command that calls it. */
export const adapter: Adapter = {
  version: ["cursor-agent", "version"],
  keeps: [".cursor/sdk/auth.json"],
  env: { NO_OPEN_BROWSER: "1" },

  signIn: (run) =>
    byCommand(run, { argv: ["cursor-agent", "sign-in"] }, (text) => {
      const line = text.split("\n").find((l) => l.includes('"page"'));
      const { page } = fields(parsed(line ?? ""));
      return typeof page === "string" ? { page, codeToType: null } : null;
    }),

  async *answer(run, ask) {
    yield* byLines(run, { argv: ["cursor-agent", "answer"] }, JSON.stringify(ask), (said) => {
      const { type, text, usage, error, whole } = said;
      if (type === "text" && typeof text === "string") return [{ kind: "text", text }];
      if (type === "tool") return [{ kind: "tool" }];
      if (type === "usage") {
        const { inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens } = fields(usage);
        return [useApart(inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens)];
      }
      if (type === "failed") return [{ kind: "failed", code: reasonOf(String(error)) }];
      return type === "done" ? [{ kind: "done", whole: whole === true }] : [];
    });
  },

  // It forgets the key on this machine alone; the key stays good with the provider until it lapses or is revoked there.
  signOut: null,
};
